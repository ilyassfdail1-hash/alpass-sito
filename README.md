# Sito di al pass!

alpass.it. Servito da Aruba (Hosting Basic Linux, con PHP). Caratteri Bricolage Grotesque, Courier Prime e Doto (licenza SIL OFL, in `fonts/`). Nessun cookie sulle pagine pubbliche, nessuna richiesta ad altri siti all'apertura.

Dal 22/12/2026 la pagina si apre con una storia sola che va avanti scorrendo (`js/storia.js`, nessuna libreria): un tavolo da quattro cerca dove cenare, trova il locale, legge una critica senza risposta, chiama a vuoto e va da un altro. Poi l'orologio torna indietro e ci siamo noi: fino a lì il fondo è scuro, da lì è chiaro. Alla fine entra lo chef con la bilancia. Con «riduci movimento», senza JavaScript o su schermi più bassi di 480 punti la storia si legge come una pagina normale. Lo stile è in `css/sito.css`, le funzioni comuni in `js/sito.js`; le pagine legali e Tech usano `brand.css`.

Le visite si contano con `conta.php` e si leggono in `numeri.php`: vedi `strumenti/MISURA.md`.

Prima di pubblicare: `node strumenti/collaudo.js` e `python3 strumenti/ortografia.py`, con `python3 -m http.server 8099` acceso.
