/* 4.6: секретная игра «Лаборатория Клаппа» (до 4.10.1 — «Путь к Exo|Gen») — вход долгим нажатием на портрет Герхарда в «Бренде».
   Падающие препараты: два одинаковых сливаются в следующий по цепочке. 4.55: дизайн «Стекло». Финал — Exo|Gen → «Золотой Герхард».
   Своя физика кругов (без библиотек), canvas, работает офлайн. Префикс классов gm-. Рекорд и открытия — QZS.gm (едут в резервной копии). */
/* 4.55 (решение 18.11): цепочка — от очищения к лифтингу, каждая следующая ступень дороже (цены в игре не показываются),
   без повторов линий и без препаратов «скоро в архив»; корона — Exo|Gen как новинка */
const GM_CHAIN=['home:1202','home:2505','home:1706','home:C1001','home:C6002','home:1512','home:1954','home:C3102','home:1802','home:2530','home:172','home:C2002','home:4306','home:C9005','home:A9100'];
/* цвета: у шести линий — цвет упаковки (C Pure, Niacinamide, A Classic, Repagen, Cell Pro, Exo|Gen), у белых баночек — фирменные тона;
   соседние цвета различаются заметно (ΔE ≥ 40, было до 15) */
const GM_AC=['#9BD3C0','#F2B3A6','#7FB6D6','#FF4438','#F2D36B','#FF8A3D','#B98AC2','#8A5A35','#D9B45A','#4E7CB0','#3F9B7A','#C77DB5','#7A1F2B','#1D1D1B','#CFE0F2'];
const gmMix=(a,b,k)=>{const p=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));const A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('');};
const gmA=(c,a)=>{const p=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));return `rgba(${p[0]},${p[1]},${p[2]},${a})`;};
/* «Стекло»: обводка — чистый цвет линии, заливка капли — тот же цвет, разбавленный белым; полоса прогресса — те же цвета */
const GM_RING=GM_AC,GM_TINT=GM_AC.map(c=>gmMix('#FFFFFF',c,.42)),GM_BG=GM_TINT;
const GM_TOP=GM_CHAIN.length-1, GM_SPAWN=5;
QZS.gm=QZS.gm||{best:0,seen:0,plays:0,mute:false,vibrate:true};
/* Звук и вибрация объединены в один четырёхпозиционный переключатель. Оба значения по-прежнему хранятся в QZS.gm и едут в резервной копии. */
const gmVibOn=()=>QZS.gm.vibrate!==false;
function gmVib(p){if(gmVibOn())buzz(p);}
const GM_AV=[['both','Звук и вибрация','🔊<i>📳</i>'],['sound','Только звук','🔊'],['vibration','Только вибрация','📳'],['silent','Тишина','🔇']];
function gmAVState(){return !QZS.gm.mute&&gmVibOn()?0:!QZS.gm.mute?1:gmVibOn()?2:3;}
function gmAVSync(){const [mode,label,icon]=GM_AV[gmAVState()];document.querySelectorAll('[data-gmav]').forEach(b=>{b.dataset.mode=mode;b.setAttribute('aria-label',label+'. Нажмите, чтобы сменить режим');b.title=label;const ic=b.querySelector('.gm-av-ic');if(ic)ic.innerHTML=icon;const tx=b.querySelector('.gm-av-tx');if(tx)tx.textContent=label;});}
let GM=null;
const gmItem=lv=>itemById[GM_CHAIN[lv]];
const gmName=lv=>{const it=gmItem(lv);return it?it._l.name+' · '+it.name:'';};
const gmLine=lv=>{const it=gmItem(lv);return it?it._l.name:'';};
const gmPts=lv=>(lv+1)*(lv+2)/2;
let GM_IMG=null;
function gmImgs(){if(GM_IMG)return GM_IMG;GM_IMG=GM_CHAIN.map(id=>{const im=new Image();im.decoding='async';if(PH[id])im.src=PH[id];return im;});return GM_IMG;}

/* ---------- вход: долгое нажатие на портрет ---------- */
(function(){let t=0,sx=0,sy=0,el=null;
  const stop=()=>{clearTimeout(t);t=0;if(el)el.classList.remove('gm-hold');el=null;};
  document.addEventListener('pointerdown',e=>{const im=e.target.closest&&e.target.closest('[data-gmh]');if(!im||(typeof featOn==='function'&&!featOn('game')))return;stop();el=im;sx=e.clientX;sy=e.clientY;im.classList.add('gm-hold');
    t=setTimeout(()=>{const x=el;stop();if(x){gmVib(30);gmOpen();}},900);},{passive:true});
  document.addEventListener('pointermove',e=>{if(t&&Math.hypot(e.clientX-sx,e.clientY-sy)>12)stop();},{passive:true});
  ['pointerup','pointercancel','scroll'].forEach(k=>document.addEventListener(k,()=>{if(t)stop();},{passive:true,capture:true}));
  document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('[data-gmh]'))e.preventDefault();});
})();

/* ---------- оболочка: пролёт препаратов → заставка → игра ---------- */
/* 4.22: игра открывается после тестов по половине линий не ниже бронзы (75%); куратору — всегда */
function gmLock(){const need=Math.ceil(LINES.length/2);let n=0;LINES.forEach(L=>{const b=best('line:'+L.id);if(b!==null&&b>=75)n++;});
  let cur=false;try{cur=isCurator();}catch(e){}return {n,need,open:cur||n>=need};}
function gmOpen(){
  if(document.getElementById('gm'))return;
  gmImgs();
  const el=document.createElement('div');el.id='gm';el.className='gm gm-intro';GM_T=gmTheme();if(GM_LOOK!=='now'){el.dataset.look=GM_LOOK;if(GM_T.dark)el.classList.add('gm-dark');}el.setAttribute('role','dialog');el.setAttribute('aria-label','Секретная игра «Лаборатория Клаппа»');
  const fly=[];for(let k=0;k<24;k++){const lv=k%GM_CHAIN.length,id=GM_CHAIN[lv];if(!PH[id])continue;const a=(k*137.5)%360*Math.PI/180,d=38+((k*53)%26);
    fly.push(`<img class="gm-fly" src="${PH[id]}" alt="" style="--dx:${(Math.cos(a)*d).toFixed(1)}vmax;--dy:${(Math.sin(a)*d).toFixed(1)}vmax;--dl:${(k*55)}ms;--rt:${((k*47)%30)-15}deg">`);}
  el.innerHTML=`<div class="gm-warp">${fly.join('')}</div>
   <div class="gm-title"><p class="gm-k">Секретная игра</p><h2>Лаборатория Клаппа</h2><p class="gm-d">Соединяйте два одинаковых препарата — получится следующий. Пятнадцать ступеней: от Clean & Active до Exo|Gen.</p>${QZS.gm.best?`<p class="gm-rec">Ваш рекорд: <b>${QZS.gm.best}</b></p>`:''}${!gmLock().open?`<div class="gm-lock"><p class="gm-lk">Откроется после тестов по линиям</p><p class="gm-ln"><b>${gmLock().n}</b> из ${gmLock().need}</p><div class="gm-lbar"><i style="width:${Math.round(100*gmLock().n/gmLock().need)}%"></i></div><p class="gm-d">Пройдите тесты по половине линий хотя бы на бронзу (75%) — и лаборатория откроется.</p><button class="btn red" data-gmx>Понятно</button></div>`:QZS.gm.save?`<button class="btn red" data-gmcont>Продолжить</button><button class="btn" data-gmplay>Новая игра</button><p class="gm-sv">Сохранена партия · счёт ${QZS.gm.save.score}</p>`:'<button class="btn red" data-gmplay>Играть</button>'}<button class="gm-lnk" data-gmav data-mode="${GM_AV[gmAVState()][0]}" aria-label="${GM_AV[gmAVState()][1]}. Нажмите, чтобы сменить режим"><span class="gm-av-tx">${GM_AV[gmAVState()][1]}</span></button><button class="gm-lnk" data-gmchain>Посмотреть цепочку</button><button class="gm-lnk" data-gmx>Выйти</button></div>
   <div class="gm-game" hidden>
    <div class="gm-bar"><button class="gm-ic" data-gmx aria-label="Закрыть">✕</button><div class="gm-sc"><small>Счёт</small><b id="gm-s">0</b><small class="gm-rc">рекорд <span id="gm-b">${QZS.gm.best||0}</span></small></div><div class="gm-nx"><small>Дальше</small><canvas id="gm-n" width="108" height="108"></canvas></div><button class="gm-zp" data-gmzap aria-label="Заряды">⚡ <b id="gm-z">${gmCharges().left}</b></button><button class="gm-ic" data-gmav data-mode="${GM_AV[gmAVState()][0]}" aria-label="${GM_AV[gmAVState()][1]}. Нажмите, чтобы сменить режим" title="${GM_AV[gmAVState()][1]}"><span class="gm-av-ic" aria-hidden="true">${GM_AV[gmAVState()][2]}</span></button></div>
    <div class="gm-box"><canvas id="gm-c"></canvas><div class="gm-msg" id="gm-m" aria-live="polite"></div></div>
    <button class="gm-strip" data-gmchain aria-label="Цепочка препаратов">${GM_CHAIN.map((id,lv)=>`<i class="${lv<=Math.max(QZS.gm.seen,GM_SPAWN-1)?'on':''}" style="--bg:${GM_BG[lv]};--rg:${GM_RING[lv]}">${PH[id]&&lv<=Math.max(QZS.gm.seen,GM_SPAWN-1)?`<img src="${PH[id]}" alt="">`:'?'}</i>`).join('')}</button>
   </div>`;
  document.body.appendChild(el);document.documentElement.classList.add('gm-on');
  try{history.pushState(Object.assign({},state,{gmo:1}),'');}catch(e){}
  setTimeout(()=>{if(el.isConnected)el.classList.replace('gm-intro','gm-menu');},2000);
}
/* 4.8.3: партия сохраняется — при выходе, сворачивании приложения и раз в 5 секунд; после «Игра окончена» сохранение удаляется */
function gmSave(){if(!GM||GM.ended||!GM.bodies.length)return;
  QZS.gm.save={v:1,score:GM.score,cur:GM.cur,next:GM.next,t:Date.now(),b:GM.bodies.filter(b=>!b.dead).map(b=>[b.lv,+(b.x/GM.W).toFixed(4),+(b.y/GM.H).toFixed(4),+(b.a||0).toFixed(2)])};qzSave();}
setInterval(()=>{if(GM&&!GM.paused&&!GM.ended)gmSave();},5000);
window.addEventListener('pagehide',gmSave);
function gmClose(){const el=document.getElementById('gm');if(!el)return;gmSave();gmStop();el.classList.add('gm-out');document.documentElement.classList.remove('gm-on');setTimeout(()=>el.remove(),300);}
window.addEventListener('popstate',e=>{if(document.getElementById('gm')&&!(e.state&&e.state.gmo))gmClose();});
document.addEventListener('visibilitychange',()=>{if(GM&&document.hidden)gmSave();if(GM)GM.paused=document.hidden;if(GM&&!document.hidden)GM.last=performance.now();});

function gmChainSheet(){
  const open=Math.max(QZS.gm.seen,GM_SPAWN-1);
  const box=document.createElement('div');box.className='gm-sheet';
  box.innerHTML=`<div class="gm-sh"><b>Цепочка</b><button class="gm-ic" data-gmshx aria-label="Закрыть">✕</button></div><ol>${GM_CHAIN.map((id,lv)=>{const on=lv<=open;return `<li class="${on?'':'off'}"><span class="gm-cc" style="--bg:${GM_BG[lv]};--rg:${GM_RING[lv]}">${on&&PH[id]?`<img src="${PH[id]}" alt="">`:'?'}</span><span><small>${lv+1} · ${on?esc(gmLine(lv)):'ещё не открыто'}</small>${on?nice(gmItem(lv).name):'···'}</span></li>`;}).join('')}</ol>`;
  document.getElementById('gm').appendChild(box);
}

/* ---------- 4.9: заряды — копятся учёбой, тратятся на бонусы в игре. Статус и XP не трогаем.
   Начисление считается из учёбы (как XP): верный вопрос дня +1, каждые 10 выученных карточек +1, собранная линия +3. Потрачено — QZS.gm.spent. */
const GM_BOOST=[['shake','Встряхнуть стакан',1,'Препараты подлетят и улягутся заново — появятся новые пары.'],
  ['small','Убрать мелочь',3,'Исчезнут все банки до Ниацинамида — места станет больше.'],
  ['revive','Второй шанс',2,'После проигрыша: верхний слой убирается, игра продолжается.']];
const GM_SMALL=8; /* индекс Niacinamide в цепочке — убираем всё, что меньше */
function gmCharges(){
  const qd=Object.values(DQ.days||{}).filter(d=>d.ok).length;
  const fc=Math.floor(Object.values(FC.box||{}).filter(b=>b>=3).length/10);
  const ln=collection().filter(c=>c.done).length*3;
  const earned=qd+fc+ln,spent=QZS.gm.spent||0;
  return {qd,fc,ln,earned,spent,left:Math.max(0,earned-spent)};}
/* 4.75: подарки адвента — каждое открытое окошко даёт один бонус в игре без зарядов */
function gmGifts(){let n=0;try{n=Object.keys((typeof ADV!=='undefined'&&ADV.done)||{}).length;}catch(e){}return Math.max(0,n-(QZS.gm.gused||0));}
function gmZap(){const z=document.getElementById('gm-z');if(z)z.textContent=gmCharges().left;}
function gmBoostSheet(){
  if(GM&&!GM.ended)GM.paused=true;const c=gmCharges(),old=document.querySelector('.gm-sheet');if(old)old.remove();
  const box=document.createElement('div');box.className='gm-sheet gm-bst';
  box.innerHTML=`<div class="gm-sh"><b>Заряды · ⚡ ${c.left}${gmGifts()?' · 🎁 '+gmGifts():''}</b><button class="gm-ic" data-gmshx aria-label="Закрыть">✕</button></div>
   <div class="gm-bl">${GM_BOOST.filter(b=>b[0]!=='revive').map(([k,t,cost,d])=>`<button class="gm-bo" data-gmboost="${k}" ${c.left<cost&&!gmGifts()?'disabled':''}><span><b>${t}</b><small>${d}</small></span><i>${gmGifts()?'🎁':'⚡ '+cost}</i></button>`).join('')}
   <p class="gm-bn"><b>Второй шанс</b> за ⚡ 2 появится после проигрыша.</p></div>
   <p class="gm-bh"><b>Как получить заряды</b>Заряды дают за учёбу в Академии, статус и опыт они не тратят.<br>Верный ответ на вопрос дня — ⚡ 1 (у вас ${c.qd}).<br>Каждые 10 выученных карточек — ⚡ 1 (у вас ${c.fc}).<br>Собранная линия в «Наградах» — ⚡ 3 (у вас ${c.ln}).<br>Всего заработано: ${c.earned}, потрачено: ${c.spent}.</p>`;
  document.getElementById('gm').appendChild(box);}
function gmSpend(cost){if(gmGifts()>0){QZS.gm.gused=(QZS.gm.gused||0)+1;qzSave();gmZap();toast('🎁 Подарок из адвент-календаря — заряды не тратятся');return true;}const c=gmCharges();if(c.left<cost){toast('Не хватает зарядов — их дают за учёбу в Академии');return false;}QZS.gm.spent=(QZS.gm.spent||0)+cost;qzSave();gmZap();return true;}
function gmBoost(k){
  if(!GM)return;const B=GM_BOOST.find(b=>b[0]===k);if(!B)return;
  if(k==='revive'){if(!GM.ended||!gmSpend(B[2]))return;
    const cut=GM.top+GM.H*.28,keep=GM.bodies.filter(b=>b.y-b.r>cut);
    GM.bodies.filter(b=>b.y-b.r<=cut).forEach(b=>GM.fx.push({x:b.x,y:b.y,r:b.r*1.2,t:0,d:.5,c:GM_RING[b.lv]}));
    GM.bodies=keep;GM.ended=false;GM.over=0;GM.grace=2;GM.revived=(GM.revived||0)+1;GM.last=performance.now();
    const e=document.querySelector('.gm-end');if(e)e.remove();gmMsg('<b>Второй шанс!</b> Верхний слой убран');gmVib(30);gmSave();return;}
  if(GM.ended||!gmSpend(B[2]))return;
  if(k==='shake'){const W=GM.W;GM.bodies.forEach(b=>{b.px=b.x-(Math.random()-.5)*W*.014;b.py=b.y+W*(.006+Math.random()*.01);b.w=(Math.random()-.5)*.06;});GM.grace=2.5;gmMsg('Стакан встряхнули');gmVib([20,30,20]);}
  if(k==='small'){const gone=GM.bodies.filter(b=>b.lv<GM_SMALL);gone.forEach(b=>GM.fx.push({x:b.x,y:b.y,r:b.r*1.2,t:0,d:.5,c:GM_RING[b.lv]}));GM.bodies=GM.bodies.filter(b=>b.lv>=GM_SMALL);gmMsg(gone.length?`Убрано: ${gone.length} ${plural(gone.length,'банка','банки','банок')}`:'Мелочи в стакане не было');gmVib(20);}
  const s=document.querySelector('.gm-sheet');if(s)s.remove();GM.paused=false;GM.last=performance.now();gmSave();}

/* ---------- игра ---------- */
function gmStart(resume){
  const el=document.getElementById('gm');if(!el)return;
  el.classList.remove('gm-menu','gm-intro');el.querySelector('.gm-title').hidden=true;el.querySelector('.gm-game').hidden=false;
  const cv=document.getElementById('gm-c'),box=cv.parentElement;
  const W=box.clientWidth,H=box.clientHeight,dpr=Math.min(3,window.devicePixelRatio||1)   /* 4.54: телефоны с плотностью 3× — шарики больше не мутные */;
  cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';
  const R=lv=>W*.052*Math.pow(1.142,lv);
  const top=R(GM_SPAWN-1)*2+14;
  GM={cv,ctx:cv.getContext('2d'),W,H,dpr,R,top,acc:0,bodies:[],score:0,aim:W/2,cur:gmRand(),next:gmRand(),cool:0,over:0,ended:false,paused:false,last:performance.now(),fx:[],seen:QZS.gm.seen,goldNow:false,uid:0,raf:0};
  const sv=resume&&QZS.gm.save;
  if(sv){GM.score=sv.score||0;GM.cur=sv.cur;GM.next=sv.next;
    (sv.b||[]).forEach(([lv,xn,yn,a])=>{const r=R(lv),x=Math.max(r,Math.min(W-r,xn*W)),y=Math.max(top+r,Math.min(H-r,yn*H));GM.bodies.push({id:++GM.uid,x,y,px:x,py:y,r,rc:r,lv,age:2,pop:1,a:a||0,w:0});});}
  else{QZS.gm.save=null;QZS.gm.plays=(QZS.gm.plays||0)+1;}
  qzSave();gmNext();gmScore();
  const pos=e=>{const r=cv.getBoundingClientRect();return e.clientX-r.left;};
  cv.onpointerdown=e=>{if(GM.ended)return;cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);GM.aim=pos(e);GM.down=true;};
  cv.onpointermove=e=>{if(GM.down||e.pointerType==='mouse')GM.aim=pos(e);};
  cv.onpointerup=e=>{if(!GM.down)return;GM.down=false;GM.aim=pos(e);gmDrop();};
  cv.onpointercancel=()=>{GM.down=false;};
  GM.raf=requestAnimationFrame(gmLoop);
}
function gmStop(){if(GM){cancelAnimationFrame(GM.raf);GM.ended=true;}GM=null;}
function gmRand(){const w=[5,4,3,2,1];let r=Math.random()*15;for(let i=0;i<w.length;i++){r-=w[i];if(r<0)return i;}return 0;}
function gmDrop(){
  if(!GM||GM.ended||GM.cool>0)return;const r=GM.R(GM.cur);
  const x=Math.max(r,Math.min(GM.W-r,GM.aim));
  const y=GM.top-r-4;GM.bodies.push({id:++GM.uid,x,y,px:x,py:y-.4,r,lv:GM.cur,age:0,pop:0,a:(Math.random()-.5)*.3,w:0});
  GM.cur=GM.next;GM.next=gmRand();GM.cool=.42;gmNext();gmVib(6);
}
function gmNext(){const c=document.getElementById('gm-n');if(!c||!GM)return;const x=c.getContext('2d');x.clearRect(0,0,108,108);x.imageSmoothingQuality='high';gmDisc(x,54,54,39,GM.next,1);}
function gmScore(){const s=document.getElementById('gm-s'),b=document.getElementById('gm-b');if(s&&GM)s.textContent=GM.score;if(b){b.textContent=Math.max(QZS.gm.best||0,GM?GM.score:0);gmFitRc();}}
/* 4.9.2: рекорд всегда виден целиком — при крупном шрифте телефона строка сама уменьшается */
function gmFitRc(){const r=document.querySelector('.gm-rc');if(!r)return;r.style.removeProperty('font-size');let f=parseFloat(getComputedStyle(r).fontSize)||11;for(let i=0;i<10&&r.scrollWidth>r.clientWidth+1&&f>6;i++){f-=.75;r.style.setProperty('font-size',f+'px','important');}}
function gmMsg(t,long){const m=document.getElementById('gm-m');if(!m)return;m.innerHTML=t;m.classList.remove('in');void m.offsetWidth;m.classList.add('in');clearTimeout(gmMsg.t);gmMsg.t=setTimeout(()=>m.classList.remove('in'),long?3200:2000);}
function gmSnd(lv){if(QZS.gm.mute)return;const c=audioCtx();if(!c)return;const t=c.currentTime+.01,f=330*Math.pow(1.0595,lv*2);tone(c,t,f,.16,'sine',.06);tone(c,t+.06,f*1.5,.16,'sine',.035);}
/* 4.69: внешний вид (now — как было до 4.69; a — тихие; b — стекло; c — матовые, выбран). Стакан и фон в цвет темы, в т.ч. тёмных */
let GM_T=null;
let GM_LOOK='c';   /* 4.69: Сергей выбрал вариант C — матовые шары, плотное матовое стекло, цвета темы */
function gmTheme(){const cs=getComputedStyle(document.documentElement),v=k=>cs.getPropertyValue(k).trim();
  const paper=v('--g-bg')||v('--paper')||'#ffffff',ink=v('--ink')||'#000000';const hx=c=>{c=String(c);if(/^#[0-9a-f]{6}$/i.test(c))return c;if(/^#[0-9a-f]{3}$/i.test(c))return '#'+[...c.slice(1)].map(z=>z+z).join('');const m=c.match(/\d+(\.\d+)?/g);return m?'#'+m.slice(0,3).map(n=>(+n|0).toString(16).padStart(2,'0')).join(''):'#ffffff';};
  const P=hx(paper),I=hx(ink),L=[1,3,5].map(i=>parseInt(P.slice(i,i+2),16)).reduce((a,b)=>a+b,0)/765;return {paper:P,ink:I,dark:L<.5};}
function gmDiscLook(x,r,lv,c,T){const im=GM_IMG&&GM_IMG[lv],ok=im&&im.complete&&im.naturalWidth;
  const pic=(k,clip)=>{if(!ok)return;const s=Math.min(r*k/im.naturalWidth,r*k/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;x.save();x.beginPath();x.arc(0,0,r*clip,0,Math.PI*2);x.clip();x.drawImage(im,-w/2,-h/2,w,h);x.restore();};
  if(GM_LOOK==='a'){/* тихие: приглушённый цвет, тонкий ободок */
    const m=gmMix(gmMix(c,T.dark?'#5a5a58':'#a3a19c',.45),T.paper,T.dark?.35:.3);
    x.beginPath();x.arc(0,0,r,0,Math.PI*2);const g=x.createRadialGradient(-r*.3,-r*.35,r*.1,0,0,r);g.addColorStop(0,gmMix(T.paper,'#ffffff',T.dark?.08:.6));g.addColorStop(1,gmMix(T.paper,m,.55));x.fillStyle=g;x.fill();
    pic(1.5,.88);x.lineWidth=Math.max(1,r*.035);x.strokeStyle=gmA(m,.9);x.beginPath();x.arc(0,0,r-x.lineWidth/2,0,Math.PI*2);x.stroke();
    x.fillStyle=T.dark?'rgba(255,255,255,.14)':'rgba(255,255,255,.55)';x.beginPath();x.ellipse(-r*.42,-r*.5,r*.16,r*.07,-.6,0,Math.PI*2);x.fill();return;}
  if(GM_LOOK==='b'){/* стекло: прозрачная сфера, внутри препарат, тонкий край, блик и рефлекс снизу */
    x.beginPath();x.arc(0,0,r,0,Math.PI*2);const g=x.createRadialGradient(0,-r*.15,r*.2,0,0,r);g.addColorStop(0,T.dark?'rgba(255,255,255,.04)':'rgba(255,255,255,.22)');g.addColorStop(.8,gmA(c,T.dark?.10:.12));g.addColorStop(1,gmA(c,T.dark?.30:.34));x.fillStyle=g;x.fill();
    pic(1.45,.92);
    const e=x.createRadialGradient(0,0,r*.78,0,0,r);e.addColorStop(0,'rgba(0,0,0,0)');e.addColorStop(1,T.dark?'rgba(0,0,0,.35)':'rgba(40,30,30,.16)');x.fillStyle=e;x.beginPath();x.arc(0,0,r,0,Math.PI*2);x.fill();
    x.lineWidth=1;x.strokeStyle=T.dark?'rgba(255,255,255,.28)':'rgba(255,255,255,.95)';x.beginPath();x.arc(0,0,r-.5,0,Math.PI*2);x.stroke();
    const h=x.createLinearGradient(-r*.6,-r*.8,-r*.1,-r*.2);h.addColorStop(0,T.dark?'rgba(255,255,255,.32)':'rgba(255,255,255,.85)');h.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=h;x.beginPath();x.ellipse(-r*.36,-r*.46,r*.32,r*.14,-.7,0,Math.PI*2);x.fill();
    x.fillStyle=T.dark?'rgba(255,255,255,.55)':'rgba(255,255,255,.9)';x.beginPath();x.arc(-r*.5,-r*.52,Math.max(1,r*.035),0,Math.PI*2);x.fill();
    x.fillStyle=gmA(gmMix(c,'#ffffff',.4),T.dark?.12:.35);x.beginPath();x.ellipse(r*.18,r*.7,r*.42,r*.12,0,0,Math.PI*2);x.fill();return;}
  /* c — матовые: ровная пастель без ободка, мягкая тень внутри */
  const m=gmMix(T.paper,c,T.dark?.28:.2);x.beginPath();x.arc(0,0,r,0,Math.PI*2);x.fillStyle=m;x.fill();pic(1.5,.9);
  const sh=x.createRadialGradient(-r*.2,-r*.3,r*.5,0,0,r);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,T.dark?'rgba(0,0,0,.30)':'rgba(60,40,30,.12)');x.fillStyle=sh;x.beginPath();x.arc(0,0,r,0,Math.PI*2);x.fill();}
function gmDisc(x,cx,cy,r,lv,s,ang,noGlow){
  s=s||1;r*=s;const top=lv===GM_TOP&&!noGlow,c=GM_AC[lv];
  x.save();x.translate(cx,cy);if(ang)x.rotate(ang);
  if(GM_LOOK!=='now'){gmDiscLook(x,r,lv,c,GM_T||(GM_T=gmTheme()));x.restore();if(top){x.save();x.globalAlpha=.45+.25*Math.sin(performance.now()/400);x.strokeStyle='#D4AF37';x.lineWidth=2;x.beginPath();x.arc(cx,cy,r+2,0,Math.PI*2);x.stroke();x.restore();}return;}
  /* стеклянная капля: цветное стекло по краю, светлая середина */
  x.beginPath();x.arc(0,0,r,0,Math.PI*2);
  const g=x.createRadialGradient(-r*.25,-r*.3,r*.1,0,0,r);g.addColorStop(0,'rgba(255,255,255,.96)');g.addColorStop(.62,gmA(gmMix('#FFFFFF',c,.25),.92));g.addColorStop(1,gmA(c,.95));x.fillStyle=g;x.fill();
  const im=GM_IMG&&GM_IMG[lv];
  if(im&&im.complete&&im.naturalWidth){const k=Math.min(r*1.5/im.naturalWidth,r*1.5/im.naturalHeight);const w=im.naturalWidth*k,hh=im.naturalHeight*k;x.save();x.beginPath();x.arc(0,0,r*.84,0,Math.PI*2);x.clip();x.drawImage(im,-w/2,-hh/2,w,hh);x.restore();}
  else{x.fillStyle='#1d1d1b';x.font=`400 ${Math.round(r*.7)}px "Roboto Mono",monospace`;x.textAlign='center';x.textBaseline='middle';x.fillText(String(lv+1),0,0);}
  /* ободок стекла и блики */
  x.lineWidth=Math.max(2,r*.11);x.strokeStyle=gmA(c,.9);x.beginPath();x.arc(0,0,r-x.lineWidth/2,0,Math.PI*2);x.stroke();
  x.lineWidth=Math.max(1,r*.035);x.strokeStyle='rgba(255,255,255,.75)';x.beginPath();x.arc(0,0,r*.86,Math.PI*1.05,Math.PI*1.55);x.stroke();
  x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.ellipse(-r*.42,-r*.5,r*.2,r*.1,-.6,0,Math.PI*2);x.fill();
  x.restore();
  if(top){x.save();x.globalAlpha=.45+.25*Math.sin(performance.now()/400);x.strokeStyle='#D4AF37';x.lineWidth=3;x.beginPath();x.arc(cx,cy,r+3,0,Math.PI*2);x.stroke();x.restore();}
}
/* 4.10: банка рисуется один раз в отдельный холст (градиент, фото, обводка) и дальше только копируется с поворотом —
   раньше каждая банка каждый кадр заново строила градиент и обрезку, и полный стакан тормозил (45 банок ≈ 10 кадров/с на телефоне) */
function gmSprite(lv){const g=GM;if(!g)return null;g.spr=g.spr||[];const sp=g.spr[lv];if(sp)return sp;
  const im=GM_IMG&&GM_IMG[lv];const ready=!PH[GM_CHAIN[lv]]||(im&&im.complete&&im.naturalWidth);
  const r=g.R(lv),k=g.dpr*1.12,S=Math.ceil((r+3)*2*k),c=document.createElement('canvas');c.width=c.height=S;
  const x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.scale(k,k);gmDisc(x,S/k/2,S/k/2,r,lv,1,0,true);c._r=S/k/2;
  if(ready)g.spr[lv]=c;return c;}
function gmLoop(now){
  if(!GM)return;GM.raf=requestAnimationFrame(gmLoop);
  /* 4.10: при редких кадрах физика догоняет реальное время (до 1/12 с за кадр) — иначе всё падало «как в замедленной съёмке» */
  let dt=Math.min(1/12,(now-GM.last)/1000);GM.last=now;if(GM.paused||GM.ended){if(GM.dirty!==0){gmDraw();GM.dirty=0;}return;}
  GM.cool=Math.max(0,GM.cool-dt);
  const t0=performance.now();GM.acc=Math.min(GM.acc+dt,1/12);const h=1/240;while(GM.acc>=h){gmPhys(h);GM.acc-=h;}GM.tp=(GM.tp||0)*.9+(performance.now()-t0)*.1;
  // опасная линия: держится выше неё дольше 1,6 с → конец
  GM.grace=Math.max(0,(GM.grace||0)-dt);
  const hi=!GM.grace&&GM.bodies.some(b=>b.age>1.1&&b.y-b.r<GM.top);
  GM.over=hi?GM.over+dt:Math.max(0,GM.over-dt*2);
  if(GM.over>1.6)gmEnd();
  GM.fx=GM.fx.filter(f=>(f.t+=dt)<f.d);
  /* перерисовываем, только если что-то меняется: движение, эффекты, прицел, мигающая линия, золотая банка */
  let mv=GM.fx.length||GM.over>0||GM.cool>0||GM.down||GM.aim!==GM.aimD||GM.bodies.some(b=>b.lv===GM_TOP||b.pop<1);
  if(!mv)for(const b of GM.bodies){if(Math.abs(b.x-b.px)+Math.abs(b.y-b.py)>.02||Math.abs(b.w)>.0005){mv=true;break;}}
  if(mv||GM.dirty!==0){const t1=performance.now();gmDraw();GM.aimD=GM.aim;GM.dirty=mv?1:0;GM.td=(GM.td||0)*.9+(performance.now()-t1)*.1;}
}
/* Физика: интегрирование Верле (скорость = смещение за шаг) — стопки стоят спокойно, без дрожи и отскоков.
   Столкновения — раздвигаем круги по массе (r²), 6 проходов. Трение о дно и соседей, качение с поворотом. */
function gmPhys(h){
  const B=GM.bodies,W=GM.W,H=GM.H,G=2000*W/360,gh=G*h*h,vmax=W*.022,merges=[];
  for(const b of B){let vx=(b.x-b.px)*.998,vy=(b.y-b.py)*.998;const v=Math.hypot(vx,vy);if(v>vmax){vx*=vmax/v;vy*=vmax/v;}
    b.px=b.x;b.py=b.y;b.x+=vx;b.y+=vy+gh;b.ox=b.x;b.oy=b.y;b.age+=h;b.c=0;b.tx=0;b.sL=b.sR=b.sV=0;if(b.pop<1)b.pop=Math.min(1,b.pop+h*3.5);b.rc=b.r*(b.pop<1?.75+.25*b.pop:1);}
  const nB=B.length;
  for(let it=0;it<8;it++){const rev=(it+(GM.flip=(GM.flip||0)+1))&1;   /* 4.69: порядок пар чередуется — раньше всегда слева направо, и стопка ползла влево */
    for(let ii=0;ii<nB;ii++){const i=rev?nB-1-ii:ii,a=B[i];if(a.dead)continue;
      for(let jj=ii+1;jj<nB;jj++){const j=rev?nB-1-jj:jj,b=B[j];if(b.dead)continue;
        const dx=b.x-a.x,dy=b.y-a.y,m=a.rc+b.rc,d2=dx*dx+dy*dy;if(d2>=m*m)continue;
        const d=Math.sqrt(d2)||.01,nx=dx/d,ny=dy/d;
        if(a.lv===b.lv){a.dead=b.dead=true;merges.push([a,b]);break;}
        const ma=a.r*a.r,mb=b.r*b.r,ov=(m-d)*.6,ka=mb/(ma+mb),kb=ma/(ma+mb); // мягко: 60% перекрытия за проход
        a.x-=nx*ov*ka;a.y-=ny*ov*ka;b.x+=nx*ov*kb;b.y+=ny*ov*kb;
        if(it===0){ // трение по касательной: гасим взаимное скольжение (4.74: слабее — шары скатываются, а не липнут)
          /* опора: кто под кем и с какой стороны — покой разрешён только устойчиво лежащим */
          if(ny>0){if(Math.abs(nx)<.02)a.sV=1;else if(nx<0)a.sL=1;else a.sR=1;}else if(ny<0){if(Math.abs(nx)<.02)b.sV=1;else if(nx>0)b.sL=1;else b.sR=1;}
          const tx=-ny,ty=nx,rv=((b.x-b.px)-(a.x-a.px))*tx+((b.y-b.py)-(a.y-a.py))*ty,f=rv*.012;
          a.px-=tx*f*ka;a.py-=ty*f*ka;b.px+=tx*f*kb;b.py+=ty*f*kb;a.c++;b.c++;a.tx-=rv*kb;b.tx+=rv*ka;}
      }
    }
    for(const b of B){
      if(b.x-b.rc<0){b.x=b.rc;if(it===0){b.c++;b.sL=1;b.tx+=(b.y-b.py);}}
      if(b.x+b.rc>W){b.x=W-b.rc;if(it===0){b.c++;b.sR=1;b.tx-=(b.y-b.py);}}
      if(b.y+b.rc>H){b.y=H-b.rc;if(it===0){b.sV=1;b.px=b.x-(b.x-b.px)*.985;b.c++;b.tx+=(b.x-b.px);}}
    }
  }
  // спокойствие: скорость в сторону выталкивания (отскок) гасится, в контакте скорость плавно затухает
  const eps=GM.W*3.2e-5;
  for(const b of B){if(b.dead)continue;
    /* 4.69: покой — в опоре и почти не сдвинулась за шаг → стоит ровно там же (иначе гравитация + выталкивание давали ползучесть вбок) */
    if(b.c&&b.age>.6&&(b.sV||(b.sL&&b.sR))&&Math.abs(b.x-b.px)<eps&&Math.abs(b.y-b.py)<eps){b.x=b.px;b.y=b.py;continue;}
    const cx=b.x-b.ox,cy=b.y-b.oy,cl=Math.hypot(cx,cy);
    if(cl>1e-6){const nx=cx/cl,ny=cy/cl,vx=b.x-b.px,vy=b.y-b.py,vn=vx*nx+vy*ny;   // удар без отскока
      if(vn>0){b.px+=nx*vn*.95;b.py+=ny*vn*.95;}}
    if(b.c){b.px=b.x-(b.x-b.px)*.998;b.py=b.y-(b.y-b.py)*.998;}   /* 4.74: меньше вязкости в контакте — шары катятся и соскальзывают */}
  // поворот: в контакте — катится (угол = путь / радиус), в полёте — медленно затухает
  for(const b of B){if(b.dead)continue;const vx=b.x-b.px;
    if(b.c){const tw=(b.y+b.rc>=H-.5?vx:vx*.6+b.tx*.4)/b.r;b.w+=(tw-b.w)*.25;}else b.w*=.995;
    if(b.c){b.a=Math.atan2(Math.sin(b.a),Math.cos(b.a));b.w-=Math.sin(b.a)*.004*(1-Math.min(1,Math.abs(vx)/(b.r*.02)));b.w*=.97;} // «неваляшка»: в покое встаёт этикеткой вверх
    b.w=Math.max(-.08,Math.min(.08,b.w));b.a+=b.w;}
  if(!merges.length)return;
  GM.bodies=B.filter(b=>!b.dead);
  merges.forEach(([a,b])=>{
    const x=(a.x+b.x)/2,y=(a.y+b.y)/2;
    if(a.lv===GM_TOP){GM.score+=gmPts(GM_TOP)*2;GM.fx.push({x,y,r:a.r*1.6,t:0,d:.9,c:'#F2C14E'});gmMsg('Exo|Gen + Exo|Gen — <b>двойное золото!</b>');gmSnd(GM_TOP+2);gmVib(40);return;}
    const lv=a.lv+1,r=GM.R(lv),vx=((a.x-a.px)+(b.x-b.px))/4;
    GM.bodies.push({id:++GM.uid,x,y,px:x-vx,py:y,r,lv,age:1.2,pop:.55,a:(a.a+b.a)/2,w:0});
    GM.score+=gmPts(lv);GM.fx.push({x,y,r:r*1.25,t:0,d:.35,c:GM_RING[lv]});gmSnd(lv);gmVib(lv>8?20:8);
    if(lv>GM.seen){GM.seen=lv;if(lv>QZS.gm.seen){QZS.gm.seen=lv;qzSave();gmStrip();gmMsg(`Открыто: <b>${esc(gmLine(lv))}</b> · ${nice(gmItem(lv).name)}`,true);}}
    if(lv===GM_TOP)gmGold();
  });
  gmScore();
}
function gmStrip(){const s=document.querySelector('.gm-strip');if(!s)return;const open=Math.max(QZS.gm.seen,GM_SPAWN-1);
  s.querySelectorAll('i').forEach((i,lv)=>{if(lv<=open&&!i.classList.contains('on')){i.classList.add('on','gm-new');const id=GM_CHAIN[lv];if(PH[id])i.innerHTML=`<img src="${PH[id]}" alt="">`;}});}
function gmGold(){
  const first=!(QZS.secret&&QZS.secret.gold);
  if(first){QZS.secret=QZS.secret||{};QZS.secret.gold=Date.now();qzSave();GM.paused=true;setTimeout(()=>{celebrate('gold');const t=setInterval(()=>{if(!document.querySelector('.celeb')){clearInterval(t);if(GM){GM.paused=false;GM.last=performance.now();}}},400);},500);}
  else gmMsg('Снова <b>Exo|Gen</b> — путь пройден ещё раз!',true);
}
function gmEnd(){
  if(!GM||GM.ended)return;GM.ended=true;try{statEv('игра','счёт '+GM.score);}catch(e){}QZS.gm.save=null;qzSave();const rec=GM.score>(QZS.gm.best||0);if(rec){QZS.gm.best=GM.score;qzSave();}
  const m=document.createElement('div');m.className='gm-end';
  m.innerHTML=`<p class="gm-k">Игра окончена</p><h3>${GM.score}</h3><p>${rec&&GM.score?'Новый рекорд!':'Рекорд: '+(QZS.gm.best||0)}</p><p class="gm-d">Дальше всего: ${esc(gmLine(GM.seen))}</p>${(()=>{const c=gmCharges().left;return GM.revived>=3?'':`<button class="btn" data-gmboost="revive" ${c<2&&!gmGifts()?'disabled':''}>Второй шанс · ${gmGifts()?'🎁 подарок':'⚡ 2'}</button><p class="gm-sv">${c<2?'Зарядов: '+c+' — их дают за учёбу в Академии':'Зарядов: '+c}</p>`;})()}<button class="btn red" data-gmagain>Ещё раз</button><button class="gm-lnk" data-gmx>Выйти</button>`;
  document.querySelector('.gm-box').appendChild(m);gmVib(30);
}
function gmDraw(){
  const g=GM;if(!g)return;const x=g.ctx;x.setTransform(g.dpr,0,0,g.dpr,0,0);x.clearRect(0,0,g.W,g.H);
  // опасная линия
  x.save();x.setLineDash([6,6]);x.lineWidth=1.5;x.strokeStyle=g.over>0?`rgba(255,68,56,${.5+.5*Math.sin(performance.now()/90)})`:(GM_LOOK!=='now'&&GM_T&&GM_T.dark?'rgba(255,255,255,.22)':'rgba(29,29,27,.18)');x.beginPath();x.moveTo(0,g.top);x.lineTo(g.W,g.top);x.stroke();x.restore();
  // прицел и препарат в руке
  if(!g.ended){const r=g.R(g.cur),ax=Math.max(r,Math.min(g.W-r,g.aim));
    x.save();x.strokeStyle=GM_LOOK!=='now'&&GM_T&&GM_T.dark?'rgba(255,255,255,.16)':'rgba(29,29,27,.12)';x.lineWidth=1;x.setLineDash([2,5]);x.beginPath();x.moveTo(ax,g.top-r);x.lineTo(ax,g.H);x.stroke();x.restore();
    x.globalAlpha=g.cool>0?.35:1;{const sp=gmSprite(g.cur);x.drawImage(sp,ax-sp._r,g.top-r-4-sp._r,sp._r*2,sp._r*2);}x.globalAlpha=1;}
  for(const b of g.bodies){const sc=.55+.45*b.pop+(b.pop<1?.08*Math.sin(b.pop*Math.PI):0),sp=gmSprite(b.lv),h=sp._r*sc,co=Math.cos(b.a)*g.dpr,si=Math.sin(b.a)*g.dpr;
    x.setTransform(co,si,-si,co,b.x*g.dpr,b.y*g.dpr);x.drawImage(sp,-h,-h,h*2,h*2);}
  x.setTransform(g.dpr,0,0,g.dpr,0,0);
  if(g.bodies.some(b=>b.lv===GM_TOP)){x.save();x.globalAlpha=.35+.2*Math.sin(performance.now()/400);x.strokeStyle='#E3C27A';x.lineWidth=2.5;for(const b of g.bodies)if(b.lv===GM_TOP){x.beginPath();x.arc(b.x,b.y,b.r+3,0,Math.PI*2);x.stroke();}x.restore();}
  for(const f of g.fx){const k=f.t/f.d;x.save();x.globalAlpha=1-k;x.strokeStyle=f.c;x.lineWidth=3*(1-k)+1;x.beginPath();x.arc(f.x,f.y,f.r*(.8+.5*k),0,Math.PI*2);x.stroke();x.restore();}
}
function gmClick(d){
  if(('gmplay' in d||'gmcont' in d)&&!gmLock().open)return true;
  if('gmplay' in d){gmStart(false);return true;}
  if('gmcont' in d){gmStart(true);return true;}
  if('gmagain' in d){const e=document.querySelector('.gm-end');if(e)e.remove();gmStop();gmStart(false);return true;}
  if('gmx' in d){if(history.state&&history.state.gmo)history.back();else gmClose();return true;}
  if('gmzap' in d){gmBoostSheet();return true;}
  if('gmboost' in d){gmBoost(d.gmboost);return true;}
  if('gmav' in d){const n=(gmAVState()+1)%4;QZS.gm.mute=n===2||n===3;QZS.gm.vibrate=n===0||n===2;qzSave();gmAVSync();if(gmVibOn())gmVib(20);return true;}
  if('gmchain' in d){if(GM)GM.paused=true;gmChainSheet();return true;}
  if('gmshx' in d){const s=document.querySelector('.gm-sheet');if(s)s.remove();if(GM&&!document.querySelector('.celeb')){GM.paused=false;GM.last=performance.now();}return true;}
  return false;
}
/* для проверок */
window.__klappGame={look:k=>{GM_LOOK=k||'c';GM_T=null;},lock:()=>gmLock(),passLines:()=>{LINES.forEach(L=>QZS.att.push({scope:'line:'+L.id,pct:80,correct:8,total:10,ts:Date.now()}));},open:gmOpen,start:gmStart,raw:()=>GM,state:()=>GM&&{n:GM.bodies.length,score:GM.score,ended:GM.ended,seen:GM.seen,jit:Math.max(0,...GM.bodies.map(b=>Math.hypot(b.x-b.px,b.y-b.py))),tilt:Math.max(0,...GM.bodies.map(b=>Math.abs(Math.atan2(Math.sin(b.a),Math.cos(b.a)))))},
  fit:gmFitRc,vibration:gmVibOn,av:()=>({mode:GM_AV[gmAVState()][0],label:GM_AV[gmAVState()][1],mute:!!QZS.gm.mute,vibrate:gmVibOn()}),charges:gmCharges,gifts:()=>gmGifts(),grant:n=>{QZS.gm.spent=(QZS.gm.spent||0)-n;gmZap();},boost:gmBoost,end:()=>gmEnd(),drop:x=>{if(GM){GM.cool=0;GM.aim=x;gmDrop();}},put:(lv,x,y)=>{if(GM)GM.bodies.push({id:++GM.uid,x,y,px:x,py:y,r:GM.R(lv),rc:GM.R(lv),lv,age:2,pop:1,a:0,w:0});}};
