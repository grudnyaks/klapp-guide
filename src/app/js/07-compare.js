/* ---------- сравнение препаратов ---------- */
const CMP_KEY='klapp-cmp-v1';
let CMP=[]; try{CMP=JSON.parse(localStorage.getItem(CMP_KEY)||'[]').filter(id=>itemById[id]);}catch(e){CMP=[];}
const cmpSave=()=>{try{localStorage.setItem(CMP_KEY,JSON.stringify(CMP));}catch(e){}};
const TAGS=['A','B','C'];
function compsOf(p){return (p.it||[]).map(t=>compById[t[1]]).filter(Boolean);}
const RETS=['retpalm','retinol','hpr','trc','bakuchiol'], ACIDS=['glycolic','mandelic','salicylic','malic','tartaric','aha','pha','lactic','citric'];
function info(p){
  const cs=compsOf(p), key=keySet(p.actives), it=(p.it||[]).map(t=>t[0]);
  const card=new Set(); (p.actives||[]).forEach(a=>(a.g||[]).forEach(g=>card.add(g)));
  const has=arr=>arr.some(g=>key.has(g));
  const acidCard=(p.actives||[]).some(a=>!a.x&&(a.g||[]).some(g=>ACIDS.includes(g)&&!['lactic','citric'].includes(g)||(['lactic','citric'].includes(g)&&/кислот/i.test(a.n))));
  const alc=cs.map((c,i)=>({c,i})).filter(x=>x.c.r==='alcohol');
  const name=p.name.toLowerCase(), how=(p.how||'')+' '+(p.nb||'');
  const zone=/век|глаз|взгляд/.test(name)?'Кожа вокруг глаз':/тела|баттер/.test(name)?'Тело':/шеи|декольте/.test(name)?'Шея и декольте':/загар|spf|спрей/.test(name)?'Лицо и тело':'Лицо'+(/шеи|декольте/.test(norm(how))?', шея, декольте':'');
  const tex=(name.match(/крем-маска|крем-флюид|крем-гель|сыворотка-гель|гель-маска|ампульный концентрат|концентрат|сыворотка|эмульсия|флюид|бустер|эликсир|крем|маска|пилинг|скраб|тоник|лосьон|гель|молочко|пенка|мусс|баттер|масло|капсулы|кушон|спрей|желе/)||[''])[0];
  const exp=(how.match(/(\d+\s*[–-]\s*\d+|\d+)\s*мин/)||[])[0]||'';
  const mech=uniq([...key].map(g=>gById[g]).filter(g=>g&&!g.base&&card.has(g.id)||g&&!g.base&&(p.actives||[]).some(a=>(a.g||[]).some(x=>gById[x]&&(gById[x].comp||[]).includes(g.id)))).map(g=>D.gcats[g.c]));
  const conc=(p.actives||[]).filter(a=>/\d\s*%/.test(a.n)).map(a=>a.n);
  return {p,cs,key,card,
    ret:has(RETS), acid:acidCard, vitc:has(['vitc']),
    alc:alc.map(x=>x.c.n+(x.i<5?' — в начале состава':'')), frag:cs.some(c=>c.r==='frag'), allerg:cs.filter(c=>c.r==='allergen').map(c=>c.n),
    pres:uniq(cs.filter(c=>c.r==='preserv').map(c=>c.n)), parab:cs.some(c=>/PARABEN/.test(c.n)), dyes:cs.filter(c=>c.r==='color').map(c=>c.n),
    sil:cs.some(c=>c.r==='silicone'), mineral:cs.some(c=>/PARAFFIN|PETROLATUM|MINERAL OIL/.test(c.n)),
    zone, tex:tex?tex.charAt(0).toUpperCase()+tex.slice(1):'—', exp, wash:/смыть|смывать|смойте|удалить|снять|остатки (?:препарата|маски) смыть/i.test(how)?'Смываемое':'Не смывается',
    hw:/электропорац|микронидл|ультразвук|аппарат|skinshooter|микротоков|лифтинг-аппарат/i.test(how), neut:/нейтрализ/i.test(how),
    mech, conc, syms:(D.symptoms||[]).filter(sy=>sy.r.includes(p.art.split(' ')[0])).map(sy=>sy.n)};
}
function safety(x){
  const f=[];
  if(x.ret) f.push('Ретиноиды: вводить постепенно, вечером; днём обязателен SPF. При беременности и лактации — только после консультации врача.');
  if(x.acid) f.push('Кислоты: днём SPF, осторожно на тонкой и чувствительной коже, не наносить на повреждённую кожу.');
  if(x.alc.some(a=>/начале/.test(a))) f.push('Спирт в начале состава: может сушить сухую и чувствительную кожу.');
  if(x.allerg.length) f.push(`Аллергены отдушки ЕС: ${x.allerg.length} — важно для клиентов с подтверждённой аллергией.`);
  if(!x.frag&&x.cs.length) f.push('Без отдушки.');
  if(x.p.nb) f.push('NB бренда: '+x.p.nb);
  return f;
}
function compat(xs){
  const w=[]; const nm=x=>`${TAGS[xs.indexOf(x)]} «${x.p.name}»`;
  const R=xs.filter(x=>x.ret), A=xs.filter(x=>x.acid), C=xs.filter(x=>x.vitc&&!x.ret);
  if(R.length>1) w.push(`Два ретиноида (${R.map(nm).join(', ')}): в одной схеме не совмещать — выберите один или чередуйте по вечерам.`);
  if(R.length&&A.length) w.push(`Ретиноид (${R.map(nm).join(', ')}) и кислоты (${A.map(nm).join(', ')}): разнести по разным вечерам, вводить постепенно.`);
  if(A.length>1) w.push(`Несколько кислотных средств (${A.map(nm).join(', ')}): риск переэксфолиации — не применять в один день.`);
  if(C.length&&(R.length||A.length)) w.push(`Витамин C (${C.map(nm).join(', ')}) удобнее утром, ретиноиды и кислоты — вечером.`);
  if(!w.length&&xs.length>1) w.push('Явных конфликтов по активам нет — препараты можно сочетать в одной схеме.');
  return w;
}
/* 4.12.7: сходство пар — те же шкалы, что в «Альтернативе»: по действию (задачи и эффекты) и по составу (активы + INCI).
   Кабинетный препарат и его домашняя версия — 100% / 100%. */
function cmpSim(ps,T){if(ps.length<2||typeof altScore!=='function')return '';
  const same=(a,b)=>twin(a)===b||(a._f==='pro'&&homeSame(a,1).includes(b))||(b._f==='pro'&&homeSame(b,1).includes(a));
  const pairs=[];for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++)pairs.push([i,j]);
  return `<div class="grp">Сходство</div><div class="csim">${pairs.map(([i,j])=>{const a=ps[i],b=ps[j];let e,c;
    if(same(a,b)){e=1;c=1;}else{const x=altScore(a,b),y=altScore(b,a);e=(x.e+y.e)/2;c=(x.c+y.c)/2;}
    return `<div class="csp">${pairs.length>1?`<div class="cspt">${T(i)}<span>и</span>${T(j)}</div>`:''}${altBar('Похож по действию',e)}${altBar('Похож по составу',c)}</div>`;}).join('')}</div>`;}
VIEWS.cmp=function(){
  setTop('Сравнение',true);
  const xs=CMP.map(id=>itemById[id]).filter(Boolean).map(info);
  if(xs.length<2) return `<section class="intro"><h1>Сравнение</h1><p>Добавьте 2–3 препарата кнопкой «Сравнить» в карточке или найдите их здесь.</p></section>${cmpPicker()}`;
  const allKey=xs.map(x=>new Set([...x.card].filter(g=>gById[g]&&!gById[g].base)));
  const shared=[...allKey[0]].filter(g=>allKey.every(s=>s.has(g)));
  const T=(i)=>`<span class="ctag t${i}">${TAGS[i]}</span>`;
  const row=(title,fn,opt)=>{const vals=xs.map(fn); if(opt&&vals.every(v=>!v||(Array.isArray(v)&&!v.length))) return '';
    return `<div class="crow"><h3>${title}</h3>${vals.map((v,i)=>`<div class="cv">${T(i)}<div>${Array.isArray(v)?(v.length?v.map(z=>`<span class="cz">${z}</span>`).join(''):'<span class="cn">—</span>'):(v||'<span class="cn">—</span>')}</div></div>`).join('')}</div>`;};
  const grp=(t)=>`<div class="grp">${t}</div>`;
  const actChips=x=>(x.p.actives||[]).map(a=>{const g=(a.g||[]).find(z=>gById[z]);const sh=(a.g||[]).some(z=>shared.includes(z));return `<button class="cz ${sh?'sh':''}" ${g?`data-g="${g}"`:''}>${nice(a.n)}</button>`;});
  return `<div class="chead">${xs.map((x,i)=>`<div class="cc">${PH[x.p._id]?`<img class="cimg" src="${PH[x.p._id]}" alt="" loading="lazy">`:''}${T(i)}<button class="nm" data-item="${esc(x.p._id)}">${nice(x.p.name)}</button><span class="sb">${esc(x.p._l.name)} · ${x.p._f==='pro'?'кабинет':'дом'} · ${esc(x.p.vol||'')}</span><button class="cx" data-cmpdel="${esc(x.p._id)}" aria-label="Убрать из сравнения">✕</button></div>`).join('')}</div>
  ${xs.length<3?`<div class="cbtns" style="padding-top:10px"><button class="btn ghost sm" data-cmpadd>${I.plus} Добавить третий</button></div>`:''}
  ${shared.length?`<div class="csum"><b>Общее:</b> ${shared.map(g=>`<button class="cz sh" data-g="${g}">${esc(gById[g].n)}</button>`).join('')}</div>`:''}
  ${cmpSim(xs.map(x=>x.p),T)}
  ${grp('Назначение')}
  ${row('Задача линии',x=>esc(x.p._l.task))}
  ${row('Идеальный клиент / описание',x=>nice(x.p.ideal||x.p.desc))}
  ${row('Подходит при состояниях',x=>x.syms.map(esc),1)}
  ${row('Зона',x=>esc(x.zone))}
  ${row('Где применяется',x=>x.p._f==='pro'?`Кабинет · ${esc(CATNAME(x.p.step).toLowerCase())}`:'Домашний уход')}
  ${grp('Состав')}
  ${row('Ключевые активы',x=>actChips(x))}
  ${row('Концентрации',x=>x.conc.map(esc),1)}
  ${row('pH',x=>esc(x.p.ph||''),1)}
  ${row('Спирт',x=>x.alc.length?x.alc.map(esc):'Нет')}
  ${row('Отдушка',x=>x.cs.length?(x.frag?'Есть':'Нет'):'')}
  ${row('Аллергены отдушки ЕС',x=>x.cs.length?(x.allerg.length?x.allerg.map(esc):'Нет'):'')}
  ${row('Консерванты',x=>x.pres.map(esc).concat(x.parab?['<b>содержит парабены</b>']:[]),1)}
  ${row('Силиконы / минеральные масла',x=>x.cs.length?[x.sil?'силиконы':'',x.mineral?'вазелин / парафин':''].filter(Boolean).join(', ')||'Нет':'')}
  ${row('Полный INCI',x=>x.p.it?`<details class="cinci"><summary>${x.p.it.length} компонентов</summary><div class="inci">${x.p.it.map(t=>esc(t[0])).join(', ')}</div></details>`:'—')}
  ${grp('Механизм действия')}
  ${row('Работает через',x=>x.mech.map(esc))}
  ${row('Эффекты',x=>(x.p.effects||[]).map(nice),1)}
  ${grp('Протокол')}
  ${row('Частота',x=>x.p._f==='home'?esc(x.p.when||''):'По протоколу процедуры',1)}
  ${row('Экспозиция',x=>esc(x.exp),1)}
  ${row('Как применять',x=>nice(cut(x.p.how||'',260)),1)}
  ${row('Нейтрализация',x=>x.neut?'Требуется':'',1)}
  ${row('С аппаратными методиками',x=>x.hw?'Да, описано в протоколе':'',1)}
  ${grp('Безопасность')}
  ${row('На что обратить внимание',x=>safety(x).map(nice),1)}
  ${grp('Совместимость')}
  <div class="crow">${compat(xs).map(w=>`<div class="warn" style="margin:6px 0">${esc(w)}</div>`).join('')}</div>
  ${grp('Формат')}
  ${row('Текстура',x=>esc(x.p.org?x.p.org.tex:x.tex))}
  ${row('Аромат',x=>esc(x.p.org?x.p.org.aroma:''),1)}
  ${row('Ощущения и финиш',x=>x.p.org?esc(x.p.org.feel+'. Финиш: '+x.p.org.fin.toLowerCase()):'',1)}
  ${row('Объём',x=>esc(x.p.vol||''))}
  ${row('Нанесение',x=>esc(x.wash))}
  ${row('Красители',x=>x.cs.length?(x.dyes.length?x.dyes.map(esc):'Нет'):'',1)}
  <p class="snote" style="padding:16px 20px 0">Подсказки по безопасности и совместимости собраны автоматически по составу и данным карточек. Они не заменяют инструкцию производителя и консультацию врача.</p>
  <div class="cbtns" style="padding-top:12px"><button class="btn ghost sm" data-cmpclear>Очистить сравнение</button></div>`;
};
function cmpPicker(q){
  return `<div class="gsearch" style="padding-top:8px"><input id="cmpq" type="search" autocomplete="off" placeholder="Название или артикул" aria-label="Найти препарат для сравнения" value="${esc(q||'')}"></div><div id="cmpres">${cmpResults(q||'')}</div>
  ${CMP.length?`<div class="grp">Уже в сравнении</div>`+CMP.map(id=>{const p=itemById[id];return `<div class="prow"><span class="art">${esc(p.art)}</span><span class="tx"><span class="nm">${nice(p.name)}</span><span class="sb">${esc(p._l.name)}</span></span><button class="cx" data-cmpdel="${esc(id)}">✕</button></div>`;}).join(''):''}`;
}
function cmpResults(q){if(norm(q).trim().length<2) return '';
  return findItems(q,i=>i._f!=='kit'&&!CMP.includes(i._id)).slice(0,30).map(i=>`<button class="prow" data-cmppick="${esc(i._id)}"><span class="art">${esc(i.art)}</span><span class="tx"><span class="nm">${nice(i.name)}</span><span class="sb">${esc(i._l.name)} · ${i._f==='pro'?'кабинет':'дом'}</span></span></button>`).join('')||'<p class="empty">Ничего не найдено.</p>';}
VIEWS.cmpadd=function(s){setTop('Добавить в сравнение',true);return `<section class="intro" style="padding-bottom:4px"><h1>Добавить препарат</h1></section>${cmpPicker(s.q)}`;};
function cmpBar(){
  let el=document.getElementById('cmpbar');
  if(!CMP.length||['cmp','cmpadd','quiz','qres','item','home'].includes(state.view)){if(el)el.remove();return;}
  if(!el){el=document.createElement('div');el.id='cmpbar';el.className='cmpbar';document.querySelector('.app').insertBefore(el,tabsEl);}
  el.innerHTML=`<span>Сравнение · ${CMP.length} из 3</span><button class="btn red sm" data-cmpopen>${CMP.length<2?'Добавить ещё':'Сравнить'}</button><button class="cx" data-cmpclear aria-label="Очистить">✕</button>`;
}
function cmpClick(d,b){
  if(d.cmptoggle){const id=d.cmptoggle;if(CMP.includes(id))CMP=CMP.filter(x=>x!==id);else{if(CMP.length>=3){toast('В сравнении уже 3 препарата — уберите один');return true;}CMP.push(id);}cmpSave();
    buzz(10);render(false);return true;}
  if('cmpopen' in d){go({view:CMP.length<2?'cmpadd':'cmp'});return true;}
  if('cmpadd' in d){go({view:'cmpadd'});return true;}
  if(d.cmpdel){CMP=CMP.filter(x=>x!==d.cmpdel);cmpSave();render(false);return true;}
  if(d.cmppick){if(CMP.length>=3){toast('Максимум 3 препарата');return true;}CMP.push(d.cmppick);cmpSave();if(state.view==='cmpadd'&&CMP.length>=2){history.back();}else render(false);return true;}
  if('cmpclear' in d){CMP=[];cmpSave();if(state.view==='cmp')render(false);else cmpBar();return true;}
  return false;
}

