/* ---------- Калькулятор экономики кабинета ----------
   Самостоятельный финансовый сценарий внизу обеих вкладок кабинета.
   Не связан с обучением, оценкой общения, нормами продаж или записями клиентов. */
const CABECON_KEY='klapp-cab-economy-v1';
const CABECON_DEF={clients:12,set:2490,share:15,lift:20,days:5};
const CABECON_LIMIT={clients:[0,10000],set:[0,1000000],share:[0,100],lift:[0,500],days:[1,31]};
const cabEconFmt=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(Number.isFinite(Number(n))?Number(n):0);
function cabEconLoad(){const v=Object.assign({},CABECON_DEF);try{const x=JSON.parse(localStorage.getItem(CABECON_KEY)||'null');if(x&&typeof x==='object')Object.keys(v).forEach(k=>{const n=Number(x[k]);if(Number.isFinite(n))v[k]=Math.max(CABECON_LIMIT[k][0],Math.min(CABECON_LIMIT[k][1],n));});}catch(e){}return v;}
const cabEconOk=()=>!(typeof mbOnly==='function'&&mbOnly())&&!(typeof isBrand==='function'&&isBrand())&&!(typeof isDemo==='function'&&isDemo());
function cabEconMath(v){const cur=v.clients*v.set*v.days*12,more=v.clients*(v.set*v.share/100)*v.days*12,sell=more*(1+v.lift/100),total=cur+sell;return {cur,more,sell,total,diff:total-cur};}
function cabEconHTML(){const v=cabEconLoad(),m=cabEconMath(v),open=LS('klapp-cab-economy-open',false)===true;
  const field=(k,label,min,max,step,unit)=>`<label class="cabecon-f"><span>${label}</span><input type="range" data-cabecon="${k}" min="${min}" max="${max}" step="${step}" value="${v[k]}" aria-label="${label}"><output id="ce-v-${k}">${cabEconFmt(v[k])} ${unit}</output></label>`;
  const mx=Math.max(m.cur,m.sell,1),bars=[[m.cur,'Процедуры','ce-bar-cur'],[m.sell,'Сценарий с уходом','ce-bar-sell'],[m.total,'Всего','ce-bar-total']];
  return `<details class="cabecon" id="cabecon"${open?' open':''}><summary><span class="cabecon-k">Финансовый сценарий</span><span class="cabecon-t">Экономика кабинета</span><span class="cabecon-s">Подставьте свои цифры и сравните варианты</span></summary><div class="cabecon-body">
   <p class="cabecon-note">Это ориентировочный расчёт выручки, а не норма продаж, обещание дохода или оценка работы с клиентом.</p>
   <div class="cabecon-fields">${field('clients','Клиентов в день',0,50,1,'чел.')}${field('set','Средний чек процедуры',500,20000,10,'₽')}${field('share','Предлагаете домашний уход',0,100,1,'% клиентам')}${field('lift','Средний чек ухода от чека процедуры',0,200,5,'%')}${field('days','Рабочих дней в месяце',1,31,1,'дн.')}</div>
   <div class="cabecon-out"><div><span class="cabecon-k">Процедуры · год</span><b id="ce-cur">${cabEconFmt(m.cur)} ₽</b><small>без учёта домашнего ухода</small></div><div class="hl"><span class="cabecon-k">Домашний уход · год</span><b id="ce-more">${cabEconFmt(m.more)} ₽</b><small>при текущей доле предложений</small></div><div><span class="cabecon-k">Уход · сценарий</span><b id="ce-sell">${cabEconFmt(m.sell)} ₽</b><small>с выбранным средним чеком</small></div><div class="hl"><span class="cabecon-k">Всего · год</span><b id="ce-total">${cabEconFmt(m.total)} ₽</b><small>процедуры и сценарий ухода</small></div></div>
   <div class="cabecon-big"><span class="cabecon-k">Разница за год</span><output id="ce-diff" aria-live="polite">+${cabEconFmt(m.diff)} ₽</output><small>между сценарием с домашним уходом и выручкой только от процедур</small></div>
   <div class="cabecon-bars" aria-label="Сравнение годовой выручки">${bars.map(([n,label,id])=>`<div><b id="${id}-n">${cabEconFmt(n)}</b><i id="${id}" style="height:${Math.max(3,n/mx*100)}%"></i><span>${label}</span></div>`).join('')}</div>
   <p class="cabecon-foot">Расчёт показывает только валовую выручку: расходы, налоги, скидки, себестоимость и фактические покупки здесь не учитываются.</p>
  </div></details>`;}
function cabEconRead(){const v=cabEconLoad();document.querySelectorAll('[data-cabecon]').forEach(el=>{const k=el.dataset.cabecon,n=Number(el.value);if(Number.isFinite(n))v[k]=Math.max(CABECON_LIMIT[k][0],Math.min(CABECON_LIMIT[k][1],n));});return v;}
function cabEconPaint(){const box=document.getElementById('cabecon');if(!box)return;const v=cabEconRead(),m=cabEconMath(v);try{localStorage.setItem(CABECON_KEY,JSON.stringify(v));}catch(e){}
  const units={clients:'чел.',set:'₽',share:'% клиентам',lift:'%',days:'дн.'};Object.keys(v).forEach(k=>{const el=document.getElementById('ce-v-'+k);if(el)el.textContent=cabEconFmt(v[k])+' '+units[k];});
  ['cur','more','sell','total'].forEach(k=>{const el=document.getElementById('ce-'+k);if(el)el.textContent=cabEconFmt(m[k])+' ₽';});const diff=document.getElementById('ce-diff');if(diff)diff.textContent='+'+cabEconFmt(m.diff)+' ₽';
  const mx=Math.max(m.cur,m.sell,1);[['cur',m.cur],['sell',m.sell],['total',m.total]].forEach(([k,n])=>{const bar=document.getElementById('ce-bar-'+k),num=document.getElementById('ce-bar-'+k+'-n');if(bar)bar.style.height=Math.max(3,n/mx*100)+'%';if(num)num.textContent=cabEconFmt(n);});}
document.addEventListener('input',e=>{if(e.target&&e.target.matches&&e.target.matches('[data-cabecon]'))cabEconPaint();});
document.addEventListener('toggle',e=>{if(e.target&&e.target.id==='cabecon')LSset('klapp-cab-economy-open',e.target.open);},true);
/* Последняя обёртка добавляет один блок после содержимого любой вкладки кабинета. */
{const _cab=VIEWS.cab;VIEWS.cab=function(s){const h=_cab.apply(this,arguments);return cabEconOk()?h+cabEconHTML():h;};}
window.__klappCabEcon={calc:cabEconMath,defaults:()=>Object.assign({},CABECON_DEF)};
