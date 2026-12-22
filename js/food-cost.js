/* calcolo del food cost di un piatto: tutto nel telefono di chi lo usa, niente viene inviato */
(()=>{
  const $=s=>document.querySelector(s), righe=$('#righe');
  const esempio=[['Tagliatelle fresche',120,6,0],['Carne per il ragù',90,11,5],['Pomodoro',60,2.2,0],['Sedano, carota, cipolla',30,2,20],['Parmigiano',10,19,0],['Olio',8,9,0]];
  let n=0,usato=false;
  /* numeri scritti all'italiana: «1.000» è mille, «1.200,50» è milleduecento e mezzo, «12.50» resta dodici e mezzo */
  const num=i=>{let t=String(i.value).replace(/^\D*[.,]\s+|^\D*€\s*[.,]/,'').replace(/[^\d.,-]/g,'');if(t.includes(','))t=t.replace(/\./g,'').replace(',','.');else if(/^[1-9]\d{0,2}(\.\d{3})+$/.test(t))t=t.replace(/\./g,'');return Math.max(0,parseFloat(t)||0);};
  function aggiungi(v=['','','',0]){
    n++;const d=document.createElement('div');d.className='riga';
    d.innerHTML=`<label>Ingrediente<input id="i${n}n" autocomplete="off"></label><label>Grammi<input id="i${n}g" inputmode="decimal"></label><label>€ al kg<input id="i${n}p" inputmode="decimal"></label><label>Scarto %<input id="i${n}s" inputmode="decimal"></label><button class="togli" type="button">×</button><span class="costo num"></span>`;
    d.querySelectorAll('input').forEach((x,k)=>{x.value=String(v[k]).replace('.',',');});
    const t=d.querySelector('.togli');t.setAttribute('aria-label','Togli '+(v[0]||'ingrediente'));t.onclick=()=>{d.remove();conto();};d.querySelector('input').addEventListener('input',e=>t.setAttribute('aria-label','Togli '+(e.target.value.trim()||'ingrediente')));
    righe.append(d);return d;
  }
  function conto(){
    let tot=0;
    righe.querySelectorAll('.riga').forEach(r=>{const [,g,p,s]=r.querySelectorAll('input');const sc=Math.min(num(s),95)/100;const c=num(g)/1000*num(p)/(1-sc);tot+=c;r.querySelector('.costo').textContent=`Costa ${euro(c)} a porzione`;});
    const prezzo=num($('#c-prezzo')),netto=prezzo/1.1,resta=netto-tot,fc=netto?tot/netto*100:0,ob=Math.min(num($('#c-obiettivo')),100),pz=num($('#c-pezzi'));
    const pc=x=>x.toLocaleString('it-IT',{maximumFractionDigits:1})+'\u00a0%';
    const ok=tot>0&&netto>0,vuoto='–';$('#r-fc').textContent=ok?pc(fc):vuoto;$('#r-costo').textContent=tot>0?euro(tot):vuoto;$('#r-netto').textContent=netto>0?euro(netto):vuoto;$('#r-resta').textContent=ok?euro(resta):vuoto;
    $('#r-mese').textContent=ok&&pz>0?euro(resta*pz*52/12):vuoto;$('#r-prezzo').textContent=tot>0&&ob>0?euro(tot/(ob/100)*1.1):vuoto;$('#r-ob').textContent=ob>0?pc(ob):'food cost che vuoi';
    $('#c-wa').href=waLink(!ok?'Ciao Ilias, vorrei un parere sul costo di un piatto.':`Ciao Ilias, ho fatto il conto di un piatto sul sito: costo ${euro(tot)}, prezzo ${euro(prezzo)}, food cost ${pc(fc)}. Vorrei un parere.`);
  }
  esempio.forEach(aggiungi);conto();
  document.querySelector('.calcolo').addEventListener('input',()=>{conto();if(!usato){usato=true;window.conta('calcolo');}});
  $('#aggiungi').onclick=()=>{aggiungi().querySelector('input').focus();conto();};
  $('#svuota').onclick=()=>{righe.textContent='';aggiungi().querySelector('input').focus();conto();};
})();
