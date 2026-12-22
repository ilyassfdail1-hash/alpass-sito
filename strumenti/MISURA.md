# Il contatore del sito

- `conta.php` riceve un segnale dalla pagina e aggiunge 1 alla somma del giorno. Non salva IP, browser, orario o identificativi e non usa cookie.
- `numeri.php` mostra le somme: visite, voto, modulo, provenienza. Si apre con una parola d'ordine.
- `numeri-chiave.php` contiene l'impronta della parola d'ordine: `<?php return '...';`. Non va mai nel repository.
- `numeri-dati/` si crea da sola sul server. Quando si carica il sito, non va cancellata.
- Per sapere da dove arriva la gente, nei link si aggiunge la provenienza: `https://www.alpass.it/?da=instagram`. Vale anche per le guide, per esempio `https://www.alpass.it/calcolo-food-cost.html?da=partner`. Valori ammessi: instagram, facebook, google, whatsapp, volantino, biglietto, partner, email.
- Il segnale parte solo su alpass.it e non parte se il browser chiede di non essere seguito.
- «Metà della storia» vuol dire che chi guarda è arrivato dove l'orologio torna indietro; «Fine della storia» che ha visto lo scontrino.
