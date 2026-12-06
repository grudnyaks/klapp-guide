/* ---------- views ---------- */
const VIEWS={};
VIEWS.gloss_=null;
VIEWS.lines=function(){
  setTop('',false);
  const list=LINES;
  const letters={}; list.forEach(L=>{const c=L.name[0].toUpperCase();(letters[c]=letters[c]||[]).push(L);});
  const keys=Object.keys(letters);
  const total=ITEMS.filter(i=>i._f!=='kit').length;
  return `<section class="intro"><h1>Гид по ассортименту KLAPP</h1><p>${LINES.length} линий от A до X: профессиональные препараты для кабинета, процедурные наборы и домашний уход — ${total} препаратов и ${ITEMS.length-total} наборов.</p></section>
  <div class="legend"><span><span class="mx"><s></s><s></s><s class="r"></s></span>&nbsp;кабинет · набор · дом</span></div>
  ${tgLine()}
  <nav class="rail" aria-label="Алфавит">${keys.map(c=>`<button data-jump="${c}">${c}</button>`).join('')}</nav>
  <div class="alpha">${keys.map(c=>`<div class="letter" id="L-${c}"><b>${c}</b><em>${letters[c].length} ${plural(letters[c].length,'линия','линии','линий')}</em></div>`+
    letters[c].map(L=>{const ids=[...L.pro,...L.home,...L.kits].map(i=>i._id),n=ids.filter(id=>SEEN.has(id)).length,pr=n/(ids.length||1);return `<button class="row${n?' lp':''}${n&&n===ids.length?' lpf':''}" data-line="${L.id}"${n?` style="--p:${pr.toFixed(3)}" aria-label="${esc(L.name)}: просмотрено ${n} из ${ids.length}"`:''}><span class="tx"><span class="nm">${esc(L.name)}</span><span class="sb">${esc(L.task)}</span></span>${mx(L)}</button>`;}).join('')).join('')}</div>
  ${typeof limitedCatalogRows==='function'?limitedCatalogRows():''}
  <p class="foot">данные по материалам KLAPP 2026</p>`;
};
// 4.63: «на сколько хватит» — дом: cm (доза × раз в день), кабинет: por (доза на процедуру)
const fmtN=x=>String(+(+x).toFixed(2)).replace('.',',');
function lastsInfo(p){
  if(p._f==='home'&&p.cm&&p.cm.qty&&p.cm.dose&&p.cm.fpd){const d=Math.round(p.cm.qty/(p.cm.dose*p.cm.fpd));if(!(d>0))return null;
    const u=p.cm.cat==='amp'?'амп.':(p.cm.unit||'мл');const per=p.cm.fpd>=1?(p.cm.fpd===1?'раз в день':p.cm.fpd===2?'утром и вечером':p.cm.fpd+' раза в день'):((w=>Math.abs(w-Math.round(w))>.1?Math.floor(w)+'–'+Math.ceil(w)+' раза в неделю':Math.round(w)+' '+plural(Math.round(w),'раз','раза','раз')+' в неделю')(p.cm.fpd*7));
    const big=d>=75?'≈ '+Math.round(d/30)+' '+plural(Math.round(d/30),'месяц','месяца','месяцев'):'≈ '+d+' '+plural(d,'день','дня','дней');
    return {big,sub:'Упаковки хватит · '+fmtN(p.cm.dose)+' '+u+' за раз, '+per};}
  if(p._f==='pro'&&p.por&&p.por.qty&&p.por.dose){const n=Math.floor(p.por.qty/p.por.dose+1e-9);if(!(n>0))return null;
    return {big:'≈ '+n+' '+plural(n,'процедура','процедуры','процедур'),sub:'Из упаковки '+fmtN(p.por.qty)+' '+p.por.unit+' · '+fmtN(p.por.dose)+' '+p.por.unit+' на процедуру'};}
  return null;}
function lastsBlock(p){const x=lastsInfo(p);return x?`<section class="sec" id="a-lasts"><div class="lasts"><b>${esc(x.big)}</b><span>${esc(x.sub)}</span></div><p class="snote" style="margin-top:6px">Ориентир по нормам KLAPP — фактический расход зависит от зоны и техники нанесения.</p></section>`:'';}
function plural(n,a,b,c){n=Math.abs(n)%100;const n1=n%10;if(n>10&&n<20)return c;if(n1>1&&n1<5)return b;if(n1===1)return a;return c;}

VIEWS.line=function(s){
  const L=byId[s.id]; if(!L) return VIEWS.lines();
  setTop(L.name,true);
  const tabs=['pro','kit','home'].filter(k=>L.fmt[k]);
  const cur=s.seg&&L.fmt[s.seg]?s.seg:tabs[0];
  const cnt={pro:L.pro.length,kit:L.kits.length,home:L.home.length};
  let body='';
  if(cur==='pro'){
    const steps={}; L.pro.forEach(p=>{(steps[p.step]=steps[p.step]||[]).push(p);});
    const devs=DEVICES.filter(d=>d._l===L);
    body=(devs.length?`<div class="grp cc-grp">Аппаратные методики</div>`+devs.map(d=>deviceRow(d)).join(''):'')+
      Object.keys(steps).sort().map(n=>`<div class="grp">${esc(CATNAME(+n))}</div>`+steps[n].map(prow).join('')).join('');
  } else if(cur==='kit'){
    body=L.kits.map(k=>`<button class="prow${SEEN.has(k._id)?' seen':''}" data-item="${esc(k._id)}">${thumb(k._id)}<span class="art">${esc(k.art)}</span><span class="tx"><span class="nm">«${esc(k.sub)}»${k.status==='soon'?' <i class="stm">скоро в архив</i>':''}</span><span class="sb">${esc(k.tags)}</span></span><span class="vol">${esc(k.time)}</span></button>`).join('')+recHomeBtn();
  } else {
    body=L.home.map(prow).join('');
  }
  return `<section class="lhead${L.id==='clinicalcare'?' cc-line':''}">
    <p class="kick">${esc(grpName(L.group))}${L.spec?' · '+esc(L.spec):''}</p>
    <h1>${esc(L.name)}</h1>
    ${L.full!==L.name?`<p class="full">${esc(L.full)}</p>`:''}
    <p>${nice(L.tagline||L.task)}</p>
    <div class="fmtline">${['pro','kit','home'].map(k=>`<span class="${L.fmt[k]?'':'off'}"><span class="mx"><s class="${k==='home'?'r ':''}${L.fmt[k]?'on':''}"></s></span>${k==='pro'?'Кабинет':k==='kit'?'Процедурный набор':'Домашний уход'}</span>`).join('')}</div>
    ${L.soon?`<div class="notice">${esc(L.soon)}</div>`:''}
    ${(()=>{const ids=[...L.pro,...L.home,...L.kits].map(i=>i._id),n=ids.filter(id=>SEEN.has(id)).length;return `<p class="lseen"><span class="lsr" style="--p:${(n/(ids.length||1)).toFixed(3)}"></span>${n===ids.length?'Все карточки линии просмотрены':`Просмотрено ${n} из ${ids.length}`}<span class="lsn">· просмотренные отмечены красной галочкой</span></p>`;})()}
    <button class="btn ghost sm" style="margin-top:16px" data-qstart="line:${L.id}">${I.test} Тест по линии${best('line:'+L.id)!==null?' · лучший '+best('line:'+L.id)+'%':''}</button>
  </section>
  <div class="seg stk" role="tablist">${tabs.map(k=>`<button role="tab" aria-selected="${k===cur}" data-seg="${k}">${FMT[k]}<sup>${cnt[k]}</sup></button>`).join('')}</div>
  ${body||'<p class="empty">В этой категории препаратов нет.</p>'}`;
};
function inciBox(it,label,keys,ref){
  if(isDemo())return `<button class="incibox acclk" data-acclk>${label?esc(label)+' · ':''}${it.length} компонентов — откроется по коду доступа</button>`;   /* 4.15.5: пробный режим */
  keys=keys||new Set(); let lab='';
  const parts=it.map(t=>{const txt=Array.isArray(t)?t[0]:t, c=Array.isArray(t)?compById[t[1]]:null; let pre='', body=txt;
    const m=body.match(/^⟦([^⟧]+)⟧\s*/); if(m){pre=`<span class="lab">${esc(m[1].charAt(0)+m[1].slice(1).toLowerCase())}:</span> `; body=body.slice(m[0].length);}
    if(!c) return pre+esc(body);
    const cls=c.g&&keys.has(c.g)?'k':c.r==='active'?'a':'f';
    return pre+`<span class="il ${cls}" role="link" tabindex="0" data-c="${c.id}">${esc(body)}${c.r==='allergen'?'<sup>*</sup>':''}</span>`;});
  const hasAl=it.some(t=>Array.isArray(t)&&compById[t[1]]&&compById[t[1]].r==='allergen');
  return `<details class="incibox${label?' mini':''}"><summary>${label?esc(label)+' · ':''}${it.length} компонентов${I.plus}</summary>
   <p class="lg"><span class="il k">ключевые активы</span> · <span class="il a">активные компоненты</span>${hasAl?' · <sup>*</sup> аллерген отдушки по регламенту ЕС':''}<br>Нажмите на любой компонент — откроется пояснение.</p>
   <div class="inci">${parts.join(', ')}</div>${ref?`<div class="incibt"><button class="btn ghost sm" data-incicp="${esc(ref)}">Копировать</button><button class="btn ghost sm" data-incish="${esc(ref)}">Отправить</button></div>`:''}</details>`;
}
function actRow(a){
  const gs=(a.g||[]).filter(g=>gById[g]);
  const comp=gs.length===1?(gById[gs[0]].comp||[]).filter(c=>gById[c]):[];
  const tag='';
  const compH=comp.length?`<div class="gchips comp">${comp.map(c=>`<button data-g="${c}">${esc(gById[c].n)}</button>`).join('')}</div>`:'';
  if(gs.length===1) return `<button class="ga" data-g="${gs[0]}"><span class="tx"><b>${nice(a.n)}</b>${tag}${a.t?`<span>${nice(a.t)}</span>`:''}</span>${I.go}</button>`+(compH?`<div style="padding:0 0 10px;margin-top:-6px;border-bottom:1px solid var(--line)"><span style="font-size:12px;color:var(--muted)">Состав комплекса:</span>${compH}</div>`:'');
  return `<div><b>${nice(a.n)}</b>${tag}${a.t?`<span>${nice(a.t)}</span>`:''}${gs.length?`<div class="gchips">${gs.map(g=>`<button data-g="${g}">${esc(gById[g].n)}</button>`).join('')}</div>`:''}</div>`;
}
function prow(p){
  /* 4.15.3: набор в избранном/недавних — у него title/sub/intro вместо name/desc (раньше строка была пустой) */
  if(p._f==='kit'&&!p.name)p={...p,name:`${p.title||''}${p.sub?' «'+p.sub+'»':''}`,desc:p.intro||'',vol:p.time||''};
  return `<button class="prow${SEEN.has(p._id)?' seen':''}" data-item="${esc(p._id)}">${thumb(p._id)}<span class="art">${esc(p.art)}</span><span class="tx"><span class="nm">${nice(p.name)}${p.status==='soon'?' <i class="stm">скоро в архив</i>':''}${stkTag(p)}</span><span class="sb">${nice(p.desc)}</span></span><span class="vol">${esc(p.vol)}</span></button>`;
}

VIEWS.item=function(s){
  const dev=deviceById[s.id]; if(dev) return deviceView(dev);
  const p=itemById[s.id]; if(!p) return VIEWS.lines();
  if(p._f==='my') return VIEWS.myp({id:p._id});
  if(p._f==='gift') return giftView(p);
  if(p._f==='kit') return kitView(p);
  const L=p._l;
  setTop(p.name,true,`<button class="act star" data-fav="${esc(p._id)}" aria-pressed="${isFav(p._id)}" aria-label="В избранное">${I.star}</button>`);
  const tw=twin(p); pushRecent(p._id); markSeen(p._id);
  const inC=CMP.includes(p._id);
  const anch=[['a-top','Описание'],p.how?['a-how','Применение']:null,p.org?['a-org','Ощущения']:null,p.actives&&p.actives.length?['a-act','Активы']:null,p.px||(p.it&&p.it.length)?['a-px','Для профи']:null,p.it?['a-inci','Состав']:null].filter(Boolean);
  const pbar=`<div class="pbar">${ordCtl(p)}<button class="pb ${inC?'on':''}" data-${inC&&CMP.length>=2?'cmpgo':'cmptoggle'}="${esc(p._id)}">⇄ <span>${inC?(CMP.length>=2?'Сравнить · '+CMP.length:'В сравнении'):'Сравнить'}</span></button>${p._f==='home'?`<button class="pb" data-asgo="${esc(p._id)}">${I.cab}<span>Клиенту</span></button><button class="pb ic" data-recsh="${esc(p._id)}" aria-label="Поделиться: моя рекомендация" title="Поделиться">${I.share}<span>Поделиться</span></button>`:p._f==='pro'&&canSharePro()?`<button class="pb ic" data-recsh="${esc(p._id)}" aria-label="Поделиться: моя рекомендация" title="Поделиться">${I.share}<span>Поделиться</span></button>`:''}</div>`;
  const track=p._f==='pro'?`<div class="track"><s class="on"></s><span>Кабинет · ${esc(CATNAME(p.step))}</span></div>`
    :`<div class="track"><s class="on"></s><span>Домашний уход</span></div>`;
  return `${photo(p._id)}<section class="phead${L.id==='clinicalcare'?' cc-line':''}">${track}
    <p class="lbl">${esc(grpName(L.group))} · <button data-line="${L.id}">${esc(L.name)}</button></p>
    <h1>${nice(p.name)}</h1>
    ${p.en?`<p class="full mono" style="margin:-4px 0 8px;color:var(--muted);font-weight:300">${esc(p.en)}</p>`:''}
    <div class="chips"><span class="k">арт. ${esc(p.art)}</span>${p.vol?`<span>${esc(p.vol)}</span>`:''}${p.ph?`<span>pH ${esc(p.ph)}</span>`:''}<button class="altb" data-alt="${esc(p._id)}">⇆ Альтернатива</button></div>${stkPlate(p)}
    <nav class="anch" aria-label="Разделы карточки">${anch.map(([id,l])=>`<button data-anch="${id}">${l}</button>`).join('')}</nav>
    <p class="lead" id="a-top">${nice(p.desc)}</p>
    ${p.org&&p.org.notes?`<div class="pnotes">${p.org.notes.map(n=>`<div>${/встрях/i.test(n)?'↻':'!'}<span>${esc(n)}</span></div>`).join('')}</div>`:''}
  </section>
  ${p.ideal?`<section class="sec"><h2>Идеальный клиент</h2><p>${nice(p.ideal)}</p></section>`:''}
  ${p.how?`<section class="sec" id="a-how"><h2>Как применять</h2><p>${nice(p.how)}</p>${p.when?`<p class="when">${esc(p.when)}</p>`:''}</section>`:''}
  ${p.nb?`<div class="pad"><div class="redbox"><b>NB</b><p>${nice(p.nb)}</p></div></div>`:''}
  ${p.effects&&p.effects.length?`<section class="sec"><h2>Эффекты</h2><ul class="eff">${p.effects.map(e=>`<li>${nice(e)}</li>`).join('')}</ul></section>`:''}
  ${p.org?`<section class="sec" id="a-org"><h2>Органолептика</h2><div class="orgl">${[['Текстура',p.org.tex+(p.org.col?' · '+p.org.col:'')],['Аромат',p.org.aroma],['Ощущения на коже',p.org.feel],['Финиш',p.org.fin]].map(([k,v])=>`<div><small>${k}</small><span>${esc(v)}</span></div>`).join('')}</div><p class="snote" style="margin-top:6px">Восприятие текстуры и аромата индивидуально — протестируйте препарат самостоятельно в офисе.</p></section>`:''}
  ${lastsBlock(p)}
  ${p.actives&&p.actives.length?`<section class="sec" id="a-act"><h2>Ключевые активы</h2><div class="acts">${p.actives.map(actRow).join('')}</div></section>`:''}
  ${pxBlock(p)}
  ${p.it?`<section class="sec" id="a-inci"><h2>Состав INCI</h2>${inciBox(p.it,'',keySet(p.actives),p._id)}</section>`:''}
  ${tw?`<section class="sec"><h2>${p._f==='pro'?'Продолжение дома':'В кабинете'}</h2><button class="twin" data-item="${esc(tw._id)}"><span class="tx"><small>${tw._f==='pro'?'Профессиональный объём':'Домашний уход'} · арт. ${esc(tw.art)} · ${esc(tw.vol)}</small><span class="mono">${nice(tw.name)}</span></span>${I.go}</button></section>`:''}
  <section class="sec"><h2>Другие препараты линии</h2></section>
  ${(p._f==='pro'?L.pro:L.home).filter(x=>x!==p).slice(0,6).map(prow).join('')}
  <div class="sec"><button class="twin" data-line="${L.id}"><span class="tx"><small>Вся линия</small><span class="mono">${esc(L.full)}</span></span>${I.go}</button>
   <button class="errlink" data-errgo="${esc(p._id)}">Нашли неточность в карточке? Сообщите</button></div>${pbar}`;
};
function kitView(k){
  const L=k._l; pushRecent(k._id); markSeen(k._id);
  setTop('«'+k.sub+'»',true,`<button class="act star" data-fav="${esc(k._id)}" aria-pressed="${isFav(k._id)}" aria-label="В избранное">${I.star}</button>`);
  return `${photo(k._id)}<section class="phead">
    <div class="track"><s class="on"></s><span>Процедурный набор</span></div>
    <p class="lbl">${esc(grpName(L.group))} · <button data-line="${L.id}">${esc(L.name)}</button></p>
    <h1>${esc(k.title)}<br>«${esc(k.sub)}»</h1>
    <p class="lbl" style="color:var(--red)">${esc(k.tags)}</p>
    ${stkPlate(k)}<div class="kitbtns">${k.steps&&k.steps.length?`<button class="btn sm" data-runk="${esc(k._id)}">▶ Режим процедуры</button>`:''}<button class="btn ghost sm" data-alt="${esc(k._id)}">⇆ Альтернатива</button>${(D.kitvid||{})[k.art]?`<a class="btn red sm vbtn" href="${esc(D.kitvid[k.art])}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>Видеопротокол</a>`:''}</div>
    <p class="lead">${nice(k.intro)}</p>
    ${k.bullets.length?`<ul class="bul" style="margin-top:8px">${k.bullets.map(b=>`<li>${nice(b)}</li>`).join('')}</ul>`:''}
    <div class="trio"><div><small>Время</small><b>${esc(k.time)}</b></div><div><small>Курс</small><b>${esc(k.course)}</b></div><div><small>Частота</small><b>${esc(k.freq)}</b></div></div>
  </section>
  ${k.feature?`<div class="pad"><div class="redbox"><b>★</b><p>${nice(k.feature)}</p></div></div>`:''}
  <section class="sec"><h2>Идеальный клиент</h2><ul class="bul">${k.ideal.map(b=>`<li>${nice(b)}</li>`).join('')}</ul></section>
  <section class="sec"><h2>Состав набора</h2><ul class="comp">${k.composition.map((c,ci)=>{const m=c.replace(/^\d+\.\s*/,'').match(/^(.*?)\s+([\d,.]+\s*(?:мл|г|шт).*)$/);return `<li>${nice(m?m[1]:c)}<span>${esc(m?m[2]:'')}</span></li>`+(k.cit&&k.cit[ci]?`<li class="cinci">${inciBox(k.cit[ci],'INCI',new Set(k.gi||[]),k._id+'@'+ci)}</li>`:'')}).join('')}</ul></section>
  ${pxKitBlock(k)}
  ${k.steps.length?`<section class="sec"><h2>Протокол по шагам</h2>${(D.kitvid||{})[k.art]?`<a class="vline" href="${esc(D.kitvid[k.art])}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>Смотреть процедуру на видео<i>→</i></a>`:''}${k.steps.map((st,i)=>`<div class="step"><div class="n">${i+1}</div><div><h3>${nice(st.name)}</h3>${st.dose?`<div class="d">в наборе: ${esc(st.dose)}</div>`:''}${st.tags?`<div class="tg">${esc(st.tags)}</div>`:''}<p class="sdesc">${nice(st.desc||st.how)}</p>${st.desc&&st.how?`<p class="show"><b>Как выполнять</b><span>${nice(st.how)}</span></p>`:''}${st.it?inciBox(st.it,'INCI',keySet(st.actives),k._id+'#'+i):''}${st.actives.length?`<ul>${st.actives.map(a=>`<li>${(a.g||[]).length===1&&gById[a.g[0]]?`<button data-g="${a.g[0]}">${nice(a.n)}</button>`:nice(a.n)}</li>`).join('')}</ul>`:''}</div></div>`).join('')}</section>`
   :`<div class="notice">Протокол набора с авторской массажной техникой подробно разбирается на семинаре ${esc(L.name)} с постановкой руки.</div>`}
  <div class="notice">В наборе нет препаратов для поверхностного очищения и тонизации — используйте кабинетные MLP Cleansing или Clean & Active. Остатки финишного средства вручите клиенту как знакомство с домашним уходом.</div>
  ${(L.home||[]).length?`<section class="sec"><h2>Домашний уход после набора</h2><p class="snote" style="margin:-4px 0 6px">Продолжение процедуры дома — средства линии ${esc(L.name)}. Назначьте клиенту 1–2 из них, чтобы результат держался до следующего визита.</p></section>
  ${L.home.filter(x=>x.status!=='arch').map((x,i)=>[x,i,typeof stkOf==='function'&&stkOf(x)==='o'?1:0]).sort((a,b)=>a[2]-b[2]||a[1]-b[1]).slice(0,6).map(x=>prow(x[0])).join('')}`:''}
  <div class="sec"><button class="twin" data-line="${L.id}"><span class="tx"><small>Вся линия</small><span class="mono">${esc(L.full)}</span></span>${I.go}</button></div>
  <div class="pbar">${ordCtl(k)}${k.steps&&k.steps.length?`<button class="pb" data-runk="${esc(k._id)}">▶ <span>Процедура</span></button>`:''}<button class="pb" data-recsh="${esc(k._id)}" aria-label="Поделиться: моя рекомендация">${I.share}<span>Поделиться</span></button></div>`;
}

/* 4.24: «Подбор» — три раздела с подвкладками: Профуход / Наборы / Дом */
const PICK_G=[['pro','Профуход',[['step','По шагам'],['proto','Протоколы'],['myproto','Мои протоколы']]],['kits','Наборы',[['kits','Все наборы'],['kitst','По задаче']]],['home','Дом',[['sym','По состоянию'],['spec','По задаче'],['schemes','Рекомендация']]]];   /* 4.57: «Схемы» и «Моя рекомендация» — один вход (решение 18.11, шаг 1) */
const pickGrp=m=>(PICK_G.find(g=>g[2].some(x=>x[0]===m))||PICK_G[2])[0];
const recSeg=k=>`<div class="fsz rkseg" role="group" aria-label="Что рекомендуем"><button data-rk="sch" aria-pressed="${k==='sch'}">Схема ухода</button><button data-rk="one" aria-pressed="${k==='one'}">Один препарат</button></div>`;
const recHomeBtn=()=>`<div class="rechome"><p>Процедура — только половина результата. Подберите клиенту уход между визитами.</p><button class="btn red" data-mode="sym">Рекомендовать домашний уход</button></div>`;
VIEWS.pick=function(s){
  setTop('',false);
  const mode=s.mode||'sym';
  let body='';
  if(mode==='sym'){
    body=`<div class="syms" style="padding:6px 20px 0">${(D.symptoms||[]).map(x=>`<button data-psym="${x.id}" aria-pressed="${PSYM.includes(x.id)}">${esc(x.n)}</button>`).join('')}</div><div id="psres">${psymRes()}</div>`;
  } else if(mode==='spec'){
    body=D.specs.map((sp,i)=>{const ls=LINES.filter(L=>L.spec===sp.n).sort((a,b)=>a.order-b.order);
      return `<div class="card"><button class="cardh" data-spec="${i}"><div class="hd"><span class="no">${i+1}</span><h3>${esc(sp.n)}</h3></div><p>${esc(sp.d)}</p></button><div class="tags">${ls.map(L=>`<button data-lineh="${L.id}">${esc(L.name)}</button>`).join('')}</div></div>`}).join('');
  } else if(mode==='schemes'&&s.rk==='one'){
    const q=norm(s.rq||''),L=ALLP.filter(p=>p._f==='home'&&p.status!=='arch'&&(!q||norm(p.name+' '+p.art+' '+p._l.name).includes(q)));
    body=recSeg('one')+`<section class="sec"><p>Выберите средство — откроется «Моя рекомендация»: фирменная карточка или сторис для клиента с вашей подписью.</p></section>
     <div class="rksearch"><input id="rk-q" type="search" placeholder="Название, артикул или линия" value="${esc(s.rq||'')}" autocomplete="off"></div>
     <div class="list" id="rk-list">${L.map(p=>prow(p).replace('data-item=','data-rkf="'+esc(norm(p.name+' '+p.art+' '+p._l.name))+'" data-recsh=')).join('')}</div><p class="snote" id="rk-none" style="padding:8px 20px;display:none">Ничего не нашли.</p>`;
  } else if(mode==='schemes'){
    body=recSeg('sch')+`<section class="sec"><p>Каждая схема — рутина (каждый день, утром и вечером) и расширение (курсами и по графику). Начните с рутины; когда клиент привыкнет к ежедневному уходу, добавляйте расширение по одному средству.</p></section>`+
   `<div class="filters" role="group" aria-label="Тип схем" style="padding-top:4px">${[['task','По задаче'],['type','По типу кожи'],['age','По возрасту'],['my','Мои']].map(([k,l])=>`<button class="fbtn" data-sgrp="${k}" aria-pressed="${(s.sg||'task')===k}">${l}</button>`).join('')}</div>`+
   ((s.sg||'task')==='my'?mySchemesHTML():D.schemes.filter(sc=>sc.grp===(s.sg||'task')).map((sc,i)=>`<details class="scheme" data-scht="${esc(sc.title)}" ${SCH_OPEN.has(sc.title)?'open':''}><summary><h3>${esc(sc.title)}</h3>${I.plus}</summary><div class="body">${schemeBody(sc)}</div></details>`).join(''))+
   `<p class="snote" style="padding:14px 20px 0">Схема — стартовая точка. Возрастные схемы ориентировочные: подбирайте уход по состоянию кожи, а не только по паспортному возрасту.</p>`;
  } else if(mode==='proto'){
    body=menuListHTML()+recHomeBtn();
  } else if(mode==='myproto'){
    body=protoListHTML()+recHomeBtn();
  } else if(mode==='step'){
    body=D.steps.map((st,i)=>{const n=LINES.reduce((a,L)=>a+L.pro.filter(p=>p.step===i+1).length,0);
      return `<button class="card" data-step="${i+1}"><div class="hd"><span class="no">${i+1}</span><h3>${esc(st.n)}</h3></div><p>${esc(st.d)}</p><div class="tags"><span>${n} ${plural(n,'препарат','препарата','препаратов')}</span></div></button>`}).join('')+recHomeBtn();
  } else if(mode==='kitst'){
    /* 4.24: наборы по задаче — по направлениям линий */
    const kr=k=>`<button class="prow" data-item="${esc(k._id)}">${thumb(k._id)}<span class="art">${esc(k.art)}</span><span class="tx"><span class="nm">${kitLbl(k)}${stkTag(k)}</span><span class="sb">${esc(k.ideal.slice(0,2).join('; '))}</span></span><span class="vol">${esc(k.time)}</span></button>`;
    body=D.specs.map(sp=>{const ks=ITEMS.filter(i=>i._f==='kit'&&i._l.spec===sp.n);return ks.length?`<div class="grp">${esc(sp.n)}</div>${ks.map(kr).join('')}`:'';}).join('')+recHomeBtn();
  } else {
    const all=ITEMS.filter(i=>i._f==='kit');
    body=all.map(k=>`<button class="prow" data-item="${esc(k._id)}">${thumb(k._id)}<span class="art">${esc(k.art)}</span><span class="tx"><span class="nm">${kitLbl(k)}</span><span class="sb">${esc(k.ideal.slice(0,2).join('; '))}</span></span><span class="vol">${esc(k.time)}</span></button>`).join('');
  }
  return `<section class="intro"><h1>Подбор</h1><p>${mode==='sym'?'Что беспокоит клиента? Отметьте одно или несколько состояний — подберём домашний уход и процедуру в кабинете.':mode==='schemes'?'Рекомендация клиенту: схема ухода или один препарат. Готовые схемы домашнего ухода по задаче, типу кожи и возрасту.':mode==='spec'?'Девять задач кожи — и линии домашнего ухода, которые их решают.':mode==='step'?'Кабинетные препараты по шагам процедуры.':mode==='proto'?'Готовые протоколы KLAPP с домашним уходом к каждому.':mode==='myproto'?'Ваши авторские протоколы: свои шаги, препараты KLAPP и свои средства. Любой готовый протокол можно скопировать сюда и поменять.':mode==='kitst'?'Процедурные наборы по задачам кожи.':'Процедурные наборы: всё для одной процедуры в индивидуальной упаковке.'}</p></section>
   <div class="seg stk" role="tablist">${PICK_G.map(([g,l,subs])=>`<button role="tab" aria-selected="${pickGrp(mode)===g}" data-mode="${subs[0][0]}">${l}</button>`).join('')}</div>
   <div class="filters psub" role="group" aria-label="Раздел">${PICK_G.find(x=>x[0]===pickGrp(mode))[2].map(([k,l])=>`<button class="fbtn" data-mode="${k}" aria-pressed="${mode===k}">${l}</button>`).join('')}</div>${body}`;
};
VIEWS.spec=function(s){
  const sp=D.specs[s.i]; setTop(sp.n,true);
  const ls=LINES.filter(L=>L.spec===sp.n).sort((a,b)=>a.order-b.order);
  return `<section class="lhead"><p class="kick">Задача ${+s.i+1} из 9 · домашний уход</p><h1>${esc(sp.n)}</h1><p>${esc(sp.d)}</p></section>`+
    ls.map(L=>`<div class="grp">${esc(L.name)}</div>`+L.home.map(prow).join('')+(L.pro.length||L.kits.length?`<button class="row" data-line="${L.id}"><span class="tx"><span class="sb">Вся линия: кабинет ${L.pro.length}, наборы ${L.kits.length}, дом ${L.home.length}</span></span>${mx(L)}</button>`:'')).join('');
};
VIEWS.step=function(s){
  const st=D.steps[s.n-1]; setTop('Шаг '+s.n+' · '+st.n,true);
  const ps=[]; LINES.forEach(L=>L.pro.filter(p=>p.step===+s.n).forEach(p=>ps.push(p)));
  return `<section class="phead"><div class="track"><s class="on"></s><span>Кабинетные препараты</span></div><h1>${esc(CATNAME(+s.n))}</h1><p class="lead">${esc(st.d)}</p></section>`+
    ps.map(p=>`<button class="prow" data-item="${esc(p._id)}">${thumb(p._id)}<span class="art">${esc(p.art)}</span><span class="tx"><span class="nm">${nice(p.name)}</span><span class="sb">${esc(p._l.name)} — ${nice(p.ideal||p.desc)}</span></span><span class="vol">${esc(p.vol)}</span></button>`).join('');
};

VIEWS.search=function(s){
  setTop('Поиск',true);
  return `<div class="sbox"><input id="q" type="search" inputmode="search" autocomplete="off" placeholder="Препарат, актив или клиент" value="${esc(s.q||'')}" aria-label="Поиск по ассортименту"></div><div id="res">${results(s.q||'')}</div>`;
};
function hl(text,q){const t=nice(text); if(!q) return t; const words=q.split(/\s+/).filter(w=>w.length>1); let out=t; words.forEach(w=>{const re=new RegExp('('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi');out=out.replace(re,'<mark>$1</mark>');}); return out;}
function mkMatch(raw){raw=String(raw||'').trim();const nq=norm(raw);const variants=[nq,norm(swapLayout(raw)),norm(translit(raw))].filter((v,i,a)=>v&&a.indexOf(v)===i);
  /* 4.11: простая морфология — «сыворотки», «кремом», «пептидов» находят «сыворотка», «крем», «пептиды» */
  const stem=w=>{if(w.length<4||!/[а-яё]$/.test(w))return w;const r=w.replace(/(ями|ами|ого|его|ому|ему|ыми|ими|ой|ей|ам|ям|ах|ях|ов|ев|ом|ем|ый|ий|ая|яя|ое|ее|ые|ие|ую|юю|а|я|ы|и|у|ю|е|о|ь)$/,'');return r.length>=3?r:w;};   /* 4.12.7: «кожа»→«кож», «сухая»→«сух» — находят «кожи», «сухой» */
  const sv=variants.map(v=>v.split(/\s+/).filter(Boolean).map(stem));
  return {raw,nq,variants,match:t=>sv.some(ws=>ws.every(w=>t.includes(w)))};}
/* 4.11: единый поиск препаратов для всех вкладок (главная, заказ, сравнение, назначения, протоколы):
   те же правила, что на главной — название, артикул, активы, эффекты, линия; неверная раскладка и транслит; артикул и название — выше */
function findItems(q,pred,extra){const M=mkMatch(q);if(M.nq.length<2&&!/^\d/.test(M.nq))return [];
  const hay=i=>i._s||norm([i.art,(i.arts||[]).join(' '),i.name,i.sub,i._l&&i._l.name].join(' '));
  const sc=i=>{const n=norm(i.name||((i.title||'')+' '+(i.sub||'')));const a=norm(String(i.art||'')+' '+(i.arts||[]).join(' '));
    return M.variants.some(v=>norm(i.art||'')===v)?0:M.variants.some(v=>a.includes(v))?1:M.variants.some(v=>n.includes(v))?2:M.variants.some(v=>norm(i._l?i._l.name:'').includes(v))?3:4;};
  return ITEMS.concat(extra||[]).filter(i=>(!pred||pred(i))&&M.match(hay(i))).map(i=>[sc(i),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);}
const moreNote=(n,shown)=>n>shown?`<p class="snote" style="padding:8px 20px 0">Показаны ${shown} из ${n} — уточните запрос, чтобы сузить список.</p>`:'';
function results(q){
  const raw=String(q||'').trim(); const nq=norm(raw);
  if(!nq) return `<div class="shint">Ищите по названию, артикулу, активу, состоянию кожи или имени ${(typeof mbOnly==='function'&&mbOnly())?(mbRole()==='r'?'дистрибьютора':'косметолога'):'клиента'}. Ошибки и неверная раскладка — не страшно.${RSRCH.length?`<p class="sublbl" style="margin-top:12px">Недавние запросы</p>${RSRCH.map(x=>`<button data-q="${esc(x)}">${esc(x)}</button>`).join('')}`:''}<p class="sublbl" style="margin-top:12px">Например</p>${['SkinShooter','ниацинамид','купероз','ретинол','C1001','пептиды','сухость'].map(x=>`<button data-q="${x}">${x}</button>`).join('')}</div>`;
  const variants=[nq,norm(swapLayout(raw)),norm(translit(raw))].filter((v,i,a)=>v&&a.indexOf(v)===i);
  const match=mkMatch(raw).match;
  const lines=LINES.filter(L=>match(norm(L.name+' '+L.full+' '+L.task+' '+L.tagline)));
  const items=findItems(raw);
  const devices=DEVICES.filter(d=>match(d._s));
  const gl=GL.filter(g=>match(norm(g.n))).slice(0,8);
  const cps=COMPS.filter(c=>match(norm(c.n))).slice(0,8);
  const syms=(D.symptoms||[]).filter(sy=>match(norm(sy.n)));
  const tag=i=>i._f==='pro'?'кабинет':i._f==='kit'?'процедурный набор':'дом';
  const irow=i=>`<button class="prow" data-item="${esc(i._id)}">${thumb(i._id)}<span class="art">${hl(i.art,q)}</span><span class="tx"><span class="nm">${i._f==='kit'?'Набор «'+hl(i.sub,q)+'»':hl(i.name,q)}${i.status==='soon'?' <i class="stm">скоро в архив</i>':''}${stkTag(i)}</span><span class="sb">${esc(i._l.name)} · ${tag(i)}</span></span><span class="vol">${esc(i.vol||i.time||'')}</span></button>`;
  let out='';
  /* 4.21: клиенты из кабинета — по имени или телефону (данные только на телефоне) */
  const cls=(!isDemo()&&typeof CAB!=='undefined'&&CAB.clients)?CAB.clients.filter(c=>match(norm(c.name||''))||(/\d{3,}/.test(raw)&&String(c.phone||'').replace(/\D/g,'').includes(raw.replace(/\D/g,'')))).slice(0,8):[];
  /* 4.42: у менеджера, регионального и партнёра — их база (косметологи / дистрибьюторы) */
  const mbo=(!isDemo()&&typeof mbOnly==='function'&&mbOnly())?MB.cos.filter(c=>match(norm([c.n,c.salon,c.city].join(' ')))||(/\d{3,}/.test(raw)&&String(c.phone||'').replace(/\D/g,'').includes(raw.replace(/\D/g,'')))).slice(0,8):[];
  if(mbo.length) out+=`<div class="grp">${mbW('Many')} · ${mbo.length}</div>`+mbo.map(c=>`<button class="row" data-mbc="${esc(c.id)}"><span class="tx"><span class="nm">${hl(c.n,q)}</span><span class="sb">${esc([c.salon,c.city,c.phone].filter(Boolean).join(' · '))||mbW('one')}</span></span>${I.go}</button>`).join('');
  if(cls.length) out+=`<div class="grp">Клиенты · ${cls.length}</div>`+cls.map(c=>`<button class="row" data-cl="${c.id}"><span class="tx"><span class="nm">${hl(c.name,q)}</span><span class="sb">${esc([c.phone,c.skin].filter(Boolean).join(' · '))||'карта клиента'}</span></span>${I.go}</button>`).join('');
  if(syms.length) out+=syms.map(sy=>`<div class="grp">Состояние кожи: ${esc(sy.n)}</div>`+sy.r.map(a=>homeByArt[a]).filter(Boolean).slice(0,6).map(irow).join('')).join('');
  if(lines.length) out+=`<div class="grp">Линии</div>`+lines.map(L=>`<button class="row" data-line="${L.id}"><span class="tx"><span class="nm">${hl(L.name,q)}</span><span class="sb">${esc(L.task)}</span></span>${mx(L)}</button>`).join('');
  if(devices.length) out+=`<div class="grp cc-grp">Аппараты · ${devices.length}</div>`+devices.map(d=>deviceRow(d,q)).join('');
  if(items.length) out+=`<div class="grp">Препараты и наборы · ${items.length}</div>`+items.slice(0,80).map(irow).join('');
  if(gl.length) out+=`<div class="grp">Энциклопедия ингредиентов</div>`+gl.map(g=>`<button class="row" data-g="${g.id}"><span class="tx"><span class="nm">${hl(g.n,q)}</span><span class="sb">${esc(D.gcats[g.c])}</span></span></button>`).join('');
  if(cps.length) out+=`<div class="grp">Компоненты INCI</div>`+cps.map(c=>`<button class="row" data-c="${c.id}"><span class="tx"><span class="nm">${hl(c.n,q)}</span><span class="sb">${esc((D.roles[c.r]||{}).n||'')}</span></span></button>`).join('');
  if(out) return out;
  const pool=ITEMS.map(i=>({t:i._f==='kit'?i.sub:i.name,i})).concat(GL.map(g=>({t:g.n,g})),LINES.map(L=>({t:L.name,L})));
  const sug=pool.map(o=>({o,s:Math.max(...variants.map(v=>simil(v,o.t)))})).filter(x=>x.s>.35).sort((a,b)=>b.s-a.s).slice(0,6);
  return `<p class="empty">По запросу «${esc(raw)}» точных совпадений нет.${sug.length?' Возможно, вы искали:':''}</p>`+sug.map(({o})=>o.i?irow(o.i):o.g?`<button class="row" data-g="${o.g.id}"><span class="tx"><span class="nm">${esc(o.g.n)}</span><span class="sb">Энциклопедия</span></span></button>`:`<button class="row" data-line="${o.L.id}"><span class="tx"><span class="nm">${esc(o.L.name)}</span><span class="sb">Линия</span></span></button>`).join('');
}


let gcat='all';
let PSYM=[];
function psymRes(){ if(!PSYM.length) return '<p class="snote" style="padding:12px 20px 0">Отметьте одно или несколько состояний — появятся домашний уход и процедуры в кабинете.</p>';
  const sc={};PSYM.forEach(sid=>{const sy=symById[sid];if(!sy)return;sy.r.forEach((a,i)=>{const p=homeByArt[a];if(!p)return;const o=sc[p._id]=sc[p._id]||{p,s:0,w:[]};o.s+=10-i;o.w.push(sy.n);});});
  const L=Object.values(sc).sort((a,b)=>b.w.length-a.w.length||b.s-a.s).slice(0,10);
  const lids=[];L.slice(0,5).forEach(o=>{if(!lids.includes(o.p._l.id))lids.push(o.p._l.id);});
  const kits=ITEMS.filter(i=>i._f==='kit'&&lids.includes(i._l.id)).sort((a,b)=>lids.indexOf(a._l.id)-lids.indexOf(b._l.id)).slice(0,6);
  return `<p class="sublbl" style="padding:16px 20px 4px">Домой · ${L.length}</p><div class="psr">${L.map(o=>`<button class="prow" data-item="${esc(o.p._id)}">${thumb(o.p._id)}<span class="art">${esc(o.p.art)}</span><span class="tx"><span class="nm">${nice(o.p.name)}</span><span class="sb">${esc(o.p._l.name)} · ${esc(o.w.join(', ').toLowerCase())}</span></span></button>`).join('')}</div>
   ${kits.length?`<p class="sublbl" style="padding:16px 20px 4px">В кабинете · процедуры тех же линий</p>${kits.map(k=>`<button class="prow" data-item="${esc(k._id)}">${thumb(k._id)}<span class="art">${esc(k.art)}</span><span class="tx"><span class="nm">${kitLbl(k)}</span><span class="sb">${esc((k.ideal||[]).slice(0,1).join(''))}</span></span><span class="vol">${esc(k.time||'')}</span></button>`).join('')}`:''}
   <p class="snote" style="padding:14px 20px 0">Нужна готовая рутина утро–вечер? Откройте <button class="lnk" data-mode="schemes">схемы ухода</button>.</p>`;}
let ccat='all';
const RAIL=(keys,pre)=>`<nav class="rail grail" aria-label="Алфавит">${keys.map(c=>`<button data-jump="${pre}${c}">${c==='A–Z'?'A–Z':c}</button>`).join('')}</nav>`;
VIEWS.gloss=function(s){
  setTop('',false);
  const tab=s.gt||'act';
  let segs=`<div class="seg ns" role="tablist"><button role="tab" aria-selected="${tab==='act'}" data-gt="act">Активы<sup>${GL.length}</sup></button><button role="tab" aria-selected="${tab==='inci'}" data-gt="inci">Все компоненты INCI<sup>${COMPS.length}</sup></button></div>`;
  if(s.embed) segs='';
  if(tab==='inci') return `<section class="intro"><h1>Энциклопедия ингредиентов</h1><p>Все ${COMPS.length} компонентов из составов KLAPP: что это и зачем оно в формуле. Активы выделены — у них есть подробная статья.</p></section>${segs}
   <details class="howinci"><summary>Как читать INCI${I.plus}</summary><div><p>INCI — международные названия ингредиентов, одинаковые на упаковках во всём мире.</p><p>Компоненты перечислены по убыванию концентрации — до порога 1%. Всё, что меньше 1%, может идти в любом порядке. Поэтому активы часто стоят во второй половине списка, и это нормально: многие из них работают в долях процента.</p><p>Красители с индексом CI ставят в конец списка. Аллергены отдушки из перечня ЕС указываются отдельно — в справочнике они отмечены звёздочкой.</p></div></details>
   <div class="gsearch" style="padding-top:12px"><input id="cq2" type="search" autocomplete="off" placeholder="Название INCI или роль, например «консервант»" value="${esc(s.cq2||'')}" aria-label="Поиск компонента"></div>
   <div class="filters" role="group" aria-label="Роль">${[['all','Все']].concat(Object.entries(D.roles).filter(([k])=>COMPS.some(c=>c.r===k)).map(([k,v])=>[k,v.n])).map(([k,l])=>`<button class="fbtn" data-ccat="${k}" aria-pressed="${ccat===k}">${esc(l)}</button>`).join('')}</div>
   <div id="clist2">${compList(s.cq2||'')}</div>`;
  const q=norm(s.gq||'').trim();
  const list=GL.filter(g=>(gcat==='all'||g.c===gcat)&&(!q||mkMatch(q).match(g._s))).sort((a,b)=>a.n.localeCompare(b.n,'ru'));
  const groups={}; list.forEach(g=>{let c=g.n.replace(/^[«"]/,'')[0].toUpperCase(); if(/[A-Z]/.test(c)) c='A–Z'; (groups[c]=groups[c]||[]).push(g);});
  const keys=Object.keys(groups).sort((a,b)=>a==='A–Z'?1:b==='A–Z'?-1:a.localeCompare(b,'ru'));
  return `<section class="intro"><h1>Энциклопедия ингредиентов</h1><p>${GL.length} активных ингредиентов и запатентованных комплексов из формул KLAPP. Откройте актив, чтобы увидеть все препараты, в которых он работает.</p></section>${segs}
  <div class="gsearch" style="padding-top:12px"><input id="gq" type="search" autocomplete="off" placeholder="Найти актив" value="${esc(s.gq||'')}" aria-label="Поиск по энциклопедии"></div>
  <div class="filters" role="group" aria-label="Категория">${[['all','Все']].concat(Object.entries(D.gcats)).map(([k,l])=>`<button class="fbtn" data-gcat="${k}" aria-pressed="${gcat===k}">${esc(l)}</button>`).join('')}</div>
  <div id="glist">${keys.length?RAIL(keys,'G-'):''}${keys.map(c=>`<div class="letter" id="G-${c}"><b>${c}</b><em>${groups[c].length}</em></div>`+groups[c].map(g=>`<button class="row" data-g="${g.id}"><span class="tx"><span class="nm">${esc(g.n)}</span><span class="sb">${esc(D.gcats[g.c])} · ${g._key.size+g._inci.size} ${plural(g._key.size+g._inci.size,'препарат','препарата','препаратов')}</span></span></button>`).join('')).join('')||'<p class="empty">Ничего не найдено.</p>'}</div>`;
};
function compList(qs){
  const q=norm(qs).trim();
  const list=COMPS.filter(c=>(ccat==='all'||c.r===ccat)&&(!q||mkMatch(q).match(c._s))).sort((a,b)=>a.n.localeCompare(b.n,'en'));
  if(!list.length) return '<p class="empty">Ничего не найдено.</p>';
  const groups={}; list.forEach(c=>{let k=c.n[0]; if(!/[A-Z]/.test(k)) k='#'; (groups[k]=groups[k]||[]).push(c);});
  const keys=Object.keys(groups).sort((a,b)=>a==='#'?-1:b==='#'?1:a.localeCompare(b));
  return RAIL(keys,'C-')+keys.map(k=>`<div class="letter" id="C-${k}"><b>${k}</b><em>${groups[k].length}</em></div>`+groups[k].map(c=>`<button class="row" data-c="${c.id}"><span class="tx"><span class="nm ${c.r==='active'?'act':''}">${esc(c.n)}${c.r==='allergen'?' *':''}</span><span class="sb">${esc((D.roles[c.r]||{}).n||'')}${c.g&&gById[c.g]?' · '+esc(gById[c.g].n):''} · ${c.items.length} ${plural(c.items.length,'препарат','препарата','препаратов')}</span></span></button>`).join('')).join('');
}
/* 4.11: «Подробнее» о компоненте INCI — по официальной базе ЕС CosIng (инвентарь ингредиентов и приложения Регламента 1223/2009) */
const COS_ANN={III:'приложение III — вещества, разрешённые с ограничениями',IV:'приложение IV — разрешённые красители',V:'приложение V — разрешённые консерванты',VI:'приложение VI — разрешённые УФ-фильтры'};
function cosMore(c){const x=c.cos||null, more=c.more?c.more.split(/\n\n+/).map(t=>`<p class="cosd-tx">${nice(t)}</p>`).join(''):'';
  if(!x&&!more) return '';
  return `<details class="cosd"><summary>Подробнее${I.plus}</summary><div>
   ${more?`<div class="cosd-more">${more}</div>`:''}${x?`<div class="cosd-ec">${x.en&&x.en.toUpperCase()!==c.n.toUpperCase()?`<p><small>Описание в CosIng (англ.)</small>${esc(x.en)}</p>`:''}
   ${x.an?`<p><small>Регулирование в ЕС</small>${x.an.map(e=>`Регламент (ЕС) 1223/2009, ${esc(COS_ANN[e.a]||'приложение '+e.a)}, запись ${esc(e.n)}${e.max?` · максимум в готовом средстве: ${esc(e.max.replace(/\./g,','))}`:''}`).join('<br>')}.</p>`:'<p><small>Регулирование в ЕС</small>Специальных ограничений в приложениях Регламента (ЕС) 1223/2009 нет.</p>'}
   <p><small>Источник</small><a href="https://ec.europa.eu/growth/tools-databases/cosing/details/${esc(x.ref)}" target="_blank" rel="noopener">CosIng — база косметических ингредиентов Еврокомиссии, № ${esc(x.ref)}</a>. В ЕАЭС действует ТР ТС 009/2011 со сходными перечнями.</p></div>`:''}
  </div></details>`;}
VIEWS.comp=function(s){
  const c=compById[s.id]; if(!c) return VIEWS.gloss({gt:'inci'});
  setTop(c.n,true);
  const role=D.roles[c.r]||{n:'',d:''}; const g=c.g&&gById[c.g];
  const items=c.items.map(id=>itemById[id]).filter(Boolean);
  const same=g?g._comps.filter(x=>x!==c):[];
  return `<section class="lhead"><p class="kick">Компонент INCI · <span class="gcat">${esc(role.n)}</span></p><h1 class="mono" style="font-size:22px">${esc(c.n)}${c.r==='allergen'?' *':''}</h1>
   ${g?`<p>${nice(g.d)}</p>`:`<p>${esc(role.d)}</p>`}
   ${c.note?`<p class="snote" style="color:var(--ink)">${esc(c.note)}</p>`:''}
   ${c.cos&&c.cos.f.length?`<p class="snote" style="margin-top:6px"><b>Функции по базе ЕС CosIng:</b> ${esc(c.cos.f.join(', '))}.</p>`:''}
   ${cosMore(c)}
   ${g?`<button class="twin" data-g="${g.id}" style="margin-top:6px"><span class="tx"><small>Статья энциклопедии</small><span class="mono">${esc(g.n)}</span></span>${I.go}</button>`:''}
   ${g&&c.r!=='active'?`<p class="snote" style="margin-top:10px">Роль в формуле: ${esc(role.n.toLowerCase())}. ${esc(role.d)}</p>`:''}
   ${same.length?`<p class="sublbl" style="margin-top:12px">Другие формы в составах</p><div class="gchips">${same.map(x=>`<button data-c="${x.id}">${esc(x.n)}</button>`).join('')}</div>`:''}
  </section>
  <div class="grp">Встречается в составе · ${items.length}</div>${items.map(i=>`<button class="prow" data-item="${esc(i._id)}">${thumb(i._id)}<span class="art">${esc(i.art)}</span><span class="tx"><span class="nm">${i._f==='kit'?'Набор «'+esc(i.sub)+'»':nice(i.name)}</span><span class="sb">${esc(i._l.name)} · ${i._f==='pro'?'кабинет':i._f==='kit'?'процедурный набор':'дом'}</span></span><span class="vol">${esc(i.vol||i.time||'')}</span></button>`).join('')}`;
};
VIEWS.gitem=function(s){
  const g=gById[s.id]; if(!g) return VIEWS.gloss({});
  setTop(g.n,true);
  const key=[...g._key].map(id=>itemById[id]).filter(Boolean);
  const inc=g.base?[]:[...g._inci].filter(id=>!g._key.has(id)).map(id=>itemById[id]).filter(Boolean);
  const parents=GL.filter(x=>(x.comp||[]).includes(g.id));
  const row=i=>`<button class="prow" data-item="${esc(i._id)}">${thumb(i._id)}<span class="art">${esc(i.art)}</span><span class="tx"><span class="nm">${i._f==='kit'?'Набор «'+esc(i.sub)+'»':nice(i.name)}</span><span class="sb">${esc(i._l.name)} · ${i._f==='pro'?'кабинет':i._f==='kit'?'процедурный набор':'дом'}${!g._direct.has(i._id)&&g._via[i._id]?' · в составе '+esc(g._via[i._id]):''}${!g._direct.has(i._id)&&!g._via[i._id]&&g._cls&&g._cls[i._id]?' · '+esc(g._cls[i._id].toLowerCase()):''}</span></span><span class="vol">${esc(i.vol||i.time||'')}</span></button>`;
  return `<section class="lhead"><p class="kick">Энциклопедия · <span class="gcat">${esc(D.gcats[g.c])}</span></p><h1>${esc(g.n)}</h1><p>${nice(g.d)}</p>${!g.base&&!isDemo()?`<div class="cbtns" style="padding:4px 0 0"><button class="btn ghost sm" data-tipsty="g:${g.id}">Сторис для клиентов</button></div>`:''}
   ${g.parts?`<p class="sublbl" style="margin-top:6px">Из чего состоит</p><div class="parts">${g.parts.map(x=>`<div><b>${esc(x.n)}</b><code>${esc(x.i)}</code><span>${esc(x.t)}</span></div>`).join('')}</div><p class="snote" style="margin-top:8px">${esc(g.pnote)}</p>`:''}
   ${g._comps.length?`<p class="sublbl" style="margin-top:6px">Как указывается в INCI</p><div class="gchips">${g._comps.map(x=>`<button data-c="${x.id}" class="mono" style="font-size:12px">${esc(x.n)}</button>`).join('')}</div>`:''}
   ${g.comp&&g.comp.length?`<p class="sublbl" style="margin-top:6px">${g.parts?'Статьи энциклопедии по компонентам':'Состав комплекса'}</p><div class="gchips">${g.comp.filter(c=>gById[c]).map(c=>`<button data-g="${c}">${esc(gById[c].n)}</button>`).join('')}</div>`:''}
   ${parents.length?`<p class="sublbl" style="margin-top:12px">Входит в комплекс</p><div class="gchips">${parents.map(c=>`<button data-g="${c.id}">${esc(c.n)}</button>`).join('')}</div>`:''}
  </section>
  ${key.length?`<div class="grp">Ключевой актив · ${key.length}</div>`+key.map(row).join(''):''}
  ${inc.length?`<div class="grp">Также в составе по INCI · ${inc.length}</div>`+inc.map(row).join(''):''}
  ${g.base&&g._inci.size?`<p class="notice">Базовый компонент: по INCI встречается ещё в ${g._inci.size} ${plural(g._inci.size,'препарате','препаратах','препаратах')} — полный список не выводим, чтобы не мешать поиску ключевых формул.</p>`:''}
  ${!key.length&&!inc.length&&!(g.base&&g._inci.size)?'<p class="empty">Препараты с этим активом не найдены.</p>':''}`;
};
