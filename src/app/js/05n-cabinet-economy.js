/* ---------- Калькулятор экономики домашнего ухода ----------
   Первоначальный расчёт «Кода доверия» внизу всех основных ролевых кабинетов.
   Не связан с обучением, оценкой общения, нормами продаж или записями клиентов. */
const CABECON_DEF={n:40,p:15,g:40,c:4500,m:30};
const CABECON_CF=[
 ['n','Клиентов в месяц',5,200,5,''],
 ['p','Сейчас покупают уход, %',0,100,5,'%'],
 ['g','Цель, %',0,100,5,'%'],
 ['c','Средний чек домашнего ухода, ₽',1000,20000,500,' ₽'],
 ['m','Ваш доход с продажи, %',5,60,5,'%']
];
const cabEconFmt=n=>Math.round(Number.isFinite(Number(n))?Number(n):0).toLocaleString('ru-RU')+' ₽';
function cabEconRoot(){try{const x=JSON.parse(localStorage.getItem('klapp-skl')||'null');return x&&typeof x==='object'&&!Array.isArray(x)?x:{};}catch(e){return {};}}
function cabEconLoad(){const v=Object.assign({},CABECON_DEF),x=cabEconRoot().calc;if(x&&typeof x==='object')CABECON_CF.forEach(([k,,min,max])=>{const n=Number(x[k]);if(Number.isFinite(n))v[k]=Math.max(min,Math.min(max,n));});return v;}
function cabEconSave(v){try{const root=cabEconRoot();root.calc=Object.assign({},v);localStorage.setItem('klapp-skl',JSON.stringify(root));}catch(e){}}
function cabEconMath(C){const now=C.n*C.p/100*C.c,goal=C.n*C.g/100*C.c,inc=x=>x*C.m/100,k=Math.max(0,Math.round((C.g-C.p)/100*C.n));return {now,goal,incomeNow:inc(now),incomeGoal:inc(goal),diffYear:Math.max(0,inc(goal-now)*12),k};}
function cabEconOut(C){const m=cabEconMath(C);return `<div class="skl-out"><div><span class="skl-k">сейчас в месяц</span><b id="ce-income-now">${cabEconFmt(m.incomeNow)}</b><small>оборот <span id="ce-turnover-now">${cabEconFmt(m.now)}</span></small></div><div class="hl"><span class="skl-k">с целью</span><b id="ce-income-goal">${cabEconFmt(m.incomeGoal)}</b><small>оборот <span id="ce-turnover-goal">${cabEconFmt(m.goal)}</span></small></div></div>
 <div class="skl-big"><span class="skl-k">разница за год</span><b id="ce-diff-year">+${cabEconFmt(m.diffYear)}</b><small>это <span id="ce-clients">${m.k}</span> ${plural(m.k,'клиент','клиента','клиентов')} в месяц, которым вы просто расскажете о домашнем уходе</small></div>`;}
function cabEconHTML(){const C=cabEconLoad(),open=LS('klapp-cab-economy-open',false)===true;
 return `<details class="cabecon" id="cabecon"${open?' open':''}><summary><span class="cabecon-k">калькулятор</span><span class="cabecon-t">Экономика домашнего ухода</span><span class="cabecon-s">Подставьте свои цифры и оцените варианты. Это финансовый расчёт, а не норма продаж или показатель доверия.</span></summary><div class="cabecon-body">
  <button type="button" class="cabecon-help" data-cabecon-help aria-haspopup="dialog">Как считать</button>
  ${CABECON_CF.map(([k,l,min,max,st,suf])=>`<label class="skl-f"><span>${l}</span><input type="range" min="${min}" max="${max}" step="${st}" value="${C[k]}" data-sklcalc="${k}" aria-label="${l}"><b id="sklv-${k}">${(+C[k]).toLocaleString('ru-RU')}${suf}</b></label>`).join('')}
  <div id="sklout">${cabEconOut(C)}</div>
 </div></details>`;}
function cabEconHelp(){if(typeof sheet!=='function')return;const m=sheet(`<b>Как работает калькулятор</b><div class="cabecon-help-body"><p>Калькулятор оценивает ваш доход от продажи домашнего ухода сейчас и при выбранной цели.</p><ol><li><b>Клиентов в месяц.</b> Укажите, скольким клиентам вы можете предложить домашний уход.</li><li><b>Сейчас покупают уход, %.</b> Например, если из 40 клиентов уход покупают 6, укажите 15%.</li><li><b>Цель, %.</b> Выберите долю покупок, к которой хотите прийти.</li><li><b>Средний чек домашнего ухода.</b> Сумма покупки ухода одним клиентом.</li><li><b>Ваш доход с продажи, %.</b> Укажите, какая часть стоимости ухода является вашим доходом. Например, при продаже за 5 000 ₽ ваш доход составляет 1 500 ₽ — это 30%.</li></ol><div class="cabecon-example"><span>Пример с исходными значениями</span><p>40 клиентов × 15% × 4 500 ₽ = <b>27 000 ₽ оборота</b>.</p><p>27 000 ₽ × 30% = <b>8 100 ₽ вашего дохода в месяц</b>.</p><p>При цели 40% доход составит <b>21 600 ₽ в месяц</b>. Разница — <b>162 000 ₽ за год</b>.</p></div><p>Учитывается только домашний уход: процедуры в расчёт не входят. Это ориентировочная оценка, а не норма продаж или обещание дохода. Введённые значения сохраняются только на этом устройстве.</p></div><button type="button" class="btn ghost" data-sheetx>Понятно</button>`);const c=m.querySelector('.fmtc');if(c)c.setAttribute('aria-label','Как работает калькулятор экономики домашнего ухода');}
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.dataset||!('sklcalc' in t.dataset))return;const k=t.dataset.sklcalc,f=CABECON_CF.find(x=>x[0]===k);if(!f)return;const C=cabEconLoad();C[k]=Math.max(f[2],Math.min(f[3],+t.value));cabEconSave(C);
 const v=document.getElementById('sklv-'+k);if(v)v.textContent=(+t.value).toLocaleString('ru-RU')+f[5];const o=document.getElementById('sklout');if(o)o.innerHTML=cabEconOut(C);});
document.addEventListener('click',e=>{const b=e.target&&e.target.closest?e.target.closest('[data-cabecon-help]'):null;if(b){e.preventDefault();cabEconHelp();}});
document.addEventListener('toggle',e=>{if(e.target&&e.target.id==='cabecon')LSset('klapp-cab-economy-open',e.target.open);},true);
/* Последняя обёртка добавляет один блок после содержимого любого основного кабинета. */
{const _cab=VIEWS.cab;VIEWS.cab=function(s){const h=_cab.apply(this,arguments);return h+cabEconHTML();};}
window.__klappCabEcon={calc:cabEconMath,defaults:()=>Object.assign({},CABECON_DEF),load:cabEconLoad};
