# Sito di al pass!

alpass.it. Una pagina sola, servita da Aruba (Hosting Basic Linux, con PHP). Caratteri Bricolage Grotesque, Courier Prime e Doto (licenza SIL OFL, in `fonts/`). Nessun cookie sulle pagine pubbliche, nessuna richiesta ad altri siti all'apertura.

Dal 22/12/2026 la pagina è rifatta da zero: Tic, la mascotte, è in tre dimensioni (`js/tic3d.min.js`, sorgente in `strumenti/tic3d/`) e stampa la comanda con il nome del locale; poi prima e dopo, voto del locale, conto del posto vuoto, listino, chef, regole, modulo. Senza 3D o senza JavaScript restano le immagini in `img/`.

Le visite si contano con `conta.php` e si leggono in `numeri.php`: vedi `strumenti/MISURA.md`.

Prima di pubblicare: `node strumenti/collaudo.js` e `python3 strumenti/ortografia.py`, con `python3 -m http.server 8099` acceso.
