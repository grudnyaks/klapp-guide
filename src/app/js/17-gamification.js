/* ================= 3.4: обучение и геймификация ================= */
const LS=(k,def)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?def:v;}catch(e){return def;}};
const LSset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
/* --- просмотренные карточки (для коллекции) --- */
let SEEN=new Set(LS('klapp-seen',[]));
function markSeen(id){if(!SEEN.has(id)){SEEN.add(id);LSset('klapp-seen',[...SEEN]);}}
/* --- детерминированный генератор для «дня» --- */
function hashStr(s){let h=2166136261;for(const ch of s){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function withSeed(seed,fn){const R=Math.random;let x=seed||1;Math.random=()=>{x=(x*16807)%2147483647;return x/2147483647;};try{return fn();}finally{Math.random=R;}}
function dayQuestion(dateStr,salt){return withSeed(hashStr((salt||'q')+dateStr)%2147483646+1,()=>{const P=poolFor('global');for(let i=0;i<40;i++){const q=P[Math.floor(Math.random()*P.length)]();if(q)return q;}return null;});}
/* --- вопрос дня и серия --- */
let DQ=LS('klapp-daily',{days:{}});
const isWeekend=s=>{const d=pD(s).getDay();return d===0||d===6;};
function streakInfo(){
  const days=DQ.days, answered=Object.keys(days).length; let freezes=Math.min(2,Math.floor(answered/7));
  let cur=0, d=todayS(); if(!days[d]) d=addD(d,-1);
  for(let i=0;i<400;i++){ if(days[d]){cur++;} else if(isWeekend(d)){} else if(freezes>0){freezes--;} else break; d=addD(d,-1); }
  return {cur,answered,freezes:Math.min(2,Math.floor(answered/7))};
}
let QDX=null;   /* 4.21: дата, на которую вопрос дня развёрнут после ответа */
function qdHTML(){
  const t=todayS(), q=dayQuestion(t,'qd'); if(!q) return '';
  const a=DQ.days[t], st=streakInfo();
  if(a&&QDX!==t) return `<button class="qday qdmini ${a.ok?'ok':'no'}" data-qdx aria-label="Показать отвеченный вопрос дня"><span class="fk">Вопрос дня отвечен</span><span>${a.ok?'✓ Верно':'Ответ дан'}</span><span class="qds">🔥 ${st.cur} ${plural(st.cur,'день','дня','дней')}</span>${I.plus||''}</button>`;   /* отвеченный — тонкой плашкой над тестами */
  const opts=q.opts.map((o,i)=>{let c='';if(a){if(i===q.c)c='ok';else if(i===a.a)c='no';}return `<button class="qdo ${c}" data-qd="${i}" ${a?'disabled':''}>${nice(o)}</button>`;}).join('');
  return `<div class="qday"><div class="qdh"><span class="fk">Вопрос дня</span><span class="qds" title="Серия дней">🔥 ${st.cur} ${plural(st.cur,'день','дня','дней')}${st.freezes?` · ❄ ${st.freezes}`:''}</span></div>
   <p class="qdq">${nice(q.q)}</p><div class="qdos">${opts}</div>
   ${a?`<p class="qdr ${a.ok?'ok':'no'}">${a.ok?'Верно! +10 к опыту':'Не совсем — правильный ответ подсвечен. +3 к опыту за попытку'}</p>`:'<p class="qdn">10 секунд в день — и серия растёт. Выходные серию не обнуляют, а за каждые 7 дней даётся «заморозка» на пропуск.</p>'}</div>`;
}
/* --- опыт и уровни --- */
/* 4.14: статусы за опыт (Стажёр…Амбассадор) объединены со ступенями программы развития KLAPP — см. 17b-path.js. XP — мера знаний. */
/* 4.8.1: опыт за тесты — только по лучшему результату в каждом тесте (повторы не «фармятся»). QZS.bestc хранит лучший результат,
   даже если старые попытки вытеснены из истории (держим 200). */
function testBest(){const m=Object.assign({},QZS.bestc||{});QZS.att.forEach(a=>{if((m[a.scope]||0)<a.correct)m[a.scope]=a.correct;});return m;}
function xpInfo(){
  let xp=0;
  Object.values(testBest()).forEach(c=>{xp+=c*2;});
  Object.values(DQ.days).forEach(d=>{xp+=d.ok?10:3;});
  xp+=(FC.reviews||0);
  xp+=collection().filter(c=>c.done).length*30;
  xp+=Object.keys(ADV.done||{}).length*10;   /* 4.75: +10 опыта за окошко адвента */
  try{xp+=crmXP();}catch(e){}
  let ti=-1;XP_TIERS.forEach((t,i)=>{if(xp>=t.xp)ti=i;});
  let gi=0;XP_GRADES.forEach((g,i)=>{if(xp>=g.xp)gi=i;});
  return {xp,ti,xt:ti>=0?XP_TIERS[ti].n:'',nextT:XP_TIERS[ti+1]||null,gi,grade:XP_GRADES[gi].n,nextG:XP_GRADES[gi+1]||null};
}
/* 4.15: скрытые статусы знаний — только за опыт в приложении, отдельно от ступени программы.
   Пока не достигнут — имя скрыто («Секретный статус»). Первый раз — праздник и запись в «Секретных наградах». */
/* 4.22: ступени опыта (видны всем) — до секретных статусов Мастер и Амбассадор */
const XP_GRADES=[{xp:0,n:'Ученик'},{xp:500,n:'Практик'},{xp:1200,n:'Знаток'},{xp:2000,n:'Виртуоз'}];
const XP_TIERS=[{xp:3000,n:'Мастер KLAPP',k:'master',d:'3000 XP знаний: тесты, вопрос дня, карточки и коллекция линий.'},
  {xp:5000,n:'Амбассадор KLAPP',k:'amb',d:'5000 XP знаний — высший статус знаний в приложении.'}];
function xpTierCheck(){try{const x=xpInfo();if(x.ti<0)return;QZS.secret=QZS.secret||{};
  for(let i=0;i<=x.ti;i++){const t=XP_TIERS[i];if(!QZS.secret[t.k]){QZS.secret[t.k]=new Date().toISOString();qzSave();
    if(i===x.ti&&!document.querySelector('.celeb'))setTimeout(()=>{audioCtx();celebrate(t.k);},500);}}}catch(e){}}
/* 4.8: плашка статуса — «висит» над интерфейсом, закрепляется сверху, материал меняется с ростом:
   жемчуг → розовое золото → платина → золото → чёрное золото. Касание — «Как растёт статус». Префикс st-. */
const ST_MAT=['Жемчуг','Розовое золото','Платина','Золото','Чёрное золото'];
function stGem(li){const u='stg'+li;const C=[['#ffffff','#efe8de','#cfc4b6'],['#fff1ea','#efb9a6','#c27a63'],['#ffffff','#d5dbe3','#8e98a6'],['#fff6dc','#eccb78','#a8771c'],['#fff1c9','#e2b85e','#8a5d10']][li];
  return `<svg class="st-gem" viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C[0]}"/><stop offset=".55" stop-color="${C[1]}"/><stop offset="1" stop-color="${C[2]}"/></linearGradient></defs>
   <path d="M20 3 L34 13 L29 35 L11 35 L6 13 Z" fill="url(#${u})" stroke="${C[2]}" stroke-width="1"/><path d="M20 3 L24 14 L20 35 L16 14 Z M6 13 H34" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1"/>
   ${li>=4?'<path d="M31 5l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z" fill="#fff"/>':''}</svg>`;}
/* Плашка и справка опыта: независимый путь знаний в приложении. */
function levelHTML(){
  const x=xpInfo(),g0=XP_GRADES[x.gi].xp,pc=x.nextG?Math.round((x.xp-g0)/(x.nextG.xp-g0)*100):100;
  setTimeout(xpTierCheck,0);
  return `<div class="st-wrap"><button class="st st-l${Math.min(3,x.gi)} st-xpl" data-stinfo aria-label="Опыт: ${esc(x.grade)}. Путь опыта">
   ${stGem(Math.min(3,x.gi))}<span class="st-tx"><small>Опыт в приложении</small><b>${esc(x.grade)}</b><span class="st-sub"><span class="st-xp">${x.xp} XP</span> · <span>${x.nextG?'до «'+esc(x.nextG.n)+'» — '+(x.nextG.xp-x.xp)+' XP':'высшая ступень опыта'}</span></span><span class="xpbar" aria-hidden="true"><i style="width:${Math.max(3,pc)}%"></i></span>${x.xt?`<span class="st-xt st-xt${x.ti}">★ ${esc(x.xt.replace(' KLAPP',''))}</span>`:''}</span>
   <span class="st-i" aria-hidden="true">?</span></button></div>`;
}
function stInfo(){const x=xpInfo();
  sheet(`<p class="wnk">Путь опыта</p><b class="wnt">Четыре ступени — от ученика до виртуоза</b>
   <div class="st-ladder">${XP_GRADES.map((g,i)=>`<div class="st-step ${i===x.gi?'cur':i<x.gi?'done':''}"><span class="st-sw st-l${Math.min(3,i)}"></span><span class="st-sn"><b>${esc(g.n)}</b><small>${g.xp?'от '+g.xp+' XP':'старт'}</small></span>${i===x.gi?'<em>вы здесь</em>':i<x.gi?'<em class="ok">✓</em>':''}</div>`).join('')}</div>
   <p class="wnk" style="margin-top:14px">Статусы знаний</p>
   <div class="st-hid">${XP_TIERS.map((t,i)=>{const got=x.xp>=t.xp,show=got||i<=x.ti+1;return show?`<div class="st-step ${got?'done':''}"><span class="st-sw st-x${i}"></span><span class="st-sn"><b>${got?esc(t.n):'Секретный статус'}</b><small>${got?'получен':'откроется на '+t.xp+' XP · у вас '+x.xp}</small></span>${got?'<em class="ok">★</em>':'<em>?</em>'}</div>`:'';}).join('')}</div>
   <p class="st-note">Опыт (XP) начисляется за тесты, вопрос дня, карточки, коллекцию линий и советы. Он показывает ваши знания и прогресс в приложении.</p>
   <button class="btn ghost" data-sheetx>Закрыть</button>`);
}
/* --- коллекция линий --- */
function collection(){return LINES.map(L=>{const ids=[...L.pro,...L.home,...L.kits].map(i=>i._id);const seen=ids.filter(id=>SEEN.has(id)).length;const b=best('line:'+L.id);const passed=b!==null&&b>=75;
  const p=Math.round(((ids.length?seen/ids.length:1)*0.5+(passed?0.5:0))*100);return {L,ids:ids.length,seen,b,passed,p,done:p>=100};});}
function ring(p,sz){const r=(sz-6)/2,C=2*Math.PI*r;return `<svg class="ring2" viewBox="0 0 ${sz} ${sz}" width="${sz}" height="${sz}" aria-hidden="true"><circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="4"/><circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="${p>=100?'#1f9d55':'var(--red)'}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-p/100)}" transform="rotate(-90 ${sz/2} ${sz/2})"/></svg>`;}
VIEWS.coll=function(s){s=s||{};const C=collection();const done=C.filter(c=>c.done).length;
  return `${s.embed?`<div class="grp">Коллекция линий · ${done} из ${C.length}</div>`:`<section class="intro" style="padding-bottom:6px"><h1>Коллекция линий</h1><p>Линия собрана, когда вы открыли все её препараты и наборы и прошли тест по линии на 75% и выше. Собрано: <b>${done} из ${C.length}</b>.</p></section>`}
  <div class="collg">${C.map(c=>`<button class="colc ${c.done?'done':''}" data-line="${c.L.id}"><span class="cr">${ring(c.p,54)}<b>${c.p}%</b></span><span class="cn">${esc(c.L.name)}</span><small>${c.seen}/${c.ids} карточек · тест ${c.b===null?'—':c.b+'%'}</small></button>`).join('')}</div>`;};
/* --- карточки с интервальным повторением --- */
let FC=LS('klapp-fc',{box:{},next:{},reviews:0,newDay:{}});
const FC_INT=[0,1,3,7,14,30];
function fcDeck(){if(fcDeck.d)return fcDeck.d;const D2=[];
  GL.filter(g=>!g.base&&g.d&&g._key.size).forEach(g=>D2.push({id:'g:'+g.id,f:`«${unq(g.n)}» — что это и чем полезно коже?`,b:cut(String(g.d),320),k:'Актив',g:g.id}));
  ALLP.forEach(p=>{const a=(p.actives||[]).filter(x=>!x.x).map(x=>x.n).slice(0,3);if(a.length>=2)D2.push({id:'p:'+p._id,f:`Ключевые активы: ${unq(p.name)} (${p._l.name})`,b:a.join(', '),k:'Препарат',item:p._id});
    if(p.ideal&&p._f==='pro')D2.push({id:'i:'+p._id,f:`Идеальный клиент: ${unq(p.name)} (${p._l.name})`,b:cut(p.ideal,160),k:'Идеальный клиент',item:p._id});});
  LINES.forEach(L=>{if(L.tagline)D2.push({id:'l:'+L.id,f:`Задача линии ${L.name}`,b:L.tagline,k:'Линия',line:L.id});});
  return fcDeck.d=withSeed(77,()=>shuffle(D2));}
window.__klappCards=()=>fcDeck().map(c=>({id:c.id,k:c.k,f:c.f,b:c.b}));   /* для проверок */
function fcQueue(){const t=todayS();const due=fcDeck().filter(c=>FC.next[c.id]&&FC.next[c.id]<=t);
  const newToday=FC.newDay[t]||0;const fresh=fcDeck().filter(c=>!FC.next[c.id]).slice(0,Math.max(0,10-newToday));return due.concat(fresh);}
let FCS=null;
VIEWS.cards=function(s){s=s||{};const q=fcQueue();const learned=Object.keys(FC.box).filter(k=>FC.box[k]>=3).length, inwork=Object.keys(FC.box).filter(k=>FC.box[k]>0&&FC.box[k]<3).length;
  if(!FCS||FCS.date!==todayS()) FCS={date:todayS(),i:0,flip:false,q:q.map(c=>c.id)};
  const deck=fcDeck(), byId={}; deck.forEach(c=>byId[c.id]=c);
  const cur=FCS.q.slice(FCS.i).map(id=>byId[id]).find(Boolean);
  const head=`${s.embed?'':`<section class="intro" style="padding-bottom:6px"><h1>Карточки</h1><p>Интервальное повторение: приложение само решает, что показать сегодня, а что — через несколько дней. Каждый день — до 10 новых карточек и все, которые пора повторить.</p></section>`}
   <div class="fcst"><span><b>${Math.max(0,FCS.q.length-FCS.i)}</b> на сегодня</span><span><b>${inwork}</b> в изучении</span><span><b>${learned}</b> выучено</span><span><b>${deck.length}</b> всего</span></div>`;
  const help=`<details class="qdl fchelp"><summary>Когда карточка считается выученной${I.plus}</summary><p class="snote" style="padding:0 20px 12px">Просмотреть карточку мало — после ответа нажмите «Помню» или «Не помню». Карточка становится <b>выученной</b>, когда вы <b>трижды подряд</b> вспомнили её: сегодня, на следующий день и ещё через 3 дня. До этого она числится «в изучении» и возвращается на повтор сама. «Не помню» отправляет карточку на повтор завтра и начинает отсчёт заново. Выученные карточки тоже возвращаются — через 7, 14 и 30 дней, чтобы знание закрепилось.</p></details>`;
  if(!cur){const t=todayS(),freshLeft=deck.filter(c=>!FC.next[c.id]).length,scheduled=Object.values(FC.next).filter(d=>d>t).sort(),next=freshLeft?addD(t,1):(scheduled[0]||''),when=next?pD(next).toLocaleDateString('ru-RU',{day:'numeric',month:'long'}):'';
   return head+`<p class="empty fcdone"><b>${learned===deck.length?'Вся колода выучена':'На сегодня всё'}</b><br>Новые карточки открываются постепенно — до 10 в день. Повторения появляются автоматически${when?`, ближайшее — ${when}`:''}. Обучение здесь не заканчивается: выученные карточки тоже вернутся через 7, 14 и 30 дней, чтобы знание закрепилось.</p>`+help;}
  return head+`<div class="fc ${FCS.flip?'flip':''}" data-fcflip><div class="fcin"><div class="fcf"><span class="fk">${esc(cur.k)}</span><p>${nice(cur.f)}</p><small>Нажмите, чтобы увидеть ответ</small></div>
   <div class="fcb"><span class="fk">Ответ</span><p>${nice(cur.b)}</p>${cur.g?`<button class="fm" data-g="${cur.g}">Статья →</button>`:cur.item?`<button class="fm" data-item="${esc(cur.item)}">Карточка →</button>`:cur.line?`<button class="fm" data-line="${cur.line}">Линия →</button>`:''}</div></div></div>
   ${FCS.flip?`<div class="wnav"><button class="btn ghost" data-fcans="0">Не помню</button><button class="btn red" data-fcans="1">Помню</button></div>`:''}`+help;};
function fcAnswer(ok){const id=FCS.q[FCS.i];if(!id)return;const t=todayS();const wasNew=!FC.next[id];
  let b=FC.box[id]||0; b=ok?Math.min(5,b+1):1; FC.box[id]=b; FC.next[id]=addD(t,ok?FC_INT[b]:1); FC.reviews=(FC.reviews||0)+1;
  if(wasNew)FC.newDay[t]=(FC.newDay[t]||0)+1; LSset('klapp-fc',FC); FCS.i++; FCS.flip=false; buzz(ok?12:[30,40,30]); render(false); {const f=document.querySelector('.fc');if(f)f.scrollIntoView({block:'nearest',behavior:'smooth'});}
  const dd=FC_INT[b]; toast(!ok?'Повторим завтра':b===3?'Карточка выучена ✓ Повторим через неделю':b>3?'Отлично, следующий повтор через '+dd+' '+plural(dd,'день','дня','дней'):'Ещё '+(3-b)+' '+plural(3-b,'повтор','повтора','повторов')+' до «выучено» · следующий через '+dd+' '+plural(dd,'день','дня','дней'),'top');}
/* --- сезонные подборки --- */
const SEASONS=[{m:[9,10,11,12,1,2],t:'Сезон кислот и ретиноидов',d:'Осень и зима — лучшее время для обновления кожи: солнца меньше, и работать с кислотами и ретиноидами безопаснее. Вводите их постепенно, поддерживайте барьер, днём — SPF.',lines:['asapeel','aclassic','retinolmlp','mlpcleansing','immun'],kits:['811','834','C2016']},
 {m:[3,4,5],t:'Сияние, ровный тон и SPF',d:'Весной кожа выходит из зимы тусклой, а солнце становится активнее. Время витамина C, осветляющих активов и ежедневной защиты SPF.',lines:['cpure','vitaminc','skinboost','mlpsunprotection'],kits:['516']},
 {m:[6,7,8],t:'Лето: увлажнение, успокоение и защита',d:'Летом коже нужны лёгкие увлажняющие текстуры, успокоение после солнца и обязательная защита. Кислоты и ретиноиды — с осторожностью.',lines:['hyaluronic','hyaluronicmlp','immun','betaglucan','mlpsunprotection'],kits:['533','660','710']}];
const curSeason=()=>{const m=new Date().getMonth()+1;return SEASONS.find(s=>s.m.includes(m));};
function seasonCard(){const S=curSeason();if(!S)return '';return `<button class="season" data-season>${I.star}<span class="tx"><small>Подборка сезона</small><b>${esc(S.t)}</b></span>${I.go}</button>`;}
VIEWS.season=function(){const S=curSeason();setTop('Подборка сезона',true);
  const Ls=S.lines.map(id=>byId[id]).filter(Boolean), Ks=S.kits.map(a=>itemById['kit:'+a]).filter(Boolean);
  return `<section class="intro"><p class="kick" style="color:var(--red)">Подборка сезона</p><h1>${esc(S.t)}</h1><p>${esc(S.d)}</p></section>
   <div class="grp">Линии</div>${Ls.map(L=>`<button class="row" data-line="${L.id}"><span class="tx"><span class="nm">${esc(L.name)}</span><span class="sb">${esc(L.task)}</span></span>${mx(L)}</button>`).join('')}
   ${Ks.length?`<div class="grp">Процедурные наборы</div>`+Ks.map(prow).join(''):''}
   <div class="grp">Домашний уход</div>${Ls.flatMap(L=>L.home).slice(0,14).map(prow).join('')}`;};
/* --- адвент-календарь и рубиновый Герхард --- */
const advYear=()=>new Date().getFullYear();
let ADV=LS('klapp-advent-'+advYear(),{done:{}});
const advActive=()=>new Date().getMonth()===11;
function advCard(){if(!advActive())return '';const n=Object.keys(ADV.done).length;return `<button class="advc" data-advent><span class="tx"><small>Адвент-календарь KLAPP</small><b>${n} из 24 окошек открыто</b><span>Каждый день — факт и вопрос. Откройте все 24 — и получите секретную награду.</span></span>${I.go}</button>`;}
VIEWS.advent=function(){setTop('Адвент-календарь',true);const today=new Date().getDate();
  return `<section class="intro"><h1>Адвент-календарь KLAPP</h1><p>С 1 по 24 декабря каждый день открывается окошко: факт и вопрос. Пропущенные окошки можно открыть позже. Каждое окошко — <b>+10 опыта</b>${featOn('game')?' и 🎁 подарок в игру «Стакан»: один бонус без зарядов':''}. Ответьте на вопросы всех 24 окошек — и получите рубинового Герхарда.</p></section>
   <div class="advg">${Array.from({length:24},(_,i)=>{const d=i+1,open=advActive()&&d<=today,done=ADV.done[d];return `<button class="advd ${done?'done':''} ${open?'':'lock'}" ${open?`data-advd="${d}"`:'disabled'}><b>${d}</b>${done?'<span>✓</span>':open?'':'<span>🔒</span>'}</button>`;}).join('')}</div>`;};
VIEWS.advday=function(s){const d=+s.d;setTop(d+' декабря',true);const key=advYear()+'-12-'+String(d).padStart(2,'0');
  const F=factPool();const f=F.A[(hashStr('adv'+key))%F.A.length];const q=dayQuestion(key,'adv');const a=ADV.done[d];
  return `<div class="fact" style="margin-top:16px"><span class="fk">Окошко ${d} · ${esc(f.c)}</span><p>${nice(f.t)}</p></div>
   ${q?`<div class="qday"><p class="qdq">${nice(q.q)}</p><div class="qdos">${q.opts.map((o,i)=>{let c='';if(a){if(i===q.c)c='ok';else if(i===a.a)c='no';}return `<button class="qdo ${c}" data-advq="${d}|${i}" ${a?'disabled':''}>${nice(o)}</button>`;}).join('')}</div>${a?`<p class="qdr ${a.ok?'ok':'no'}">${a.ok?'Верно!':'Правильный ответ подсвечен.'} Окошко открыто: +10 опыта${featOn('game')?' и 🎁 подарок в игру':''}.</p>`:''}</div>`:''}`;};
function advAnswer(d,i){const key=advYear()+'-12-'+String(d).padStart(2,'0');const q=dayQuestion(key,'adv');if(!q||ADV.done[d])return;
  ADV.done[d]={a:i,ok:i===q.c};LSset('klapp-advent-'+advYear(),ADV);buzz(i===q.c?15:[30,50,30]);render(false);
  if(Object.keys(ADV.done).length>=24&&!(QZS.secret&&QZS.secret.ruby)){QZS.secret=QZS.secret||{};QZS.secret.ruby=new Date().toISOString();qzSave();audioCtx();setTimeout(()=>celebrate('ruby'),400);}}
