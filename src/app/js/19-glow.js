/* ---------- Let it glow: сезонная коллекция (с 3.7) ----------
   Данные — D.promo, картинки — D.img.promo. Наборы не входят в ITEMS: их нет в тестах, карточках,
   коллекции линий, фактах дня и «недавних». В itemById они есть только ради «Моего заказа». */
const PROMO=D.promo||null, PIMG=(D.img&&D.img.promo)||{};
const promoOn=()=>!!(PROMO&&todayS()>=PROMO.from&&todayS()<=PROMO.until);
const GIFTS=[];
if(PROMO){PROMO.sets.forEach(st=>{const id='gift:'+st.art;st._id=id;const it={_id:id,_f:'gift',art:st.art,name:'Набор '+st.name,sub:st.name,vol:'подарочный набор',_l:{id:'promo',name:PROMO.name+' '+PROMO.title.replace(/^.*?(\d{4}.*)$/,'$1')},_set:st};itemById[id]=it;GIFTS.push(it);if(PIMG[st.art]){PH[id]=PIMG[st.art];PH_KEYS.add(id);}});}
const gSet=a=>PROMO&&PROMO.sets.find(x=>x.art===a);
const gUntil=()=>{try{return new Date(PROMO.until+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long'});}catch(e){return PROMO.until;}};
function glowFont(){if(glowFont.done||!PIMG.font_gv)return;const st=document.createElement('style');st.textContent='@font-face{font-family:"KGlow";src:url('+PIMG.font_gv+') format("woff2");font-display:swap}';document.head.appendChild(st);glowFont.done=1;}
const SNOW=`<svg viewBox="-50 -50 100 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round">${[0,60,120,180,240,300].map(a=>`<g transform="rotate(${a})"><path d="M0-6V-46M0-16l-7-7M0-16l7-7M0-28l-9-9M0-28l9-9M0-39l-5-5M0-39l5-5"/></g>`).join('')}<circle r="6"/></g></svg>`;
let GLOW_PREV=false;
function glowMode(on){if(on===GLOW_PREV)return;GLOW_PREV=on;document.documentElement.classList.toggle('glowmode',on);
  try{const m=document.querySelector('meta[name="theme-color"]');if(on){if(m)m.setAttribute('content','#0B1650');window.__klappBars&&window.__klappBars('#0B1650',true);}else{const a=window.__klappLookTU;if(a)window.__klappApplyLook(a[0],a[1]);}}catch(e){}}
function glowBanner(){if(!promoOn())return '';glowFont();
  return `<button class="glowban" data-glow aria-label="Рождественская коллекция Let it glow">${PIMG.banner?`<img src="${PIMG.banner}" alt="">`:''}<span class="gtw" aria-hidden="true"></span><span class="tx"><small>${esc(PROMO.title)}</small><b class="gscript">${esc(PROMO.name)}</b><span>${PROMO.sets.length} подарочных наборов · до ${esc(gUntil())}</span></span></button>`;}
const gNum=st=>String(st.n).padStart(2,'0')+' / '+PROMO.sets.length;
function gCard(st){return `<button class="gcard" data-glowset="${st.art}" style="--box:${st.box}"><span class="gimg">${PIMG[st.art]?`<img src="${PIMG[st.art]}" alt="" loading="lazy" decoding="async">`:''}</span><span class="gn">${gNum(st)}</span><span class="glab">${esc(st.lab)}</span><b>${nice(st.name)}</b><span class="gart">Арт. ${esc(st.art)} · ${st.items.length} ${plural(st.items.length,'предмет','предмета','предметов')}</span></button>`;}
function gMini(st,note){return `<button class="gmini" data-glowset="${st.art}" style="--box:${st.box}">${thumb(st._id)}<span class="tx"><b>${nice(st.name)}</b><span>Арт. ${esc(st.art)}${note?' · '+esc(note):''}</span></span>${I.go}</button>`;}
let GP={m:'task',i:0};
function giftHTML(){const L=GP.m==='task'?PROMO.byTask:PROMO.byCase;const i=Math.min(GP.i,L.length-1),cur=L[i];
  return `<div id="gpick"><div class="gseg" role="tablist">${[['task','По задаче кожи'],['case','По поводу']].map(([k,l])=>`<button role="tab" data-gpm="${k}" aria-selected="${GP.m===k}">${l}</button>`).join('')}</div>
   <div class="gchipsx">${L.map((x,j)=>`<button data-gpi="${j}" aria-pressed="${j===i}">${esc(x.t)}</button>`).join('')}</div>
   ${cur.d?`<p class="gnote">${esc(cur.d)}</p>`:''}<div class="glist">${cur.s.map(a=>gSet(a)).filter(Boolean).map(st=>gMini(st,cur.n&&cur.n[st.art])).join('')}</div></div>`;}
function gRef(r){if(!r)return null;if(r.startsWith('set:'))return {attr:`data-glowset="${r.slice(4)}"`,set:gSet(r.slice(4))};if(r.startsWith('line:'))return {attr:`data-line="${r.slice(5)}"`,line:byId[r.slice(5)]};const p=itemById[r];return p?{attr:`data-item="${esc(r)}"`,p}:null;}
VIEWS.glow=function(s){
  if(!PROMO) return VIEWS.home(s);
  GLOW_ON=true; glowFont();
  const sky='<div class="gsky" aria-hidden="true"></div>';
  if(s.set){const st=gSet(s.set); if(!st) return VIEWS.glow({});
    const it=itemById[st._id], G=PROMO.groups.find(g=>g.id===st.g), k=PROMO.sets.indexOf(st), prev=PROMO.sets[k-1], next=PROMO.sets[k+1];
    setTop(st.name,true);
    const rows=st.items.map(x=>{const R=gRef(x.ref);
      if(R&&R.p){const p=R.p, act=(p.actives||[]).filter(a=>!a.x&&a.n).slice(0,3).map(a=>a.n);
        return `<button class="gitem" ${R.attr}>${thumb(p._id)}<span class="tx"><b>${nice(x.t)}${x.v?` <em>${esc(x.v)}</em>`:''}</b><span class="gsub"><span class="art">${esc(p.art)}</span>${nice(p.name)} · ${esc(p._l.name)}${p.vol&&p.vol!==x.v?` · в каталоге ${esc(p.vol)}`:''}</span>${act.length?`<span class="gact">${act.map(a=>esc(a)).join(' · ')}</span>`:''}<span class="glink">Состав и карточка препарата</span></span>${I.go}</button>`;}
      if(R&&R.line) return `<button class="gitem" ${R.attr}><span class="gdot"></span><span class="tx"><b>${nice(x.t)}${x.v?` <em>${esc(x.v)}</em>`:''}</b><span class="gsub">Линия ${esc(R.line.name)}</span><span class="glink">Препараты линии</span></span>${I.go}</button>`;
      return `<div class="gitem"><span class="gdot"></span><span class="tx"><b>${nice(x.t)}${x.v?` <em>${esc(x.v)}</em>`:''}</b></span></div>`;}).join('');
    const A=gRef(st.addref), K=gRef(st.kit);
    return `<div class="glowpg gdet" style="--box:${st.box}">${sky}
     <section class="gdhero"><span class="gsnow">${SNOW}</span><div class="gdimg">${PIMG[st.art]?`<img src="${PIMG[st.art]}" alt="${esc(st.name)}">`:''}</div>
      <p class="gk">${gNum(st)} · ${esc(G?G.name:'')}</p><span class="glab">${esc(st.lab)}</span><h1>${nice(st.name)}</h1><p class="gart">Арт. ${esc(st.art)}</p><p class="gdesc">${nice(st.desc)}</p>
      ${promoOn()?ordCtl(it):''}<button class="gshare" data-recsh="gift:${esc(st.art)}">${I.share}<span>Поделиться с клиентом</span></button></section>
     <div class="gquote">${nice(st.arg)}</div>
     <section class="gsec"><h3>В наборе</h3>${rows}</section>
     <section class="gsec"><h3>Применение</h3><p>${nice(st.use)}</p></section>
     <section class="gsec"><h3>Идеальный клиент</h3><ul>${st.ideal.map(x=>`<li>${nice(x)}</li>`).join('')}</ul></section>
     <section class="gsec"><h3>Добавьте к покупке</h3><p>${nice(st.add)}</p>${A&&A.set?gMini(A.set):A&&A.p?`<button class="gmini" ${A.attr}>${thumb(A.p._id)}<span class="tx"><b>Набор «${esc(A.p.sub||A.p.name)}»</b><span>${esc(A.p._l.name)} · процедура в кабинете</span></span>${I.go}</button>`:''}</section>
     ${K&&K.p&&!(A&&A.p&&A.p===K.p)?`<section class="gsec"><h3>Связка с кабинетом</h3><p>Процедура той же линии в кабинете — набор продлит результат дома на все праздники.</p><button class="gmini" ${K.attr}>${thumb(K.p._id)}<span class="tx"><b>Набор «${esc(K.p.sub)}»</b><span>${esc(K.p._l.name)} · процедура в кабинете</span></span>${I.go}</button></section>`:''}
     <nav class="gpn">${prev?`<button data-glowset="${prev.art}"><small>← Предыдущий</small><b>${nice(prev.name)}</b></button>`:'<span></span>'}${next?`<button data-glowset="${next.art}" style="text-align:right"><small>Следующий →</small><b>${nice(next.name)}</b></button>`:'<span></span>'}</nav>
     <button class="gall" data-glow>Вся коллекция</button>
     <p class="gslog">У вашей кожи много талантов. Мы раскроем их.</p></div>`;}
  setTop(PROMO.name,true);
  return `<div class="glowpg">${sky}
   <section class="ghero">${PIMG.hero?`<img class="ghimg" src="${PIMG.hero}" alt="Наборы коллекции Let it glow">`:''}<span class="gsnow">${SNOW}</span>
    <div class="ghtx"><p class="gk">KLAPP · ${esc(PROMO.title)}</p><h1 class="gscript">${esc(PROMO.name)}</h1><p class="glead">${esc(PROMO.lead)}</p>
    <div class="gstats">${PROMO.stats.map(([n,l])=>`<span><b>${esc(n)}</b>${esc(l)}</span>`).join('')}</div>${promoOn()?`<p class="guntil">В приложении до ${esc(gUntil())}</p>`:''}</div></section>
   <nav class="gjump">${PROMO.groups.map(g=>`<button data-gjump="${g.id}">${esc(g.name)}</button>`).join('')}<button data-gjump="pick">Подбор подарка</button><button data-gjump="cab">Кабинет → дом</button><button data-gjump="talk">Как предложить</button></nav>
   ${PROMO.groups.map((g,gi)=>`<section class="ggrp" id="g-${g.id}"><div class="ghead"><span class="gnum">0${gi+1}</span><h2>${esc(g.name)}</h2><p>${esc(g.sub)}</p></div><div class="gcards">${PROMO.sets.filter(st=>st.g===g.id).map(gCard).join('')}</div></section>`).join('')}
   <section class="ggrp" id="g-pick">${PIMG.hands?`<div class="ghands"><img src="${PIMG.hands}" alt="" loading="lazy"></div>`:''}<div class="ghead"><span class="gnum">✦</span><h2>Подбор подарка</h2><p>Спросите о задаче кожи или о том, кому подарок, — и предложите 1–2 набора, а не всю коллекцию</p></div>${giftHTML()}</section>
   <section class="ggrp" id="g-cab"><div class="ghead"><span class="gnum">✦</span><h2>Процедура в кабинете → подарок домой</h2><p>Клиент уже видит результат на своей коже — набор той же линии продлевает его на все праздники</p></div>
    <div class="gcab">${PROMO.cab.map(c=>{const R=gRef(c.k);const left=R&&R.p?`<button class="gck" ${R.attr}>${thumb(R.p._id)}<span><b>«${esc(R.p.sub)}»</b><small>${esc(R.p._l.name)}</small></span></button>`:R&&R.line?`<button class="gck" ${R.attr}><span><b>${esc(c.t||R.line.name)}</b><small>Линия ${esc(R.line.name)}</small></span></button>`:'';
      return `<div class="gcabrow">${left}<span class="garr">→</span><div class="gcs">${c.s.map(a=>gSet(a)).filter(Boolean).map(st=>`<button data-glowset="${st.art}">${nice(st.name)}</button>`).join('')}</div></div>`;}).join('')}</div></section>
   <section class="ggrp" id="g-talk"><div class="ghead"><span class="gnum">✦</span><h2>Как предложить клиенту</h2><p>Короткая фраза в нужный момент работает лучше длинной презентации</p></div>
    <div class="gphr">${PROMO.phrases.map(x=>`<div><small>${esc(x.t)}</small><p>«${nice(x.q)}»</p></div>`).join('')}</div>
    <div class="gobj">${PROMO.objections.map(x=>`<details><summary>${nice(x.q)}${I.plus}</summary><p>${nice(x.a)}</p></details>`).join('')}</div></section>
   <p class="gslog">У вашей кожи много талантов. Мы раскроем их.</p></div>`;
};
function glowSearch(q){if(!promoOn())return '';const m=mkMatch(q);if(m.nq.length<2)return '';
  const all=m.match(norm('let it glow рождественская коллекция новогодние подарочные наборы подарок праздник'));
  const hit=PROMO.sets.filter(st=>m.match(norm(st.name+' '+st.art+' '+st.items.map(x=>x.t).join(' '))));
  if(!all&&!hit.length) return '';
  return `<p class="sublbl" style="padding:12px 20px 4px">${esc(PROMO.name)} · ${esc(PROMO.title)}</p>${(hit.length?hit:[]).slice(0,6).map(st=>`<button class="row" data-glowset="${st.art}">${thumb(st._id)}<span class="tx"><span class="nm">${nice(st.name)}</span><span class="sb">Арт. ${esc(st.art)} · подарочный набор</span></span>${I.go}</button>`).join('')}${!hit.length||all?`<button class="row" data-glow><span class="tx"><span class="nm">Вся коллекция «${esc(PROMO.name)}»</span><span class="sb">${PROMO.sets.length} подарочных наборов · до ${esc(gUntil())}</span></span>${I.go}</button>`:''}`;}
{const _r=results; results=function(q){return glowSearch(q)+_r(q);};}
function glowClick(d,b){
  if('glow' in d){go({tab:state.tab||'home',view:'glow'});return true;}
  if(d.glowset){go({tab:state.tab||'home',view:'glow',set:d.glowset});return true;}
  if(d.gjump){const el=document.getElementById('g-'+d.gjump);if(el){const t=el.getBoundingClientRect().top-main.getBoundingClientRect().top+main.scrollTop-64;main.scrollTo({top:t,behavior:'smooth'});}return true;}
  if(d.gpm){GP={m:d.gpm,i:0};const el=$('#gpick');if(el)el.outerHTML=giftHTML();buzz(6);return true;}
  if(d.gpi!==undefined){GP.i=+d.gpi;const el=$('#gpick');if(el)el.outerHTML=giftHTML();buzz(6);return true;}
  return false;
}

