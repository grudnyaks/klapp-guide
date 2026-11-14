/* --- обновление базы без пересборки --- */
const KC=window.__KC, CV_ON=(BOOT&&BOOT.cv)||KC.cv, CDATE_ON=(BOOT&&BOOT.cv&&BOOT.date)||KC.date, C_LOADED=!!(BOOT&&BOOT.cv);
let CREADY=null, CBUSY=false;
const isNative=()=>!!(window.androidBridge||(window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.bridge));
const inClaude=()=>/claude\.ai|claudeusercontent|claude\.site/.test(location.host);
const cUrl=()=>inClaude()?'':KC.url||((location.protocol==='https:'&&!isNative()&&!/claude\.ai|claudeusercontent/.test(location.host))?new URL('content/',location.href).href:'');
const verCmp=(a,b)=>{a=String(a).split('.').map(Number);b=String(b).split('.').map(Number);for(let i=0;i<Math.max(a.length,b.length);i++){const x=a[i]||0,y=b[i]||0;if(x!==y)return x>y?1:-1;}return 0;};
const cDate=d=>{try{return new Date(d+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'});}catch(e){return d;}};
async function sha256hex(t){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}
function validContent(d){return d&&Array.isArray(d.lines)&&d.lines.length>=5&&d.lines.every(L=>L&&L.id&&L.name&&Array.isArray(L.pro)&&Array.isArray(L.home)&&Array.isArray(L.kits))&&Array.isArray(d.gloss)&&d.gloss.length>0&&Array.isArray(d.symptoms);}
const blobToURL=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsDataURL(b);});
async function photosSync(base,m){
  const need=Object.entries(m.ph||{}).filter(([id,h])=>((KPH[id]&&KPH[id].h)||KC.phh[id])!==h);
  if(!need.length) return 0;
  const got={}; let i=0;
  async function worker(){while(i<need.length){const [id,h]=need[i++];const r=await fetch(base+'ph/'+h+'.webp');if(!r.ok)throw new Error('photo '+id);got[id]={h,u:await blobToURL(await r.blob())};}}
  await Promise.all([worker(),worker(),worker(),worker()]);
  Object.assign(KPH,got); await window.__kcSet('photos',KPH); Object.keys(got).forEach(id=>PH[id]=got[id].u);
  return need.length;
}
/* с 3.10.1: если встроенного фото нет в сборке — тихо берём его с сайта и сохраняем в телефоне */
const PHFIX={tried:new Set(),q:new Map(),t:0};
function phRepairQueue(src){const m=/content\/ph\/([0-9a-f]+)\.webp/.exec(src||'');if(!m)return;const h=m[1];if(PHFIX.tried.has(h))return;PHFIX.tried.add(h);
  const ids=Object.keys(KC.phh||{}).filter(id=>KC.phh[id]===h&&!(KPH[id]&&KPH[id].u));if(!ids.length)return;PHFIX.q.set(h,ids);clearTimeout(PHFIX.t);PHFIX.t=setTimeout(phRepair,400);}
async function phRepair(){const base=cUrl();if(!base||navigator.onLine===false)return;const jobs=[...PHFIX.q];PHFIX.q.clear();let n=0;
  for(const [h,ids] of jobs){try{const r=await fetch(base+'ph/'+h+'.webp');if(!r.ok)continue;const u=await blobToURL(await r.blob());ids.forEach(id=>{KPH[id]={h,u};PH[id]=u;});n++;}catch(e){}}
  if(n){try{await window.__kcSet('photos',KPH);}catch(e){}render(false);}}
document.addEventListener('error',e=>{const t=e.target;if(t&&t.tagName==='IMG'){const s=t.getAttribute('src')||'';if(s.indexOf('content/img/')===0)imRepair(s.slice(12));else phRepairQueue(s);}},true);
/* 4.28: картинка коллекции/тренера не нашлась в сборке — скачиваем с сайта, сохраняем, подставляем */
const IMFIX=new Set();
async function imRepair(n){if(!n||IMFIX.has(n))return;IMFIX.add(n);const base=cUrl();if(!base||navigator.onLine===false)return;
  try{const r=await fetch(base+'img/'+n);if(!r.ok)return;const u=await blobToURL(await r.blob());IMC[n]=u;try{await window.__kcSet('imgs',IMC);}catch(e){}
    const p='content/img/'+n;['promo','trainers','gen'].forEach(g=>{const o=(D.img||{})[g];if(o)Object.keys(o).forEach(k=>{if(o[k]===p)o[k]=u;});});Object.keys(PH).forEach(id=>{if(PH[id]===p)PH[id]=u;});render(false);}catch(e){}}
async function contentCheck(manual){
  const base=cUrl(); if(CBUSY) return;
  if(!base){if(manual)toast(inClaude()?'В версии внутри Claude база обновляется вместе со страницей':'Адрес обновлений не настроен в этой сборке');return;}
  if(!manual){const last=LS('klapp-content-check',0);if(Date.now()-last<10*60e3)return;}   /* 4.28: было раз в 6 часов — обновления приходили с большой задержкой */
  CBUSY=true; if(manual){toast('Проверяю обновления…');}
  try{
    const m=await (await fetch(base+'manifest.json',{cache:'no-store'})).json();
    LSset('klapp-content-check',Date.now());
    if(!m||!m.cv||!m.file) throw new Error('manifest');
    if(verCmp(m.app||'0',KC.app)>0){if(manual)toast('Для свежей базы нужна новая версия приложения ('+m.app+')');return;}
    const target=CREADY?CREADY.cv:CV_ON;
    if(!(m.cv>target)){const n=await photosSync(base,m);if(manual)toast(n?'Фото обновлены':'У вас самая свежая база · от '+cDate(CDATE_ON));return;}
    const txt=await (await fetch(base+m.file,{cache:'no-store'})).text();
    if(m.sha&&window.crypto&&crypto.subtle){if(await sha256hex(txt)!==m.sha)throw new Error('checksum');}
    const data=JSON.parse(txt); if(!validContent(data)) throw new Error('schema');
    await photosSync(base,m);
    await window.__kcSet('content',{cv:m.cv,date:m.date,notes:m.notes||'',data,at:Date.now()});
    try{localStorage.removeItem('klapp-content-bad');}catch(e){}
    CREADY={cv:m.cv,date:m.date,notes:m.notes||''};
    if(state.view==='home') render(false);
    toast('Загружена новая база от '+cDate(m.date));
  }catch(e){LSset('klapp-content-check',Date.now()-8*60e3);if(manual){console.warn('content',e);}if(manual)toast(navigator.onLine===false?'Нет интернета — попробуйте позже':'Не удалось проверить обновления');}
  finally{CBUSY=false;}
}
function contentStart(){
  if(C_LOADED&&LS('klapp-content-seen','')!==CV_ON){LSset('klapp-content-seen',CV_ON);setTimeout(()=>toast('База обновлена · версия от '+cDate(CDATE_ON)),1200);}
  setTimeout(()=>contentCheck(false),4000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')contentCheck(false);});
  setInterval(()=>{if(document.visibilityState==='visible')contentCheck(false);},5*60*1000);
}
function contentBanner(){return CREADY?`<div class="cupd"><span class="tx"><b>Обновление базы готово</b><span>Версия от ${esc(cDate(CREADY.date))}${CREADY.notes?' · '+esc(CREADY.notes):''}</span></span><button class="btn red sm" data-capply>Применить</button></div>`:'';}
function contentHTML(){return `<div class="grp">База препаратов</div>
  <div class="cver"><span>Версия от <b>${esc(cDate(CDATE_ON))}</b>${C_LOADED?' · загружена по сети':' · встроенная'}</span>${C_LOADED&&BOOT.notes?`<small>${esc(BOOT.notes)}</small>`:''}</div>
  <div class="cbtns" style="padding:4px 20px 6px"><button class="btn ghost sm" data-ccheck>Проверить обновления</button>${C_LOADED?`<button class="btn ghost sm" data-creset>Вернуть встроенную</button>`:''}</div>`;}
function contentClick(d){
  if('ccheck' in d){contentCheck(true);if(typeof codeCheck==='function')codeCheck(true);return true;}
  if('capply' in d){location.reload();return true;}
  if('creset' in d){if(!confirm('Вернуть базу, встроенную в приложение? Скачанное обновление будет удалено; при следующей проверке оно загрузится снова.'))return true;
    Promise.all([window.__kcDel('content'),window.__kcDel('photos')]).then(()=>{LSset('klapp-content-check',Date.now());location.reload();});return true;}
  return false;
}
