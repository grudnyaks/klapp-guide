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
  return `<div class="stkp stk-${s}"><span class="stkt"><b>${STK_N[s]}</b><span>на складе KLAPP по данным на ${stkDate()}${alt.length?' · есть замена':' · замены в наличии тоже нет'}</span></span>${alt.length?`<button class="btn sm" data-stkalt="${esc(p._id)}">Замены</button>`:''}</div>`;};
/* замены, которые есть на складе */
function stkAlts(p){let L=[];try{L=alternatives(p);}catch(e){}return L.filter(x=>!stkOf(x.q));}
function stkSheet(id){const p=itemById[id];if(!p)return;const s=stkOf(p),L=stkAlts(p);
  const nm=q=>q._f==='kit'?`${esc(q._l.name)} «${esc(q.sub)}»`:nice(q.name);
  sheet(`<b>${STK_N[s]||'Нет в наличии'}</b><p class="snote" style="margin:-4px 0 8px">${nm(p)} · на складе KLAPP по данным на ${stkDate()}. ${s==='s'?'Скоро поступит в продажу. ':''}В заказ его пока не добавить.</p>
   ${L.length?`<p class="sublbl" style="padding:4px 0">Замена в наличии</p>${L.map(x=>`<div class="stkr"><button class="prow" data-item="${esc(x.q._id)}">${thumb(x.q._id)}<span class="art">${esc(x.q.art)}</span><span class="tx"><span class="nm">${nm(x.q)}</span><span class="sb">${esc(x.q._l.name)}${x.same?' · домашняя версия':x.part?' · частичная замена':''}</span></span></button>${ordCtl(x.q)}</div>`).join('')}`
     :`<div class="stkp stk-o"><b>Нет ни препарата, ни замены</b><span>Уточните сроки поставки у менеджера KLAPP.</span></div>`}
   <p class="snote" style="margin:8px 0 0">Перед заменой сверьте показания и противопоказания.</p><button class="btn ghost" data-sheetx>Закрыть</button>`);}
window.__klappStock={of:id=>stkOf(itemById[id]),date:()=>STK&&STK.d,alts:id=>stkAlts(itemById[id]).map(x=>x.q._id)};
