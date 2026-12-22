/* al pass! — funzioni delle guide: contatore senza cookie, menù, copia. Vedi strumenti/MISURA.md */
(()=>{
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  window.euro=n=>n.toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:'always'})+' €';
  window.waLink=t=>'https://wa.me/393500663789?text='+encodeURIComponent(t);

  /* contatore: gli stessi segnali e le stesse provenienze della pagina principale */
  const FONTI=['instagram','facebook','google','whatsapp','volantino','biglietto','partner','email'];
  const q=(new URLSearchParams(location.search).get('da')||'').toLowerCase();let h='';
  try{h=document.referrer?new URL(document.referrer).hostname:'';}catch(e){}
  const da=FONTI.includes(q)?q:!h?'diretto':/alpass\.it$/.test(h)?'interno':FONTI.slice(0,4).find(f=>h.includes(f))||'altro';
  const attivo=/(^|\.)alpass\.it$/.test(location.hostname)&&!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1'&&navigator.sendBeacon, fatti=new Set();
  const conta=window.conta=e=>{if(fatti.has(e))return;fatti.add(e);if(!attivo)return;const d=new FormData();d.append('e',e);d.append('da',da);navigator.sendBeacon('conta.php',d);};
  const pagina={'calcolo-food-cost':'guida-food-cost','scheda-google-ristorante':'guida-scheda','rispondere-recensioni-ristorante':'guida-recensioni'}[(location.pathname.split('/').pop()||'').replace('.html','')];
  if(pagina)conta(pagina);
  /* la provenienza passa alla pagina dopo dentro il link, senza salvare niente */
  if(FONTI.includes(da))$$('a[href*=".html"]').forEach(a=>{const v=a.getAttribute('href');if(/^https?:/.test(v))return;const [p,f]=v.split('#');a.setAttribute('href',p+'?da='+da+(f?'#'+f:''));});
  document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;const v=a.getAttribute('href');if(v.startsWith('tel:'))conta('telefono');else if(v.includes('wa.me'))conta('whatsapp');else if(v.startsWith('mailto:'))conta('email');});

  const m=$('.menu'),nav=$('#nav');
  const apri=v=>{nav.classList.toggle('aperto',v);m.setAttribute('aria-expanded',v);m.textContent=v?'Chiudi':'Menù';};
  m.addEventListener('click',()=>apri(!nav.classList.contains('aperto')));
  nav.addEventListener('click',e=>{if(e.target.closest('a'))apri(false);});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('aperto')){apri(false);m.focus();}});

  const barra=$('.barra');
  if(barra&&'IntersectionObserver' in window){const v=new Set(),io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?v.add(e.target):v.delete(e.target));barra.classList.toggle('su',!v.size);});$$('.capo,.chiusa,.calcolo').forEach(z=>io.observe(z));}
  $$('[data-copia]').forEach(b=>b.addEventListener('click',()=>{const t=document.getElementById(b.dataset.copia).textContent.trim();const no=()=>{b.textContent='Seleziona il testo e copialo';};if(!navigator.clipboard)no();else navigator.clipboard.writeText(t).then(()=>{b.textContent='Copiato';setTimeout(()=>{b.textContent='Copia la risposta';},2000);},no);}));
})();
