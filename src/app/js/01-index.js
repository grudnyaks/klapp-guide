const D0=JSON.parse(document.getElementById('data').textContent);
const D=(BOOT&&BOOT.cv&&BOOT.data)?Object.assign({},BOOT.data,{img:Object.assign({},D0.img,BOOT.data.img||{})}):D0;
const $=s=>document.querySelector(s);
const main=$('#main'), top=$('#top'), tabsEl=$('#tabs');
/* 4.10: тексты интерфейса — как в глобальной версии (там _t переводит); здесь только подставляет {0}, {1}… */
const _t=(s,...a)=>String(s).replace(/\{(\d+)\}/g,(m,k)=>+k<a.length?a[+k]:m);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nice=s=>esc(s).replace(/(^|[\s(«])"(\S)/g,'$1“$2').replace(/(\S)"/g,'$1”').replace(/'/g,'’');
const norm=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[«»"“”]/g,'');

/* ---------- index ---------- */
const LINES=D.lines; const byId={};
const ITEMS=[]; // searchable products/kits
/* 4.11: статус из таблицы. status:'soon' — «Скоро в архив» (плашка на фото); status:'arch' — в архиве: убирается из линий,
   поиска, тестов и подбора, но остаётся в itemById (старые назначения, визиты и заказ продолжают открываться) */
const ARCH=[];
LINES.forEach(L=>{
  byId[L.id]=L;
  ['pro','home','kits'].forEach(f=>{const keep=[];(L[f]||[]).forEach(p=>{if(p.status==='arch'){p._arch=f;ARCH.push(Object.assign(p,{_lineId:L.id}));}else keep.push(p);});L[f]=keep;});
  L.pro.forEach(p=>{p._f='pro';p._l=L;p._id='pro:'+p.art;ITEMS.push(p);});
  L.home.forEach(p=>{p._f='home';p._l=L;p._id='home:'+p.art;ITEMS.push(p);});
  L.kits.forEach(k=>{k._f='kit';k._l=L;k.art=(k.arts[0]||'').replace(/^арт\.\s*/,'').split(' ')[0];k._id='kit:'+k.art;ITEMS.push(k);});
});
const itemById={}; ITEMS.forEach(i=>itemById[i._id]=i);
/* 4.86: аппараты — отдельная модель, не препараты и не позиции заказа. */
const DEVICES=(D.devices||[]).map(d=>Object.assign(d,{_f:'device',_id:'device:'+d.id,_l:byId[d.line],art:(d.arts||[])[0]||'',_s:norm([d.name,d.full,d.line,(d.arts||[]).join(' '),(d.aliases||[]).map(a=>a.name+' '+a.art).join(' '),d.short,d.tech].join(' '))}));
const deviceById={}; DEVICES.forEach(d=>deviceById[d._id]=d);
ARCH.forEach(p=>{const L=byId[p._lineId];p._l=L;if(p._arch==='kits'){p._f='kit';p.art=(p.arts[0]||'').replace(/^арт\.\s*/,'').split(' ')[0];p._id='kit:'+p.art;}else{p._f=p._arch;p._id=p._arch+':'+p.art;}itemById[p._id]=p;});
const GL=D.gloss, gById={}; GL.forEach(g=>{g._key=new Set();g._inci=new Set();g._direct=new Set();g._via={};gById[g.id]=g;});
const proByArt={}; LINES.forEach(L=>L.pro.forEach(p=>proByArt[p.art]=p));
function gAdd(g,set,id){const e=gById[g]; if(!e) return; e[set].add(id); if(set==='_key') e._direct.add(id); (e.comp||[]).forEach(c=>{const x=gById[c]; if(!x) return; x[set].add(id); if(set==='_key'&&!x._via[id]) x._via[id]=e.n;});}
ITEMS.forEach(i=>{
  (i.actives||[]).forEach(a=>(a.g||[]).forEach(g=>gAdd(g,'_key',i._id)));
  (i.steps||[]).forEach(st=>st.actives.forEach(a=>(a.g||[]).forEach(g=>gAdd(g,'_key',i._id))));
  (i.gi||[]).forEach(g=>{if(gById[g]) gById[g]._inci.add(i._id);});
});
/* 4.11: группы-классы (не торговые комплексы): средство, где есть любой из компонентов, относится и к группе.
   Пальмитоил тетрапептид-7 в креме Cell Pro → крем виден и в «Матрикинах». Лимонная кислота в INCI — регулятор pH, в AHA её не считаем */
const unq0=n=>String(n).replace(/\s*\(.*?\)\s*/g,' ').trim();
const GCLASS={matrikines:['pt1','pt7'],aha:['glycolic','lactic','mandelic']};
Object.keys(GCLASS).forEach(cid=>{const C=gById[cid]; if(!C) return; GCLASS[cid].forEach(c=>{const x=gById[c]; if(!x) return;
  x._key.forEach(id=>{if(!C._key.has(id)){C._key.add(id);C._cls=C._cls||{};C._cls[id]=unq0(x.n);}}); x._inci.forEach(id=>C._inci.add(id));});});
GL.forEach(g=>{g._s=norm(g.n+' '+g.d);});
const COMPS=D.comps||[], compById={}; COMPS.forEach(c=>{compById[c.id]=c; c._s=norm(c.n+' '+((D.roles[c.r]||{}).n||'')+' '+(c.g&&gById[c.g]?gById[c.g].n:''));});
GL.forEach(g=>{g._comps=COMPS.filter(c=>c.g===g.id);});
const keySet=acts=>{const s=new Set();(acts||[]).forEach(a=>(a.g||[]).forEach(g=>{s.add(g);(gById[g]&&gById[g].comp||[]).forEach(c=>s.add(c));}));return s;};
if(D.steps&&D.steps[6]) D.steps[6].n='Финишное средство';
const CATNAME=n=>({1:'Поверхностное очищение',2:'Тонизация',3:'Глубокое очищение',4:'Маска',5:'Сыворотка / концентрат',6:'Крем для век',7:'Финишное средство'})[n]||'';
/* 4.28 (этап 8): картинки коллекции и тренеров — файлы content/img/…; если файла нет в этой сборке — берём с сайта и храним в телефоне */
const IMC=(BOOT&&BOOT.im)||{};
function imgResolve(){const im=D.img||{};['promo','trainers','gen'].forEach(g=>{const o=im[g];if(!o)return;Object.keys(o).forEach(k=>{const v=o[k];if(typeof v==='string'&&v.indexOf('content/img/')===0){const n=v.slice(12);if(IMC[n])o[k]=IMC[n];}});});}
imgResolve();
const PH={}; const KPH=(BOOT&&BOOT.ph)||{}; const PH_KEYS=(()=>{try{return new Set(Object.keys(JSON.parse(document.getElementById('photos').textContent.replace(/"data:[^"]*"/g,'0'))).concat(Object.keys(KPH)));}catch(e){return new Set(Object.keys(KPH));}})();
function loadPhotos(){try{const el=document.getElementById('photos');if(el&&!loadPhotos.done){loadPhotos.done=1;Object.assign(PH,JSON.parse(el.textContent));Object.keys(KPH).forEach(id=>{if(KPH[id]&&KPH[id].u)PH[id]=KPH[id].u;});render(false);}}catch(e){}}
/* 4.11: плашка статуса на фото карточки: «Скоро в архив» / «В архиве» */
const stBadge=id=>{const it=itemById[id];return !it?'':it.status==='soon'?'<span class="phb soon">Скоро в архив</span>':it.status==='arch'?'<span class="phb arch">В архиве</span>':'';};
const photo=(id,cls)=>PH[id]?`<figure class="${cls||'pph'}"><img src="${PH[id]}" alt="" loading="lazy" decoding="async">${cls?'':stBadge(id)}</figure>`:(cls?'':stBadge(id)?`<div class="phb-wrap">${stBadge(id)}</div>`:'');
const thumb=id=>PH[id]?`<span class="pth"><img src="${PH[id]}" alt="" loading="lazy" decoding="async"></span>`:'';
const homeByArt={}; LINES.forEach(L=>L.home.forEach(p=>homeByArt[p.art.split(' ')[0]]=p));
function twin(p){
  const L=p._l, a=p.art;
  if(p._f==='pro'){
    const c=[a.replace(/P$/,''),'1'+a,a];
    return L.home.find(h=>c.includes(h.art.split(' ')[0]));
  }
  if(p._f==='home'){
    return L.pro.find(q=>{const c=[q.art.replace(/P$/,''),'1'+q.art,q.art];return c.includes(a.split(' ')[0]);});
  }
}
ITEMS.forEach(i=>{
  i._s=norm([i.name||i.title,i.sub,i.art,(i.arts||[]).join(' '),i.desc||i.intro,(i.actives||[]).map(a=>a.n?a.n+' '+a.t:a).join(' '),(i.effects||[]).join(' '),i.ideal&&[].concat(i.ideal).join(' '),i._l.name,i._l.full,(i.steps||[]).map(s=>s.name+' '+s.actives.map(a=>a.n).join(' ')).join(' ')].join(' '));
});


/* 4.24: название набора — «Линия «Подзаголовок»»; если подзаголовок уже начинается с линии («ASA Peel Face Treatment») — без повтора */
const kitLblT=k=>{const L=(k._l&&k._l.name)||'',s=k.sub||'';return s.toLowerCase().startsWith(L.toLowerCase())?s:L+' «'+s+'»';};
const kitLbl=k=>esc(kitLblT(k));
