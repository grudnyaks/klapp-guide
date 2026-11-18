/* ---------- 4.50: состав INCI из карточки — копировать текстом или отправить картинкой / PDF / текстом. Префикс ics. ---------- */
function icsRef(ref){const m=String(ref).match(/^(.*?)(?:([#@])(\d+))?$/),p=itemById[m[1]];if(!p)return null;const L=p._l||{};
  if(!m[2])return {name:p.name,sub:[L.name,p.art?'арт. '+p.art:'',p.vol].filter(Boolean).join(' · '),it:p.it||[],file:p.art};
  const i=+m[3];
  if(m[2]==='#'){const st=(p.steps||[])[i];return st?{name:st.name,sub:['Набор «'+p.sub+'»',L.name,'шаг '+(i+1)].filter(Boolean).join(' · '),it:st.it||[],file:p.art+'-shag'+(i+1)}:null;}
  const c=String((p.composition||[])[i]||'').replace(/^\d+\.\s*/,'').replace(/\s+[\d,.]+\s*(?:мл|г|шт).*$/,'');
  return {name:c||'Компонент набора',sub:['Набор «'+p.sub+'»',L.name].filter(Boolean).join(' · '),it:(p.cit||[])[i]||[],file:p.art+'-'+(i+1)};}
/* состав одной строкой; ⟦МАСКА⟧ → отдельный абзац «Маска: …» */
function icsParts(it){const out=[];let cur={h:'',t:[]};it.forEach(t=>{let s=Array.isArray(t)?t[0]:t;const al=Array.isArray(t)&&compById[t[1]]&&compById[t[1]].r==='allergen';const m=s.match(/^⟦([^⟧]+)⟧\s*/);
    if(m){if(cur.t.length)out.push(cur);cur={h:m[1].charAt(0)+m[1].slice(1).toLowerCase(),t:[]};s=s.slice(m[0].length);}cur.t.push(s+(al?'*':''));});
  if(cur.t.length)out.push(cur);return out.map(x=>({h:x.h,t:x.t.join(', ')}));}
const icsAl=it=>it.some(t=>Array.isArray(t)&&compById[t[1]]&&compById[t[1]].r==='allergen');
function icsText(R){const P=icsParts(R.it);return [R.name,R.sub,'','Состав (INCI):',...P.map(x=>(x.h?x.h+': ':'')+x.t+'.'),'','KLAPP Skin Care Science'].join('\n').replace(/\n{3,}/g,'\n\n');}
async function icsCanvas(R){await fontsReady();const W=1080,PX=84,IW=W-2*PX,RED='#FF4438',INK='#1d1d1b',GR='#77766f';
  const m=document.createElement('canvas').getContext('2d'),ops=[];let y=96;
  const T=(t,f,c,lh,o)=>{m.font=f;wrapLines(m,t,IW).forEach(l=>{ops.push({t:l,f,c,y:y+lh*.78,ls:o&&o.ls});y+=lh;});};
  T('KLAPP · SKIN CARE SCIENCE','500 22px Jost',RED,34,{ls:'4px'});y+=26;
  T(R.name,'400 54px Jost',INK,66);y+=6;T(R.sub,'300 28px Jost',GR,40);y+=34;ops.push({line:y});y+=46;
  T('СОСТАВ (INCI)','500 24px Jost',RED,36,{ls:'3px'});y+=12;
  icsParts(R.it).forEach((p,i)=>{if(i)y+=18;if(p.h)T(p.h,'500 28px Jost',INK,40);T(p.t+'.','300 30px Jost',INK,45);});
  if(icsAl(R.it)){y+=20;T('* аллерген отдушки по регламенту ЕС','300 23px Jost',GR,34);}
  const sg=typeof proSign==='function'?proSign():'';y+=40;const fy=y;y+=sg?196:96;
  const c=document.createElement('canvas'),x=c.getContext('2d');shSize(c,x,W,Math.max(1080,Math.ceil(y)));const H=Math.max(1080,Math.ceil(y));
  x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle=RED;x.fillRect(0,0,W,14);
  ops.forEach(o=>{if(o.line){x.fillStyle='#e6e4dd';x.fillRect(PX,o.line,IW,2);return;}x.font=o.f;x.fillStyle=o.c;try{x.letterSpacing=o.ls||'0px';}catch(e){}x.fillText(o.t,PX,o.y);});
  try{x.letterSpacing='0px';}catch(e){}
  x.fillStyle=INK;x.fillRect(0,H-(H-fy),W,H-fy);x.font='300 24px Jost';x.fillStyle='#c9c8c2';
  const fl=sg?wrapLines(x,sg,IW).slice(0,2):[];fl.forEach((l,i)=>x.fillText(l,PX,fy+52+i*36));
  x.font='500 20px Jost';x.fillStyle='#a5a49e';try{x.letterSpacing='3px';}catch(e){}x.fillText('KLAPP PRO',PX,H-34);try{x.letterSpacing='0px';}catch(e){}
  return c;}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-incicp],[data-incish]');if(!b)return;e.preventDefault();e.stopPropagation();
  const R=icsRef(b.dataset.incicp||b.dataset.incish);if(!R||!R.it.length)return;const txt=icsText(R);
  if(b.dataset.incicp){(async()=>{try{await navigator.clipboard.writeText(txt);toast('Состав скопирован');}catch(_){try{const t=document.createElement('textarea');t.value=txt;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();toast('Состав скопирован');}catch(__){toast('Не удалось скопировать');}}})();
    try{statEv('состав','копировать · '+R.name);}catch(_){}return;}
  askFormat({title:'Состав INCI',file:'KLAPP-INCI-'+String(R.file||'').replace(/[^\w-]+/g,''),short:R.name,text:txt,canvas:()=>icsCanvas(R)});},true);
window.__klappInci={ref:icsRef,text:r=>icsText(icsRef(r)),canvas:r=>icsCanvas(icsRef(r))};
