/* ---------- 3.8: знакомство, «Что нового», подсказки, настройки, помощь ---------- */
const VERMIN='__VER__'.split('.').slice(0,2).join('.');
let HINTS=LS('klapp-hints',{});
function hint(id,title,text){if(HINTS[id])return '';return `<div class="hint" data-hintbox="${id}"><span class="hic">${I.bulb}</span><span class="tx"><b>${title}</b><span>${text}</span></span><button class="hx" data-hint="${id}">Понятно</button></div>`;}
function hintWrap(view,id,title,text){const f=VIEWS[view];VIEWS[view]=function(s){const h=f.apply(this,arguments);return hint(id,title,text)+h;};}
hintWrap('catalog','catalog','Каталог','Линии от A до X, активы и состав INCI. Буквы на ленте — быстрый переход к линии. Звезда в карточке добавляет препарат в избранное.');
hintWrap('pick','pick','Как устроен подбор','Начните с того, что беспокоит клиента: отметьте состояния — получите уход домой и процедуры. Вкладки сверху — подбор по линиям, кабинету, наборам и схемам.');
hintWrap('order','order','Мой заказ','Добавляйте позиции из карточек, наборов и напоминаний. «Отправить менеджеру» соберёт одно сообщение с артикулами и количеством.');
/* 4.11: подсказки в остальных разделах — один раз, кнопка «Понятно»; вернуть все — в Настройках */
hintWrap('item','item','Карточка препарата','Внизу — панель: в заказ, сравнить, назначить клиенту, поделиться. «⇆ Альтернатива» рядом с артикулом подскажет, чем заменить препарат, если его нет в наличии.');
hintWrap('gloss','gloss','Энциклопедия','Нажмите актив — увидите, в каких препаратах он ключевой, а в каких есть по INCI. Вкладка «Все компоненты INCI» объясняет каждую строчку состава на упаковке.');
hintWrap('tests','tests','Тесты','Начните с линии — это 10 вопросов. Медаль — от 75%, засчитывается лучший результат. Если вопрос кажется спорным, отметьте его флажком: он попадёт в отчёт менеджеру.');
hintWrap('cards','cards','Карточки','«Помню» — карточка вернётся позже, «Не помню» — скоро. Выученные карточки дают XP, а каждые 10 — заряд для секретной игры.');
hintWrap('cmp','cmp','Сравнение','До трёх препаратов рядом: активы, текстура, эффекты и для кого. Добавляйте из карточки препарата кнопкой сравнения на нижней панели.');
hintWrap('proto','proto','Авторские протоколы','Соберите свою процедуру из шагов: препараты KLAPP и ваши средства, время на каждом этапе. Протокол запускается с таймером и прикрепляется к визиту клиента.');
hintWrap('myl','myl','Мои препараты','Добавьте средства других брендов, с которыми работаете: их можно назначать клиентам и включать в протоколы. Шпаргалки с ними выйдут без логотипа KLAPP.');
hintWrap('honors','honors','Награды','Медали — за тесты по линиям, кубки — за категории, корона — за большой тест. Ниже — коллекция линий: линия собрана, когда вы открыли все её препараты и наборы и сдали тест по ней на 75% и выше.');
hintWrap('run','run','Процедура по шагам','На каждом этапе — препарат, техника и таймер. Экран не гаснет, пока идёт процедура. «Следующий этап» — переход дальше.');
hintWrap('cclient','client','Карта клиента','Полоса у назначения показывает, сколько средства осталось. «В заказ» добавит его в список для менеджера, «Докупил» начнёт отсчёт заново.');
const WHATSNEW={'4.17':[['Для профи','В карточках ASA Peel и Niacinamide появился блок «Для профи»: разбор формулы, место в уходе и сочетания, что учесть по составу и готовая фраза для клиента. Пробуем на двух линиях — расскажите, удобно ли.'],['Ингредиенты подробнее','В «Подробнее» у каждого из 656 компонентов INCI — рассказ для косметолога.']],'4.16':[['Ингредиенты подробнее','В каталоге состава у компонентов INCI в «Подробнее» теперь рассказ для косметолога: что это, как работает, кому подходит и на что обратить внимание. Ниже — данные официальной базы ЕС, как раньше. Описаны все 656 компонентов: у активов — подробно, у технических — коротко, что делает в формуле.'],['Составы по упаковкам','Составы 1840, 957, 958 и 1958 сверены с актуальными упаковками.'],['Адвент-календарь Let it glow','Исправлен состав: вместо маски в календаре крем «День и ночь» Retinol MLP, 20 мл.']],'4.15':[['Чёткие картинки','Памятки, рекомендации и результаты тестов теперь отправляются вдвое чётче — 2160 точек по ширине. PDF — тоже. Совет: в Telegram отправляйте «как файл», в WhatsApp включайте HD — тогда мессенджер не пережмёт картинку.'],['Секретные статусы знаний','За опыт в приложении — тесты, вопрос дня, карточки — теперь открываются скрытые статусы. Какие — узнаете, когда дойдёте.'],['Мой путь','Обучение — три базовых семинара: «Профессиональные препараты», «Процедурные наборы», «Домашний уход». После аттестации — «Отправить отчёт менеджеру».']]};
function sheet(html){let m=document.getElementById('fmtm');if(m)m.remove();m=document.createElement('div');m.id='fmtm';m.className='fmtm';m.innerHTML=`<div class="fmtc" role="dialog">${html}</div>`;document.body.appendChild(m);m.addEventListener('click',e=>{if(e.target===m||e.target.closest('[data-sheetx]'))m.remove();});return m;}
function whatsNew(){const L=WHATSNEW[VERMIN];if(!L)return;sheet(`<p class="wnk">KLAPP Pro · версия __VER__</p><b class="wnt">Что нового</b><div class="wnl">${L.map(([t,d],i)=>`<div><span class="wnn">${i+1}</span><span><b>${t}</b><small>${d}</small></span></div>`).join('')}</div><button class="btn red" data-sheetx>Отлично</button>`);}
const ONB=[
 {ic:'brand',t:'KLAPP Pro',d:'Рабочий инструмент косметолога: ассортимент, клиенты и заказы — в одном приложении. Работает без интернета.',ch:['145 препаратов','13 наборов','без интернета']},
 {ic:'lines',t:'Ответ на любой вопрос',d:'Каталог, составы INCI и подбор по состоянию кожи. Поиск понимает опечатки и неправильную раскладку.',ch:['Каталог','Подбор','Поиск']},
 {ic:'cab',t:'Ведите клиентов',d:'Карта клиента, визит в три шага и назначения. Приложение само напомнит, кому из клиентов пора докупить уход.',ch:['Карта клиента','Визит','Напоминания']},
 {ic:'edu',t:'Заказывайте и растите',d:'«Мой заказ» отправит менеджеру список с артикулами. В «Академии» — «Мой путь» по программе развития KLAPP, тесты, награды и семинары студии.',ch:['Мой заказ','Мой путь','Академия']}];
function onbShow(){let o=document.getElementById('onb');if(o)o.remove();o=document.createElement('div');o.id='onb';o.className='onb';document.body.appendChild(o);let i=0;
  const fin=goto=>{const nm=(o.querySelector('#onbname')||{}).value;if(nm&&nm.trim()){QZS.name=nm.trim();qzSave();}LSset('klapp-onb',VERMIN);LSset('klapp-seen-ver',VERMIN);o.classList.add('out');setTimeout(()=>o.remove(),350);if(goto)go(goto);else render(false);};
  const draw=()=>{const last=i===ONB.length;const sl=ONB[i];
    o.innerHTML=`<div class="onbin" role="dialog" aria-label="Знакомство с приложением"><div class="onbtop"><span class="onbdots">${ONB.concat([0]).map((_,j)=>`<i class="${j===i?'on':''}"></i>`).join('')}</span>${last?'':'<button class="onbskip" data-onbskip>Пропустить</button>'}</div>
     ${last?`<div class="onbart">${I.star}</div><h2>Как к вам обращаться?</h2><p>Имя появится в заказе менеджеру и на доске почёта. Его можно изменить в настройках.</p><input id="onbname" class="onbin2" placeholder="Имя и фамилия" autocomplete="name" value="${esc(QZS.name||'')}"><div class="onbbtns"><button class="btn red" data-onbgo="client">Завести первого клиента</button><button class="btn ghost" data-onbgo="home">Сначала осмотрюсь</button></div>`
     :`<div class="onbart">${I[sl.ic]}</div><h2>${sl.t}</h2><p>${sl.d}</p><div class="onbch">${sl.ch.map(c=>`<span>${c}</span>`).join('')}</div><div class="onbbtns">${i?'<button class="btn ghost" data-onbprev>Назад</button>':''}<button class="btn red" data-onbnext>Далее</button></div>`}</div>`;};
  o.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if('onbnext' in d){i=Math.min(ONB.length,i+1);draw();buzz(6);}else if('onbprev' in d){i=Math.max(0,i-1);draw();}
    else if('onbskip' in d){i=ONB.length;draw();}
    else if(d.onbgo){fin(d.onbgo==='client'?{tab:'cab',view:'cedit'}:null);}});
  let x0=null;o.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;},{passive:true});
  o.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>60){if(dx<0&&i<ONB.length)i++;else if(dx>0&&i>0)i--;draw();}},{passive:true});
  draw();}
function firstRun(){if(accStart(firstRun))return;if(isDemo())return;const used=CAB.clients.length||QZS.att.length||RECENT.length||ORD.items.length||Object.keys(DQ.days||{}).length;
  if(!LS('klapp-onb','')){if(used){LSset('klapp-onb',VERMIN);}else{onbShow();return;}}
  if(LS('klapp-seen-ver','')!==VERMIN){LSset('klapp-seen-ver',VERMIN);if(used)whatsNew();}}
VIEWS.settings=function(){setTop('Настройки',true);
  if(isDemo())return `<section class="intro"><h1>Настройки</h1><p class="verline">KLAPP Pro · версия __VER__</p></section>${accSettings()}${lookHTML()}${fontHTML()}`;
  return `<section class="intro"><h1>Настройки</h1><p>Имя, менеджер, контакты для клиентов, оформление и помощь.</p><p class="verline">KLAPP Pro · версия __VER__${window.__OTA&&window.__OTA.on?' · обновлена по сети (в APK — '+esc(window.__OTA.base||'')+')':''}${typeof CDATE_ON!=='undefined'&&CDATE_ON?' · база от '+esc(cDate(CDATE_ON)):''}</p></section>
  ${accSettings()}<div class="grp">Профиль</div><label class="vf" style="padding:0 20px"><span>Как к вам обращаться</span><input id="setname" value="${esc(QZS.name||'')}" placeholder="Имя и фамилия" autocomplete="name"></label><p class="snote" style="padding:2px 20px 0">Имя появится в заказе менеджеру и на доске почёта.</p>
  ${settings39()}
  ${lookHTML()}${fontHTML()}${contentHTML()}
  <div class="grp">Помощь</div>
  <button class="row" data-open="help"><span class="tx"><span class="nm">Как пользоваться</span><span class="sb">Короткие ответы на частые вопросы</span></span>${I.go}</button>
  <button class="row" data-onb><span class="tx"><span class="nm">Знакомство с приложением</span><span class="sb">Четыре экрана о главном</span></span>${I.go}</button>
  ${WHATSNEW[VERMIN]?`<button class="row" data-wnew><span class="tx"><span class="nm">Что нового в версии __VER__</span><span class="sb">Главные изменения</span></span>${I.go}</button>`:''}
  <button class="row" data-hreset><span class="tx"><span class="nm">Вернуть подсказки</span><span class="sb">Снова показать объяснения в разделах</span></span>${I.go}</button>
  <div class="grp">Сообщество и бренд</div>${tgLine()}
  <button class="row" data-am2="brand"><span class="tx"><span class="nm">О бренде KLAPP</span><span class="sb">История, философия, контакты</span></span>${I.go}</button>
  <p class="foot">KLAPP Pro · версия __VER__</p>`;};
const HELP=[
 ['Как завести клиента и провести визит','Кабинет → «Новый клиент» → имя и тип кожи → «Сохранить». В карте клиента — «Визит и диагностика»: три шага — состояние кожи, процедура, домашний уход. Обязательно только состояние кожи, остальное по желанию.'],
 ['Как приложение напоминает о докупке','Назначение знает норму расхода средства и считает, когда оно закончится. За несколько дней до конца клиент появится в списке «Пора напомнить» в Кабинете, а на телефон в 10:00 придёт уведомление.'],
 ['Как отправить заказ менеджеру','Нажмите «В заказ» в карточке препарата или набора либо в напоминании. Откройте «Мой заказ» (на главной или в Кабинете), поправьте количество, добавьте комментарий и нажмите «Отправить менеджеру» — выберите мессенджер.'],
 ['Как подобрать уход клиенту','Вкладка «Подбор»: выберите, что подбираете, — домашний уход, процедуру, набор или схему. Внизу — подбор по состоянию кожи. В визите рекомендации подбираются сами по отмеченным состояниям.'],
 ['Как отправить клиенту шпаргалку','В карте клиента — «Шпаргалка по уходу клиенту». Выберите картинку или PDF и мессенджер. В шпаргалке — фото средств, артикулы и когда наносить.'],
 ['Как добавить препарат другого бренда','Кабинет → «Мои препараты» → «Добавить препарат». Обязательно только название; объём и расход нужны, чтобы приложение напомнило о докупке. Свой препарат появится при выборе назначения, в шаге «Мой препарат» авторского протокола и в отдельных препаратах визита. Если в назначениях есть препараты других брендов, шпаргалка клиенту выходит без логотипа KLAPP — от вашего имени и салона.'],
 ['Как перенести данные на новый телефон','Кабинет → «Резервная копия» → «Сохранить копию». На новом телефоне — «Загрузить из файла». В копию входят клиенты, протоколы, свои схемы, заказ, «Мой путь», результаты обучения, ваши контакты для клиентов и фото.'],
 ['Как обновляется база препаратов','Если есть интернет, приложение само проверяет обновления и показывает на главной «Обновление базы готово». Проверить вручную — в Настройках → «Проверить обновления».'],
 ['Что такое код доступа','Код выдаёт менеджер KLAPP — обычно на 3 месяца. В нём ваше имя и ступень программы развития. Без кода открыты только линии и карточки препаратов. Новый код: Настройки → «Ввести новый код» — вставьте сообщение менеджера целиком.'],
 ['Как растёт статус','Статус — ступень программы развития KLAPP: Новичок, Специалист, Профессионал, Эксперт. Её присваивает менеджер и указывает в коде доступа. Условия следующей ступени — в Академии → «Мой путь»: оборот за квартал, обучение и аттестация.'],
 ['Как сдать аттестацию','Академия → «Мой путь» → «Пройти аттестацию»: 30, 40 или 50 вопросов по всему ассортименту, зачёт — от 80%, засчитывается лучший результат. На экране результата — «Отправить отчёт менеджеру».'],
 ['Как собрать свою схему','Подбор → Схемы → «Мои» → «Создать свою схему». Или в любой готовой схеме — «Сделать своей». Своя схема отправляется клиенту и добавляется в заказ, как готовая.'],
 ['Опыт и награды','Опыт знаний дают тесты, вопрос дня, карточки и открытые линии — за большой опыт открываются секретные статусы. Медали — за тесты по линиям, кубки — за категории, корона — за большой тест. Всё видно в «Академии» → «Награды».'],
 ['Как установить на iPhone','Откройте сайт приложения в Safari → «Поделиться» → «На экран „Домой“». Приложение откроется как обычное и будет работать без интернета.']];
VIEWS.help=function(){setTop('Как пользоваться',true);
  return `<section class="intro"><h1>Как пользоваться</h1><p>Короткие ответы на частые вопросы. Нажмите на вопрос, чтобы раскрыть ответ.</p></section>
  ${HELP.map(([q,a])=>`<details class="qdl"><summary>${q}${I.plus}</summary><p class="snote" style="padding:0 20px 14px">${a}</p></details>`).join('')}
  <div class="cbtns" style="padding-top:16px"><button class="btn ghost sm" data-onb>Показать знакомство</button></div>`;};
function v38Click(d,b){
  if(d.hint){HINTS[d.hint]=1;LSset('klapp-hints',HINTS);const el=b.closest('.hint');if(el){el.classList.add('out');setTimeout(()=>el.remove(),250);}return true;}
  if('hreset' in d){HINTS={};LSset('klapp-hints',HINTS);toast('Подсказки снова появятся в разделах');return true;}
  if('onb' in d){onbShow();return true;}
  if('wnew' in d){whatsNew();return true;}
  return false;}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='setname'){QZS.name=e.target.value.trim();qzSave();toast('Имя сохранено');}});

