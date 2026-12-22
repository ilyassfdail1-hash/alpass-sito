#!/usr/bin/env node
/* ============================================================
   al pass! — collaudo di una pagina del sito
   Cassetta degli attrezzi, 6/11/2026. Lo tiene Elisa (Tech).

   A cosa serve: è la "definizione di finito" di una pagina del
   sito, eseguita da una macchina invece che a occhio. Ogni
   controllo passa o fallisce con una prova, non con un parere.

   Come si usa (dalla cartella del sito):
     python3 -m http.server 8099 &
     node strumenti/collaudo.js index.html tech.html privacy.html cookie.html
     (senza argomenti controlla tutte le .html della cartella)

   Esce con codice 1 se almeno un controllo fallisce.
   ============================================================ */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = process.env.BASE || 'http://localhost:8099';
const RADICE = process.cwd();
const LARGHEZZE = [[390, 844], [1280, 900]];
const SOLO = Number(process.env.LARGO) || 0; // LARGO=390 prova una sola larghezza: così se ne lanciano due insieme

/* Parole che non devono MAI comparire in una pagina pubblica.
   Fonte: claude/commerciale/listino-maestro.md §1 e le regole di novembre.
   Il cognome si controlla a parte: è ammesso solo nelle pagine legali. */
const PAROLE_VIETATE = [
  'pilota', 'caso studio', 'appena nati', 'funnel', 'lead', 'KPI',
  'engagement', 'audit', 'garantiamo', 'garantito', 'ti garantisco',
  'posti riservati', 'prezzo di lancio', 'sconto di lancio'
];
const PAGINE_LEGALI = ['privacy.html', 'cookie.html'];

/* L'unico numero e l'unico indirizzo ufficiali.
   Fonte: claude/contatti-ufficiali-alpass.md. Il 344 era personale. */
const TELEFONO = '+393500663789';
const POSTA = 'info@alpass.it';

function pagineDaControllare() {
  const dati = process.argv.slice(2);
  if (dati.length) return dati;
  return fs.readdirSync(RADICE)
    .filter(f => f.endsWith('.html') && !f.startsWith('google'));
}

(async () => {
  const pagine = pagineDaControllare();
  const browser = await chromium.launch();
  const esiti = [];

  for (const pagina of pagine) {
    for (const [w, h] of LARGHEZZE) {
      if (SOLO && w !== SOLO) continue;
      const nome = `${pagina} @${w}`;
      const esterne = [], falliteRete = [], erroriJs = [];
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
      const page = await ctx.newPage();

      page.on('pageerror', e => erroriJs.push(e.message));
      page.on('requestfailed', r => falliteRete.push(r.url()));
      page.on('request', r => {
        try {
          const u = new URL(r.url());
          if (u.origin !== new URL(BASE).origin && u.protocol.startsWith('http')) esterne.push(u.hostname);
        } catch (_) {}
      });

      await page.goto(`${BASE}/${pagina}`, { waitUntil: 'load' });
      await page.waitForTimeout(800);

      const d = await page.evaluate(async (vietate) => {
        const attesa = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        // si aspetta che le transizioni della testata si siano fermate, altrimenti
        // si misura il passaggio a mezza tinta e non lo stato vero della pagina
        const ferma = async (el) => {
          let prima = '';
          for (let i = 0; i < 20; i++) {
            await attesa();
            const ora = getComputedStyle(el).backgroundColor + '|' + getComputedStyle(el).color + '|' + getComputedStyle(el).transform;
            if (ora === prima) return;
            prima = ora;
          }
        };

        // larghezza. Un elemento conta solo se NON è tagliato da un contenitore
        // sopra di lui: il nastro che scorre e il cursore escono apposta.
        const tagliato = el => {
          for (let p = el.parentElement; p; p = p.parentElement) {
            const o = getComputedStyle(p);
            if (/hidden|clip|auto|scroll/.test(o.overflowX) || /hidden|clip|auto|scroll/.test(o.overflow)) return true;
          }
          return false;
        };
        const over = document.documentElement.scrollWidth - document.documentElement.clientWidth;
        const sporgenti = [...document.querySelectorAll('body *')]
          .filter(el => { const r = el.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1); })
          .filter(el => !tagliato(el))
          .slice(0, 5)
          .map(el => el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(/\s+/)[0] : ''));

        // immagini e svg senza descrizione
        const immaginiMute = [...document.querySelectorAll('img')]
          .filter(i => !i.hasAttribute('alt') && i.getAttribute('aria-hidden') !== 'true')
          .map(i => i.getAttribute('src') || '(senza src)');
        const svgMuti = [...document.querySelectorAll('svg')]
          .filter(s => s.getAttribute('aria-hidden') !== 'true' && !s.getAttribute('aria-label') && !s.querySelector('title'))
          .length;

        // struttura
        const h1 = document.querySelectorAll('h1').length;
        const titolo = (document.title || '').trim();
        const descr = (document.querySelector('meta[name="description"]')?.content || '').trim();

        // link interni
        const interni = [...document.querySelectorAll('a[href]')]
          .map(a => a.getAttribute('href'))
          .filter(href => href && !/^(https?:|mailto:|tel:|#)/.test(href))
          .map(href => href.split('#')[0])
          .filter(Boolean);

        // testata: il testo della testata deve sempre avere contrasto sul fondo
        // che gli sta dietro, a ogni punto dello scorrimento. Si misura il
        // contrasto vero, non il nome di una classe: così vale per qualsiasi pagina.
        const luminanza = (r, g, b) => {
          const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
          return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
        };
        const rgb = s => { const m = (s || '').match(/[\d.]+/g); return m ? m.map(Number) : null; };
        const opaco = s => { const c = rgb(s); return c && (c.length < 4 || c[3] > 0.5); };
        const contrasto = (a, b) => {
          const la = luminanza(a[0], a[1], a[2]), lb = luminanza(b[0], b[1], b[2]);
          return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
        };
        const fondoDietro = (x, y, testata) => {
          const pila = document.elementsFromPoint(x, y);
          for (const el of pila) {
            if (testata.contains(el) && !opaco(getComputedStyle(el).backgroundColor)) continue;
            const c = getComputedStyle(el).backgroundColor;
            if (opaco(c)) return rgb(c);
          }
          return rgb(getComputedStyle(document.body).backgroundColor) || [255, 255, 255];
        };

        const top = document.querySelector('.top') || document.querySelector('header');
        const scoperti = [];
        let peggiore = null;
        if (top) {
          const inchiostro = rgb(getComputedStyle(top.querySelector('a, span, svg') || top).color) || [255, 255, 255];
          const max = document.body.scrollHeight - innerHeight;
          // dentro il film la testata ha un fondo fisso: bastano pochi punti, ogni fotogramma 3D qui costa
          const film = document.documentElement.classList.contains('film') ? document.getElementById('apertura').offsetHeight - innerHeight : 0;
          for (let y = 0; y <= max; y += y < film ? 480 : 40) {
            window.scrollTo(0, y);
            await ferma(top);
            const r = top.getBoundingClientRect();
            if (r.bottom <= 0) continue; // testata uscita dallo schermo: non c'è niente da leggere
            const punti = [r.left + r.width * 0.12, r.left + r.width * 0.5, r.left + r.width * 0.88];
            for (const x of punti) {
              const c = contrasto(inchiostro, fondoDietro(x, r.top + r.height / 2, top));
              if (peggiore === null || c < peggiore) peggiore = c;
              if (c < 4.5) { scoperti.push(Math.round(scrollY)); break; }
            }
          }
          window.scrollTo(0, 0);
        }

        // parole vietate nel testo visibile
        const testo = document.body.innerText;
        const trovate = vietate.filter(p => new RegExp('\\b' + p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(testo));

        // cognome fuori dalle pagine legali
        const cognome = /Fdail/i.test(document.documentElement.innerHTML);

        // contatti: nel testo e nei link non deve comparire nessun recapito diverso
        const numeriVisti = [...new Set((document.body.innerText.match(/(?:\+39[\s.]?)?\b3\d{2}[\s.]?\d{3}[\s.]?\d{3,4}\b/g) || []).map(x => x.replace(/[\s.]/g, '')))];
        const telLink = [...document.querySelectorAll('a[href^="tel:"]')].map(a => a.getAttribute('href').replace(/[\s.-]/g, ''));
        const postaLink = [...document.querySelectorAll('a[href^="mailto:"]')].map(a => a.getAttribute('href').slice(7).split('?')[0]);

        return { numeriVisti, telLink, postaLink, over, sporgenti, immaginiMute, svgMuti, h1, titolo, descr, interni: [...new Set(interni)], scoperti: scoperti.slice(0, 4), quantiScoperti: scoperti.length, peggiore, trovate, cognome };
      }, PAROLE_VIETATE);

      const legale = PAGINE_LEGALI.includes(pagina);
      const linkRotti = d.interni.filter(href => !fs.existsSync(path.join(RADICE, decodeURIComponent(href))));

      const controlli = [
        ['nessuno scorrimento orizzontale', d.over <= 1, `scrollWidth − clientWidth = ${d.over}px`],
        ['nessun elemento fuori dalla finestra', d.sporgenti.length === 0, d.sporgenti.length ? d.sporgenti.join(', ') : '0 elementi'],
        ['ogni immagine ha una descrizione', d.immaginiMute.length === 0, d.immaginiMute.length ? d.immaginiMute.join(', ') : `${d.svgMuti} svg senza etichetta`],
        ['un solo h1', d.h1 === 1, `${d.h1} h1`],
        ['titolo e descrizione presenti', !!d.titolo && !!d.descr, `titolo ${d.titolo.length} car., descrizione ${d.descr.length} car.`],
        ['nessun link interno rotto', linkRotti.length === 0, linkRotti.length ? linkRotti.join(', ') : `${d.interni.length} link interni controllati`],
        ['nessuna richiesta a domini esterni', esterne.length === 0, esterne.length ? [...new Set(esterne)].join(', ') : '0 richieste fuori dal sito'],
        ['nessuna richiesta fallita', falliteRete.length === 0, falliteRete.length ? falliteRete.slice(0, 3).join(', ') : '0 fallite'],
        ['nessun errore JavaScript', erroriJs.length === 0, erroriJs.length ? erroriJs[0] : '0 errori'],
        ['testata leggibile a ogni scorrimento', d.quantiScoperti === 0, d.quantiScoperti ? `${d.quantiScoperti} punti sotto 4,5:1, a ${d.scoperti.join(', ')} px` : `contrasto peggiore ${d.peggiore ? d.peggiore.toFixed(1) : '—'}:1`],
        ['nessuna parola vietata', d.trovate.length === 0, d.trovate.length ? d.trovate.join(', ') : `${PAROLE_VIETATE.length} parole cercate`],
        ['cognome solo nelle pagine legali', legale ? true : !d.cognome, legale ? 'pagina legale: ammesso' : (d.cognome ? 'trovato "Fdail"' : 'non trovato')],
        ['un solo numero e un solo indirizzo, quelli ufficiali',
          d.numeriVisti.every(n => n.endsWith(TELEFONO.slice(3))) && d.telLink.every(t => t === 'tel:' + TELEFONO) && d.postaLink.every(m => m === POSTA),
          `${d.numeriVisti.length} numeri nel testo, ${d.telLink.length} link telefono, ${d.postaLink.length} indirizzi: ${[...d.numeriVisti, ...d.telLink, ...d.postaLink].join(' ') || 'nessuno'}`]
      ];

      esiti.push({ nome, controlli });
      await ctx.close();
    }
  }

  await browser.close();

  let falliti = 0;
  for (const { nome, controlli } of esiti) {
    console.log(`\n── ${nome}`);
    for (const [titolo, ok, prova] of controlli) {
      if (!ok) falliti++;
      console.log(`   ${ok ? 'PASS' : 'FAIL'}  ${titolo} — ${prova}`);
    }
  }
  console.log(`\n${falliti === 0 ? 'Tutti i controlli passati.' : falliti + ' controlli falliti.'}`);
  if (falliti > 2) console.log('Più di due falliti: non si rattoppa il risultato, si guarda quale passo del processo li ha causati.');
  process.exit(falliti ? 1 : 0);
})();
