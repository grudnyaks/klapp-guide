/* ---------- 4.25: «Вспышка» при новой награде и шесть скрытых наград ---------- */
const HID=[
  {k:'early',n:'Ранняя пташка',d:'Тест пройден до 8 утра.'},
  {k:'owl',n:'Сова',d:'Тест пройден после 23:00.'},
  {k:'sniper',n:'Снайпер',d:'Три теста подряд — на 100%.'},
  {k:'marathon',n:'Марафонец',d:'30 дней подряд с вопросом дня.'},
  {k:'patient',n:'Терпеливый',d:'Тест пересдан: было меньше 75%, стало 100%.'},
  {k:'collector',n:'Коллекционер',d:'Собраны все линии KLAPP.'}];
const HID_GL={
  early:'<path d="M18 40h28M22 45h20" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M22.5 38a9.5 9.5 0 0 1 19 0z"/><path d="M32 20v5M19.5 25.5l3.3 3.3M44.5 25.5l-3.3 3.3M14.5 35.5h4M45.5 35.5h4" stroke-width="2.2" stroke-linecap="round" fill="none"/>',
  owl:'<path d="M36.5 19.5a13 13 0 1 0 8 23.3A11 11 0 0 1 36.5 19.5z"/><path d="M22 22l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1zM44 30l.7 1.7 1.7.7-1.7.7-.7 1.7-.7-1.7-1.7-.7 1.7-.7z"/>',
  sniper:'<circle cx="32" cy="32" r="12" fill="none" stroke-width="2.4"/><circle cx="32" cy="32" r="5.5" fill="none" stroke-width="2.4"/><circle cx="32" cy="32" r="1.8"/><path d="M32 15v7M32 42v7M15 32h7M42 32h7" stroke-width="2.4" stroke-linecap="round" fill="none"/>',
  marathon:'<path d="M32 17c1.5 6.5 9.5 9.5 9.5 18.5a9.5 9.5 0 0 1-19 0c0-4.6 2.5-7.2 4.4-9.4.4 3 1.8 4.6 3.6 5.3C29.8 26.6 30.5 21.5 32 17z"/><path d="M32 47.5a4.2 4.2 0 0 1-4.2-4.2c0-2.6 2.4-3.7 3.2-6.6 1.6 1.5 5.2 3.6 5.2 6.6a4.2 4.2 0 0 1-4.2 4.2z" fill="#ff4438" stroke="none"/>',
  patient:'<path d="M23 18h18M23 46h18" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M25 18c0 7 7 9.5 7 14s-7 7-7 14M39 18c0 7-7 9.5-7 14s7 7 7 14" stroke-width="2.2" fill="none"/><path d="M27.5 44c1.2-3 3.4-4.2 4.5-5 1.1.8 3.3 2 4.5 5z"/>',
  collector:'<rect x="19" y="19" width="7" height="7" rx="1.6"/><rect x="28.5" y="19" width="7" height="7" rx="1.6"/><rect x="38" y="19" width="7" height="7" rx="1.6"/><rect x="19" y="28.5" width="7" height="7" rx="1.6"/><rect x="28.5" y="28.5" width="7" height="7" rx="1.6" fill="#ff4438" stroke="none"/><rect x="38" y="28.5" width="7" height="7" rx="1.6"/><rect x="19" y="38" width="7" height="7" rx="1.6"/><rect x="28.5" y="38" width="7" height="7" rx="1.6"/><rect x="38" y="38" width="7" height="7" rx="1.6"/>'};
function hidSVG(k,sz,lock){const u=++awUid;
  if(lock)return `<svg viewBox="0 0 64 64" width="${sz}" height="${sz}" aria-hidden="true"><circle cx="32" cy="32" r="27" fill="#ecebe7" stroke="#d6d6d2" stroke-dasharray="2 3"/><text x="32" y="41" text-anchor="middle" font-family="Jost,sans-serif" font-size="24" font-weight="500" fill="#b9b8b3">?</text></svg>`;
  return `<svg viewBox="0 0 64 64" width="${sz}" height="${sz}" aria-hidden="true"><defs><radialGradient id="hd${u}" cx=".35" cy=".28" r=".9"><stop offset="0" stop-color="#45454b"/><stop offset=".6" stop-color="#1d1d1f"/><stop offset="1" stop-color="#0b0b0c"/></radialGradient>
   <linearGradient id="hr${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8a7e"/><stop offset=".5" stop-color="#ff4438"/><stop offset="1" stop-color="#a51d14"/></linearGradient></defs>
   <circle cx="32" cy="32" r="28" fill="url(#hr${u})"/><circle cx="32" cy="32" r="24.5" fill="url(#hd${u})"/><ellipse cx="25" cy="17" rx="15" ry="6" fill="#fff" opacity=".08"/>
   <g fill="#fff" stroke="#fff">${HID_GL[k]||''}</g></svg>`;}
const hidGot=()=>(QZS.hid=QZS.hid||{});
/* проверка после теста (att), ответа на вопрос дня и открытия наград; возвращает только что полученные */
function hidCheck(att){const H=hidGot(),now=new Date(),got=[];const give=k=>{if(!H[k]){H[k]=now.toISOString();got.push(k);}};
  if(att){const h=now.getHours();if(h>=4&&h<8)give('early');if(h>=23||h<4)give('owl');
    const L=QZS.att.slice(-3);if(L.length===3&&L.every(a=>a.pct===100))give('sniper');
    if(att.pct===100&&QZS.att.some(a=>a!==att&&a.id!==att.id&&a.scope===att.scope&&a.pct<75))give('patient');}
  try{if(streakInfo().cur>=30)give('marathon');}catch(e){}
  try{const C=collection();if(C.length&&C.every(c=>c.done))give('collector');}catch(e){}
  if(got.length)qzSave();return got;}
const RANK_O={bronze:1,silver:2,gold:3,diamond:4};
function newAward(scope,pct,prev){const a=awardOf(scope,pct),b=awardOf(scope,prev);if(!a)return null;if(b&&RANK_O[b.rank]>=RANK_O[a.rank])return null;return {kind:a.kind,rank:a.rank,scope};}
/* «Вспышка»: короткая анимация вместо салюта — лучи, награда, блик. Очередь: награда за тест, затем скрытые */
let FLQ=[];
function chime(top){const c=audioCtx();if(!c)return;const t=c.currentTime+.03;[[880,0],[1174.7,.09],[1760,.18]].forEach(([f,d])=>tone(c,t+d,f*(top?1:.75),.55,'sine',.07));}
function flash(list){FLQ=FLQ.concat(list||[]);if(document.querySelector('.flash,.celeb')||!FLQ.length)return;const it=FLQ.shift();
  let art,kick,title,sub,col;
  if(it.hid){const h=HID.find(x=>x.k===it.hid);if(!h)return flash();art=hidSVG(h.k,150);kick='Скрытая награда';title=h.n;sub=h.d;col='255,68,56';}
  else{art=awSVG(it.kind,it.rank,150);kick='Новая награда';title=KINDN[it.kind]+' · '+RANKN[it.rank];sub=it.scope?(it.scope.startsWith('line:')&&byId[it.scope.slice(5)]?'Тест по линии '+byId[it.scope.slice(5)].name:scopeTitle(it.scope)):'';
    col={bronze:'214,140,86',silver:'190,198,210',gold:'240,190,70',diamond:'120,210,250'}[it.rank]||'255,68,56';}
  const el=document.createElement('div');el.className='flash';el.setAttribute('role','dialog');el.setAttribute('aria-label',kick+': '+title);el.style.setProperty('--fc',col);
  el.innerHTML=`<div class="flr" aria-hidden="true"></div><div class="flb"><p class="flk">${esc(kick)}</p><div class="fla">${art}<i class="fls" aria-hidden="true"></i></div><h2>${esc(title)}</h2>${sub?`<p class="flt">${esc(sub)}</p>`:''}<small>Нажмите, чтобы продолжить</small></div>`;
  document.body.appendChild(el);try{chime(!!it.hid||it.rank==='gold'||it.rank==='diamond');}catch(e){}try{navigator.vibrate&&navigator.vibrate([30,40,60]);}catch(e){}
  let done=false;const close=()=>{if(done)return;done=true;el.classList.add('out');setTimeout(()=>{el.remove();flash();},320);};
  el.addEventListener('click',close);el._t=setTimeout(close,3600);}
function hidHonors(){const H=hidGot(),n=HID.filter(h=>H[h.k]).length;
  return `<div class="grp">Скрытые награды · ${n} из ${HID.length}</div>${n?'':'<p class="snote" style="padding:0 20px 6px">Их условия — секрет. Они открываются сами, когда вы делаете что-то необычное.</p>'}
   <div class="awg">${HID.map(h=>H[h.k]?`<button class="awt sec hid" data-hidshow="${h.k}">${hidSVG(h.k,56)}<span>${esc(h.n)}</span><small>${new Date(H[h.k]).toLocaleDateString('ru-RU')}</small></button>`:`<div class="awt lock hid">${hidSVG(h.k,56,1)}<span>Секрет</span><small>—</small></div>`).join('')}</div>`;}
function hidItems(){const H=hidGot();return HID.filter(h=>H[h.k]).map(h=>({ic:hidSVG(h.k,64),t:h.n,s:'Скрытая награда: '+h.d.replace(/\.$/,'').toLowerCase()}));}
window.__klappHid={check:a=>hidCheck(a),got:()=>Object.assign({},hidGot()),flash:l=>flash(l),list:()=>HID.map(h=>h.k),queue:()=>FLQ.length};
