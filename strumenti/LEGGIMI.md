# La cassetta degli attrezzi di al pass!

Qui dentro stanno gli strumenti che si usano più di una volta. **La regola è una sola: niente si rifà due volte.** Se durante un lavoro nasce uno script, un modello o una lista che servirà ancora, finisce qui con un nome che si capisce, e una riga in questa tabella. Se invece serve una volta sola, non entra.

Perché esiste: fino al 6/11/2026 i controlli del sito e dell'ortografia venivano riscritti da zero a ogni sessione. Tempo buttato, e due volte su due il risultato era diverso.

Vive nel repository del sito (`ilyassfdail1-hash/alpass-sito`), quindi resta anche quando la sessione finisce.

## Cosa c'è

| File | A cosa serve | Chi lo tiene | Dal |
| --- | --- | --- | --- |
| `collaudo.js` | Dodici controlli su una pagina del sito, a 390 e a 1280 px: larghezza, immagini descritte, un solo h1, titolo e descrizione, link interni, richieste a domini esterni, errori JavaScript, contrasto della testata a ogni punto dello scorrimento, parole vietate, cognome fuori dalle pagine legali. | Elisa (Tech) | 6/11/2026 |
| `ortografia.py` | Ortografia italiana del testo della pagina, come lo legge una persona, con il dizionario it_IT; più le regole di scrittura nostre (menù, e-mail, +39, lo spazio prima dell'euro, il marchio scritto giusto) e le parole che non vanno mai verso il pubblico. | Luca (parole), controlla Elisa | 6/11/2026 |
| `dizionario/it_IT.aff`, `dizionario/it_IT.dic` | Dizionario italiano di LibreOffice. Non si tocca. | — | 6/11/2026 |
| `modulo-contatti.gs` | Lo script del Foglio Google che riceve il modulo di contatto del sito e ci salva dentro i contatti, con il campo esca contro i programmi automatici. Dentro ci sono anche i cinque passi per montarlo e il pezzo da mettere nella pagina. | Elisa (Tech) | 6/11/2026 |
| `dizionario/nostre.txt` | Le parole giuste che il dizionario non conosce (marchi, sigle, nomi propri). Una per riga. | Luca | 6/11/2026 |

## Come si usano

Servono una volta sola, all'inizio: `npm i -D playwright` e `pip install spylls` (nel contenitore ci sono già).

```bash
cd alpass-sito
python3 -m http.server 8099 &        # il server locale, serve a tutti e due

node strumenti/collaudo.js                       # tutte le pagine
node strumenti/collaudo.js index.html tech.html  # solo alcune

python3 strumenti/ortografia.py                  # tutte le pagine
python3 strumenti/ortografia.py --testo "una frase da controllare"
```

Tutti e due stampano una riga `PASS` o `FAIL` per controllo, **con la prova accanto** (un numero, un nome di elemento, una parola), ed escono con codice 1 se qualcosa fallisce. Nessuno dei due dà pareri: dicono solo cosa hanno misurato.

## La regola del ferma-tutto

Se **più di due controlli falliscono al primo giro**, non si rattoppa il risultato: ci si ferma e si guarda quale passo del processo li ha causati. Lo dice anche lo strumento, da solo, quando succede.

## Cosa trovarono il primo giorno
Il 6/11/2026, al primo giro sulle quattro pagine online:
- `index.html` **non aveva nessun `<h1>`**: la home del sito era senza titolo principale. Corretto: la promessa («Ti riempiamo la sala. Poi facciamo tornare i conti.») è diventata l'`h1`, con la stessa resa di prima.
- `privacy.html` e `cookie.html` **non avevano la descrizione** per i motori di ricerca. Aggiunta.
- La testata scendeva sotto 4,5:1 di contrasto per circa tre decimi di secondo, durante la dissolvenza del fondo. Il fondo ora cambia di colpo e la dissolvenza resta solo sul colore del testo.

Nessuna di queste tre cose era stata vista dai collaudi fatti a occhio nelle settimane prima.
