/* il voto del locale: una domanda alla volta, il risultato resta nel telefono */
(()=>{
  const $=s=>document.querySelector(s);
  const D=[
   ['Su Google i tuoi orari sono giusti, anche per le feste?','Metti gli orari giusti su Google, feste comprese','Apri il profilo dell\'attività su Google, vai negli orari speciali e inserisci adesso le chiusure e le aperture delle prossime feste.'],
   ['Hai risposto a tutte le recensioni degli ultimi tre mesi?','Rispondi alle recensioni degli ultimi tre mesi','Parti dalle negative, una al giorno. Se non sai cosa scrivere, nella nostra guida ci sono quattro risposte da copiare.'],
   ['Il menù si legge bene dal telefono, con gli allergeni?','Metti il menù sul telefono, con gli allergeni','Una pagina da scorrere, non una foto e non un PDF da ingrandire. Accanto a ogni piatto, gli allergeni.'],
   ['Si può prenotare con un messaggio, anche in pieno servizio?','Fai prenotare con un messaggio','Metti il link di WhatsApp sulla scheda Google e su Instagram, con una risposta automatica che dice quando rispondi.'],
   ['Sai quanto ti resta su ognuno dei cinque piatti che vendi di più?','Fai il conto dei cinque piatti che vendi di più','Usa il nostro calcolo del food cost: un piatto alla volta, con le grammature vere.'],
   ['Le foto del locale su Google sono di quest\'anno?','Cambia le foto su Google','Tre foto vere bastano per partire: l\'ingresso di sera, la sala con la gente, il piatto che vendi di più.'],
   ['Nell\'ultimo mese hai pubblicato una novità su Google, Instagram o Facebook?','Pubblica una novità al mese','Un piatto nuovo, una serata, una chiusura: basta che chi ti cerca veda che il locale è vivo.'],
   ['Hai i contatti di chi è già venuto, con il suo permesso?','Raccogli i contatti di chi torna','Chiedi il permesso al momento del conto e segna chi ha detto sì. Senza quel sì, niente messaggi.']
  ];
  const r=[];let i=0;const box=$('#domanda'),fine=$('#risultato');
  function mostra(f){$('#conta-q').textContent=`Domanda ${i+1} di ${D.length}`;$('#avanza').style.width=(i/D.length*100)+'%';$('#testo-q').textContent=D[i][0];$('#indietro').hidden=!i;if(f)$('#testo-q').focus();}
  function rispondi(v){r[i]=v;if(i===0)window.conta('voto-iniziato');if(++i<D.length)mostra(true);else finisci();}
  function finisci(){
    const v=Math.round(r.filter(Boolean).length/D.length*100),no=D.filter((d,k)=>!r[k]);
    box.hidden=true;fine.hidden=false;$('#punti').textContent=v;
    $('#frase').textContent=!no.length?'Il locale è in ordine. Adesso si sceglie la serata da riempire.':v>=63?'Sei a buon punto: manca poco.':v>=38?'Sei a metà: chi ti cerca dal telefono trova dei buchi.':'Oggi chi ti cerca dal telefono rischia di scegliere un altro locale.';
    $('#titolo-fare').hidden=!no.length;
    const ul=$('#fare');ul.textContent='';no.slice(0,3).forEach(d=>{const li=document.createElement('li'),h=document.createElement('h3'),p=document.createElement('p');h.textContent=d[1];p.textContent=d[2];li.append(h,p);ul.append(li);});
    $('#wa-voto').href=waLink(`Ciao Ilias, ho fatto il voto del locale sul sito: ${v} su 100.`+(no.length?` Da sistemare: ${no.slice(0,3).map(d=>d[1].toLowerCase()).join('; ')}.`:'')+' Il mio locale è: ');
    window.conta('voto-finito');$('#frase').focus();fine.scrollIntoView({block:'start'});
  }
  $('#si').onclick=()=>rispondi(true);$('#no').onclick=()=>rispondi(false);
  $('#indietro').onclick=()=>{i--;mostra(true);};
  $('#rifai').onclick=()=>{i=0;r.length=0;fine.hidden=true;box.hidden=false;mostra(true);};
  mostra(false);
})();
