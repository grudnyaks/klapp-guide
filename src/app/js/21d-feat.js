/* ---------- 4.90: постепенное открытие функций для косметолога («обновления»), решение Сергея 22.11 ----------
   Касается роли «косметолог» (в программе и без неё) и пробного режима. Остальные роли видят всё.
   Порядок — FEAT_ORDER; сколько уже открыто — D.feat.stage в data3.json (0 — все девять ступеней скрыты).
   Stage 3 открывает cards и honors одним пакетом: награды — псевдоним той же ступени, а не отдельный будущий этап.
   Следующие этапы по решению Сергея 06.12.2026: 4 — дизайны, 5 — игра, 6 — сторис, 7 — рилс, 8 — режим процедуры, 9 — своя схема.
   Открыть следующую: stage +1 в data3.json, запись в «Что нового», выпуск новой версии. Даты не привязаны — старт объявляет Сергей. */
const FEAT_ORDER=['cmp','cal','cards','themes','game','story','reel','run','mysch'];
const FEAT_NAME={cmp:'Сравнение препаратов',cal:'Календарь',cards:'Карточки повторения',mysch:'Своя схема',story:'Сторис',reel:'Рилс',honors:'Награды',run:'Режим процедуры',game:'Игра «Стакан»',themes:'Дизайны оформления'};
/* по этим словам прячем строки «Что нового» и «Как пользоваться», пока функция закрыта */
const FEAT_RX={cmp:/сравн/i,cal:/календар|в календарь/i,cards:/карточк[аи] повтор|карточ[еки]+ на сегодня|выученн|«Карточки»/i,mysch:/сво[яюей]+ схем|«Мои»|сделать своей/i,
  story:/сторис/i,reel:/рилс/i,honors:/наград|медал|кубк|доска почёта/i,run:/режим[а-я]* процедур|таймер/i,game:/игр|«Стакан»|заряд/i,themes:/«Иней»|«Вишня»|«Аврора»|«Облако»|«Стекло»|дизайн[ыа]? оформлен|темы оформлен/i};
const featStage=()=>{let n=0;try{n=+((D.feat&&D.feat.stage)||0);const q=localStorage.getItem('klapp-featqa');if(q!==null)n=+q;}catch(e){}return n>0?Math.min(n,FEAT_ORDER.length):0;};
const featCos=()=>{try{const r=accRole();return r==='c'||r==='';}catch(e){return false;}};
function featOn(k){if(!featCos())return true;if(k==='honors')k='cards';const i=FEAT_ORDER.indexOf(k);return i<0||i<featStage();}
const featText=t=>!featCos()||Object.keys(FEAT_RX).every(k=>featOn(k)||!FEAT_RX[k].test(String(t||'')));
function featApply(){try{document.documentElement.setAttribute('data-fh',FEAT_ORDER.filter(k=>!featOn(k)).join(' '));}catch(e){}}
/* закрытые экраны — на главную (ссылка из старого сообщения, «назад» и т. п.) */
[['cmp','cmp'],['cmpadd','cmp'],['run','run'],['mysch','mysch']].forEach(([v,k])=>{const f=VIEWS[v];if(!f)return;VIEWS[v]=function(s){if(!featOn(k)){state={tab:'home',view:'home'};return VIEWS.home.call(this,state);}return f.apply(this,arguments);};});
(f=>{VIEWS.academy=function(s){if(s&&((s.am==='cards'&&!featOn('cards'))||((s.am==='honors'||s.am==='coll')&&!featOn('honors'))))s=Object.assign({},s,{am:'tests'});return f.call(this,s);};})(VIEWS.academy);
/* дизайн: пока закрыто — только «Классика» (светлая и тёмная тема остаются) */
setTimeout(()=>{try{if(!featOn('themes')&&typeof UIX!=='undefined'&&UIX!=='classic')setLook(null,'classic');}catch(e){}},0);
window.__klappFeat={order:FEAT_ORDER,stage:featStage,on:featOn,text:featText};
