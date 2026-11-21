/* 4.56: «Обучение команды» (решение 18.11) — для менеджеров (до 10 человек), куратор видит раздел для проверки.
   Три трека: 1 «Адаптация» (2 недели: уроки + итоговый тест), 2 «Продукт в глубину» (три больших теста приложения),
   3 «Продажи и сервис» (уроки + итоговый тест); раз в месяц — аттестация (главный тест). Засчитано — от 80%.
   Итоги уходят куратору через статистику: событие «обучение» → лист «Команда» в таблице статистики (формулы, без сервера).
   Хранение — LS klapp-team {start, les:{id:1}, q:{t1,t3}} (лучшие %), тесты трека 2 и аттестация — в QZS.att, как обычные тесты. */
const TEAM_PASS=80;
let TEAM=LS('klapp-team',{start:'',les:{},q:{}});if(!TEAM||typeof TEAM!=='object')TEAM={start:'',les:{},q:{}};TEAM.les=TEAM.les||{};TEAM.q=TEAM.q||{};
const teamSave=()=>LSset('klapp-team',TEAM);
const teamOk=()=>{try{const r=accRole();return r==='m'||r==='p'||isCurator();}catch(e){return false;}};   /* 4.65: и партнёр — пилот «Школы менеджера» */
const TEAM_L={
 t1:[{id:'a1',t:'Бренд KLAPP',d:'Откройте «Бренд» в Академии: история, философия и принципы KLAPP Skin Care Science. Это то, что вы рассказываете косметологу при первой встрече.',go:{tab:'academy',view:'academy',am:'brand'},b:'Открыть «Бренд»'},
  {id:'a2',t:'Как устроен ассортимент',d:'Каталог: линии, а в каждой — профессиональные препараты, процедурные наборы и домашний уход. Пролистайте 3–4 линии целиком: для чего линия, какие в ней препараты, какой набор.',go:{tab:'catalog',view:'catalog'},b:'Открыть каталог'},
  {id:'a3',t:'Программа развития косметологов',d:'Четыре ступени по квартальному обороту: «Новичок» — от 45 000 ₽ (вступление — стартовая закупка от 10 000 ₽), «Специалист» — 90 000 ₽, «Профессионал» — 170 000 ₽, «Эксперт» — 240 000 ₽, плюс тестирование или обучение. У каждой ступени — свои привилегии.',go:{tab:'academy',view:'academy',am:'path'},b:'Открыть программу'},
  {id:'a4',t:'Кабинет менеджера',d:'База косметологов, «Неделя менеджера» (кому написать), «Принять заказ» из мессенджера, «Ждут поступления», «Отчёт за месяц». Короткие ответы — в «Как пользоваться».',go:{view:'help'},b:'Открыть «Как пользоваться»'}],
 t3:[{id:'s1',t:'Знать своего косметолога',d:'Карточка косметолога: ступень, цель квартала, дни рождения, когда была закупка. «Неделя менеджера» каждый день подсказывает, кому написать: день рождения, скоро закупка, близко к ступени, давно без связи.'},
  {id:'s2',t:'Заказ без потерь',d:'Заказ из «Моего заказа» косметолога вставляется целиком: «Принять заказ» → «Разобрать», впишите сумму. Нет на складе — сразу предложите замену и отметьте косметолога в «Ждут» у препарата.'},
  {id:'s3',t:'Сервис после заказа',d:'Поступило то, что ждали, — на главной «Поступило»: напишите каждому одной кнопкой. Зовите на семинары — анонс делается в приложении, после семинара — сертификат участникам.'},
  {id:'s4',t:'Разговор о ступени',d:'Калькулятор в заказе показывает, сколько осталось до следующей ступени. Говорите о привилегиях ступени, а не о сумме: что косметолог получит — подарок, обучение, скидку, промобонус.'}]};
/* итоговые тесты треков 1 и 3: [вопрос, варианты, номер верного] — по материалам приложения */
const TEAM_Q={
 t1:[['С какого квартального оборота косметолог становится «Специалистом»?',['45 000 ₽','90 000 ₽','170 000 ₽','240 000 ₽'],1],
  ['Какая стартовая закупка нужна для вступления в программу?',['От 5 000 ₽','От 10 000 ₽','От 45 000 ₽','Без закупки'],1],
  ['Сколько ступеней в программе развития KLAPP?',['Три','Четыре','Пять','Шесть'],1],
  ['Как быстрее всего принять заказ косметолога из мессенджера?',['Переписать позиции вручную','Скопировать сообщение целиком → «Принять заказ» → «Разобрать»','Попросить прислать фото','Переслать заказ куратору'],1],
  ['Что подсказывает «Неделя менеджера»?',['Расписание семинаров','Кому написать: дни рождения, скоро закупка, близко к ступени, давно без связи','Остатки на складе','Новинки бренда'],1],
  ['Что есть в каждой линии каталога?',['Только домашний уход','Профессиональные препараты, процедурные наборы и домашний уход','Только наборы','Только сыворотки'],1],
  ['Оборот «Эксперта» за квартал —',['от 170 000 ₽','от 200 000 ₽','от 240 000 ₽','от 300 000 ₽'],2],
  ['Где хранится база косметологов менеджера?',['На сервере KLAPP','Только на этом телефоне — раз в неделю сохраняйте копию','В Telegram','У куратора'],1]],
 t3:[['Препарата нет на складе. Что делаем?',['Ждём, пока косметолог сам спросит','Предлагаем замену и отмечаем косметолога в «Ждут»','Удаляем позицию молча','Отменяем весь заказ'],1],
  ['Препарат поступил. Как сообщить тем, кто ждал?',['Никак — увидят сами','На главной «Поступило» — написать каждому одной кнопкой','Разослать общий пост','Позвонить куратору'],1],
  ['О чём говорить, когда до ступени осталось немного?',['Только о сумме закупки','О привилегиях: подарок, обучение, скидка, промобонус','Ни о чём','О ценах конкурентов'],1],
  ['Где увидеть, сколько косметологу осталось до следующей ступени?',['Калькулятор в заказе','Только в учёте KLAPP','В настройках','Нигде'],0],
  ['Косметолог давно не выходил на связь. Где это подсветится?',['В «Неделе менеджера»','В каталоге','В тестах','В настройках'],0],
  ['Как сделать анонс семинара?',['Попросить дизайнера','Главная → «Анонс семинара»: PNG для сторис или PDF','Только текстом','Анонсы делает куратор'],1],
  ['Как получить код доступа для нового косметолога?',['Сгенерировать самому','Кабинет → «Заявка на код доступа» — заявка уйдёт куратору','Код не нужен','Взять код другого косметолога'],1],
  ['Что отправить участникам после семинара?',['Ничего','Сертификат из приложения','Счёт','Каталог в PDF'],1]]};
const teamBest=sc=>{try{const L=QZS.att.filter(a=>a.scope===sc).map(a=>a.pct);return L.length?Math.max(...L):null;}catch(e){return null;}};
const teamMonthBest=()=>{const m=todayS().slice(0,7);try{const L=QZS.att.filter(a=>a.scope==='global'&&new Date(a.ts).toISOString().slice(0,7)===m).map(a=>a.pct);return L.length?Math.max(...L):null;}catch(e){return null;}};
const T2S=[['cat:pro','Профессиональные препараты'],['cat:kit','Процедурные наборы'],['cat:home','Домашний уход']];
const teamPassed=t=>t==='t2'?T2S.every(([sc])=>(teamBest(sc)||0)>=TEAM_PASS):(TEAM.q[t]||0)>=TEAM_PASS;
const teamLesDone=t=>TEAM_L[t].filter(l=>TEAM.les[l.id]).length;
function teamTrack(n,t,title,sub,body,open){const done=teamPassed(t);
  return `<details class="tmt"${open?' open':''}><summary><span class="tmn${done?' ok':''}">${done?'✓':n}</span><span class="tx"><b>${title}</b><small>${sub}</small></span>${I.go}</summary><div class="tmb">${body}</div></details>`;}
function teamLessons(t){return TEAM_L[t].map(l=>`<div class="tml"><div class="tx"><b>${l.t}</b><p>${l.d}</p></div><div class="tmlb">${l.go?`<button class="btn ghost sm" data-teamgo="${t}|${l.id}">${l.b}</button>`:''}<button class="btn ${TEAM.les[l.id]?'ghost':'red'} sm" data-teamles="${l.id}">${TEAM.les[l.id]?'Изучено ✓':'Изучил(а)'}</button></div></div>`).join('');}
VIEWS.crew=function(s){if(!TEAM.start){TEAM.start=todayS();teamSave();}
  const p1=teamPassed('t1'),dl=addD(TEAM.start,14),left=dDiff(todayS(),dl);
  const warn=statOn()?'':`<div class="tmw"><b>Включите статистику</b><span>Без неё итоги тестов не увидит куратор. Данные клиентов не передаются.</span><button class="btn red sm" data-statset="1">Разрешить отправку</button></div>`;
  const q=(t)=>{const b=TEAM.q[t];return `<button class="btn ${b!=null&&b>=TEAM_PASS?'ghost':'red'}" data-qstart="team:${t}">${b==null?'Итоговый тест':'Итоговый тест · лучший '+b+'%'}</button>`;};
  const t1=teamTrack(1,'t1','Адаптация · 2 недели',p1?'пройден':`уроки ${teamLesDone('t1')} из 4 · ${left>=0?'осталось '+left+' '+plural(left,'день','дня','дней'):'срок прошёл'}`,teamLessons('t1')+q('t1'),!p1);
  const t2b=T2S.map(([sc,n])=>{const b=teamBest(sc);return `<button class="qcard" data-qstart="${sc}"${p1?'':' disabled'}><span class="tx"><span class="nm">${n}</span><span class="sb">большой тест · засчитано от ${TEAM_PASS}%</span></span><span class="qbest${b===null?' none':''}">${b===null?'—':b+'%'}</span></button>`;}).join('');
  const t2=teamTrack(2,'t2','Продукт в глубину',p1?T2S.filter(([sc])=>(teamBest(sc)||0)>=TEAM_PASS).length+' из 3 тестов засчитано':'откроется после «Адаптации»',t2b,p1&&!teamPassed('t2'));
  const t3=teamTrack(3,'t3','Продажи и сервис',p1?`уроки ${teamLesDone('t3')} из 4`:'откроется после «Адаптации»',p1?teamLessons('t3')+q('t3'):'<p class="snote" style="padding:0 4px">Сначала пройдите «Адаптацию».</p>',p1&&teamPassed('t2')&&!teamPassed('t3'));
  const mb=teamMonthBest(),mn=new Date().toLocaleDateString('ru-RU',{month:'long'});
  const att=`<div class="tma"><div class="tx"><b>Аттестация · ${mn}</b><small>главный тест по ассортименту · ${mb==null?'ещё не пройдена':mb>=TEAM_PASS?'сдана, '+mb+'%':'лучший '+mb+'% — нужно '+TEAM_PASS+'%'}</small></div><button class="btn ${mb!=null&&mb>=TEAM_PASS?'ghost':'red'} sm" data-qstart="global">${mb==null?'Пройти':'Ещё раз'}</button></div>`;
  return `<section class="intro"><p class="kick" style="color:var(--red)">Для команды KLAPP</p><h1>Обучение команды</h1><p>Три трека по порядку и аттестация раз в месяц. Тест засчитан от ${TEAM_PASS}%. Итоги видит куратор.</p></section>${warn}${t1}${t2}${t3}${att}`;};
/* итоговый тест трека: все вопросы на одном экране, варианты перемешаны */
let TEAMQ=null;
VIEWS.crewq=function(s){const t=s.t==='t3'?'t3':'t1';setTop(t==='t1'?'Адаптация · итоговый тест':'Продажи и сервис · итоговый тест',true);
  if(!TEAMQ||TEAMQ.t!==t||s.fresh){TEAMQ={t,qs:TEAM_Q[t].map(([q,o,c])=>{const ord=o.map((_,i)=>i).sort(()=>Math.random()-.5);return {q,o:ord.map(i=>o[i]),c:ord.indexOf(c)};}),a:{},done:false};}
  const Q=TEAMQ,sc=Q.done?Math.round(100*Q.qs.filter((x,i)=>Q.a[i]===x.c).length/Q.qs.length):null;
  return `<section class="intro"><h1>${Q.done?sc+'%':'Итоговый тест'}</h1><p>${Q.done?(sc>=TEAM_PASS?'Засчитано — итог уйдёт куратору.':'Нужно '+TEAM_PASS+'% — посмотрите ошибки и пройдите ещё раз.'):Q.qs.length+' вопросов. Засчитано от '+TEAM_PASS+'%.'}</p></section>
   ${Q.qs.map((x,i)=>`<div class="tmq"><p><b>${i+1}.</b> ${esc(x.q)}</p>${x.o.map((o,j)=>{const cls=Q.done?(j===x.c?' ok':Q.a[i]===j?' no':''):(Q.a[i]===j?' on':'');return `<button class="tmo${cls}" data-teama="${i}|${j}"${Q.done?' disabled':''}>${esc(o)}</button>`;}).join('')}</div>`).join('')}
   <div class="cbtns" style="padding:12px 20px 24px">${Q.done?`<button class="btn red" data-teamq="${t}">Пройти ещё раз</button><button class="btn ghost" data-teamback>К трекам</button>`:`<button class="btn red" data-teamfin>Проверить</button>`}</div>`;};
function teamEv(d){try{statEv('обучение',d);statSend();}catch(e){}}
/* тесты трека 2 и аттестация — из обычных тестов приложения: дублируем итог событием «обучение» */
{const _s=statEv;statEv=function(t,d){_s(t,d);try{if(t!=='тест'||!teamOk())return;const m=/^(.*) · (\d+)%$/.exec(String(d||''));if(!m)return;const pc=+m[2],ok=pc>=TEAM_PASS?'сдано':'не сдано';
  const T=T2S.find(([,n])=>n===m[1]);if(T)_s('обучение',`Т2 · ${T[1]} · ${pc}% · ${ok}`);
  else if(m[1]==='Адаптация · итоговый тест'||m[1]==='Продажи и сервис · итоговый тест'){const t=m[1][0]==='А'?'t1':'t3';TEAM.q[t]=Math.max(TEAM.q[t]||0,pc);teamSave();_s('обучение',`${t==='t1'?'Т1 · Адаптация':'Т3 · Продажи и сервис'} · ${pc}% · ${ok}`);}else if(m[1]==='Глобальный тест по ассортименту')_s('обучение',`Аттестация · ${todayS().slice(0,7)} · ${pc}% · ${ok}`);}catch(e){}};}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-teamles],[data-teamgo],[data-teamq],[data-teama],[data-teamfin],[data-teamback]');if(!b)return;e.preventDefault();const d=b.dataset;
  if('teamback' in d){TEAMQ=null;go({tab:'academy',view:'academy',am:'crew'});return;}   /* 4.58: «К трекам» не срабатывала */
  if(d.teamles){TEAM.les[d.teamles]=TEAM.les[d.teamles]?0:1;teamSave();if(TEAM.les[d.teamles])teamEv('урок · '+d.teamles);render(false);return;}
  if(d.teamgo){const [t,id]=d.teamgo.split('|'),l=TEAM_L[t].find(x=>x.id===id);if(l&&l.go)go(l.go);return;}
  if(d.teamq){const b2=document.createElement('button');b2.dataset.qstart='team:'+d.teamq;document.body.appendChild(b2);b2.click();b2.remove();return;}   /* 4.62: старая кнопка → общий движок тестов */
  if(d.teama&&TEAMQ&&!TEAMQ.done){const [i,j]=d.teama.split('|').map(Number);TEAMQ.a[i]=j;const y=main.scrollTop;render(false);main.scrollTop=y;return;}
  if('teamfin' in d&&TEAMQ){const n=TEAMQ.qs.length;if(Object.keys(TEAMQ.a).length<n){toast('Ответьте на все вопросы');return;}
    TEAMQ.done=true;const sc=Math.round(100*TEAMQ.qs.filter((x,i)=>TEAMQ.a[i]===x.c).length/n),t=TEAMQ.t;TEAM.q[t]=Math.max(TEAM.q[t]||0,sc);teamSave();
    teamEv(`${t==='t1'?'Т1 · Адаптация':'Т3 · Продажи и сервис'} · ${sc}% · ${sc>=TEAM_PASS?'сдано':'не сдано'}`);render(false);main.scrollTop=0;return;}
},true);
window.__klappTeam={ok:teamOk,passed:teamPassed,q:TEAM_Q,set:(o)=>{Object.assign(TEAM,o);teamSave();}};
