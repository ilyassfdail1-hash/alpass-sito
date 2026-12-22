# Il contatore del sito

- `conta.php` riceve un segnale dalla pagina e aggiunge 1 alla somma del giorno. Non salva IP, browser, orario o identificativi e non usa cookie.
- `numeri.php` mostra le somme: visite, nome scritto, voto, modulo, provenienza. Si apre con una parola d'ordine.
- `numeri-chiave.php` contiene l'impronta della parola d'ordine: `<?php return '...';`. Non va mai nel repository.
- `numeri-dati/` si crea da sola sul server. Quando si carica il sito, non va cancellata.
- Per sapere da dove arriva la gente, nei link si aggiunge la provenienza: `https://www.alpass.it/?da=instagram`. Vale anche per le guide, per esempio `https://www.alpass.it/calcolo-food-cost.html?da=partner`. Valori ammessi: instagram, facebook, google, whatsapp, volantino, biglietto, partner, email.
- Il segnale parte solo su alpass.it e non parte se il browser chiede di non essere seguito.

# Il film in tre dimensioni

`strumenti/film3d/film3d.js` è il sorgente (Tic e la comanda stanno in `tic3d.js`, nella stessa cartella). Si costruisce con `npm i three@0.188 esbuild` e
`npx esbuild film3d.js --bundle --minify --format=esm --outfile=../../js/film3d.min.js`.
Il contatore segna «Metà del film» e «Fine del film» solo se chi guarda si ferma lì mezzo secondo: chi preme «Salta il film» non conta.
Le immagini ferme in `img/` sono gli stessi disegni, per chi non ha il 3D.
