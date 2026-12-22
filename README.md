# Sito di al pass!

alpass.it. Una pagina sola, servita da Aruba (Hosting Basic Linux, con PHP). Caratteri Bricolage Grotesque, Courier Prime e Doto (licenza SIL OFL, in `fonts/`). Nessun cookie sulle pagine pubbliche, nessuna richiesta ad altri siti all'apertura.

Dal 22/12/2026 la pagina è rifatta da zero: si apre con un film in tre dimensioni che va avanti mentre si scorre (`js/film3d.min.js`, sorgente in `strumenti/film3d/`): Tic, la mascotte, stampa la comanda con il nome del locale e la comanda attraversa sala, cucina e telefono; poi prima e dopo, voto del locale, conto del posto vuoto, listino, chef, regole, modulo. Senza 3D, senza JavaScript, con il risparmio dati, con «riduci movimento», su schermi più stretti di 340 o più bassi di 500 punti e sui computer troppo lenti il film non parte e restano le immagini in `img/`.

Le visite si contano con `conta.php` e si leggono in `numeri.php`: vedi `strumenti/MISURA.md`.

Prima di pubblicare: `node strumenti/collaudo.js` e `python3 strumenti/ortografia.py`, con `python3 -m http.server 8099` acceso.
