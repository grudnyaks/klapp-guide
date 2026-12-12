/* ---------- 4.43: календарь в кабинете косметолога ----------
   Собирается из того, что уже есть: визиты и «следующий визит» (с временем), запись из календаря (c.book),
   окончание домашнего ухода, следующая процедура курса, дни рождения (c.bd = «ММ-ДД»).
   Неделя / месяц; дела дня с кнопками; «В календарь» — .ics (напоминания за день и за 2 часа) или Google Календарь. */
const closeSheet=()=>{const m=document.getElementById('fmtm');if(m)m.remove();};
const calT=t=>/^\d\d:\d\d$/.test(t||'')?t:'';
const CAL_K={v:'визит',c:'чек-ап',w:'пора написать',bd:'день рождения'};
const calMode=()=>LS('klapp-calm','week')==='month'?'month':'week';
const calOk=()=>!(typeof mbOnly==='function'&&mbOnly())&&!(typeof isBrand==='function'&&isBrand())&&!isDemo()&&(typeof featOn!=='function'||featOn('cal'));
const calSup=(c,d)=>(c.visits||[]).some(v=>v.date>=d);   /* запись выполнена, если после неё уже был визит */
function calEvents(from,to){const E={},add=(d,e)=>{if(d&&d>=from&&d<=to)(E[d]=E[d]||[]).push(e);},t=todayS();
  CAB.clients.forEach(c=>{const vs=(c.visits||[]).slice().sort((a,b)=>a.date<b.date?-1:1);
    vs.forEach((v,i)=>{
      if(v.date>=from&&v.date<=to){const dn=(typeof visitDone==='function'?visitDone(c,v):[]).map(x=>x.t).slice(0,2).join(', ');
        add(v.date,{k:'v',done:1,t:'',c,sub:dn||'Визит',act:'vshare',ref:c.id+'|'+v.id});}
      if(v.nx&&i===vs.length-1&&!v.nx.done&&!v.nx.cancel){const d=vNxDate(v.date,v.nx);if(d&&d>v.date)add(d,{k:v.nx.k==='check'?'c':'v',t:calT(v.nx.t),c,sub:(NXK[v.nx.k]||'Следующий визит')+(v.nx.note?' · '+v.nx.note:''),act:'ics',ref:c.id+'|nx'});}});
    if(c.book&&c.book.dt&&!c.book.done&&!c.book.cancel&&!calSup(c,c.book.dt))add(c.book.dt,{k:c.book.k==='check'?'c':'v',t:calT(c.book.t),c,sub:(NXK[c.book.k]||'Запись')+(c.book.note?' · '+c.book.note:''),act:'ics',ref:c.id+'|book'});
    (c.events||[]).forEach(b=>{if(b.dt&&!b.done&&!b.cancel&&!calSup(c,b.dt))add(b.dt,{k:b.k==='check'?'c':'v',t:calT(b.t),c,sub:(b.group?'Курс · '+b.seq+'/'+b.total:NXK[b.k]||'Запись')+(b.note?' · '+b.note:''),act:'ics',ref:c.id+'|event|'+b.id});});
    (c.plans||[]).forEach(pl=>{if(pl.status!=='active')return;const k=planCalc(pl);if(!k)return;add(k.end<t?t:k.end,{k:'w',t:'',c,sub:(k.end<t?'Закончился ':'Заканчивается ')+'«'+k.p.name+'»',act:'crm',ref:c.id+'|remind|'+pl.id});});
    try{const co=clientCourse(c);if(co&&co.state!=='done'&&co.state!=='lapsed')add(co.from<t&&co.state!=='wait'?t:co.from,{k:'w',t:'',c,sub:'Пора на '+co.next+'-ю процедуру курса',act:'crm',ref:c.id+'|invite|'+co.k._id});}catch(e){}
    if(/^\d\d-\d\d$/.test(c.bd||'')){for(let y=+from.slice(0,4);y<=+to.slice(0,4);y++)add(y+'-'+c.bd,{k:'bd',t:'',c,sub:'День рождения — поздравить',act:'crm',ref:c.id+'|bd|'});}});
  Object.values(E).forEach(L=>L.sort((a,b)=>(a.t||'99')<(b.t||'99')?-1:(a.t||'99')>(b.t||'99')?1:a.c.name.localeCompare(b.c.name,'ru')));return E;}
const calMon=d=>{const x=pD(d),w=(x.getDay()+6)%7;return addD(d,-w);};
const CAL_WD=['пн','вт','ср','чт','пт','сб','вс'];
function calSeg(s){return `<div class="calsw" role="tablist"><button role="tab" aria-selected="${s.cv!=='cal'}" data-calv="">Клиенты</button><button role="tab" aria-selected="${s.cv==='cal'}" data-calv="cal">Календарь</button></div>`;}
function calHTML(s){const t=todayS(),sel=s.cd||t,mode=calMode();
  let from,to,head,grid;
  if(mode==='week'){from=calMon(sel);to=addD(from,6);const E=calEvents(from,to);
    head=`${esc(pD(from).toLocaleDateString('ru-RU',{month:'long',year:'numeric'}).replace(/\s*г\.$/,'').replace(/^./,x=>x.toUpperCase()))}`;
    grid=`<div class="calwk">${[0,1,2,3,4,5,6].map(i=>{const d=addD(from,i),L=E[d]||[];return `<button class="cald${d===sel?' on':''}${d===t?' td':''}${d<t?' past':''}" data-cald="${d}"><small>${CAL_WD[i]}</small><b>${+d.slice(8)}</b>${calDots(L)}</button>`;}).join('')}</div>`;
    return calWrap(s,head,grid,E,sel,from,to,'week');}
  const m0=sel.slice(0,7)+'-01',dim=new Date(+sel.slice(0,4),+sel.slice(5,7),0).getDate();from=m0;to=sel.slice(0,7)+'-'+String(dim).padStart(2,'0');const E=calEvents(from,to),lead=(pD(m0).getDay()+6)%7;
  head=esc(pD(m0).toLocaleDateString('ru-RU',{month:'long',year:'numeric'}).replace(/\s*г\.$/,'').replace(/^./,x=>x.toUpperCase()));
  let cells='';for(let i=0;i<lead;i++)cells+='<span class="calcell e"></span>';
  for(let n=1;n<=dim;n++){const d=sel.slice(0,7)+'-'+String(n).padStart(2,'0'),wd=(lead+n-1)%7;cells+=`<button class="calcell${wd>4?' we':''}${d<t?' past':''}${d===t?' td':''}${d===sel?' on':''}" data-cald="${d}"><b>${n}</b>${calDots(E[d]||[])}</button>`;}
  const all=Object.values(E).flat(),fut=all.filter(e=>!e.done),sum=`<div class="calsum"><div><b>${all.filter(e=>e.k==='v').length}</b><span>${plural(all.filter(e=>e.k==='v').length,'визит','визита','визитов')}</span></div><div><b>${all.filter(e=>e.k==='c').length}</b><span>${plural(all.filter(e=>e.k==='c').length,'чек-ап','чек-апа','чек-апов')}</span></div><div><b>${fut.filter(e=>e.k==='w'||e.k==='bd').length}</b><span>написать</span></div></div>`;
  grid=sum+`<div class="calwd">${CAL_WD.map(w=>`<span>${w}</span>`).join('')}</div><div class="calmo">${cells}</div>`;
  return calWrap(s,head,grid,E,sel,from,to,'month');}
const calDots=L=>`<span class="caldt">${[...new Set(L.map(e=>e.k))].map(k=>`<i class="ck-${k}"></i>`).join('')}</span>`;
function calWrap(s,head,grid,E,sel,from,to,mode){const t=todayS(),L=E[sel]||[];
  const step=mode==='week'?7:0;
  const btn=e=>e.act==='vshare'?`<button class="btn ghost sm" data-vshare="${esc(e.ref)}">Итоги</button>`:e.act==='ics'?`<button class="btn ghost sm" data-calmanage="${esc(e.ref)}">${e.k==='c'?'Чек-ап':'Запись'}</button>`:`<button class="btn ghost sm" data-crmmsg="${esc(e.ref)}">${e.k==='bd'?'Поздравить':'Написать'}</button>`;
  const row=e=>{const del=e.act==='ics'?`<button class="caldel" data-vsdel="${esc(e.ref)}" tabindex="-1" aria-hidden="true" aria-label="Удалить запись: ${esc(e.c.name)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/></svg><span>Удалить</span></button>`:'';
    return `<div class="calswipe" data-calswipe="${esc(e.ref)}">${del}<div class="calit"><i class="ck-${e.k}"></i><span class="calt">${esc(e.t||'—')}</span><button class="tx" data-cl="${esc(e.c.id)}"><span class="nm">${esc(e.c.name)}</span><span class="sb">${esc(e.sub)}</span></button>${btn(e)}</div></div>`;};
  const day=`<div class="grp">${esc(fD(sel))}${sel===t?' · сегодня':''}</div>`+(L.length?L.map(row).join(''):`<p class="snote calfree">${sel<t?'В этот день ничего не было.':'Свободный день — можно записать клиента.'}</p>`);
  return `<div class="calw"><div class="calh"><button class="calnav" data-calnav="-1" aria-label="Назад">‹</button><b>${head}</b><button class="calnav" data-calnav="1" aria-label="Вперёд">›</button>
     <div class="fsz stsg calm" role="group" aria-label="Вид"><button data-calm="week" aria-pressed="${mode==='week'}">Неделя</button><button data-calm="month" aria-pressed="${mode==='month'}">Месяц</button></div></div>
   ${grid}
   <div class="callg">${Object.entries(CAL_K).map(([k,l])=>`<span><i class="ck-${k}"></i>${l}</span>`).join('')}</div>
   ${sel!==t?`<div class="cbtns" style="padding:2px 0 0"><button class="btn ghost sm" data-cald="${t}">Сегодня</button></div>`:''}
   ${day}
   ${CAB.clients.length?`<div class="cbtns" style="padding-top:10px"><button class="btn red" data-calbook="${sel>=t?sel:t}">+ Записать на ${esc(fD(sel>=t?sel:t))}</button><button class="btn ghost" data-calcourse="${sel>=t?sel:t}">Записать на курс</button></div>`:`<p class="snote">Добавьте первого клиента — и календарь заполнится сам из визитов и назначений.</p>`}</div>`;}
/* Свайп записи влево открывает корзину; вертикальный жест остаётся прокруткой. */
(function(){let G=null,suppress=null;const W=88;
  const set=(w,x,anim=true)=>{if(!w)return;const row=w.querySelector('.calit'),del=w.querySelector('.caldel'),open=x<=-W/2,tr=anim?'transform .18s ease':'none';if(row){row.style.transition=tr;row.style.transform=x?'translateX('+x+'px)':'';}w.classList.toggle('open',open);if(del){del.style.transition=tr;del.style.transform=x?'translateX('+x+'px)':'';del.tabIndex=open?0:-1;del.setAttribute('aria-hidden',open?'false':'true');}};
  const closeAll=except=>main.querySelectorAll('.calswipe.open').forEach(w=>{if(w!==except)set(w,0);});
  main.addEventListener('touchstart',e=>{if(e.touches.length!==1){G=null;return;}const t=e.touches[0],w=e.target.closest&&e.target.closest('.calswipe');closeAll(w);if(!w||!w.querySelector('.caldel')){G=null;return;}const open=w.classList.contains('open');G={w,sx:t.clientX,sy:t.clientY,base:open?-W:0,x:open?-W:0,mode:''};},{passive:true});
  main.addEventListener('touchmove',e=>{if(!G||e.touches.length!==1)return;const t=e.touches[0],dx=t.clientX-G.sx,dy=t.clientY-G.sy;if(!G.mode){if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){G.mode='v';return;}if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)*1.15)G.mode='h';else return;}if(G.mode!=='h')return;e.preventDefault();G.x=Math.max(-W,Math.min(0,G.base+dx));set(G.w,G.x,false);},{passive:false});
  main.addEventListener('touchend',e=>{if(!G)return;const g=G;G=null;if(g.mode!=='h')return;set(g.w,Math.abs(g.x)>=W/2?-W:0);suppress=g.w;setTimeout(()=>{if(suppress===g.w)suppress=null;},0);},{passive:true});
  main.addEventListener('touchcancel',()=>{if(G)set(G.w,G.base);G=null;},{passive:true});
  main.addEventListener('click',e=>{const w=e.target.closest&&e.target.closest('.calswipe');if(suppress&&w===suppress){e.preventDefault();e.stopPropagation();suppress=null;return;}const open=main.querySelector('.calswipe.open');if(open&&w===open&&!e.target.closest('.caldel')){e.preventDefault();e.stopPropagation();set(open,0);}else closeAll(w);},true);
  window.addEventListener('popstate',()=>{G=null;suppress=null;closeAll(null);});
})();
/* запись из календаря — тот же «следующий визит», только без нового визита */
let CALB=null;
function calBook(d,cid){CALB={ref:'',d,cid:cid||'',k:'proc',t:'',note:''};calBookSheet();}
function calSource(ref){const [cid,w,id]=String(ref||'').split('|'),c=cById(cid);if(!c||(w!=='book'&&w!=='nx'&&w!=='event'))return null;if(w==='book')return c.book?{c,w,src:c.book,v:null}:null;
  if(w==='event'){const src=(c.events||[]).find(x=>x.id===id);return src?{c,w,src,v:null}:null;}
  const vs=(c.visits||[]).slice().sort((a,b)=>a.date<b.date?-1:1),v=vs[vs.length-1];return v&&v.nx?{c,w,src:v.nx,v}:null;}
function calBookSheet(){const B=CALB,L=CAB.clients.slice().sort((a,b)=>a.name.localeCompare(b.name,'ru'));
  sheet(`<b>${B.course?'Изменить событие курса':B.ref?'Перенести запись':'Записать клиента'}</b>
   <label class="field"><span>Клиент</span><select id="cbk-c"${B.ref?' disabled':''}><option value="">— выберите —</option>${L.map(c=>`<option value="${esc(c.id)}"${c.id===B.cid?' selected':''}>${esc(c.name)}</option>`).join('')}</select></label>
   <div class="fsz stsg" role="group" style="margin:6px 0">${[['proc','процедура'],['check','чек-ап']].map(([k,l])=>`<button data-cbkk="${k}" aria-pressed="${B.k===k}">${l}</button>`).join('')}</div>
   ${B.k==='check'?'<p class="snote" style="margin:0 0 8px">Дистанционно: адрес и геометка в сообщение клиенту не добавляются.</p>':''}
   <div class="row2"><label class="field"><span>Дата</span><input id="cbk-d" type="date" value="${esc(B.d)}" min="${todayS()}"></label><label class="field"><span>Время</span><input id="cbk-t" type="time" value="${esc(B.t)}"></label></div>
   <label class="field"><span>Комментарий</span><input id="cbk-n" maxlength="80" placeholder="Например: пилинг, 2-я из 4" value="${esc(B.note)}"></label>
   ${B.course?'<p class="snote" style="margin:0 0 8px">Изменится только это событие, остальные даты курса останутся прежними.</p>':''}<button class="btn red" data-cbksave>${B.course?'Сохранить изменения':B.ref?'Сохранить новую дату':'Записать'}</button><button class="cx2" data-sheetx>Отмена</button>`);}
function calBookRead(){const v=id=>{const e=document.getElementById(id);return e?e.value:'';};if(!CALB)return;CALB.cid=v('cbk-c')||CALB.cid;CALB.d=v('cbk-d')||CALB.d;CALB.t=v('cbk-t');CALB.note=v('cbk-n').trim();}
/* Несколько событий одного курса хранятся раздельно: дату, время и комментарий меняем только у выбранного. */
let CALC=null;
function calCourse(d,cid){CALC={d:/^\d{4}-\d\d-\d\d$/.test(d||'')?d:todayS(),cid:cid||'',n:4,gap:14,t:'10:00',note:''};calCourseSheet();}
function calCourseRead(){if(!CALC)return;const v=id=>{const e=document.getElementById(id);return e?e.value:'';};CALC.cid=v('cbc-c')||CALC.cid;CALC.d=v('cbc-d');CALC.t=v('cbc-t');CALC.n=+v('cbc-n');CALC.gap=+v('cbc-i');CALC.note=v('cbc-note').trim();}
function calCoursePreview(){calCourseRead();const e=document.getElementById('cbc-preview');if(!e||!CALC)return;const ok=/^\d{4}-\d\d-\d\d$/.test(CALC.d)&&Number.isInteger(CALC.n)&&CALC.n>=2&&CALC.n<=30&&Number.isInteger(CALC.gap)&&CALC.gap>=1&&CALC.gap<=180;e.textContent=ok?`${CALC.n} ${plural(CALC.n,'процедура','процедуры','процедур')}: с ${fD(CALC.d)} по ${fD(addD(CALC.d,(CALC.n-1)*CALC.gap)).replace(/\.$/,'')}. Каждое событие можно изменить отдельно.`:'Укажите дату, от 2 до 30 процедур и интервал от 1 до 180 дней.';}
function calCourseSheet(){const C=CALC,L=CAB.clients.slice().sort((a,b)=>a.name.localeCompare(b.name,'ru'));
  sheet(`<b>Записать на курс</b><p class="snote" style="margin:-4px 0 10px">Приложение создаст отдельную запись для каждой процедуры. Потом любую дату можно перенести или отменить отдельно.</p>
   <label class="field"><span>Клиент</span><select id="cbc-c"><option value="">— выберите —</option>${L.map(c=>`<option value="${esc(c.id)}"${c.id===C.cid?' selected':''}>${esc(c.name)}</option>`).join('')}</select></label>
   <div class="row2"><label class="field"><span>Первый визит</span><input id="cbc-d" type="date" value="${esc(C.d)}" min="${todayS()}"></label><label class="field"><span>Время</span><input id="cbc-t" type="time" value="${esc(C.t)}"></label></div>
   <div class="row2"><label class="field"><span>Процедур</span><input id="cbc-n" type="number" inputmode="numeric" min="2" max="30" step="1" value="${C.n}"></label><label class="field"><span>Интервал, дней</span><input id="cbc-i" type="number" inputmode="numeric" min="1" max="180" step="1" value="${C.gap}"></label></div>
   <label class="field"><span>Название или комментарий</span><input id="cbc-note" maxlength="80" placeholder="Например: курс пилингов" value="${esc(C.note)}"></label>
   <p class="snote" id="cbc-preview" style="margin:0 0 10px"></p><button class="btn red" data-cbcsave>Записать курс</button><button class="cx2" data-sheetx>Отмена</button>`);calCoursePreview();}
function calCourseSave(){calCourseRead();const C=CALC,c=C&&cById(C.cid);if(!c){toast('Выберите клиента');return;}if(!/^\d{4}-\d\d-\d\d$/.test(C.d)){toast('Укажите дату первого визита');return;}if(!Number.isInteger(C.n)||C.n<2||C.n>30){toast('Укажите от 2 до 30 процедур');return;}if(!Number.isInteger(C.gap)||C.gap<1||C.gap>180){toast('Интервал — от 1 до 180 дней');return;}
  const group=uid();c.events=(c.events||[]).concat(Array.from({length:C.n},(_,i)=>({id:uid(),group,seq:i+1,total:C.n,k:'proc',dt:addD(C.d,i*C.gap),t:C.t,note:C.note})));cabSave();closeSheet();toast('Курс записан: '+C.n+' '+plural(C.n,'процедура','процедуры','процедур'));calGo(Object.assign({},state,{cd:C.d}));CALC=null;}
function calMove(ref){const S=calSource(ref),E=calEv(ref);if(!S||!E){toast('Не нашли запись');return;}CALB={ref,d:E.d,cid:S.c.id,k:S.src.k==='check'?'check':'proc',t:S.src.t||'',note:S.src.note||'',course:!!S.src.group};calBookSheet();}
function calManage(ref){const E=calEv(ref);if(!E){toast('Не нашли запись');return;}
  sheet(`<b>${E.course?'Курс · '+E.course.seq+'/'+E.course.total:E.k==='check'?'Чек-ап':'Запись'} · ${esc(E.c.name)}</b><p class="snote" style="margin:-4px 0 10px">${esc(fD(E.d))}${E.t?' · '+esc(E.t):''}. ${E.k==='check'?'Дистанционно, без адреса и геометки.':'Можно отправить приглашение, изменить дату или отменить запись.'}${E.course?' Изменения затронут только это событие.':''}</p>
   ${E.k==='check'?`<button class="btn red" data-calcheck="${esc(ref)}">Завершить чек-ап</button>`:''}
   <button class="btn ${E.k==='check'?'':'red'}" data-vsopen="${esc(ref)}">Отправить клиенту</button><button class="btn ghost" data-calics="${esc(ref)}">В мой календарь</button><button class="btn ghost" data-calmove="${esc(ref)}">${E.course?'Изменить событие':'Перенести'}</button><button class="btn ghost" data-calcancel="${esc(ref)}" style="border-color:var(--red);color:var(--red)">Отменить запись</button><button class="cx2" data-sheetx>Закрыть</button>`);}
function calCancel(ref){const E=calEv(ref);if(!E){toast('Не нашли запись');return;}sheet(`<b>Отменить запись?</b><p class="snote" style="margin:-4px 0 10px">${esc(E.c.name)} · ${esc(fD(E.d))}${E.t?' в '+esc(E.t):''}. Запись исчезнет из активных дел, её можно будет сразу восстановить.${E.course?' Остальные события курса сохранятся.':''}</p><button class="btn red" data-calcancelok="${esc(ref)}">Отменить запись</button><button class="cx2" data-sheetx>Оставить</button>`);}
function calCancelDo(ref){const S=calSource(ref);if(!S||S.src.done||S.src.cancel)return;const old=JSON.parse(JSON.stringify(S.src));S.src.cancel=1;S.src.cancelAt=todayS();cabSave();closeSheet();toast('Запись отменена');render(false);undoToast('Запись отменена',()=>{if(S.w==='book')S.c.book=old;else if(S.w==='event'){const i=(S.c.events||[]).indexOf(S.src);if(i>=0)S.c.events[i]=old;}else if(S.v)S.v.nx=old;cabSave();render(false);});}
/* 4.97: короткий результат дистанционного чек-апа — отдельная история, не полноценный визит. */
const CHECK_R={contact:'Связались',followup:'Нужно уточнить',visit:'Предложен визит'};
let CALCHK=null;
function calCheckRead(){if(CALCHK)CALCHK.note=String(($('#cck-note')||{}).value||'').trim().slice(0,500);}
function calCheckSheet(){const H=CALCHK;if(!H)return;calCheckRead();sheet(`<b>Завершить чек-ап</b><p class="snote" style="margin:-4px 0 8px">${esc(H.E.c.name)} · ${esc(fD(H.E.d))}. Отметьте результат разговора — визит создавать не нужно.</p>
   <div class="fsz stsg" role="group" style="margin:6px 0">${Object.entries(CHECK_R).map(([k,l])=>`<button data-chkr="${k}" aria-pressed="${H.r===k}">${l}</button>`).join('')}</div>
   <label class="field"><span>Результат и договорённости · по желанию</span><textarea id="cck-note" rows="4" maxlength="500" placeholder="Что обсудили, что записать на будущее">${esc(H.note)}</textarea></label>
   <p class="snote" style="margin:0 0 8px">Это ваша рабочая отметка, не автоматический медицинский статус.</p><button class="btn red" data-ccksave>Сохранить результат</button><button class="cx2" data-sheetx>Отмена</button>`);}
function calCheck(ref){const E=calEv(ref);if(!E||E.k!=='check'){toast('Не нашли чек-ап');return;}CALCHK={ref,E,r:'contact',note:''};calCheckSheet();}
function calCheckSave(){const H=CALCHK;if(!H)return;calCheckRead();const S=calSource(H.ref);if(!S||S.src.done||S.src.cancel){closeSheet();CALCHK=null;toast('Чек-ап уже не активен');return;}
  const rec={id:uid(),src:S.w,visit:S.v?S.v.id:'',d:H.E.d,done:todayS(),r:H.r,note:H.note};S.c.checkups=(S.c.checkups||[]).filter(x=>!(x.src===rec.src&&x.visit===rec.visit&&x.d===rec.d));S.c.checkups.push(rec);S.src.done=rec.id;S.src.doneAt=rec.done;cabSave();closeSheet();CALCHK=null;toast('Результат чек-апа сохранён');render(false);if(rec.r==='visit')setTimeout(()=>calBook(todayS(),S.c.id),220);}
function checkupHistory(c){const L=(c.checkups||[]).slice().sort((a,b)=>(a.done||a.d)<(b.done||b.d)?1:-1);if(!L.length)return '';
  return `<details class="cabmore"><summary>История чек-апов · ${L.length}<small>Результаты разговоров, без создания полноценных визитов</small></summary>${L.map(x=>`<div class="row" style="cursor:default"><span class="tx"><span class="nm">${esc(fD(x.d))} · ${esc(CHECK_R[x.r]||'Чек-ап завершён')}</span><span class="sb">${x.done&&x.done!==x.d?'завершён '+esc(fD(x.done)): 'завершён в день записи'}${x.note?' · '+esc(x.note):''}</span></span></div>`).join('')}</details>`;}
{const _v=VIEWS.cclient;VIEWS.cclient=function(s){const h=_v.apply(this,arguments),c=cById(s.id);if(!c)return h;const k='<div class="grp">Визиты · ',i=h.indexOf(k);return i<0?h:h.slice(0,i)+checkupHistory(c)+h.slice(i);};}
/* «В календарь телефона»: .ics с двумя напоминаниями или Google Календарь */
function calEv(ref){const S=calSource(ref);if(!S||S.src.done||S.src.cancel)return null;const c=S.c;let k,d,t,note;
  if(S.w==='book'||S.w==='event'){({k,dt:d,t,note}=S.src);}else{k=S.src.k;d=vNxDate(S.v.date,S.src);t=S.src.t||'';note=S.src.note||'';}
  if(!/^\d{4}-\d\d-\d\d$/.test(d||''))return null;if(!/^\d\d:\d\d$/.test(t||''))t='10:00';   /* 4.48: без времени — час выбранного дня, 10:00–11:00 */
  const course=S.src.group?{seq:S.src.seq,total:S.src.total}:null;
  return {c,d,t,k,course,title:(NXK[k]||'Визит')+(course?' '+course.seq+'/'+course.total:'')+': '+c.name,desc:[k==='check'?'Формат: дистанционно':'',course?'Событие курса: '+course.seq+' из '+course.total:'',note,c.phone?'Телефон: '+c.phone:''].filter(Boolean).join('\n')};}
const icsEsc=s=>String(s||'').replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/[,;]/g,m=>'\\'+m);
function calIcs(E){const d=E.d.replace(/-/g,''),stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
  const st=E.t?`DTSTART:${d}T${E.t.replace(':','')}00\r\nDTEND:${d}T${String(Math.min(23,+E.t.slice(0,2)+1)).padStart(2,'0')}${E.t.slice(3,5)}00`:`DTSTART;VALUE=DATE:${d}\r\nDTEND;VALUE=DATE:${addD(E.d,1).replace(/-/g,'')}`;
  const al=(tr,txt)=>`BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:${icsEsc(txt)}\r\nTRIGGER:${tr}\r\nEND:VALARM`;
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//KLAPP Pro//RU','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:'+uid()+'@klapp-pro',`DTSTAMP:${stamp}`,st,'SUMMARY:'+icsEsc(E.title),E.desc?'DESCRIPTION:'+icsEsc(E.desc):'',E.url?'URL;VALUE=URI:'+icsEsc(E.url):'',E.geo?'GEO:'+E.geo.lat.toFixed(6)+';'+E.geo.lon.toFixed(6):'',al('-P1D','Завтра: '+E.title),E.t?al('-PT2H','Через 2 часа: '+E.title):al('PT9H','Сегодня: '+E.title),'END:VEVENT','END:VCALENDAR'].filter(Boolean).join('\r\n')+'\r\n';}
function calGoogle(E){const d=E.d.replace(/-/g,''),dates=E.t?`${d}T${E.t.replace(':','')}00/${d}T${String(Math.min(23,+E.t.slice(0,2)+1)).padStart(2,'0')}${E.t.slice(3,5)}00`:`${d}/${addD(E.d,1).replace(/-/g,'')}`;
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(E.title)+'&dates='+dates+(E.desc?'&details='+encodeURIComponent(E.desc):'');}
let CALE=null;
/* 4.44: Android — сразу календарь телефона (нужен APK 4.44+); 4.80: iPhone/PWA — именованный .ics через системное «Поделиться», запасной путь — скачивание; иначе — общий shareFile */
async function calPhone(E){const txt=calIcs(E),t0=E.t||'10:00',a=new Date(+E.d.slice(0,4),+E.d.slice(5,7)-1,+E.d.slice(8,10),+t0.slice(0,2),+t0.slice(3,5)),z=new Date(a.getTime()+3600e3);   /* 4.48: местное время по частям — без сдвига пояса, ровно 1 час */
  const cap=await window.__cap;if(cap&&cap.SB&&cap.SB.addEvent){try{const b0=a.getTime(),e0=z.getTime();await cap.SB.addEvent({title:E.title,desc:E.desc||'',begin:String(b0),end:String(e0),allDay:false});return;}catch(e){const m=String(e&&e.message||e);if(m.includes('no-calendar')){toast('На телефоне не найден календарь — попробуйте «Google Календарь»');return;}
      if(/not implemented|UNIMPLEMENTED|not available/i.test(m)){calOld(E,txt);return;}}}
  if(!cap&&/iPhone|iPad|Macintosh/.test(navigator.userAgent)){
    const name='KLAPP-'+E.d+'.ics',file=new File([txt],name,{type:'text/calendar'});
    if(navigator.canShare&&navigator.share){try{if(navigator.canShare({files:[file]})){await navigator.share({files:[file],title:E.title});return;}}catch(e){if(e&&e.name==='AbortError')return;}}
    const u=URL.createObjectURL(file),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60e3);
    toast('Файл календаря сохранён. Откройте его и нажмите «Добавить в календарь».');return;}
  shareFile('KLAPP-'+E.d+'.ics','text/calendar',btoa(unescape(encodeURIComponent(txt))),E.title);}
/* старый APK без нативного календаря: подсказать обновиться, но дать и запасные пути */
function calOld(E,txt){CALE=E;sheet(`<b>Обновите приложение</b><p class="snote" style="margin:-4px 0 8px">Чтобы запись сразу открывалась в календаре телефона, установите свежую версию KLAPP Pro с <b>gru-pro.ru</b> → «Скачать для Android». Данные сохранятся.</p>
   <button class="btn red" data-calupd>Открыть gru-pro.ru</button><button class="btn" data-calicsgo="g">Google Календарь</button><button class="btn ghost" data-calicsfile>Файл .ics</button><button class="cx2" data-sheetx>Отмена</button>`);}
/* выбор дня и листание — без прыжка экрана вверх */
function calGo(s){const y=main.scrollTop;go(s,true);main.scrollTop=y;}
function calIcsAsk(ref){const E=calEv(ref);if(!E){toast('Не нашли запись');return;}CALE=E;
  sheet(`<b>В календарь телефона</b><p class="snote" style="margin:-4px 0 8px">${esc(E.title)} · ${esc(fD(E.d))}${E.t?' в '+esc(E.t):', весь день'}. ${window.__capv&&window.__capv.SB?'Откроется календарь телефона с готовой записью — проверьте и нажмите «Сохранить».':'Напоминания: за день'+(E.t?' и за 2 часа':' и утром в день визита')+'.'}</p>
   <button class="btn red" data-calicsgo="file">Календарь телефона</button><button class="btn" data-calicsgo="g">Google Календарь</button><button class="cx2" data-sheetx>Отмена</button>`);}
VIEWS.cab=(_cab=>function(s){if(!calOk()||s.cv!=='cal'){const h=_cab.apply(this,arguments);return calOk()?calSeg(s)+h:h;}
  setTop('',false);return (typeof isViewerReal==='function'&&isViewerReal()?vaSeg():'')+calSeg(s)+calHTML(s);})(VIEWS.cab);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-calv],[data-cald],[data-calnav],[data-calm],[data-calbook],[data-calcourse],[data-cbkk],[data-cbksave],[data-cbcsave],[data-calmanage],[data-calmove],[data-calcancel],[data-calcancelok],[data-calcheck],[data-chkr],[data-ccksave],[data-calics],[data-calicsgo],[data-calupd],[data-calicsfile]');if(!b)return;const d=b.dataset;
  if(d.calv!==undefined){calGo(Object.assign({},state,{cv:d.calv||undefined,cd:undefined}));return;}
  if(d.cald){calGo(Object.assign({},state,{cd:d.cald}));return;}
  if(d.calm){const y=main.scrollTop;LSset('klapp-calm',d.calm);render(false);main.scrollTop=y;return;}
  if(d.calnav){const sel=state.cd||todayS(),n=+d.calnav;let x;if(calMode()==='week')x=addD(sel,7*n);else{const p=pD(sel);p.setDate(1);p.setMonth(p.getMonth()+n);x=iso(p);}calGo(Object.assign({},state,{cd:x}));return;}
  if(d.calmanage){calManage(d.calmanage);return;}
  if(d.calmove){calMove(d.calmove);return;}
  if(d.calcancel){calCancel(d.calcancel);return;}
  if(d.calcancelok){calCancelDo(d.calcancelok);return;}
  if(d.calcheck){calCheck(d.calcheck);return;}
  if(d.chkr&&CALCHK){calCheckRead();CALCHK.r=CHECK_R[d.chkr]?d.chkr:'contact';calCheckSheet();return;}
  if('ccksave' in d){calCheckSave();return;}
  if(d.calbook){if(/^\d{4}-\d\d-\d\d$/.test(d.calbook))calBook(d.calbook);else calBook(todayS(),d.calbook);return;}
  if(d.calcourse){if(/^\d{4}-\d\d-\d\d$/.test(d.calcourse))calCourse(d.calcourse);else calCourse(todayS(),d.calcourse);return;}
  if('cbcsave' in d&&CALC){calCourseSave();return;}
  if(d.cbkk&&CALB){calBookRead();CALB.k=d.cbkk;calBookSheet();return;}
  if('cbksave' in d&&CALB){calBookRead();const c=cById(CALB.cid);if(!c){toast('Выберите клиента');return;}if(!CALB.d){toast('Укажите дату');return;}const moved=!!CALB.ref,S=moved?calSource(CALB.ref):null;
    if(moved&&(!S||S.c!==c)){toast('Не нашли прежнюю запись');return;}
    if(S)Object.assign(S.src,{k:CALB.k,dt:CALB.d,d:0,t:CALB.t,note:CALB.note,auto:0});else if(c.book&&c.book.dt&&!c.book.done&&!c.book.cancel){c.events=(c.events||[]).concat({id:uid(),group:'',k:CALB.k,dt:CALB.d,t:CALB.t,note:CALB.note});}else c.book={k:CALB.k,dt:CALB.d,t:CALB.t,note:CALB.note};
    if(S){delete S.src.done;delete S.src.doneAt;delete S.src.cancel;delete S.src.cancelAt;}cabSave();closeSheet();toast((moved?(CALB.course?'Событие изменено: ':'Запись перенесена: '):'Записано: ')+c.name+', '+fD(CALB.d)+(CALB.t?' в '+CALB.t:''));calGo(Object.assign({},state,{cd:CALB.d}));CALB=null;return;}
  if(d.calics){calIcsAsk(d.calics);return;}
  if('calupd' in d){closeSheet();openExt('https://gru-pro.ru/');return;}
  if('calicsfile' in d&&CALE){const E=CALE;closeSheet();shareFile('KLAPP-'+E.d+'.ics','text/calendar',btoa(unescape(encodeURIComponent(calIcs(E)))),E.title);return;}
  if(d.calicsgo&&CALE){const E=CALE;closeSheet();if(d.calicsgo==='g'){openExt(calGoogle(E));return;}calPhone(E);return;}
},true);
document.addEventListener('input',e=>{if(CALC&&e.target&&e.target.closest&&e.target.closest('#fmtm')&&/^cbc-/.test(e.target.id||''))calCoursePreview();});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-calhome]');if(!b)return;e.preventDefault();go({tab:'cab',view:'cab',cv:'cal'});});
window.__klappCal={events:(a,b)=>calEvents(a,b),ics:ref=>{const E=calEv(ref);return E?calIcs(E):''},google:ref=>{const E=calEv(ref);return E?calGoogle(E):''},phone:ref=>{const E=calEv(ref);return E?calPhone(E):Promise.resolve();}};
