/* ---------- авторские протоколы (кабинет) ---------- */
const PR_KEY='klapp-proto-v1';
let PROTOS=[]; try{const o=JSON.parse(localStorage.getItem(PR_KEY)||'[]'); if(Array.isArray(o)) PROTOS=o.filter(p=>p&&typeof p==='object').map(p=>{if(!/^[\w:.-]{1,64}$/.test(String(p.id||'')))p.id='p'+Math.random().toString(36).slice(2,9);if(!Array.isArray(p.steps))p.steps=[];return p;});}catch(e){}
const prSave=()=>{try{localStorage.setItem(PR_KEY,JSON.stringify(PROTOS));}catch(e){}};
const PRO_ITEMS=ITEMS.filter(i=>i._f==='pro');
let PD=null; // черновик
PROTOS.forEach(p=>p.steps.forEach(x=>{if(x.type==='custom')x.step=0;}));
const prMin=st=>{const m=String(st.min||'').replace(',','.').match(/\d+(\.\d+)?/);return m?+m[0]:0;};
const prTotal=p=>p.steps.reduce((a,st)=>a+prMin(st),0);
function prWarn(p){
  const xs=p.steps.filter(s=>s.type==='item'&&itemById[s.id]).map(s=>info(itemById[s.id]));
  const uniqX=[]; const seen=new Set(); xs.forEach(x=>{if(!seen.has(x.p._id)){seen.add(x.p._id);uniqX.push(x);}});
  const w=[];
  const R=uniqX.filter(x=>x.ret), A=uniqX.filter(x=>x.acid);
  if(R.length&&A.length) w.push(`В одной процедуре ретиноиды (${R.map(x=>x.p.name).join(', ')}) и кислоты (${A.map(x=>x.p.name).join(', ')}): оцените переносимость, сократите экспозицию на тонкой и чувствительной коже.`);
  if(A.length>1) w.push(`Несколько кислотных средств (${A.map(x=>x.p.name).join(', ')}): риск переэксфолиации.`);
  if((R.length||A.length)) w.push('Рекомендуйте клиенту SPF 50 в ближайшие дни после процедуры.');
  return w;
}
VIEWS.proto=function(s){
  if(!PD||PD.id!==(s.id||'new')){const ex=s.id?PROTOS.find(x=>x.id===s.id):null;PD=ex?JSON.parse(JSON.stringify(ex)):{id:'new',name:'',goal:'',steps:[]};}
  setTop(s.id?'Редактирование протокола':'Новый протокол',true);
  const catOpts=cur=>D.steps.map((st,i)=>`<option value="${i+1}" ${cur===i+1?'selected':''}>${esc(st.n)}</option>`).join('')+`<option value="-1" ${cur===-1?'selected':''}>${_t('Мой препарат (другой бренд)')}</option><option value="0" ${cur===0?'selected':''}>Свой этап (массаж, аппарат…)</option>`;
  const blocks=PD.steps.map((x,j)=>{const cat=x.type==='custom'?0:x.type==='my'?-1:x.step; const p=(x.type==='item'||x.type==='my')&&x.id?itemById[x.id]:null;
    const opts=cat===-1?myFind('','pro'):PRO_ITEMS.filter(q=>q.step===cat);
    return `<div class="pstep"><div class="psh"><span class="no">${j+1}</span><select class="pcat" data-pcat="${j}" aria-label="Тип шага">${catOpts(cat)}</select>
      <div class="pctl"><button data-pmv="${j}|-1" aria-label="Выше">↑</button><button data-pmv="${j}|1" aria-label="Ниже">↓</button><button data-prm="${j}" aria-label="Удалить">✕</button></div></div>
     <div class="pit">${p?anyThumb(p):`<span class="pth cust">${cat===0?'✎':'＋'}</span>`}<div class="tx">
      ${cat===0?`<input class="pin" data-pf="text" data-pj="${j}" value="${esc(x.text||'')}" placeholder="Например: массаж по Жаке, ультразвук, микротоки">`
       :`<select class="pin" data-pprod="${j}"><option value="">Выберите препарат…</option>${opts.map(q=>`<option value="${esc(q._id)}" ${x.id===q._id?'selected':''}>${esc(q.name)} · ${esc(q._l.name)}</option>`).join('')}${cat===-1?`<option value="__new">${_t('＋ Добавить свой препарат…')}</option>`:''}</select>${p?`<span class="sb" style="margin-top:4px">${p._f==='my'?[p.art?'арт. '+p.art:'',p.my.min?_t('экспозиция {0} мин',String(p.my.min).replace('.',',')):''].filter(Boolean).map(esc).join(' · '):`арт. ${esc(p.art)}${p.ph?' · pH '+esc(p.ph):''}`}</span>`:''}`}
      <div class="prow2"><label>Мин<input class="pin sm" inputmode="numeric" data-pf="min" data-pj="${j}" value="${esc(x.min||'')}"></label><input class="pin" data-pf="note" data-pj="${j}" value="${esc(x.note||'')}" placeholder="Техника, зона, количество"></div></div></div></div>`;}).join('');
  const tot=prTotal(PD);
  return `<section class="intro" style="padding-bottom:4px"><h1>${s.id?'Протокол':'Авторский протокол'}</h1><p>Соберите процедуру из кабинетных препаратов в нужном вам порядке: шагов может быть 5, 9 или сколько угодно, любой тип шага можно повторить или пропустить.</p><p class="snote">${_t('Препараты других брендов — шаг «Мой препарат». Заносятся один раз в Кабинете → «Мои препараты».')}</p></section>
  <label class="field"><span>Название *</span><input id="pr-name" value="${esc(PD.name)}" placeholder="Например: Лифтинг-уход 45+ с ретинолом"></label>
  <label class="field"><span>Задача и показания</span><textarea id="pr-goal" placeholder="Для кого и зачем, ожидаемый результат, курс">${esc(PD.goal||'')}</textarea></label>
  <div class="grp">Шаги процедуры${PD.steps.length?' · '+PD.steps.length:''}${tot?` · ≈ ${tot} мин`:''}</div>${blocks||'<p class="empty">Добавьте первый шаг — их может быть сколько угодно и в любом порядке.</p>'}
  <div class="cbtns" style="padding-top:12px"><button class="btn ghost" data-padd>${I.plus} Добавить шаг</button></div>
  ${PD.steps.length?prWarn(PD).map(w=>`<div class="warn">${esc(w)}</div>`).join(''):''}
  <div class="cbtns" style="padding-top:16px"><button class="btn red" data-psave2>Сохранить протокол</button></div>`;
};
VIEWS.protov=function(s){
  const p=PROTOS.find(x=>x.id===s.id); if(!p) return VIEWS.pick({mode:'step'});
  setTop(p.name,true);
  const tot=prTotal(p);
  let n=0;
  const stTag=st=>st.type==='custom'?'Свой этап':st.type==='my'?_t('Мой препарат'):esc(D.steps[st.step-1].n);
  return `<section class="lhead"><p class="kick">Авторский протокол${tot?` · ≈ ${tot} мин`:''} · ${p.steps.length} ${plural(p.steps.length,'этап','этапа','этапов')}</p><h1>${esc(p.name)}</h1>${p.goal?`<p>${esc(p.goal)}</p>`:''}
   <div class="cbtns" style="padding:6px 0 0"><button class="btn red sm" data-runp="${p.id}">▶ Режим процедуры</button><button class="btn ghost sm" data-pedit2="${p.id}">Изменить</button><button class="btn ghost sm" data-pshare="${p.id}">Отправить</button><button class="btn ghost sm" data-pcopy="${p.id}">Дублировать</button></div></section>
  <section class="sec">${p.steps.map(st=>{const it=st.type!=='custom'?itemById[st.id]:null;n++;
    return `<div class="step"><div class="n">${n}</div><div><div class="tg">${stTag(st)}</div>
     ${it?`<h3><button data-item="${esc(it._id)}" style="text-align:left">${it._f==='my'?esc(it.name):nice(it.name)}</button></h3><div class="d">${[brandOf(it),it.art?'арт. '+it.art:'',it.ph?'pH '+it.ph:''].filter(Boolean).map(esc).join(' · ')}</div>`:`<h3>${esc(st.type==='my'?_t('Препарат удалён'):(st.text||'Свой этап'))}</h3>`}
     ${st.min?`<div class="d">⏱ ${esc(st.min)} мин</div>`:''}${st.note?`<p>${esc(st.note)}</p>`:it&&it.how?`<p>${nice(cut(it.how,220))}</p>`:''}</div></div>`;}).join('')}</section>
  ${prWarn(p).map(w=>`<div class="warn">${esc(w)}</div>`).join('')}
  <div class="cbtns" style="padding-top:20px"><button class="btn ghost sm" data-pdel2="${p.id}" style="border-color:var(--red);color:var(--red)">Удалить протокол</button></div>`;
};
function protoListHTML(){
  return `<div class="grp">Авторские протоколы${PROTOS.length?' · '+PROTOS.length:''}</div>
   ${PROTOS.map(p=>`<button class="row" data-pview="${p.id}"><span class="tx"><span class="nm">${esc(p.name)}</span><span class="sb">${p.steps.length} ${plural(p.steps.length,'этап','этапа','этапов')}${prTotal(p)?' · ≈ '+prTotal(p)+' мин':''}${p.goal?' · '+esc(cut(p.goal,60)):''}</span></span>${I.go}</button>`).join('')}
   <div class="cbtns" style="padding-top:12px"><button class="btn red" data-pnew2>${I.plus} Составить протокол</button></div>
   <div class="grp">Кабинетные препараты по категориям</div>`;
}
const protoHasMy=p=>p.steps.some(st=>st.type==='my');
const stepTag=st=>st.type==='custom'?'Свой этап':st.type==='my'?_t('Мой препарат'):D.steps[st.step-1].n;
function protoText(p){
  let n=0;
  return `${protoHasMy(p)?_t('Авторский протокол'):'Авторский протокол KLAPP'}: ${p.name}${p.goal?'\n'+p.goal:''}${prTotal(p)?'\nВремя: ≈ '+prTotal(p)+' мин':''}\n\n`+p.steps.map(st=>{const it=st.type!=='custom'?itemById[st.id]:null;n++;
    return `${n}. [${stepTag(st)}] ${it?it.name+([brandOf(it),it.art?'арт. '+it.art:''].filter(Boolean).length?' ('+[brandOf(it),it.art?'арт. '+it.art:''].filter(Boolean).join(', ')+')':''):(st.text||'Свой этап')}${st.min?' — '+st.min+' мин':''}${st.note?'\n   '+st.note:''}`;}).join('\n');
}
function protoJob(p){return {title:'Отправить протокол',file:protoHasMy(p)?'protokol':'klapp-protokol',text:protoText(p),short:p.name,canvas:()=>drawSheet({neutral:protoHasMy(p),kicker:'Авторский протокол'+(prTotal(p)?' · ≈ '+prTotal(p)+' мин':''),title:p.name,sub:p.goal||'',sections:[{h:'Этапы',items:p.steps.map((st,i)=>{const it=st.type!=='custom'?itemById[st.id]:null;return {n:i+1,ph:it&&it._f!=='my'?it._id:null,t:it?it.name:(st.text||'Свой этап'),s:[st.type==='my'?'':stepTag(st),it?[brandOf(it),it.art?'арт. '+it.art:''].filter(Boolean).join(', '):'',st.min?st.min+' мин':''].filter(Boolean).join(' · '),tag:st.note||''};})}],foot:(QZS.name?'Автор: '+QZS.name+'. ':'')+(protoHasMy(p)?'':'Протокол собран в KLAPP Гиде.')})};}
function protoClick(d,b){
  if('pnew2' in d){PD=null;go({view:'proto'});return true;}
  if(d.pview){go({view:'protov',id:d.pview});return true;}
  if(d.pedit2){PD=null;go({view:'proto',id:d.pedit2});return true;}
  if('padd' in d&&PD){const last=PD.steps[PD.steps.length-1];const nx=last&&last.type==='item'?Math.min(7,last.step+1):1;PD.steps.push({type:'item',step:nx,id:'',min:'',note:''});render(false);setTimeout(()=>{const els=document.querySelectorAll('.pstep');if(els.length)els[els.length-1].scrollIntoView({block:'center',behavior:'smooth'});},30);return true;}
  if(d.prm!==undefined&&PD){PD.steps.splice(+d.prm,1);render(false);return true;}
  if(d.pmv&&PD){const [j,dir]=d.pmv.split('|').map(Number);const k=j+dir;const A=PD.steps;if(k>=0&&k<A.length){[A[j],A[k]]=[A[k],A[j]];render(false);}return true;}
  if('psave2' in d){const nm=$('#pr-name').value.trim(); if(!nm){toast('Укажите название протокола');$('#pr-name').focus();return true;}
    if(!PD.steps.length){toast('Добавьте хотя бы один шаг');return true;}
    if(PD.steps.some(x=>(x.type==='item'||x.type==='my')&&!x.id)){toast('Выберите препарат в каждом шаге или удалите пустой шаг');return true;}
    PD.name=nm; PD.goal=$('#pr-goal').value.trim(); PD.updated=todayS();
    if(PD.id==='new'){PD.id=uid();PD.created=todayS();PROTOS.push(PD);} else {const i=PROTOS.findIndex(x=>x.id===PD.id); if(i>=0) PROTOS[i]=PD;}
    prSave(); const id=PD.id; PD=null; toast('Протокол сохранён'); if(VDRAFT&&VDRAFT.waitProto){VDRAFT.proto=id;VDRAFT.waitProto=0;VDRAFT.step=2;history.back();return true;} go({view:'protov',id},true); return true;}
  if(d.pshare){const p=PROTOS.find(x=>x.id===d.pshare); if(p) askFormat(protoJob(p)); return true;}
  if(d.pcopy){const p=PROTOS.find(x=>x.id===d.pcopy); if(p){const c=JSON.parse(JSON.stringify(p));c.id=uid();c.name=p.name+' (копия)';PROTOS.push(c);prSave();go({view:'protov',id:c.id},true);toast('Создана копия');} return true;}
  if(d.pdel2){const p=PROTOS.find(x=>x.id===d.pdel2); if(p){const i=PROTOS.indexOf(p);PROTOS.splice(i,1);prSave();history.back();undoToast('Протокол удалён',()=>{PROTOS.splice(i,0,p);prSave();render(false);});} return true;}
  return false;
}
function protoInput(e){
  const t=e.target;
  if(t.dataset&&t.dataset.pf&&PD){const j=+t.dataset.pj; if(PD.steps[j]){PD.steps[j][t.dataset.pf]=t.value; if(t.dataset.pf==='min'){const g=document.querySelector('#main .grp');}} return true;}
  if((t.id==='pr-name'||t.id==='pr-goal')&&PD){PD[t.id==='pr-name'?'name':'goal']=t.value;return true;}
  return false;
}
function protoChange(e){
  const t=e.target;
  if(t.dataset&&t.dataset.pcat!==undefined&&PD){const x=PD.steps[+t.dataset.pcat];const v=+t.value;if(x){if(v===0){x.type='custom';x.step=0;x.id='';}else if(v===-1){x.type='my';x.step=-1;x.id='';}else{x.type='item';x.step=v;x.id='';}render(false);}return true;}
  if(t.dataset&&t.dataset.pprod!==undefined&&PD){const j=+t.dataset.pprod,x=PD.steps[j];if(x){if(t.value==='__new'){t.value=x.id||'';MYD=null;go({tab:'cab',view:'myp',pj:j});return true;}x.id=t.value;const it=itemById[x.id];if(it&&it._f==='my'&&!x.min&&it.my.min)x.min=String(it.my.min);render(false);}return true;}
  return false;
}

