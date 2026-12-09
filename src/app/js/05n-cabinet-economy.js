/* ---------- Калькулятор экономики кабинета ----------
   Простое сравнение «сейчас / другой сценарий» внизу всех основных ролевых кабинетов.
   Не связан с обучением, оценкой общения, нормами продаж или записями клиентов. */
const CABECON_KEY='klapp-cab-economy-v2';
const CABECON_DEF={procs:60,set:2490,care:4500,now:15,next:40};
const CABECON_LIMIT={procs:[0,10000],set:[0,1000000],care:[0,1000000],now:[0,100],next:[0,100]};
const cabEconFmt=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(Number.isFinite(Number(n))?Number(n):0);
const cabEconSigned=n=>(n>0?'+':n<0?'−':'')+cabEconFmt(Math.abs(n))+' ₽';
function cabEconLoad(){const v=Object.assign({},CABECON_DEF);try{const x=JSON.parse(localStorage.getItem(CABECON_KEY)||'null');if(x&&typeof x==='object')Object.keys(v).forEach(k=>{const n=Number(x[k]);if(Number.isFinite(n))v[k]=Math.max(CABECON_LIMIT[k][0],Math.min(CABECON_LIMIT[k][1],n));});}catch(e){}return v;}
function cabEconMath(v){
 const procedures=v.procs*v.set,
       careNow=v.procs*v.now/100*v.care,
       careNext=v.procs*v.next/100*v.care,
       current=procedures+careNow,
       scenario=procedures+careNext,
       diff=scenario-current;
 return {procedures,careNow,careNext,current,scenario,currentYear:current*12,scenarioYear:scenario*12,diff,diffYear:diff*12};
}
function cabEconLegacy(){try{return !!localStorage.getItem('klapp-cab-economy-v1')&&!localStorage.getItem(CABECON_KEY);}catch(e){return false;}}
function cabEconHTML(){const v=cabEconLoad(),m=cabEconMath(v),open=LS('klapp-cab-economy-open',false)===true;
 const number=(k,label,unit,step)=>`<label class="cabecon-f"><span>${label}</span><div class="cabecon-in"><input type="number" inputmode="numeric" data-cabecon="${k}" min="${CABECON_LIMIT[k][0]}" max="${CABECON_LIMIT[k][1]}" step="${step}" value="${v[k]}" aria-label="${label}"><i>${unit}</i></div></label>`;
 const percent=(k,label)=>`<label class="cabecon-f"><span>${label}</span><input type="range" data-cabecon="${k}" min="0" max="100" step="1" value="${v[k]}" aria-label="${label}"><output id="ce-v-${k}">${cabEconFmt(v[k])}%</output></label>`;
 return `<details class="cabecon" id="cabecon"${open?' open':''}><summary><span class="cabecon-k">Сейчас / другой сценарий</span><span class="cabecon-t">Экономика кабинета</span><span class="cabecon-s">Пять понятных параметров и только нужные результаты</span></summary><div class="cabecon-body">
  <div class="cabecon-top"><p class="cabecon-note">Сравните валовую выручку от процедур и домашнего ухода. Это ориентировочный сценарий, а не план продаж или обещание дохода.</p><button type="button" class="cabecon-help" data-cabecon-help aria-haspopup="dialog">Как считать</button></div>
  ${cabEconLegacy()?'<p class="cabecon-migrate">Калькулятор стал проще. Прежние параметры имели другой смысл, поэтому не перенесены: проверьте пять значений ниже.</p>':''}
  <div class="cabecon-fields">${number('procs','Процедур в месяц','шт.',1)}${number('set','Средний чек процедуры','₽',10)}${number('care','Средний чек домашнего ухода','₽',10)}${percent('now','Сейчас уход приобретают')}${percent('next','В другом сценарии приобретают')}</div>
  <div class="cabecon-out"><div><span class="cabecon-k">Сейчас · месяц</span><b id="ce-current">${cabEconFmt(m.current)} ₽</b><small>процедуры и текущий уход</small></div><div class="hl"><span class="cabecon-k">Другой сценарий · месяц</span><b id="ce-scenario">${cabEconFmt(m.scenario)} ₽</b><small>процедуры и сценарный уход</small></div></div>
  <div class="cabecon-big"><span class="cabecon-k">Разница в выручке</span><div class="cabecon-diff"><div><small>В месяц</small><output id="ce-diff" aria-live="polite">${cabEconSigned(m.diff)}</output></div><div><small>В год</small><output id="ce-diff-year">${cabEconSigned(m.diffYear)}</output></div></div></div>
  <details class="cabecon-more"><summary>Подробный расчёт</summary><div class="cabecon-detail"><div><span>Процедуры · месяц</span><b id="ce-procedures">${cabEconFmt(m.procedures)} ₽</b></div><div><span>Уход сейчас · месяц</span><b id="ce-care-now">${cabEconFmt(m.careNow)} ₽</b></div><div><span>Уход в сценарии · месяц</span><b id="ce-care-next">${cabEconFmt(m.careNext)} ₽</b></div><div><span>Сейчас · год</span><b id="ce-current-year">${cabEconFmt(m.currentYear)} ₽</b></div><div><span>Другой сценарий · год</span><b id="ce-scenario-year">${cabEconFmt(m.scenarioYear)} ₽</b></div></div><p>Доля ухода считается от числа процедур за месяц. Повторный визит того же клиента входит в это число как ещё одна процедура.</p></details>
  <p class="cabecon-foot">Показана только валовая выручка: расходы, налоги, скидки, себестоимость и повторные покупки не учитываются. Значения сохраняются только на этом устройстве.</p>
 </div></details>`;}
function cabEconRead(){const v=cabEconLoad();document.querySelectorAll('[data-cabecon]').forEach(el=>{const k=el.dataset.cabecon,n=Number(el.value);if(Number.isFinite(n))v[k]=Math.max(CABECON_LIMIT[k][0],Math.min(CABECON_LIMIT[k][1],n));});return v;}
function cabEconPaint(){const box=document.getElementById('cabecon');if(!box)return;const v=cabEconRead(),m=cabEconMath(v);try{localStorage.setItem(CABECON_KEY,JSON.stringify(v));}catch(e){}
 ['now','next'].forEach(k=>{const el=document.getElementById('ce-v-'+k);if(el)el.textContent=cabEconFmt(v[k])+'%';});
 const ids={procedures:'ce-procedures',careNow:'ce-care-now',careNext:'ce-care-next',current:'ce-current',scenario:'ce-scenario',currentYear:'ce-current-year',scenarioYear:'ce-scenario-year'};Object.keys(ids).forEach(k=>{const el=document.getElementById(ids[k]);if(el)el.textContent=cabEconFmt(m[k])+' ₽';});
 const diff=document.getElementById('ce-diff'),diffYear=document.getElementById('ce-diff-year');if(diff)diff.textContent=cabEconSigned(m.diff);if(diffYear)diffYear.textContent=cabEconSigned(m.diffYear);
 const legacy=box.querySelector('.cabecon-migrate');if(legacy)legacy.remove();
}
function cabEconHelp(){if(typeof sheet!=='function')return;const m=sheet(`<b>Как работает калькулятор</b><div class="cabecon-help-body"><p>Сравните два ориентировочных варианта: текущую работу и другой сценарий с иной долей клиентов, выбравших домашний уход.</p><ol><li>Укажите число процедур в месяц и их средний чек.</li><li>Укажите средний чек домашнего ухода в рублях.</li><li>Выберите, после какой доли процедур клиенты приобретают уход сейчас и в сравниваемом сценарии.</li></ol><div class="cabecon-example"><span>Пример</span><p>100 процедур × 2 500 ₽ = <b>250 000 ₽</b>.</p><p>Если после 20% процедур клиенты выбрали уход за 3 000 ₽, уход добавит <b>60 000 ₽</b>. Всего — <b>310 000 ₽ в месяц</b>.</p><p>При доле 30% получится 340 000 ₽: разница — <b>30 000 ₽ в месяц</b> или <b>360 000 ₽ в год</b>.</p></div><p>Для простоты доля ухода считается от числа процедур. Если клиент приходит повторно, каждый визит с процедурой входит в общее число.</p><p>Это не норма продаж и не обещание дохода. Расходы, налоги, скидки, себестоимость и повторные покупки не учитываются. Введённые значения никуда не отправляются.</p></div><button type="button" class="btn ghost" data-sheetx>Понятно</button>`);const c=m.querySelector('.fmtc');if(c)c.setAttribute('aria-label','Как работает калькулятор экономики');}
document.addEventListener('input',e=>{if(e.target&&e.target.matches&&e.target.matches('[data-cabecon]'))cabEconPaint();});
document.addEventListener('click',e=>{const b=e.target&&e.target.closest?e.target.closest('[data-cabecon-help]'):null;if(b){e.preventDefault();cabEconHelp();}});
document.addEventListener('toggle',e=>{if(e.target&&e.target.id==='cabecon')LSset('klapp-cab-economy-open',e.target.open);},true);
/* Последняя обёртка добавляет один блок после содержимого любого основного кабинета. */
{const _cab=VIEWS.cab;VIEWS.cab=function(s){const h=_cab.apply(this,arguments);return h+cabEconHTML();};}
window.__klappCabEcon={calc:cabEconMath,defaults:()=>Object.assign({},CABECON_DEF)};
