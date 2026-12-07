/* ---------- 4.64: главный экран кабинета по чек-листу Сергея (21.11).
   Порядок: клиенты и поиск → быстрая запись → «Сегодня» (свёрнуто) → «Мой заказ» → пригласить → напомнить (по клиенту) →
   «Мой месяц» и цель недели → «Ещё» → копия. Префикс chm. ---------- */

/* Клиенты наверху: до 6 — все; больше — 5 последних по активности и «Все клиенты» */
const chmAct=c=>{const v=(c.visits||[]).map(x=>x.date).filter(Boolean).sort().pop()||'';return [v,c.created||''].sort().pop();};
function cabTopList(list,dueBy,s){
  if(s.cq||list.length<=6||s.call)return clientRows(list,dueBy)+(s.call&&list.length>6?`<button class="chm-more" data-chmall="0">Свернуть список</button>`:'');
  const top=list.slice().sort((a,b)=>chmAct(a)<chmAct(b)?1:-1).slice(0,5);
  return clientRows(top,dueBy)+`<button class="chm-more" data-chmall="1">Все клиенты · ${list.length} — по алфавиту</button>`;}

/* «Пора напомнить»: одна карточка на клиента, на виду «Написать» и «Повторная покупка», остальное — в «⋯» */
function cabDueHTML(due,s){
  const by=new Map();due.forEach(x=>{if(!by.has(x.c.id))by.set(x.c.id,{c:x.c,L:[]});by.get(x.c.id).L.push(x);});
  const G=[...by.values()],lim=s.dall?G.length:3;
  const left=k=>k.left>0?'≈ '+k.left+' '+plural(k.left,'день','дня','дней'):k.left===0?'сегодня':'закончилось';
  const card=({c,L})=>{const ids=L.map(x=>x.pl.id).join(','),e=L.map(x=>crmLast(c,'remind',x.pl.id,30)).filter(Boolean).pop();
    const n=L.length,ttl=n>1?`заканчиваются ${n} ${plural(n,'средство','средства','средств')}`:'заканчивается средство';
    return `<div class="chm-due"><div class="chm-dh"><button class="tx" data-cl="${esc(c.id)}"><b>${esc(c.name)}</b><span>${ttl}${e?' · написали '+fD(e.d)+(e.r==='no'?', нет ответа':''):''}</span></button>
      <button class="btn ${e?'ghost':'red'} sm" data-crmmsg="${esc(c.id)}|remind|${esc(ids)}">${e?'Ещё раз':'Написать'}</button></div>
      ${L.map(({pl,k})=>`<div class="chm-pr"><button class="nm" data-item="${esc(k.p._id)}">${nice(k.p.name)}</button><div class="chm-r"><span class="sb"><i class="chm-bar"><u class="${k.due?'due':''}" style="width:${Math.round(k.used*100)}%"></u></i><b class="${k.due?'due':''}">${left(k)}</b></span>
        <button class="btn ghost sm" data-rebuy="${esc(c.id)}|${esc(pl.id)}" aria-label="Повторная покупка">${I.check} Повторная покупка</button><button class="chm-dots" data-chmmenu="${esc(c.id)}|${esc(pl.id)}" aria-label="Ещё действия">⋯</button></div></div>`).join('')}</div>`;};
  return `<div class="grp">Пора напомнить · ${G.length} ${plural(G.length,'клиент','клиента','клиентов')}</div>`+G.slice(0,lim).map(card).join('')
    +(G.length>3?`<button class="chm-more" data-chmdall="${s.dall?0:1}">${s.dall?'Свернуть':'Ещё '+(G.length-3)+' '+plural(G.length-3,'клиент','клиента','клиентов')}</button>`:'');}

/* «⋯» у средства: изменить, в заказ, нет ответа, карта */
function chmMenu(cid,pid){const c=cById(cid),pl=c&&(c.plans||[]).find(p=>p.id===pid),k=pl&&planCalc(pl);if(!k)return;const e=crmLast(c,'remind',pl.id,30);
  sheet(`<b>${esc(k.p.name)}</b><p class="snote" style="margin:-4px 0 10px">${esc(c.name)} · с ${fD(pl.start)} · хватит на ${k.days} ${plural(k.days,'день','дня','дней')}</p>
   ${k.p._f==='my'?'':`<button class="btn ghost" data-chmx data-oq="${esc(k.p._id)}|${esc(k.p.art.split(' ')[0])}|1">＋ В «Мой заказ»</button>`}
   ${e&&!e.r?`<button class="btn ghost" data-chmx data-crmres="${esc(c.id)}|remind|${esc(pl.id)}|no">Нет ответа — напомнить через неделю</button>`:''}
   <button class="btn ghost" data-chmx data-pedit="${esc(c.id)}|${esc(pl.id)}">Изменить назначение</button>
   <button class="btn ghost" data-chmx data-cl="${esc(c.id)}">Карта клиента</button><button class="cx2" data-sheetx>Закрыть</button>`);}

/* одно сообщение про несколько средств; в журнал — по строке на каждое */
{const _t=crmTexts;crmTexts=function(c,kind,ref){if(kind!=='remind'||String(ref||'').indexOf(',')<0)return _t.apply(this,arguments);
  const ids=String(ref).split(','),K=ids.map(id=>{const pl=(c.plans||[]).find(p=>p.id===id);return pl&&planCalc(pl);}).filter(Boolean);
  if(K.length<2)return _t.call(this,c,kind,ids[0]);
  const nm=crmFirst(c),hi=nm?nm+', здравствуйте!':'Здравствуйте!',sg=proSign()?'\n\n'+proSign():'',L=K.map(k=>'«'+k.p.name+'»').join(', ').replace(/, ([^,]*)$/,' и $1');
  return {soft:`${hi} Как ваша кожа, всё ли нравится в уходе? По моим расчётам скоро закончатся ${L}. Если захотите продолжить без перерыва — напишите, я подготовлю для вас новые упаковки.${sg}`,
    use:`${hi} У вас подходят к концу ${L}. Чтобы результат не откатился, лучше не делать паузу в уходе. Подготовить для вас следующие упаковки?${sg}`,
    visit:`${hi} Напоминаю: скоро закончатся ${L}. Заодно приглашаю на короткий осмотр — посмотрим, как изменилась кожа, и при необходимости скорректируем уход. Когда вам удобно?${sg}`};};}

/* «Сегодня» свёрнуто: в заголовке — сколько дел; раскрытие запоминается */
let CHM_TDY=LS0('klapp-tdy-open',false);
function LS0(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}}
{const _h=tdyHTML;tdyHTML=function(){const h=_h.apply(this,arguments);if(!h)return h;
  const t=todayS();let E=[];try{E=(calEvents(t,t)[t]||[]);}catch(e){}
  const v=E.filter(e=>e.k==='v'||e.k==='c').length,bd=E.filter(e=>e.k==='bd').length,lp=(()=>{try{return tdyLapsed().length;}catch(e){return 0;}})();
  const sum=[v?v+' '+plural(v,'визит','визита','визитов'):'',bd?'день рождения':'',lp?lp+' '+plural(lp,'давно не приходил','давно не приходили','давно не приходили'):''].filter(Boolean).join(' · ')||'дел нет';
  return h.replace('<div class="tdy"><div class="tdyh"><b>Сегодня</b><span>'+esc(fD(t))+'</span></div>',
    `<details class="tdy chm-tdy" data-chmtdy${CHM_TDY?' open':''}><summary class="tdyh"><b>Сегодня</b><span>${esc(fD(t))} · ${esc(sum)}</span></summary>`).replace(/<\/div>$/,'</details>');};}
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.dataset&&'chmtdy' in d.dataset){CHM_TDY=d.open;try{localStorage.setItem('klapp-tdy-open',JSON.stringify(CHM_TDY));}catch(_){}}},true);

/* «Мой месяц»: первые 5 дней месяца — итог прошлого месяца, без нулей и «−6» */
{const _m=crmMonthHTML;crmMonthHTML=function(){const now=new Date();if(!CAB.clients.length||now.getDate()>5)return _m.apply(this,arguments);
  const ym=iso(now).slice(0,7),pv=new Date(now.getFullYear(),now.getMonth()-1,1),pp=new Date(now.getFullYear(),now.getMonth()-2,1),ymp=iso(pv).slice(0,7),M=crmMonth(ym),P=crmMonth(ymp),Q=crmMonth(iso(pp).slice(0,7));
  const h=_m.apply(this,arguments),pm=pv.toLocaleDateString('ru-RU',{month:'long'}),cm=now.toLocaleDateString('ru-RU',{month:'long'});
  const dl=(a,b)=>b?(a>b?` <i class="up">+${a-b}</i>`:a<b?` <i class="dn">−${b-a}</i>`:''):'';
  const grid=`<div class="crmg">${[[P.v,Q.v,plural(P.v,'визит','визита','визитов')],[P.nw,Q.nw,plural(P.nw,'новый клиент','новых клиента','новых клиентов')],[P.ct,Q.ct,plural(P.ct,'сообщение','сообщения','сообщений')+' клиентам'],[P.back,Q.back,'вернулись по напоминанию']].map(([a,b,l])=>`<div><b>${a}${dl(a,b)}</b><span>${l}</span></div>`).join('')}</div>`;
  const tail=h.slice(h.indexOf('<div class="crmw'));
  return `<div class="crmm"><div class="crmh"><b>Итог ${esc(chmGen(pm))}</b><span>${esc(cm)} только начался · ${M.v} ${plural(M.v,'визит','визита','визитов')} пока</span></div>${grid}${tail}`;};}
const chmGen=m=>({'январь':'января','февраль':'февраля','март':'марта','апрель':'апреля','май':'мая','июнь':'июня','июль':'июля','август':'августа','сентябрь':'сентября','октябрь':'октября','ноябрь':'ноября','декабрь':'декабря'})[m]||m;

document.addEventListener('click',e=>{const x=e.target.closest&&e.target.closest('#fmtm [data-chmx]');if(x)setTimeout(()=>{const m=document.getElementById('fmtm');if(m)m.remove();},0);},true);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-chmall],[data-chmdall],[data-chmmenu]');if(!b)return;e.preventDefault();
  if(b.dataset.chmmenu){const [c,p]=b.dataset.chmmenu.split('|');chmMenu(c,p);return;}
  if('chmall' in b.dataset){state.call=b.dataset.chmall==='1';history.replaceState(state,'');render(false);return;}
  state.dall=b.dataset.chmdall==='1';history.replaceState(state,'');render(false);});
window.__klappCabHome={due:()=>new Set(cabDue().map(x=>x.c.id)).size,remindText:(c,r)=>(crmTexts(cById(c),'remind',r)||{}).use||'',
  log:(c,r)=>{crmLog(cById(c),{k:'remind',ref:r,ch:'wa'});},logged:(c,r)=>r.split(',').every(id=>!!crmLast(cById(c),'remind',id,30)),
  hasAnam:c=>{const v=(cById(c).visits||[]).slice().sort((a,b)=>a.date<b.date?1:-1)[0];return !!(v&&v.anam&&Object.values(v.anam).some(x=>x&&String(x).trim()));},
  draft:()=>VDRAFT?{kit:VDRAFT.kit||'',kitIsKit:!!(VDRAFT.kit&&itemById[VDRAFT.kit]&&itemById[VDRAFT.kit]._f==='kit'),proc:VDRAFT.proc.length}:null};
