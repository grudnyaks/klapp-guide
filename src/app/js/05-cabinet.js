/* 4.22: склонение имени клиента — «Анна Смирнова» → «Анны Смирновой» (gen) / «Анне Смирновой» (dat).
   Простые правила для русских имён и фамилий; непонятное оставляем как есть. */
function nameCase(full,cs){const ws=String(full||'').trim().split(/\s+/);if(!ws[0]||!/^[А-ЯЁ]/.test(ws[0]))return String(full||'');
  const f0=ws[0].toLowerCase(),fem=/[ая]$/.test(f0)&&!/^(никита|илья|фома|кузьма|лука|савва|даня|ваня|саша|женя|миша|петя|коля|дима|паша|гоша|лёша|алёша|серёжа|вова|слава)$/.test(f0)||/^(любовь|нинель|эсфирь|юдифь)$/.test(f0);
  const g=cs==='gen';
  const first=w=>{const l=w.toLowerCase();
    if(fem){if(/ия$/.test(l))return w.slice(0,-1)+'и';if(/[гкхжчшщ]а$/.test(l))return w.slice(0,-1)+(g?'и':'е');if(/а$/.test(l))return w.slice(0,-1)+(g?'ы':'е');if(/я$/.test(l))return w.slice(0,-1)+(g?'и':'е');if(/ь$/.test(l))return w.slice(0,-1)+'и';return w;}
    if(/[ая]$/.test(l))return w.slice(0,-1)+(/я$/.test(l)?(g?'и':'е'):/[гкхжчшщ]а$/.test(l)&&g?'и':(g?'ы':'е'));
    if(/[йь]$/.test(l))return w.slice(0,-1)+(g?'я':'ю');if(/[бвгджзклмнпрстфхцчшщ]$/.test(l))return w+(g?'а':'у');return w;};
  const last=w=>{const l=w.toLowerCase();
    if(fem){if(/(ова|ева|ёва|ина|ына)$/.test(l))return w.slice(0,-1)+'ой';if(/(ская|цкая)$/.test(l))return w.slice(0,-2)+'ой';if(/ая$/.test(l))return w.slice(0,-2)+'ой';return w;}
    if(/(ов|ев|ёв|ин|ын)$/.test(l))return w+(g?'а':'у');if(/(ский|цкий)$/.test(l))return w.slice(0,-2)+(g?'ого':'ому');if(/[бвгджзклмнпрстфхцчшщ]$/.test(l))return w+(g?'а':'у');return w;};
  return [first(ws[0])].concat(ws.slice(1,2).map(last),ws.slice(2)).join(' ');}
window.__klappName=nameCase;
/* ---------- кабинет косметолога (данные только на устройстве) ---------- */
const CAB_KEY='klapp-cab-v1';
let CAB={clients:[],nids:[]};
/* 4.11: безопасность — идентификаторы записей попадают в разметку (data-атрибуты); из чужого файла копии или
   испорченного хранилища принимаем только «простые» id, остальное заменяем. Текстовые поля везде выводятся через esc() */
const SAFE_ID=/^[\w:.-]{1,64}$/;
function safeRec(x,pre){if(!x||typeof x!=='object')return null;if(!SAFE_ID.test(String(x.id||'')))x.id=pre+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
  ['name','phone','note','skin','goal','year'].forEach(k=>{if(x[k]!=null&&typeof x[k]!=='string'&&typeof x[k]!=='number')delete x[k];});return x;}
function safeCab(o){o.clients=(o.clients||[]).map(c=>safeRec(c,'c')).filter(Boolean);o.clients.forEach(c=>{['plans','visits','checkups','events'].forEach(k=>{if(!Array.isArray(c[k]))c[k]=[];c[k]=c[k].filter(x=>x&&typeof x==='object');c[k].forEach(x=>{if(x.id!=null&&!SAFE_ID.test(String(x.id)))x.id='x'+Math.random().toString(36).slice(2,9);if(x.item!=null&&!SAFE_ID.test(String(x.item)))x.item='';if(x.group!=null&&!SAFE_ID.test(String(x.group)))x.group='';});});});return o;}
try{const raw=localStorage.getItem(CAB_KEY); if(raw){const o=JSON.parse(raw); if(o&&Array.isArray(o.clients)) CAB=safeCab(o);}}catch(e){}
CAB.nids=CAB.nids||[];
CAB.clients.forEach(c=>(c.plans||[]).forEach(pl=>{const p=itemById[pl.item];if(p&&p.cm&&p.cm.fpd<0.5&&Math.abs(pl.fpd-1)<.01&&!pl.fpdEdited)pl.fpd=p.cm.fpd;}));
let cabStoreOk=true;
function cabSave(){try{localStorage.setItem(CAB_KEY,JSON.stringify(CAB));cabStoreOk=true;}catch(e){cabStoreOk=false;} syncNotifs();}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const todayS=()=>iso(new Date());
const pD=s=>{const a=String(s||todayS()).split('-').map(Number);return new Date(a[0],a[1]-1,a[2]);};
const addD=(s,n)=>{const d=pD(s);d.setDate(d.getDate()+Math.round(n));return iso(d);};
const dDiff=(a,b)=>Math.round((pD(b)-pD(a))/864e5);
const fD=s=>{const d=pD(s),y=d.getFullYear()!==new Date().getFullYear();return d.toLocaleDateString('ru-RU',y?{day:'numeric',month:'long',year:'numeric'}:{day:'numeric',month:'long'});};
const FREQS=[[2,'Утро и вечер'],[1,'1 раз в день'],[3/7,'3 раза в неделю'],[2/7,'2 раза в неделю'],[1.5/7,'1–2 раза в неделю'],[1/7,'1 раз в неделю']];
const freqName=f=>{const x=FREQS.find(q=>Math.abs(q[0]-f)<0.01);return x?x[1]:(Math.round(f*7*10)/10+' раз в неделю');};
const SKIN=['Нормальная','Сухая','Комбинированная','Жирная','Чувствительная'];
const CATN={cream:'крем',serum:'сыворотка',eye:'крем для век',mask:'маска',peel:'кислотный пилинг',enz:'энзимный пилинг',amp:'ампулы',clean:'очищение',toner:'тоник',spf:'SPF',cushion:'кушон',body:'для тела',caps:'капсулы',sheet:'тканевая маска'};
const HOME=ITEMS.filter(i=>i._f==='home');
const symById={}; (D.symptoms||[]).forEach(x=>symById[x.id]=x);
const cById=id=>CAB.clients.find(c=>c.id===id);
function planCalc(pl){
  const p=itemById[pl.item]; if(!p||!p.cm||!p.cm.qty) return null;
  const qty=p.cm.qty*(pl.packs||1), use=Math.max(0.01,pl.dose)*Math.max(0.01,pl.fpd);
  const days=Math.max(1,qty/use), end=addD(pl.start,days);
  const lead=Math.min(7,Math.max(1,Math.round(days*0.2)));
  const remind=addD(end,-lead), left=dDiff(todayS(),end), used=Math.min(1,Math.max(0,dDiff(pl.start,todayS())/days));
  return {p,days:Math.round(days),end,remind,left,used,due:pl.status==='active'&&todayS()>=remind};
}
function cabDue(){const out=[];CAB.clients.forEach(c=>(c.plans||[]).forEach(pl=>{if(pl.status!=='active')return;const k=planCalc(pl);if(k&&k.due&&!crmSnoozed(pl))out.push({c,pl,k});}));return out.sort((a,b)=>a.k.end<b.k.end?-1:1);}
function cabDueCount(){try{return cabDue().length+cabInvite().length;}catch(e){return 0;}}
function age(y){y=+y;return y>1900?(new Date().getFullYear()-y):null;}
/* 4.11: kind='top' — светлая подсказка сверху (карточки: не перекрывает кнопки «Помню / Не помню») */
function toast(t,kind){let el=document.getElementById('toast');if(!el){el=document.createElement('div');el.id='toast';el.className='toast';document.body.appendChild(el);}el.classList.toggle('top',kind==='top');el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),2200);}
function defaultPlan(item,start){const p=itemById[item];const cm=p.cm||{};return {id:uid(),item,start:start||todayS(),dose:cm.dose||0.5,fpd:cm.fpd||1,area:cm.cat==='serum'?'fn':'',packs:1,status:'active',rebuy:0};}
function flagsOf(p){const g=new Set();(p.actives||[]).forEach(a=>(a.g||[]).forEach(x=>{g.add(x);const e=gById[x];(e&&e.comp||[]).forEach(c=>g.add(c));}));return g;}
const RET=['retpalm','retinol','hpr','trc','bakuchiol'], ACID=['glycolic','mandelic','salicylic','malic','tartaric','aha'];
function planWarnings(c){
  const act=(c.plans||[]).filter(x=>x.status==='active').map(x=>itemById[x.item]).filter(Boolean);
  const w=[];
  const ret=act.filter(p=>{const f=flagsOf(p);return RET.some(r=>f.has(r));}), acid=act.filter(p=>{const f=flagsOf(p);return ACID.some(r=>f.has(r));});
  const spf=act.some(p=>p.cm&&(p.cm.cat==='spf')||/spf/i.test(p.name));
  if(ret.length&&acid.length) w.push('Ретиноиды ('+ret.map(p=>p.name).join(', ')+') и кислоты ('+acid.map(p=>p.name).join(', ')+') в одной схеме: разнесите по разным вечерам и вводите постепенно.');
  if((ret.length||acid.length)&&!spf) w.push('В схеме есть ретиноиды или кислоты, но нет дневного SPF. Добавьте солнцезащитный крем SPF 50 (C6002).');
  return w;
}
/* ---- уведомления (только в приложении) ---- */
let notifTimer;
function syncNotifs(){clearTimeout(notifTimer);notifTimer=setTimeout(async()=>{
  const cap=await window.__cap; if(!cap||!cap.LN) return;
  try{
    const plans=[];CAB.clients.forEach(c=>(c.plans||[]).forEach(pl=>{if(pl.status!=='active')return;const k=planCalc(pl);if(!k)return;const at=pD(k.remind);at.setHours(10,0,0,0);if(at>new Date())plans.push({c,pl,k,at});}));
    if(CAB.nids.length) await cap.LN.cancel({notifications:CAB.nids.map(id=>({id}))}).catch(()=>{});
    CAB.nids=[];
    const inv=inviteNotifs().concat(typeof mbNotifs==='function'?mbNotifs():[]);   /* 4.31: + «пора связаться» менеджеру */
    /* 4.27: раз в неделю — напоминание сохранить копию клиентов (через 7 дней после последней копии, в 10:00) */
    if(CAB.clients.length||(typeof MB!=='undefined'&&MB.cos.length)){let at=new Date((BK.last||Date.now())+7*864e5);at.setHours(10,0,0,0);if(at<=new Date()){at=new Date(Date.now()+864e5);at.setHours(10,0,0,0);}
      inv.push({id:1999000001,title:'Сохраните копию клиентов',body:'Карты клиентов хранятся только на этом телефоне. Сохраните копию на Google Диск или в iCloud — это одно касание.',schedule:{at,allowWhileIdle:true},extra:{bk:1}});}
    if(!plans.length&&!inv.length){try{localStorage.setItem(CAB_KEY,JSON.stringify(CAB));}catch(e){} return;}
    let perm=await cap.LN.checkPermissions(); if(perm.display!=='granted') perm=await cap.LN.requestPermissions();
    if(perm.display!=='granted') return;
    const list=plans.slice(0,60).map((x,i)=>{const id=(Math.abs([...x.pl.id].reduce((h,ch)=>(h*31+ch.charCodeAt(0))|0,7))%2000000000)+1;CAB.nids.push(id);
      return {id,title:'Пора напомнить '+nameCase(x.c.name,'dat'),body:'Заканчивается «'+x.k.p.name+'» ('+x.k.p._l.name+') — примерно '+fD(x.k.end)+'.',schedule:{at:x.at,allowWhileIdle:true},extra:{client:x.c.id}};});
    inv.forEach(n=>{CAB.nids.push(n.id);list.push(n);});
    await cap.LN.schedule({notifications:list});
    try{localStorage.setItem(CAB_KEY,JSON.stringify(CAB));}catch(e){}
  }catch(e){console.warn(e);}
},400);}
window.__cap.then(cap=>{if(cap&&cap.LN){try{cap.LN.addListener('localNotificationActionPerformed',ev=>{const ex=ev&&ev.notification&&ev.notification.extra||{};if(ex.bk||ex.mb){go({tab:'cab'});return;}const id=ex.client;if(id&&cById(id))go({tab:'cab',view:'cclient',id});});}catch(e){}}});
/* ---- экраны ---- */
VIEWS.cab=function(s){
  setTop('',false);
  const q=norm(s.cq||'').trim();
  const due=cabDue();
  const list=CAB.clients.filter(c=>!q||mkMatch(q).match(norm(c.name+' '+(c.phone||'')+' '+(c.note||'')))).sort((a,b)=>a.name.localeCompare(b.name,'ru'));
  const dueBy={}; due.forEach(x=>dueBy[x.c.id]=(dueBy[x.c.id]||0)+1);
  return `<section class="intro"><h1>Кабинет косметолога</h1><p>Карты клиентов, назначения и напоминания о повторной покупке. Все данные хранятся только на этом устройстве.</p></section>
  ${CAB.clients.length?'':`<div class="cfirst"><b>Начните с первого клиента</b><ol><li>Карта клиента: имя, телефон, тип кожи — минута.</li><li>Визит: состояние кожи, что выполнено, домашний уход.</li><li>Клиенту — итоги визита в фирменном стиле. Приложение само напомнит, когда пора докупить уход.</li></ol><button class="btn red" data-cnew>${I.plus} Первый клиент</button><p>Клиенты хранятся только на этом телефоне и никуда не отправляются.</p></div>`}
  ${CAB.clients.length?hint('cab','С чего начать','Откройте клиента → «Визит». Назначения из визита сами напомнят, когда клиенту пора докупить уход.'):''}
  ${CAB.clients.length?`<div class="grp">Клиенты · ${CAB.clients.length}</div>
  <div style="padding:0 20px 8px"><button class="hsearch" data-csearch>${I.search}<span>Клиент, телефон, препарат или протокол</span></button></div>
  <div id="clist">${cabTopList(list,dueBy,s)}</div>`:''}
  ${crmQuickHTML()}<div class="cbtns" style="padding-top:6px"><button class="btn ghost sm" data-cnew>${I.plus} Новый клиент с анкетой</button></div>
  <button class="ocard" data-oopen><span class="tx"><b>Мой заказ</b><span>${ORD.items.length?`${ordCount()} ${plural(ordCount(),'позиция','позиции','позиций')} · ${ordUnits()} шт. — отправить менеджеру`:'Соберите список позиций для менеджера'}</span></span>${ORD.items.length?`<i>${ordCount()}</i>`:''}${I.go}</button>
  <!--cab-follow-->
  ${(()=>{const inv=cabInvite();return inv.length?`<div class="grp">Пора пригласить на процедуру · ${inv.length}</div>`+inv.map(inviteRow).join(''):'';})()}
  ${due.length?cabDueHTML(due,s):''}
  ${crmMonthHTML()}
  <details class="cabmore"${s.cmore?' open':''}><summary>Ещё: авторские протоколы, ${_t('мои препараты')}, выгрузка<small>${PROTOS.length} ${plural(PROTOS.length,'протокол','протокола','протоколов')} · ${MY.length} ${plural(MY.length,'препарат','препарата','препаратов')}</small></summary>
  ${CAB.clients.length?'<div class="cbtns" style="padding-top:10px"><button class="btn ghost sm" data-cliexpask>Выгрузить клиентов таблицей</button></div>':''}
  <div class="grp">Мои авторские протоколы · ${PROTOS.length}</div>
  ${PROTOS.map(p=>`<button class="row" data-pview="${p.id}"><span class="tx"><span class="nm">${esc(p.name)}</span><span class="sb">${p.steps.length} ${plural(p.steps.length,'этап','этапа','этапов')}${prTotal(p)?' · ≈ '+prTotal(p)+' мин':''}</span></span>${I.go}</button>`).join('')||'<p class="empty">Протоколов пока нет.</p>'}
  <div class="cbtns" style="padding-top:10px"><button class="btn ghost sm" data-pnew2>${I.plus} Составить протокол</button></div>
  <div class="grp">${_t('Мои препараты')} · ${MY.length}</div>
  <button class="row" data-mylist><span class="tx"><span class="nm">${MY.length?esc(MY.slice(0,3).map(m=>m.name).join(', '))+(MY.length>3?'…':''):_t('Препараты других брендов')}</span><span class="sb">${_t('Для авторских протоколов и домашнего ухода — в каталог и заказ не попадают')}</span></span>${I.go}</button>
  </details>
  ${bkCard()}
  <div class="grp">Резервная копия</div>
  <p class="bkst">${esc(bkLine())}</p>
  <p class="snote" style="padding:0 20px">В копию входят карты клиентов, авторские протоколы, ${_t('мои препараты')}, заказ, избранное, результаты тестов, карточки, серия и коллекция, а также ваши контакты для клиентов и фото. Сохраните её перед сменой телефона или переустановкой приложения — без неё эти данные не восстановить.</p>
  <div class="cbtns"><button class="btn ghost sm" data-cexport>Сохранить копию</button><label class="btn ghost sm" style="cursor:pointer">Загрузить из файла<input type="file" accept="application/json,.json" data-cimport hidden></label><button class="btn ghost sm" data-pdform="">Бланк согласия на обработку данных</button></div>
  <div class="privacy">Перед внесением данных получите согласие клиента на их обработку. Резервный файл содержит персональные данные — не пересылайте его в общие чаты.</div>
  ${cabStoreOk?'':'<div class="warn">Не удалось сохранить данные на устройстве. Проверьте свободную память.</div>'}`;
};
function clientRows(list,dueBy){
  dueBy=dueBy||{};
  if(!list.length) return CAB.clients.length?'<p class="empty">Никого не нашли.</p>':`<div class="empty2"><b>Здесь будут ваши клиенты</b><ol><li><span>1</span>Нажмите «Новый клиент» — имя и тип кожи</li><li><span>2</span>Проведите визит: состояние кожи, процедура, уход домой</li><li><span>3</span>Приложение напомнит, когда клиенту пора докупить средства</li></ol><button class="btn red" data-cnew>${I.plus} Завести первого клиента</button></div>`;
  return list.map(c=>{const a=age(c.year);const act=(c.plans||[]).filter(p=>p.status==='active').length;const lv=(c.visits||[]).slice().sort((a,b)=>a.date<b.date?1:-1)[0];
    return `<button class="row" data-cl="${c.id}"><span class="tx"><span class="nm">${esc(c.name)}${dueBy[c.id]?`<span class="cl-due">${dueBy[c.id]}</span>`:''}</span><span class="sb">${[a?a+' '+plural(a,'год','года','лет'):'',c.skin?esc(c.skin):'',act?act+' '+plural(act,'назначение','назначения','назначений'):'',lv?'визит '+fD(lv.date):''].filter(Boolean).join(' · ')||'Карта без записей'}</span></span>${I.go}</button>`;}).join('');
}
function planNotes(pl){return `${pl.label?`<div class="why">${esc(pl.label)}</div>`:''}${pl.how?`<div class="sb" style="padding:6px 0 0;white-space:pre-line">${esc(pl.how)}</div>`:''}`;}
function planRow(c,pl,k,withClient){
  k=k||planCalc(pl); if(!k) return myPlanRow(c,pl,withClient);
  const left=k.left>0?'≈ '+k.left+' '+plural(k.left,'день','дня','дней'):k.left===0?'сегодня':'закончилось';
  return `<div class="plan"><div class="hd">${anyThumb(k.p)}<span class="art">${esc(k.p.art)}</span><span class="tx"><button class="nm" style="text-align:left" data-item="${esc(k.p._id)}">${nice(k.p.name)}</button><div class="sb">${withClient?`<b style="color:var(--ink);font-weight:500">${esc(c.name)}</b> · `:''}${esc(k.p._l.name)} · ${esc(freqName(pl.fpd))}${pl.rebuy?' · повторных покупок: '+pl.rebuy:''}</div></span></div>
   ${planNotes(pl)}<div class="bar"><i class="${k.due?'due':''}" style="width:${Math.round(k.used*100)}%"></i></div>
   <div class="meta"><span>с ${fD(pl.start)} · хватит на ${k.days} ${plural(k.days,'день','дня','дней')}</span><b class="${k.due?'due':''}">${left}</b></div>
   ${crmPlanNote(c,pl)}<div class="acts2"><button class="btn sm ${k.due?'red':''}" data-rebuy="${c.id}|${pl.id}">${I.check} Повторная покупка</button>${crmPlanBtns(c,pl,k)}<button class="btn ghost sm" data-pedit="${c.id}|${pl.id}">Изменить</button>${k.p._f==='my'?'':`<button class="btn ghost sm" data-oq="${esc(k.p._id)}|${esc(k.p.art.split(' ')[0])}|1">＋ В заказ</button>`}${withClient?`<button class="btn ghost sm" data-cl="${c.id}">Карта клиента</button>`:''}</div></div>`;
}
VIEWS.csearch=function(s){setTop('Поиск в кабинете',true);
  return `<div class="sbox"><input id="csq" type="search" inputmode="search" autocomplete="off" placeholder="Клиент, телефон, препарат или протокол" value="${esc(s.q||'')}" aria-label="Поиск в кабинете"></div><div id="csres">${csResults(s.q||'')}</div>`;};
function csResults(q){const M=mkMatch(q); if(!M.nq) return `<div class="hint">Ищите клиента по имени, телефону или заметкам, по назначенному препарату или по названию авторского протокола. Ошибки и неверная раскладка — не страшно.</div>`;
  const tel=String(q).replace(/\D/g,'');
  const cl=CAB.clients.filter(c=>M.match(norm(c.name+' '+(c.note||'')))||(tel.length>=3&&String(c.phone||'').replace(/\D/g,'').includes(tel)));
  const byP=CAB.clients.filter(c=>!cl.includes(c)&&(c.plans||[]).some(pl=>{const p=itemById[pl.item];return p&&M.match(norm(p.name+' '+p.art+' '+p._l.name+' '+(pl.label||'')+' '+(pl.how||'')));}));
  const pr=PROTOS.filter(p=>M.match(norm(p.name+' '+(p.goal||''))));
  const it=ITEMS.filter(i=>M.match(i._s)).slice(0,10);
  const crow=(c,why)=>`<button class="row" data-cl="${c.id}"><span class="tx"><span class="nm">${hl(c.name,q)}</span><span class="sb">${why||esc([c.phone,c.skin].filter(Boolean).join(' · '))||'карта клиента'}</span></span>${I.go}</button>`;
  let out='';
  if(cl.length) out+=`<div class="grp">Клиенты · ${cl.length}</div>`+cl.map(c=>crow(c)).join('');
  if(byP.length) out+=`<div class="grp">Клиенты с этим назначением · ${byP.length}</div>`+byP.map(c=>crow(c,(c.plans||[]).filter(x=>x.status==='active').map(x=>itemById[x.item]).filter(Boolean).map(p=>p.name).slice(0,3).join(', '))).join('');
  if(pr.length) out+=`<div class="grp">Авторские протоколы</div>`+pr.map(p=>`<button class="row" data-pview="${p.id}"><span class="tx"><span class="nm">${hl(p.name,q)}</span><span class="sb">${p.steps.length} ${plural(p.steps.length,'этап','этапа','этапов')}</span></span>${I.go}</button>`).join('');
  if(it.length) out+=`<div class="grp">Препараты из каталога</div>`+it.map(i=>`<button class="prow" data-item="${esc(i._id)}">${thumb(i._id)}<span class="art">${esc(i.art)}</span><span class="tx"><span class="nm">${i._f==='kit'?'Набор «'+esc(i.sub)+'»':nice(i.name)}</span><span class="sb">${esc(i._l.name)}</span></span></button>`).join('');
  if(out) return out;
  const sug=CAB.clients.map(c=>({c,s:Math.max(...M.variants.map(v=>simil(v,c.name)))})).filter(x=>x.s>.3).sort((a,b)=>b.s-a.s).slice(0,5);
  return `<p class="empty">По запросу «${esc(q)}» ничего не найдено.${sug.length?' Возможно:':''}</p>`+sug.map(x=>crow(x.c)).join('');}
/* 4.10: свой препарат без объёма — расход не считается, но назначение видно и редактируется */
function myPlanRow(c,pl,withClient){const p=itemById[pl.item];if(!p||p._f!=='my')return '';
  return `<div class="plan"><div class="hd">${anyThumb(p)}<span class="art">${esc(p.art)}</span><span class="tx"><button class="nm" style="text-align:left" data-item="${esc(p._id)}">${esc(p.name)}</button><div class="sb">${withClient?`<b style="color:var(--ink);font-weight:500">${esc(c.name)}</b> · `:''}${esc(p._l.name)} · ${esc(freqName(pl.fpd))}</div></span></div>
   ${planNotes(pl)}<div class="meta"><span>${_t('с {0}',fD(pl.start))} · ${_t('объём не указан — расход не считается')}</span></div>
   <div class="acts2"><button class="btn ghost sm" data-pedit="${c.id}|${pl.id}">Изменить</button>${withClient?`<button class="btn ghost sm" data-cl="${c.id}">Карта клиента</button>`:''}</div></div>`;}
VIEWS.cclient=function(s){
  const c=cById(s.id); if(!c) return VIEWS.cab({});
  setTop(c.name,true,`<button class="act" data-cedit="${c.id}" aria-label="Редактировать">✎</button>`);
  const a=age(c.year);
  const act=(c.plans||[]).filter(p=>p.status==='active'), done=(c.plans||[]).filter(p=>p.status!=='active');
  const visits=(c.visits||[]).slice().sort((x,y)=>x.date<y.date?1:-1);
  const w=planWarnings(c);
  return `<section class="lhead"><p class="kick">Карта клиента</p><h1>${esc(c.name)}</h1>
   <p>${[a?a+' '+plural(a,'год','года','лет'):'',c.skin?esc(c.skin.toLowerCase())+' кожа':''].filter(Boolean).join(' · ')||'Возраст и тип кожи не указаны'}${c.phone?`<br><a href="tel:${esc(c.phone.replace(/[^\d+]/g,''))}" style="color:var(--ink)">${esc(c.phone)}</a>`:''}</p>${crmContactHTML(c)}
   ${c.note?`<p class="snote">${esc(c.note)}</p>`:''}
   <div class="cons1 ${c.consent?'on':''}"><label><input type="checkbox" data-cconsent="${esc(c.id)}" ${c.consent?'checked':''}><span>Согласие на обработку данных${c.consent&&c.consentDate?' · '+fD(c.consentDate):''}</span></label><button class="lnk" data-pdform="${esc(c.id)}">бланк</button></div>
  </section>
  ${cardSummary(c)}
  <div class="cbtns" style="padding-top:14px">${(c.visits||[]).length?`<button class="btn red" data-vask="${c.id}">${I.plus} Визит</button>`:`<button class="btn red" data-vnew="${c.id}">${I.plus} Визит и диагностика</button>`}<button class="btn ghost" data-pnew="${c.id}">${I.plus} Назначение</button></div>
  ${w.map(x=>`<div class="warn">${esc(x)}</div>`).join('')}
  <div class="grp">Визиты · ${visits.length}</div>
  ${visits.length?visits.map(v=>{const pr=v.proto?PROTOS.find(x=>x.id===v.proto):null;const kt=v.kit&&itemById[v.kit];return `<div class="vrow"><button class="row" data-vopen="${c.id}|${v.id}"><span class="tx"><span class="nm">${fD(v.date)}</span><span class="sb">${kt?'Набор «'+esc(kt.sub)+'» · ':''}${pr?'Протокол «'+esc(pr.name)+'» · ':''}${(v.other||[]).length?esc(v.other.join(', '))+' · ':''}${esc((v.sym||[]).map(x=>symById[x]?symById[x].n:'').filter(Boolean).join(', ')||v.note||'Без отметок')}</span></span>${I.go}</button><button class="btn ghost sm vsend" data-vshare="${c.id}|${v.id}">Итоги визита клиенту</button></div>`;}).join(''):'<p class="empty">Визитов пока нет.</p>'}
  <div class="grp">Назначения · ${act.length}</div>
  ${act.length?act.map(pl=>planRow(c,pl)).join(''):'<p class="empty">Активных назначений нет. Добавьте их после диагностики или вручную.</p>'}
  ${act.length||visits.length||(typeof cphPair==='function'&&cphPair(c))?`<div class="cbtns" style="padding-top:12px"><button class="btn red sm" data-cli2="${c.id}">Клиенту…</button></div>`:''}
  ${cphHTML(c)}
  ${done.length?`<div class="grp">Завершённые назначения · ${done.length}</div>`+done.map(pl=>{const p=itemById[pl.item];return p?`<div class="row" style="cursor:default"><span class="tx"><span class="nm">${nice(p.name)}</span><span class="sb">${esc(p._l.name)} · с ${fD(pl.start)}</span></span><button class="btn ghost sm" data-prestore="${c.id}|${pl.id}">Вернуть</button></div>`:''}).join(''):''}
  <div class="cbtns" style="padding-top:24px"><button class="btn ghost sm" data-cdel="${c.id}" style="border-color:var(--red);color:var(--red)">Удалить карту клиента</button></div>`;
};
VIEWS.cedit=function(s){
  const c=s.id?cById(s.id):null;
  setTop(c?'Редактирование':'Новый клиент',true);
  const v=c||{};
  return `<section class="intro" style="padding-bottom:6px"><h1>${c?'Данные клиента':'Новый клиент'}</h1></section>
  <label class="field"><span>Имя и фамилия *</span><input id="f-name" value="${esc(v.name||'')}" autocomplete="off"></label>
  <label class="field"><span>Телефон</span><input id="f-phone" type="tel" value="${esc(v.phone||'')}" autocomplete="off"></label>
  <div class="field"><div class="row2"><label><span style="display:block;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin-bottom:5px">Год рождения</span><input id="f-year" inputmode="numeric" maxlength="4" value="${esc(v.year||'')}"></label><label><span style="display:block;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin-bottom:5px">День рождения</span><input id="f-bd" inputmode="numeric" maxlength="5" placeholder="ДД.ММ" value="${esc(v.bd?v.bd.slice(3,5)+'.'+v.bd.slice(0,2):'')}"></label>
   <label style="grid-column:1/-1"><span style="display:block;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin-bottom:5px">Тип кожи</span><select id="f-skin"><option value="">—</option>${SKIN.map(x=>`<option ${v.skin===x?'selected':''}>${x}</option>`).join('')}</select></label></div></div>
  <label class="field"><span>Заметки (аллергии, противопоказания, предпочтения)</span><textarea id="f-note">${esc(v.note||'')}</textarea></label>
  <label class="check"><input type="checkbox" id="f-consent" ${v.consent?'checked':''}><span>Согласие на обработку персональных данных получено</span></label>
  <div class="cbtns" style="padding-top:12px"><button class="btn red" data-csave="${c?c.id:''}">Сохранить</button></div>`;
};
/* визит: черновик в памяти, чтобы отметки не терялись при перерисовке */
/* 4.41: «Выполнено» — что увидит клиент: количество, единица, зона у каждой строки */
const VUNIT=['мл','ед.','шт.','мин'],VZONES=['лицо','шея','декольте','веки','межбровье','лоб','гусиные лапки','носогубные складки','губы','подбородок','кисти рук','кожа головы','тело'];
const vUnitDef=k=>/Ботулино/.test(k)?'ед.':/Биорев|Мезо|Контурн|Плазмо/.test(k)?'мл':k.indexOf('p:')===0?'мл':'';
function vDone(d){const L=[];if(d.kit&&itemById[d.kit])L.push(['kit','Процедурный набор «'+itemById[d.kit].sub+'»',0]);
  const pr=d.proto?PROTOS.find(x=>x.id===d.proto):null;if(pr)L.push(['proto','Процедура «'+pr.name+'»',0]);
  (d.proc||[]).forEach(id=>{const it=itemById[id];if(it)L.push(['p:'+id,it._f==='kit'?'Процедурный набор «'+it.sub+'»':it.name,1]);});
  (d.other||[]).forEach(t=>L.push(['o:'+t,t,1]));return L;}
function vDoneHTML(d){const L=vDone(d);if(!L.length)return '<p class="snote" style="margin:0">Отметьте выше, что выполнялось, — здесь появятся строки для клиента.</p>';
  return L.map(([k,t,qn])=>{const q=d.q[k]||{},u=q.u!=null?q.u:vUnitDef(k);return `<div class="vq"><b>${esc(t)}</b><div class="vqr">${qn?`<input type="text" inputmode="decimal" maxlength="6" data-vq="${esc(k)}|n" value="${esc(q.n||'')}" placeholder="кол-во" aria-label="Количество: ${esc(t)}"><select data-vq="${esc(k)}|u" aria-label="Единица">${['',...VUNIT].map(x=>`<option value="${x}" ${u===x?'selected':''}>${x||'—'}</option>`).join('')}</select>`:''}<span class="vqz"><input type="text" maxlength="120" data-vq="${esc(k)}|z" value="${esc(q.z||'')}" placeholder="зоны через запятую" aria-label="Зоны: ${esc(t)}"><button class="btn ghost sm" data-vzone="${esc(k)}">Зоны</button></span></div></div>`;}).join('');}
function vDoneRef(){const w=document.getElementById('vdone');if(w&&VDRAFT)w.innerHTML=vDoneHTML(VDRAFT);}
function vQClean(d){const o={};vDone(d).forEach(([k])=>{const q=d.q[k]||{},u=q.u!=null?q.u:vUnitDef(k);const r={n:(q.n||'').trim(),u,z:(q.z||'').trim()};if(r.n||r.z)o[k]=r;});return o;}
document.addEventListener('input',e=>{const a=e.target.dataset&&e.target.dataset.vq;if(!a||!VDRAFT)return;const i=a.lastIndexOf('|'),k=a.slice(0,i),f=a.slice(i+1);(VDRAFT.q[k]=VDRAFT.q[k]||{})[f]=e.target.value;});
document.addEventListener('change',e=>{const a=e.target.dataset&&e.target.dataset.vq;if(a&&VDRAFT){const i=a.lastIndexOf('|');(VDRAFT.q[a.slice(0,i)]=VDRAFT.q[a.slice(0,i)]||{})[a.slice(i+1)]=e.target.value;return;}
  if((e.target.id==='v-kit'||e.target.id==='v-proto')&&VDRAFT)setTimeout(vDoneRef,0);});
/* компактные раскрывающиеся списки визита: native details сохраняет клавиатурную доступность,
   а существующие data-обработчики по-прежнему работают с массивами sym, other и memo */
const vSelText=(names,empty='Выберите…')=>{const L=(names||[]).filter(Boolean);return !L.length?empty:L.length===1?L[0]:L.length===2?L.join(' · '):L[0]+' · ещё '+(L.length-1);};
function vDropHTML(id,title,names,body,empty,cls){return `<details class="vdrop ${cls||''}"${id?` id="${id}"`:''}><summary><span class="vd-t">${title}</span><span class="vd-s">${esc(vSelText(names,empty||'Выберите…'))}</span><span class="vd-a" aria-hidden="true">⌄</span></summary><div class="vd-body">${body}<button type="button" class="btn ghost sm vd-done" data-vdropclose>Готово</button></div></details>`;}
const vOptList=(attr,items,cur,label)=>`<div class="vd-list" role="group" aria-label="${esc(label)}">${items.map(([v,n])=>`<button type="button" class="vd-opt" data-${attr}="${esc(v)}" aria-pressed="${cur.includes(v)}"><span>${esc(n)}</span><span class="vd-check" aria-hidden="true">✓</span></button>`).join('')}</div>`;
function vDropSync(b,names,empty){const w=b.closest('details.vdrop'),s=w&&w.querySelector('summary .vd-s');if(s)s.textContent=vSelText(names,empty);}
function vBlockRef(id,html){const w=document.getElementById(id);if(!w)return;const open=w.tagName==='DETAILS'&&w.open;w.outerHTML=html;const n=document.getElementById(id);if(n&&open)n.open=true;}
/* 4.41: домашний уход — назначен (сам, если в этот день добавлены средства) и приобретён: да / позже / нет. Для всех косметологов */
const vHn=(d,c)=>d.hn||((c&&(c.plans||[]).some(p=>p.start===d.date))?'y':'');
function vHcBlock(d,c){const hn=vHn(d,c);const seg=(a,L,cur)=>`<div class="fsz stsg" role="group">${L.map(([k,l])=>`<button data-${a}="${k}" aria-pressed="${cur===k}">${l}</button>`).join('')}</div>`;
  return `<div class="vhc vcare" id="vhcw"><div class="vcare-head"><span class="vfc-k">Итог визита</span><b>Домашний уход</b></div>${sklOk()?`<div class="vcare-hint">${sklVisitHint(c)}</div>`:''}<div class="vhr"><span>Уход назначен в этом визите?</span>${seg('vhn',[['y','да'],['n','нет']],hn)}</div>${hn==='y'?`<div class="vhr"><span>Клиент приобрёл?</span>${seg('vhb',[['y','да'],['l','позже'],['n','нет']],d.hc)}</div>`:''}${!d.hn&&hn==='y'?'<p class="snote" style="margin:0">Назначение отмечено автоматически: в этот визит добавлены средства.</p>':''}</div>`;}
/* 4.41: следующий визит — вместо заметок в карточке клиента; 4.95: автоматический дистанционный чек-ап */
const vNxDate=(d,nx)=>nx.dt||(nx.d?iso(new Date(new Date(d+'T12:00:00').getTime()+nx.d*864e5)):'');
function vProcDays(d){const other=(d.other||[]).join(' ')+' '+String(d.otherNote||'');if(/ботулин/i.test(other))return 14;
  return d.kit||d.proto||(d.proc||[]).length||(d.other||[]).length||String(d.otherNote||'').trim()?2:0;}
function vAutoNext(d){if(!d)return null;const nx=d.nx||{};if(!nx.auto&&(nx.k||nx.d||nx.dt)){d.nx=nx;return nx;}const days=vProcDays(d);
  d.nx=days?Object.assign({},nx,{k:'check',d:days,dt:'',auto:1}):Object.assign({},nx,{k:'',d:0,dt:'',auto:0});return d.nx;}
function vNextLabel(nx){const kind=nx.k==='proc'?'Процедура':nx.k==='check'?'Чек-ап':'',when=nx.dt?fD(nx.dt)+(nx.t?' · '+nx.t:''):nx.d?'через '+nx.d+' '+plural(nx.d,'день','дня','дней'):'';return [kind,when].filter(Boolean).join(' · ');}
function vNextBlock(d){const nx=d.nx||{},note=nx.auto?`Автоматически: через ${nx.d} ${nx.d===14?'дней после ботулинотерапии':'дня после процедуры'}. Срок можно изменить.`:nx.k==='check'?'Дистанционный чек-ап: адрес и геометка в сообщение клиенту не добавляются.':'';
  const body=`<div class="vhr"><span>Тип</span><div class="fsz stsg" role="group">${[['check','чек-ап'],['proc','процедура']].map(([k,l])=>`<button data-vnk="${k}" aria-pressed="${nx.k===k}">${l}</button>`).join('')}</div></div>
   <div class="vhr"><span>Через, дней</span><div class="fsz stsg" role="group">${[2,7,14,21,30].map(n=>`<button data-vnd="${n}" aria-pressed="${nx.d===n}">${n}</button>`).join('')}</div></div>
   ${note?`<p class="snote" style="margin:0">${esc(note)}</p>`:''}<div class="row2"><label class="field" style="padding:4px 0 0"><span>или дата</span><input type="date" data-vnx="dt" value="${esc(nx.dt||'')}"></label><label class="field" style="padding:4px 0 0"><span>время</span><input type="time" data-vnx="t" value="${esc(nx.t||'')}"></label></div>`;
  return vDropHTML('vnxw','Следующий визит',[vNextLabel(nx)],body,'Выбрать тип и срок','vhc vdrop-card');}
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.vnx==='dt'&&VDRAFT){VDRAFT.nx=VDRAFT.nx||{};VDRAFT.nx.dt=e.target.value;VDRAFT.nx.auto=0;if(e.target.value)VDRAFT.nx.d=0;}if(e.target.dataset&&e.target.dataset.vnx==='t'&&VDRAFT){VDRAFT.nx=VDRAFT.nx||{};VDRAFT.nx.t=e.target.value;}if(e.target.dataset&&e.target.dataset.vnx&&VDRAFT){const s=document.querySelector('#vnxw summary .vd-s');if(s)s.textContent=vSelText([vNextLabel(VDRAFT.nx)],'Выбрать тип и срок');}});
/* 4.41: одна кнопка «Клиенту» — что отправить: итоги визита, домашний уход, до и после */
function cliSendSheet(c){const lv=(c.visits||[]).slice().sort((x,y)=>x.date<y.date?1:-1)[0],act=(c.plans||[]).some(p=>p.status==='active'),ph=typeof cphPair==='function'&&cphPair(c);
  const row=(attr,t,sb)=>`<button class="row" ${attr}><span class="tx"><span class="nm">${t}</span><span class="sb">${sb}</span></span>${I.go}</button>`;
  sheet(`<b>Клиенту</b><p class="snote" style="margin:-4px 0 6px">Что отправить ${esc(nameCase(firstName(c.name),'dat'))}? Перед отправкой — превью, стиль и подпись.</p>
   ${lv?row(`data-vshare="${c.id}|${lv.id}"`,'Итоги визита',fD(lv.date)+' · что выполнено, уход, следующий визит'):''}
   ${act?row(`data-share="${c.id}"`,'Домашний уход','назначенные средства: когда и как применять'):''}
   ${ph?row(`data-cphsend="${c.id}"`,'До и после','два снимка рядом'):''}
   <button class="cx2" data-sheetx>Отмена</button>`);}
let VDRAFT=null;
/* 4.97: незавершённый визит переживает перезапуск. Храним один активный черновик отдельно от сохранённых визитов;
   подробный и быстрый сценарии различаются флагом quick, поэтому один не подменяет другой при восстановлении. */
const VDRAFT_KEY='klapp-visit-draft-v1';
const VDRAFT_FIELDS=['date','sym','proc','note','proto','kit','other','otherNote','anam','stl','diag','hc','hn','q','nx','rec','memo','pq','step','quick','anamFrom','waitProto','consult'];
let VDRAFT_T=0;
function vDraftClear(){clearTimeout(VDRAFT_T);try{localStorage.removeItem(VDRAFT_KEY);}catch(e){}}
function vDraftSave(){clearTimeout(VDRAFT_T);if(!VDRAFT||!VDRAFT.cid)return;try{localStorage.setItem(VDRAFT_KEY,JSON.stringify({v:1,cid:VDRAFT.cid,vid:VDRAFT.vid||'',quick:!!VDRAFT.quick,savedAt:Date.now(),data:VDRAFT}));}catch(e){}}
function vDraftTouch(){if(!VDRAFT)return;clearTimeout(VDRAFT_T);VDRAFT_T=setTimeout(vDraftSave,100);}
function vDraftRead(cid,vid,quick,base){try{const o=JSON.parse(localStorage.getItem(VDRAFT_KEY)||'null');if(!o||o.v!==1||o.cid!==cid||(o.vid||'')!==(vid||'')||!!o.quick!==!!quick||!o.data||typeof o.data!=='object'||Array.isArray(o.data))return null;
    const d=Object.assign({},base);VDRAFT_FIELDS.forEach(k=>{if(Object.prototype.hasOwnProperty.call(o.data,k))d[k]=o.data[k];});
    ['sym','proc','other','memo'].forEach(k=>{if(!Array.isArray(d[k]))d[k]=base[k]||[];});
    ['anam','stl','diag','q','nx','consult'].forEach(k=>{if(!d[k]||typeof d[k]!=='object'||Array.isArray(d[k]))d[k]=base[k]||{};});
    ['date','note','proto','kit','otherNote','hc','hn','rec','pq','anamFrom'].forEach(k=>{if(typeof d[k]!=='string')d[k]=base[k]||'';});
    d.cid=cid;d.vid=vid||'';d.quick=quick?1:0;d.step=[1,2,3].includes(+d.step)?+d.step:1;d.pq='';d.waitProto=0;d._restored=1;return d;
  }catch(e){return null;}}
function vDraftEvent(e){if(!VDRAFT||(state.view!=='cvisit'&&state.view!=='cquick'))return;const t=e.target;if(t&&t.closest&&(t.closest('#main')||t.closest('#fmtm')))vDraftTouch();}
['input','change','click'].forEach(k=>document.addEventListener(k,vDraftEvent));
window.addEventListener('pagehide',vDraftSave);
VIEWS.cvisit=function(s){
  const c=cById(s.cid); if(!c) return VIEWS.cab({});
  if(!VDRAFT||VDRAFT.cid!==c.id||VDRAFT.vid!==(s.vid||'')){const v=s.vid?(c.visits||[]).find(x=>x.id===s.vid):null,base={cid:c.id,vid:s.vid||'',date:v?v.date:todayS(),sym:v?[...(v.sym||[])]:[],proc:v?[...(v.proc||[])]:[],note:v?v.note||'':'',proto:v?v.proto||'':'',kit:v?v.kit||'':'',other:v?[...(v.other||[])]:[],otherNote:v?v.otherNote||'':'',anam:Object.assign({},v&&v.anam||{}),stl:Object.assign({},v&&v.stl||{}),diag:Object.assign({},v&&v.diag||{}),hc:v?v.hc||'':'',hn:v?v.hn||'':'',q:JSON.parse(JSON.stringify(v&&v.q||{})),nx:Object.assign({},v&&v.nx||{}),rec:v?v.rec||'':'',memo:JSON.parse(JSON.stringify(v&&v.memo||[])),pq:'',step:1,quick:0};
    if(!v){const pv=(c.visits||[]).slice().sort((x,y)=>x.date<y.date?1:-1)[0];if(pv&&pv.anam&&Object.values(pv.anam).some(x=>x&&String(x).trim())){base.anam=Object.assign({},pv.anam);base.anamFrom=pv.date;}}
    VDRAFT=(!s.vid||v)?vDraftRead(c.id,s.vid||'',0,base)||base:base;}
  if(VDRAFT._restored){delete VDRAFT._restored;setTimeout(()=>toast('Черновик визита восстановлен'),0);}
  const d=VDRAFT, st=d.step||1;if(st===3)vAutoNext(d);
  setTop(c.name+' · визит',true);
  const steps=['Состояние кожи','Процедура','Домашний уход'];
  const ind=`<div class="wiz">${steps.map((t,i)=>`<button data-vstep="${i+1}" class="${st===i+1?'on':st>i+1?'done':''}"><i>${st>i+1?'✓':i+1}</i><span>${t}</span></button>`).join('')}</div>`;
  let body='';
  if(st===1){const syms=D.symptoms||[];body=`<label class="field"><span>Дата визита</span><input id="v-date" type="date" value="${d.date}"></label>
   <p class="snote" style="padding:4px 20px 6px">Отметьте всё, что видите на коже, — на третьем шаге появятся рекомендации домашнего ухода.</p>
   ${vDropHTML('vsymw','Состояние кожи',d.sym.map(id=>symById[id]&&symById[id].n),vOptList('sym',syms.map(x=>[x.id,x.n]),d.sym,'Состояние кожи'),'Ничего не выбрано')}
   ${cardSections(d)}`;}
  else if(st===2) body=`<p class="snote" style="padding:0 20px 8px">Отметьте всё, что выполнялось на приёме: набор и препараты KLAPP, авторский протокол, другие процедуры.</p>
   <div class="vsec"><p class="vh">Процедура KLAPP: набор и препараты</p><input class="vsel" id="prq" type="search" autocomplete="off" placeholder="Набор, препарат или артикул" aria-label="Поиск процедурного набора или кабинетного препарата"><div id="prres" style="margin:4px -14px 0"></div><div class="gchips" id="procs">${procHTML()}</div><details class="vkits"><summary>Все процедурные наборы · ${KITS.length}</summary>${KITS.map(k=>`<button class="prow" data-procadd="${esc(k._id)}"><span class="art">${esc(k.art)}</span><span class="tx"><span class="nm">Набор «${esc(k.sub)}»</span><span class="sb">${esc(k._l.name)}</span></span></button>`).join('')}</details></div>
   <div class="vsec"><p class="vh">Авторский протокол</p><select class="vsel" id="v-proto"><option value="">— без протокола —</option>${PROTOS.map(p=>`<option value="${p.id}" ${d.proto===p.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select>
    <button class="btn ghost sm" data-vproto style="margin-top:8px">${I.plus} Составить протокол сейчас</button></div>
   <div class="vsec">${vDropHTML('','Другие процедуры и манипуляции',d.other,vOptList('oproc',OTHER_PROC.map(x=>[x,x]),d.other,'Другие процедуры и манипуляции'),'Ничего не выбрано')}
    <textarea class="vsel" id="v-other" style="margin-top:8px;min-height:60px" placeholder="Что ещё выполнено — увидит клиент">${esc(d.otherNote)}</textarea></div>
   <div class="vsec vdone"><p class="vh">Выполнено — так увидит клиент</p><div id="vdone">${vDoneHTML(d)}</div></div>
   <label class="field vnote" style="margin-top:4px"><span>Заметки для себя · клиент их не увидит</span><textarea id="v-note" rows="8" placeholder="Реакция кожи, пожелания клиента, что учесть в следующий раз">${esc(d.note)}</textarea></label>`;
  else body=`<div class="grp">Рекомендации по состоянию кожи</div><div id="recs">${recsHTML(c)}</div>
   <div class="grp">Найти препарат</div><div class="gsearch"><input id="pq" type="search" autocomplete="off" placeholder="Название или артикул" value="${esc(d.pq)}" aria-label="Поиск препарата"></div><div id="pres">${pickHTML(c,d.pq)}</div>
   <div class="cbtns" style="padding-top:10px"><button class="btn ghost sm" data-ccnew="${c.id}">${I.plus} Средство не из каталога</button></div><p class="snote" style="padding:0 20px">Можно указать своё название, бренд, подпись к рекомендации и способ применения.</p>`;
  const nav=st<3?`<div class="wnav">${st>1?`<button class="btn ghost" data-vstep="${st-1}">Назад</button>`:''}<button class="btn red" data-vstep="${st+1}">Далее</button></div>`
    :`<div class="wnav"><button class="btn ghost" data-vstep="2">Назад</button><button class="btn red" data-vsave="${c.id}">Сохранить</button></div><div class="cbtns" style="padding-top:8px"><button class="btn ghost sm" data-vsave="${c.id}" data-vsend="1">Сохранить и отправить итоги клиенту</button></div>`;
  const hcB=st===3?vHcBlock(d,c)+vNextBlock(d)+vRecBlock(d)+memoBlock(d):'';
  return `<section class="intro" style="padding-bottom:4px"><h1>${s.vid?'Визит':'Новый визит'}</h1><p>Незавершённые данные сохраняются на этом устройстве и восстановятся после перезапуска.</p></section>${ind}${body}${hcB}${nav}
   <div class="cbtns" style="padding-top:18px"><button class="btn ghost sm" data-vdraftdel>${s.vid?'Отменить изменения':'Удалить черновик'}</button>${s.vid?`<button class="btn ghost sm danger" data-vdel="${c.id}|${s.vid}">Удалить визит</button>`:''}</div>`;
};
const OTHER_PROC=['Ботулинотерапия','Биоревитализация','Мезотерапия','Контурная пластика','Плазмотерапия','Срединный пилинг','Микронидлинг','Электропорация','Аппаратная косметология','Массаж лица'];
const STL=[['fit','Фототип (Фицпатрик)',['I','II','III','IV','V','VI']],['type','Тип кожи',['Нормальная','Сухая','Комбинированная','Жирная']],['hyd','Увлажнённость',['Норма','Снижена','Выраженное обезвоживание']],['seb','Себум',['Снижен','Норма','Повышен']],['tur','Тургор и эластичность',['Сохранены','Снижены умеренно','Снижены выраженно']],['por','Поры',['Не расширены','Расширены в Т-зоне','Расширены']],['rel','Рельеф',['Ровный','Неровный','Шелушение']],['col','Цвет и тон',['Ровный','Тусклый','Пигментация','Эритема']],['ves','Сосуды',['Не видны','Единичные телеангиэктазии','Сосудистая сетка']],['les','Высыпания',['Нет','Комедоны','Единичные воспаления','Множественные воспаления']],['wr','Морщины',['Нет','Мимические','Статические']],['ed','Отёчность',['Нет','Утром','Постоянная']]];
const ANAM=[['comp','Жалобы и запрос клиента'],['allerg','Аллергия и непереносимость'],['care','Текущий домашний уход'],['proc','Процедуры за последние 6 месяцев (инъекции, пилинги, аппаратные)'],['med','Заболевания, приём лекарств, противопоказания'],['life','Образ жизни: сон, стресс, питание, курение, SPF']];
const DIAG=[['hydv','Увлажнённость, %'],['sebv','Себум, мкг/см²'],['phv','pH кожи'],['elv','Эластичность']];
function cardSections(d){
  const filled=o=>Object.values(o||{}).filter(v=>v&&String(v).trim()).length;
  return hint('visit','Обязательно — только состояние кожи','Откройте список выше, отметьте нужные пункты и переходите к процедуре. Анамнез и status localis — по желанию: раскройте нужный блок.')+`<div class="grp">Подробнее — по желанию</div><details class="vcard" ${filled(d.anam)&&!d.anamFrom?'open':''}><summary>Анамнез${d.anamFrom?' · как в визите '+fD(d.anamFrom)+', проверьте':filled(d.anam)?' · '+filled(d.anam):''}${I.plus}</summary>
   ${ANAM.map(([k,l])=>`<label class="vf"><span>${l}</span><textarea data-vc="anam|${k}" rows="2">${esc(d.anam[k]||'')}</textarea></label>`).join('')}
   <label class="vchk"><input type="checkbox" data-vc="anam|preg" ${d.anam.preg?'checked':''}> Беременность или грудное вскармливание</label></details>
  <details class="vcard" ${filled(d.stl)?'open':''}><summary>Status localis${filled(d.stl)?' · '+filled(d.stl):''}${I.plus}</summary>
   ${STL.map(([k,l,opts])=>`<div class="vstl" role="group" aria-label="${l}"><span>${l}</span><div>${opts.map(o=>`<button type="button" data-stl="${k}|${esc(o)}" aria-pressed="${d.stl[k]===o}">${o}</button>`).join('')}</div></div>`).join('')}
   <label class="vf"><span>Описание</span><textarea data-vc="stl|txt" rows="3" placeholder="Локализация и характер изменений">${esc(d.stl.txt||'')}</textarea></label></details>`;
}
function inPlan(c,item){return (c.plans||[]).some(p=>p.item===item&&p.status==='active');}
function recsHTML(c){
  const d=VDRAFT; if(!d.sym.length) return '<p class="empty">Выберите хотя бы одно состояние кожи.</p>';
  const sc={}; d.sym.forEach(sid=>{const sy=symById[sid]; if(!sy) return; sy.r.forEach((a,i)=>{const p=homeByArt[a]; if(!p) return; const o=sc[p._id]=sc[p._id]||{p,s:0,why:[]}; o.s+=10-i; o.why.push(sy.n);});});
  const list=Object.values(sc).sort((a,b)=>b.why.length-a.why.length||b.s-a.s).slice(0,12);
  return list.map(o=>recRow(c,o.p,o.why.join(', '))).join('');
}
function recRow(c,p,why){const on=inPlan(c,p._id);
  return `<div class="rec"><span class="art">${esc(p.art)}</span><span class="tx"><button class="nm" style="text-align:left" data-item="${esc(p._id)}">${p._f==='my'?esc(p.name):nice(p.name)}</button><div class="sb" style="font-size:13px;color:var(--muted)">${[p._l.name,p.vol,p._f==='my'?_t('мой препарат'):p.when].filter(Boolean).map(esc).join(' · ')}</div>${why?`<div class="why">${esc(why)}</div>`:''}</span><button class="add" data-assign="${c.id}|${esc(p._id)}" aria-pressed="${on}" aria-label="${on?'Уже в назначениях':'Назначить'}">${on?I.check:I.plus}</button></div>`;}
function pickHTML(c,q){q=norm(q||'').trim(); if(q.length<2) return '';
  const r=myFind(q,'home').concat(findItems(q,p=>p._f==='home')).slice(0,30);
  return r.length?r.map(p=>recRow(c,p,'')).join(''):'<p class="empty">Ничего не найдено.</p>';}
function ccSheet(cid){const c=cById(cid);if(!c)return;
  sheet(`<b>Средство не из каталога</b><p class="snote" style="margin:-4px 0 8px">Добавьте другое средство сразу в назначения ${esc(nameCase(c.name,'gen'))}. В общий каталог, тесты и заказ оно не попадёт.</p>
   <label class="field"><span>Название *</span><input id="cc-name" maxlength="160" autocomplete="off" placeholder="Например: восстанавливающий крем"></label>
   <label class="field"><span>Бренд</span><input id="cc-brand" maxlength="120" autocomplete="off" placeholder="Необязательно"></label>
   <label class="field"><span>Подпись к рекомендации · клиент увидит</span><input id="cc-label" maxlength="160" placeholder="Например: для восстановления после процедуры"></label>
   <label class="field"><span>Как применять</span><textarea id="cc-how" rows="4" placeholder="Количество, техника и зона нанесения"></textarea></label>
   <label class="field"><span>Частота</span><select id="cc-fpd">${FREQS.map(([f,n])=>`<option value="${f}" ${f===1?'selected':''}>${n}</option>`).join('')}</select></label>
   <button class="btn red" data-ccsave="${esc(cid)}">Добавить в назначения</button><button class="cx2" data-sheetx>Отмена</button>`);
  setTimeout(()=>{const el=$('#cc-name');if(el)el.focus();},0);}
function procHTML(){const k=VDRAFT.kit&&itemById[VDRAFT.kit];return (k?`<button data-kitdel>${esc(k.art)} · набор «${esc(k.sub)}» ✕</button>`:'')+VDRAFT.proc.map(id=>{const p=itemById[id];return p?`<button data-procdel="${esc(id)}">${esc(p.art)} · ${esc(p._f==='kit'?'набор «'+p.sub+'»':p.name)} ✕</button>`:'';}).join('');}
VIEWS.cplan=function(s){
  const c=cById(s.cid); if(!c) return VIEWS.cab({});
  let pl=s.pid?(c.plans||[]).find(x=>x.id===s.pid):null;
  setTop(pl?'Назначение':'Новое назначение',true);
  if(!pl&&!s.item) return `<section class="intro" style="padding-bottom:6px"><h1>Выберите препарат</h1><p>Поиск по названию, линии или артикулу.</p></section>
   <div class="gsearch"><input id="pq2" type="search" autocomplete="off" placeholder="Название или артикул" aria-label="Поиск препарата"></div><div id="pres2"></div>
   <div class="grp">${_t('Мои препараты')}${myFind('','home').length?' · '+myFind('','home').length:''}</div>
   <div id="pres2my">${myFind('','home').map(p=>myPickRow(c.id,p)).join('')}</div>
   <div class="cbtns" style="padding-top:10px"><button class="btn ghost sm" data-mynew="${c.id}">${I.plus} ${_t('Препарат другого бренда')}</button></div>`;
  const draft=pl||defaultPlan(s.item);
  const p=itemById[draft.item]; const cm=p.cm||{};
  const k=planCalc(draft);
  return `<section class="phead"><p class="lbl">${[p._l.name,CATN[cm.cat]||''].filter(Boolean).map(esc).join(' · ')}</p><h1>${p._f==='my'?esc(p.name):nice(p.name)}</h1><div class="chips">${p.art?`<span class="k">арт. ${esc(p.art)}</span>`:''}${p.vol?`<span>${esc(p.vol)}</span>`:''}${p.when?`<span>${esc(p.when)}</span>`:''}${p._f==='my'?`<button class="k" data-item="${esc(p._id)}" style="cursor:pointer">${_t('Изменить препарат')}</button>`:''}</div></section>
  <label class="field"><span>Начало использования</span><input id="p-start" type="date" value="${draft.start}"></label>
  <details class="pdet"><summary><span>Расход и частота</span><small>${esc(String(draft.dose).replace('.',','))} ${esc(cm.cat==='amp'?'амп.':cm.unit==='шт.'?'шт.':cm.unit==='г'?'г':'мл')} за раз · ${esc(freqName(draft.fpd).toLowerCase())} · ${draft.packs||1} уп. — по нормам KLAPP, можно не менять</small></summary>
  ${cm.cat==='serum'?`<label class="field"><span>Зона нанесения</span><select id="p-area"><option value="fn" ${draft.area!=='fnd'?'selected':''}>Лицо и шея — 0,5 мл</option><option value="fnd" ${draft.area==='fnd'?'selected':''}>Лицо, шея и декольте — 1 мл</option></select></label>`:''}
  <div class="field"><div class="row2"><label><span style="display:block;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin-bottom:5px">Расход за раз, ${esc(cm.cat==='amp'?'амп.':cm.unit==='шт.'?'шт.':cm.unit==='г'?'г':'мл')}</span><input id="p-dose" inputmode="decimal" value="${String(draft.dose).replace('.',',')}"></label>
   <label><span style="display:block;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin-bottom:5px">Упаковок</span><input id="p-packs" inputmode="numeric" value="${draft.packs||1}"></label></div></div>
  <label class="field"><span>Частота</span><select id="p-fpd">${FREQS.map(([f,n])=>`<option value="${f}" ${Math.abs(f-draft.fpd)<0.01?'selected':''}>${n}</option>`).join('')}${FREQS.some(q=>Math.abs(q[0]-draft.fpd)<0.01)?'':`<option value="${draft.fpd}" selected>${esc(freqName(draft.fpd))}</option>`}</select></label>
  </details>
  <div class="calc" id="pcalc">${calcHTML(k,p)}</div>
  <label class="field"><span>Подпись к рекомендации · клиент увидит</span><input id="p-label" maxlength="160" value="${esc(draft.label||'')}" placeholder="Например: для восстановления после процедуры"></label>
  <label class="field"><span>Как применять · свой текст, по желанию</span><textarea id="p-how" rows="3" placeholder="Если пусто — подставится инструкция из карточки средства">${esc(draft.how||'')}</textarea></label>
  <div class="cbtns" style="padding-top:14px"><button class="btn red" data-psave="${c.id}|${pl?pl.id:''}|${esc(draft.item)}">Сохранить</button>${pl?`<button class="btn ghost" data-pdone="${c.id}|${pl.id}">Завершить</button><button class="btn ghost" data-pdel="${c.id}|${pl.id}" style="border-color:var(--red);color:var(--red)">Удалить</button>`:''}</div>
  <p class="snote" style="padding:12px 20px 0">Нормы расхода: крем — 0,5 мл (лицо и шея), крем для век — 0,2 мл, сыворотка — 0,5 мл (лицо и шея) или 1 мл (с декольте), маска — 4 мл (ночная несмываемая — 1 мл), кислотный пилинг — 1 мл, энзимный — 4 мл, ампулы — 1 шт. за раз. Для очищения, тоника, SPF и средств для тела заданы ориентировочные значения — уточните при необходимости.</p>`;
};
function myPickRow(cid,p){return `<button class="prow" data-pick="${cid}|${esc(p._id)}">${anyThumb(p)}<span class="art">${esc(p.art)}</span><span class="tx"><span class="nm">${esc(p.name)}</span><span class="sb">${[p._l.name,p.vol].filter(Boolean).map(esc).join(' · ')}</span></span></button>`;}
function calcHTML(k,p){ if(!k) return p&&p._f==='my'?_t('Объём препарата не указан, поэтому расход не считается. Укажите объём в «Моих препаратах» — приложение посчитает, когда средство закончится, и напомнит.'):'Не удалось рассчитать расход: у препарата не указан объём.';
  return `<b>≈ ${k.days} ${plural(k.days,'день','дня','дней')}</b>закончится примерно ${fD(k.end)} · напоминание ${fD(k.remind)}`;}
function readPlanForm(base){
  const n=x=>parseFloat(String(x).replace(',','.'));
  const pl=Object.assign({},base);
  const st=$('#p-start'); if(st&&st.value) pl.start=st.value;
  const ar=$('#p-area'); if(ar){ if(ar.value!==pl.area){ pl.area=ar.value; pl.dose=ar.value==='fnd'?1:0.5; const di=$('#p-dose'); if(di) di.value=String(pl.dose).replace('.',','); } }
  const dv=n(($('#p-dose')||{}).value); if(dv>0) pl.dose=dv;
  const pk=parseInt(($('#p-packs')||{}).value,10); pl.packs=pk>0?pk:1;
  const fv=n(($('#p-fpd')||{}).value); if(fv>0){ if(Math.abs(fv-pl.fpd)>.001) pl.fpdEdited=1; pl.fpd=fv; }
  pl.label=String(($('#p-label')||{}).value||'').trim().slice(0,160);
  pl.how=String(($('#p-how')||{}).value||'').trim();
  return pl;
}
function shareText(c){
  const act=(c.plans||[]).filter(x=>x.status==='active').map(x=>({pl:x,p:itemById[x.item]})).filter(x=>x.p);
  const lines=act.map(x=>{const meta=[brandOf(x.p),x.p.art?'арт. '+x.p.art:''].filter(Boolean).join(', '),how=String(x.pl.how||(x.p._f==='my'?x.p.how:'')||'').trim();return `• ${x.p.name}${meta?' ('+meta+')':''} — ${freqName(x.pl.fpd).toLowerCase()}${x.p.when&&!/курс/i.test(x.p.when)?' ('+x.p.when.toLowerCase()+')':''}${x.pl.label?'\n  '+x.pl.label:''}${how?'\n  '+how:''}`;});
  const neutral=act.some(x=>x.p._f==='my');
  return `${firstName(c.name)}, ${neutral?_t('ваш домашний уход:'):'ваш домашний уход KLAPP:'}\n\n${lines.join('\n')}\n\nЕсли появится дискомфорт или вопросы — напишите мне.${proSign()?'\n'+proSign():''}`;
}
async function doShare(text){
  const cap=await window.__cap;
  if(cap&&cap.SH){try{await cap.SH.share({title:'Назначение',text});return;}catch(e){}}
  if(navigator.share){try{await navigator.share({text});return;}catch(e){}}
  try{await navigator.clipboard.writeText(text);toast('Назначение скопировано');}catch(e){const t=document.createElement('textarea');t.value=text;document.body.appendChild(t);t.select();try{document.execCommand('copy');toast('Назначение скопировано');}catch(_){}t.remove();}
}
async function doExport(){BK.last=Date.now();BK.snooze=0;LSset('klapp-backup',BK);syncNotifs();setTimeout(()=>render(false),800);
  const data=JSON.stringify({app:'klapp-guide',v:2,saved:new Date().toISOString(),clients:CAB.clients,protocols:PROTOS,my:MY,favorites:favs,tests:QZS,order:ORD,daily:DQ,cards:FC,seen:[...SEEN],advent:ADV,pro:PRO,prophoto:PROPH||'',mgr:MGR,mb:MB,compare:CMP,schemes:SCHX,mysch:MYS,path:PTH,trainer:{done:TRN.done},school:(typeof sklExport==='function'?sklExport():null),team:(typeof TEAM!=='undefined'?TEAM:null),memos:(typeof MEMO!=='undefined'?MEMO:[]),recent:LS('klapp-recent',[]),cph:CPH,
    prefs:{theme:TH,ui:UIX,hue:LS('klapp-ui-hue',345),fs:FS,card:cardStyle(),hints:HINTS,onb:LS('klapp-onb',null)}},null,1);
  const name='klapp-guide-backup-'+todayS()+'.json';
  const cap=await window.__cap;
  if(cap&&cap.FS&&cap.SH){try{const r=await cap.FS.writeFile({path:name,data,directory:'CACHE',encoding:'utf8'});await cap.SH.share({title:'Резервная копия KLAPP Pro',files:[r.uri]});return;}catch(e){console.warn(e);}}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove();toast('Файл копии сохранён');}catch(e){toast('Не удалось сохранить файл');}
}
function doImport(file){
  const r=new FileReader();
  r.onload=()=>{try{const o=JSON.parse(r.result); if(!o||!Array.isArray(o.clients)) throw 0; const mbn=o.mb&&Array.isArray(o.mb.cos)?o.mb.cos.length:0; safeCab(o); if(Array.isArray(o.protocols))o.protocols=o.protocols.map(p=>safeRec(p,'p')).filter(Boolean); if(Array.isArray(o.my))o.my=o.my.map(p=>safeRec(p,'my:')).filter(Boolean);
      const np=Array.isArray(o.protocols)?o.protocols.length:0;
      if(!confirm('Загрузить из файла: '+o.clients.length+' '+plural(o.clients.length,'карту клиента','карты клиентов','карт клиентов')+(np?', '+np+' '+plural(np,'протокол','протокола','протоколов'):'')+(mbn?', '+mbn+' '+plural(mbn,'косметолога','косметологов','косметологов')+' в базе':'')+'? Совпадающие записи обновятся, остальные сохранятся.')) return;
      if(mbn){o.mb.cos.forEach(nc=>{if(!nc||!SAFE_ID.test(String(nc.id||''))||typeof nc.n!=='string')return;const i=MB.cos.findIndex(x=>x.id===nc.id);if(i>=0)MB.cos[i]=nc;else MB.cos.push(nc);});if(Array.isArray(o.mb.waits))o.mb.waits.forEach(w=>{if(w&&SAFE_ID.test(String(w.id||''))&&!MB.waits.some(x=>x.id===w.id))MB.waits.push(w);});mbSave();}
      if(Array.isArray(o.my)){o.my.forEach(m=>{if(!m||!isMy(m.id)||!m.name)return;const i=MY.findIndex(x=>x.id===m.id);if(i>=0)MY[i]=m;else MY.push(m);});mySave();}
      o.clients.forEach(nc=>{const i=CAB.clients.findIndex(x=>x.id===nc.id); if(i>=0) CAB.clients[i]=nc; else CAB.clients.push(nc);});
      if(o.cph&&typeof o.cph==='object'){Object.keys(o.cph).forEach(k=>{if(SAFE_ID.test(k)&&Array.isArray(o.cph[k]))CPH[k]=o.cph[k].filter(p=>p&&SAFE_ID.test(String(p.id||''))&&/^\d{4}-\d{2}-\d{2}$/.test(p.d||'')&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(p.u||'')).slice(0,40);});cphSave();}
      if(np){o.protocols.forEach(p=>{if(!p||!p.id||!Array.isArray(p.steps))return;p.steps.forEach(x=>{if(x.type==='custom')x.step=0;});const i=PROTOS.findIndex(x=>x.id===p.id);if(i>=0)PROTOS[i]=p;else PROTOS.push(p);});prSave();}
      if(Array.isArray(o.favorites)){o.favorites.forEach(id=>{if(itemById[id]&&!favs.includes(id))favs.push(id);});saveFavs();}
      if(o.tests&&Array.isArray(o.tests.att)){const ids=new Set(QZS.att.map(x=>x.id));o.tests.att.forEach(a=>{if(a&&a.id&&!ids.has(a.id))QZS.att.push(a);});QZS.att.sort((a,b)=>a.date<b.date?-1:1);if(!QZS.name&&o.tests.name)QZS.name=o.tests.name;qzSave();}
      if(o.daily&&o.daily.days){Object.assign(DQ.days,o.daily.days);LSset('klapp-daily',DQ);} if(o.cards&&o.cards.box){FC=o.cards;LSset('klapp-fc',FC);} if(o.mgr&&typeof o.mgr==='object'&&typeof o.mgr.c==='string'&&o.mgr.c.trim()&&!(MGR.c||'').trim()){MGR={n:String(o.mgr.n||''),ch:['wa','tg','max'].includes(o.mgr.ch)?o.mgr.ch:'wa',c:o.mgr.c};LSset('klapp-mgr',MGR);} if(o.pro&&typeof o.pro==='object'){['salon','phone','link'].forEach(k=>{if(typeof o.pro[k]==='string'&&o.pro[k].trim())PRO[k]=o.pro[k];});LSset('klapp-pro',PRO);} if(typeof o.prophoto==='string'&&/^data:image\/(jpeg|png|webp);base64,/.test(o.prophoto)&&o.prophoto.length<400000){PROPH=o.prophoto;PROPH_IMG=null;try{localStorage.setItem('klapp-pro-photo',JSON.stringify(PROPH));}catch(e){}} if(Array.isArray(o.seen)){o.seen.forEach(x=>SEEN.add(x));LSset('klapp-seen',[...SEEN]);} if(o.advent&&o.advent.done){Object.assign(ADV.done,o.advent.done);LSset('klapp-advent-'+advYear(),ADV);}
      if(o.order&&Array.isArray(o.order.items)&&!ORD.items.length){ORD=o.order;ORD.items=ORD.items.filter(x=>itemById[x.id]);ordSave();}
      /* 4.11: игра, секретные награды, просмотренное в тестах, настройки вида */
      if(o.tests&&typeof o.tests==='object'){const t=o.tests;
        if(t.gm&&typeof t.gm==='object'){QZS.gm=QZS.gm||{};QZS.gm.best=Math.max(+QZS.gm.best||0,+t.gm.best||0);QZS.gm.plays=Math.max(+QZS.gm.plays||0,+t.gm.plays||0);QZS.gm.seen=Math.max(+QZS.gm.seen||0,+t.gm.seen||0);}
        if(t.hid&&typeof t.hid==='object'){QZS.hid=QZS.hid||{};Object.keys(t.hid).forEach(k=>{if(!QZS.hid[k]&&HID.some(h=>h.k===k))QZS.hid[k]=String(t.hid[k]);});}
        if(t.secret&&typeof t.secret==='object'){QZS.secret=QZS.secret||{};Object.keys(t.secret).forEach(k=>{if(!QZS.secret[k])QZS.secret[k]=t.secret[k];});}
        if(t.bestc&&typeof t.bestc==='object'&&!QZS.bestc)QZS.bestc=t.bestc; if(t.seen&&typeof t.seen==='object'&&!Array.isArray(t.seen)){QZS.seen=Object.assign({},t.seen,QZS.seen||{});}
        qzSave();}
      /* 4.15: отметки «Моего пути» и уроков Тренерской — объединяем, свои отметки не трогаем */
      const mergeDone=(dst,src)=>{if(src&&typeof src==='object')Object.keys(src).forEach(k=>{if(typeof src[k]==='string'&&k.length<200&&!dst[k])dst[k]=src[k].slice(0,20);});};
      if(o.path&&typeof o.path==='object'){mergeDone(PTH.done,o.path.done);pthSave();}
      if(o.trainer&&typeof o.trainer==='object'){mergeDone(TRN.done,o.trainer.done);trnSave();}
      if(o.school&&typeof sklImport==='function')sklImport(o.school);   /* «Код доверия»: прогресс, маршрут и аттестация — аддитивно */
      if(o.team&&typeof o.team==='object'&&typeof TEAM!=='undefined'){Object.assign(TEAM.les,o.team.les||{});for(const k in (o.team.q||{}))TEAM.q[k]=Math.max(TEAM.q[k]||0,+o.team.q[k]||0);if(!TEAM.start&&o.team.start)TEAM.start=o.team.start;teamSave();}   /* 4.57: обучение команды — в копии */
      if(Array.isArray(o.memos)&&typeof MEMO!=='undefined'){o.memos.forEach(m=>{if(m&&typeof m.t==='string'&&typeof m.x==='string'&&!MEMO.some(z=>z.id===m.id))MEMO.push({id:String(m.id||uid()).slice(0,40),t:m.t.slice(0,80),x:m.x.slice(0,3000)});});memoSave();}   /* 4.59: свои памятки */
      if(Array.isArray(o.mysch)){const have=new Set(MYS.map(x=>x.title));mysClean(o.mysch).forEach(x=>{if(!have.has(x.title)&&!(D.schemes||[]).some(b=>b.title===x.title)){MYS.push(x);have.add(x.title);}});mysSave();}
      if(o.schemes&&typeof o.schemes==='object'){Object.keys(o.schemes).forEach(k=>{if(!SCHX[k]&&o.schemes[k]&&typeof o.schemes[k]==='object')SCHX[k]=o.schemes[k];});schSave();}
      if(Array.isArray(o.compare)&&!CMP.length){o.compare.filter(id=>itemById[id]).slice(0,3).forEach(id=>CMP.push(id));try{cmpSave();}catch(e){}}
      if(o.prefs&&typeof o.prefs==='object'){const p=o.prefs;if(CARD_ST[p.card])LSset('klapp-card',p.card);if(p.hints&&typeof p.hints==='object'){Object.assign(HINTS,p.hints);LSset('klapp-hints',HINTS);}
        if(p.onb!=null&&LS('klapp-onb',null)==null)LSset('klapp-onb',p.onb);
        if(typeof p.hue==='number')LSset('klapp-ui-hue',p.hue); if(typeof p.fs==='number'&&p.fs>=.8&&p.fs<=1.5)setFont(p.fs);
        if(typeof p.theme==='string'&&typeof p.ui==='string')setLook(p.theme,UIS.some(u=>u[0]===p.ui)?p.ui:'classic');}
      cabSave(); render(true); toast('Копия загружена');
    }catch(e){alert('Это не файл резервной копии KLAPP Pro.');}};
  r.readAsText(file);
}
function cabClick(d,b){
  if('vdropclose' in d){const w=b.closest('details.vdrop');if(w){w.open=false;const s=w.querySelector('summary');if(s)s.focus();}return true;}
  if('cnew' in d){go({tab:'cab',view:'cedit'});return true;}
  if('csearch' in d){go({tab:'cab',view:'csearch'});return true;}
  if(d.cl){go({tab:'cab',view:'cclient',id:d.cl});return true;}
  if(d.cedit){go({tab:'cab',view:'cedit',id:d.cedit});return true;}
  if('csave' in d){
    const name=$('#f-name').value.trim(); if(!name){toast('Укажите имя клиента');$('#f-name').focus();return true;}
    let c=d.csave?cById(d.csave):null; const isNew=!c;
    if(!c){c={id:uid(),created:todayS(),visits:[],plans:[]};CAB.clients.push(c);}
    const consent=$('#f-consent').checked;
    Object.assign(c,{bd:(()=>{const m=String(($('#f-bd')||{}).value||'').match(/^\s*(\d{1,2})\D+(\d{1,2})/);if(!m)return '';const dd=+m[1],mm=+m[2];return dd>=1&&dd<=31&&mm>=1&&mm<=12?String(mm).padStart(2,'0')+'-'+String(dd).padStart(2,'0'):'';})(),name,phone:$('#f-phone').value.trim(),year:$('#f-year').value.trim(),skin:$('#f-skin').value,note:$('#f-note').value.trim()});
    if(consent&&!c.consent) c.consentDate=todayS(); c.consent=consent;
    cabSave();
    if(isNew){history.replaceState(Object.assign({},state),'');go({tab:'cab',view:'cclient',id:c.id},true);} else history.back();
    return true;}
  if(d.cdel){const c=cById(d.cdel); if(c){const i=CAB.clients.indexOf(c);CAB.clients.splice(i,1);if(VDRAFT&&VDRAFT.cid===c.id){VDRAFT=null;vDraftClear();}cabSave();go({tab:'cab',view:'cab'},true);undoToast('Карта '+nameCase(c.name,'gen')+' удалена',()=>{CAB.clients.splice(i,0,c);cabSave();render(false);});} return true;}
  if('vdraftdel' in d&&VDRAFT){sheet(`<b>${VDRAFT.vid?'Отменить изменения':'Удалить черновик'}?</b><p class="snote" style="margin:-4px 0 10px">${VDRAFT.vid?'Сохранённый визит останется без изменений.':'Незавершённые данные будут удалены с этого устройства.'}</p><button class="btn red" data-vdraftdelok>${VDRAFT.vid?'Отменить изменения':'Удалить черновик'}</button><button class="cx2" data-sheetx>Оставить</button>`);return true;}
  if('vdraftdelok' in d&&VDRAFT){VDRAFT=null;vDraftClear();closeSheet();toast('Черновик удалён');history.back();return true;}
  if(d.vnew){VDRAFT=null;closeSheet();go({tab:'cab',view:'cvisit',cid:d.vnew},state.view==='vpick');return true;}
  if(d.vopen){const [cid,vid]=d.vopen.split('|');VDRAFT=null;go({tab:'cab',view:'cvisit',cid,vid});return true;}
  if(d.psym){const i=PSYM.indexOf(d.psym);if(i>=0)PSYM.splice(i,1);else PSYM.push(d.psym);b.setAttribute('aria-pressed',i<0);buzz(6);$('#psres').innerHTML=psymRes();return true;}
  if(d.oproc&&VDRAFT){const i=VDRAFT.other.indexOf(d.oproc);if(i>=0)VDRAFT.other.splice(i,1);else VDRAFT.other.push(d.oproc);b.setAttribute('aria-pressed',i<0);vDropSync(b,VDRAFT.other,'Ничего не выбрано');buzz(6);vDoneRef();return true;}
  if(d.vhn&&VDRAFT){VDRAFT.hn=VDRAFT.hn===d.vhn?'':d.vhn;if(vHn(VDRAFT,cById(VDRAFT.cid))!=='y')VDRAFT.hc='';vBlockRef('vhcw',vHcBlock(VDRAFT,cById(VDRAFT.cid)));return true;}
  if(d.vhb&&VDRAFT){VDRAFT.hc=VDRAFT.hc===d.vhb?'':d.vhb;document.querySelectorAll('[data-vhb]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.vhb===VDRAFT.hc));return true;}
  if(d.vnk&&VDRAFT){VDRAFT.nx=VDRAFT.nx||{};VDRAFT.nx.k=VDRAFT.nx.k===d.vnk?'':d.vnk;VDRAFT.nx.auto=0;vBlockRef('vnxw',vNextBlock(VDRAFT));return true;}
  if(d.vnd&&VDRAFT){VDRAFT.nx=VDRAFT.nx||{};VDRAFT.nx.d=VDRAFT.nx.d===+d.vnd?0:+d.vnd;VDRAFT.nx.dt='';VDRAFT.nx.auto=0;vBlockRef('vnxw',vNextBlock(VDRAFT));return true;}
  if('vproto' in d&&VDRAFT){VDRAFT.waitProto=1;PD=null;go({tab:'cab',view:'proto'});return true;}
  if(d.vstep&&VDRAFT){VDRAFT.step=+d.vstep;render(true);return true;}
  if(d.stl&&VDRAFT){const i=d.stl.indexOf('|'),k=d.stl.slice(0,i),v=d.stl.slice(i+1),on=VDRAFT.stl[k]===v; VDRAFT.stl[k]=on?'':v; buzz(6);
    b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',!on&&x===b));
    const sm=b.closest('details').querySelector('summary'), n=Object.values(VDRAFT.stl).filter(v=>v&&String(v).trim()).length; sm.firstChild.nodeValue='Status localis'+(n?' · '+n:''); return true;}
  if(d.sym){const x=d.sym, i=VDRAFT.sym.indexOf(x); if(i>=0) VDRAFT.sym.splice(i,1); else VDRAFT.sym.push(x); b.setAttribute('aria-pressed',i<0);vDropSync(b,VDRAFT.sym.map(id=>symById[id]&&symById[id].n),'Ничего не выбрано'); buzz(6); const rc=$('#recs'); if(rc) rc.innerHTML=recsHTML(cById(VDRAFT.cid)); return true;}
  if(d.ccnew){ccSheet(d.ccnew);return true;}
  if(d.ccsave){const c=cById(d.ccsave);if(!c)return true;const name=String(($('#cc-name')||{}).value||'').trim();if(!name){toast('Укажите название средства');const el=$('#cc-name');if(el)el.focus();return true;}
    const brand=String(($('#cc-brand')||{}).value||'').trim(),label=String(($('#cc-label')||{}).value||'').trim().slice(0,160),how=String(($('#cc-how')||{}).value||'').trim(),fpd=parseFloat(($('#cc-fpd')||{}).value)||1;
    const rec={id:'my:'+uid(),name:name.slice(0,160),brand:brand.slice(0,120),art:'',qty:'',unit:'мл',use:'home',min:'',cat:'',when:'',dose:'',fpd,how,note:'',created:todayS(),updated:todayS()};MY.push(rec);mySave();
    const start=VDRAFT&&VDRAFT.cid===c.id?VDRAFT.date||todayS():todayS(),pl=Object.assign(defaultPlan(rec.id,start),{label,how,fpd});c.plans=c.plans||[];c.plans.push(pl);cabSave();closeSheet();buzz(20);render(false);toast('Средство добавлено в назначения');return true;}
  if(d.assign){const [cid,item]=d.assign.split('|'); const c=cById(cid); if(!c) return true;
    if(inPlan(c,item)){go({tab:'cab',view:'cplan',cid,pid:c.plans.find(p=>p.item===item&&p.status==='active').id});return true;}
    c.plans=c.plans||[]; c.plans.push(defaultPlan(item, VDRAFT&&VDRAFT.cid===cid?($('#v-date')||{}).value||todayS():todayS())); cabSave();
    b.setAttribute('aria-pressed','true'); b.innerHTML=I.check; toast('Добавлено в назначения'); return true;}
  if('kitdel' in d&&VDRAFT){VDRAFT.kit='';$('#procs').innerHTML=procHTML();vDoneRef();return true;}
  if(d.procadd){const it=itemById[d.procadd];if(it&&it._f==='kit'&&(!VDRAFT.kit||VDRAFT.kit===d.procadd)){VDRAFT.kit=d.procadd;}else if(!VDRAFT.proc.includes(d.procadd)&&VDRAFT.kit!==d.procadd) VDRAFT.proc.push(d.procadd);const kd=document.querySelector('details.vkits');if(kd)kd.open=false; $('#procs').innerHTML=procHTML(); vDoneRef(); $('#prres').innerHTML=''; const q=$('#prq'); if(q) q.value=''; return true;}
  if(d.procdel){VDRAFT.proc=VDRAFT.proc.filter(x=>x!==d.procdel); $('#procs').innerHTML=procHTML(); vDoneRef(); return true;}
  if(d.vsave){const c=cById(d.vsave); if(!c) return true; c.visits=c.visits||[];VDRAFT.q=VDRAFT.q||{};VDRAFT.memo=VDRAFT.memo||[];VDRAFT.nx=VDRAFT.nx||{};vAutoNext(VDRAFT);
    const prev=VDRAFT.vid?c.visits.find(x=>x.id===VDRAFT.vid):null;
    const v={id:VDRAFT.vid||uid(),date:VDRAFT.date||todayS(),sym:[...VDRAFT.sym],proc:[...VDRAFT.proc],note:(VDRAFT.note||'').trim(),proto:VDRAFT.proto||'',kit:VDRAFT.kit||'',other:[...VDRAFT.other],otherNote:(VDRAFT.otherNote||'').trim(),anam:VDRAFT.anam,stl:VDRAFT.stl,diag:VDRAFT.diag,hn:vHn(VDRAFT,c),hc:vHn(VDRAFT,c)==='y'?VDRAFT.hc||'':'',q:vQClean(VDRAFT),nx:VDRAFT.nx&&(VDRAFT.nx.k||VDRAFT.nx.d||VDRAFT.nx.dt)?Object.assign({},VDRAFT.nx):null,rec:(VDRAFT.rec||'').trim(),memo:(VDRAFT.memo||[]).filter(m=>m&&m.x)};
    const consult=typeof sklpCleanVisit==='function'?sklpCleanVisit(VDRAFT.consult):null;if(consult&&sklpHas(consult))v.consult=consult;else if(prev&&prev.consult)v.consult=prev.consult;
    if(prev&&visitResult(prev)){v.result=prev.result;v.resultAt=prev.resultAt||'';}
    try{if(v.hc||v.hn==='n')statEv('уход',v.hn==='n'?'не назначен':v.hc==='y'?'приобретён':v.hc==='l'?'приобретёт позже':'не приобретён');if(sklOk()){sklAct('visit');if(v.hc)sklAct('hc');}}catch(e){}
    const i=c.visits.findIndex(x=>x.id===v.id); if(i>=0) c.visits[i]=v; else c.visits.push(v);
    VDRAFT=null; vDraftClear(); cabSave(); buzz(20); toast('Визит сохранён'); history.back(); if(d.vsend){setTimeout(()=>askFormat(visitJob(c,v)),250);} return true;}
  if(d.vdel){const [cid,vid]=d.vdel.split('|'); const c=cById(cid); if(c){const i=c.visits.findIndex(x=>x.id===vid);const v=c.visits[i];c.visits.splice(i,1);if(VDRAFT&&VDRAFT.cid===cid&&VDRAFT.vid===vid)vDraftClear();VDRAFT=null;cabSave();history.back();undoToast('Визит удалён',()=>{c.visits.splice(i,0,v);cabSave();render(false);});} return true;}
  if(d.pnew){go({tab:'cab',view:'cplan',cid:d.pnew});return true;}
  if(d.pick){const [cid,item]=d.pick.split('|'); go({tab:'cab',view:'cplan',cid,item},true); return true;}
  if(d.pedit){const [cid,pid]=d.pedit.split('|'); go({tab:'cab',view:'cplan',cid,pid}); return true;}
  if(d.psave){const [cid,pid,item]=d.psave.split('|'); const c=cById(cid); if(!c) return true; c.plans=c.plans||[];
    const base=pid?c.plans.find(x=>x.id===pid):defaultPlan(item); const pl=readPlanForm(base);
    const i=c.plans.findIndex(x=>x.id===pl.id); if(i>=0) c.plans[i]=pl; else c.plans.push(pl);
    cabSave(); toast('Назначение сохранено'); history.back(); return true;}
  if(d.pdone){const [cid,pid]=d.pdone.split('|'); const c=cById(cid); const pl=c&&c.plans.find(x=>x.id===pid); if(pl){pl.status='done';cabSave();history.back();} return true;}
  if(d.prestore){const [cid,pid]=d.prestore.split('|'); const c=cById(cid); const pl=c&&c.plans.find(x=>x.id===pid); if(pl){pl.status='active';pl.start=todayS();cabSave();render(true);} return true;}
  if(d.pdel){const [cid,pid]=d.pdel.split('|'); const c=cById(cid); if(c){const i=c.plans.findIndex(x=>x.id===pid);const pl=c.plans[i];c.plans.splice(i,1);cabSave();history.back();undoToast('Назначение удалено',()=>{c.plans.splice(i,0,pl);cabSave();render(false);});} return true;}
  if(d.rebuy){const [cid,pid]=d.rebuy.split('|'); const c=cById(cid); const pl=c&&c.plans.find(x=>x.id===pid); if(pl){crmRebuy(c,pl);pl.start=todayS();pl.rebuy=(pl.rebuy||0)+1;cabSave();render(false);toast('Отсчёт начат заново с сегодняшнего дня');} return true;}
  if(d.cli2){const c=cById(d.cli2);if(c)cliSendSheet(c);return true;}
  if(d.share){const c=cById(d.share); if(c) askFormat(careJob(c)); return true;}
  if(d.vshare){const [cid,vid]=d.vshare.split('|');const c=cById(cid);const v=c&&(c.visits||[]).find(x=>x.id===vid);if(v)askFormat(visitJob(c,v));return true;}
  if('cexport' in d){doExport();return true;}
  return false;
}
function cabInput(e){
  const t=e.target;
  if(t.id==='cq'){state.cq=t.value;history.replaceState(state,'');const q=norm(t.value).trim();const due=cabDue(),dueBy={};due.forEach(x=>dueBy[x.c.id]=(dueBy[x.c.id]||0)+1);$('#clist').innerHTML=clientRows(CAB.clients.filter(c=>!q||mkMatch(q).match(norm(c.name+' '+(c.phone||'')+' '+(c.note||'')))).sort((a,b)=>a.name.localeCompare(b.name,'ru')),dueBy);return true;}
  if(t.id==='pq'){VDRAFT.pq=t.value;$('#pres').innerHTML=pickHTML(cById(VDRAFT.cid),t.value);return true;}
  if(t.id==='pq2'){const q=norm(t.value).trim();const cid=state.cid;const pm=$('#pres2my');if(pm)pm.innerHTML=myFind(q,'home').map(p=>myPickRow(cid,p)).join('')||(q?'':'');$('#pres2').innerHTML=q.length<2?'':findItems(q,p=>p._f==='home').slice(0,30).map(p=>`<button class="prow" data-pick="${cid}|${esc(p._id)}"><span class="art">${esc(p.art)}</span><span class="tx"><span class="nm">${nice(p.name)}</span><span class="sb">${esc(p._l.name)} · ${esc(p.vol)}</span></span></button>`).join('')||'<p class="empty">Ничего не найдено.</p>';return true;}
  if(t.id==='prq'){const q=norm(t.value).trim();$('#prres').innerHTML=q.length<2?'':myFind(q,'pro').slice(0,5).map(i=>`<button class="prow" data-procadd="${esc(i._id)}"><span class="art">${esc(i.art)}</span><span class="tx"><span class="nm">${esc(i.name)}</span><span class="sb">${esc(i._l.name)} · ${_t('мой препарат')}</span></span></button>`).join('')+findItems(q,i=>i._f!=='home').slice(0,30).map(i=>`<button class="prow" data-procadd="${esc(i._id)}"><span class="art">${esc(i.art)}</span><span class="tx"><span class="nm">${i._f==='kit'?'Набор «'+esc(i.sub)+'»':nice(i.name)}</span><span class="sb">${esc(i._l.name)} · ${i._f==='kit'?'процедурный набор':'кабинет'}</span></span></button>`).join('')||'<p class="empty">Ничего не найдено.</p>';if(!$('#prres').innerHTML.trim()&&q.length>=2)$('#prres').innerHTML='<p class="empty">Ничего не найдено.</p>';return true;}
  if(t.id==='v-note'&&VDRAFT){VDRAFT.note=t.value;return true;}
  if(t.id==='v-date'&&VDRAFT){VDRAFT.date=t.value;return true;}
  if(['p-start','p-dose','p-packs','p-fpd','p-area'].includes(t.id)){const btn=document.querySelector('[data-psave]');if(!btn)return true;const [cid,pid,item]=btn.dataset.psave.split('|');const c=cById(cid);const base=pid?c.plans.find(x=>x.id===pid):defaultPlan(item);$('#pcalc').innerHTML=calcHTML(planCalc(readPlanForm(base)),itemById[item]);return true;}
  return false;
}
window.addEventListener('pageshow',()=>{});

