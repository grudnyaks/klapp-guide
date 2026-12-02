/* ---------- 4.14: статус = ступень программы развития KLAPP «Карта развития: от новичка до эксперта» ----------
   Ступень присваивает куратор KLAPP по итогам квартала и зашивает в код доступа (поле st: 1–4; оборот в код больше не пишется — 4.15.5; прежнее поле o игнорируется, по данным
   менеджера на дату выдачи кода). Без кода или в старом коде ступени нет — показываем «Новичок» с пометкой «не присвоена».
   Опыт (XP) остаётся мерой знаний: тесты, вопрос дня, карточки; он больше не меняет статус.
   Условия перехода (из программы): квартальный оборот, обучение (отмечает сам косметолог), подтверждение знаний — аттестация
   в приложении (att:2…att:4, проходной балл 80%). Префикс pth-. */
const STEPS=[
 {n:'Новичок',m:'Жемчуг',css:0,turn:45000,buy:10000,how:'Стартовая закупка от 10 000 ₽ и выполнение условий',
  bon:['Продукт KLAPP в подарок — C4014P Крем для кожи вокруг глаз MLP Universal, 50 мл','В следующем квартале — семинар с практикой «Массажная техника Deep Cleansing» со скидкой 50%','Доступ к учебным материалам'],
  edu:['Базовый семинар I ступени «Профессиональные препараты»','Базовый семинар II ступени «Процедурные наборы»','Практика в сетке семинаров (закрепление теории)']},
 {n:'Специалист',m:'Розовое золото',css:1,turn:90000,how:'По итогам тестирования и результатам квартала',att:30,
  bon:['5% промобонус','Массажная техника Tri Dermis','Процедурный набор STRI-PEXAN «Молодильное яблочко»'],
  edu:['Базовый семинар III ступени «Домашний уход»']},
 {n:'Профессионал',m:'Золото',css:3,turn:170000,how:'По итогам тестирования и результатам квартала',att:40,
  bon:['50% скидка на обучение массажу Cell Pro (при выполнении условий)','Семинар эксперта KLAPP Анастасии Васильевой «Как стать экспертом»','5% скидка на заказ','5% промобонус','Доступ к учебным материалам'],
  edu:['Массажная техника Cell Pro','Аттестация — онлайн-интервью']},
 {n:'Эксперт',m:'Чёрное золото',css:4,turn:240000,how:'По итогам обучения и результатам квартала',att:50,
  bon:['10% скидка эксперта на заказы','10% бонус на промоматериалы','Ранний доступ к новинкам и обучающим программам','Обучающие поездки по России и за рубеж (при выполнении индивидуального плана)','Закрытые экспертные мероприятия','Специальные акционные предложения','Брендированный китель KLAPP (однократно)','Доступ к учебным материалам'],
  edu:['Тестирование знаний','Авторские семинары KLAPP (рекомендация)']}];
/* Региональная программа с 01.04.2026: признак rg=1 подписан в коде косметолога.
   Числовые st сохраняются: 2 — Специалист, 3 — Профессионал, 4 — Эксперт; старые коды без rg используют STEPS выше. */
const STEPS_REG=[
 {n:'Специалист',m:'Розовое золото',css:1,turn:90000,how:'Базовый курс I–III, тестирование и оборот от 90 000 ₽ с НДС в квартал',att:30,
  bon:['5% промобонус','Доступ к учебным материалам'],
  edu:['Базовый семинар I ступени «Профессиональные препараты»','Базовый семинар II ступени «Процедурные наборы»','Базовый семинар III ступени «Домашний уход»']},
 {n:'Профессионал',m:'Золото',css:3,turn:170000,how:'Базовый курс I–III, два дополнительных семинара, Deep Cleansing Massage, тестирование и оборот от 170 000 ₽ с НДС в квартал',att:40,
  bon:['5% скидка на заказ','5% промобонус','Доступ к учебным материалам'],
  edu:['Базовый курс I–III','Не менее двух дополнительных семинаров (можно онлайн)','Массажная техника Deep Cleansing Massage','Тестирование знаний']},
 {n:'Эксперт',m:'Чёрное золото',css:4,turn:240000,how:'Базовый курс I–III, две массажные техники, тестирование и оборот от 240 000 ₽ с НДС в квартал',att:50,
  bon:['10% скидка эксперта на заказы','10% бонус на промоматериалы','Брендированный китель KLAPP (однократно)','Ранний доступ к новинкам и обучающим программам','Специальные акционные предложения','Закрытые экспертные мероприятия','Обучающие поездки (при выполнении индивидуального плана)','Доступ к учебным материалам'],
  edu:['Базовый курс I–III','Две массажные техники KLAPP','Тестирование знаний','Ежеквартальное подтверждение статуса оборотом']}];
const STEP_COMMON=['Регистрация на klapprussia.ru','Вступление в чат @klappcosmeticsrussia','Подписка на Telegram-канал KLAPP','Выполнение квартального товарооборота'];
const STEP_COMMON_REG=['Регистрация на klapprussia.ru','Вступление в профессиональный чат @klappcosmeticsrussia','Подписка на Telegram-канал KLAPP','Выполнение квартального товарооборота (суммы с НДС)'];
const STEP_LINKS={'Регистрация на klapprussia.ru':'https://klapprussia.ru','Вступление в чат @klappcosmeticsrussia':'https://t.me/klappcosmeticsrussia','Вступление в профессиональный чат @klappcosmeticsrussia':'https://t.me/klappcosmeticsrussia','Подписка на Telegram-канал KLAPP':'https://t.me/KLAPPCOSMETICSRUSSIA'};
const ATT_PASS=80;
let PTH=LS('klapp-path',{done:{}});if(!PTH||typeof PTH!=='object'||!PTH.done)PTH={done:{}};
const pthSave=()=>LSset('klapp-path',PTH);
const rub=n=>Math.round(n).toLocaleString('ru-RU').replace(/,/g,' ')+' ₽';
/* текущая ступень и набор условий: из действующего подписанного кода доступа */
function isRegionalCos(){try{return !!(typeof ACC!=='undefined'&&ACC&&ACC.rg===1&&accRole()==='c'&&accMode()==='full');}catch(e){return false;}}
const stepSet=()=>isRegionalCos()?STEPS_REG:STEPS;
const stepCommon=()=>isRegionalCos()?STEP_COMMON_REG:STEP_COMMON;
function stepNow(){let i=0,set=false;const reg=isRegionalCos(),L=reg?STEPS_REG:STEPS;
  try{if(typeof ACC!=='undefined'&&ACC&&accMode()==='full'&&+ACC.st>=(reg?2:1)&&+ACC.st<=4){i=reg?+ACC.st-2:+ACC.st-1;set=true;}}catch(e){}
  return Object.assign({i,set,reg},L[i]);}
const attScope=i=>'att:'+Math.max(2,Math.min(4,(isRegionalCos()?i+2:i+1)));   /* региональный индекс 0 соответствует att:2 */
function attBest(i){try{return best(attScope(i));}catch(e){return null;}}
/* плашка статуса (на «Наградах» и «Моём пути») */
function levelHTML(){const s=stepNow(),x=xpInfo();setTimeout(xpTierCheck,0);
  /* 4.26: вне программы лояльности — путь опыта в приложении (Ученик → Практик → Знаток → Виртуоз), без ступени программы */
  if(!x.prog){const g0=XP_GRADES[x.gi].xp,pc=x.nextG?Math.round((x.xp-g0)/(x.nextG.xp-g0)*100):100;
    return `<div class="st-wrap"><button class="st st-l${Math.min(3,x.gi)} st-xpl" data-stinfo aria-label="Опыт: ${esc(x.grade)}. Путь опыта">
     ${stGem(Math.min(3,x.gi))}<span class="st-tx"><small>Опыт в приложении</small><b>${esc(x.grade)}</b><span class="st-sub"><span class="st-xp">${x.xp} XP</span> · <span>${x.nextG?'до «'+esc(x.nextG.n)+'» — '+(x.nextG.xp-x.xp)+' XP':'высшая ступень опыта'}</span></span><span class="xpbar" aria-hidden="true"><i style="width:${Math.max(3,pc)}%"></i></span>${x.xt?`<span class="st-xt st-xt${x.ti}">★ ${esc(x.xt.replace(' KLAPP',''))}</span>`:''}</span>
     <span class="st-i" aria-hidden="true">?</span></button></div>`;}
  return `<div class="st-wrap"><button class="st st-l${s.css}" data-stinfo aria-label="Статус: ${esc(s.n)}. Карта развития KLAPP">
   ${stGem(s.css)}<span class="st-tx"><small>Статус · ${s.m}</small><b>${esc(s.n)}</b><span class="st-sub"><span class="st-xp">${x.xp} XP · ${esc(x.grade)}</span> · <span>${!x.prog?'не в программе':s.set&&ACC&&ACC.e?(ACC.e>='9999'?'ступень бессрочно':'ступень до '+accDate(ACC.e)):'ступень не присвоена'}</span></span>${x.xt?`<span class="st-xt st-xt${x.ti}">★ ${esc(x.xt.replace(' KLAPP',''))}</span>`:''}</span>
   <span class="st-i" aria-hidden="true">?</span></button></div>`;}
/* «Карта развития» — лестница из 4 ступеней */
function stInfo(){const s=stepNow(),x=xpInfo();
  if(!x.prog){sheet(`<p class="wnk">Путь опыта</p><b class="wnt">Четыре ступени — от ученика до виртуоза</b>
   <div class="st-ladder">${XP_GRADES.map((g,i)=>`<div class="st-step ${i===x.gi?'cur':i<x.gi?'done':''}"><span class="st-sw st-l${Math.min(3,i)}"></span><span class="st-sn"><b>${esc(g.n)}</b><small>${g.xp?'от '+g.xp+' XP':'старт'}</small></span>${i===x.gi?'<em>вы здесь</em>':i<x.gi?'<em class="ok">✓</em>':''}</div>`).join('')}</div>
   <p class="wnk" style="margin-top:14px">Статусы знаний</p>
   <div class="st-hid">${XP_TIERS.map((t,i)=>{const got=x.xp>=t.xp,show=got||i<=x.ti+1;return show?`<div class="st-step ${got?'done':''}"><span class="st-sw st-x${i}"></span><span class="st-sn"><b>${got?esc(t.n):'Секретный статус'}</b><small>${got?'получен':'откроется на '+t.xp+' XP · у вас '+x.xp}</small></span>${got?'<em class="ok">★</em>':'<em>?</em>'}</div>`:'';}).join('')}</div>
   <p class="st-note">Опыт (XP) начисляется за тесты, вопрос дня, карточки, коллекцию линий и советы. Он показывает ваши знания в приложении и не зависит от программы лояльности KLAPP — в ней ступень присваивает куратор.</p>
   <button class="btn red" data-pthgo>Программа лояльности</button><button class="btn ghost" data-sheetx>Закрыть</button>`);return;}
  sheet(`<p class="wnk">${s.reg?'Региональная программа KLAPP':'Программа развития KLAPP'}</p><b class="wnt">${s.reg?'Три ступени — от специалиста до эксперта':'Четыре ступени — от новичка до эксперта'}</b>
   <div class="st-ladder">${stepSet().map((l,i)=>`<div class="st-step ${i===s.i?'cur':i<s.i?'done':''}"><span class="st-sw st-l${l.css}"></span><span class="st-sn"><b>${esc(l.n)}</b><small>${l.m} · оборот от ${rub(l.turn)} в квартал${s.reg?' с НДС':''}</small></span>${i===s.i?'<em>вы здесь</em>':i<s.i?'<em class="ok">✓</em>':''}</div>`).join('')}</div>
   <p class="wnk" style="margin-top:14px">Статусы знаний</p>
   <div class="st-hid">${XP_TIERS.map((t,i)=>{const got=x.xp>=t.xp,show=got||i<=x.ti+1;return show?`<div class="st-step ${got?'done':''}"><span class="st-sw st-x${i}"></span><span class="st-sn"><b>${got?esc(t.n):'Секретный статус'}</b><small>${got?'получен':'откроется на '+t.xp+' XP · у вас '+x.xp}</small></span>${got?'<em class="ok">★</em>':'<em>?</em>'}</div>`:'';}).join('')}</div>
   <p class="st-note">Ступень присваивает куратор KLAPP и указывает в коде доступа. Она закрепляется за вами на квартал, а каждый следующий квартал подтверждается оборотом и другими условиями программы — так можно не только удержать ступень, но и подняться выше. Опыт (XP) за тесты, вопрос дня и карточки показывает ваши знания и помогает пройти аттестацию.</p>
   <button class="btn red" data-pthgo>Мой путь</button><button class="btn ghost" data-sheetx>Закрыть</button>`);}
/* блоки «Моего пути» */
const pthChk=(k,label,link)=>{const on=!!PTH.done[k];return `<button class="pthc ${on?'on':''}" data-pthk="${esc(k)}" aria-pressed="${on}"><span class="pthbox">${on?'✓':''}</span><span class="tx">${esc(label)}${on?`<small>отмечено ${esc(PTH.done[k])}</small>`:''}</span></button>${link?`<a class="pthl" href="${link}" target="_blank" rel="noopener">Открыть</a>`:''}`;};
VIEWS.path=function(s){const st=stepNow(),reg=st.reg,L=reg?STEPS_REG:STEPS,nx=L[st.i+1],common=reg?STEP_COMMON_REG:STEP_COMMON;
  let next='';
  if(nx){const b=attBest(st.i+1),pass=b!==null&&b>=ATT_PASS,edu=reg?nx.edu:st.edu;
    next=`<div class="grp">Чтобы стать «${esc(nx.n)}»</div>
    <div class="pthb"><div class="pthh"><span class="pthn">1</span><b>Квартальный оборот от ${rub(nx.turn)}${reg?' с НДС':''}</b></div>
      <p class="snote">Оборот считает менеджер KLAPP — уточните у него, сколько осталось до следующей ступени.</p>
      <p class="snote">Помогает Кабинет: ${(()=>{try{const n=cabDue().length+cabInvite().length;return n?`<button class="lnk" data-tab="cab">${n} ${plural(n,'клиенту','клиентам','клиентам')} пора напомнить или пригласить</button>`:'отмечайте визиты и курсы — приложение напомнит, кого пригласить';}catch(e){return 'отмечайте визиты и курсы — приложение напомнит, кого пригласить';}})()}; схемы и назначения добавляются в заказ одной кнопкой.</p></div>
    <div class="pthb"><div class="pthh"><span class="pthn">2</span><b>Обучение</b></div>${edu.map(e=>pthChk('edu:'+e,e)).join('')}
      <p class="snote"><button class="lnk" data-am="edu">Расписание семинаров</button> · отметьте пройденное — менеджер увидит это в вашем отчёте.</p></div>
    <div class="pthb"><div class="pthh"><span class="pthn">3</span><b>Подтверждение знаний</b></div>
      <p class="snote"><b>Тестирование по программе — 3 больших теста:</b> профессиональные препараты, процедурные наборы и домашний уход.</p>
      <p class="snote">Аттестация: ${nx.att} вопросов по всему ассортименту, проходной балл ${ATT_PASS}%.${b!==null?` Ваш лучший результат — <b>${b}%</b>${pass?' ✓':''}.`:''}</p>
      <div class="schbtns"><button class="btn ${pass?'ghost':'red'} sm" data-qstart="${attScope(st.i+1)}">${b===null?'Пройти аттестацию':pass?'Пройти ещё раз':'Пройти снова'}</button>${b!==null?`<button class="btn ghost sm" data-pthsend>Отправить отчёт менеджеру</button>`:''}</div></div>`;}
  else next=`<div class="grp">Высшая ступень</div><p class="snote" style="padding:0 20px">Статус «Эксперт» подтверждается каждый квартал оборотом от ${rub(L[L.length-1].turn)}${reg?' с НДС':''} — сколько выполнено, подскажет менеджер KLAPP.</p>`;
  return `<section class="intro"><h1>Мой путь</h1><p>${reg?'Региональная программа KLAPP (с 1 апреля 2026): три ступени — от специалиста до эксперта. Все суммы указаны с НДС.':'Программа развития KLAPP: четыре ступени — от новичка до эксперта.'} Ступень закрепляется за вами на квартал и каждый квартал подтверждается оборотом и условиями программы.${st.set?'':' Ступень присваивает куратор KLAPP при выдаче кода доступа — пока она не указана, путь начинается '+ (reg?'со «Специалиста».':'с «Новичка».')}</p></section>
   <div class="grp">Ваши привилегии · ${esc(st.n)}</div>
   <ul class="pthp">${st.bon.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>${reg||st.i>0?'<p class="snote" style="padding:0 20px">Бонусы ступени действуют в квартале после её присвоения.</p>':''}
   ${next}
   <div class="grp">Условия на каждой ступени</div><div class="pthb">${common.map(c=>pthChk('c:'+c,c,STEP_LINKS[c])).join('')}</div>
   <p class="snote" style="padding:6px 20px 0"><button class="lnk" data-stinfo>Карта развития: все ступени</button></p>`;};
/* отчёт менеджеру: ступень, обучение, аттестация */
function pthLines(){const st=stepNow(),L=st.reg?STEPS_REG:STEPS,nx=L[st.i+1]||st,b=attBest(Math.min(st.i+1,3)),x=xpInfo();
  return [st.reg?'Отчёт по региональной программе KLAPP':'Отчёт по программе развития KLAPP',`${mgrSign()||'Косметолог'}`,`Текущая ступень: ${st.n}${st.set?'':' (не присвоена)'}`,
    `Цель: ${nx.n}`,`Обучение: ${st.edu.map(e=>(PTH.done['edu:'+e]?'✓ ':'— ')+e).join('; ')}`,`Аттестация на «${nx.n}»: ${b===null?'не пройдена':b+'%'+(b>=ATT_PASS?' — сдана':'')}`,`Опыт знаний: ${x.xp} XP${x.xt?' · '+x.xt:''}`];}
function pthReport(){shareInvite(pthLines().join('\n'));}
function pthClick(d){
  if(d.pthk){const k=d.pthk;if(PTH.done[k])delete PTH.done[k];else{PTH.done[k]=new Date().toLocaleDateString('ru-RU');try{statEv('обучение',String(k).replace(/^edu:/,'').slice(0,120));}catch(e){}}pthSave();buzz(8);render(false);return true;}
  if(d.pthgo!==undefined){ovlThen(()=>go({tab:'academy',view:'academy',am:'path'}));return true;}
  if(d.pthsend!==undefined){pthReport();return true;}
  return false;}
window.__klappPath={now:()=>stepNow(),steps:STEPS,activeSteps:()=>stepSet(),regional:isRegionalCos,done:()=>PTH.done};

/* 4.22: «Программа лояльности» — для тех, кто не участвует (вместо «Моего пути») */
VIEWS.loyal=function(){const x=xpInfo(),reg=isRegionalCos(),L=reg?STEPS_REG:STEPS,common=reg?STEP_COMMON_REG:STEP_COMMON;
  return `<section class="intro" style="padding-bottom:6px"><h1>${reg?'Региональная программа KLAPP':'Программа лояльности KLAPP'}</h1><p>${reg?'Три ступени — от специалиста до эксперта. Программа действует с 1 апреля 2026; все суммы указаны с НДС.':'Четыре ступени — от новичка до эксперта: скидки на заказы, подарки, обучение и ранний доступ к новинкам.'} Ступень присваивает куратор KLAPP по итогам квартала.</p></section>
   <div class="grp">Ваш опыт в приложении</div>
   <div class="lyx"><b>${esc(x.grade)}</b><span>${x.xp} XP${x.nextG?` · до «${esc(x.nextG.n)}» ${x.nextG.xp-x.xp} XP`:''}</span></div>
   <div class="grp">Ступени программы</div>
   ${L.map(l=>`<details class="qdl lyst"><summary><span class="st-sw st-l${l.css}"></span><span><b>${esc(l.n)}</b><small>${esc(l.m)} · оборот от ${rub(l.turn)} в квартал${reg?' с НДС':''}</small></span>${I.plus}</summary>
     <div class="lyb"><p class="vh">Как получить</p><p>${esc(l.how)}</p><p class="vh">Что даёт</p><ul>${l.bon.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>${l.edu&&l.edu.length?`<p class="vh">Обучение</p><ul>${l.edu.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>`:''}</div></details>`).join('')}
   <div class="grp">Общие условия</div><ul class="accl">${common.map(t=>`<li>${STEP_LINKS[t]?`<a href="${STEP_LINKS[t]}" target="_blank" rel="noopener">${esc(t)}</a>`:esc(t)}</li>`).join('')}</ul>
   <p class="snote" style="padding:6px 20px 0">Чтобы вступить, напишите куратору KLAPP — он выдаст новый код со ступенью, и здесь появится «Мой путь».</p>`;};
