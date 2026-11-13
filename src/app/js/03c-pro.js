/* 4.17: блок «Для профи» в карточке препарата — разбор формулы, место в уходе, фраза клиенту
   (тексты: поле px у препарата, источник src/tools/pro_more.json) и «По составу» — автоматически из INCI. */
const PX_NUTS=[[/PRUNUS AMYGDALUS DULCIS/,'миндаль'],[/MACADAMIA/,'макадамия'],[/BERTHOLLETIA/,'бразильский орех'],[/ARGANIA SPINOSA KERNEL/,'аргана'],[/ARACHIS/,'арахис'],[/CORYLUS/,'фундук'],[/JUGLANS/,'грецкий орех']];
const PX_RETI=/^(RETINOL|RETINYL PALMITATE|RETINYL ACETATE|RETINAL|HYDROXYPINACOLONE RETINOATE)\b/;
const PX_ACID=/^(GLYCOLIC ACID|MANDELIC ACID|SALICYLIC ACID|GLUCONOLACTONE|LACTIC ACID|MALIC ACID|TARTARIC ACID|CITRIC ACID)\b/;
const PX_ACRU={GLYCOLIC:'гликолевая',LACTIC:'молочная',CITRIC:'лимонная',MALIC:'яблочная',TARTARIC:'винная',SALICYLIC:'салициловая',MANDELIC:'миндальная',GLUCONOLACTONE:'глюконолактон (PHA)'};
const PX_FORM=/^(DMDM HYDANTOIN|IMIDAZOLIDINYL UREA|DIAZOLIDINYL UREA|2-BROMO-2-NITROPROPANE-1,3-DIOL)$/;
const PX_MIT=/ISOTHIAZOLINONE$/;
function pxWarn(p){
  const it=(p.it||[]).map((t,i)=>({c:compById[t[1]],i})).filter(x=>x.c);
  const has=re=>it.filter(x=>re.test(x.c.n));
  const out=[];
  const fr=has(/^PARFUM/), al=it.filter(x=>x.c.r==='allergen');
  if(fr.length) out.push(['С отдушкой',al.length?`душистых аллергенов в составе: ${al.length} (${al.map(x=>x.c.n.toLowerCase()).join(', ')}) — важно при аллергии на ароматы`:'душистые аллергены отдельно не указаны']);
  else out.push(['Без отдушки','подходит клиентам, которые реагируют на ароматы']);
  const nuts=PX_NUTS.filter(([re])=>it.some(x=>re.test(x.c.n))).map(x=>x[1]);
  if(nuts.length) out.push(['Масла орехов',nuts.join(', ')+' — учитывайте при аллергии на орехи']);
  [[/TRITICUM|WHEAT/,'Пшеница','белок или масло пшеницы — при аллергии на пшеницу'],[/GLYCINE SOJA|SOY/,'Соя','соевые компоненты — при аллергии на сою'],[/LANOLIN/,'Ланолин','при аллергии на ланолин'],[/CERA ALBA|PROPOLIS|^MEL\b|HONEY/,'Продукты пчеловодства','при аллергии на продукты пчеловодства'],[/CAVIAR|OYSTER|CHITOSAN/,'Морепродукты','компоненты морского происхождения — при аллергии на рыбу и морепродукты']]
    .forEach(([re,t,d])=>{if(it.some(x=>re.test(x.c.n)))out.push([t,d]);});
  if(has(PX_RETI).length) out.push(['Ретиноиды','вечером; днём SPF; не в один вечер с другими сильными активами — пилингом или вторым ретиноидом. При беременности и грудном вскармливании — по согласованию с врачом']);
  const acids=it.filter(x=>PX_ACID.test(x.c.n));
  if(acids.some(x=>/^(GLYCOLIC|MANDELIC|SALICYLIC|GLUCONOLACTONE)/.test(x.c.n)||(/^LACTIC/.test(x.c.n)&&x.i<5)))
    out.push(['Кислоты',acids.map(x=>PX_ACRU[x.c.n.split(' ')[0]]).filter(Boolean).join(', ')+' — возможно пощипывание; днём SPF']);
  if(has(/^SALICYLIC ACID/).length) out.push(['Салициловая кислота','при аллергии на салицилаты (аспирин) — с осторожностью']);
  if(it.some(x=>/^ALCOHOL( DENAT\.)?$/.test(x.c.n)&&x.i<5)) out.push(['Спирт в начале состава','может подсушивать сухую и чувствительную кожу']);
  if(has(PX_FORM).length) out.push(['Консервант-донор формальдегида','при аллергии на формальдегид — с осторожностью']);
  if(has(PX_MIT).length) out.push(['Изотиазолиноны','сильные аллергены — при подтверждённой аллергии не подходит']);
  out.push([has(/PARABEN$/).length?'С парабенами':'Без парабенов','']);
  return out;
}
function pxWarnList(W){return `<details class="px-d"><summary>По составу — обратите внимание${I.plus}</summary><ul class="px-w">${W.map(([t,d])=>`<li><b>${esc(t)}</b>${d?`<span>${esc(d)}</span>`:''}</li>`).join('')}</ul></details>`;}
function pxBody(X,W){
  return `${X&&X.f?`<details class="px-d" open><summary>${X.kit?'Логика протокола':'Разбор формулы'}${I.plus}</summary><p>${nice(X.f)}</p></details>`:''}
   ${X&&X.use?`<details class="px-d"><summary>${X.kit?'Курс и продолжение дома':'Место в уходе и сочетания'}${I.plus}</summary><p>${nice(X.use)}</p></details>`:''}
   ${pxWarnList(W)}
   ${X&&X.say?`<div class="px-say"><small>Как сказать клиенту</small><p>«${nice(X.say)}»</p><button class="px-cp" data-pxcopy="${esc(X.id)}">Скопировать</button></div>`:''}`;}
function pxBlock(p){
  if(isDemo()) return '';   /* 4.21: в пробном режиме «Для профи» нет */
  if(!p.px&&!(p.it&&p.it.length)) return '';
  const X=p.px?Object.assign({id:p._id},p.px):null;
  return `<section class="sec px" id="a-px"><h2>Для профи</h2>${pxBody(X,pxWarn(p))}</section>`;
}
/* набор: предупреждения по всем шагам, с номерами шагов */
function pxKitWarn(k){
  const steps=(k.steps||[]).map((s,i)=>({n:i+1,name:s.name,w:pxWarn({it:s.it||[]}),it:s.it||[]}));
  const by={}, order=[];
  steps.forEach(S=>S.w.forEach(([t,d])=>{if(!by[t]){by[t]={d,st:[]};order.push(t);} by[t].st.push(S);}));
  const sn=st=>st.map(S=>`${S.n} «${S.name}»`).join(', ');
  const out=[];
  const fr=by['С отдушкой'];
  if(fr){const al=new Set();fr.st.forEach(S=>S.it.forEach(t=>{const c=compById[t[1]];if(c&&c.r==='allergen')al.add(c.n.toLowerCase());}));
    out.push(['С отдушкой',`шаги ${sn(fr.st)}`+(al.size?`; душистые аллергены: ${[...al].join(', ')} — важно при аллергии на ароматы`:'')]);}
  else out.push(['Без отдушки','ни на одном шаге']);
  order.filter(t=>!/отдушк|парабен/i.test(t)).forEach(t=>{const b=by[t];let dd=b.d;
    if(t==='Кислоты'){const ac=new Set();b.st.forEach(S=>S.w.forEach(([tt,d])=>{if(tt==='Кислоты')d.split(' — ')[0].split(', ').forEach(x=>ac.add(x));}));dd=[...ac].join(', ')+' — возможно пощипывание; днём SPF';}
    out.push([t,`шаги ${sn(b.st)} — ${dd}`]);});
  const pa=by['С парабенами']; out.push(pa?['С парабенами',`шаги ${sn(pa.st)}`]:['Без парабенов','']);
  return out;
}
function pxKitBlock(k){
  const X=k.px?Object.assign({id:k._id,kit:1},k.px):null;
  return `<section class="sec px" id="a-px"><h2>Для профи</h2>${pxBody(X,pxKitWarn(k))}</section>`;
}
window.__klappPx=id=>{const p=itemById[id];return p?{px:p.px||null,warn:p._f==='kit'?pxKitWarn(p):pxWarn(p)}:null;};
