/* ---------- 4.31: кабинет менеджера и партнёра (дистрибьютора) ----------
   База косметологов — только на этом телефоне (LS klapp-mb), входит в резервную копию и выгрузку в Excel.
   MB={cos:[{id,n,salon,city,phone,code,st:0..4,bd:'ММ-ДД',note,add:'ГГГГ-ММ-ДД',last,log:[{d,k,t}],orders:[{id,d,sum,items:[[арт,шт]],t}]}],
       waits:[{id,item,cid,d}], set:{days:21}}
   Менеджер и партнёр не видят кабинет косметолога; куратор видит оба (переключатель вверху Кабинета). Префикс mb. */
const MB_KEY=(()=>{try{const v=JSON.parse(localStorage.getItem('klapp-viewas')||'null');if(v&&(v.r==='p'||v.r==='r')){const k='klapp-mb@'+v.r;   /* 4.41: демо-база роли у куратора */
  if(v.r==='p'&&localStorage.getItem(k)==null&&localStorage.getItem('klapp-mb'))localStorage.setItem(k,localStorage.getItem('klapp-mb'));return k;}}catch(e){}return 'klapp-mb';})();
let MB=(()=>{let o=null;try{o=JSON.parse(localStorage.getItem(MB_KEY)||'null');}catch(e){}return o&&Array.isArray(o.cos)?o:{cos:[],waits:[],set:{days:21}};})();
MB.waits=Array.isArray(MB.waits)?MB.waits:[];MB.set=Object.assign({days:21},MB.set||{});
const mbSave=()=>{try{localStorage.setItem(MB_KEY,JSON.stringify(MB));}catch(e){toast('Не удалось сохранить — мало памяти');}try{syncNotifs();}catch(e){}};
const mbRole=()=>{let r='';try{r=accRole();}catch(e){}return 'mpkr'.includes(r||'x')?r:'';};
const mbOnly=()=>{const r=mbRole();return r==='m'||r==='p'||r==='r';};          /* кабинет косметолога скрыт */
const mbWho=()=>mbRole()==='p'?'партнёра':mbRole()==='r'?'регионального менеджера':'менеджера';
const mbCos=id=>MB.cos.find(c=>c.id===id);
/* 4.34: у регионального менеджера в базе — региональные партнёры (дистрибьюторы) с планом закупки на квартал, а не косметологи со ступенями */
const mbReg=()=>mbRole()==='r';
const mbW=k=>(mbReg()?{one:'дистрибьютор',One:'Дистрибьютор',many:'дистрибьюторы',Many:'Дистрибьюторы',gen:'дистрибьютора',dat:'дистрибьютору',pl3:['дистрибьютор','дистрибьютора','дистрибьюторов'],nw:'Новый дистрибьютор',add:'Дистрибьютор',goal:'выполнение плана'}
  :{one:'косметолог',One:'Косметолог',many:'косметологи',Many:'Косметологи',gen:'косметолога',dat:'косметологу',pl3:['косметолог','косметолога','косметологов'],nw:'Новый косметолог',add:'Косметолог',goal:'путь к ступеням программы'})[k];
const mbRub=n=>Math.round(+n||0).toLocaleString('ru-RU')+' ₽';
const mbQ=(d)=>{const x=d?pD(d):new Date();return x.getFullYear()+'-Q'+(Math.floor(x.getMonth()/3)+1);};
const mbQEnd=()=>{const x=new Date(),m=Math.floor(x.getMonth()/3)*3+3;return iso(new Date(x.getFullYear(),m,0));};
const mbOrders=c=>(c.orders||[]).slice().sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
const mbTurnQ=(c,q)=>(c.orders||[]).filter(o=>mbQ(o.d)===(q||mbQ())).reduce((s,o)=>s+(+o.sum||0),0);
const mbLastOrder=c=>{const L=mbOrders(c);return L[L.length-1]||null;};
const mbSince=c=>c.last?dDiff(c.last,todayS()):null;
/* калькулятор ступени: сколько осталось до вступления, удержания и следующей ступени (STEPS из «Моего пути») */
function mbCalc(c){const q=mbTurnQ(c),st=+c.st||0,out={q,st};
  if(mbReg()){const pl=+c.plan||0;out.plan=pl;if(pl){out.goal='плана квартала';out.need=Math.max(0,pl-q);out.of=pl;out.pct=Math.round(q/pl*100);}return out;}
  if(!st){const need=STEPS[0].buy||10000;out.goal='вступления в программу';out.need=Math.max(0,need-q);out.of=need;out.next=STEPS[0];return out;}
  const cur=STEPS[st-1];out.keep=Math.max(0,(cur.turn||0)-q);out.cur=cur;
  if(st<STEPS.length){const nx=STEPS[st];out.goal='ступени «'+nx.n+'»';out.need=Math.max(0,(nx.turn||0)-q);out.of=nx.turn||0;out.next=nx;}
  return out;}
/* прогноз закупки: средний интервал между заказами */
function mbForecast(c){const L=mbOrders(c);if(L.length<2)return null;let s=0;for(let i=1;i<L.length;i++)s+=dDiff(L[i-1].d,L[i].d);const avg=Math.max(7,Math.round(s/(L.length-1)));
  const nx=iso(new Date(pD(L[L.length-1].d).getTime()+avg*864e5));return {avg,next:nx,left:dDiff(todayS(),nx)};}
/* сегменты */
const MB_SEG=[['all','Все'],['due','Пора связаться'],['edge','Близко к цели'],['soon','Скоро закупка'],['sleep','Уснувшие'],['new','Новички']];
function mbIs(c,seg){const s=mbSince(c);
  if(seg==='due')return s===null||s>=MB.set.days;
  if(seg==='edge'){const k=mbCalc(c);return !!k.of&&k.need>0&&k.need<=k.of*0.3;}
  if(seg==='soon'){const f=mbForecast(c);return !!f&&f.left<=7&&f.left>=-30;}
  if(seg==='sleep'){const lo=mbLastOrder(c);return lo?dDiff(lo.d,todayS())>=60:(c.add?dDiff(c.add,todayS())>=30:false);}
  if(seg==='new')return (c.add&&dDiff(c.add,todayS())<=90)||(c.orders||[]).length<=1;
  return true;}
const mbDue=()=>MB.cos.filter(c=>mbIs(c,'due'));
function mbBirth(c){if(!/^\d{2}-\d{2}$/.test(c.bd||''))return null;const t=new Date();let d=new Date(t.getFullYear(),+c.bd.slice(0,2)-1,+c.bd.slice(3));if(iso(d)<todayS())d=new Date(t.getFullYear()+1,d.getMonth(),d.getDate());return dDiff(todayS(),iso(d));}
/* ---- главный экран ---- */
function mbSwitch(s){return vaSeg();
  if(mbRole()!=='k')return '';const m=s.cabm||LS('klapp-cabm','c');
  return `<div class="seg mbsw" role="tablist"><button role="tab" aria-selected="${m!=='m'}" data-cabm="c">Кабинет косметолога</button><button role="tab" aria-selected="${m==='m'}" data-cabm="m">Кабинет менеджера</button></div>`;}
/* 4.41: напоминание о копии — словами менеджера: база косметологов / партнёров, а не «клиенты» */
const mbBkCard=()=>String(bkCard()||'').replace('Сохраните копию клиентов','Сохраните копию базы').replace('Карты клиентов хранятся','База ('+mbW('many')+', заказы, связь) хранится');
VIEWS.mgr=function(s){setTop('',false);
  const seg=MB_SEG.some(x=>x[0]===s.mseg)?s.mseg:'all',q=norm(s.mq||'').trim(),sort=s.msort||'name';
  let L=MB.cos.filter(c=>mbIs(c,seg)&&(!q||mkMatch(q).match(norm([c.n,c.salon,c.city,c.phone,c.code].join(' ')))));
  L.sort(sort==='turn'?(a,b)=>mbTurnQ(b)-mbTurnQ(a):sort==='last'?(a,b)=>(mbSince(b)??1e4)-(mbSince(a)??1e4):(a,b)=>String(a.n).localeCompare(String(b.n),'ru'));
  const cnt=k=>MB.cos.filter(c=>mbIs(c,k)).length,w=mbWeek();
  return `${mbSwitch(s)}<section class="intro"><h1>Кабинет ${mbWho()}</h1><p>Ваши ${mbW('many')}, связь, заказы и ${mbW('goal')}. База хранится только на этом телефоне.</p></section>${mbReg()?mbRegionHTML():''}
   ${mbBkCard()}
   ${MB.cos.length?hint('mb1','Как вести базу','После каждого заказа нажмите «Вставить заказ» — приложение само разберёт сообщение из «Моего заказа» и посчитает, сколько '+mbW('dat')+(mbReg()?' осталось до плана квартала.':' осталось до следующей ступени.')):''}
   <div class="mbtop"><button class="btn red sm" data-mbpaste>${I.plus} Вставить заказ</button><button class="btn ghost sm" data-mbnew>${I.plus} ${mbW('add')}</button><button class="btn ghost sm" data-mbrep>Отчёт за месяц</button>${mbRole()==='p'?`<button class="btn ghost sm" data-oopen>Мой заказ${ORD.items.length?' · '+ordCount():''}</button>`:''}${genOk()?`<button class="btn ghost sm" data-genopen>${genNoCert()?'Анонс семинара':'Анонс · сертификат'}</button>`:''}</div>
   ${mbRole()==='p'?trnDocs():''}
   ${w.length?`<div class="grp">Неделя ${mbWho()} · ${w.length}</div><div class="mbweek">${w.slice(0,8).map(x=>`<button class="row" data-mbc="${esc(x.c.id)}"><span class="tx"><span class="nm">${esc(x.c.n)}</span><span class="sb">${esc(x.t)}</span></span><i class="mbtag mbt-${x.k}">${esc(x.l)}</i></button>`).join('')}</div>`:''}
   ${mbWaitsHTML()}
   <div class="grp">${mbW('Many')} · ${MB.cos.length}</div>
   <div class="seg mbseg noswipe" role="tablist">${MB_SEG.map(([k,l])=>{const n=k==='all'?MB.cos.length:cnt(k);return `<button role="tab" aria-selected="${seg===k}" data-mbseg="${k}">${l}${n?` <small>${n}</small>`:''}</button>`;}).join('')}</div>
   <div style="padding:6px 20px 4px"><input id="mbq" class="mbq" type="search" placeholder="${mbReg()?'Компания, контакт, регион, телефон':'Имя, салон, город, телефон или код'}" value="${esc(s.mq||'')}" autocomplete="off" aria-label="Поиск: ${mbW('one')}"></div>
   <div class="mbsort">Порядок: ${[['name','по имени'],['turn','по обороту'],['last','давно без связи']].map(([k,l])=>`<button data-mbsort="${k}" aria-pressed="${sort===k}">${l}</button>`).join('')}</div>
   <div id="mblist">${mbRows(L,sort)}</div>
   ${seg==='edge'&&L.length?`<div class="cbtns"><button class="btn ghost sm" data-mbbulk="edge">Сообщение всем «близко к цели»</button></div>`:''}
   ${seg==='sleep'&&L.length?`<div class="cbtns"><button class="btn ghost sm" data-mbbulk="sleep">Сообщение всем «уснувшим»</button></div>`:''}
   <div class="grp">Настройки базы</div>
   <label class="vf" style="margin:0 20px"><span>Напоминать, если не связывались, дней</span><input type="number" min="3" max="120" value="${MB.set.days}" data-mbdays></label>
   <div class="cbtns" style="padding-top:10px">${MB.cos.length?'<button class="btn ghost sm" data-mbxl>Выгрузить базу в Excel</button>':''}<button class="btn ghost sm" data-mbcode>Заявка на код доступа</button></div>
   <div class="grp">Резервная копия</div><p class="bkst">${esc(bkLine())}</p>
   <div class="cbtns"><button class="btn ghost sm" data-cexport>Сохранить копию</button><label class="btn ghost sm" style="cursor:pointer">Загрузить из файла<input type="file" accept="application/json,.json" data-cimport hidden></label></div>
   <div class="privacy">В базе персональные данные: ${mbW('many')} и их контакты. Резервный файл и выгрузку не пересылайте в общие чаты.</div>`;};
function mbRows(L,sort){if(!L.length)return MB.cos.length?'<p class="empty">Никого не нашли.</p>':(mbReg()?`<div class="empty2"><b>Здесь будут ваши дистрибьюторы</b><ol><li><span>1</span>Нажмите «Дистрибьютор» — компания, контакт, регион и план закупки на квартал</li><li><span>2</span>После каждого заказа — «Вставить заказ» или «+ Заказ» с суммой</li><li><span>3</span>Приложение покажет выполнение плана по каждому дистрибьютору и по региону</li></ol></div>`:`<div class="empty2"><b>Здесь будут ваши косметологи</b><ol><li><span>1</span>Нажмите «Косметолог» — имя, салон и телефон</li><li><span>2</span>Получили заказ в мессенджере — «Вставить заказ»</li><li><span>3</span>Впишите сумму — приложение посчитает путь к ступени</li></ol></div>`);
  return L.map((c,i)=>{const s=mbSince(c),k=mbCalc(c),due=s===null||s>=MB.set.days;
    return `<button class="row mbrow" data-mbc="${esc(c.id)}">${sort==='turn'?`<span class="mbrk">${i+1}</span>`:''}<span class="tx"><span class="nm">${esc(c.n)}${mbReg()?(k.of?` <i class="mbst ${k.pct>=100?'mbok':''}">план ${k.pct}%</i>`:''):c.st?` <i class="mbst">${esc(STEPS[c.st-1].n)}</i>`:''}</span><span class="sb">${esc([c.salon,c.city].filter(Boolean).join(' · '))}${k.q?' · квартал '+mbRub(k.q):''}</span><span class="sb ${due?'mbdue':''}">${s===null?'ещё не связывались':s===0?'связывались сегодня':'связь '+s+' '+plural(s,'день','дня','дней')+' назад'}</span></span>${I.go}</button>`;}).join('');}
/* неделя: кому написать сегодня */
function mbWeek(){const out=[];MB.cos.forEach(c=>{const s=mbSince(c),b=mbBirth(c),k=mbCalc(c),f=mbForecast(c);
  if(b!==null&&b<=7)out.push({c,k:'bd',l:b===0?'сегодня ДР':'ДР через '+b+' дн.',t:'День рождения — поздравьте',w:0});
  if(f&&f.left<=7&&f.left>=-30)out.push({c,k:'soon',l:f.left<0?'закупка просрочена':'закупка ≈ '+fD(f.next),t:'Обычно заказывает раз в '+f.avg+' дн.',w:1});
  if(k.of&&k.need>0&&k.need<=k.of*0.3)out.push({c,k:'edge',l:(mbReg()?'до плана ':'до ступени ')+mbRub(k.need),t:'Осталось до '+k.goal+' — до '+fD(mbQEnd()),w:2});
  if(s===null||s>=MB.set.days)out.push({c,k:'due',l:s===null?'не связывались':s+' дн. без связи',t:'Пора связаться',w:3});});
  const seen=new Set();return out.sort((a,b)=>a.w-b.w).filter(x=>{if(seen.has(x.c.id))return false;seen.add(x.c.id);return true;});}
/* 4.42: главная для менеджера, регионального и партнёра (дистрибьютора) — без визитов и клиентов, «что сделать сегодня» по своей базе */
function mbWaitStat(){const by={};MB.waits.forEach(w=>{const p=itemById[w.item];if(p&&mbCos(w.cid))(by[w.item]=by[w.item]||[]).push(w);});const ks=Object.keys(by);return {n:ks.length,inS:ks.filter(id=>!stkOf(itemById[id])).length};}
function mbHomeTiles(r,DAY){const n=MB.cos.length,W=mbWaitStat(),cnt=(k,a)=>n?n+' '+plural(n,...a):'база пока пустая';
  const paste=['mbpaste','Принять заказ',I.check,'вставьте сообщение'],
    base=['tab="cab"',r==='r'?'Мои дистрибьюторы':'Мои косметологи',I.team,cnt(0,mbW('pl3'))],
    wait=['mbgowait','Ждут поступления',I.bell,W.n?W.n+' '+plural(W.n,'позиция','позиции','позиций')+(W.inS?' · '+W.inS+' уже есть':''):'пока никто'],
    rep=['mbrep','Отчёт за месяц',I.test,'оборот, заказы, связь'],
    my=['oopen','Мой заказ',I.plus,ORD.items.length?ordCount()+' '+plural(ordCount(),'позиция','позиции','позиций'):'список по артикулам'],
    ann=['genset="ann"','Анонс семинара',I.edu,'афиша · PNG и PDF'],cert=['genset="cert"','Сертификат',I.star,'участникам семинара'];
  if(r==='r')return [ann,cert,base,rep,paste,wait];   /* 4.46: у регионального нет «Моего менеджера» — вместо «Мой заказ» ожидания */
  if(r==='p')return [my,ann,base,paste,wait];   /* 4.62: у партнёра заказ первым, сертификатов нет */
  return [paste,base,wait,rep,ann,cert];}
function mbHomeToday(){const w=mbWeek(),W=mbWaitStat(),t=[mbBkCard()];
  if(W.inS)t.push(`<button class="ocard" data-mbgowait><span class="tx"><b>Поступило · ${W.inS} ${plural(W.inS,'позиция','позиции','позиций')}</b><span>Напишите тем, кто ждал, — в кабинете кнопка «Написать всем»</span></span>${I.go}</button>`);
  if(w.length)t.push(`<div class="mbweek">${w.slice(0,3).map(x=>`<button class="row" data-mbc="${esc(x.c.id)}"><span class="tx"><span class="nm">${esc(x.c.n)}</span><span class="sb">${esc(x.t)}</span></span><i class="mbtag mbt-${x.k}">${esc(x.l)}</i></button>`).join('')}</div>${w.length>3?`<div class="cbtns" style="padding-top:6px"><button class="btn ghost sm" data-tab="cab">Вся неделя · ${w.length}</button></div>`:''}`);
  else if(!MB.cos.length)t.push(`<button class="ocard" data-tab="cab"><span class="tx"><b>Начните с базы</b><span>Добавьте ${mbW('many')} или вставьте первый заказ — приложение подскажет, кому и когда написать</span></span>${I.go}</button>`);
  t.push(advCard(),glowBanner(),seasonCard());const h=t.join('');return h.trim()?`<div class="grp">Сегодня</div>${h}`:'';}
/* 4.42: бренд-менеджер — продукт, контент, обучение; без базы, заказов и визитов */
const oosList=()=>(typeof stkOf==='function'?ITEMS.filter(p=>stkOf(p)==='o'):[]);
function brandTiles(DAY){const n=oosList().length;
  return [['open="oos"','Нет в наличии',I.bell,n?n+' '+plural(n,'препарат','препарата','препаратов'):'всё в наличии'],
    ['genset="ann"','Анонс семинара',I.edu,'афиша · PNG и PDF'],
    ['viewas="c"','Смотреть как косметолог',I.search,'глазами клиента бренда'],
    ['tipsty="quote"','Сторис и карточки',I.share,'совет эксперта, факт дня'],
    ['tab="academy"','Академия',I.test,'тесты и материалы'],
    [DAY.attr,DAY.t,DAY.ic,DAY.sub]];}
function brandToday(){const t=[advCard(),glowBanner(),seasonCard()].join('');return t.trim()?`<div class="grp">Сегодня</div>${t}`:'';}
VIEWS.oos=function(){setTop('Нет в наличии',true);const L=oosList(),S=typeof stkOf==='function'?ITEMS.filter(p=>stkOf(p)==='s'):[];
  const row=p=>`<button class="row" data-item="${esc(p._id)}">${thumb(p._id)}<span class="tx"><span class="nm">${p._f==='kit'?kitLbl(p):nice(p.name)}</span><span class="sb">${esc(p.art?'арт. '+p.art:'')}</span></span>${I.go}</button>`;
  return `<section class="lhead"><p class="kick">Склад KLAPP${typeof stkDate==='function'?' · по данным на '+esc(stkDate()):''}</p><h1>Нет в наличии · ${L.length}</h1><p>Что сейчас нельзя заказать — не продвигаем в сторис и анонсах, пока не поступит.</p></section>
   ${L.length?L.map(row).join(''):'<p class="empty">Сейчас в наличии всё.</p>'}${S.length?`<div class="grp">Скоро в продаже · ${S.length}</div>`+S.map(row).join(''):''}`;};
VIEWS.brandcab=function(){setTop('Кабинет',false);const n=oosList().length;
  return `<section class="lhead"><p class="kick">Бренд-менеджер KLAPP</p><h1>Кабинет бренд-менеджера</h1><p>Клиентов и заказов здесь нет. Чтобы увидеть кабинет так, как его видят косметологи, переключитесь ниже.</p></section>
   ${vaSeg()}
   <button class="ocard" data-open="oos"><span class="tx"><b>Нет в наличии · ${n}</b><span>Список по данным склада KLAPP</span></span>${I.go}</button>
   <button class="ocard" data-genset="ann"><span class="tx"><b>Анонс семинара</b><span>Афиша в 8 вариантах — PNG и PDF</span></span>${I.go}</button>
   <button class="ocard" data-specx><span class="tx"><b>Спецификация препаратов</b><span>Excel: препараты, наборы, шаги, активы, аппараты и протоколы — с фильтрами, без цен</span></span>${I.go}</button>
   <button class="ocard" data-tipsty="quote"><span class="tx"><b>Сторис и карточки</b><span>Совет эксперта, факт дня, карточки препаратов из каталога</span></span>${I.go}</button>`;};
/* ---- карточка косметолога ---- */
VIEWS.mgrc=function(s){const c=mbCos(s.id);if(!c)return VIEWS.mgr({});setTop(c.n,true);
  const k=mbCalc(c),f=mbForecast(c),L=mbOrders(c).reverse(),d=crmDigits(c.phone),W=MB.waits.filter(w=>w.cid===c.id),pct=k.of?Math.min(100,Math.round(k.q/k.of*100)):100;
  return `<section class="intro"><h1>${esc(c.n)}</h1><p>${esc([c.salon,c.city,c.code?'код №'+c.code:''].filter(Boolean).join(' · '))||'Косметолог'}</p></section>
   ${d?`<div class="crmct mbct"><a class="btn ghost sm" href="tel:+${d}" data-mblog="${esc(c.id)}|call">Позвонить</a><button class="btn ghost sm" data-mbmsg="${esc(c.id)}|hello">WhatsApp</button><button class="btn ghost sm" data-mbtg="${esc(c.id)}">Telegram</button></div>`:''}
   <div class="mbcalc"><div class="mbcq"><span>Оборот за квартал</span><b>${mbRub(k.q)}</b></div>
    <div class="mbcs">${mbReg()?(k.plan?'План квартала '+mbRub(k.plan)+' · выполнено '+k.pct+'%':'План квартала не задан — впишите в «Изменить данные»'):k.st?'Ступень «'+esc(k.cur.n)+'»':'Не в программе лояльности'}</div>
    ${k.of?`<div class="bar"><i style="width:${pct}%"></i></div><div class="mbcn">${k.need>0?`До ${esc(k.goal)} осталось <b>${mbRub(k.need)}</b> · до ${fD(mbQEnd())}`:(mbReg()?'План квартала выполнен 🎉':`Условие ${esc(k.goal)} по обороту выполнено`)}</div>`:(mbReg()?'':'<div class="mbcn">Высшая ступень программы</div>')}
    ${mbReg()?mbPartnerFacts(c):''}
    <div class="mbcn mbnote">Ориентир по заказам, внесённым в приложение. Официальный расчёт — в учёте KLAPP.</div>
    ${k.st&&k.keep>0?`<div class="mbcn mbkeep">Чтобы сохранить ступень, нужно ещё ${mbRub(k.keep)}</div>`:''}
    <div class="mbbtns"><button class="btn red sm" data-mbord="${esc(c.id)}">${I.plus} Заказ</button>${k.of&&k.need>0?`<button class="btn ghost sm" data-mbmsg="${esc(c.id)}|step">Мотивировать</button>`:''}${mbReg()&&genOk()?`<button class="btn ghost sm" data-mbsem="${esc(c.id)}">Анонс семинара</button>`:''}</div></div>
   ${f?`<p class="snote" style="padding:4px 20px">Заказывает в среднем раз в ${f.avg} ${plural(f.avg,'день','дня','дней')} · следующий заказ ожидается ${f.left<0?'— уже пора':'≈ '+fD(f.next)}</p>`:''}
   <div class="grp">Связь</div>
   <div class="cbtns" style="padding-top:0"><button class="btn ghost sm" data-mblogask="${esc(c.id)}">Отметить связь</button><button class="btn ghost sm" data-mbmsg="${esc(c.id)}|hello">Написать</button></div>
   ${(c.log||[]).slice(-5).reverse().map(e=>`<div class="mblog"><b>${fD(e.d)}</b> · ${esc({call:'звонок',msg:'сообщение',meet:'встреча',order:'заказ',note:'заметка'}[e.k]||e.k)}${e.t?' — '+esc(e.t):''}</div>`).join('')||'<p class="snote" style="padding:0 20px">Пока не отмечали.</p>'}
   ${W.length?`<div class="grp">Ждёт поступления · ${W.length}</div>`+W.map(w=>{const p=itemById[w.item];return p?`<div class="row"><span class="tx"><span class="nm">${esc(p.art)} · ${esc(p._f==='kit'?'Набор «'+p.sub+'»':p.name)}</span><span class="sb">с ${fD(w.d)}${stkOf(p)?'':' · уже в наличии!'}</span></span><button class="btn ghost sm" data-mbwx="${esc(w.id)}">Убрать</button></div>`:'';}).join(''):''}
   <div class="grp">Заказы · ${L.length}</div>
   ${L.map(o=>`<div class="mbord"><div class="mbord1"><b>${fD(o.d)}</b><span>${o.sum?mbRub(o.sum):'сумма не указана'}</span></div>${(o.items||[]).length?`<div class="sb">${o.items.map(([a,n])=>{const p=ITEMS.concat(DEVICES).find(x=>x.art===a);return esc(a)+(p?' '+esc(p._f==='kit'?p.sub:p.name):'')+' × '+n;}).join(', ')}</div>`:''}${o.t?`<div class="sb">${esc(o.t)}</div>`:''}<button class="lnk" data-mbodel="${esc(c.id)}|${esc(o.id)}">Удалить</button></div>`).join('')||'<p class="snote" style="padding:0 20px">Заказов пока нет.</p>'}
   ${c.note?`<div class="grp">Заметка</div><p class="snote" style="padding:0 20px;white-space:pre-wrap">${esc(c.note)}</p>`:''}
   <div class="cbtns"><button class="btn ghost sm" data-mbedit="${esc(c.id)}">Изменить данные</button><button class="btn ghost sm" data-mbdel="${esc(c.id)}" style="color:var(--red)">Удалить</button></div>`;};
/* ---- формы ---- */
function mbForm(id){const c=id?mbCos(id):{};const v=k=>esc(c[k]||'');
  if(mbReg()){sheet(`<b>${id?'Изменить данные':'Новый дистрибьютор'}</b>
   <label class="vf"><span>Компания дистрибьютора</span><input id="mbf-n" value="${v('n')}" maxlength="80" autocomplete="off"></label>
   <label class="vf"><span>Контактное лицо</span><input id="mbf-salon" value="${v('salon')}" maxlength="80"></label>
   <label class="vf"><span>Регион или город</span><input id="mbf-city" value="${v('city')}" maxlength="60"></label>
   <label class="vf"><span>Телефон</span><input id="mbf-phone" type="tel" value="${v('phone')}" maxlength="30"></label>
   <label class="vf"><span>План закупки на квартал, ₽</span><input id="mbf-plan" type="number" inputmode="numeric" min="0" step="1000" value="${esc(c.plan||'')}"></label>
   <label class="vf"><span>Косметологов в сети дистрибьютора · по желанию</span><input id="mbf-net" type="number" inputmode="numeric" min="0" value="${esc(c.net||'')}"></label>
   <label class="vf"><span>Менеджеров у дистрибьютора · по желанию</span><input id="mbf-mgrs" type="number" inputmode="numeric" min="0" value="${esc(c.mgrs||'')}"></label>
   <label class="vf"><span>День рождения контакта · по желанию</span><input id="mbf-bd" type="date" value="${/^\d{2}-\d{2}$/.test(c.bd||'')?'2000-'+c.bd:''}"></label>
   <label class="vf"><span>Заметка</span><textarea id="mbf-note" rows="3" maxlength="600">${v('note')}</textarea></label>
   <button class="btn red" data-mbsave="${esc(id||'')}">Сохранить</button><button class="cx2" data-sheetx>Отмена</button>`);return;}
  sheet(`<b>${id?'Изменить данные':'Новый косметолог'}</b>
   <label class="vf"><span>Имя и фамилия</span><input id="mbf-n" value="${v('n')}" maxlength="80" autocomplete="off"></label>
   <label class="vf"><span>Салон или клиника</span><input id="mbf-salon" value="${v('salon')}" maxlength="80"></label>
   <label class="vf"><span>Город</span><input id="mbf-city" value="${v('city')}" maxlength="60"></label>
   <label class="vf"><span>Телефон</span><input id="mbf-phone" type="tel" value="${v('phone')}" maxlength="30"></label>
   <label class="vf"><span>Номер кода доступа · по желанию</span><input id="mbf-code" value="${v('code')}" maxlength="20" autocomplete="off"></label>
   <label class="vf"><span>Ступень программы</span><select id="mbf-st"><option value="0">Не в программе</option>${STEPS.map((x,i)=>`<option value="${i+1}" ${+c.st===i+1?'selected':''}>${esc(x.n)}</option>`).join('')}</select></label>
   <label class="vf"><span>День рождения · по желанию</span><input id="mbf-bd" type="date" value="${/^\d{2}-\d{2}$/.test(c.bd||'')?'2000-'+c.bd:''}"></label>
   <label class="vf"><span>Заметка</span><textarea id="mbf-note" rows="3" maxlength="600">${v('note')}</textarea></label>
   <button class="btn red" data-mbsave="${esc(id||'')}">Сохранить</button><button class="cx2" data-sheetx>Отмена</button>`);}
function mbSaveForm(id){const g=k=>{const e=$('#mbf-'+k);return e?e.value.trim():'';};const n=g('n');if(!n){toast(mbReg()?'Впишите название дистрибьютора':'Впишите имя');return;}
  const c=id?mbCos(id):{id:uid(),add:todayS(),log:[],orders:[]};if(!c)return;
  Object.assign(c,{n,salon:g('salon'),city:g('city'),phone:g('phone'),code:g('code').replace(/^№/,''),st:Math.max(0,Math.min(4,+g('st')||0)),bd:g('bd')?g('bd').slice(5):'',note:g('note')});
  if(mbReg())Object.assign(c,{plan:Math.max(0,+g('plan')||0),net:Math.max(0,+g('net')||0),mgrs:Math.max(0,+g('mgrs')||0)});
  if(!id)MB.cos.push(c);mbSave();$('#fmtm')&&$('#fmtm').remove();if(id)render(false);else go({tab:'cab',view:'mgrc',id:c.id});toast('Сохранено');}
function mbOrdForm(cid,pre){const c=cid?mbCos(cid):null;pre=pre||{};
  const opts=MB.cos.slice().sort((a,b)=>String(a.n).localeCompare(String(b.n),'ru')).map(x=>`<option value="${esc(x.id)}" ${x.id===(cid||pre.cid)?'selected':''}>${esc(x.n)}${x.salon?' · '+esc(x.salon):''}</option>`).join('');
  const its=(pre.items||[]);
  sheet(`<b>${c?'Заказ · '+esc(c.n):'Новый заказ'}</b>
   ${c?`<input type="hidden" id="mbo-c" value="${esc(c.id)}">`:`<label class="vf"><span>${mbW('One')}</span><select id="mbo-c"><option value="">— выберите —</option>${opts}<option value="+new">+ ${mbW('nw')}${pre.from?' «'+esc(pre.from.n)+'»':''}</option></select></label>`}
   ${its.length?`<div class="mbits">${its.map(([a,n])=>{const p=ITEMS.concat(DEVICES).find(x=>x.art===a);return `<div><span class="art">${esc(a)}</span> ${p?esc(p._f==='kit'?'Набор «'+p.sub+'»':p.name):'<i>нет в каталоге</i>'} × ${n}</div>`;}).join('')}</div>`:''}
   <label class="vf"><span>Сумма заказа, ₽</span><input id="mbo-sum" type="number" inputmode="numeric" min="0" step="1" placeholder="Например: 24500"></label>
   <label class="vf"><span>Дата</span><input id="mbo-d" type="date" value="${todayS()}"></label>
   <label class="vf"><span>Комментарий · по желанию</span><input id="mbo-t" maxlength="200" value="${esc(pre.t||'')}"></label>
   <div id="mbo-calc" class="snote"></div>
   <button class="btn red" data-mbosave>Сохранить заказ</button><button class="cx2" data-sheetx>Отмена</button>`);
  MBO={items:its,from:pre.from||null};const up=()=>mbOrdCalc();['mbo-sum','mbo-c'].forEach(k=>{const e=$('#'+k);if(e){e.addEventListener('input',up);e.addEventListener('change',up);}});up();}
let MBO=null;
function mbOrdCalc(){const el=$('#mbo-calc');if(!el)return;const c=mbCos(($('#mbo-c')||{}).value),sum=+(($('#mbo-sum')||{}).value)||0;if(!c){el.textContent='';return;}
  const tmp=Object.assign({},c,{orders:(c.orders||[]).concat(sum?[{d:($('#mbo-d')||{}).value||todayS(),sum}]:[])}),k=mbCalc(tmp);
  el.innerHTML=k.of?(k.need>0?`После заказа: квартал ${mbRub(k.q)} · до ${esc(k.goal)} останется <b>${mbRub(k.need)}</b>`:`После заказа условие ${esc(k.goal)} по обороту выполнено 🎉`):`Квартал ${mbRub(k.q)}`;}
function mbOrdSave(){if(!MBO)return;let cid=($('#mbo-c')||{}).value;const sum=+(($('#mbo-sum')||{}).value)||0,d=($('#mbo-d')||{}).value||todayS(),t=(($('#mbo-t')||{}).value||'').trim();
  if(cid==='+new'){const f=MBO.from||{};const c={id:uid(),add:todayS(),n:f.n||mbW('nw'),salon:f.salon||'',code:f.code||'',city:'',phone:'',st:0,log:[],orders:[]};MB.cos.push(c);cid=c.id;}
  const c=mbCos(cid);if(!c){toast('Выберите: '+mbW('one'));return;}if(!sum&&!MBO.items.length){toast('Впишите сумму');return;}
  const before=mbCalc(c);c.orders=c.orders||[];c.orders.push({id:uid(),d,sum,items:MBO.items.slice(0,200),t});c.log=c.log||[];c.log.push({d,k:'order',t:sum?mbRub(sum):''});if(!c.last||c.last<d)c.last=d;
  /* ожидания по этим артикулам у косметолога закрываются */
  const arts=new Set(MBO.items.map(x=>x[0]));MB.waits=MB.waits.filter(w=>!(w.cid===c.id&&itemById[w.item]&&arts.has(itemById[w.item].art)));
  mbSave();MBO=null;$('#fmtm')&&$('#fmtm').remove();const k=mbCalc(c);try{statEv('мен: заказ',sum?'с суммой':'без суммы');}catch(e){}
  if(before.need>0&&k.need===0&&k.of)toast('Условие '+k.goal+' по обороту выполнено!');else toast('Заказ сохранён');go({tab:'cab',view:'mgrc',id:c.id});}
/* разбор сообщения «Мой заказ» косметолога */
function mbParse(txt){const t=String(txt||''),items=[];
  t.split(/\n/).forEach(l=>{const m=l.match(/арт\.?\s*([A-Za-zА-Яа-я]*\d[\w-]*)/i);if(!m)return;const q=l.match(/(\d+)\s*шт/);items.push([m[1].toUpperCase().replace(/^([А-Я])/,(x)=>({'А':'A','С':'C','Х':'X','У':'Y','В':'B'}[x]||x)),q?+q[1]:1]);});
  const fr=t.match(/От:\s*([^\n]+)/i),from=fr?(()=>{const s=fr[1],code=(s.match(/№\s*([\w-]+)/)||[])[1]||'',nm=s.replace(/,?\s*код доступа.*$/i,'').trim(),sal=(nm.match(/\(([^)]+)\)/)||[])[1]||'';return {n:nm.replace(/\s*\([^)]*\)\s*/,' ').trim(),salon:sal,code};})():null;
  const cm=t.match(/Комментарий:\s*([^\n]+)/i);
  let cid='';if(from){const c=MB.cos.find(c=>from.code&&c.code&&c.code.toUpperCase()===from.code.toUpperCase())||MB.cos.find(c=>norm(c.n)===norm(from.n))||MB.cos.find(c=>from.n&&norm(from.n).includes(norm(c.n)));if(c)cid=c.id;}
  return {items,from,cid,t:cm?cm[1].trim().slice(0,200):''};}
async function mbPasteAsk(){let clip='';try{clip=await navigator.clipboard.readText();}catch(e){}
  sheet(`<b>Вставить заказ из мессенджера</b><p class="snote" style="margin:-4px 0 6px">Скопируйте сообщение «Заказ KLAPP» от косметолога и вставьте сюда — позиции и косметолог определятся сами.</p>
   <textarea id="mbp" rows="7" class="crmtxt" placeholder="Заказ KLAPP · 14.11.2026&#10;От: …&#10;1. арт. 1825 — … — 2 шт.">${esc(/арт\.?\s*\w/i.test(clip)?clip:'')}</textarea>
   <button class="btn red" data-mbpgo>Разобрать</button><button class="btn ghost" data-mbord="">Без текста — только сумма</button><button class="cx2" data-sheetx>Отмена</button>`);}
function mbPasteGo(){const P=mbParse(($('#mbp')||{}).value);if(!P.items.length&&!P.from){toast('Не нашёл артикулов — проверьте текст');return;}mbOrdForm(P.cid||'',P);
  if(!P.cid&&P.from){const s=$('#mbo-c');if(s)s.value='+new';}
  if(P.items.length)toast('Позиций: '+P.items.length+(P.cid?' · '+mbW('one')+' найден':P.from?' · '+mbW('nw').toLowerCase():''));}
/* связь */
function mbLogAsk(cid){sheet(`<b>Отметить связь</b><div class="fsz stsg" role="group">${[['call','Звонок'],['msg','Сообщение'],['meet','Встреча']].map(([k,l],i)=>`<button data-mbk="${k}" aria-pressed="${i===0}">${l}</button>`).join('')}</div>
  <label class="vf"><span>О чём · по желанию</span><input id="mbl-t" maxlength="200"></label><button class="btn red" data-mblogsave="${esc(cid)}">Сохранить</button><button class="cx2" data-sheetx>Отмена</button>`);}
function mbLog(cid,k,t){const c=mbCos(cid);if(!c)return;c.log=c.log||[];c.log.push({d:todayS(),k,t:t||''});if(c.log.length>200)c.log=c.log.slice(-200);c.last=todayS();mbSave();}
const mbSign=()=>{const n=((ACC&&ACC.n)||QZS.name||'').trim();return n?'\n\n'+n+', ваш '+(mbRole()==='p'?'партнёр':mbReg()?'региональный менеджер':'менеджер')+' KLAPP':'';};
function mbText(c,kind,extra){const nm=String((mbReg()?c.salon:c.n)||'').trim().split(/\s+/)[0]||'',hi=nm?nm+', здравствуйте!':'Здравствуйте!',k=mbCalc(c);
  if(mbReg()){if(kind==='step'&&k.of&&k.need>0)return `${hi} По плану квартала у ${c.n} выполнено ${k.pct}% — осталось ${mbRub(k.need)} до ${fD(mbQEnd())}. Давайте вместе соберём заказ: подскажу новинки, наличие и что сейчас хорошо продаётся.${mbSign()}`;
    if(kind==='sleep')return `${hi} Давно не созванивались! Как продажи KLAPP в регионе? Нужна ли поддержка — семинар для косметологов, материалы, обучение менеджеров?${mbSign()}`;
    if(kind==='arrive')return `${hi} ${extra||'Препарат'} снова на складе KLAPP. Добавить в ваш заказ?${mbSign()}`;
    return `${hi} Как дела в регионе? Есть ли вопросы по ассортименту, наличию или обучению — я на связи. Могу запланировать семинар для ваших косметологов.${mbSign()}`;}
  if(kind==='step'&&k.of&&k.need>0)return `${hi} Хорошая новость: до ${k.goal} программы KLAPP вам осталось ${mbRub(k.need)} закупки — до ${fD(mbQEnd())}.${k.next&&k.next.bon&&k.next.bon[0]?' На новой ступени: '+String(k.next.bon[0]).replace(/[.;]+$/,'')+'.':''} Подобрать позиции, чтобы выйти на ступень?${mbSign()}`;
  if(kind==='sleep')return `${hi} Давно не виделись! Как дела в кабинете? Есть новинки и предложения KLAPP — расскажу и помогу собрать заказ.${mbSign()}`;
  if(kind==='arrive')return `${hi} ${extra||'Препарат'} снова на складе KLAPP. Оформить для вас?${mbSign()}`;
  return `${hi} Как ваши дела, всё ли есть для работы? Если нужно что-то из KLAPP или есть вопросы по препаратам — я на связи.${mbSign()}`;}
function mbMsg(cid,kind,extra){const c=mbCos(cid);if(!c)return;const T=mbText(c,kind,extra),d=crmDigits(c.phone);
  sheet(`<b>Сообщение · ${esc(c.n)}</b><textarea id="mbtxt" class="crmtxt" rows="7">${esc(T)}</textarea>
   ${d?`<button class="btn red" data-mbsend="wa|${esc(cid)}">Отправить в WhatsApp</button><button class="btn" data-mbsend="tg|${esc(cid)}">Открыть Telegram</button>`:''}
   <button class="btn ${d?'ghost':'red'}" data-mbsend="share|${esc(cid)}">Другим способом</button><button class="cx2" data-sheetx>Отмена</button>`);}
/* ---- ожидания поступления (вариант Б: ведёт менеджер у себя) ---- */
function mbWaitsHTML(){const by={};MB.waits.forEach(w=>{const p=itemById[w.item];if(p&&mbCos(w.cid))(by[w.item]=by[w.item]||[]).push(w);});const ks=Object.keys(by);if(!ks.length)return '';
  return `<div class="grp" id="mbwaits">Ждут поступления · ${ks.length}</div>`+ks.map(id=>{const p=itemById[id],L=by[id],inS=!stkOf(p);
   return `<div class="row mbw"><span class="tx"><span class="nm">${esc(p.art)} · ${esc(p._f==='kit'?'Набор «'+p.sub+'»':p.name)}${inS?' <i class="mbtag mbt-ok">в наличии</i>':''}</span><span class="sb">${L.map(w=>esc(mbCos(w.cid).n)).join(', ')}</span></span>${inS?`<button class="btn red sm" data-mbarr="${esc(id)}">Написать всем</button>`:''}</div>`;}).join('');}
const mbWaitN=id=>MB.waits.filter(w=>w.item===id&&mbCos(w.cid)).length;
function mbPlate(p){if(!mbRole())return '';const n=mbWaitN(p._id);
  return `<div class="mbplate">${n?`<span><b>Ожидают поступления: ${n}</b> · ${MB.waits.filter(w=>w.item===p._id).map(w=>mbCos(w.cid)).filter(Boolean).slice(0,3).map(c=>esc(c.n)).join(', ')}${n>3?'…':''}</span>`:'<span>Отметьте, кто из ваших косметологов ждёт препарат</span>'}<button class="btn sm" data-mbwait="${esc(p._id)}">Ждут</button></div>`;}
function mbWaitAsk(id,q){const p=itemById[id];if(!p)return;const has=new Set(MB.waits.filter(w=>w.item===id).map(w=>w.cid));
  if(!MB.cos.length){sheet(`<b>Ждут поступления</b><p class="snote">В вашей базе пока никого нет. Добавьте их в Кабинете.</p><button class="btn red" data-mbnew>Добавить косметолога</button><button class="cx2" data-sheetx>Закрыть</button>`);return;}
  sheet(`<b>Кто ждёт · ${esc(p.art)}</b><p class="snote" style="margin:-4px 0 6px">${esc(p._f==='kit'?'Набор «'+p.sub+'»':p.name)}</p>
   <input id="mbwq" class="mbq" type="search" placeholder="Поиск: ${mbW('one')}" autocomplete="off" data-mbwfor="${esc(id)}">
   <div id="mbwl" class="mbwl">${mbWaitList(id,'',has)}</div><button class="btn ghost" data-sheetx>Готово</button>`);}
function mbWaitList(id,q,has){has=has||new Set(MB.waits.filter(w=>w.item===id).map(w=>w.cid));const M=q?mkMatch(q):null;
  return MB.cos.filter(c=>!M||M.match(norm(c.n+' '+(c.salon||'')+' '+(c.city||'')))).sort((a,b)=>(has.has(b.id)-has.has(a.id))||String(a.n).localeCompare(String(b.n),'ru')).slice(0,60)
   .map(c=>`<button class="mbwi" data-mbwt="${esc(id)}|${esc(c.id)}" aria-pressed="${has.has(c.id)}"><span>${has.has(c.id)?'✓':''}</span>${esc(c.n)}${c.salon?' · '+esc(c.salon):''}</button>`).join('');}
function mbArrive(id){const p=itemById[id];if(!p)return;const L=MB.waits.filter(w=>w.item===id).map(w=>mbCos(w.cid)).filter(Boolean);const nm='«'+(p._f==='kit'?p.sub:p.name)+'» (арт. '+p.art+')';
  sheet(`<b>Поступил ${esc(p.art)}</b><p class="snote" style="margin:-4px 0 6px">Напишите каждому — после отправки отметка «ждёт» снимется.</p>
   ${L.map(c=>`<div class="row"><span class="tx"><span class="nm">${esc(c.n)}</span></span><button class="btn ghost sm" data-mbarrgo="${esc(id)}|${esc(c.id)}">Написать</button></div>`).join('')}<button class="cx2" data-sheetx>Закрыть</button>`);MBA=nm;}
let MBA='';
/* ---- отчёт, выгрузка, заявка на код ---- */
function mbRepData(m){const ym=m||todayS().slice(0,7),ord=[];MB.cos.forEach(c=>(c.orders||[]).forEach(o=>{if(String(o.d).slice(0,7)===ym)ord.push({c,o});}));
  const sum=ord.reduce((s,x)=>s+(+x.o.sum||0),0),newc=MB.cos.filter(c=>String(c.add||'').slice(0,7)===ym).length,contacts=MB.cos.reduce((s,c)=>s+(c.log||[]).filter(e=>String(e.d).slice(0,7)===ym&&e.k!=='order').length,0);
  const byC={};ord.forEach(x=>{byC[x.c.id]=(byC[x.c.id]||0)+(+x.o.sum||0);});const top=Object.entries(byC).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([id,s])=>[mbCos(id).n,s]);
  return {ym,ord,sum,newc,contacts,top,active:Object.keys(byC).length};}
function mbRep(){const R=mbRepData(),mn=new Date().toLocaleDateString('ru-RU',{month:'long',year:'numeric'});
  sheet(`<b>Отчёт за ${esc(mn)}</b><div class="mbrep"><div><b>${mbRub(R.sum)}</b><span>оборот по заказам</span></div><div><b>${R.ord.length}</b><span>${plural(R.ord.length,'заказ','заказа','заказов')}</span></div><div><b>${R.active}</b><span>заказывали</span></div><div><b>${R.newc}</b><span>новых</span></div><div><b>${R.contacts}</b><span>связей</span></div></div>
   ${R.top.length?'<p class="snote"><b>Лучшие:</b> '+R.top.map(([n,s])=>esc(n)+' — '+mbRub(s)).join(', ')+'</p>':''}
   <button class="btn red" data-mbrepsh>Отправить текстом</button><button class="btn ghost" data-mbxl>Excel: база и заказы</button><button class="cx2" data-sheetx>Закрыть</button>`);}
function mbRepText(){const R=mbRepData(),mn=new Date().toLocaleDateString('ru-RU',{month:'long',year:'numeric'});
  return `Отчёт ${mbWho()} KLAPP · ${mn}\nОборот по заказам: ${mbRub(R.sum)}\nЗаказов: ${R.ord.length} · заказывали: ${R.active} · новых: ${R.newc} · связей: ${R.contacts}${R.top.length?'\nЛучшие: '+R.top.map(([n,s])=>n+' — '+mbRub(s)).join('; '):''}${(()=>{const e=MB.cos.filter(c=>mbIs(c,'edge')).length;return e?(mbReg()?'\nБлизко к плану: ':'\nНа пороге ступени: ')+e:'';})()}${mbSign()}`;}
/* сводка региона (региональный менеджер): квартал по всем партнёрам */
function mbRegionHTML(){if(!MB.cos.length)return '';const q=MB.cos.reduce((a,c)=>a+mbTurnQ(c),0),pl=MB.cos.reduce((a,c)=>a+(+c.plan||0),0),ok=MB.cos.filter(c=>c.plan&&mbTurnQ(c)>=c.plan).length,net=MB.cos.reduce((a,c)=>a+(+c.net||0),0),pct=pl?Math.round(q/pl*100):0,
  dq=dDiff(todayS(),mbQEnd()),lastQ=(()=>{const d=new Date();d.setMonth(d.getMonth()-3);return mbQ(iso(d));})(),pq=MB.cos.reduce((a,c)=>a+mbTurnQ(c,lastQ),0);
  return `<div class="mbreg"><div class="mbcq"><span>Регион · квартал</span><b>${mbRub(q)}</b></div>${pl?`<div class="bar"><i style="width:${Math.min(100,pct)}%"></i></div><div class="mbcn">План региона ${mbRub(pl)} · выполнено <b>${pct}%</b> · до конца квартала ${dq} ${plural(dq,'день','дня','дней')}</div>`:'<div class="mbcn">Впишите партнёрам план квартала — появится выполнение по региону</div>'}
   <div class="mbrep" style="margin-top:12px"><div><b>${MB.cos.length}</b><span>${plural(MB.cos.length,'дистрибьютор','дистрибьютора','дистрибьюторов')}</span></div><div><b>${ok}</b><span>выполнили план</span></div><div><b>${net||'—'}</b><span>косметологов в сетях</span></div><div><b>${pq?(q>=pq?'+':'')+Math.round((q-pq)/pq*100)+'%':'—'}</b><span>к прошлому кварталу</span></div></div></div>`;}
function mbPartnerFacts(c){const L=mbOrders(c),tot=MB.cos.reduce((a,x)=>a+mbTurnQ(x),0),q=mbTurnQ(c),avg=L.length?Math.round(L.reduce((a,o)=>a+(+o.sum||0),0)/L.length):0;
  const f=[c.net?['косметологов в сети',c.net]:null,c.mgrs?['менеджеров',c.mgrs]:null,tot?['доля в регионе',Math.round(q/tot*100)+'%']:null,avg?['средний заказ',mbRub(avg)]:null].filter(Boolean);
  return f.length?`<div class="mbfacts">${f.map(([a,b])=>`<div><b>${esc(String(b))}</b><span>${a}</span></div>`).join('')}</div>`:'';}
function mbXl(){const ru=s=>{const m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[3]+'.'+m[2]+'.'+m[1]:(s||'');};
  const C=(mbReg()?[['Партнёр','Контакт','Регион','Телефон','План квартала, ₽','Оборот за квартал, ₽','Выполнено, %','До плана, ₽','Косметологов в сети','Последняя связь','Заказов','Заметка']].concat(MB.cos.map(c=>{const k=mbCalc(c);return [c.n,c.salon||'',c.city||'',c.phone||'',+c.plan||0,k.q,k.pct||0,k.need||0,+c.net||0,ru(c.last),(c.orders||[]).length,c.note||''];}))
   :[['Косметолог','Салон','Город','Телефон','Код','Ступень','Оборот за квартал, ₽','До цели, ₽','Цель','Последняя связь','Заказов','Заметка']].concat(MB.cos.map(c=>{const k=mbCalc(c);return [c.n,c.salon||'',c.city||'',c.phone||'',c.code||'',c.st?STEPS[c.st-1].n:'не в программе',k.q,k.need||0,k.goal||'',ru(c.last),(c.orders||[]).length,c.note||''];})));
  const O=[['Дата','Косметолог','Сумма, ₽','Позиции','Комментарий']];MB.cos.forEach(c=>mbOrders(c).forEach(o=>O.push([ru(o.d),c.n,+o.sum||0,(o.items||[]).map(x=>x[0]+'×'+x[1]).join(', '),o.t||''])));
  const fm=document.getElementById('fmtm');if(fm)fm.remove();
  return cliSave(xlBook([{name:mbW('Many'),rows:C,w:[26,22,16,16,10,14,16,12,26,14,9,40]},{name:'Заказы',rows:O,w:[12,26,12,50,30]}]),'klapp-baza-'+todayS()+'.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');}
function mbCodeAsk(){sheet(`<b>Заявка на код доступа</b><p class="snote" style="margin:-4px 0 6px">Код выпускает куратор KLAPP Pro. Заполните — заявка уйдёт сообщением.</p>
  <label class="vf"><span>Косметолог</span><select id="mbk-c"><option value="">— из базы —</option>${MB.cos.map(c=>`<option value="${esc(c.id)}">${esc(c.n)}</option>`).join('')}</select></label>
  <label class="vf"><span>Или имя и салон</span><input id="mbk-n" maxlength="120"></label>
  <label class="vf"><span>Срок</span><select id="mbk-t"><option>12 месяцев</option><option>6 месяцев</option><option>3 месяца</option></select></label>
  <button class="btn red" data-mbkgo>Отправить заявку</button><button class="cx2" data-sheetx>Отмена</button>`);}
/* ---- напоминания на телефон: давно не связывались (раз в день, в 10:00, одним уведомлением) ---- */
function mbNotifs(){if(!mbRole()||!MB.cos.length)return [];const n=mbDue().length;if(!n)return [];const at=new Date(Date.now()+864e5);at.setHours(10,0,0,0);
  return [{id:1999000101,title:'Пора связаться: '+n+' '+plural(n,...mbW('pl3')),body:'Вы давно не связывались — откройте «Неделю '+mbWho()+'» в Кабинете.',schedule:{at,allowWhileIdle:true},extra:{mb:1}}];}
/* ---- клики ---- */
function mbClick(d,b){
  if(d.cabm){LSset('klapp-cabm',d.cabm);go({tab:'cab',view:'cab',cabm:d.cabm},true);return true;}
  if(d.mbseg){go(Object.assign({},state,{mseg:d.mbseg}),true);return true;}
  if(d.mbsort){go(Object.assign({},state,{msort:d.mbsort}),true);return true;}
  if(d.mbc){go({tab:'cab',view:'mgrc',id:d.mbc});return true;}
  if(d.mbsem){const c=mbCos(d.mbsem);if(c&&typeof genState==='function'){const G=genState();G.kind='ann';if(c.city)G.city=c.city;genSave();}go({view:'gen'});return true;}
  if('mbnew' in d){mbForm('');return true;}
  if(d.mbedit){mbForm(d.mbedit);return true;}
  if(d.mbsave!==undefined){mbSaveForm(d.mbsave);return true;}
  if(d.mbdel){const c=mbCos(d.mbdel);if(c&&confirm('Удалить '+c.n+' из базы вместе с заказами?')){MB.cos=MB.cos.filter(x=>x!==c);MB.waits=MB.waits.filter(w=>w.cid!==c.id);mbSave();history.back();}return true;}
  if(d.mbord!==undefined){mbOrdForm(d.mbord||'');return true;}
  if('mbosave' in d){mbOrdSave();return true;}
  if(d.mbodel){const [cid,oid]=d.mbodel.split('|'),c=mbCos(cid);if(c&&confirm('Удалить заказ?')){c.orders=(c.orders||[]).filter(o=>o.id!==oid);mbSave();render(false);}return true;}
  if('mbgowait' in d){tabGo('cab');setTimeout(()=>{const g=$('#mbwaits');if(g)g.scrollIntoView({block:'start'});else toast('Пока никто не ждёт поступления');},120);return true;}
  if('mbpaste' in d){mbPasteAsk();return true;}
  if('mbpgo' in d){mbPasteGo();return true;}
  if(d.mblogask){mbLogAsk(d.mblogask);return true;}
  if(d.mbk){b.parentElement.querySelectorAll('[data-mbk]').forEach(x=>x.setAttribute('aria-pressed',x===b));return true;}
  if(d.mblogsave){const k=(document.querySelector('[data-mbk][aria-pressed="true"]')||{dataset:{mbk:'call'}}).dataset.mbk;mbLog(d.mblogsave,k,(($('#mbl-t')||{}).value||'').trim());$('#fmtm')&&$('#fmtm').remove();render(false);toast('Отмечено');return true;}
  if(d.mbmsg){const [cid,k]=d.mbmsg.split('|');mbMsg(cid,k);return true;}
  if(d.mbtg){const c=mbCos(d.mbtg);if(c){crmOpen('tg',{phone:c.phone},'');mbLog(c.id,'msg','Telegram');}return true;}
  if(d.mbsend){const [ch,cid]=d.mbsend.split('|'),c=mbCos(cid),t=(($('#mbtxt')||{}).value||'').trim();if(!c)return true;crmOpen(ch,{phone:c.phone},t);mbLog(cid,'msg','');try{statEv('мен: сообщение',ch);}catch(e){}$('#fmtm')&&$('#fmtm').remove();setTimeout(()=>render(false),400);return true;}
  if(d.mbbulk){const L=MB.cos.filter(c=>mbIs(c,d.mbbulk==='edge'?'edge':'sleep'));sheet(`<b>${d.mbbulk==='edge'?'На пороге ступени':'Уснувшие'} · ${L.length}</b><p class="snote" style="margin:-4px 0 6px">Текст для каждого свой — с именем и суммой до ступени.</p>${L.map(c=>`<div class="row"><span class="tx"><span class="nm">${esc(c.n)}</span><span class="sb">${d.mbbulk==='edge'?'осталось '+mbRub(mbCalc(c).need):''}</span></span><button class="btn ghost sm" data-mbmsg="${esc(c.id)}|${d.mbbulk==='edge'?'step':'sleep'}">Написать</button></div>`).join('')}<button class="cx2" data-sheetx>Закрыть</button>`);return true;}
  if(d.mbwait){mbWaitAsk(d.mbwait);return true;}
  if(d.mbwt){const [id,cid]=d.mbwt.split('|'),i=MB.waits.findIndex(w=>w.item===id&&w.cid===cid);if(i>=0)MB.waits.splice(i,1);else{MB.waits.push({id:uid(),item:id,cid,d:todayS()});try{statEv('мен: ждут',(itemById[id]||{}).art||'');}catch(e){}}mbSave();
    b.setAttribute('aria-pressed',i<0);b.firstElementChild.textContent=i<0?'✓':'';render(false);return true;}
  if(d.mbwx){MB.waits=MB.waits.filter(w=>w.id!==d.mbwx);mbSave();render(false);return true;}
  if(d.mbarr){mbArrive(d.mbarr);return true;}
  if(d.mbarrgo){const [id,cid]=d.mbarrgo.split('|');mbMsg(cid,'arrive',MBA);MB.waits=MB.waits.filter(w=>!(w.item===id&&w.cid===cid));mbSave();return true;}
  if('mbrep' in d){mbRep();return true;}
  if('mbrepsh' in d){doShare(mbRepText());return true;}
  if('mbxl' in d){if(!MB.cos.length){toast('База пока пустая');return true;}mbXl();return true;}
  if('mbcode' in d){mbCodeAsk();return true;}
  if('mbkgo' in d){const c=mbCos(($('#mbk-c')||{}).value),n=c?[c.n,c.salon,c.city,c.phone].filter(Boolean).join(', '):(($('#mbk-n')||{}).value||'').trim();if(!n){toast('Выберите косметолога или впишите имя');return true;}
    doShare(`Заявка на код доступа KLAPP Pro\nКосметолог: ${n}${c&&c.st?'\nСтупень: '+STEPS[c.st-1].n:''}\nСрок: ${($('#mbk-t')||{}).value}\nОт: ${mbSign().trim()||mbWho()}`);$('#fmtm')&&$('#fmtm').remove();return true;}
  return false;}
document.addEventListener('input',e=>{const t=e.target;if(!t)return;
  if(t.id==='mbq'){const q=t.value;state.mq=q;history.replaceState(state,'');clearTimeout(t._t);t._t=setTimeout(()=>{const box=$('#mblist');if(!box)return;const s=state,seg=MB_SEG.some(x=>x[0]===s.mseg)?s.mseg:'all',nq=norm(q).trim();
    box.innerHTML=mbRows(MB.cos.filter(c=>mbIs(c,seg)&&(!nq||mkMatch(nq).match(norm([c.n,c.salon,c.city,c.phone,c.code].join(' '))))).sort((a,b)=>String(a.n).localeCompare(String(b.n),'ru')),'name');},150);}
  if(t.id==='mbwq'){const box=$('#mbwl');if(box)box.innerHTML=mbWaitList(t.dataset.mbwfor,t.value);}
  if(t.dataset&&'mbdays' in t.dataset){const v=Math.max(3,Math.min(120,+t.value||21));MB.set.days=v;mbSave();}});
window.__klappMb={get:()=>MB,parse:mbParse,calc:id=>mbCalc(mbCos(id)),week:()=>mbWeek().map(x=>[x.c.n,x.k]),role:mbRole,rep:mbRepText,
  set:o=>{MB=o;MB.waits=MB.waits||[];MB.set=Object.assign({days:21},MB.set||{});mbSave();}};
/* менеджер и партнёр видят свой кабинет вместо кабинета косметолога; куратор — оба, с переключателем */
{const _cab=VIEWS.cab;VIEWS.cab=function(s){if(mbOnly())return VIEWS.mgr(s);if(isBrand())return VIEWS.brandcab(s);const h=_cab.apply(this,arguments);return isViewerReal()?vaSeg()+h:h;};
 ['cclient','csearch','cvisit'].forEach(v=>{const f=VIEWS[v];if(f)VIEWS[v]=function(s){return mbOnly()?VIEWS.mgr({}):f.apply(this,arguments);};});
 const _due=cabDueCount;cabDueCount=function(){if(mbOnly())return mbDue().length;return _due();};}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[data-mblog]');if(!a)return;const [cid,k]=a.dataset.mblog.split('|');mbLog(cid,k,'');setTimeout(()=>render(false),600);},true);
