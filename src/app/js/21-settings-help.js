/* ---------- 3.8: знакомство, «Что нового», подсказки, настройки, помощь ---------- */
const VERMIN='__VER__'.split('.').slice(0,2).join('.');
let HINTS=LS('klapp-hints',{});
function hint(id,title,text){if(HINTS[id])return '';return `<div class="hint" data-hintbox="${id}"><span class="hic">${I.bulb}</span><span class="tx"><b>${title}</b><span>${text}</span></span><button class="hx" data-hint="${id}">Понятно</button></div>`;}
function hintWrap(view,id,title,text){const f=VIEWS[view];VIEWS[view]=function(s){const h=f.apply(this,arguments);return hint(id,title,text)+h;};}
hintWrap('catalog','catalog','Каталог','Линии от A до X, активы и состав INCI. Буквы на ленте — быстрый переход к линии. Звезда в карточке добавляет препарат в избранное.');
hintWrap('pick','pick','Как устроен подбор','Начните с того, что беспокоит клиента: отметьте состояния — получите уход домой и процедуры. Вкладки сверху — подбор по линиям, кабинету, наборам и схемам.');
hintWrap('order','order','Мой заказ','Добавляйте позиции из карточек, наборов и напоминаний. «Отправить менеджеру» соберёт одно сообщение с артикулами и количеством.');
hintWrap('cclient','client','Карта клиента','Полоса у назначения показывает, сколько средства осталось. «В заказ» добавит его в список для менеджера, «Докупил» начнёт отсчёт заново.');
const WHATSNEW={'4.6':[['В Гиде появился секрет','Подсказка: ищите там, где начинается история бренда. И не торопитесь — секрет любит тех, кто задерживается.']],'4.3':[['Быстрый повторный визит','В карте клиента — «Повторить прошлый визит»: всё заполнено как в прошлый раз, меняете только то, что поменялось. Полминуты вместо нескольких минут.'],['Карта клиента — главное сверху','Последний визит, номер процедуры в курсе, что назначено домой и когда закончится, аллергии и противопоказания — на одном экране.'],['Пора пригласить','Если клиент проходит курс процедурного набора, приложение само посчитает дату следующей процедуры, напомнит утром и подготовит текст приглашения.']],'4.2':[['Обновления без переустановки','С этой версии приложение на Android обновляется по сети. Когда выйдет новая версия, появится плашка «Обновление загружено — Перезапустить». Устанавливать APK заново почти никогда не понадобится.'],['Надёжно','Каждое обновление подписано и проверяется на телефоне. Если новая версия вдруг не запустится, приложение само вернётся к предыдущей.']],'4.0':[['Процедура Cell Pro','У наборов Balancing, Firming и Lifting появился режим процедуры: пилинг, авторский массаж 30 минут, маска и крем — с таймерами.'],['Тесты точнее','Вопросы переписаны без ошибок в падежах, ответы про активы — без обрывков фраз.'],['Поиск','Пустой поиск снова аккуратный: подсказки переносятся и не уезжают за край.'],['Надёжнее обновления','Каждая версия теперь проходит автоматические проверки перед выпуском — меньше сюрпризов после обновления.']],'3.11':[['Моя рекомендация','В карточке домашнего средства, процедурного набора и набора Let it glow — «Поделиться»: фирменная карточка клиенту картинкой или PDF, с вашим комментарием.'],['Ваше фото','В Настройках можно добавить своё фото — оно появится рядом с контактами в рекомендации, шпаргалке и результате теста.'],['Разделы под рукой','Подразделы вверху остаются на месте при прокрутке, а листать их можно свайпом влево и вправо.'],['Что уже смотрели','Просмотренные карточки отмечены красной чертой, а рамка линии в каталоге заполняется по кругу — как циферблат.']],'3.10':[['Заказ через MAX','В настройках «Мой менеджер» теперь можно выбрать MAX — рядом с WhatsApp и Telegram.']],'3.9':[['Копия клиентов под защитой','Раз в неделю приложение напомнит сохранить копию — в Google Диск, iCloud или Telegram.'],['Заказ в одно касание','Укажите менеджера в настройках — заказ уйдёт ему сразу в WhatsApp или Telegram.'],['Ваши контакты в шпаргалке','Салон, телефон и соцсети — внизу шпаргалки и итогов визита.'],['Подбор от состояния кожи','Отметьте, что беспокоит клиента, — получите уход домой и процедуры в кабинете.'],['Быстрее запуск','Приложение стало легче и открывается быстрее.']],'3.8':[['Академия — в нижнем меню','Тесты, карточки, награды и семинары теперь в одно касание.'],['Спокойная главная','Сверху — быстрые действия и то, что важно сегодня. Остальное — на своих местах.'],['Настройки за шестерёнкой','Тема, дизайн, размер текста, имя и обновления базы — в одном месте.'],['«Как пользоваться»','Короткие ответы на частые вопросы — в настройках.'],['Подсказки','При первом входе в раздел приложение коротко объяснит, что здесь к чему.']]};
function sheet(html){let m=document.getElementById('fmtm');if(m)m.remove();m=document.createElement('div');m.id='fmtm';m.className='fmtm';m.innerHTML=`<div class="fmtc" role="dialog">${html}</div>`;document.body.appendChild(m);m.addEventListener('click',e=>{if(e.target===m||e.target.closest('[data-sheetx]'))m.remove();});return m;}
function whatsNew(){const L=WHATSNEW[VERMIN];if(!L)return;sheet(`<p class="wnk">KLAPP Гид · версия __VER__</p><b class="wnt">Что нового</b><div class="wnl">${L.map(([t,d],i)=>`<div><span class="wnn">${i+1}</span><span><b>${t}</b><small>${d}</small></span></div>`).join('')}</div><button class="btn red" data-sheetx>Отлично</button>`);}
const ONB=[
 {ic:'brand',t:'KLAPP Гид',d:'Рабочий инструмент косметолога: ассортимент, клиенты и заказы — в одном приложении. Работает без интернета.',ch:['145 препаратов','13 наборов','без интернета']},
 {ic:'lines',t:'Ответ на любой вопрос',d:'Каталог, составы INCI и подбор по состоянию кожи. Поиск понимает опечатки и неправильную раскладку.',ch:['Каталог','Подбор','Поиск']},
 {ic:'cab',t:'Ведите клиентов',d:'Карта клиента, визит в три шага и назначения. Приложение само напомнит, кому из клиентов пора докупить уход.',ch:['Карта клиента','Визит','Напоминания']},
 {ic:'edu',t:'Заказывайте и растите',d:'«Мой заказ» отправит менеджеру список с артикулами. В «Академии» — тесты, награды и семинары студии.',ch:['Мой заказ','Академия','Награды']}];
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
function firstRun(){const used=CAB.clients.length||QZS.att.length||RECENT.length||ORD.items.length||Object.keys(DQ.days||{}).length;
  if(!LS('klapp-onb','')){if(used){LSset('klapp-onb',VERMIN);}else{onbShow();return;}}
  if(LS('klapp-seen-ver','')!==VERMIN){LSset('klapp-seen-ver',VERMIN);if(used)whatsNew();}}
VIEWS.settings=function(){setTop('Настройки',true);
  return `<section class="intro"><h1>Настройки</h1><p>Имя, менеджер, контакты для клиентов, оформление и помощь.</p><p class="verline">KLAPP Гид · версия __VER__${window.__OTA&&window.__OTA.on?' · обновлена по сети (в APK — '+esc(window.__OTA.base||'')+')':''}${typeof CDATE_ON!=='undefined'&&CDATE_ON?' · база от '+esc(cDate(CDATE_ON)):''}</p></section>
  <div class="grp">Профиль</div><label class="vf" style="padding:0 20px"><span>Как к вам обращаться</span><input id="setname" value="${esc(QZS.name||'')}" placeholder="Имя и фамилия" autocomplete="name"></label><p class="snote" style="padding:2px 20px 0">Имя появится в заказе менеджеру и на доске почёта.</p>
  ${settings39()}
  ${lookHTML()}${fontHTML()}${contentHTML()}
  <div class="grp">Помощь</div>
  <button class="row" data-open="help"><span class="tx"><span class="nm">Как пользоваться</span><span class="sb">Короткие ответы на частые вопросы</span></span>${I.go}</button>
  <button class="row" data-onb><span class="tx"><span class="nm">Знакомство с приложением</span><span class="sb">Четыре экрана о главном</span></span>${I.go}</button>
  ${WHATSNEW[VERMIN]?`<button class="row" data-wnew><span class="tx"><span class="nm">Что нового в версии __VER__</span><span class="sb">Главные изменения</span></span>${I.go}</button>`:''}
  <button class="row" data-hreset><span class="tx"><span class="nm">Вернуть подсказки</span><span class="sb">Снова показать объяснения в разделах</span></span>${I.go}</button>
  <div class="grp">Сообщество и бренд</div>${tgLine()}
  <button class="row" data-am2="brand"><span class="tx"><span class="nm">О бренде KLAPP</span><span class="sb">История, философия, контакты</span></span>${I.go}</button>
  <p class="foot">KLAPP Гид · версия __VER__ · Beauty Alliance</p>`;};
const HELP=[
 ['Как завести клиента и провести визит','Кабинет → «Новый клиент» → имя и тип кожи → «Сохранить». В карте клиента — «Визит и диагностика»: три шага — состояние кожи, процедура, домашний уход. Обязательно только состояние кожи, остальное по желанию.'],
 ['Как приложение напоминает о докупке','Назначение знает норму расхода средства и считает, когда оно закончится. За несколько дней до конца клиент появится в списке «Пора напомнить» в Кабинете, а в приложении на телефоне придёт уведомление в 10:00.'],
 ['Как отправить заказ менеджеру','Нажмите «В заказ» в карточке препарата, наборе или напоминании. Откройте «Мой заказ» (на главной или в Кабинете), поправьте количество, добавьте комментарий и нажмите «Отправить менеджеру» — выберите мессенджер.'],
 ['Как подобрать уход клиенту','Вкладка «Подбор»: выберите, что подбираете, — домашний уход, процедуру, набор или схему. Внизу — подбор по состоянию кожи. В визите рекомендации подбираются сами по отмеченным состояниям.'],
 ['Как отправить клиенту шпаргалку','В карте клиента — «Шпаргалка по уходу клиенту». Выберите картинку или PDF и мессенджер. В шпаргалке — фото средств, артикулы и когда наносить.'],
 ['Как перенести данные на новый телефон','Кабинет → «Резервная копия» → «Сохранить копию». На новом телефоне — «Восстановить из копии». В копию входят клиенты, протоколы, заказ, результаты обучения, ваши контакты для клиентов и фото.'],
 ['Как обновляется база препаратов','Если есть интернет, приложение само проверяет обновления и показывает на главной «Обновление базы готово». Проверить вручную — в Настройках → «Проверить обновления».'],
 ['Как растут уровень и награды','Опыт дают тесты, вопрос дня, карточки и открытые линии. Медали — за тесты по линиям, кубки — за категории, корона — за большой тест. Всё видно в «Академии» → «Награды».'],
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

