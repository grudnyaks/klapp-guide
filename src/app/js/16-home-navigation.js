/* ---------- 3.0: навигация, главная, академия, UX-утилиты ---------- */
const TABMAP={lines:'catalog',gloss:'catalog',catalog:'catalog',tests:'academy',brand:'academy',academy:'academy',home:'home',pick:'pick',cab:'cab'};
function buzz(p){p=p||12;const c=window.__capv;
  if(c&&c.HP){try{if(Array.isArray(p))c.HP.notification({type:'ERROR'}).catch(()=>{});else c.HP.impact({style:p>=18?'MEDIUM':'LIGHT'}).catch(()=>{});return;}catch(e){}}
  try{navigator.vibrate&&navigator.vibrate(p);}catch(e){}}
let RECENT=[];try{RECENT=JSON.parse(localStorage.getItem('klapp-recent')||'[]').filter(id=>itemById[id]);}catch(e){}
function pushRecent(id){RECENT=[id].concat(RECENT.filter(x=>x!==id)).slice(0,10);try{localStorage.setItem('klapp-recent',JSON.stringify(RECENT));}catch(e){}}
let RSRCH=[];try{RSRCH=JSON.parse(localStorage.getItem('klapp-rsearch')||'[]');}catch(e){}
function pushSearch(q){q=String(q||'').trim();if(q.length<2)return;RSRCH=[q].concat(RSRCH.filter(x=>x.toLowerCase()!==q.toLowerCase())).slice(0,6);try{localStorage.setItem('klapp-rsearch',JSON.stringify(RSRCH));}catch(e){}}
/* отмена удаления */
function undoToast(label,restore){let el=document.getElementById('undo');if(el)el.remove();el=document.createElement('div');el.id='undo';el.className='undo';
  el.innerHTML=`<span>${esc(label)}</span><button data-undo>Отменить</button>`;document.body.appendChild(el);
  el._r=restore;el._t=setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),300);},5500);}
document.addEventListener('click',e=>{const b=e.target.closest('[data-undo]');if(!b)return;const el=b.closest('.undo');if(el&&el._r){clearTimeout(el._t);el._r();el.remove();toast('Восстановлено');}},true);
/* главная */
function dayN(){const d=new Date();return Math.floor((d-new Date(d.getFullYear(),0,0))/864e5)+d.getFullYear()*400;}
const FACTS=[
['О коже','Кожа — самый большой орган человека: у взрослого её площадь около 1,5–2 м².'],
['О коже','В молодом возрасте клетки эпидермиса проходят путь от базального слоя до отшелушивания примерно за четыре недели. С возрастом этот цикл удлиняется.'],
['О коже','Роговой слой — это примерно 15–20 слоёв плоских ороговевших клеток, скреплённых липидами по принципу «кирпичи и раствор».'],
['О коже','Поверхность здоровой кожи слабокислая: pH около 4,5–5,5. Эту среду называют кислотной мантией.'],
['О коже','Липиды рогового слоя — это примерно в равных долях церамиды, холестерин и свободные жирные кислоты.'],
['О коже','Один меланоцит снабжает пигментом около 36 соседних кератиноцитов — это называют эпидермальной меланиновой единицей.'],
['О коже','Количество меланоцитов у людей с разным цветом кожи примерно одинаково: различаются их активность, тип и распределение меланина.'],
['О коже','Кожа век — одна из самых тонких на теле: около 0,5 мм.'],
['О коже','Коллаген составляет около 70–80% сухой массы дермы.'],
['О коже','В коже есть собственные иммунные клетки — клетки Лангерганса. Они находятся в эпидермисе и распознают чужеродные агенты.'],
['О коже','У человека от 2 до 4 миллионов потовых желёз.'],
['О коже','Около половины всей гиалуроновой кислоты организма находится в коже.','ha'],
['Косметология','UVA-лучи проходят через оконное стекло, поэтому фотостарение возможно и в помещении у окна.'],
['Косметология','SPF показывает защиту только от UVB: SPF 30 задерживает около 97% UVB-лучей, SPF 50 — около 98%.'],
['Косметология','SPF на упаковке определяют при нанесении 2 мг средства на 1 см² кожи — для лица это примерно четверть чайной ложки.'],
['Косметология','По данным исследований, с солнечным ультрафиолетом связано до 80% видимых признаков старения лица.'],
['Косметология','В ЕС компоненты с концентрацией выше 1% перечисляются в INCI по убыванию, а ниже 1% — в любом порядке. Поэтому активы часто стоят в конце списка.'],
['Косметология','Натуральный увлажняющий фактор кожи состоит в основном из аминокислот и их производных, включая PCA, а также лактатов и мочевины.','prodew'],
['Косметология','Ретинол в коже превращается в ретиноевую кислоту в два этапа — через ретинальдегид. На рецепторы клеток действует именно ретиноевая кислота.','retinol'],
['Косметология','Ниацинамид — одна из форм витамина B3.','niacinamide'],
['Косметология','Чистая аскорбиновая кислота нестабильна: на свету и воздухе она быстро окисляется. Поэтому витамин C защищают упаковкой или используют его стабильные производные.','vitc'],
['KLAPP','Бренд основан в 1980 году доктором Герхардом Клаппом. Он первым в мире получил высокоочищенный клеточный экстракт для применения в косметике.'],
['KLAPP','Головной офис и производство KLAPP находятся в Хессиш-Лихтенау: 17 500 м², стандарт GMP и сертификация ISO 9001.'],
['KLAPP','С 2022 года все формулы KLAPP — 100% vegan.'],
['KLAPP','С KLAPP работают более 35 000 салонов и клиник в 60+ странах.'],
['KLAPP','Хронология линий: 1984 — крем Vitamine A, 1990 — ASA Peel, 1996 — C Pure, 2002 — Caviar Power, 2014 — Repagen Exclusive.'],
['KLAPP','Принцип Triple Action — Keep, Activate, Prevent: сохранить, активировать, предотвратить.'],
['О коже','В эпидермисе нет кровеносных сосудов: он получает питание за счёт диффузии из дермы.'],
['О коже','Эпидермис тоньше всего на веках — около 0,05 мм, и толще всего на ладонях и подошвах — до 1,5 мм.'],
['О коже','Около 90% клеток эпидермиса — кератиноциты.'],
['О коже','Эпидермис на большей части тела состоит из четырёх слоёв, а на ладонях и подошвах — из пяти: там есть ещё блестящий слой.'],
['О коже','Дерма состоит из двух слоёв — сосочкового и сетчатого.'],
['О коже','Главные клетки дермы — фибробласты. Именно они синтезируют коллаген, эластин и гиалуроновую кислоту.'],
['О коже','Основную часть коллагена дермы составляет коллаген I типа.'],
['О коже','Эластин отвечает за способность кожи возвращаться в исходную форму после растяжения.'],
['О коже','На ладонях и подошвах нет сальных желёз.'],
['О коже','Больше всего сальных желёз — на лице, груди и спине.'],
['О коже','Потовые железы бывают двух типов — эккринные и апокринные. Апокринные начинают работать в период полового созревания.'],
['О коже','Кожа ежеминутно теряет десятки тысяч отмерших клеток рогового слоя — это естественный процесс обновления.'],
['О коже','Верхние слои кожи получают часть кислорода напрямую из воздуха.'],
['О коже','В коже под действием UVB-лучей синтезируется витамин D.'],
['О коже','Сквален — естественный компонент кожного сала, на него приходится около 12% его состава.','squalane'],
['О коже','Обычные обитатели здоровой кожи — бактерии Staphylococcus epidermidis и Cutibacterium acnes. Вместе с другими микроорганизмами они образуют микробиом кожи.'],
['О коже','Мимические мышцы лица крепятся непосредственно к коже — поэтому при повторяющихся сокращениях образуются мимические морщины.'],
['О коже','Гликирование — соединение сахаров с белками. Оно делает коллагеновые волокна жёсткими и ломкими и вносит вклад в старение кожи.'],
['О коже','Курение ускоряет старение кожи: снижает её кровоснабжение и усиливает разрушение коллагена.'],
['О коже','Трансэпидермальная потеря воды (TEWL) — один из главных показателей состояния кожного барьера.'],
['Косметология','UVB-лучи вызывают солнечный ожог, а UVA проникают глубже, в дерму, и сильнее связаны с фотостарением.'],
['Косметология','Видимый свет высокой энергии может усиливать гиперпигментацию, особенно у людей с более тёмной кожей.'],
['Косметология','Шкала Фицпатрика делит кожу на шесть фототипов по её реакции на солнце.'],
['Косметология','Всемирная организация здравоохранения рекомендует защищаться от солнца, когда УФ-индекс равен 3 и выше.'],
['Косметология','Солнцезащитное средство рекомендуют обновлять примерно каждые два часа на солнце, а также после купания и обильного потоотделения.'],
['Косметология','Увлажняющие компоненты делят на три группы: гумектанты притягивают воду, эмоленты смягчают, окклюзивы удерживают влагу плёнкой.'],
['Косметология','Вазелин — один из самых эффективных окклюзивов: он сильно снижает потерю воды через кожу.'],
['Косметология','Гликолевая кислота — самая маленькая молекула среди AHA, поэтому она проникает в кожу быстрее других.'],
['Косметология','Салициловая кислота — BHA. Она растворяется в жирах и поэтому проникает в поры.'],
['Косметология','Миндальная кислота имеет крупную молекулу и действует мягче гликолевой.'],
['Косметология','Глюконолактон относится к PHA — мягким кислотам с увлажняющим действием.'],
['Косметология','Кислоты повышают чувствительность кожи к солнцу — после них особенно важна защита SPF.'],
['Косметология','Ретиноиды ускоряют обновление эпидермиса и стимулируют синтез коллагена.'],
['Косметология','Бакучиол — растительный компонент, который в исследованиях показал эффекты, сходные с ретинолом.','bakuchiol'],
['Косметология','Ниацинамид снижает перенос пигмента меланина в клетки кожи — поэтому он помогает выравнивать тон.','niacinamide'],
['Косметология','Витамин C необходим ферментам, которые участвуют в синтезе коллагена.','vitc'],
['Косметология','Витамины C и E усиливают антиоксидантное действие друг друга.'],
['Косметология','Гиалуроновая кислота с высокой молекулярной массой остаётся на поверхности кожи и удерживает влагу, низкомолекулярная проникает глубже.','ha'],
['Косметология','Эктоин вырабатывают микроорганизмы, живущие в экстремальных условиях, чтобы защитить свои клетки от стресса.'],
['Косметология','Сквалан — стабильная форма сквалена, которая не окисляется на воздухе.','squalane'],
['Косметология','Пантенол в коже превращается в пантотеновую кислоту — витамин B5.'],
['Косметология','Каолин — белая глина: она впитывает кожное сало и мягко очищает.'],
['Косметология','Кофеин сужает сосуды, поэтому его используют в средствах против отёков и тёмных кругов.'],
['Косметология','Электропорация — метод, при котором короткие электрические импульсы временно делают клеточные мембраны проницаемыми для активных веществ.'],
['Косметология','Акне — одно из самых распространённых заболеваний кожи: в той или иной форме оно встречается у большинства подростков.'],
['Косметология','Розацеа чаще встречается у людей со светлой кожей.'],
['Косметология','Мелазма чаще развивается у женщин; её связывают с гормональными факторами и солнцем.'],
['KLAPP','Exo|Gen Triple Action Restore — линия с растительными экзосомами, она появилась в портфеле KLAPP в 2026 году.'],
['KLAPP','KAP Complex появился в 2023 году — это новое понимание того, что должен уметь косметический продукт.'],
['KLAPP','В профессиональном объёме у KLAPP более 80 препаратов для составных процедур.'],
['KLAPP','Паттерн на упаковке KLAPP подсказывает задачу продукта: PURIFY, BALANCE, RESIST AGING, CALM, RECHARGE, PROTECT или SKIN BOOST.'],
['Ингредиент','Triple Retinol Complex объединяет три компонента: HPR, ретинола пальмитат и мастику острова Хиос.','trc'],
['Ингредиент','Мастика острова Хиос подавляет фермент CYP26A1, который разрушает ретиноевую кислоту, и тем самым продлевает действие ретиноидов.','mastic'],
['Ингредиент','PRODEW 600 повторяет состав натурального увлажняющего фактора кожи: в INCI он раскрывается как PCA натрия, лактат натрия и аминокислоты.','prodew']];
let FPOOL=null;
function factPool(){ if(FPOOL) return FPOOL; const A=FACTS.map(f=>({c:f[0],t:f[1],g:f[2]})); const P=[];
  /* 4.11: «Название — описание» (через тире, как в справочнике); если описание начинается с глагола — через двоеточие.
     Первую букву описания делаем строчной, только если это обычное слово (BHA, UV, SPF, Centella не трогаем) */
  const lc=t=>/^[А-ЯЁ][а-яё]/.test(t)?t.charAt(0).toLowerCase()+t.slice(1):t;
  const join=(n,t)=>{const w=(norm(t).match(/[а-яё-]+/)||[''])[0];return /(ает|яет|ует|еет|ёт|ют|ят|ит)$/.test(w)&&!/(лит|нит|бит|тит)$/.test(w)&&w.length>4?`${n}: ${lc(t)}`:`${n} — ${lc(t)}`;};
  const PNs=p=>{const n=qn(p.name);return n.charAt(0).toUpperCase()+n.slice(1);};
  LINES.forEach(L=>{if(L.tagline) P.push({c:'Линия',t:`${L.name} — ${lc(L.tagline.replace(/\.$/,''))}.`,line:L.id});});
  KITS.forEach(k=>{if(k.time&&k.course) P.push({c:'Процедура',t:`Процедурный набор «${k.sub}» (${k._l.name}): процедура длится ${k.time}, курс — ${k.course}${k.freq?', '+k.freq:''}.`,item:k._id});});
  ALLP.forEach(p=>{const a=(p.actives||[]).filter(x=>!x.x).map(x=>lc(x.n)).slice(0,3);if(a.length>=2) P.push({c:'Препарат',t:`${PNs(p)} (${p._l.name}, арт. ${p.art}): ключевые активы — ${a.join(a.some(x=>x.includes(','))?'; ':', ')}.`,item:p._id});});
  GL.forEach(g=>{if(!g.base&&g.d&&g.d.length>40) P.push({c:'Ингредиент',t:join(g.n,firstSent(g.d)),g:g.id});});
  COMPS.forEach(c=>{if(c.note&&/^Аромат:/.test(c.note)){const t=c.note.replace(/^Аромат:\s*/,'').replace(/Природно содержится в/g,'В природе содержится в').replace(/Природно —/g,'В природе —');P.push({c:'Аромат',t:`Аромат ${c.n} — ${lc(t)}`});}});
  let seed=20261; const rnd2=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  const sh=X=>{for(let i=X.length-1;i>0;i--){const j=Math.floor(rnd2()*(i+1));[X[i],X[j]]=[X[j],X[i]];}return X;};
  return FPOOL={A:sh(A),B:sh(P)};}
window.__factAll=()=>{const F=factPool();return F.A.concat(F.B).map(f=>f.c+" | "+f.t);};
window.__factCount=()=>{const F=factPool();return [F.A.length,F.B.length];};
function factHTML(){const F=factPool();const n=dayN();const f=n%2===0?F.A[(n/2)%F.A.length]:F.B[((n-1)/2)%F.B.length];
  const attr=f.g?`data-g="${f.g}"`:f.item?`data-item="${esc(f.item)}"`:f.line?`data-line="${f.line}"`:'';
  return `<${attr?'button '+attr:'div'} class="fact"><span class="fk">Факт дня · ${f.c}</span><p>${nice(f.t)}</p>${attr?`<span class="fm">${f.g?'Подробнее в энциклопедии':f.line?'Открыть линию':'Открыть карточку'} →</span>`:''}</${attr?'button':'div'}>`;}
function factHTML_old(){const f=FACTS[(dayN()*31)%FACTS.length];
  return `<${f[2]?`button data-g="${f[2]}"`:'div'} class="fact"><span class="fk">Факт дня · ${f[0]}</span><p>${esc(f[1])}</p>${f[2]?'<span class="fm">Подробнее в энциклопедии →</span>':''}</${f[2]?'button':'div'}>`;}
function dayTile(){const n=dayN();
  if(n%2===0){const pool=ITEMS.filter(i=>i._f!=='kit'&&PH_KEYS.has(i._id)&&i.desc);const p=pool[(n*7919)%pool.length];
    return {attr:'item="'+esc(p._id)+'"',t:'Препарат дня',sub:p.name+' · '+p._l.name,ic:PH[p._id]?`<span class="qimg"><img src="${PH[p._id]}" alt=""></span>`:I.star};}
  const pool=GL.filter(g=>!g.base&&g.d&&g._key.size);const g=pool[(n*104729)%pool.length];
  return {attr:'g="'+g.id+'"',t:'Ингредиент дня',sub:g.n,ic:I.gloss};}
function dailyHTML(){const n=dayN();
  if(n%2===0){const pool=ITEMS.filter(i=>i._f!=='kit'&&PH_KEYS.has(i._id)&&i.desc);const p=pool[(n*7919)%pool.length];if(!p)return '';
    return `<button class="daily" data-item="${esc(p._id)}"><span class="dk">Препарат дня</span><span class="dph">${PH[p._id]?`<img src="${PH[p._id]}" alt="" loading="lazy">`:''}</span><b>${nice(p.name)}</b><small>${esc(p._l.name)} · ${p._f==='pro'?'кабинет':'дом'} · арт. ${esc(p.art)}</small><span class="dd">${nice(cut(p.desc,150))}</span></button>`;}
  const pool=GL.filter(g=>!g.base&&g.d&&g._key.size);const g=pool[(n*104729)%pool.length];if(!g)return '';
  return `<button class="daily ing" data-g="${g.id}"><span class="dk">Ингредиент дня</span><b>${esc(g.n)}</b><small>${esc(D.gcats[g.c])} · в ${g._key.size} ${plural(g._key.size,'препарате','препаратах','препаратах')}</small><span class="dd">${nice(cut(g.d,190))}</span></button>`;}
function dayLine(){const d=new Date();const n=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5);return LINES[n%LINES.length];}
/* 4.22: предложение на главной — по роли и участию в программе */
/* 4.28: предложения на главной из листа «Предложения» — по датам, роли, ступени; можно скрыть крестиком */
const offKey=o=>String(o.t||'')+'|'+String(o.from||'');
function offersOn(){const L=(D.offers||[]);if(!L.length)return [];const td=todayS(),X=LS('klapp-offx',[]);let r='',prog=false,st=0;
  try{r=accRole()||'';prog=inProgram();st=+((ACC&&ACC.st)||0);}catch(e){}
  const ok=w=>w==='all'||(w==='demo'&&!r)||(w===r)||(w==='prog'&&prog)||(w==='noprog'&&!!r&&!prog)||(/^s[1-4]$/.test(w)&&prog&&st===+w.slice(1));
  return L.filter(o=>(!o.from||o.from<=td)&&(!o.to||o.to>=td)&&(o.who||['all']).some(ok)&&!X.includes(offKey(o))).slice(0,2);}
function offersHTML(){return offersOn().map(o=>{const u=String(o.u||'').trim(),it=u&&!/^https?:/i.test(u)?(itemById['home:'+u]||itemById['pro:'+u]||itemById['kit:'+u]||null):null;
  const act=/^https?:\/\//i.test(u)?`<a class="btn red sm" href="${esc(u)}" target="_blank" rel="noopener">${esc(o.b||'Подробнее')}</a>`:it?`<button class="btn red sm" data-item="${esc(it._id)}">${esc(o.b||'Посмотреть')}</button>`:'';
  return `<div class="offc"><button class="offx" data-offx="${esc(offKey(o))}" aria-label="Скрыть">×</button><b>${esc(o.t)}</b>${o.x?`<p>${esc(o.x)}</p>`:''}${act}</div>`;}).join('');}
function roleOffer(){let r='';try{r=accRole();}catch(e){}if(!r)return '';if(genOk()&&r!=='t'&&r!=='k'&&r!=='b'&&!(typeof mbOnly==='function'&&mbOnly()))return genEntry()+roleOffer0(r);return roleOffer0(r);}
function roleOffer0(r){
  const card=(attr,b,t)=>`<button class="ocard ro" ${attr}><span class="tx"><b>${b}</b><span>${t}</span></span>${I.go}</button>`;
  if(r==='t'||r==='k')return card('data-am2="trainer"','Тренерская','Школа тренера, регламенты семинаров и материалы для занятий');
  if(r==='m'||r==='p'||r==='r')return card('data-tab="catalog"','Делитесь и кабинетными препаратами',`В карточке препарата для кабинета — «Поделиться»: фирменная картинка или PDF для ${r==='r'?'ваших дистрибьюторов':'ваших косметологов'}`);
  if(LOYALTY_UI&&!inProgram())return card('data-am2="path"','Программа лояльности KLAPP','Скидки на заказы, подарки и обучение — посмотрите ступени и условия');
  if(!LOYALTY_UI)return '';
  const st=stepNow(),nx=stepSet()[st.i+1];
  return nx?card('data-am2="path"',`Мой путь: до «${esc(nx.n)}»`,'Обучение, аттестация и оборот — что уже сделано и что осталось'):'';}
VIEWS.home=function(){
  setTop('',false);
  const due=cabDueCount(), dl=dayLine(), bg=best('global');
  const hour=new Date().getHours(), hi=hour<12?'Доброе утро':hour<18?'Добрый день':'Добрый вечер';
  const rec=RECENT.map(id=>itemById[id]).filter(Boolean);
  const fv=favs.map(id=>itemById[id]).filter(Boolean).slice(0,4);
  const DAY=dayTile();
  const MO=typeof mbOnly==='function'&&mbOnly(),MR=MO?mbRole():'',BR=isBrand();
  const qa=BR?brandTiles(DAY):MO?mbHomeTiles(MR,DAY):[['vnew','Новый визит',I.cab,'клиент и диагностика'],['oopen','Мой заказ',I.plus,ORD.items.length?ordCount()+' '+plural(ordCount(),'позиция','позиции','позиций'):'список для менеджера'],[DAY.attr,DAY.t,DAY.ic,DAY.sub],...(typeof featOn==='function'&&!featOn('cal')?[['tab="pick"','Подбор',I.search,'уход по состоянию кожи']]:[]),['calhome','Календарь',I.bell,(()=>{try{const t=todayS(),E=(calEvents(t,t)[t]||[]),v=E.filter(e=>e.k==='v').length,o=E.length-v;return v?'сегодня '+v+' '+plural(v,'визит','визита','визитов'):o?'сегодня '+o+' '+plural(o,'дело','дела','дел'):'записи и напоминания';}catch(e){return 'записи и напоминания';}})()]];   /* 4.51: вместо «Сравнения» (оно — из карточки) */
  {const ci=qa.findIndex(x=>x[0]==='calhome');if(ci>=0&&typeof featOn==='function'&&!featOn('cal'))qa.splice(ci,1);}   /* 4.76: календарь — в «обновлениях»; на его месте «Подбор» */
  return accBanner()+`<section class="hhead"><p class="hi">${hi}${(()=>{const n=QZS.name||(ACC&&accMode()==='full'&&ACC.n)||'';return n?', '+esc(n.split(' ')[0]):'';})()} · <button class="lvchip" data-am2="path">${esc(xpInfo().level)}</button></p><h1>KLAPP Pro</h1>
   <button class="hsearch" data-open="search">${I.search}<span>Препарат, актив${BR?' или состояние кожи':', состояние кожи или '+(MO?(MR==='r'?'дистрибьютор':'косметолог'):'клиент')}</span></button></section>
   ${contentBanner()}
   <div class="qgrid">${qa.map(([k,t,ic,sub])=>`<button class="qa" data-${k}>${ic}<b>${t}</b><span>${esc(sub)}</span></button>`).join('')}</div>
   ${offersHTML()}${roleOffer()}
   ${BR?brandToday():MO?mbHomeToday():''}${MO||BR?'':(()=>{const t=[bkCard(),due?`<button class="ocard" data-tab="cab"><span class="tx"><b>Пора напомнить клиентам · ${due}</b><span>У них заканчиваются средства — откройте кабинет</span></span>${I.go}</button>`:'',advCard(),glowBanner(),seasonCard()].join('');return t.trim()?`<div class="grp">Сегодня</div>${t}`:'';})()}
   <div class="grp">Каждый день</div>
   ${factHTML()}${isDemo()?'':'<div class="cbtns factst"><button class="btn ghost sm" data-tipsty="fact">Сделать сторис из факта</button></div>'}
   ${rec.length?`<div class="grp">Недавно смотрели</div><div class="hscroll">${rec.map(p=>`<button class="hcard" data-item="${esc(p._id)}"><span class="hph">${PH[p._id]?`<img src="${PH[p._id]}" alt="" loading="lazy">`:''}</span><b>${p._f==='kit'?'«'+esc(p.sub)+'»':nice(p.name)}</b><span>${esc(p._l.name)}</span></button>`).join('')}</div>`:''}
   ${fv.length?`<div class="grp">Избранное</div>${fv.map(prow).join('')}<div class="cbtns" style="padding-top:8px"><button class="btn ghost sm" data-open="saved">Всё избранное</button></div>`:''}
   <div class="grp">Академия</div>
   <button class="ocard alt" data-tab="academy"><span class="tx"><b>${esc(xpInfo().level)} · ${xpInfo().xp} XP</b><span>${(()=>{try{if(!featOn('cards'))return bg!==null?'Большой тест '+bg+'%':'Тесты, вопрос дня и обучение';const n=fcQueue().length;return (n?n+' '+plural(n,'карточка','карточки','карточек')+' на сегодня':'Карточки на сегодня повторены')+(bg!==null?' · большой тест '+bg+'%':' · большой тест ждёт вас');}catch(e){return 'Тесты, карточки, награды и семинары';}})()}</span></span>${I.go}</button>
   <div class="hfoot"><button data-open="settings">${I.gear}<span>Настройки</span></button><button data-open="help">${I.bulb}<span>Как пользоваться</span></button></div>
   <p class="foot">KLAPP Pro · версия __VER__</p>`;
};
VIEWS.vpick=function(){setTop('Новый визит',true);
  return `<section class="intro" style="padding-bottom:6px"><h1>Чей визит?</h1><p>Выберите клиента или заведите новую карту.</p></section>
  <div class="cbtns"><button class="btn red" data-cnew>${I.plus} Новый клиент</button></div>
  ${CAB.clients.length?`<div class="grp">Клиенты</div>`+CAB.clients.slice().sort((a,b)=>a.name.localeCompare(b.name,'ru')).map(c=>`<button class="row" data-vnew="${c.id}"><span class="tx"><span class="nm">${esc(c.name)}</span><span class="sb">${(c.visits||[]).length} ${plural((c.visits||[]).length,'визит','визита','визитов')}</span></span>${I.go}</button>`).join(''):''}`;};
/* каталог */
VIEWS.catalog=function(s){
  const cs=isDemo()?'lines':(s.cs||'lines');   /* 4.15.5: в пробном режиме — только линии */
  const segs=`<div class="seg stk cseg" role="tablist">${[['lines','Линии'],['act','Активы'],['inci','Состав INCI']].map(([k,l])=>`<button role="tab" aria-selected="${cs===k}" data-cs="${k}">${l}</button>`).join('')}</div>`;
  let body;
  if(cs==='lines') body=VIEWS.lines(s); else body=VIEWS.gloss(Object.assign({},s,{gt:cs==='inci'?'inci':'act',embed:1}));
  setTop('',false);
  return segs+body;
};
/* академия */
VIEWS.academy=function(s){
  s=s||{};const requested=s.am||'tests',am=(!LOYALTY_UI&&requested==='path')?'tests':requested;setTimeout(trnCheckHi,0);
  const learning=['tests','cards','honors','coll'].includes(am);
  let body;
  if(am==='crew'&&typeof teamOk==='function'&&teamOk()) body=VIEWS.crew(s);
  else if(am==='school'&&sklOk()) body=VIEWS.skl(s);
  else if(am==='trainer'&&isTrainer()) body=VIEWS.trainer(s);
  else if(am==='cards') body=VIEWS.cards(Object.assign({},s,{embed:1}));
  else if(am==='honors'||am==='coll') body=`<div class="ahons">${VIEWS.honors({embed:1})}<div id="a-coll" class="ahcoll">${VIEWS.coll(Object.assign({},s,{embed:1}))}</div></div>`;
  else if(am==='path'&&LOYALTY_UI) body=inProgram()?VIEWS.path(s):VIEWS.loyal(s);
  else if(am==='edu'||am==='brand'||am==='author'||am==='team') body=VIEWS.brand(Object.assign({},s,{mode:am,embed:1}));
  else body=VIEWS.tests(s);
  if(state.tab==='academy') setTop('',false); else setTop('Академия',true);
  setTimeout(()=>{document.querySelectorAll('.aseg').forEach(sg=>{const a=sg.querySelector('[aria-selected="true"]');if(a)sg.scrollLeft=Math.max(0,a.offsetLeft-(sg.clientWidth-a.offsetWidth)/2);});},0);
  const main=[['tests','Обучение'],['edu','Семинары'],['brand','О бренде'],...(LOYALTY_UI?[['path',inProgram()?'Мой путь':'Программа лояльности']]:[]),...(isTrainer()?[['trainer','Тренерская']]:[]),...(typeof teamOk==='function'&&teamOk()?[['crew','Команда']]:[]),...(sklOk()?[['school','Школа']]:[]),['author','✦']];
  const segs=`<div class="seg stk aseg aseg-main" role="tablist" aria-label="Разделы Академии">${main.map(([k,l])=>`<button role="tab" aria-selected="${k==='tests'?learning:(am===k||(k==='edu'&&am==='team'))}" data-am="${k}" ${k==='author'?'class="egg" aria-label="От автора"':''}>${l}</button>`).join('')}</div>`;
  if(VIEWS.academy._am!==requested){if(VIEWS.academy._am!==undefined)QDX=null;VIEWS.academy._am=requested;}
  if(!learning)return segs+body;
  const learn=[['tests','Тесты'],...(featOn('cards')?[['cards','Карточки']]:[]),...(featOn('honors')?[['honors','Награды']]:[])];
  const sw=`<div class="calsw learnsw" role="tablist" aria-label="Обучение">${learn.map(([k,l])=>`<button role="tab" aria-selected="${am===k||(k==='honors'&&am==='coll')}" data-am="${k}">${l}</button>`).join('')}</div>`;
  const first=hint('learning','Обучение','Здесь собраны тесты, карточки повторения и награды. Начните с теста по линии — медаль открывается от 75%, засчитывается лучший результат. В карточках «Помню» откладывает повтор, «Не помню» возвращает карточку скорее. Награды и коллекция линий растут вместе с вашими результатами.');
  const qd=am==='tests'?`<div class="qdwrap">${qdHTML()}</div>`:'';
  return segs+first+levelHTML()+sw+body+qd;
};
/* назначить клиенту из карточки */
function assignSheet(pid){let m=document.getElementById('fmtm');if(m)m.remove();m=document.createElement('div');m.id='fmtm';m.className='fmtm';
  m.innerHTML=`<div class="fmtc" role="dialog" aria-label="Назначить клиенту"><b>Назначить клиенту</b>${CAB.clients.length?CAB.clients.slice().sort((a,b)=>a.name.localeCompare(b.name,'ru')).slice(0,30).map(c=>`<button class="btn ghost" data-asg="${c.id}|${esc(pid)}">${esc(c.name)}${inPlan(c,pid)?' · уже назначено':''}</button>`).join(''):'<p class="snote">Клиентов пока нет — заведите карту в кабинете.</p>'}<button class="cx2" data-fmt="x">Отмена</button></div>`;
  document.body.appendChild(m);}
/* поиск: раскладка, транслит, похожие */
const EN='qwertyuiop[]asdfghjkl;\'zxcvbnm,.`', RU='йцукенгшщзхъфывапролджэячсмитьбюё';
const swapLayout=q=>q.split('').map(ch=>{const l=ch.toLowerCase();let i=EN.indexOf(l);if(i>=0)return RU[i];i=RU.indexOf(l);if(i>=0)return EN[i];return ch;}).join('');
const TR=[['shch','щ'],['sch','щ'],['zh','ж'],['kh','х'],['ch','ч'],['sh','ш'],['ya','я'],['yu','ю'],['yo','ё'],['ts','ц'],['ph','ф'],['th','т'],['a','а'],['b','б'],['c','к'],['d','д'],['e','е'],['f','ф'],['g','г'],['h','х'],['i','и'],['j','дж'],['k','к'],['l','л'],['m','м'],['n','н'],['o','о'],['p','п'],['q','к'],['r','р'],['s','с'],['t','т'],['u','у'],['v','в'],['w','в'],['x','кс'],['y','и'],['z','з']];
const translit=q=>{let s=q.toLowerCase();TR.forEach(([a,b])=>{s=s.split(a).join(b);});return s;};
const bigr=s=>{s=' '+norm(s)+' ';const o=new Set();for(let i=0;i<s.length-1;i++)o.add(s.slice(i,i+2));return o;};
function simil(a,b){const A=bigr(a),B=bigr(b);let n=0;A.forEach(x=>{if(B.has(x))n++;});return 2*n/(A.size+B.size||1);}

