/* ============================================================
   al pass! — i comportamenti condivisi delle pagine.
   Vanno insieme a brand.css. Nessuno è obbligatorio: se un pezzo
   non c'è nella pagina, quel comportamento si salta e basta.

   Serve GSAP + ScrollTrigger + Lenis (in js/), ma la pagina
   funziona e si legge anche se non arrivano.
   ============================================================ */
(function(){
  const ridotto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = window.gsap, ST = window.ScrollTrigger;
  const mosso = !!(G && ST) && !ridotto;
  document.documentElement.classList.add(mosso ? 'mosso' : 'fermo');

  /* orari a punti: un solo segno più al posto dei due punti */
  const SEP = '<span class="sep" aria-hidden="true"></span><span class="sr">:</span>';
  const orario = t => t.replace(/(\d{1,2}):(\d{2})/g, '$1' + SEP + '$2');
  document.querySelectorAll('.num').forEach(e => {
    if (/\d:\d/.test(e.textContent) && !e.children.length) e.innerHTML = orario(e.textContent);
  });

  /* nastri che scorrono: le parole le scrive la pagina in data-parole */
  document.querySelectorAll('.nastro .scorre').forEach(el => {
    const parole = (el.dataset.parole || '').split('·').map(p => p.trim()).filter(Boolean);
    if (!parole.length) return;
    let h = '';
    for (let k = 0; k < 3; k++) parole.forEach(p => h += `<span>${p}</span><span class="x">✕</span>`);
    el.innerHTML = h + h;
  });

  /* titoli che si accendono parola per parola */
  document.querySelectorAll('.parole').forEach(h => {
    h.innerHTML = h.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
  });

  /* campanello: suona solo dopo un tocco */
  document.querySelectorAll('.campanello,.chiama').forEach(b => b.addEventListener('click', () => {
    b.classList.add('suona');
    setTimeout(() => b.classList.remove('suona'), 520);
  }));

  /* copia numero (o qualsiasi testo in data-copia) */
  document.querySelectorAll('[data-copia]').forEach(b => b.addEventListener('click', () => {
    navigator.clipboard && navigator.clipboard.writeText(b.dataset.copia);
    const prima = b.textContent;
    b.textContent = 'Copiato';
    setTimeout(() => b.textContent = prima, 1600);
  }));

  /* testata scura appena si lascia l'apertura */
  const testata = document.querySelector('.top');
  const apre = document.querySelector('.apre');
  if (testata) {
    // scura appena il bordo basso della testata esce dall'apertura:
    // un attimo dopo e il testo bianco finirebbe su fondo chiaro
    const soglia = () => apre
      ? Math.max(0, apre.offsetHeight - testata.offsetHeight)
      : innerHeight * 0.9;
    const testa = () => testata.classList.toggle('solid', scrollY > soglia());
    addEventListener('scroll', testa, { passive: true });
    testa();
  }

  /* da qui in giù è solo movimento: senza GSAP la pagina resta ferma e leggibile */
  if (!mosso) {
    document.querySelectorAll('.parole .w').forEach(w => w.style.opacity = 1);
    return;
  }

  G.registerPlugin(ST);

  /* scorrimento morbido */
  let lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on('scroll', ST.update);
    G.ticker.add(t => lenis.raf(t * 1000));
    G.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id === '#' || id.length < 2) return;
      const el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { offset: 0, duration: 1.4 });
    }));
  }

  /* parole che si accendono mentre si scorre */
  document.querySelectorAll('.parole').forEach(h => {
    G.to(h.querySelectorAll('.w'), {
      opacity: 1, stagger: .08, ease: 'none',
      scrollTrigger: { trigger: h, start: 'top 80%', end: 'bottom 40%', scrub: true }
    });
  });

  /* il marchio: passando sopra, la seconda "s" arriva di corsa */
  const SSD = 170;
  const lt = document.querySelector('.top .logo');
  if (lt) lt.addEventListener('pointerenter', () => G.fromTo(
    lt.querySelectorAll('.ss-davanti,.ss-taglio,.esclam'),
    { x: SSD }, { x: 0, duration: .8, ease: 'power3.out', overwrite: true }
  ));

  /* le comande escono dalla stampante */
  document.querySelectorAll('.fila').forEach(fila => {
    G.from(fila.querySelectorAll('.voce'), {
      yPercent: -120, stagger: .12, ease: 'power3.out',
      scrollTrigger: { trigger: fila, start: 'top 85%' }
    });
  });

  /* le regole entrano una alla volta */
  document.querySelectorAll('.reg-lista').forEach(lista => {
    G.from(lista.querySelectorAll('li'), {
      opacity: 0, y: 24, stagger: .08, ease: 'power2.out',
      scrollTrigger: { trigger: lista, start: 'top 80%' }
    });
  });

  /* le schede scure si alzano */
  document.querySelectorAll('.fut-grid').forEach(griglia => {
    G.from(griglia.querySelectorAll('article'), {
      opacity: 0, y: 28, stagger: .07, ease: 'power2.out',
      scrollTrigger: { trigger: griglia, start: 'top 85%' }
    });
  });

  /* cursore rosso */
  const c = document.querySelector('.cursore');
  if (c) {
    const qx = G.quickTo(c, 'x', { duration: .25, ease: 'power3' });
    const qy = G.quickTo(c, 'y', { duration: .25, ease: 'power3' });
    addEventListener('pointermove', e => { c.classList.add('vivo'); qx(e.clientX); qy(e.clientY); });
    document.querySelectorAll('a,button,input,textarea').forEach(el => {
      el.addEventListener('pointerenter', () => c.classList.add('grande'));
      el.addEventListener('pointerleave', () => c.classList.remove('grande'));
    });
  }

  addEventListener('load', () => ST.refresh());
})();
