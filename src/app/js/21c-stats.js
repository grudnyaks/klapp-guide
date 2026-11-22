/* ---------- 4.27: статистика активности → Google-таблица Сергея (Apps Script, без своего сервера) ----------
   Только для пользователей с кодом доступа и только с их согласия (LS klapp-stat). Данные клиентов не передаются никогда:
   события — запуск, длительность сессии и разделы, тест (тема и %), заказ (сколько позиций и штук, без состава),
   «Отправить» (что за картинка или документ), переход по внешней ссылке (только сайт), вопрос дня (верно/неверно).
   Адрес приёмника — D.stats.url (в базе, обновляется по воздуху). Очередь — LS klapp-statq, до 400 событий. */
const STAT_URL=(D.stats&&D.stats.url)||'',STAT_KEY='acPajbwgcvXmZCHisNbkYxtV',STAT_Q='klapp-statq';
const statOn=()=>{try{const o=LS('klapp-stat',null);return !!(STAT_URL&&o&&o.ok===1&&ACC&&ACC.i);}catch(e){return false;}};
/* 4.73: мягкая метка устройства — случайные 5 знаков, к телефону и личным данным не привязаны; пишутся в «Версия · устройство» */
const statDev=()=>{try{let m=localStorage.getItem('kpdev');if(!/^[A-Z0-9]{5}$/.test(m||'')){const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(5));m=[...r].map(x=>A[x%A.length]).join('');localStorage.setItem('kpdev',m);}return m;}catch(e){return '';}};
const statPl0=()=>{try{const p=window.Capacitor&&Capacitor.getPlatform&&Capacitor.getPlatform();if(p&&p!=='web')return p;}catch(e){}return /iPhone|iPad/.test(navigator.userAgent)?'iphone-web':/Android/.test(navigator.userAgent)?'android-web':'web';};
const statPl=()=>{const d=statDev();return statPl0()+(d?' · '+d:'');};
let STQ=LS(STAT_Q,[]);if(!Array.isArray(STQ))STQ=[];
const STS={t0:Date.now(),tabs:{},cnt:{}};
/* 4.31: мелкие действия не шлём строкой каждое — считаем и добавляем к строке «сессия» */
function statCount(k){if(!statOn())return;STS.cnt[k]=(STS.cnt[k]||0)+1;}
function statEv(t,d){try{if(typeof sklOnEv==='function')sklOnEv(t,d);}catch(e){}if(!statOn())return;STQ.push([new Date().toISOString(),t,String(d==null?'':d).slice(0,200)]);if(STQ.length>400)STQ=STQ.slice(-400);LSset(STAT_Q,STQ);if(STQ.length>=25)statSend();}
let statBusy=false;
function statSend(beacon){if(!statOn()||!STQ.length||statBusy||navigator.onLine===false)return;
  const batch=STQ.slice(0,200),body=JSON.stringify({k:STAT_KEY,u:{i:ACC.i,n:ACC.n||'',s:ACC.s||'',r:(typeof isViewerReal==='function'&&isViewerReal()?ACC0.r:typeof accRole==='function'&&accRole())||'',st:ACC.st||''},v:'__VER__',pl:statPl(),ev:batch});
  const done=()=>{STQ=STQ.slice(batch.length);LSset(STAT_Q,STQ);LSset('klapp-stat-last',Date.now());};
  if(beacon&&navigator.sendBeacon){try{if(navigator.sendBeacon(STAT_URL,new Blob([body],{type:'text/plain'})))done();}catch(e){}return;}
  statBusy=true;fetch(STAT_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain'},body,keepalive:body.length<60000}).then(done).catch(()=>{}).finally(()=>{statBusy=false;});}
/* сессия: старт, разделы, длительность при уходе в фон */
function statTab(t){if(t)STS.tabs[t]=(STS.tabs[t]||0)+1;}
function statSess(){const sec=Math.round((Date.now()-STS.t0)/1000),act=Object.entries(STS.cnt);if(sec>=20||act.length)statEv('сессия',Math.round(sec/6)/10+' мин · разделы: '+(Object.entries(STS.tabs).map(([k,v])=>k+' '+v).join(', ')||'—')+(act.length?' · действия: '+act.map(([k,v])=>k+' '+v).join(', '):''));STS.t0=Date.now();STS.tabs={};STS.cnt={};}
document.addEventListener('visibilitychange',()=>{if(document.hidden){statSess();statSend(true);}else{STS.t0=Date.now();setTimeout(statSend,3000);}});
/* внешние ссылки — только адрес сайта */
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="http"],a[href^="tg:"]');if(!a)return;try{const u=new URL(a.href);statEv('ссылка',u.protocol==='tg:'?'telegram':u.hostname.replace(/^www\./,''));}catch(e){}},true);
/* согласие: спрашиваем один раз, когда есть код и адрес приёмника; поменять — в Настройках */
const STAT_TXT='Чтобы делать приложение лучше, KLAPP Pro отправляет в KLAPP обезличенную по клиентам статистику: когда вы открываете приложение и сколько им пользуетесь, какие разделы открываете, результаты тестов и игры, отмеченное обучение, запуск процедур по шагам, сколько карточек повторили, факт отправки заказа (число позиций, без состава), что отправляете клиентам (карточка, сторис, схема) и переходы на сайт. Вместе со статистикой передаются номер и имя из вашего кода доступа. Также передаётся служебная отметка устройства — случайный номер, который не связан с телефоном и личными данными: по нему видно, на скольких устройствах работает код. Данные ваших клиентов не передаются никогда. Согласие можно отозвать в Настройках в любой момент.';
function statAsk(){if(!STAT_URL||!ACC||!ACC.i||LS('klapp-stat',null))return false;
  sheet(`<b>Статистика использования</b><p class="snote" style="margin:-2px 0 10px;line-height:1.45">${STAT_TXT}</p>
   <button class="btn red" data-statok="1">Согласен</button><button class="btn ghost" data-statok="0">Не отправлять</button>`);return true;}
function statSet(ok){LSset('klapp-stat',{ok:ok?1:0,at:new Date().toISOString()});if(!ok){STQ=[];LSset(STAT_Q,STQ);}else{statEv('согласие','да');statEv('запуск','');statSend();}}
function statSettings(){if(!STAT_URL||!ACC||!ACC.i)return '';const on=statOn();
  return `<div class="grp">Статистика использования</div><p class="snote" style="padding:0 20px 6px">${on?'Отправляется: когда и сколько вы пользуетесь приложением, тесты, факт заказа без состава. Данные клиентов не передаются.':'Не отправляется.'}</p>
   <div class="cbtns" style="padding-top:2px"><button class="btn ghost sm" data-statset="${on?0:1}">${on?'Отозвать согласие':'Разрешить отправку'}</button><button class="btn ghost sm" data-statinfo>Что отправляется</button></div>`;}
function statClick(d){
  if(d.statok!==undefined){statSet(d.statok==='1');const m=document.getElementById('fmtm');if(m)m.remove();toast(d.statok==='1'?'Спасибо!':'Статистика не отправляется');render(false);return true;}
  if(d.statset!==undefined){statSet(d.statset==='1');toast(d.statset==='1'?'Отправка статистики включена':'Согласие отозвано');render(false);return true;}
  if('statinfo' in d){sheet(`<b>Что отправляется</b><p class="snote" style="line-height:1.45">${STAT_TXT}</p><button class="btn ghost" data-sheetx>Понятно</button>`);return true;}
  return false;}
/* старт: событие запуска и досылка очереди */
setTimeout(()=>{if(statOn()){statEv('запуск','');statSend();}else if(!document.querySelector('#acc,#accw,#fmtm,.onb,.flash,.celeb'))statAsk();},6000);
window.__klappStat={on:statOn,q:()=>STQ.slice(),ev:(t,d)=>statEv(t,d),send:()=>statSend(),ask:()=>statAsk(),url:()=>STAT_URL,pl:()=>statPl(),txt:()=>STAT_TXT};
