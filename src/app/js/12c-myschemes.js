/* ---------- 4.13: «Своя схема» в Подборе → Схемы ----------
   Косметолог собирает рутину и расширение из домашнего ухода, сохраняет на телефоне (klapp-mysch) и дальше работает с ней,
   как с готовой: «Клиенту», «В заказ», замена средства ⇆. Можно создать с нуля или «на основе» готовой схемы.
   Формат: [{id,title,note,grp:'my',r:[{a,t}],x:[{a,t}]}] — как у схем базы. В резервной копии — поле mysch. */
let MYS=[];try{MYS=JSON.parse(localStorage.getItem('klapp-mysch')||'[]');if(!Array.isArray(MYS))MYS=[];}catch(e){MYS=[];}
const mysSave=()=>{try{localStorage.setItem('klapp-mysch',JSON.stringify(MYS));}catch(e){}};
/* чистка (импорт из файла, правка памяти): только строки, только известные поля */
const mysClean=L=>(Array.isArray(L)?L:[]).filter(s=>s&&typeof s==='object'&&typeof s.title==='string'&&s.title.trim()).slice(0,200).map(s=>({
  id:String(s.id||('m'+Date.now().toString(36)+Math.random().toString(36).slice(2,6))).replace(/[^\w-]/g,'').slice(0,24)||('m'+Date.now().toString(36)),
  title:String(s.title).trim().slice(0,80),note:String(s.note||'').slice(0,400),grp:'my',
  r:(Array.isArray(s.r)?s.r:[]).filter(i=>i&&typeof i.a==='string').slice(0,12).map(i=>({a:i.a.slice(0,20),t:String(i.t||'').slice(0,120)})),
  x:(Array.isArray(s.x)?s.x:[]).filter(i=>i&&typeof i.a==='string').slice(0,12).map(i=>({a:i.a.slice(0,20),t:String(i.t||'').slice(0,120)}))}));
MYS=mysClean(MYS);
let MYE=null;   /* черновик редактора */
const mysTitles=()=>new Set((D.schemes||[]).map(s=>s.title).concat(MYS.map(s=>s.title)));
const mysIt=p=>({a:p.art.split(' ')[0],t:`${p.name} ${p._l.name}`});
function mysDraft(s){
  if(MYE&&MYE._key===(s.id||'new')+'|'+(s.from||''))return MYE;
  let d;
  if(s.id&&s.id!=='new'){const m=MYS.find(x=>x.id===s.id);d=m?JSON.parse(JSON.stringify(m)):null;}
  if(!d&&s.from){const b=schByTitle(s.from);if(b){d={title:b.title+' — моя',note:b.note||'',r:schProds(b,'r').filter(i=>i.p).map(i=>mysIt(i.p)),x:schProds(b,'x').filter(i=>i.p).map(i=>mysIt(i.p))};}}
  if(!d)d={title:'',note:'',r:[],x:[]};
  d._key=(s.id||'new')+'|'+(s.from||'');d._id=s.id&&s.id!=='new'?s.id:null;
  return MYE=d;}
const mysRow=(sec,it,i,n)=>{const p=homeByArt[it.a];
  return `<div class="mysr"><span class="n">${sec==='r'?i+1:'+'}</span><span class="t">${p?nice(p.name):esc(it.t)}<small>${p?esc(p._l.name)+' · ':''}арт. ${esc(it.a)}</small></span>
    ${i>0?`<button class="mysb" data-mysup="${sec}|${i}" aria-label="Выше">↑</button>`:'<span class="mysb0"></span>'}<button class="mysb" data-mysrm="${sec}|${i}" aria-label="Убрать">✕</button></div>`;};
VIEWS.mysch=function(s){setTop(s.id&&s.id!=='new'?'Своя схема':'Новая схема',true);const d=mysDraft(s);
  return `<section class="intro"><h1>${d._id?'Изменить схему':'Своя схема'}</h1><p>Соберите рутину на каждый день и расширение — курсами и по графику. Схема сохранится на этом телефоне; её можно отправить клиенту и добавить в заказ.</p></section>
  <div class="myse">
   <label class="mysl"><span>Название</span><input id="mysT" maxlength="80" value="${esc(d.title)}" placeholder="Например: Анна — жирная кожа, зима" autocomplete="off"></label>
   <label class="mysl"><span>Пояснение для клиента (необязательно)</span><textarea id="mysN" rows="2" maxlength="400" placeholder="Например: вводите средства по одному, раз в неделю">${esc(d.note)}</textarea></label>
   <p class="sublbl">Рутина — каждый день</p>${d.r.map((it,i)=>mysRow('r',it,i)).join('')||'<p class="snote">Пока пусто.</p>'}
   <button class="btn ghost sm mysadd" data-mysadd="r">${I.plus} Добавить средство</button>
   <p class="sublbl">Расширение — курсами и по графику</p>${d.x.map((it,i)=>mysRow('x',it,i)).join('')||'<p class="snote">Необязательно.</p>'}
   <button class="btn ghost sm mysadd" data-mysadd="x">${I.plus} Добавить средство</button>
   <div class="schbtns" style="padding-top:22px"><button class="btn red" data-myssave>Сохранить схему</button>${d._id?'<button class="btn ghost" data-mysdel>Удалить</button>':''}</div>
  </div>`;};
/* выбор средства: поиск по домашнему уходу */
function mysPick(sec){let m=document.getElementById('fmtm');if(m)m.remove();m=document.createElement('div');m.id='fmtm';m.className='fmtm';
  m.innerHTML=`<div class="fmtc altc" role="dialog" aria-label="Добавить средство"><b>${sec==='r'?'В рутину':'В расширение'}</b>
    <input id="mysq" class="mysq" placeholder="Название, артикул, актив или задача" autocomplete="off"><div id="mysres" class="mysres"></div>
    <button class="btn ghost" data-fmt="x">Закрыть</button></div>`;
  document.body.appendChild(m);const q=m.querySelector('#mysq'),res=m.querySelector('#mysres');
  const used=new Set(MYE.r.concat(MYE.x).map(i=>i.a));
  const draw=()=>{const v=q.value.trim();const L=(v.length>=2?findItems(v,i=>i._f==='home'):ALLP.filter(i=>i._f==='home')).filter(i=>i.status!=='arch'&&i.status!=='soon').slice(0,40);
    res.innerHTML=L.map(p=>{const a=p.art.split(' ')[0],u=used.has(a);return `<button class="prow altrow" data-mysp="${sec}|${esc(a)}" ${u?'disabled':''}>${thumb(p._id)}<span class="tx"><span class="nm">${nice(p.name)}</span><span class="sb">${esc(p._l.name)} · арт. ${esc(a)}${u?' · уже в схеме':''}</span></span></button>`;}).join('')||'<p class="snote">Ничего не нашлось — попробуйте другое слово.</p>';};
  q.addEventListener('input',draw);draw();setTimeout(()=>q.focus(),60);}
document.addEventListener('input',e=>{if(!MYE)return;const t=e.target;if(t.id==='mysT')MYE.title=t.value;else if(t.id==='mysN')MYE.note=t.value;});
function mysClick(d){
  if(d.mysnew!==undefined){MYE=null;go({tab:'pick',view:'mysch',id:'new'});return true;}
  if(d.mysedit){MYE=null;go({tab:'pick',view:'mysch',id:d.mysedit});return true;}
  if(d.myscopy){MYE=null;go({tab:'pick',view:'mysch',id:'new',from:d.myscopy});return true;}
  if(!MYE)return false;
  if(d.mysadd){mysPick(d.mysadd);return true;}
  if(d.mysp){const [sec,a]=d.mysp.split('|');const p=homeByArt[a];if(p&&MYE[sec].length<12){MYE[sec].push(mysIt(p));buzz(6);}ovlThen(()=>render(false));return true;}
  if(d.mysrm){const [sec,i]=d.mysrm.split('|');MYE[sec].splice(+i,1);render(false);return true;}
  if(d.mysup){const [sec,i]=d.mysup.split('|');const L=MYE[sec],k=+i;if(k>0)[L[k-1],L[k]]=[L[k],L[k-1]];render(false);return true;}
  if(d.myssave!==undefined){const t=(MYE.title||'').trim();
    if(!t){toast('Впишите название схемы');document.getElementById('mysT')?.focus();return true;}
    if(!MYE.r.length){toast('Добавьте в рутину хотя бы одно средство');return true;}
    const old=MYE._id?MYS.find(x=>x.id===MYE._id):null;
    if(mysTitles().has(t)&&(!old||old.title!==t)){toast('Схема с таким названием уже есть — назовите иначе');return true;}
    const rec=mysClean([{id:MYE._id||undefined,title:t,note:MYE.note,r:MYE.r,x:MYE.x}])[0];
    if(old){if(old.title!==t&&SCHX[old.title]){SCHX[t]=SCHX[old.title];delete SCHX[old.title];schSave();}Object.assign(old,rec,{id:old.id});}else MYS.unshift(rec);
    mysSave();MYE=null;SCH_OPEN.add(t);toast('Схема сохранена');buzz(10);go({tab:'pick',view:'pick',mode:'schemes',sg:'my'},true);return true;}
  if(d.mysdel!==undefined){const m=MYS.find(x=>x.id===MYE._id);if(m&&confirmDel(m.title)){MYS=MYS.filter(x=>x!==m);delete SCHX[m.title];schSave();mysSave();MYE=null;toast('Схема удалена');go({tab:'pick',view:'pick',mode:'schemes',sg:'my'},true);}return true;}
  return false;}
/* без системных окон (на Android они блокируют WebView): удаление — со второго нажатия */
let MYS_DEL=0;function confirmDel(){const n=Date.now();if(n-MYS_DEL<4000){MYS_DEL=0;return true;}MYS_DEL=n;toast('Нажмите «Удалить» ещё раз, чтобы удалить схему');return false;}
/* список «Мои» в Подборе → Схемы */
function mySchemesHTML(){
  return `<div class="cbtns" style="padding:6px 20px 10px"><button class="btn red sm" data-mysnew>${I.plus} Создать свою схему</button></div>`+
   (MYS.length?MYS.map(sc=>`<details class="scheme" data-scht="${esc(sc.title)}" ${SCH_OPEN.has(sc.title)?'open':''}><summary><h3>${esc(sc.title)}</h3>${I.plus}</summary><div class="body">${schemeBody(sc)}</div></details>`).join('')
   :`<p class="snote" style="padding:0 20px">Здесь будут ваши схемы. Соберите свою с нуля или откройте готовую схему и нажмите «Сделать своей».</p>`);}
window.__klappMySch={list:()=>MYS,draft:()=>MYE};
