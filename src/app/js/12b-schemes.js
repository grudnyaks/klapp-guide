/* ---------- 4.11: схемы ухода — заменить средство, поделиться с клиентом, добавить в заказ ----------
   Замены хранятся на телефоне: SCHX[название схемы][исходный артикул] = новый артикул. «Вернуть как было» — убрать замену. */
let SCHX={};try{SCHX=JSON.parse(localStorage.getItem('klapp-schx')||'{}')||{};}catch(e){SCHX={};}
const schSave=()=>{try{localStorage.setItem('klapp-schx',JSON.stringify(SCHX));}catch(e){}};
/* какие схемы раскрыты — чтобы после замены или «в заказ» схема не сворачивалась */
const SCH_OPEN=new Set();
document.addEventListener('toggle',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.scht!==undefined){if(t.open)SCH_OPEN.add(t.dataset.scht);else SCH_OPEN.delete(t.dataset.scht);}},true);
const schByTitle=t=>(D.schemes||[]).concat(typeof MYS!=='undefined'?MYS:[]).find(s=>s.title===t);
function schArt(sc,a){const m=SCHX[sc.title];return m&&m[a]?m[a]:a;}
function schProds(sc,k){return (sc[k]||[]).map(it=>{const a=schArt(sc,it.a);return {orig:it.a,a,p:homeByArt[a],t:it.t,rep:a!==it.a};});}
function schRow(sc,x,n){const p=x.p;
  const main=p?`<button class="si" data-item="${esc(p._id)}"><span class="n">${n}</span><span class="t">${nice(p.name)}<small>${esc(p._l.name)}${x.rep?' · <i class="schr">замена</i>':''}${p.status==='soon'?' · <i class="stm">скоро в архив</i>':''}${stkTag(p)}</small></span><span class="a">${esc(x.a)}</span></button>`
    :`<div class="si"><span class="n">${n}</span><span class="t">${nice(x.t)}</span><span class="a">${esc(x.a)}</span></div>`;
  return `<div class="schrow">${main}<button class="schx" data-schrep="${esc(sc.title)}|${esc(x.orig)}" aria-label="Заменить средство" title="Заменить">⇆</button></div>`;}
function schemeBody(sc){const r=schProds(sc,'r'),x=schProds(sc,'x'),edited=r.concat(x).some(i=>i.rep);
  return `${sc.note?`<p class="snote">${nice(sc.note)}</p>`:''}<p class="sublbl">Рутина</p>${r.map((it,j)=>schRow(sc,it,j+1)).join('')}<p class="sublbl">Расширение</p>${x.map(it=>schRow(sc,it,'+')).join('')}
   ${(sc.p||[]).length?`<p class="sublbl">В кабинете</p>${sc.p.map(a=>{const p=proByArt[a];return p?`<button class="si" data-item="${esc(p._id)}"><span class="n">◆</span><span class="t">${nice(p.name)}<small>${esc(p._l.name)} · электропорация</small></span><span class="a">${esc(a)}</span></button>`:'';}).join('')}`:''}
   <div class="schbtns"><button class="btn red sm" data-schsh="${esc(sc.title)}">${I.share} Клиенту</button><button class="btn ghost sm" data-scho="${esc(sc.title)}">＋ Рутину в заказ</button><button class="btn ghost sm" data-schoa="${esc(sc.title)}">＋ Всё в заказ</button>${edited?`<button class="btn ghost sm" data-schreset="${esc(sc.title)}">Вернуть как было</button>`:''}</div>${sc.grp==='my'?`<p class="snote" style="margin:4px 0 0"><button class="lnk" data-mysedit="${esc(sc.id)}">Изменить или удалить схему</button></p>`:`<p class="snote" style="margin:4px 0 0"><button class="lnk" data-myscopy="${esc(sc.title)}">Сделать своей</button> — скопировать и поменять под клиента</p>`}`;}
function schRepList(sc,orig){const cur=homeByArt[schArt(sc,orig)],o=homeByArt[orig];if(!cur)return [];
  const used=new Set(schProds(sc,'r').concat(schProds(sc,'x')).map(i=>i.a));
  let L=alternatives(cur).map(x=>x.q).filter(q=>q._f==='home');
  if(o&&o!==cur&&!L.includes(o))L.unshift(o);
  /* мало замен — добавим средства того же типа из той же задачи */
  if(L.length<3){const t=ptype(cur);ALLP.filter(q=>q._f==='home'&&q!==cur&&q.status!=='soon'&&q.status!=='arch'&&ptype(q)===t&&altFit(cur,q)&&!L.includes(q)).map(q=>altScore(cur,q)).filter(x=>x.e>=.2).sort((a,b)=>b.s-a.s).slice(0,3-L.length).forEach(x=>L.push(x.q));}
  L=L.filter(q=>!used.has(q.art.split(' ')[0])||q===o);
  return L;}
function schRepSheet(title,orig){const sc=schByTitle(title);if(!sc)return;const cur=homeByArt[schArt(sc,orig)],o=homeByArt[orig];if(!cur)return;
  const L=schRepList(sc,orig);
  let m=document.getElementById('fmtm');if(m)m.remove();m=document.createElement('div');m.id='fmtm';m.className='fmtm';
  m.innerHTML=`<div class="fmtc altc" role="dialog" aria-label="Заменить в схеме"><b>Заменить в схеме</b><p class="snote" style="margin:0 0 6px">Сейчас: ${nice(cur.name)} (${esc(cur._l.name)}). Замена сохранится в этой схеме на вашем телефоне.</p>
   ${L.map(q=>`<button class="prow altrow" data-schpick="${esc(title)}|${esc(orig)}|${esc(q.art.split(' ')[0])}">${thumb(q._id)}<span class="art">${esc(q.art)}</span><span class="tx"><span class="nm">${nice(q.name)}${q===o?' <i class="schr">как в схеме</i>':''}</span><span class="sb">${esc(q._l.name)} · ${esc(firstSent(q.desc||'',90))}</span></span></button>`).join('')||'<p class="empty">Подходящей замены нет.</p>'}
   <button class="btn ghost" data-fmt="x">Закрыть</button></div>`;
  document.body.appendChild(m);}
/* 4.37: схема клиенту — сначала короткие рекомендации (можно поправить, правки запоминаются для средства) и подпись */
const SCH_NOTE='Вводите новые средства постепенно, по одному. Днём — SPF. Если появится дискомфорт — напишите мне.';
let HOWX={};try{HOWX=JSON.parse(localStorage.getItem('klapp-howx')||'{}')||{};}catch(e){HOWX={};}
const howDef=p=>[p.when,homeHow(p)].filter(Boolean).join(' · ');
const howLine=(p,a)=>HOWX[a]!=null?HOWX[a]:howDef(p);
let SCHF={title:'',note:SCH_NOTE};
function schJob(sc,o){o=o||{};const r=schProds(sc,'r').filter(i=>i.p),x=schProds(sc,'x').filter(i=>i.p),L=o.lines||{},note=o.note!=null?o.note:SCH_NOTE;
  const ln=i=>L[i.a]!=null?L[i.a]:howLine(i.p,i.a);
  const it=i=>({t:`${i.p.name} — ${i.p._l.name}`,s:ln(i),ph:i.p._id});
  const tl=i=>`${i.p.name} (${i.p._l.name}, арт. ${i.a})${ln(i)?' — '+ln(i):''}`;
  const txt=`Схема домашнего ухода: ${sc.title}\n${sc.note?sc.note+'\n':''}\nКаждый день:\n${r.map((i,k)=>`${k+1}. ${tl(i)}`).join('\n')}\n\nДополнительно, курсами и по графику:\n${x.map(i=>`• ${tl(i)}`).join('\n')}\n\n${proFoot(note)}`;
  return {title:'Схема клиенту',file:'klapp-shema',short:'Схема ухода: '+sc.title,text:txt,
   canvas:()=>drawSheet({kicker:'Схема домашнего ухода',title:sc.title,sub:sc.note||'',sections:[{h:'Каждый день — утро и вечер',items:r.map(it)},{h:'Дополнительно — курсами и по графику',items:x.map(it)}],foot:proFoot(note)})};}
function schForm(title){const sc=schByTitle(title);if(!sc)return;
  const r=schProds(sc,'r').filter(i=>i.p),x=schProds(sc,'x').filter(i=>i.p);if(SCHF.title!==title)SCHF={title,note:SCH_NOTE};
  const row=(i,n)=>`<div class="rf-it"><div class="rf-h"><span class="rf-n">${n}</span><span>${nice(i.p.name)}<small>${esc(i.p._l.name)}</small></span>${HOWX[i.a]!=null?`<button class="rf-rs" data-rfrs="${esc(i.a)}" title="Вернуть текст по умолчанию" aria-label="Вернуть текст по умолчанию">↺</button>`:''}</div><textarea rows="3" maxlength="200" data-rfa="${esc(i.a)}" aria-label="Рекомендация: ${esc(i.p.name)}">${esc(howLine(i.p,i.a))}</textarea></div>`;
  let m=document.getElementById('fmtm');if(m)m.remove();m=document.createElement('div');m.id='fmtm';m.className='fmtm';
  m.innerHTML=`<div class="fmtc rfc" role="dialog" aria-label="Рекомендации клиенту"><b>Рекомендации клиенту</b><p class="snote" style="margin:0">Коротко: когда и как применять. Ваши правки запомнятся для этих средств.</p>
   <div class="rf-sc"><p class="sublbl">Каждый день</p>${r.map((i,k)=>row(i,k+1)).join('')}${x.length?`<p class="sublbl">Дополнительно</p>${x.map(i=>row(i,'+')).join('')}`:''}
   <div class="rf-it"><div class="rf-h"><span>Совет в конце</span></div><textarea rows="2" maxlength="240" id="rfnote">${esc(SCHF.note)}</textarea></div></div>
   <div id="sigw">${sigSeg()}</div>
   <button class="btn red" data-rfgo="${esc(title)}">Далее</button><button class="cx2" data-fmt="x">Отмена</button></div>`;
  document.body.appendChild(m);}
function schFormGo(title){const sc=schByTitle(title);if(!sc)return;const lines={};
  document.querySelectorAll('#fmtm [data-rfa]').forEach(t=>{const a=t.dataset.rfa,p=homeByArt[a],v=t.value.replace(/\s+/g,' ').trim();lines[a]=v;
    if(p){if(v===howDef(p))delete HOWX[a];else HOWX[a]=v;}});
  try{localStorage.setItem('klapp-howx',JSON.stringify(HOWX));}catch(e){}
  const n=document.getElementById('rfnote');SCHF.note=n?n.value.trim():SCH_NOTE;
  askFormat(schJob(sc,{lines,note:SCHF.note}));}
function schOrder(sc,all){const L=schProds(sc,'r').concat(all?schProds(sc,'x'):[]).filter(i=>i.p);let n=0;
  ordBulk(L.map(i=>{const vs=variants(i.p),v=vs.find(v=>!stkArt(v.art))||vs[0];return {id:i.p._id,art:v.art,qty:1};}));}
function schClick(d,b){
  if(d.schrep){const [t,a]=d.schrep.split('|');schRepSheet(t,a);return true;}
  if(d.schpick){const [t,o,a]=d.schpick.split('|');SCHX[t]=SCHX[t]||{};if(a===o)delete SCHX[t][o];else SCHX[t][o]=a;if(!Object.keys(SCHX[t]).length)delete SCHX[t];schSave();
    ovlThen(()=>{render(false);toast('Схема обновлена');});return true;}
  if(d.schreset){delete SCHX[d.schreset];schSave();render(false);toast('Схема как в базе');return true;}
  if(d.schsh){if(schByTitle(d.schsh))schForm(d.schsh);return true;}
  if(d.rfgo){schFormGo(d.rfgo);return true;}
  if(d.rfrs){const a=d.rfrs,p=homeByArt[a];delete HOWX[a];try{localStorage.setItem('klapp-howx',JSON.stringify(HOWX));}catch(e){}const t=document.querySelector(`#fmtm [data-rfa="${a}"]`);if(t&&p)t.value=howDef(p);if(b)b.remove();return true;}
  if(d.scho){const sc=schByTitle(d.scho);if(sc)schOrder(sc,false);return true;}
  if(d.schoa){const sc=schByTitle(d.schoa);if(sc)schOrder(sc,true);return true;}
  return false;}
window.__klappSchemes=()=>(D.schemes||[]).flatMap(sc=>sc.r.concat(sc.x).filter(it=>!homeByArt[it.a]).map(it=>sc.title+': '+it.a));
