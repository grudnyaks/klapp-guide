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
  else out.push(['Без отдушки','подходит клиентам, которые реагируют на ароматы (по составу)']);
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
  out.push([has(/PARABEN$/).length?'С парабенами':'Без парабенов','по составу']);
  return out;
}
function pxBlock(p){
  if(!p.px) return '';
  const X=p.px, W=pxWarn(p);
  return `<section class="sec px" id="a-px"><h2>Для профи</h2>
   <details class="px-d" open><summary>Разбор формулы${I.plus}</summary><p>${nice(X.f)}</p></details>
   ${X.use?`<details class="px-d"><summary>Место в уходе и сочетания${I.plus}</summary><p>${nice(X.use)}</p></details>`:''}
   <details class="px-d"><summary>По составу — обратите внимание${I.plus}</summary><ul class="px-w">${W.map(([t,d])=>`<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ul><p class="snote">Собрано автоматически по INCI. Окончательное решение — за специалистом.</p></details>
   ${X.say?`<div class="px-say"><small>Как сказать клиенту</small><p>«${nice(X.say)}»</p><button class="px-cp" data-pxcopy="${esc(p._id)}">Скопировать</button></div>`:''}
  </section>`;
}
window.__klappPx=id=>{const p=itemById[id];return p?{px:p.px||null,warn:pxWarn(p)}:null;};
