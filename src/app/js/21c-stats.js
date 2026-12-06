/* ---------- 4.93: только техническая статистика → Apps Script ----------
   Отправляется лишь с согласия пользователя с кодом доступа (LS klapp-stat): запуск, длительность сессии,
   версия, платформа, результат OTA и строго ограниченные коды технических сбоев. Никаких идентификаторов
   пользователя или устройства, рабочих разделов, обучения, заказов, сообщений и данных клиентов.
   Адрес приёмника — D.stats.url. Очередь — LS klapp-statq, до 400 событий; старая очередь очищается при переходе на схему 2. */
const STAT_URL=(D.stats&&D.stats.url)||'',STAT_KEY='acPajbwgcvXmZCHisNbkYxtV',STAT_Q='klapp-statq',STAT_SCHEMA=2;
const statOn=()=>{try{const o=LS('klapp-stat',null);return !!(STAT_URL&&o&&o.ok===1&&ACC&&ACC.i);}catch(e){return false;}};
const statPl=()=>{try{const p=window.Capacitor&&Capacitor.getPlatform&&Capacitor.getPlatform();if(p&&p!=='web')return p;}catch(e){}return /iPhone|iPad/.test(navigator.userAgent)?'iphone-web':/Android/.test(navigator.userAgent)?'android-web':'web';};
const STAT_FAIL=new Set(['contacts.pick','contacts.list','contacts.open']);
const STAT_OTA_KIND=new Set(['скачана','работает','не запустилась','ошибка']);
const STAT_OTA_WHY=new Set(['ok','manifest','download','signature','network','storage','path','crash','startup','other']);
const STAT_OTA_RX=/^(скачана|работает|не запустилась|ошибка)\|(unknown|[0-9]{1,3}(?:\.[0-9]{1,3}){0,2})\|(ok|manifest|download|signature|network|storage|path|crash|startup|other)$/;
function statDetail(t,d){
  if(t==='запуск')return '';
  if(t==='сессия'){const n=Number(d);return Number.isFinite(n)&&n>=0?String(Math.min(86400,Math.round(n))):null;}
  if(t==='сбой'){const s=String(d||'');return STAT_FAIL.has(s)?s:null;}
  if(t==='обновление'&&d&&typeof d==='object'){
    const k=String(d.kind||''),v=String(d.ver||''),w=String(d.why||'');
    return STAT_OTA_KIND.has(k)&&/^(?:unknown|[0-9]{1,3}(?:\.[0-9]{1,3}){0,2})$/.test(v)&&STAT_OTA_WHY.has(w)?k+'|'+v+'|'+w:null;
  }
  return null;
}
function statStored(e){
  if(!Array.isArray(e)||e.length!==3||typeof e[0]!=='string'||!Number.isFinite(Date.parse(e[0]))||typeof e[2]!=='string')return false;
  if(e[1]==='обновление')return STAT_OTA_RX.test(e[2]);
  return statDetail(e[1],e[2])===e[2];
}
let STQ=[];
try{
  if(+LS('klapp-stat-schema',0)===STAT_SCHEMA){const q=LS(STAT_Q,[]);if(Array.isArray(q))STQ=q.filter(statStored).slice(-400);}
  LSset(STAT_Q,STQ);LSset('klapp-stat-schema',STAT_SCHEMA);
  localStorage.removeItem('kpdev');   // прежняя метка устройства больше не нужна и никуда не отправляется
}catch(e){}
const STS={t0:Date.now()};
function statEv(t,d){
  try{if(typeof sklOnEv==='function')sklOnEv(t,d);}catch(e){}   // локальные подсказки школы не зависят от отправки статистики
  if(!statOn())return;const detail=statDetail(t,d);if(detail===null)return;
  STQ.push([new Date().toISOString(),t,detail]);if(STQ.length>400)STQ=STQ.slice(-400);LSset(STAT_Q,STQ);if(STQ.length>=25)statSend();
}
let statBusy=false;
function statSend(beacon){if(!statOn()||!STQ.length||statBusy||navigator.onLine===false)return;
  const batch=STQ.slice(0,200),body=JSON.stringify({k:STAT_KEY,v:'__VER__',pl:statPl(),ev:batch});
  const done=()=>{STQ=STQ.slice(batch.length);LSset(STAT_Q,STQ);LSset('klapp-stat-last',Date.now());};
  if(beacon&&navigator.sendBeacon){try{if(navigator.sendBeacon(STAT_URL,new Blob([body],{type:'text/plain'})))done();}catch(e){}return;}
  statBusy=true;fetch(STAT_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain'},body,keepalive:body.length<60000}).then(done).catch(()=>{}).finally(()=>{statBusy=false;});}
/* Только длительность сессии в секундах — без разделов и действий. */
function statSess(){const sec=Math.round((Date.now()-STS.t0)/1000);if(sec>=20)statEv('сессия',sec);STS.t0=Date.now();}
document.addEventListener('visibilitychange',()=>{if(document.hidden){statSess();statSend(true);}else{STS.t0=Date.now();setTimeout(statSend,3000);}});
/* Согласие спрашивается один раз; изменить решение можно в Настройках. */
const STAT_TXT='KLAPP Pro отправляет в KLAPP только техническую статистику: запуск приложения, длительность сессии, версию, платформу (Android, iPhone или веб), результат обновления и код технического сбоя. Не отправляются код доступа, имя, салон, роль, ступень, метка устройства, открытые разделы, результаты обучения, заказы, сообщения, препараты и любые данные клиентов. Согласие можно отозвать в Настройках в любой момент.';
function statAsk(){if(!STAT_URL||!ACC||!ACC.i||LS('klapp-stat',null))return false;
  sheet(`<b>Техническая статистика</b><p class="snote" style="margin:-2px 0 10px;line-height:1.45">${STAT_TXT}</p>
   <button class="btn red" data-statok="1">Согласен</button><button class="btn ghost" data-statok="0">Не отправлять</button>`);return true;}
function statSet(ok){LSset('klapp-stat',{ok:ok?1:0,at:new Date().toISOString()});if(!ok){STQ=[];LSset(STAT_Q,STQ);}else{statEv('запуск','');statSend();}}
function statSettings(){if(!STAT_URL||!ACC||!ACC.i)return '';const on=statOn();
  return `<div class="grp">Техническая статистика</div><p class="snote" style="padding:0 20px 6px">${on?'Отправляются только запуск, длительность сессии, версия, платформа и техническая диагностика — без кода доступа, имени и рабочих данных.':'Не отправляется.'}</p>
   <div class="cbtns" style="padding-top:2px"><button class="btn ghost sm" data-statset="${on?0:1}">${on?'Отозвать согласие':'Разрешить отправку'}</button><button class="btn ghost sm" data-statinfo>Что отправляется</button></div>`;}
function statClick(d){
  if(d.statok!==undefined){statSet(d.statok==='1');const m=document.getElementById('fmtm');if(m)m.remove();toast(d.statok==='1'?'Спасибо!':'Статистика не отправляется');render(false);return true;}
  if(d.statset!==undefined){statSet(d.statset==='1');toast(d.statset==='1'?'Отправка статистики включена':'Согласие отозвано');render(false);return true;}
  if('statinfo' in d){sheet(`<b>Что отправляется</b><p class="snote" style="line-height:1.45">${STAT_TXT}</p><button class="btn ghost" data-sheetx>Понятно</button>`);return true;}
  return false;}
setTimeout(()=>{if(statOn()){statEv('запуск','');statSend();}else if(!document.querySelector('#acc,#accw,#fmtm,.onb,.flash,.celeb'))statAsk();},6000);
window.__klappStat={on:statOn,q:()=>STQ.slice(),ev:(t,d)=>statEv(t,d),send:()=>statSend(),ask:()=>statAsk(),url:()=>STAT_URL,pl:()=>statPl(),txt:()=>STAT_TXT,schema:()=>STAT_SCHEMA};
