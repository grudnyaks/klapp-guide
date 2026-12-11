/* ---------- Let it glow: сезонная промостраница и постоянная лимитированная коллекция ----------
   Баннер и промостраница на главной действуют только в даты акции. В каталоге после алфавита,
   поиске, заказе, избранном и «недавних» наборы остаются постоянно. Их товарные карточки используют
   обычный интерфейс каталога; в ITEMS наборы не добавляются, чтобы не попадать в тесты и подбор. */
const PROMO=D.promo||null, PIMG=(D.img&&D.img.promo)||{};
const promoOn=()=>!!(PROMO&&todayS()>=PROMO.from&&todayS()<=PROMO.until);
const GIFTS=[];
if(PROMO){PROMO.sets.forEach(st=>{const id='gift:'+st.art;st._id=id;const it={_id:id,_f:'gift',art:st.art,name:st.name,sub:st.name,desc:st.desc,vol:'подарочный набор',_l:{id:'limited',name:'Лимитированная коллекция'},_set:st};itemById[id]=it;GIFTS.push(it);if(PIMG[st.art]){PH[id]=PIMG[st.art];PH_KEYS.add(id);}});}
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

/* Постоянный раздел после последней буквы каталога. Не зависит от promoOn(). */
function limitedProgress(){const ids=GIFTS.map(x=>x._id),n=ids.filter(id=>SEEN.has(id)).length;return {ids,n,p:n/(ids.length||1)};}
function limitedSeenHTML(){const z=limitedProgress();return `<p class="lseen"><span class="lsr" style="--p:${z.p.toFixed(3)}"></span>${z.n===z.ids.length?'Все карточки коллекции просмотрены':`Просмотрено ${z.n} из ${z.ids.length}`}<span class="lsn">· просмотренные отмечены красной галочкой</span></p>`;}
function limitedCatalogRows(){
  if(!PROMO)return '';
  const z=limitedProgress();return `<div class="limited-letter" id="L-limited"><button class="row${z.n?' lp':''}${z.n&&z.n===z.ids.length?' lpf':''}" data-limited${z.n?` style="--p:${z.p.toFixed(3)}"`:''} aria-label="Лимитированная коллекция: просмотрено ${z.n} из ${z.ids.length}"><span class="tx"><span class="nm">Лимитированная коллекция</span><span class="sb">${GIFTS.length} ${plural(GIFTS.length,'подарочный набор','подарочных набора','подарочных наборов')} · без теста</span></span><span class="mx"><s></s><s></s><s class="r on"></s></span></button></div>`;
}
VIEWS.limited=function(){
  setTop('Лимитированная коллекция',true);
  return `<section class="lhead"><p class="kick">Подарочные наборы</p><h1>Лимитированная коллекция</h1><p>${GIFTS.length} подарочных наборов. В каждой карточке — описание, состав с переходами к препаратам, эффекты и для кого подходит набор.</p>${limitedSeenHTML()}</section>${GIFTS.map(prow).join('')}`;
};
function giftComp(x){
  const R=gRef(x.ref),vol=x.v?`<span>${esc(x.v)}</span>`:'';
  if(R&&R.p)return `<li><button class="gref" data-item="${esc(R.p._id)}"><span class="grefname">${nice(x.t)}</span><small>Арт. ${esc(R.p.art)} · ${nice(R.p.name)} · ${esc(R.p._l.name)} →</small></button>${vol}</li>`;
  if(R&&R.line)return `<li><button class="gref" data-line="${esc(R.line.id)}"><span class="grefname">${nice(x.t)}</span><small>Препараты линии ${esc(R.line.name)} →</small></button>${vol}</li>`;
  return `<li><div class="gref"><span class="grefname">${nice(x.t)}</span></div>${vol}</li>`;
}
function giftView(p){
  const st=p._set;if(!st)return VIEWS.limited();
  pushRecent(p._id);markSeen(p._id);
  setTop(st.name,true,`<button class="act star" data-fav="${esc(p._id)}" aria-pressed="${isFav(p._id)}" aria-label="В избранное">${I.star}</button>`);
  const anch=[['a-top','Описание'],['a-set','Состав'],['a-eff','Эффекты'],['a-ideal','Для кого']];
  return `${photo(p._id)}<section class="phead">
    <div class="track"><s class="on"></s><span>Подарочный набор</span></div>
    <p class="lbl">${esc(grpName())} · <button data-limited>Лимитированная коллекция</button></p>
    <h1>${nice(st.name)}</h1>
    <div class="chips"><span class="k">арт. ${esc(st.art)}</span><span>подарочный набор</span></div>
    <nav class="anch" aria-label="Разделы карточки">${anch.map(([id,l])=>`<button data-anch="${id}">${l}</button>`).join('')}</nav>
    <p class="lead" id="a-top">${nice(st.desc)}</p>
  </section>
  <section class="sec" id="a-set"><h2>Состав набора</h2><ul class="comp limited-comp">${st.items.map(giftComp).join('')}</ul></section>
  <section class="sec" id="a-eff"><h2>Эффекты</h2><ul class="eff"><li>${nice(st.arg)}</li></ul></section>
  <section class="sec" id="a-ideal"><h2>Идеальный клиент</h2><ul class="eff">${st.ideal.map(x=>`<li>${nice(x)}</li>`).join('')}</ul></section>
  <div class="sec"><button class="twin" data-limited><span class="tx"><small>Постоянный раздел каталога</small><span class="mono">Лимитированная коллекция</span></span>${I.go}</button>
   <button class="errlink" data-errgo="${esc(p._id)}">Нашли неточность в карточке? Сообщите</button></div>
  <div class="pbar">${ordCtl(p)}<button class="pb ic" data-recsh="${esc(p._id)}" aria-label="Поделиться: моя рекомендация" title="Поделиться">${I.share}<span>Поделиться</span></button></div>`;
}

VIEWS.glow=function(s){
  if(!PROMO) return VIEWS.home(s);
  if(s.set){const st=gSet(s.set);return st?giftView(itemById[st._id]):VIEWS.limited();}
  GLOW_ON=true; glowFont();
  const sky='<div class="gsky" aria-hidden="true"></div>';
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
function glowSearch(q){if(!PROMO)return '';const m=mkMatch(q);if(m.nq.length<2)return '';
  const all=m.match(norm('лимитированная коллекция let it glow рождественская коллекция новогодние подарочные наборы подарок праздник'));
  const hit=PROMO.sets.filter(st=>m.match(norm(st.name+' '+st.art+' '+st.desc+' '+st.arg+' '+st.ideal.join(' ')+' '+st.items.map(x=>x.t).join(' '))));
  if(!all&&!hit.length) return '';
  return `<p class="sublbl" style="padding:12px 20px 4px">Лимитированная коллекция</p>${(hit.length?hit:[]).slice(0,6).map(st=>`<button class="row" data-item="${esc(st._id)}">${thumb(st._id)}<span class="tx"><span class="nm">${nice(st.name)}</span><span class="sb">Арт. ${esc(st.art)} · подарочный набор</span></span>${I.go}</button>`).join('')}${!hit.length||all?`<button class="row" data-limited><span class="tx"><span class="nm">Лимитированная коллекция</span><span class="sb">${PROMO.sets.length} подарочных наборов · постоянный раздел каталога</span></span>${I.go}</button>`:''}`;}
{const _r=results; results=function(q){return glowSearch(q)+_r(q);};}
function glowClick(d,b){
  if('limited' in d){go({tab:'catalog',view:'limited'});return true;}
  if('glow' in d){go({tab:state.tab||'home',view:'glow'});return true;}
  if(d.glowset){go({tab:state.tab||'home',view:'item',id:'gift:'+d.glowset});return true;}
  if(d.gjump){const el=document.getElementById('g-'+d.gjump);if(el){const t=el.getBoundingClientRect().top-main.getBoundingClientRect().top+main.scrollTop-64;main.scrollTo({top:t,behavior:'smooth'});}return true;}
  if(d.gpm){GP={m:d.gpm,i:0};const el=$('#gpick');if(el)el.outerHTML=giftHTML();buzz(6);return true;}
  if(d.gpi!==undefined){GP.i=+d.gpi;const el=$('#gpick');if(el)el.outerHTML=giftHTML();buzz(6);return true;}
  return false;
}

window.__klappLimited={
  ids:()=>GIFTS.map(x=>x._id),
  progress:()=>limitedProgress(),
  model:id=>{const p=itemById[id];if(!p||!p._set)return null;const st=p._set;return {name:st.name,items:st.items.length,ideal:st.ideal.length,arg:st.arg};},
  refs:()=>[...document.querySelectorAll('#a-set [data-item],#a-set [data-line]')].map(b=>b.dataset.item?!!itemById[b.dataset.item]:!!byId[b.dataset.line]),
  expired:()=>{const old=[PROMO.from,PROMO.until];PROMO.from='2000-01-01';PROMO.until='2000-01-02';const r={off:!promoOn(),banner:glowBanner()==='',catalog:limitedCatalogRows(),search:glowSearch('1349'),order:oResults('1349')};PROMO.from=old[0];PROMO.until=old[1];return r;},
  dates:(f,u)=>{const old=[PROMO.from,PROMO.until];PROMO.from=f;PROMO.until=u;return old;}
};

