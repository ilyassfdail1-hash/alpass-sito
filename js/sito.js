/* al pass! — funzioni comuni a tutte le pagine nuove (22/12/2026) */
(()=>{
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const TEL='393500663789';

  /* i vecchi link (biografie, volantini) portano ancora nel posto giusto */
  const vecchi={'#listino':'#prezzi','#fine':'#contatto','#controllo':'voto-del-locale.html','#app':'app.html','#prima-dopo':'#storia','#google':'#storia','#voto':'voto-del-locale.html'}[location.hash];
  if(vecchi&&$('#storia')) location.replace(vecchi);
  window.euro=n=>n.toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:'always'})+'\u00a0€';

  /* ---------- contatore nostro: niente cookie, niente IP, solo somme del giorno. Vedi strumenti/MISURA.md ---------- */
  const FONTI=['instagram','facebook','google','whatsapp','volantino','biglietto','partner','email'];
  const q=(new URLSearchParams(location.search).get('da')||'').toLowerCase();let h='';
  try{h=document.referrer?new URL(document.referrer).hostname:'';}catch(e){}
  const da=FONTI.includes(q)?q:!h?'diretto':/alpass\.it$/.test(h)?'interno':FONTI.slice(0,4).find(f=>h.includes(f))||'altro';
  const attivo=/(^|\.)alpass\.it$/.test(location.hostname)&&!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1'&&navigator.sendBeacon, fatti=window.contati=new Set();
  const conta=window.conta=e=>{if(fatti.has(e))return;fatti.add(e);if(!attivo)return;const d=new FormData();d.append('e',e);d.append('da',da);navigator.sendBeacon('conta.php',d);};
  const pagina=(location.pathname.split('/').pop()||'index').replace('.html','');
  conta({index:'visita',app:'pagina-app','voto-del-locale':'pagina-voto','calcolo-food-cost':'guida-food-cost','scheda-google-ristorante':'guida-scheda','rispondere-recensioni-ristorante':'guida-recensioni','ristorante-su-chatgpt':'guida-chatgpt'}[pagina]||'visita');
  /* la provenienza passa alla pagina dopo dentro il link, senza salvare niente */
  if(FONTI.includes(da))$$('a[href*=".html"]').forEach(a=>{const v=a.getAttribute('href');if(/^https?:/.test(v))return;const [p,f]=v.split('#');a.setAttribute('href',p+'?da='+da+(f?'#'+f:''));});
  document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;const v=a.getAttribute('href');if(v.startsWith('tel:'))conta('telefono');else if(v.includes('wa.me'))conta('whatsapp');else if(v.startsWith('mailto:'))conta('email');});
  if('IntersectionObserver' in window){const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){conta('visto-'+e.target.id);o.unobserve(e.target);}}),{rootMargin:'-45% 0px -45% 0px'});
    ['metodo','cucina','conto','prezzi','chef','guide','domande','contatto'].forEach(i=>{const e=document.getElementById(i);if(e)o.observe(e);});}

  /* menù sul telefono */
  const m=$('.menu'),nav=$('#nav');
  if(m){const apri=v=>{nav.classList.toggle('aperto',v);m.setAttribute('aria-expanded',v);m.textContent=v?'Chiudi':'Menù';};
    m.addEventListener('click',()=>apri(!nav.classList.contains('aperto')));
    nav.addEventListener('click',e=>{if(e.target.closest('a'))apri(false);});
    addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('aperto')){apri(false);m.focus();}});}

  /* barra in basso sul telefono: c'è solo quando non si vedono già i pulsanti */
  const barra=$('.barra'), zone=$$('.apertura,#contatto,.capo,.chiusa,.quiz,.calcolo');
  if(barra&&'IntersectionObserver' in window){const v=new Set();const io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?v.add(e.target):v.delete(e.target));barra.classList.toggle('su',!v.size);});zone.forEach(z=>io.observe(z));}

  /* il tuo piatto: quanto resta, come su uno scontrino */
  const sv=$('#piatto');
  if(sv){
    const pr=$('#p-prezzo'),co=$('#p-costo');let usato=false;
    const disegna=()=>{
      const p=+pr.value,c=+co.value,netto=p/1.1,resta=netto-c;
      $('#o-prezzo').textContent=$('#c-menu').textContent=euro(p);$('#o-costo').textContent=euro(c);
      $('#c-iva').textContent='-'+euro(p-netto);$('#c-ing').textContent='-'+euro(c);$('#c-resta').textContent=euro(resta);
      $('#verdetto').textContent=resta>0?'Con questi paghi ancora personale, affitto e bollette.':'Su questo piatto ci rimetti, ancora prima di pagare personale, affitto e bollette.';
      $$('[data-piatti]').forEach(e=>{const n=Math.ceil(e.dataset.piatti/resta);e.textContent=resta>0?n+(n===1?' piatto':' piatti'):'mai';});
    };
    [pr,co].forEach(i=>i.addEventListener('input',()=>{disegna();if(!usato){usato=true;conta('piatto');}}));
    disegna();
  }

  /* modulo: scrive nel nostro foglio Google; si dice «ricevuto» solo se il foglio risponde di sì, se no si apre l'e-mail già scritta */
  const mod=$('#modulo');
  if(mod){
    const esito=$('#esito'),priv=mod.elements.privacy,box=priv.closest('.spunta');
    const DICE={nome:'Scrivi il tuo nome.',locale:'Scrivi il nome del locale.',email:'Scrivi la tua e-mail intera, per esempio nome@posta.it.'};
    const segna=(el,v)=>{el.setAttribute('aria-invalid',!v);const l=el.closest('label');if(!DICE[el.name]||!l)return;let e=l.querySelector('.errore');if(v){if(e)e.remove();el.removeAttribute('aria-describedby');return;}
      if(!e){e=document.createElement('span');e.className='errore';e.id='errore-'+el.name;l.append(e);el.setAttribute('aria-describedby',e.id);}e.textContent=DICE[el.name];};
    mod.addEventListener('input',e=>{conta('modulo-iniziato');const el=e.target;if(el.getAttribute('aria-invalid')==='true'&&el.checkValidity())segna(el,true);if(el===priv&&priv.checked)box.classList.remove('manca');if(!$('[aria-invalid="true"]',mod))esito.textContent='';});
    mod.addEventListener('submit',e=>{
      e.preventDefault();const sbagliati=[...mod.elements].filter(el=>{if(!el.name)return false;const v=el.checkValidity();segna(el,v);return !v;});
      box.classList.toggle('manca',!priv.checked);
      if(sbagliati.length){esito.textContent=sbagliati.length===1&&sbagliati[0]===priv?'Manca solo la spunta su «Ho letto l\'informativa privacy».':'Manca qualcosa: controlla i campi segnati.';sbagliati[0].focus({preventScroll:true});sbagliati[0].scrollIntoView({block:'center'});return;}
      const d=Object.fromEntries(new FormData(mod));if(d.sito_web)return;
      const corpo=`Nome: ${d.nome}\nLocale: ${d.locale}\nE-mail: ${d.email}\nTelefono: ${d.telefono||'-'}\nNovità per e-mail: ${d.novita?'sì':'no'}\n\n${d.messaggio||''}`;
      const viaEmail=()=>{location.href='mailto:info@alpass.it?subject='+encodeURIComponent('Richiesta dal sito: '+d.locale)+'&body='+encodeURIComponent(corpo);esito.textContent='Si è aperta la tua e-mail con la richiesta già scritta: premi Invia.';};
      const b=$('button[type=submit]',mod);b.disabled=true;esito.textContent='Invio in corso…';
      fetch(window.MODULO_URL,{method:'POST',body:new URLSearchParams({nome:d.nome,locale:d.locale,email:d.email,telefono:d.telefono||'',messaggio:d.messaggio||'',privacy:'si',novita:d.novita?'si':'no',sito_web:'',pagina:location.href})})
        .then(r=>r.json()).then(j=>{if(!j.ok)throw 0;conta('modulo-inviato');mod.reset();esito.textContent='Ricevuto. Ti risponde lo chef entro un giorno lavorativo.';}).catch(viaEmail).finally(()=>{b.disabled=false;});
    });
  }

  /* copia un testo */
  $$('[data-copia]').forEach(b=>b.addEventListener('click',()=>{const t=document.getElementById(b.dataset.copia).textContent.trim();const no=()=>{b.textContent='Seleziona il testo e copialo';};if(!navigator.clipboard)no();else navigator.clipboard.writeText(t).then(()=>{b.textContent='Copiato';setTimeout(()=>{b.textContent='Copia la risposta';},2000);},no);}));

  window.waLink=t=>`https://wa.me/${TEL}?text=`+encodeURIComponent(t);
})();
