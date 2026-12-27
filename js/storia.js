/* al pass! — la storia di un tavolo, raccontata scorrendo (22/12/2026). Nessuna libreria. */
(()=>{
const sez=document.querySelector('#storia');if(!sez)return;
/* cifre a puntini, come il display di una bilancia */
const G={0:'01110100011001110101110011000101110',1:'00100011000010000100001000010001110',2:'01110100010000100010001000100011111',3:'11111000100010000010000011000101110',4:'00010001100101010010111110001000010',5:'11111100001111000001000011000101110',6:'00110010001000011110100011000101110',7:'11111000010001000100010000100001000',8:'01110100011000101110100011000101110',9:'01110100011000101111000010001001100'};
const punti=(testo,col='#fff')=>{let x=0,s='';for(const c of testo){if(c===':'){s+=`<rect x="${x}" y="2" width=".84" height=".84" fill="${col}"/><rect x="${x}" y="4" width=".84" height=".84" fill="${col}"/>`;x+=2;continue}
  [...G[c]].forEach((v,i)=>s+=`<rect x="${x+i%5}" y="${i/5|0}" width=".84" height=".84" fill="${col}"${v==='1'?'':' opacity=".1"'}/>`);x+=6}
  return`<svg viewBox="0 0 ${x-1.16} 6.84" aria-hidden="true">${s}</svg>`};
sez.querySelectorAll('.punti').forEach(e=>{e.setAttribute('role','img');e.setAttribute('aria-label',e.dataset.t);e.innerHTML=punti(e.dataset.t,e.dataset.c?'#F7941D':'#fff')});

const scene=[...sez.querySelectorAll('.scena')],N=scene.length-1,ora=sez.querySelector('.ora'),palco=sez.querySelector('.palco');
const P=scene.map(e=>({e,detto:e.querySelector('.detto'),vista:e.querySelector('.vista'),tel:e.querySelector('.telefono'),conto:e.querySelector('.conto'),com:e.querySelector('.banco:not(.stampa) .comanda'),min:(([h,m])=>h*60+ +m)(e.dataset.ora.split(':'))}));
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>(x=cl(x))*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t;
/* posa del telefono a ogni scena: x, y, z in gradi, grandezza */
const GIORNO=4; /* da questa scena in poi ci siamo noi: il fondo diventa chiaro */
const L=[[14,-26,7,1.06],[1,-5,0,1.34],[3,9,-1,1.02],[4,-10,1,1],[10,-20,4,1.02],[3,9,-1,1.02],[2,-8,0,1.02],[2,-8,0,1],[2,-8,0,1]];
const S=[[16,-12,3,1],[4,-5,0,1],[4,5,0,1],[4,-5,0,1],[10,-9,1.5,1],[4,5,0,1],[4,-5,0,1],[4,0,0,1],[4,0,0,1]];
const quieto=matchMedia('(prefers-reduced-motion:reduce)');
let s=0,meta=0,gira=false,ultima='';
const leggi=()=>{const r=sez.getBoundingClientRect(),t=sez.offsetHeight-palco.offsetHeight;meta=cl((parseFloat(getComputedStyle(palco).top)-r.top)/t)*N};
/* sul telefono l'immagine parte sotto il testo più lungo, così non copre mai i pulsanti */
let giu=[];
const misura=()=>{const st=innerWidth/innerHeight<1.05,f=q=>q.detto.offsetTop+q.detto.offsetHeight+16,m=Math.max(...P.slice(1,7).map(f));
  giu=st?P.map((q,k)=>k===0||k>6?f(q):m):[];P.forEach((q,k)=>st?q.e.style.setProperty('--giu',giu[k]+'px'):q.e.style.removeProperty('--giu'))};
const mostra=()=>{
  const i=Math.min(N-1,Math.floor(s)),f=s-i,t=sm((f-.32)/.36),pose=innerWidth/innerHeight<1.05?S:L;
  const p=pose[i].map((v,k)=>mix(v,pose[i+1][k],t));
  sez.style.setProperty('--rx',p[0]+'deg');sez.style.setProperty('--ry',p[1]+'deg');sez.style.setProperty('--rz',p[2]+'deg');sez.style.setProperty('--z',p[3]);
  sez.style.setProperty('--su',sm((s-3.42)/.22));
  const m=Math.round(mix(P[i].min,P[i+1].min,t)),o=String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  const col=s>GIORNO-.45?'#2B3F95':'#fff';if(o+col!==ultima){ora.innerHTML=punti(o,col);ultima=o+col}
  if(window.conta){if(s>GIORNO)conta('storia-meta');if(s>N-.3)conta('storia-fine')}
  P.forEach((q,k)=>{const d=s-k,qui=Math.abs(d)<.76;q.e.classList.toggle('qui',qui);q.e.classList.toggle('attiva',Math.abs(d)<.45);if(!qui)return;
    const primo=k===0&&d<0,ult=k===N&&d>0,a=primo||ult?1:1-sm((Math.abs(d)-.35)/.12);
    q.detto.style.opacity=a;q.detto.style.transform=`translateY(${(1-a)*(d<0?14:-10)}px)`;
    /* il telefono nuovo copre quello di prima: sembra lo stesso che cambia schermata. Al pass il telefono scende e lascia il posto */
    const cambio=k===7||k===8,entra=primo||k===1?1:cambio?sm((d+.5)/.15):sm((d+.64)/.28),esce=k===6||k===7?1-sm((d-.36)/.15):k===0?(d<.5?1:0):d>.66?0:1;
    if(k===1&&d<-.5){q.vista.style.opacity=0;return}
    q.vista.style.opacity=cambio?Math.min(entra,esce):esce;
    if(q.tel)q.tel.style.clipPath=entra<1?`inset(${(1-entra)*100}% -30% -30% -30%)`:'';
    q.vista.style.transform=k===6?`translateY(${(1-esce)*22}vh)`:cambio?`translateY(${(1-entra)*(giu.length?14:-14)+(1-esce)*14}vh)`:giu.length&&k===0?`translateY(${(giu[1]-giu[0])*sm((d-.4)/.1)}px)`:'';
    /* la scheda scorre da sola di qualche riga, così si vede anche la seconda risposta */
    if(k===5)q.tel.style.setProperty('--sc',-(giu.length?9:6)*sm((d+.12)/.4)+'em');
    if(q.com)q.com.style.transform=`rotate(${Math.sin(d*7)*2.4*(1-sm((d+.1)/.5))-1.2}deg)`;
    if(q.conto)q.conto.style.transform=`translateY(${(1-sm((d+.5)/.46))*100}%)`;
  });
};
const passo=()=>{const d=meta-s;s=Math.abs(d)<.0015?meta:s+d*.16;mostra();if(s!==meta)requestAnimationFrame(passo);else gira=false};
const muovi=()=>{if(!sez.classList.contains('vivo'))return;leggi();if(window.STORIA_FERMA){s=meta;mostra();return}if(!gira){gira=true;requestAnimationFrame(passo)}};
const decidi=()=>{const v=!quieto.matches&&innerHeight>=480;
  if(v!==sez.classList.contains('vivo')){sez.classList.toggle('vivo',v);if(!v)sez.querySelectorAll('.detto,.vista,.comanda,.telefono').forEach(e=>e.removeAttribute('style'))}
  if(v){misura();leggi();s=meta;mostra()}};
if(document.fonts)document.fonts.ready.then(()=>{if(sez.classList.contains('vivo')){misura();mostra()}});
addEventListener('scroll',muovi,{passive:true});addEventListener('resize',decidi);quieto.addEventListener('change',decidi);
/* con la tastiera: chi arriva su un pulsante vede la sua scena */
sez.addEventListener('focusin',e=>{const k=scene.indexOf(e.target.closest('.scena'));if(k<0||!sez.classList.contains('vivo')||!e.target.matches(':focus-visible')||Math.abs(meta-k)<.3)return;
  scrollTo({top:sez.offsetTop+(sez.offsetHeight-palco.offsetHeight)*k/N-(k?0:sez.offsetTop),behavior:'instant'})});
decidi();
})();
