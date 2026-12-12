/* --- 4.3: курс процедур, «Пора пригласить», сводка карты клиента, быстрый повторный визит --- */
/* курс набора из базы: «5–7 процедур», «1 раз в 7–10 дней» */
function kitCourse(k){if(!k)return null;const m=t=>String(t||'').match(/(\d+)\s*(?:[–-]\s*(\d+))?/);
  const a=m(k.course),f=String(k.freq||'').replace(/^\s*1\s+раз\s+в\s*/i,''),b=m(f);if(!a||!b)return null;
  const w=/недел/i.test(f)?7:1;return {min:+a[1],max:+(a[2]||a[1]),dmin:+b[1]*w,dmax:+(b[2]||b[1])*w};}
/* текущий курс клиента: подряд идущие визиты с одним и тем же набором */
function clientCourse(c){
  const vs=(c.visits||[]).filter(v=>v.kit&&itemById[v.kit]).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);if(!vs.length)return null;
  const last=vs[vs.length-1],k=itemById[last.kit],kc=kitCourse(k);if(!kc)return null;
  let n=0;for(let i=vs.length-1;i>=0;i--){const v=vs[i];if(v.kit!==last.kit)break;if(i<vs.length-1&&dDiff(v.date,vs[i+1].date)>kc.dmax*3)break;n++;}
  const from=addD(last.date,kc.dmin),to=addD(last.date,kc.dmax),t=todayS();
  const done=n>=kc.max,lapsed=!done&&dDiff(to,t)>21;
  return {k,kc,n,last,from,to,next:n+1,state:done?'done':lapsed?'lapsed':t<from?'wait':t<=to?'now':'late'};}
const kitTitle=k=>kitLblT(k);
/* «7–10 ноября» / «30 октября – 2 ноября» */
function fRange(a,b){const x=pD(a),y=pD(b);if(x.getMonth()===y.getMonth()&&x.getFullYear()===y.getFullYear())return x.getDate()+'–'+fD(b);return fD(a)+' – '+fD(b);}
function cabInvite(){const out=[];CAB.clients.forEach(c=>{const co=clientCourse(c);if(co&&(co.state==='now'||co.state==='late')&&!(c.invSnz&&c.invSnz>todayS()))out.push({c,co});});return out.sort((a,b)=>a.co.to<b.co.to?-1:1);}
function inviteRow(x){const {c,co}=x,late=co.state==='late';
  return `<button class="row cs-inv" data-cl="${c.id}"><span class="tx"><span class="nm">${esc(c.name)}</span><span class="sb">${co.next}-я процедура · ${esc(kitTitle(co.k))} · ${late?'<b class="cs-late">окно прошло '+fD(co.to)+'</b>':'до '+fD(co.to)}</span></span>${I.go}</button>`;}
/* уведомления: в первый день окна, в 10:00 */
function inviteNotifs(){const out=[];CAB.clients.forEach(c=>{const co=clientCourse(c);if(!co||co.state!=='wait')return;const at=pD(co.from);at.setHours(10,0,0,0);if(at<=new Date())return;
  const id=(Math.abs([...('inv'+c.id+co.last.id)].reduce((h,ch)=>(h*31+ch.charCodeAt(0))|0,11))%2000000000)+1;
  out.push({id,title:'Пора пригласить: '+c.name,body:co.next+'-я процедура курса '+kitTitle(co.k)+' — лучше до '+fD(co.to)+'.',schedule:{at,allowWhileIdle:true},extra:{client:c.id}});});return out.slice(0,40);}
function inviteText(c,co){const nm=String(c.name||'').trim().split(/\s+/)[0]||'';const sg=proSign();
  return `${nm?nm+', здравствуйте!':'Здравствуйте!'} ${co.state==='late'?`Пора на ${co.next}-ю процедуру курса ${kitTitle(co.k)}`:`Подходит время ${co.next}-й процедуры курса ${kitTitle(co.k)}`}: ${co.state==='late'?'лучше не откладывать':co.state==='now'?'лучше всего до '+fD(co.to):'лучше всего '+fRange(co.from,co.to)}, чтобы сохранить результат. Когда вам удобно прийти?${sg?'\n\n'+sg:''}`;}
async function shareInvite(text){const cap=await window.__cap;
  if(cap&&cap.SH){try{await cap.SH.share({title:'Приглашение на процедуру',text});return;}catch(e){}}
  if(navigator.share){try{await navigator.share({text});return;}catch(e){}}
  try{await navigator.clipboard.writeText(text);toast('Текст приглашения скопирован');}catch(e){toast('Не удалось поделиться');}}
/* что делали на визите — одной строкой */
function visitWhat(v){const pr=v.proto?PROTOS.find(x=>x.id===v.proto):null,kt=v.kit&&itemById[v.kit];
  return [kt?'Набор «'+kt.sub+'»':'',pr?'Протокол «'+pr.name+'»':'',(v.other||[]).join(', ')].filter(Boolean).join(' · ')||((v.sym||[]).map(x=>symById[x]?symById[x].n:'').filter(Boolean).join(', '))||v.note||'без отметок';}
const lastFilled=(c,key)=>{const vs=(c.visits||[]).slice().sort((a,b)=>a.date<b.date?1:-1);for(const v of vs){const t=v.anam&&v.anam[key];if(t&&String(t).trim())return String(t).trim();}return '';};
/* сводка вверху карты клиента */
function cardSummary(c){
  const vs=(c.visits||[]).slice().sort((a,b)=>a.date<b.date?1:-1),lv=vs[0],co=clientCourse(c);
  const act=(c.plans||[]).filter(p=>p.status==='active').map(pl=>({pl,k:planCalc(pl)})).filter(x=>x.k).sort((a,b)=>a.k.end<b.k.end?-1:1);
  const ago=lv?dDiff(lv.date,todayS()):0,rows=[];
  rows.push(['Последний визит',lv?`${fD(lv.date)} · ${ago===0?'сегодня':ago+' '+plural(ago,'день','дня','дней')+' назад'}<br><span class="cs-sub">${esc(visitWhat(lv))}</span>`:'визитов ещё не было']);
  if(co&&co.state!=='lapsed'){const st=co.state==='done'?'курс завершён':co.state==='wait'?`следующая — ${fRange(co.from,co.to)}`:co.state==='now'?`<b class="cs-late">пора пригласить, до ${fD(co.to)}</b>`:`<b class="cs-late">окно прошло ${fD(co.to)} — пригласите</b>`;
    rows.push(['Курс',`${esc(kitTitle(co.k))}: ${co.n} из ${co.kc.min}–${co.kc.max}<br><span class="cs-sub">${st}</span>`]);}
  else if(co) rows.push(['Курс',`${esc(kitTitle(co.k))}: ${co.n} из ${co.kc.min}–${co.kc.max}<br><span class="cs-sub">курс прерван — последняя процедура ${fD(co.last.date)}</span>`]);
  if(act.length){const x=act[0];rows.push(['Домой',`«${esc(x.k.p.name)}» — хватит до ${fD(x.k.end)}${x.k.due?' · <b class="cs-late">пора напомнить</b>':''}${act.length>1?`<br><span class="cs-sub">и ещё ${act.length-1} ${plural(act.length-1,'назначение','назначения','назначений')}</span>`:''}`]);}
  const al=lastFilled(c,'allerg'),md=lastFilled(c,'med'),imp=[al?'Аллергия: '+al:'',md?'Противопоказания и лекарства: '+md:''].filter(Boolean);
  const inv=co&&(co.state==='now'||co.state==='late');
  const btns=[inv?crmInviteBtns(c,co):'',
''].filter(Boolean);
  return `<div class="cs-sum">${rows.map(([k,v])=>`<div class="cs-row"><span class="cs-k">${k}</span><span class="cs-v">${v}</span></div>`).join('')}
    ${imp.length?`<div class="cs-imp">${imp.map(esc).join('<br>')}</div>`:''}
    ${btns.length?`<div class="cs-btns">${btns.join('')}</div>`:''}</div>`;}
/* быстрый повторный визит: всё как в прошлый раз, меняется только отличающееся */
VIEWS.cquick=function(s){
  const c=cById(s.cid);if(!c)return VIEWS.cab({});
  const lv=(c.visits||[]).slice().sort((a,b)=>a.date<b.date?1:-1)[0];if(!lv){VDRAFT=null;return VIEWS.cvisit({cid:c.id});}
  if(!VDRAFT||VDRAFT.cid!==c.id||VDRAFT.vid!==''||!VDRAFT.quick){const base={cid:c.id,vid:'',date:todayS(),sym:[...(lv.sym||[])],proc:[...(lv.proc||[])],note:'',proto:lv.proto||'',kit:lv.kit||'',other:[...(lv.other||[])],otherNote:lv.otherNote||'',anam:Object.assign({},lv.anam||{}),stl:Object.assign({},lv.stl||{}),diag:{},q:JSON.parse(JSON.stringify(lv.q||{})),nx:{},hc:lv.hc||'',hn:lv.hn||'',rec:lv.rec||'',memo:JSON.parse(JSON.stringify(lv.memo||[])),pq:'',step:1,quick:1};VDRAFT=vDraftRead(c.id,'',1,base)||base;}
  if(VDRAFT._restored){delete VDRAFT._restored;setTimeout(()=>toast('Черновик быстрого визита восстановлен'),0);}
  const d=VDRAFT;setTop(c.name+' · повторный визит',true);
  const kt=d.kit&&itemById[d.kit],kc=kt&&kitCourse(kt),co=clientCourse(c);
  const nth=kt&&co&&co.k===kt&&co.state!=='done'&&co.state!=='lapsed'?co.next:kt?1:0;
  const prods=(d.proc||[]).map(id=>itemById[id]).filter(Boolean);
  const syms=(d.sym||[]).map(x=>symById[x]?symById[x].n:'').filter(Boolean);
  return `<section class="intro" style="padding-bottom:4px"><h1>Повторный визит</h1><p>Всё заполнено как в прошлый раз (${fD(lv.date)}). Измените только то, что поменялось, и сохраните. Черновик восстановится после перезапуска.</p></section>
  <label class="field cq-date"><span>Дата визита</span><input type="date" id="v-date" value="${esc(d.date)}"></label>
  <div class="cq-blk"><div class="cq-h"><b>Процедура</b><button class="lnk" data-vqedit="2">Изменить</button></div>
    <p>${esc(visitWhat(Object.assign({},d,{sym:[],note:''})))}</p>
    ${kt&&kc?`<p class="cs-sub">Это ${nth}-я процедура курса · всего ${kc.min}–${kc.max}, 1 раз в ${kc.dmin}–${kc.dmax} дней</p>`:''}
    ${prods.length?`<p class="cs-sub">Препараты: ${prods.map(p=>esc(p.name)).join(', ')}</p>`:''}</div>
  <div class="cq-blk"><div class="cq-h"><b>Состояние кожи</b><button class="lnk" data-vqedit="1">Изменить</button></div>
    ${syms.length?`<div class="cq-chips">${syms.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:'<p class="cs-sub">не отмечено</p>'}</div>
  <label class="field"><span>Заметка к визиту</span><textarea id="v-note" placeholder="Реакция кожи, что изменилось, что учесть в следующий раз">${esc(d.note)}</textarea></label>
  <div class="cbtns" style="padding-top:12px"><button class="btn red" data-vsave="${c.id}">Сохранить визит</button></div>
  <div class="cbtns" style="padding-top:8px"><button class="btn ghost sm" data-vsave="${c.id}" data-vsend="1">Сохранить и отправить итоги клиенту</button><button class="btn ghost sm" data-vqedit="1">Заполнить подробно</button><button class="btn ghost sm" data-vdraftdel>Удалить черновик</button></div>`;};
function quickClick(d){
  if(d.vrepeat){VDRAFT=null;try{closeSheet();}catch(e){const m=document.getElementById('fmtm');if(m)m.remove();}go({tab:'cab',view:'cquick',cid:d.vrepeat});return true;}
  if(d.vask){const c=cById(d.vask),lv=c&&(c.visits||[]).slice().sort((a,b)=>a.date<b.date?1:-1)[0];if(!lv){VDRAFT=null;go({tab:'cab',view:'cvisit',cid:d.vask});return true;}
    sheet(`<b>Визит · ${esc(c.name)}</b><p class="snote" style="margin:-4px 0 10px">Так же, как в прошлый раз — ${esc(fD(lv.date))}?<br><span class="cs-sub">${esc(visitWhat(lv))}</span></p>
     <button class="btn red" data-vrepeat="${esc(c.id)}">Да, как в прошлый раз</button><button class="btn ghost" data-vnew="${esc(c.id)}">Нет — новый визит с диагностикой</button><button class="cx2" data-sheetx>Отмена</button>`);return true;}
  if(d.vqedit&&VDRAFT){VDRAFT.step=+d.vqedit||1;VDRAFT.quick=0;go({tab:'cab',view:'cvisit',cid:VDRAFT.cid},true);return true;}
  if(d.cinvite){const c=cById(d.cinvite),co=c&&clientCourse(c);if(co)shareInvite(inviteText(c,co));return true;}
  return false;}
