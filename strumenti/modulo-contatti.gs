/* ============================================================
   al pass! — il modulo di contatto del sito salva in un Foglio Google
   Cassetta degli attrezzi. Lo tiene Elisa (Tech).
   Scritto il 6/11/2026, riscritto la sera dello stesso giorno.

   Decisione di Ilias del 6/11: i contatti del sito finiscono in un
   foglio nostro, non su un servizio di terzi. Gratis, esportabile,
   ed è il primo mattone dell'elenco e-mail.

   ------------------------------------------------------------
   PERCHÉ È STATO RISCRITTO (6/11 sera)
   La prima versione non combaciava con il modulo che è davvero sul
   sito: cercava campi con altri nomi e, soprattutto, NON salvava la
   spunta «mandatemi novità per e-mail». Cioè non salvava proprio la
   cosa per cui il foglio esiste. Adesso i nomi sono quelli della
   pagina e le colonne sono nove.

   ------------------------------------------------------------
   IL FOGLIO È GIÀ CREATO
   «al pass! — Contatti dal sito», nel Drive di info@alpass.it.
   Identificativo già messo qui sotto in FOGLIO. Pagina «Contatti».
   Colonne: data e ora · nome · locale · e-mail · telefono ·
   messaggio · consenso privacy · novità per e-mail · pagina.

   L'ELENCO E-MAIL è la colonna «novità per e-mail»: si filtra su
   «sì» e si esportano le e-mail. Chi ha scritto senza quella spunta
   NON va nell'elenco: ha dato il consenso solo per essere
   richiamato su quella richiesta.

   ------------------------------------------------------------
   COSA MANCA ANCORA (lo fa Ilias, cinque minuti, una volta sola)
   1. Apri il foglio → Estensioni → Apps Script.
   2. Cancella quello che c'è e incolla tutto questo file.
   3. Distribuisci → Nuova distribuzione → tipo: Applicazione web.
      Esegui come: me (info@alpass.it).
      Chi ha accesso: CHIUNQUE.
   4. Google chiede di autorizzare: Avanzate → Vai a «Contatti dal
      sito» (non sicuro) → Consenti. È uno script tuo, non di terzi.
   5. Copia l'indirizzo che finisce con /exec e mandalo qui.

   Poi la riga MODULO_URL in index.html smette di essere vuota, la
   PR si aggiorna e pubblichi tu.

   ------------------------------------------------------------
   PRIVACY. I contatti stanno in un Foglio Google dell'account di
   al pass!. Va scritto nell'informativa (pratica LEG-2026-010,
   Giorgia): quali dati, perché, dove stanno, per quanto tempo, e
   come si chiede la cancellazione. Le due spunte sono due consensi
   distinti e restano distinti anche nel foglio.
   ============================================================ */

const FOGLIO = '1Dc8FKKLzqktoyVn0VaS7TwLkg7IfXDnIPuHJZQnS5MI';
const PAGINA = 'Contatti';

function doPost(e) {
  try {
    const d = (e && e.parameter) || {};

    // Campo esca: una persona non lo vede, un programma automatico lo riempie.
    // La pagina lo scarta già da sola; questo serve a chi scrive dritto qui.
    if (d.sito_web) {
      return risposta({ ok: true, saltato: true });
    }

    // Senza e-mail la riga non serve a niente.
    if (!String(d.email || '').trim()) {
      return risposta({ ok: false, errore: 'e-mail mancante' });
    }

    const cartella = SpreadsheetApp.openById(FOGLIO);
    const foglio = cartella.getSheetByName(PAGINA) || cartella.getSheets()[0];

    foglio.appendRow([
      new Date(),
      taglia(d.nome),
      taglia(d.locale),
      taglia(d.email),
      taglia(d.telefono),
      taglia(d.messaggio, 2000),
      si(d.privacy),
      si(d.novita),
      taglia(d.pagina, 500)
    ]);

    return risposta({ ok: true });
  } catch (err) {
    console.error(err);
    return risposta({ ok: false, errore: String(err) });
  }
}

function doGet() {
  return risposta({ ok: true, nota: 'Questo indirizzo accetta solo invii dal modulo del sito.' });
}

function taglia(v, max) {
  let s = String(v == null ? '' : v).slice(0, max || 300);
  // Fogli Google legge come formula tutto ciò che inizia con = + - @.
  // Senza questa riga un telefono «+39…» diventa #ERROR!, e un
  // messaggio che inizia con «=» verrebbe eseguito all'apertura del
  // foglio. L'apostrofo forza il testo e non si vede nella cella.
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return s;
}

function si(v) {
  const t = String(v == null ? '' : v).trim().toLowerCase();
  return (t === 'si' || t === 'sì' || t === 'on' || t === 'true' || t === '1') ? 'sì' : 'no';
}

/* Prova senza passare dal sito: dall'editor scegli questa funzione
   e premi Esegui. Deve comparire una riga «prova» nel foglio. */
function prova() {
  doPost({ parameter: {
    nome: 'Prova', locale: 'Locale di prova', email: 'prova@alpass.it',
    telefono: '', messaggio: 'riga di prova, si può cancellare',
    privacy: 'si', novita: 'si', pagina: 'prova dall-editor'
  }});
}
