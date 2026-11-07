/* ---------- 4.11: «Альтернатива» — до трёх функциональных замен препарата ----------
   Правила: домашний уход → только домашний уход того же типа (крем → крем, сыворотка → сыворотка, глаза → глаза);
   кабинетный препарат → кабинетные того же шага протокола, домашний — только если кабинетных не хватило;
   процедурный набор → другие наборы. Сходство = общие задачи (увлажнение, антиэйдж, себорегуляция…) и общие активы.
   Препараты с пометкой «скоро в архив» в замены не предлагаем. Ручной список из таблицы (колонка «Альтернативы») важнее расчёта. */
const ALT_FAMN={hyd:'увлажнение',calm:'успокоение',seb:'себорегуляция',pigm:'ровный тон',age:'антиэйдж',vasc:'сосуды',exf:'обновление',energy:'сияние',lipid:'питание и барьер',prot:'антиоксидантная защита',eye:'зона глаз',sun:'защита от солнца',regen:'восстановление'};
const ALT_C={};
/* задачи — по эффектам, «идеальному клиенту» и первому предложению описания. Редкие задачи (акне, сосуды, пигментация)
   весят больше частых (увлажнение, питание): «Регулятор акне» заменяет то, что тоже работает с акне, а не любая увлажняющая сыворотка */
const altFams=p=>{if(p._af)return p._af;const t=p._f==='kit'?[p.tags].concat(p.ideal||[],p.bullets||[]):[p.ideal,firstSent(p.desc||'',300)].concat(p.effects||[]);
  const s=new Set();t.forEach(x=>{if(x)fams(x).forEach(f=>s.add(f));});return p._af=s;};
let ALT_IDF=null;const altIdf=()=>{if(ALT_IDF)return ALT_IDF;const n={},all=ITEMS.filter(i=>i._f!=='my'&&i._f!=='gift');all.forEach(i=>altFams(i).forEach(f=>n[f]=(n[f]||0)+1));
  ALT_IDF={};Object.keys(FAM).forEach(f=>ALT_IDF[f]=Math.log((all.length+1)/((n[f]||0)+1))+.2);return ALT_IDF;};
const altKey=p=>{if(p._ak)return p._ak;const I=altIdf(),f=[...altFams(p)].sort((a,b)=>I[b]-I[a]);return p._ak=new Set(f.slice(0,f.length>2?2:1));};
/* активы — без «додумывания» групп (лимонная кислота-регулятор pH не делает средство кислотным) и без базовых */
const ALT_SKIP=new Set(['citric','glycerin','triglycerides','lecithin','gums']);
const altActs=p=>{if(p._aa)return p._aa;const s=new Set(),add=g=>{const x=gById[g];if(x&&!x.base&&!ALT_SKIP.has(g)){s.add(g);(x.comp||[]).forEach(c=>{if(gById[c]&&!ALT_SKIP.has(c))s.add(c);});}};
  (p.actives||[]).forEach(a=>(a.g||[]).forEach(add));(p.steps||[]).forEach(st=>(st.actives||[]).forEach(a=>(a.g||[]).forEach(add)));(p.gi||[]).forEach(add);return p._aa=s;};
const jac=(a,b)=>{if(!a.size&&!b.size)return 0;let n=0;a.forEach(x=>{if(b.has(x))n++;});return n/(a.size+b.size-n);};
const cover=(a,b)=>{if(!a.size)return 0;let n=0;a.forEach(x=>{if(b.has(x))n++;});return n/a.size;};
function altScore(p,q){const I=altIdf(),fa=altFams(p),fb=altFams(q),aa=altActs(p),ab=altActs(q),ka=altKey(p);
  const sf=[...fa].filter(x=>fb.has(x)).sort((x,y)=>I[y]-I[x]),sa=[...aa].filter(x=>ab.has(x)),kk=[...ka].filter(x=>fb.has(x)).length;
  let wa=0,ws=0;fa.forEach(f=>{wa+=I[f];if(fb.has(f))ws+=I[f];});
  return {q,s:3*(wa?ws/wa:0)+1.2*jac(aa,ab)+(ka.size?(kk/ka.size-1)*1.5:0),sf,sa};}
function altCands(p){
  if(p._f==='kit') return KITS.filter(k=>k!==p&&k.status!=='soon');
  const t=ptype(p);
  if(p._f==='home') return ALLP.filter(q=>q._f==='home'&&q!==p&&q.status!=='soon'&&ptype(q)===t);
  return ALLP.filter(q=>q._f==='pro'&&q!==p&&q.status!=='soon'&&(p.step?q.step===p.step:ptype(q)===t));}
function alternatives(p){if(ALT_C[p._id])return ALT_C[p._id];
  let out=[];
  if(Array.isArray(p.alt)&&p.alt.length){/* ручной выбор из таблицы: артикулы через запятую */
    out=p.alt.map(a=>ITEMS.find(i=>i.art===a&&i!==p)).filter(Boolean).slice(0,3).map(q=>Object.assign(altScore(p,q),{man:1}));}
  else{
    const all=altCands(p).map(q=>altScore(p,q)).sort((a,b)=>b.s-a.s), lim=p._f==='kit'?1.2:1.8;
    out=all.filter(x=>x.s>=lim).slice(0,3);
    /* полной замены нет — показываем ближайшую частичную, с пометкой */
    if(!out.length){let pool=all;if(p._f==='pro'&&!pool.some(x=>x.s>=.6)){const t=ptype(p);pool=ALLP.filter(q=>q._f==='pro'&&q!==p&&q.status!=='soon'&&ptype(q)===t).map(q=>altScore(p,q)).sort((a,b)=>b.s-a.s);}
      const b0=pool.find(x=>x.s>=.6);if(b0)out=[Object.assign(b0,{part:1})];}
    if(p._f==='pro'&&out.length<3){const t=ptype(p);/* в крайнем случае — домашний уход того же типа */
      const base=a=>String(a).replace(/P$/,''),tw=typeof twin==='function'?twin(p):null,have=new Set(out.map(x=>base(x.q.art)).concat([base(p.art)],tw?[base(tw.art)]:[]));
      const h=ALLP.filter(q=>q._f==='home'&&q.status!=='soon'&&ptype(q)===t&&!have.has(base(q.art))&&!(q._l===p._l&&norm(q.name)===norm(p.name))).map(q=>altScore(p,q)).filter(x=>x.s>=2.6).sort((a,b)=>b.s-a.s);
      out=out.concat(h.slice(0,3-out.length).map(x=>Object.assign(x,{home:1})));}}
  return ALT_C[p._id]=out;}
const altWhy=x=>{const f=x.sf.slice(0,3).map(k=>ALT_FAMN[k]).filter(Boolean),a=x.sa.slice(0,3).map(g=>gById[g].n.replace(/\s*\(.*?\)\s*/g,' ').trim());
  return [f.length?'Задачи: '+f.join(', '):'',a.length?'Общие активы: '+a.join(', '):''].filter(Boolean).join('. ');};
function altSheet(id){const p=itemById[id];if(!p)return;const L=alternatives(p);
  let m=document.getElementById('fmtm');if(m)m.remove();m=document.createElement('div');m.id='fmtm';m.className='fmtm';
  const nm=q=>q._f==='kit'?`${esc(q._l.name)} «${esc(q.sub)}»`:nice(q.name);
  m.innerHTML=`<div class="fmtc altc" role="dialog" aria-label="Альтернатива"><b>Чем заменить</b><p class="snote" style="margin:0 0 6px">${p._f==='kit'?'Наборы с похожими задачами и активами.':p._f==='home'?'Домашний уход того же типа с похожим действием.':'Кабинетные препараты того же шага протокола с похожим действием.'}</p>
   ${L.length?L.map(x=>`<button class="prow altrow" data-altgo="${esc(x.q._id)}">${thumb(x.q._id)}<span class="art">${esc(x.q.art)}</span><span class="tx"><span class="nm">${nm(x.q)}${x.home?' <i class="stm" style="background:#eef">домашний уход</i>':''}${x.part?' <i class="stm" style="background:#f3f3f1;color:#555">частичная замена</i>':''}</span><span class="sb">${esc(x.q._l.name)}${altWhy(x)?' · '+esc(altWhy(x)):''}</span></span></button>`).join('')
     :'<p class="empty" style="padding:8px 0">Равноценной замены в ассортименте нет — у этого препарата уникальная задача или формула.</p>'}
   <p class="snote" style="margin:8px 0 0">Замена подобрана по составу и задачам — перед назначением сверьте показания и противопоказания.</p>
   <button class="btn ghost" data-fmt="x">Закрыть</button></div>`;
  document.body.appendChild(m);}
function altClick(d){
  if(d.alt){altSheet(d.alt);return true;}
  if(d.altgo){const id=d.altgo;ovlThen(()=>go({view:'item',id,_keep:1}));return true;}
  return false;}
window.__klappAlt=()=>ITEMS.filter(i=>i.status!=='arch').map(p=>({id:p._id,art:p.art,f:p._f,line:p._l.name,name:p._f==='kit'?p.sub:p.name,type:p._f==='kit'?'набор':p._f==='pro'?CATNAME(p.step):ptype(p),
  alt:alternatives(p).map(x=>({id:x.q._id,art:x.q.art,f:x.q._f,line:x.q._l.name,name:x.q._f==='kit'?x.q.sub:x.q.name,s:+x.s.toFixed(2),why:altWhy(x),home:!!x.home,man:!!x.man,part:!!x.part}))}));
