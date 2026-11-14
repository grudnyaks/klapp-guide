/* ---------- 4.23: наличие на складе центрального офиса ----------
   Источник — лист «Наличие» Google-таблицы (Сергей ведёт раз в неделю по свежему прайсу): D.stock = {d:'ГГГГ-ММ-ДД', s:{арт:'o'|'s'}}
   o — нет в наличии, s — скоро в продаже; артикула нет в списке — в наличии. Цены в приложении не показываем.
   «В заказ» у отсутствующих — окно с заменами, которые есть на складе; если нет ни препарата, ни замены — так и пишем. Префикс stk. */
const STK=(D&&D.stock&&D.stock.s)?D.stock:null;
const stkDate=()=>STK&&STK.d?STK.d.slice(8,10)+'.'+STK.d.slice(5,7):'';
/* статус одного артикула: '' — в наличии */
const stkArt=a=>STK?(STK.s[String(a||'').trim()]||''):'';
/* статус препарата или набора: в наличии, если есть хоть один его артикул (2560 / 2561) */
function stkOf(p){if(!STK||!p||p._f==='my'||p._f==='gift')return '';
  let arts=[];try{arts=variants(p).map(v=>v.art);}catch(e){arts=[p.art];}
  const st=arts.map(stkArt);return st.some(x=>!x)?'':(st.includes('s')?'s':'o');}
const STK_N={o:'Нет в наличии',s:'Скоро в продаже'};
/* метка в строках списков и в схемах */
const stkTag=p=>{const s=stkOf(p);return s?` <i class="stk stk-${s}">${s==='s'?'скоро':'нет в наличии'}</i>`:'';};
/* плашка в карточке */
const stkPlate=p=>{const s=stkOf(p);if(!s)return '';const alt=stkAlts(p);
  return `<div class="stkp stk-${s}"><span class="stkt"><b>${STK_N[s]}</b><span>на складе KLAPP по данным на ${stkDate()}${alt.length?' · есть замена':' · замены в наличии тоже нет'}</span></span>${alt.length?`<button class="btn sm" data-stkalt="${esc(p._id)}">Замены</button>`:`<button class="btn sm" data-stkwait="${esc(p._id)}">Жду</button>`}</div>${typeof mbPlate==='function'?mbPlate(p):''}`;};
/* замены, которые есть на складе */
function stkAlts(p){let L=[];try{L=alternatives(p);}catch(e){}return L.filter(x=>!stkOf(x.q));}
function stkSheet(id){const p=itemById[id];if(!p)return;const s=stkOf(p),L=stkAlts(p);
  const nm=q=>q._f==='kit'?`${kitLbl(q)}`:nice(q.name);
  sheet(`<b>${STK_N[s]||'Нет в наличии'}</b><p class="snote" style="margin:-4px 0 8px">${nm(p)} · на складе KLAPP по данным на ${stkDate()}. ${s==='s'?'Скоро поступит в продажу. ':''}В заказ его пока не добавить.</p>
   ${L.length?`<p class="sublbl" style="padding:4px 0">Замена в наличии</p>${L.map(x=>`<div class="stkr"><button class="prow" data-item="${esc(x.q._id)}">${thumb(x.q._id)}<span class="art">${esc(x.q.art)}</span><span class="tx"><span class="nm">${nm(x.q)}</span><span class="sb">${esc(x.q._l.name)}${x.same?' · домашняя версия':x.part?' · частичная замена':''}</span></span></button>${ordCtl(x.q)}</div>`).join('')}`
     :`<div class="stkp stk-o"><b>Нет ни препарата, ни замены</b><span>Уточните сроки поставки у менеджера KLAPP.</span></div>`}
   <p class="snote" style="margin:8px 0 0">Перед заменой сверьте показания и противопоказания.</p>${stkWaitBtn([id])}<button class="btn ghost" data-sheetx>Закрыть</button>`);}
/* 4.26: пакетное добавление (схемы, протоколы): в наличии — сразу в заказ, отсутствующие — окно с заменами;
   без выбранной замены они в заказ не попадают */
function ordBulk(list){let n=0;const miss=[];
  list.forEach(({id,art,qty})=>{const p=itemById[id];if(!p)return;if(stkArt(art)){if(!miss.some(m=>m.id===id))miss.push({id,art});return;}if(!oFind(id,art)){ordAdd(id,art,qty||1);n++;}});
  render(false);
  if(miss.length)stkBulkSheet(miss,n);else toast(n?`В заказ: ${n} ${plural(n,'позиция','позиции','позиций')}`:'Эти средства уже в заказе');
  return {n,miss:miss.length};}
function stkBulkSheet(miss,n){const nm=q=>q._f==='kit'?kitLbl(q):nice(q.name);
  sheet(`<b>${miss.length===1?'Одной позиции':'Части позиций'} временно нет на складе</b>
   <p class="snote" style="margin:-4px 0 8px">По данным на ${stkDate()}${n?`. В заказ добавлено: ${n} ${plural(n,'позиция','позиции','позиций')}`:''}. <b>Если не выберете замену — ${miss.length===1?'этот препарат не добавится':'эти препараты не добавятся'} в заказ.</b></p>
   ${miss.map(({id,art})=>{const p=itemById[id],L=stkAlts(p);return `<div class="stkbk"><div class="stkbh"><span class="art">${esc(art)}</span><b>${nm(p)}</b><i class="stk stk-${stkArt(art)}">${stkArt(art)==='s'?'скоро':'нет в наличии'}</i></div>
     ${L.length?L.map(x=>`<div class="stkr"><button class="prow" data-item="${esc(x.q._id)}">${thumb(x.q._id)}<span class="art">${esc(x.q.art)}</span><span class="tx"><span class="nm">${nm(x.q)}</span><span class="sb">${esc(x.q._l.name)}${x.same?' · домашняя версия':x.part?' · частичная замена':''}</span></span></button>${ordCtl(x.q)}</div>`).join(''):'<p class="snote" style="margin:4px 0 0">Замены в наличии нет — уточните сроки поставки у менеджера.</p>'}</div>`;}).join('')}
   <p class="snote" style="margin:8px 0 0">Перед заменой сверьте показания и противопоказания.</p><button class="btn red" data-oopen>Открыть заказ</button>${stkWaitBtn(miss.map(m=>m.id))}<button class="btn ghost" data-sheetx>Готово</button>`);}
/* позиции, которых уже нет на складе, убираем из сохранённого заказа и показываем это в «Моём заказе» */
let STK_RM=[];
function stkPurge(){if(!STK)return;const rm=ORD.items.filter(x=>stkArt(x.art));if(!rm.length)return;ORD.items=ORD.items.filter(x=>!stkArt(x.art));ordSave();rm.forEach(x=>{if(!STK_RM.some(y=>y.art===x.art))STK_RM.push(x);});}
stkPurge();
/* 4.28: «Жду поступления» — сообщение менеджеру: так он видит спрос до поставки */
function stkWaitText(ids){const L=ids.map(id=>itemById[id]).filter(Boolean);return `Жду поступления${L.length>1?' позиций':''} на склад KLAPP:\n`+L.map(p=>`• арт. ${p.art} — ${p._f==='kit'?'Набор «'+p.sub+'»':p.name} (${p._l.name})`).join('\n')+`\nПодскажите, пожалуйста, когда ${L.length>1?'они появятся':'он появится'}.${mgrSign()?'\n'+mgrSign():''}`;}
function stkWait(ids){const t=stkWaitText(ids);statEv('жду',ids.map(id=>(itemById[id]||{}).art).join(', '));
  if(mgrOk()){try{navigator.clipboard&&navigator.clipboard.writeText(t).catch(()=>{});}catch(e){}openExt(mgrUrl(t));}else doShare(t);}
const stkWaitBtn=ids=>`<button class="btn ghost" data-stkwait="${esc(ids.join(','))}">Жду поступления — написать ${mgrOk()?esc(MGR.n||'менеджеру'):'менеджеру'}</button>`;
window.__klappStock={waitText:ids=>stkWaitText(ids),bulk:l=>ordBulk(l),purged:()=>STK_RM.map(x=>x.art),of:id=>stkOf(itemById[id]),date:()=>STK&&STK.d,alts:id=>stkAlts(itemById[id]).map(x=>x.q._id)};
