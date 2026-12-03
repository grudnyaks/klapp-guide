/* ---------- 4.26: готовые протоколы KLAPP — «Меню составных процедур» (без цен) + домашний уход к каждому ---------- */
const MENU=(D.menu&&D.menu.items)||[], menuById={};MENU.forEach(m=>menuById[m.id]=m);
const mArt=a=>itemById['pro:'+a]||itemById['home:'+a]||DEVICES.find(d=>(d.arts||[]).includes(a))||null;
const mHome=m=>(m.home||[]).map(a=>itemById['home:'+a]).filter(Boolean);
function menuListHTML(){if(!MENU.length)return '';
  const row=m=>`<button class="row mrow" data-mview="${m.id}"><span class="tx"><span class="nm">${esc(m.n)}${m.tag?` <em class="mtag">${esc(m.tag)}</em>`:''}</span><span class="sb">${esc(m.sub)} · ${esc(m.time)}${m.by?' · протокол от '+esc(m.by):''}</span></span>${I.go}</button>`;
  return `<div class="grp">Готовые протоколы KLAPP · ${MENU.length}</div><p class="snote" style="padding:0 20px 6px">По «Меню составных процедур»: шаги, режим процедуры с таймером, заказ препаратов и домашний уход к каждому протоколу.</p>`+
   (D.menu.secs||[]).map(sec=>{const L=MENU.filter(m=>m.sec===sec);if(!L.length)return '';
     return `<div class="msec">${esc(sec)} · ${L.length}</div>${sec==='Чистки по-новому'&&D.menu.guide?`<details class="qdl mguide"><summary>Чистка или себорегулирующий уход? Как выбрать${I.plus}</summary><ol>${D.menu.guide.map(([q,a])=>`<li><b>${esc(q)}</b><span>${esc(a)}</span></li>`).join('')}</ol></details>`:''}${L.map(row).join('')}`;}).join('');}
VIEWS.menu=function(s){const m=menuById[s.id];if(!m)return VIEWS.pick({mode:'proto'});
  setTop(m.n,true);const H=mHome(m);
  const stepRow=(st,i)=>{const it=mArt(st.art);
    return `<div class="step"><div class="n">${i+1}</div><div><div class="tg">${esc(st.l)} · арт. ${esc(st.art)}</div>
     ${it?`<h3><button data-item="${esc(it._id)}" style="text-align:left">${nice(st.n)}</button>${it._f!=='device'?stkTag(it):''}</h3>`:`<h3>${nice(st.n)}</h3>`}<p>${nice(st.h)}</p></div></div>`;};
  return `<section class="lhead"><p class="kick">${esc(m.sec)}${m.tag?' · '+esc(m.tag):''}</p><h1>${esc(m.n)}</h1><p class="msub">${esc(m.sub)}</p><p>${nice(m.d)}</p>
   ${m.by?`<p class="mby">Авторский протокол · ${esc(m.by)}</p>`:''}
   <div class="mstat">${[['Время',m.time],['Курс',m.course],['Частота',m.freq]].map(([k,v])=>`<div><small>${k}</small><b>${esc(v)}</b></div>`).join('')}</div>
   <div class="cbtns" style="padding:10px 0 0"><button class="btn red sm" data-runm="${m.id}">▶ Режим процедуры</button><button class="btn ghost sm" data-mord="${m.id}">＋ Препараты в заказ</button><button class="btn ghost sm" data-mshare="${m.id}">Отправить</button><button class="btn ghost sm" data-mcopy="${m.id}">Сделать своим</button></div></section>
  ${m.contra&&m.contra.length?`<section class="sec mwarn"><h2>Противопоказания</h2><ul class="bul">${m.contra.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section>`:''}
  ${m.notes&&m.notes.length?`<section class="sec mnotes"><h2>Важно до и после</h2><ul class="bul">${m.notes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${m.src?`<p class="snote">Источники: ${esc(m.src)}</p>`:''}</section>`:''}
  <section class="sec"><h2>Эффекты</h2><div class="tags meff">${m.eff.map(e=>`<span>${esc(e)}</span>`).join('')}</div></section>
  <section class="sec"><h2>Протокол по шагам · ${m.steps.length}</h2>${m.steps.map(stepRow).join('')}</section>
  ${m.idea?`<div class="midea">${esc(m.idea)}</div>`:''}
  ${H.length?`<div class="grp">Домашний уход после процедуры</div><p class="snote" style="padding:0 20px 8px">${esc(m.hn||'')}</p>${H.map(prow).join('')}
   <div class="cbtns" style="padding-top:10px"><button class="btn red" data-mhome="${m.id}">Отправить клиенту домашний уход</button><button class="btn ghost" data-mode="sym">Подобрать по состоянию</button></div>`:''}`;};
function menuText(m){return `Протокол KLAPP: ${m.n}\n${m.sub}\nВремя: ${m.time} · курс: ${m.course} · ${m.freq}${m.by?'\nАвторский протокол: '+m.by:''}\n\n`+
  m.steps.map((st,i)=>`${i+1}. ${st.n} (${st.l}${st.art?', арт. '+st.art:''})\n   ${st.h}`).join('\n')+
  (m.contra&&m.contra.length?'\n\nПротивопоказания:\n'+m.contra.map(x=>'• '+x).join('\n'):'')+
  (m.notes&&m.notes.length?'\n\nВажно до и после:\n'+m.notes.map(x=>'• '+x).join('\n'):'')+
  (mHome(m).length?`\n\nДомашний уход:\n`+mHome(m).map(p=>`• ${p.name} (${p._l.name}, арт. ${p.art})${p.when?' — '+p.when.toLowerCase():''}`).join('\n'):'');}
function menuJob(m){return {doc:1,title:'Отправить протокол',file:'klapp-protokol-'+m.id,text:menuText(m),short:m.n,canvas:()=>drawSheet({kicker:'Протокол KLAPP · '+m.time,title:m.n,sub:m.sub+'. Курс: '+m.course+', '+m.freq.toLowerCase()+'.',
  sections:[{h:'Протокол',items:m.steps.map((st,i)=>{const it=mArt(st.art);return {n:i+1,ph:it?it._id:null,t:st.n,s:st.l+(st.art?' · арт. '+st.art:'')};})}].concat(m.contra&&m.contra.length?[{h:'Противопоказания',items:m.contra.map(x=>({t:x,p:1}))}]:[],m.notes&&m.notes.length?[{h:'Важно до и после',items:m.notes.map(x=>({t:x,p:1}))}]:[],[{h:'Домашний уход',items:mHome(m).map(p=>({ph:p._id,t:p.name,s:[p._l.name,'арт. '+p.art,p.when||''].filter(Boolean).join(' · ')}))}]),
  foot:'KLAPP Pro · по материалам бренда «Меню составных процедур».'})};}
function menuHomeJob(m){const H=mHome(m);return {doc:1,title:'Домашний уход',file:'klapp-uhod-'+todayS(),short:'Ваш домашний уход KLAPP',
  text:`Ваш домашний уход после процедуры «${m.n}»\n\n`+H.map(p=>`• ${p.name} (${p._l.name}, арт. ${p.art})${p.when?' — '+p.when.toLowerCase():''}${p.how?'\n   '+cut(p.how,160):''}`).join('\n')+(proSign()?'\n\n'+proSign():''),
  canvas:()=>drawSheet({kicker:'Ваш домашний уход',title:'После процедуры «'+m.n+'»',sub:m.hn||'Вводите новые средства постепенно, днём используйте SPF.',sections:[{h:'Средства',items:H.map(p=>({ph:p._id,t:p.name,s:[p._l.name,p.when||''].filter(Boolean).join(' · ')}))}],foot:proFoot('Если появится дискомфорт — напишите мне.')})};}
function menuClick(d){
  if(d.mview){go({view:'menu',id:d.mview});return true;}
  if(d.runm){try{statEv('процедура','протокол меню');}catch(e){}go({view:'run',src:'menu',id:d.runm});return true;}
  if(d.mord){const m=menuById[d.mord];if(!m)return true;const L=[],miss=[];
    Object.entries(m.order||{}).forEach(([a,q])=>{const it=mArt(a);if(it&&it._f==='device')return;if(!it)miss.push(a);else L.push({id:it._id,art:a,qty:q});});
    const r=ordBulk(L);if(miss.length&&!r.miss)setTimeout(()=>toast('Добавьте вручную: арт. '+miss.join(', ')),1800);return true;}
  if(d.mshare){const m=menuById[d.mshare];if(m){askFormat(menuJob(m));}return true;}
  if(d.mhome){const m=menuById[d.mhome];if(m){askFormat(menuHomeJob(m));}return true;}
  if(d.mcopy){const m=menuById[d.mcopy];if(!m)return true;
    const p={id:uid(),name:m.n,goal:m.sub+'. '+m.d,created:todayS(),updated:todayS(),steps:m.steps.map(st=>{const it=itemById['pro:'+st.art];return it?{type:'item',step:it.step,id:it._id,min:'',note:st.h}:{type:'custom',step:0,text:st.n+' ('+st.l+', арт. '+st.art+')',min:'',note:st.h};})};
    PROTOS.push(p);prSave();toast('Протокол скопирован в «Мои протоколы» — его можно менять');go({view:'protov',id:p.id});return true;}
  return false;}
window.__klappMenu={n:()=>MENU.length,ids:()=>MENU.map(m=>m.id),home:id=>mHome(menuById[id]).map(p=>p._id),text:id=>menuText(menuById[id]),missing:()=>MENU.flatMap(m=>m.steps.filter(st=>st.art&&!mArt(st.art)).map(st=>m.id+':'+st.art)).concat(MENU.flatMap(m=>(m.home||[]).filter(a=>!itemById['home:'+a]).map(a=>m.id+':home:'+a)))};
