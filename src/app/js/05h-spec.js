/* ---------- 4.49: спецификация всех препаратов для бренд-менеджера (Excel, без цен) ----------
   Семь листов с фильтрами и закреплённой шапкой: Препараты, Наборы, Активы, Линии, Шаги наборов, Аппараты, Протоколы. Префикс spx.
   4.82: у каждого шага отдельные «Описание» и протокольная инструкция «Как выполнять». */
const spxJ=a=>(a||[]).filter(Boolean).join('; ');
const spxSt=p=>{const s=typeof stkOf==='function'?stkOf(p):'';return s==='o'?'нет в наличии':s==='s'?'скоро':'в наличии';};
const spxArt=a=>String(a||'').trim();
function spxTables(){const P=[['Артикул','Линия','Группа','Задача линии','Где','Название','Объём','pH','Шаг процедуры','Время','Описание','Как применять','Важно','Эффекты','Активы','Текстура','Ощущение','Финиш','Цвет','Аромат','Формула','Когда применять','Как рассказать клиенту','Кому подходит','Замены (арт.)','INCI','Наличие']],
  K=[['Артикул','Линия','Набор','Назначение','Время','Курс','Частота','Состав','Шаги','О наборе','Особенность','Кому подходит','Результат','Наличие']],
  A=[['Артикул','Линия','Препарат','Где','Актив','Действие']],
  Ln=[['Линия','Полное название','Группа','Специализация','Задача','Описание','Для кабинета','Для дома','Наборов']],
  S=[['Артикул','Линия','Набор','Шаг №','Название','Дозировка','Направления','Описание','Как выполнять']];
  (D.lines||[]).forEach(L=>{
    [['pro','Кабинет'],['home','Дом']].forEach(([f,w])=>(L[f]||[]).forEach(p=>{const o=p.org||{},x=p.px||{};
      P.push([spxArt(p.art),L.name,L.group||'',L.task||'',w,p.name,p.vol||'',p.ph||'',p.stepName||'',p.when||'',p.desc||'',p.how||'',p.nb||'',spxJ(p.effects),
        spxJ((p.actives||[]).map(a=>a.n+(a.t?' — '+a.t:''))),o.tex||'',o.feel||'',o.fin||'',(o.col||'').replace(/^оттенок:\s*/,''),o.aroma||'',x.f||'',x.use||'',x.say||'',p.ideal||'',spxJ(p.alt),p.inci||'',spxSt(p)]);
      (p.actives||[]).forEach(a=>A.push([spxArt(p.art),L.name,p.name,w,a.n||'',a.t||'']));}));
    (L.kits||[]).forEach(k=>{const arts=spxJ((k.arts||[]).map(s=>s.replace(/^арт\.\s*/,'')));
      K.push([arts,L.name,k.sub||k.title||'',k.tags||'',k.time||'',k.course||'',k.freq||'',spxJ(k.composition),
        spxJ((k.steps||[]).map((s,i)=>(i+1)+'. '+s.name+(s.dose?' ('+s.dose+')':''))),k.intro||'',k.feature||'',k.ideal||'',spxJ(k.bullets),spxSt(k)]);
      (k.steps||[]).forEach((s,i)=>S.push([arts,L.name,k.sub||k.title||'',i+1,s.name||'',s.dose||'',s.tags||'',s.desc||'',s.how||'']));});
    Ln.push([L.name,L.full||'',L.group||'',L.spec||'',L.task||'',L.tagline||'',(L.pro||[]).length,(L.home||[]).length,(L.kits||[]).length]);});
  /* 4.86: аппараты и готовые протоколы — отдельные листы, не смешиваем с препаратами. */
  const Dev=[['Аппарат','Все обозначения','Артикулы','Линия','Технология','Как работать','Интенсивность по зонам','Противопоказания','После процедуры','Совместимые препараты']];
  (D.devices||[]).forEach(d=>Dev.push([d.name,(d.aliases||[]).map(a=>a.name).join('; '),(d.arts||[]).join('; '),(byId[d.line]||{}).name||d.line,d.tech,(d.method||[]).join(' '),(d.zones||[]).map(z=>z.z+': '+z.v).join('; '),(d.contra||[]).join(' '),(d.after||[]).join(' '),(d.products||[]).join('; ')]));
  const M=[['Раздел','Протокол','Подзаголовок','Описание','Время','Курс','Частота','Эффекты','Шаги','Противопоказания','Важно до и после','Домашний уход','Источники']];
  (D.menu.items||[]).forEach(m=>M.push([m.sec,m.n,m.sub,m.d,m.time,m.course,m.freq,(m.eff||[]).join('; '),(m.steps||[]).map((s,i)=>(i+1)+'. '+s.n+(s.art?' (арт. '+s.art+')':'')+': '+s.h).join('\n'),(m.contra||[]).join(' '),(m.notes||[]).join(' '),(m.home||[]).map(a=>homeByArt[a]).filter(Boolean).map(x=>x.name+' (арт. '+x.art+')').join('; '),m.src||'']));
  return {P,K,A,Ln,S,Dev,M};}
function spxBook(){const T=spxTables();
  return xlBook([{name:'Препараты',rows:T.P,w:[10,18,16,26,9,34,10,8,18,10,60,60,40,40,60,24,30,30,16,40,60,50,50,40,14,80,14],af:1},
    {name:'Наборы',rows:T.K,w:[16,18,30,30,12,14,16,40,50,60,40,40,40,14],af:1},
    {name:'Активы',rows:T.A,w:[10,18,34,9,34,70],af:1},
    {name:'Линии',rows:T.Ln,w:[20,34,18,20,30,60,12,12,10],af:1},
    {name:'Шаги наборов',rows:T.S,w:[16,18,30,9,30,14,40,70,90],af:1},
    {name:'Аппараты',rows:T.Dev,w:[24,40,18,20,70,90,55,90,80,40],af:1},
    {name:'Протоколы',rows:T.M,w:[24,36,48,70,22,22,22,55,110,90,90,70,60],af:1}]);}
async function spxExport(){const d=todayS();
  return cliSave(spxBook(),'klapp-specifikaciya-'+d+'.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-specx]');if(!b)return;e.preventDefault();
  spxExport().catch(err=>{try{toast('Не удалось сохранить: '+(err&&err.message||err));}catch(_){}});});
window.__klappSpec={tables:()=>spxTables(),book:()=>spxBook()};
