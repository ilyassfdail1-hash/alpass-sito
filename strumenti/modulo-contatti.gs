/* ============================================================
   al pass! — il modulo di contatto del sito salva in un Foglio Google
   Cassetta degli attrezzi, 6/11/2026. Lo tiene Elisa (Tech).

   Decisione di Ilias del 6/11: i contatti del sito finiscono in un
   foglio nostro, non su un servizio di terzi. Gratis, esportabile,
   ed è il primo mattone dell'elenco e-mail.

   ------------------------------------------------------------
   COME SI MONTA (lo fa Ilias, dieci minuti, una volta sola)
   1. Crea un Foglio Google nuovo, chiamalo "Contatti dal sito".
      Prima riga: data · nome · locale · e-mail · telefono · messaggio
      · consenso · da dove.
   2. Copia l'identificativo del foglio dall'indirizzo:
      docs.google.com/spreadsheets/d/<QUESTO_PEZZO>/edit
   3. Nel foglio: Estensioni → Apps Script. Incolla tutto questo file,
      metti l'identificativo in FOGLIO e salva.
   4. Distribuisci → Nuova distribuzione → Applicazione web.
      Esegui come: me. Chi ha accesso: chiunque.
      Copia l'indirizzo che finisce con /exec e mandalo a Elisa.
   5. Elisa lo mette in index.html al posto di INDIRIZZO_DA_INCOLLARE
      e apre la PR. Pubblica Ilias.

   ------------------------------------------------------------
   IL PEZZO DA METTERE NELLA PAGINA (lo fa Elisa, non va qui dentro)

   <script>
   (function(){
     var MODULO = 'INDIRIZZO_DA_INCOLLARE';   // .../exec
     var f = document.getElementById('modulo-contatto');
     if (!f) return;
     f.addEventListener('submit', function (ev) {
       ev.preventDefault();
       var dati = new FormData(f);
       dati.append('origine', location.pathname);
       fetch(MODULO, { method: 'POST', mode: 'no-cors', body: dati });
       f.innerHTML = '<p class="grazie">Grazie. Ti rispondo io, entro un giorno lavorativo. — Ilias</p>';
     });
   })();
   </script>

   Il modulo deve avere: id="modulo-contatto", i campi con name="nome",
   "locale", "email", "telefono", "messaggio", la casella del consenso
   con name="consenso", e un campo nascosto name="lasciami-vuoto" che
   le persone non vedono (serve a scartare i programmi automatici).

   Con mode no-cors la risposta non si può leggere: il ringraziamento
   si mostra subito. Se il foglio non risponde, la riga si perde, quindi
   Elisa controlla il foglio ogni lunedì finché non è provato.

   ------------------------------------------------------------
   PRIVACY. I contatti finiscono in un Foglio Google del titolare
   dell'account di al pass!. Va scritto nell'informativa (pratica
   LEG-2026-010, Giorgia): quali dati, perché, dove stanno, per quanto
   tempo, e come si chiede la cancellazione.
   ============================================================ */

const FOGLIO = 'IDENTIFICATIVO_DEL_FOGLIO';
const PAGINA = 'Contatti dal sito';

function doPost(e) {
  try {
    const d = (e && e.parameter) || {};

    // campo esca: se è pieno, l'ha compilato un programma automatico
    if (d['lasciami-vuoto']) {
      return risposta({ ok: true, saltato: true });
    }

    const foglio = SpreadsheetApp.openById(FOGLIO).getSheetByName(PAGINA)
                || SpreadsheetApp.openById(FOGLIO).getSheets()[0];

    foglio.appendRow([
      new Date(),
      taglia(d.nome),
      taglia(d.locale),
      taglia(d.email),
      taglia(d.telefono),
      taglia(d.messaggio, 2000),
      d.consenso ? 'sì' : 'no',
      taglia(d.origine)
    ]);

    return risposta({ ok: true });
  } catch (err) {
    console.error(err);
    return risposta({ ok: false, errore: String(err) });
  }
}

function doGet() {
  return risposta({ ok: true, nota: 'Questo indirizzo accetta solo invii dal modulo.' });
}

function taglia(v, max) {
  return String(v == null ? '' : v).slice(0, max || 300);
}

function risposta(oggetto) {
  return ContentService
    .createTextOutput(JSON.stringify(oggetto))
    .setMimeType(ContentService.MimeType.JSON);
}
