/* 4.88: полноценная карточка аппарата — заказ и фирменные материалы, без сравнения и альтернатив. */
function deviceRow(d,q){
  return `<button class="prow devrow" data-item="${esc(d._id)}">${thumb(d._id)}<span class="art">${esc(d.art)}</span><span class="tx"><span class="nm">${q?hl(d.name,q):esc(d.name)}</span><span class="sb">${esc(d._l.name)} · ${esc(d.full)}</span></span></button>`;
}
function deviceView(d){
  setTop('Аппарат',true);
  const L=d._l, products=(d.products||[]).map(a=>itemById['pro:'+a]).filter(Boolean);
  const menus=(d.menus||[]).map(id=>(D.menu.items||[]).find(m=>m.id===id)).filter(Boolean);
  return `<section class="dhero cc-line">
   <div class="dph"><img src="${PH[d._id]||''}" alt="${esc(d.full)}" data-zoomph draggable="false"></div>
   <p class="kick">${esc(L.name)} · аппаратная методика</p>
   <h1>${esc(d.name)}</h1><p class="dfull">${esc(d.full)}</p><p class="lead">${esc(d.short)}</p>
   <div class="chips"><span class="k">арт. ${esc(d.art)}</span><span class="k">аппарат</span></div>
   <div class="dbadge">Super E-Poration</div>
  </section>
  <section class="sec devsec"><h2>Технология</h2><p>${esc(d.tech)}</p></section>
  <section class="sec devsec"><h2>Как работать</h2><ol class="dmethod">${d.method.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></section>
  <section class="sec devsec"><h2>Интенсивность по зонам</h2><div class="dzones">${d.zones.map(z=>`<div><span>${esc(z.z)}</span><b>${esc(z.v)}</b></div>`).join('')}</div><p class="snote">Начинайте с минимально комфортного уровня. Учитывайте состояние кожи и ощущения клиента.</p></section>
  <div class="grp cc-grp">Совместимые препараты</div>${products.map(prow).join('')}
  <div class="grp cc-grp">Готовые протоколы</div>${menus.map(m=>`<button class="row dmenu" data-mview="${m.id}"><span class="tx"><span class="nm">${esc(m.n)}</span><span class="sb">${esc(m.sub)}</span><small>${esc(m.course)} · ${esc(m.freq)}</small></span>${I.go}</button>`).join('')}
  <section class="sec devsec dwarn"><h2>Противопоказания</h2><ul class="bul">${d.contra.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section>
  <section class="sec devsec"><h2>После процедуры</h2><ul class="bul">${d.after.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section>
  <section class="sec devsec"><p class="snote">${esc(d.note)}</p></section>
  <div class="pbar">${ordCtl(d)}${canSharePro()?`<button class="pb ic" data-recsh="${esc(d._id)}" aria-label="Поделиться: моя рекомендация" title="Поделиться">${I.share}<span>Поделиться</span></button>`:''}</div>`;
}
