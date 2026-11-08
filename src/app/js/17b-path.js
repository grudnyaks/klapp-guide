/* ---------- 4.14: статус = ступень программы развития KLAPP «Карта развития: от новичка до эксперта» ----------
   Ступень присваивает менеджер KLAPP по итогам квартала и зашивает в код доступа (поле st: 1–4; o — оборот квартала, ₽, по данным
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
const STEP_COMMON=['Регистрация на klapprussia.ru','Вступление в чат @klappcosmeticsrussia','Подписка на Telegram-канал KLAPP','Выполнение квартального товарооборота'];
const STEP_LINKS={'Регистрация на klapprussia.ru':'https://klapprussia.ru','Вступление в чат @klappcosmeticsrussia':'https://t.me/klappcosmeticsrussia','Подписка на Telegram-канал KLAPP':'https://t.me/KLAPPCOSMETICSRUSSIA'};
const ATT_PASS=80;
let PTH=LS('klapp-path',{done:{}});if(!PTH||typeof PTH!=='object'||!PTH.done)PTH={done:{}};
const pthSave=()=>LSset('klapp-path',PTH);
const rub=n=>Math.round(n).toLocaleString('ru-RU').replace(/,/g,' ')+' ₽';
/* текущая ступень: из действующего кода доступа */
function stepNow(){let i=0,set=false;
  try{if(typeof ACC!=='undefined'&&ACC&&accMode()==='full'&&+ACC.st>=1&&+ACC.st<=4){i=+ACC.st-1;set=true;}}catch(e){}
  return Object.assign({i,set},STEPS[i]);}
const attScope=i=>'att:'+(i+1);   /* att:2 — на «Специалиста» (индекс 1) и т. д. */
function attBest(i){try{return best(attScope(i));}catch(e){return null;}}
/* плашка статуса (на «Наградах» и «Моём пути») */
function levelHTML(){const s=stepNow(),x=xpInfo();setTimeout(xpTierCheck,0);
  return `<div class="st-wrap"><button class="st st-l${s.css}" data-stinfo aria-label="Статус: ${esc(s.n)}. Карта развития KLAPP">
   ${stGem(s.css)}<span class="st-tx"><small>Статус · ${s.m}</small><b>${esc(s.n)}</b></span>
   <span class="st-pg">${x.xt?`<span class="st-xt st-xt${x.ti}">★ ${esc(x.xt.replace(' KLAPP',''))}</span>`:''}<span class="st-xp">${x.xp} XP знаний</span><small>${s.set&&ACC&&ACC.e?(ACC.e>='9999'?'ступень бессрочно':'ступень до '+accDate(ACC.e)):'ступень не присвоена'}</small></span>
   <span class="st-i" aria-hidden="true">?</span></button></div>`;}
/* «Карта развития» — лестница из 4 ступеней */
function stInfo(){const s=stepNow(),x=xpInfo();
  sheet(`<p class="wnk">Программа развития KLAPP</p><b class="wnt">От новичка до эксперта за 12 месяцев</b>
   <div class="st-ladder">${STEPS.map((l,i)=>`<div class="st-step ${i===s.i?'cur':i<s.i?'done':''}"><span class="st-sw st-l${l.css}"></span><span class="st-sn"><b>${esc(l.n)}</b><small>${l.m} · оборот от ${rub(l.turn)} в квартал</small></span>${i===s.i?'<em>вы здесь</em>':i<s.i?'<em class="ok">✓</em>':''}</div>`).join('')}</div>
   <p class="wnk" style="margin-top:14px">Статусы знаний</p>
   <div class="st-hid">${XP_TIERS.map((t,i)=>{const got=x.xp>=t.xp,show=got||i<=x.ti+1;return show?`<div class="st-step ${got?'done':''}"><span class="st-sw st-x${i}"></span><span class="st-sn"><b>${got?esc(t.n):'Секретный статус'}</b><small>${got?'получен':'откроется на '+t.xp+' XP · у вас '+x.xp}</small></span>${got?'<em class="ok">★</em>':'<em>?</em>'}</div>`:'';}).join('')}</div>
   <p class="st-note">Каждая ступень — 3 месяца. Ступень присваивает менеджер KLAPP по итогам квартала: оборот, обучение и подтверждение знаний. Она приходит вместе с кодом доступа. Опыт (XP) за тесты, вопрос дня и карточки показывает ваши знания и помогает пройти аттестацию.</p>
   <button class="btn red" data-pthgo>Мой путь</button><button class="btn ghost" data-sheetx>Закрыть</button>`);}
/* блоки «Моего пути» */
const pthChk=(k,label,link)=>{const on=!!PTH.done[k];return `<button class="pthc ${on?'on':''}" data-pthk="${esc(k)}" aria-pressed="${on}"><span class="pthbox">${on?'✓':''}</span><span class="tx">${esc(label)}${on?`<small>отмечено ${esc(PTH.done[k])}</small>`:''}</span></button>${link?`<a class="pthl" href="${link}" target="_blank" rel="noopener">Открыть</a>`:''}`;};
VIEWS.path=function(s){const st=stepNow(),nx=STEPS[st.i+1];
  const o=(st.set&&ACC&&+ACC.o>0)?+ACC.o:null;
  let next='';
  if(nx){const b=attBest(st.i+1),pass=b!==null&&b>=ATT_PASS;
    next=`<div class="grp">Чтобы стать «${esc(nx.n)}»</div>
    <div class="pthb"><div class="pthh"><span class="pthn">1</span><b>Квартальный оборот от ${rub(nx.turn)}</b></div>
      ${o!==null?`<div class="altbar"><span>Оборот квартала</span><i><b style="width:${Math.min(100,Math.round(o/nx.turn*100))}%"></b></i><em>${Math.min(100,Math.round(o/nx.turn*100))}%</em></div><p class="snote">${rub(o)} из ${rub(nx.turn)}${o<nx.turn?` · осталось ${rub(nx.turn-o)}`:' · условие выполнено'} · по данным менеджера на ${accDate(ACC.d)}</p>`
        :`<p class="snote">Оборот считает менеджер KLAPP — уточните у него, сколько осталось до следующей ступени.</p>`}
      <p class="snote">Помогает Кабинет: ${(()=>{try{const n=cabDue().length+cabInvite().length;return n?`<button class="lnk" data-tab="cab">${n} ${plural(n,'клиенту','клиентам','клиентам')} пора напомнить или пригласить</button>`:'отмечайте визиты и курсы — приложение напомнит, кого пригласить';}catch(e){return 'отмечайте визиты и курсы — приложение напомнит, кого пригласить';}})()}; схемы и назначения добавляются в заказ одной кнопкой.</p></div>
    <div class="pthb"><div class="pthh"><span class="pthn">2</span><b>Обучение</b></div>${st.edu.map(e=>pthChk('edu:'+e,e)).join('')}
      <p class="snote"><button class="lnk" data-am="edu">Расписание семинаров</button> · отметьте пройденное — менеджер увидит это в вашем отчёте.</p></div>
    <div class="pthb"><div class="pthh"><span class="pthn">3</span><b>Подтверждение знаний</b></div>
      <p class="snote">Аттестация: ${nx.att} вопросов по всему ассортименту, проходной балл ${ATT_PASS}%.${b!==null?` Ваш лучший результат — <b>${b}%</b>${pass?' ✓':''}.`:''}</p>
      <div class="schbtns"><button class="btn ${pass?'ghost':'red'} sm" data-qstart="${attScope(st.i+1)}">${b===null?'Пройти аттестацию':pass?'Пройти ещё раз':'Пройти снова'}</button>${b!==null?`<button class="btn ghost sm" data-pthsend>Отправить отчёт менеджеру</button>`:''}</div></div>`;}
  else next=`<div class="grp">Высшая ступень</div><p class="snote" style="padding:0 20px">Статус «Эксперт» подтверждается квартальным оборотом каждый квартал.</p>`;
  return `<section class="intro"><h1>Мой путь</h1><p>Программа развития KLAPP: четыре ступени по 3 месяца — от новичка до эксперта.${st.set?'':' Ступень присваивает менеджер KLAPP при выдаче кода доступа — пока она не указана, путь начинается с «Новичка».'}</p></section>
   <div class="grp">Ваши привилегии · ${esc(st.n)}</div>
   <ul class="pthp">${st.bon.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>${st.i>0?'<p class="snote" style="padding:0 20px">Бонусы ступени действуют в квартале после её присвоения.</p>':''}
   ${next}
   <div class="grp">Условия на каждой ступени</div><div class="pthb">${STEP_COMMON.map(c=>pthChk('c:'+c,c,STEP_LINKS[c])).join('')}</div>
   <p class="snote" style="padding:6px 20px 0"><button class="lnk" data-stinfo>Карта развития: все ступени</button></p>`;};
/* отчёт менеджеру: ступень, обучение, аттестация */
function pthLines(){const st=stepNow(),nx=STEPS[st.i+1]||st,b=attBest(Math.min(st.i+1,3)),x=xpInfo();
  return [`Отчёт по программе развития KLAPP`,`${QZS.name||accWho()||'Косметолог'}${ACC&&ACC.s?' · '+ACC.s:''}${ACC&&ACC.i?' · код №'+ACC.i:''}`,`Текущая ступень: ${st.n}${st.set?'':' (не присвоена)'}`,
    `Цель: ${nx.n}`,`Обучение: ${st.edu.map(e=>(PTH.done['edu:'+e]?'✓ ':'— ')+e).join('; ')}`,`Аттестация на «${nx.n}»: ${b===null?'не пройдена':b+'%'+(b>=ATT_PASS?' — сдана':'')}`,`Опыт знаний: ${x.xp} XP${x.xt?' · '+x.xt:''}`];}
function pthReport(){shareInvite(pthLines().join('\n'));}
function pthClick(d){
  if(d.pthk){const k=d.pthk;if(PTH.done[k])delete PTH.done[k];else PTH.done[k]=new Date().toLocaleDateString('ru-RU');pthSave();buzz(8);render(false);return true;}
  if(d.pthgo!==undefined){ovlThen(()=>go({tab:'academy',view:'academy',am:'path'}));return true;}
  if(d.pthsend!==undefined){pthReport();return true;}
  return false;}
window.__klappPath={now:()=>stepNow(),steps:STEPS,done:()=>PTH.done};
