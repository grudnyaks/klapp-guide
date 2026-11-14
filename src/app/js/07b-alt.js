/* ---------- 4.11: «Альтернатива» — до трёх функциональных замен препарата ----------
   Правила (4.11.2): кабинетный препарат → сначала домашняя версия этого же средства, затем самые близкие кабинетные того же шага
   и домашний уход подходящего типа; домашний уход → домашний уход того же типа; набор → другие наборы.
   Сходство считается сразу по эффектам (задачи) и по составу (ключевые активы + INCI целиком) — нужно совпадение по обоим.
   Препараты с пометкой «скоро в архив» в замены не предлагаем. Ручной список из таблицы (колонка «Альтернативы») важнее расчёта. */
const ALT_FAMN={hyd:'увлажнение',calm:'успокоение',seb:'себорегуляция',pigm:'ровный тон',age:'антиэйдж',vasc:'сосуды',exf:'обновление',energy:'сияние',lipid:'питание и барьер',prot:'антиоксидантная защита',eye:'зона глаз',sun:'защита от солнца',regen:'восстановление'};
const ALT_C={};
/* задачи — по эффектам, «идеальному клиенту» и первому предложению описания. Редкие задачи (акне, сосуды, пигментация)
   весят больше частых (увлажнение, питание): «Регулятор акне» заменяет то, что тоже работает с акне, а не любая увлажняющая сыворотка */
const altFams=p=>{if(p._af)return p._af;const ef=p.effects||[];
  /* 4.11.2: задачи — прежде всего из списка эффектов; описание добавляем, только когда эффектов мало (в нём много «шума») */
  const t=p._f==='kit'?[p.tags].concat(p.ideal||[],p.bullets||[]):ef.length>=3?ef.concat(p.ideal||[]):[p.ideal,firstSent(p.desc||'',300)].concat(ef);
  const s=new Set();t.forEach(x=>{if(x)fams(x).forEach(f=>s.add(f));});return p._af=s;};
/* слова эффектов («осветляющий», «микрорельеф», «шелушение»): основа слова, редкие весят больше */
const ALT_EW=/^(эффект|действ|кожи|кожа|улучш|меньш|призна|выраж|умень|повыш|интен|компл)/;
const altEt=p=>{if(p._et)return p._et;const s=new Set(),t=p._f==='kit'?[p.tags].concat(p.bullets||[]):(p.effects||[]);
  t.forEach(x=>norm(x||'').split(/[^a-zа-яё]+/).forEach(w=>{if(w.length>=5){const b=w.slice(0,6);if(!ALT_EW.test(b))s.add(b);}}));return p._et=s;};
let ALT_EI=null;const altEi=()=>{if(ALT_EI)return ALT_EI;const n={},all=ITEMS.filter(i=>i._f!=='my'&&i._f!=='gift');all.forEach(i=>altEt(i).forEach(w=>n[w]=(n[w]||0)+1));
  ALT_EI={};Object.keys(n).forEach(w=>ALT_EI[w]=Math.log((all.length+1)/(n[w]+1)));return ALT_EI;};
const etSim=(p,q)=>{const I=altEi(),a=altEt(p),b=altEt(q);let d=0,na=0,nb=0;a.forEach(w=>{const x=I[w]||0;na+=x*x;if(b.has(w))d+=x*x;});b.forEach(w=>{const x=I[w]||0;nb+=x*x;});return na&&nb?d/Math.sqrt(na*nb):0;};
let ALT_IDF=null;const altIdf=()=>{if(ALT_IDF)return ALT_IDF;const n={},all=ITEMS.filter(i=>i._f!=='my'&&i._f!=='gift');all.forEach(i=>altFams(i).forEach(f=>n[f]=(n[f]||0)+1));
  ALT_IDF={};Object.keys(FAM).forEach(f=>ALT_IDF[f]=Math.log((all.length+1)/((n[f]||0)+1))+.2);return ALT_IDF;};
const altKey=p=>{if(p._ak)return p._ak;const I=altIdf(),f=[...altFams(p)].sort((a,b)=>I[b]-I[a]);return p._ak=new Set(f.slice(0,f.length>2?2:1));};
/* активы — без «додумывания» групп (лимонная кислота-регулятор pH не делает средство кислотным) и без базовых */
const ALT_SKIP=new Set(['citric','glycerin','triglycerides','lecithin','gums']);
const altActs=p=>{if(p._aa)return p._aa;const s=new Set(),add=g=>{const x=gById[g];if(x&&!x.base&&!ALT_SKIP.has(g)){s.add(g);(x.comp||[]).forEach(c=>{if(gById[c]&&!ALT_SKIP.has(c))s.add(c);});}};
  (p.actives||[]).forEach(a=>(a.g||[]).forEach(add));(p.steps||[]).forEach(st=>(st.actives||[]).forEach(a=>(a.g||[]).forEach(add)));(p.gi||[]).forEach(add);return p._aa=s;};
const jac=(a,b)=>{if(!a.size&&!b.size)return 0;let n=0;a.forEach(x=>{if(b.has(x))n++;});return n/(a.size+b.size-n);};
/* 4.11.2: состав целиком (INCI). Вес компонента — редкость в ассортименте (вода, глицерин, консерванты почти ничего не весят)
   и место в списке (первые — в большей концентрации). Сходство — косинус двух таких «отпечатков». */
const altInci=p=>{if(p._ai)return p._ai;const m=new Map(),put=(l,k)=>(l||[]).forEach((x,i)=>{const id=x[1];if(id&&!m.has(id))m.set(id,1/Math.sqrt(1+i/4)*(k||1));});
  put(p.it);(p.steps||[]).forEach(st=>put(st.it));return p._ai=m;};
let ALT_CI=null;const altCi=()=>{if(ALT_CI)return ALT_CI;const n={},all=ITEMS.filter(i=>i._f!=='my'&&i._f!=='gift');all.forEach(i=>altInci(i).forEach((w,c)=>n[c]=(n[c]||0)+1));
  ALT_CI={};Object.keys(n).forEach(c=>ALT_CI[c]=Math.max(0,Math.log((all.length+1)/(n[c]+1))));return ALT_CI;};
const altVec=p=>{if(p._av)return p._av;const I=altCi(),v=new Map();let q=0;altInci(p).forEach((w,c)=>{const x=w*(I[c]||0);if(x>0){v.set(c,x);q+=x*x;}});v.q=Math.sqrt(q)||1;return p._av=v;};
const inciSim=(p,q)=>{const a=altVec(p),b=altVec(q);let d=0;a.forEach((x,c)=>{const y=b.get(c);if(y)d+=x*y;});return d/(a.q*b.q);};
/* эффекты: задачи (увлажнение, акне, сосуды…) по эффектам, «идеальному клиенту» и описанию; редкие задачи весят больше */
const effSim=(p,q)=>{const I=altIdf(),both=ptype(p)===ptype(q),fa=new Set([...altFams(p)].filter(f=>!(both&&f==='eye'))),fb=new Set([...altFams(q)].filter(f=>!(both&&f==='eye'))),ka=altKey(p);
  let wa=0,wb=0,ws=0;fa.forEach(f=>{wa+=I[f];if(fb.has(f))ws+=I[f];});fb.forEach(f=>{wb+=I[f];});
  const fs=wa&&wb?.65*ws/wa+.35*ws/wb:0,kk=[...ka].filter(x=>fb.has(x)||!fa.has(x)).length;
  return Math.max(0,.6*(fs-(ka.size?(1-kk/ka.size)*.25:0))+.4*etSim(p,q));};
/* итог = эффекты × состав: замена должна совпадать и по действию, и по формуле — одно без другого не проходит */
function altScore(p,q){const I=altIdf(),fa=altFams(p),fb=altFams(q),aa=altActs(p),ab=altActs(q);
  const sf=[...fa].filter(x=>fb.has(x)).sort((x,y)=>I[y]-I[x]),sa=[...aa].filter(x=>ab.has(x));
  const e=effSim(p,q),c=.55*jac(aa,ab)+.45*inciSim(p,q);
  return {q,e,c,s:Math.sqrt(e*Math.min(1,c*2.2))*3,sf,sa};}
/* домашняя версия того же препарата: тот же артикул без «P», «1»+артикул, или то же название в линии
   («Крем ультра» = «Крем ультра (дневной)», «Анти-стресс» = «Антистресс», «День-ночь» = «День и ночь») */
const ALT_STOP=new Set(['и','для','кожи','лица','с','на']);
const altNm=n=>norm(String(n||'').replace(/\(.*?\)/g,' ')).replace(/[^a-zа-яё0-9]+/gi,' ').split(' ').filter(w=>w&&!ALT_STOP.has(w)).join('');
function homeSame(p,all){if(p._f!=='pro')return [];const L=p._l,out=[],tw=twin(p);if(tw)out.push(tw);
  const a=altNm(p.name);L.home.forEach(h=>{if(out.includes(h))return;const b=altNm(h.name);
    if(a===b||(Math.min(a.length,b.length)>=8&&(a.startsWith(b)||b.startsWith(a))))out.push(h);});
  return all?out:out.filter(h=>h.status!=='soon'&&h.status!=='arch');}
/* какой домашний уход может заменить кабинетный препарат шага N */
const ALT_STEPT={1:['clean'],2:['toner'],3:['peel','clean'],4:['mask'],5:['serum'],6:['eye'],7:['cream']};
const altOk=q=>q.status!=='soon'&&q.status!=='arch';
function altCands(p){
  if(p._f==='kit') return KITS.filter(k=>k!==p&&altOk(k));
  const t=ptype(p);
  if(p._f==='home') return ALLP.filter(q=>q._f==='home'&&q!==p&&altOk(q)&&ptype(q)===t&&altFit(p,q));
  const ht=new Set((ALT_STEPT[p.step]||[]).concat(t));
  return ALLP.filter(q=>q!==p&&altOk(q)&&(q._f==='pro'?(p.step?q.step===p.step:ptype(q)===t):q._f==='home'&&ht.has(ptype(q))&&altZone(q)==='face'));}
/* 4.37: зона применения — крем для шеи не заменяет крем для лица, лосьон для загара — тоник, кушон — крем */
const altZone=p=>{const n=norm(p.name||'');return /ше[ия]\s+и\s+декольт/.test(n)?'neck':/тел[ао]|загар|баттер/.test(n)?'body':/тональ|кушон/.test(n)?'tone':/spf|солнцезащ/.test(n)?'spf':/капсул/.test(n)?'caps':'face';};
/* редкая главная задача (себорегуляция, сосуды, пигментация, обновление) должна быть и у замены */
const ALT_RARE=['seb','vasc','pigm','exf'];
const altKeyOk=(p,q)=>{const k=[...altKey(p)].filter(f=>ALT_RARE.includes(f));if(!k.length)return true;const fb=altFams(q);return k.some(f=>fb.has(f));};
/* главная задача — из названия и «идеального клиента»: «Регулятор акне» не заменяют сывороткой с коллагеном, антиэйдж — антикуперозной */
const altMain=p=>{if(p._am)return p._am;const s=new Set();fams([p.name,p.ideal||''].join(' ')).forEach(f=>{if(ALT_RARE.includes(f))s.add(f);});return p._am=s;};
const altMainOk=(p,q)=>{const a=altMain(p),b=altMain(q),fa=altFams(p),fb=altFams(q);return [...a].every(f=>fb.has(f))&&[...b].every(f=>a.has(f));};
/* сильные активы: ретиноиды и кислоты меняем только на такие же (и обычный крем — на обычный) */
const altStrong=p=>{const t=norm((p.name||'')+' '+((p._l&&p._l.name)||''));return (/retinol|ретинол|a classic/.test(t)?'r':'')+(/asa peel|кислот/.test(t)?'a':'');};
const altMen=p=>/\bmen\b|мужск/i.test(((p._l&&p._l.name)||'')+' '+(p.name||''));
const altFit=(p,q)=>altZone(p)===altZone(q)&&altMen(p)===altMen(q)&&altKeyOk(p,q)&&altMainOk(p,q)&&(!/^(cream|serum)$/.test(ptype(p))||altStrong(p)===altStrong(q));
const ALT_MIN={kit:1.0,home:1.1,pro:1.05};
function alternatives(p){if(ALT_C[p._id])return ALT_C[p._id];
  let out=[];
  if(Array.isArray(p.alt)&&p.alt.length){/* ручной выбор из таблицы: артикулы через запятую */
    /* артикул бывает у кабинетной и домашней версии сразу (Ultimate) — берём тот же формат, что у исходного средства */
    const pick=a=>{const c=ITEMS.filter(i=>i.art===a&&i!==p&&i._f!=='my'&&i._f!=='gift');return c.find(i=>i._f===p._f)||c[0];};
    out=p.alt.map(pick).filter(Boolean).filter(q=>altZone(q)===altZone(p)||p._f!==q._f).filter((q,i,A)=>A.indexOf(q)===i).slice(0,3).map(q=>Object.assign(altScore(p,q),{man:1},p._f==='pro'&&q._f==='home'?(homeSame(p,1).includes(q)?{same:1,home:1,e:1,c:1}:{home:1}):p._f==='home'&&q._f==='pro'?{cab:1}:{}));}
  else{
    /* 1) у кабинетного — сначала домашняя версия того же средства */
    out=homeSame(p).slice(0,3).map(h=>Object.assign(altScore(p,h),{same:1,home:1,e:1,c:1}));
    const base=a=>String(a).replace(/P$/,''),have=new Set(out.map(x=>x.q).concat([p]));
    /* 2) дальше — по эффектам и составу одновременно */
    const all=altCands(p).filter(q=>!have.has(q)&&!(q._f==='home'&&p._f==='pro'&&base(q.art)===base(p.art))).map(q=>altScore(p,q)).filter(x=>x.e>=.3&&x.c>=.1).sort((a,b)=>b.s-a.s);
    const lim=ALT_MIN[p._f]||1.2;
    /* одно средство — один раз: кабинетный и домашний формат одного продукта не занимают два места */
    const dup=q=>out.some(x=>x.q===q||(q._f!=='kit'&&x.q._f!=='kit'&&x.q._l===q._l&&(twin(q)===x.q||twin(x.q)===q||altNm(x.q.name)===altNm(q.name))));
    all.filter(x=>x.s>=lim&&x.c>=.16).forEach(x=>{if(out.length<3&&!dup(x.q)){if(x.q._f==='home'&&p._f==='pro')x.home=1;out.push(x);}});
    /* полной замены нет — ближайшая частичная, с пометкой */
    if(!out.length){const b0=all.find(x=>x.s>=.9);if(b0){if(b0.q._f==='home'&&p._f==='pro')b0.home=1;out=[Object.assign(b0,{part:1})];}}}
  return ALT_C[p._id]=out;}
const altWhy=x=>{if(x.same)return 'То же средство в домашнем формате';const f=x.sf.slice(0,3).map(k=>ALT_FAMN[k]).filter(Boolean),a=x.sa.slice(0,3).map(g=>gById[g].n.replace(/\s*\(.*?\)\s*/g,' ').trim());
  return [f.length?'Задачи: '+f.join(', '):'',a.length?'Общие активы: '+a.join(', '):''].filter(Boolean).join('. ');};
/* 4.12.3: подробности замены — по первому нажатию */
const altPct=v=>Math.max(0,Math.min(100,Math.round((v||0)*100)));
const altBar=(l,v)=>`<div class="altbar"><span>${l}</span><i><b style="width:${altPct(v)}%"></b></i><em>${altPct(v)}%</em></div>`;
function altDet(x){const f=x.sf.map(k=>ALT_FAMN[k]).filter(Boolean),a=x.sa.slice(0,6).map(g=>gById[g].n.replace(/\s*\(.*?\)\s*/g,' ').trim());
  const note=x.same?'То же средство в домашнем формате: та же формула и то же действие — для ухода между процедурами.'
    :x.part?'Полного аналога в ассортименте нет — это ближайшая частичная замена.':'';
  return `<div class="altd" hidden>${note?`<p>${note}</p>`:''}${altBar('Похож по действию',x.e)}${altBar('Похож по составу',x.c)}
    ${f.length?`<p><b>Общие задачи:</b> ${esc(f.join(', '))}</p>`:''}${a.length?`<p><b>Общие активы:</b> ${esc(a.join(', '))}</p>`:''}
    ${x.man?'<p class="altman">Замена подобрана вручную.</p>':''}
    <button class="btn sm red" data-altgo="${esc(x.q._id)}">Открыть препарат</button></div>`;}
function altSheet(id){const p=itemById[id];if(!p)return;const L=alternatives(p);
  let m=document.getElementById('fmtm');if(m)m.remove();m=document.createElement('div');m.id='fmtm';m.className='fmtm';
  const nm=q=>q._f==='kit'?`${kitLbl(q)}`:nice(q.name);
  m.innerHTML=`<div class="fmtc altc" role="dialog" aria-label="Альтернатива"><b>Чем заменить</b>${p._f==='pro'?'':`<p class="snote" style="margin:0 0 6px">${p._f==='kit'?'Наборы с похожими задачами и составом.':'Домашний уход того же типа с похожим действием и составом.'}</p>`}
   ${L.length?L.map((x,j)=>`<div class="altit"><button class="prow altrow" data-altx="${j}" data-altid="${esc(x.q._id)}" aria-expanded="false"><span class="alttop"><span class="art">${esc(x.q.art)}</span>${x.same?'<i class="stm altb1">домашняя версия</i>':x.home?'<i class="stm altb1">домашний уход</i>':x.cab?'<i class="stm altb2">кабинетный</i>':''}${x.part?'<i class="stm altb3">частичная замена</i>':''}</span>${thumb(x.q._id)}<span class="tx"><span class="nm">${nm(x.q)}</span><span class="sb">${esc(x.q._l.name)}</span></span><span class="altchev" aria-hidden="true">${I.go}</span></button>${altDet(x)}</div>`).join('')
     :'<p class="empty" style="padding:8px 0">Равноценной замены в ассортименте нет — у этого препарата уникальная задача или формула.</p>'}
   <p class="snote" style="margin:8px 0 0">${L.length?'Нажмите на замену — покажу, чем она похожа; второе нажатие откроет препарат. ':''}Перед назначением сверьте показания и противопоказания.</p>
   <button class="btn ghost" data-fmt="x">Закрыть</button></div>`;
  document.body.appendChild(m);}
function altClick(d,b){
  if(d.alt){altSheet(d.alt);return true;}
  if(d.altx!==undefined&&b){const it=b.closest('.altit'),det=it&&it.querySelector('.altd');if(!det)return true;
    if(!det.hidden){const id=d.altid;ovlThen(()=>go({view:'item',id,_keep:1}));return true;}   /* второе нажатие — к препарату */
    b.closest('.altc').querySelectorAll('.altd').forEach(e=>{e.hidden=true;});b.closest('.altc').querySelectorAll('.altrow').forEach(e=>e.setAttribute('aria-expanded','false'));
    det.hidden=false;b.setAttribute('aria-expanded','true');buzz(6);return true;}
  if(d.altgo){const id=d.altgo;ovlThen(()=>go({view:'item',id,_keep:1}));return true;}
  return false;}
window.__klappAlt=()=>ITEMS.filter(i=>i.status!=='arch').map(p=>({id:p._id,art:p.art,f:p._f,line:p._l.name,name:p._f==='kit'?p.sub:p.name,type:p._f==='kit'?'набор':p._f==='pro'?CATNAME(p.step):ptype(p),
  alt:alternatives(p).map(x=>({id:x.q._id,art:x.q.art,f:x.q._f,line:x.q._l.name,name:x.q._f==='kit'?x.q.sub:x.q.name,s:+x.s.toFixed(2),e:+(x.e||0).toFixed(2),c:+(x.c||0).toFixed(2),why:altWhy(x),same:!!x.same,home:!!x.home,man:!!x.man,part:!!x.part}))}));
