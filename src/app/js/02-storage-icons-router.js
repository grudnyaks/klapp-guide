/* ---------- storage (favourites) ---------- */
const LOYALTY_UI=false; /* программа и её ступени скрыты; подписанные данные и внутренняя механика сохраняются */
let favs=[];
try{favs=JSON.parse(localStorage.getItem('klapp-favs')||'[]')||[];}catch(e){favs=[];}
const saveFavs=()=>{try{localStorage.setItem('klapp-favs',JSON.stringify(favs));}catch(e){}};
const isFav=id=>favs.includes(id);

/* ---------- icons ---------- */
const I={
 back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M15 5l-7 7 7 7"/></svg>',
 lines:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 6h3M10 6h10M4 12h3M10 12h10M4 18h3M10 18h10"/></svg>',
 pick:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><rect x="14" y="14" width="6" height="6" fill="currentColor"/></svg>',
 search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg>',
 star:'<svg viewBox="0 0 24 24" stroke-width="1.5"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/></svg>',
 starT:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/></svg>',
 brand:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 20V4h14v16"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>',
 go:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M9 5l7 7-7 7"/></svg>',
 gloss:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="9" cy="9" r="4.5"/><circle cx="16" cy="15.5" r="3.5"/><path d="M12.3 12.2l1.4 1.4"/></svg>',
 tgm:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.5 4.3L2.9 11.5c-1 .4-1 1.6.1 1.9l4.7 1.5 1.8 5.6c.3.8 1.3 1 1.9.4l2.7-2.5 4.8 3.5c.7.5 1.6.1 1.8-.7l3.2-15.2c.2-1-.8-1.8-1.7-1.4zM9.6 14.4l8.6-7.6-6.9 8.8-.3 3-1.4-4.2z"/></svg>',
 team:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="16.5" cy="9" r="2.6"/><path d="M15.6 14.1c2.6-.1 4.4 1.6 4.9 4.9"/></svg>',
 cards:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="4" y="6.5" width="12.5" height="14.5" rx="2"/><path d="M8 3.5h10a2 2 0 0 1 2 2V17"/></svg>',
 edu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2.5 9.5L12 5l9.5 4.5L12 14z"/><path d="M6.5 11.6V16c1.5 1.4 3.4 2 5.5 2s4-.6 5.5-2v-4.4M21.5 9.5V15"/></svg>',
 gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
 bulb:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg>',
 safe:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg>',
 test:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="5" y="4" width="14" height="17"/><path d="M9 3h6v3H9zM8.5 11.5l1.5 1.5 3-3M8.5 17h7"/></svg>',
 home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 11l8-6.5 8 6.5V20h-5v-5.5H9V20H4z" stroke-linejoin="round"/></svg>',
 cab:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="4" y="5" width="16" height="15"/><path d="M9 3v4M15 3v4M4 10h16"/><circle cx="12" cy="15" r="1.6" fill="currentColor"/></svg>',
 bell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5h4"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
 share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 12v6a2 2 0 002 2h10a2 2 0 002-2v-6"/></svg>',
 cam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="9" r="3.6"/><path d="M5 20c1-3.6 3.8-5.4 7-5.4s6 1.8 7 5.4"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 5v14M5 12h14"/></svg>'
};
const TABS=[['home','Главная',I.home],['catalog','Каталог',I.lines],['pick','Подбор',I.pick],['cab','Кабинет',I.cab],['academy','Академия',I.edu]];
const TG='https://t.me/+BtSX6jyKnQVmYzBi';
const tgLine=()=>`<a class="tgline" href="${TG}" target="_blank" rel="noopener">${I.tgm}Сообщество специалистов KLAPP в Telegram<i>→</i></a>`;
const FMT={pro:'Кабинет',kit:'Наборы',home:'Дом'};
const mx=L=>`<span class="mx" aria-label="${['pro','kit','home'].filter(k=>L.fmt[k]).map(k=>FMT[k]).join(', ')}"><s class="${L.fmt.pro?'on':''}"></s><s class="${L.fmt.kit?'on':''}"></s><s class="r ${L.fmt.home?'on':''}"></s></span>`;
const grpName=()=>'KLAPP Skin Care Science';

/* ---------- router ---------- */
/* 4.11: история без «проигрывания всего сценария».
   _d — глубина от корня (0 — Главная). Вкладка открывается с чистого листа: история откатывается к корню, поверх — корень вкладки (_d:1).
   «Назад» из корня вкладки — на Главную, с Главной — выход. Препарат → препарат, линия → линия, актив → актив не копят шаги. */
let state={tab:'home',view:'home',_d:0}; let scrolls={}; let NAVQ=null;
const SAME_KIND=new Set(['item','line','gitem','cmp']);
function go(s,replace){
  scrolls[JSON.stringify(state)]=main.scrollTop;
  const prev=state;
  state=Object.assign({tab:prev.tab},s);
  const keep=state._keep;delete state._keep;
  if(!replace&&!keep&&SAME_KIND.has(state.view)&&prev.view===state.view&&state.tab===prev.tab) replace=true;
  state._d=replace?(prev._d||0):(prev._d||0)+1;
  if(replace) history.replaceState(state,''); else history.pushState(state,'');
  render(true);
}
function tabGo(t){
  const d=(history.state&&history.state._d)||0, tgt={tab:t,view:t,_d:t==='home'?0:1};
  if(d===0){scrolls[JSON.stringify(state)]=main.scrollTop;if(t==='home'){state=tgt;history.replaceState(state,'');}else{state=tgt;history.pushState(state,'');}render(true);return;}
  NAVQ=tgt;history.go(-d);
}
window.addEventListener('popstate',e=>{
  if(typeof ovlPop==='function'&&ovlPop(e)) return;          /* сначала закрываем открытое окно */
  if(NAVQ&&e.state&&!(e.state._d>0)){const t=NAVQ;NAVQ=null;scrolls[JSON.stringify(state)]=main.scrollTop;state=t;if(t.view==='home')history.replaceState(t,'');else history.pushState(t,'');render(true);return;}
  if(e.state){scrolls[JSON.stringify(state)]=main.scrollTop;state=e.state;render(false);} });
history.replaceState(state,'');

function setTop(title,back,extra){
  const icons=`<div class="icons"><button data-open="search" aria-label="Поиск">${I.search}</button><button data-open="saved" aria-label="Избранное">${I.starT}</button><button data-open="settings" aria-label="Настройки">${I.gear}</button></div>`;
  top.innerHTML=(back?`<button class="back" aria-label="Назад" data-back>${I.back}</button><div class="ttl">${esc(title)}</div>`:`<div class="brand"><b>KLAPP</b>${(typeof VIEWAS!=='undefined'&&VIEWAS&&typeof vaShort==='function')?`<button id="vabar" class="vachip" data-vachip aria-label="Смотрю как: ${esc(vaName())}. Сменить роль">как: ${esc(vaShort())} ▾</button>`:'<span>skin care science</span>'}</div>`)+(extra||(back?'':icons));
}
let GLOW_ON=false,SWIPE_DIR=0;
/* 4.41: типографика экрана — неразрывный пробел после коротких предлогов и союзов, чтобы они не висели в конце строки */
const NBSP_RE=/(^|[\s(«"„—–])((?:[вВкКсСуУоОиИаАяЯ]|во|Во|ко|Ко|со|Со|на|На|по|По|за|За|из|Из|от|От|до|До|не|Не|ни|Ни|но|Но|об|Об|для|Для|без|Без|под|Под|над|Над|при|При|про|Про)) +/g;
/* 4.58: ещё правила, чтобы на строке не оставались одиночные буквы и короткие слова (решение 21.11):
   число + ₽/%/мл/г/шт./дн. и т. п.; одиночная буква или цифра после слова («витамина C», «G 2%»); тире не начинает строку;
   частицы же/ли/бы; короткое (до 3 букв) последнее слово фразы держится за предыдущее («…их.») */
const typoGlue=v=>v
  .replace(/(\d) (?=(₽|%|руб\.?|мл|г|кг|л|шт\.?|дн\.?|дней|дня|день|мин\.?|ч|лет|года?|раз|×|x)(?=$|[\s.,;:!?)»]))/g,'$1\u00a0')
  .replace(/(\S) (?=[A-Z0-9][%®™)]*(?:$|[\s.,;:!?)»]))/g,'$1\u00a0')   /* только латинская заглавная или цифра: «витамина C», «G 2%»; русские «с», «и» держатся за следующее слово */
  .replace(/ (?=[—–] )/g,'\u00a0')
  .replace(/ (?=(же|ли|бы|ль)(?:$|[\s.,;:!?)»]))/g,'\u00a0')
  .replace(/ (?=[^\s]{1,3}[.!?…»)]*\s*$)/,'\u00a0');
function typoNbsp(root){try{if(!root||root.nodeType!==1)return;if(root.closest&&root.closest('textarea,script,style,code,pre,[contenteditable]'))return;
  const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentNode;return p&&/^(TEXTAREA|SCRIPT|STYLE|CODE|PRE|OPTION)$/.test(p.nodeName)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}});
  let n;while((n=tw.nextNode())){const v=n.nodeValue;if(v.length>3&&v.indexOf(' ')>=0){const w=typoGlue(v.replace(NBSP_RE,'$1$2 ').replace(NBSP_RE,'$1$2 '));if(w!==v)n.nodeValue=w;}}}catch(e){}}
try{new MutationObserver(ms=>{for(const m of ms)for(const a of m.addedNodes)if(a.nodeType===1)typoNbsp(a);}).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}
function render(fresh){
  try{featApply();}catch(e){}
  const due=cabDueCount();
  const curTab=TABMAP[state.tab]||state.tab;
  if(fresh!==false){try{statTab(state.view||curTab);}catch(e){}}
  const th=TABS.map(([k,l,ic])=>`<button data-tab="${k}" ${curTab===k?'aria-current="page"':''}>${ic}${k==='cab'&&due?`<i class="b">${due}</i>`:''}${k==='academy'&&!(DQ.days&&DQ.days[todayS()])?'<i class="b dot"></i>':''}<span>${l}</span><i></i></button>`).join('');
  if(render._tabs!==th){tabsEl.innerHTML=th;render._tabs=th;}   /* 4.21: панель вкладок — только при изменении */
  if(state.view!=='run'&&typeof RUN!=='undefined'&&RUN){clearInterval(RUN.tm);RUN=null;wakeOff();}
  const key=JSON.stringify(state), same=!fresh&&render._last===key, keepY=main.scrollTop;
  const v=(isDemo()&&!DEMO_VIEWS.has(state.view))?VIEWS.locked:(VIEWS[state.view]||VIEWS.lines); GLOW_ON=false; {const h=v(state); if(fresh||h!==render._html||!main.firstChild){main.innerHTML=h;render._html=h;}} glowMode(GLOW_ON);   /* 4.21: тот же экран не перерисовываем */
  {const sg=main.querySelector('.seg.stk');main.style.setProperty('--segh',sg?sg.offsetHeight+'px':'0px');
   main.classList.remove('sw-l','sw-r');if(SWIPE_DIR){void main.offsetWidth;main.classList.add(SWIPE_DIR>0?'sw-l':'sw-r');SWIPE_DIR=0;}}
  main.scrollTop=same?keepY:((!fresh&&scrolls[key])?scrolls[key]:0);
  render._last=key;
  if(state.view==='qres') requestAnimationFrame(animateResult);
  cmpBar();
  if(state.view==='csearch'&&fresh){const ci=$('#csq');if(ci&&!state.q)setTimeout(()=>ci.focus(),60);}
  if(state.view==='search'){const inp=$('#q'); if(inp&&fresh&&!state.q){setTimeout(()=>inp.focus(),60);} }
}

