/* ---------- мой заказ ---------- */
const ORD_KEY='klapp-order-v1';
let ORD={items:[],comment:''};
try{const o=JSON.parse(localStorage.getItem(ORD_KEY)||'null'); if(o&&Array.isArray(o.items)) ORD=o;}catch(e){}
ORD.items=ORD.items.filter(x=>itemById[x.id]);
const ordSave=()=>{try{localStorage.setItem(ORD_KEY,JSON.stringify(ORD));}catch(e){}};
function variants(p){
  if(p._f==='kit') return p.arts.map(a=>{const m=a.replace(/^арт\.\s*/,'').split('·');return {art:m[0].trim(),label:(m[1]||'').trim()};});
  return p.art.split(/\s*\/\s*/).map(a=>({art:a.trim(),label:p.vol||''}));
}
const oKey=(id,art)=>id+'|'+art;
const oFind=(id,art)=>ORD.items.find(x=>x.id===id&&x.art===art);
const ordCount=()=>ORD.items.length, ordUnits=()=>ORD.items.reduce((a,x)=>a+x.qty,0);
function ordAdd(id,art,dq){let x=oFind(id,art); if(dq>0&&stkArt(art))return x?x.qty:0;   /* 4.26: отсутствующее на складе в заказ не попадает никаким путём */ if(!x){if(dq<=0)return 0;x={id,art,qty:0};ORD.items.push(x);} x.qty+=dq; if(x.qty<=0){ORD.items=ORD.items.filter(y=>y!==x);ordSave();return 0;} ordSave(); return x.qty;}
function ordCtl(p){
  return `<div class="ordbox">${variants(p).map(v=>{const x=oFind(p._id,v.art);const lab=variants(p).length>1?`<span class="ovl">арт. ${esc(v.art)}${v.label?' · '+esc(v.label):''}</span>`:'';
    return `<div class="ovar">${lab}${x?`<div class="qty"><button data-oq="${esc(p._id)}|${esc(v.art)}|-1" aria-label="Меньше">−</button><b>${x.qty}</b><button data-oq="${esc(p._id)}|${esc(v.art)}|1" aria-label="Больше">+</button></div><span class="oin">в заказе</span>`
      :stkArt(v.art)?`<button class="btn sm ordbtn stkoff" data-stkalt="${esc(p._id)}">⇆ ${stkArt(v.art)==='s'?'Скоро':'Нет'} · замена</button>`:`<button class="btn sm ordbtn" data-oq="${esc(p._id)}|${esc(v.art)}|1">＋ В заказ</button>`}</div>`;}).join('')}</div>`;
}
function orderText(){
  const d=new Date().toLocaleDateString('ru-RU');
  const rows=ORD.items.filter(x=>!stkArt(x.art)).map((x,i)=>{const p=itemById[x.id];return `${i+1}. арт. ${x.art} — ${p._f==='kit'?'Набор «'+p.sub+'»':p.name} (${p._l.name}${p._f!=='kit'&&p.vol?', '+p.vol:''}) — ${x.qty} шт.`;});
  return `Заказ KLAPP · ${d}${mgrSign()?'\nОт: '+mgrSign():''}\n\n${rows.join('\n')}\n\nИтого: ${ordCount()} ${plural(ordCount(),'позиция','позиции','позиций')}, ${ordUnits()} шт.${ORD.comment?'\nКомментарий: '+ORD.comment:''}`;
}
VIEWS.order=function(s){
  setTop('Мой заказ',true);stkPurge();
  const rows=ORD.items.map(x=>{const p=itemById[x.id];return `<div class="orow">${thumb(p._id)}<div class="tx"><span class="art">${esc(x.art)}</span><button class="nm" data-item="${esc(p._id)}">${p._f==='kit'?'Набор «'+esc(p.sub)+'»':nice(p.name)}</button><span class="sb">${esc(p._l.name)}${p._f==='kit'||p._f==='device'?'':' · '+esc(p.vol||'')}${stkArt(x.art)?` · <i class="stk stk-${stkArt(x.art)}">${stkArt(x.art)==='s'?'скоро':'нет в наличии'}</i> <button class="lnk" data-stkalt="${esc(p._id)}">замена</button>`:''}</span></div>
     <div class="qty"><button data-oq="${esc(x.id)}|${esc(x.art)}|-1" aria-label="Меньше">−</button><b>${x.qty}</b><button data-oq="${esc(x.id)}|${esc(x.art)}|1" aria-label="Больше">+</button></div></div>`;}).join('');
  return `<section class="intro" style="padding-bottom:6px"><h1>Мой заказ</h1><p>Соберите список позиций с количеством и отправьте ${(()=>{try{return accRole()==='p'?'региональному менеджеру':'менеджеру';}catch(e){return 'менеджеру';}})()} — он получит артикулы и количество в одном сообщении.</p></section>
   ${STK_RM.length?`<div class="stkp stk-o orm"><span class="stkt"><b>Убрали из заказа: ${STK_RM.length}</b><span>${STK_RM.map(x=>'арт. '+esc(x.art)).join(', ')} — нет в наличии на складе KLAPP по данным на ${stkDate()}</span></span><button class="btn sm" data-stkrmx>Понятно</button></div>`:''}
   ${ORD.items.length?`<div class="osum"><b>${ordCount()}</b> ${plural(ordCount(),'позиция','позиции','позиций')} · <b>${ordUnits()}</b> шт.</div>${rows}
   <label class="field" style="margin-top:8px"><span>Комментарий к заказу</span><textarea id="o-com" placeholder="Сроки, адрес доставки, пожелания">${esc(ORD.comment||'')}</textarea></label>
   <div class="cbtns" style="padding-top:10px">${mgrOk()?`<button class="btn red" data-osend2>Отправить: ${esc(MGR.n||'менеджеру')} · ${mgrCh()}</button><button class="btn ghost" data-osend>Другим способом</button>`:'<button class="btn red" data-osend>Отправить менеджеру</button>'}<button class="btn ghost" data-oclear>Очистить</button></div>`
   :'<p class="empty">Заказ пока пуст. Добавляйте позиции кнопкой «＋ В заказ» в карточках препаратов, аппаратов и наборов или найдите их ниже.</p>'}
   <div class="grp">Добавить позицию</div>
   <div class="gsearch"><input id="oq" type="search" autocomplete="off" placeholder="Название или артикул" value="${esc(s.oq||'')}" aria-label="Найти позицию"></div><div id="ores">${oResults(s.oq||'')}</div>
   ${mgrOk()?'':'<p class="snote" style="padding:12px 20px 0">Укажите своего менеджера в <button class="lnk" data-open="settings">Настройках</button> — и заказ будет уходить ему в одно касание.</p>'}${QZS.name?'':'<p class="snote" style="padding:8px 20px 0">Чтобы менеджер видел, от кого заказ, укажите имя в <button class="lnk" data-open="settings">Настройках</button>.</p>'}`;
};
function oResults(q){const all=findItems(q,null,(promoOn()?GIFTS:[]).concat(DEVICES)); if(!all.length&&norm(q).trim().length<2) return '';
  return all.slice(0,40).map(i=>`<div class="orow">${thumb(i._id)}<div class="tx"><span class="nm">${i._f==='kit'?'Набор «'+esc(i.sub)+'»':nice(i.name)}</span><span class="sb">${esc(i._l.name)} · ${i._f==='pro'?'кабинет':i._f==='kit'?'набор':i._f==='device'?'аппарат':'дом'}</span>${ordCtl(i)}</div></div>`).join('')+moreNote(all.length,40)||'<p class="empty">Ничего не найдено.</p>';}
function orderClick(d,b){
  if(d.stkalt){stkSheet(d.stkalt);return true;}
  if(d.stkwait){stkWait(d.stkwait.split(',').filter(Boolean));return true;}
  if('stkrmx' in d){STK_RM=[];render(false);return true;}   /* 4.23 */
  if(d.oq){const parts=d.oq.split('|');const dq=+parts.pop();const art=parts.pop();const id=parts.join('|');if(dq>0&&stkArt(art)){stkSheet(id);return true;}   /* 4.23: отсутствующее — не в заказ, а замены */const q=ordAdd(id,art,dq);
    buzz(dq>0?14:8); if(dq>0&&q===1) toast('Добавлено в заказ'); render(false); {const ob=b&&b.closest&&b.closest('#fmtm .ordbox');if(ob&&itemById[id])ob.outerHTML=ordCtl(itemById[id]);} return true;}
  if('oopen' in d){const fm=document.getElementById('fmtm');if(fm)fm.remove();go({view:'order',tab:'cab'});return true;}
  if('osend' in d){statEv('заказ',ordCount()+' поз. · '+ordUnits()+' шт.');const c=$('#o-com'); if(c){ORD.comment=c.value.trim();ordSave();} doShare(orderText()); return true;}
  if('oclear' in d){const old=JSON.parse(JSON.stringify(ORD));ORD.items=[];ORD.comment='';ordSave();render(false);undoToast('Заказ очищен',()=>{ORD=old;ordSave();render(false);});return true;}
  return false;
}
function orderInput(e){
  if(e.target.id==='oq'){state.oq=e.target.value;history.replaceState(state,'');$('#ores').innerHTML=oResults(e.target.value);return true;}
  if(e.target.id==='o-com'){ORD.comment=e.target.value;ordSave();return true;}
  return false;
}

window.__klappSearch={find:(q,f)=>findItems(q,f?i=>i._f===f:null).map(i=>i._id),order:q=>oResults(q),home:q=>results(q),cmp:q=>cmpResults(q)};
window.__klappOrder={text:()=>orderText(),clear:()=>{ORD.items=[];ORD.comment='';ordSave();}};
