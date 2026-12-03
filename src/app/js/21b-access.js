/* ---------- 4.12: доступ по коду ----------
   Код выдаёт администратор (генератор кодов с закрытым ключом — только у него, в репозитории ключа НЕТ).
   Формат: KP1.<данные base64url>.<подпись ECDSA P-256 / SHA-256, 64 байта = 86 знаков base64url>
   Данные: {v:1,k:'s1',i:'номер',n:'имя',s:'салон',d:'выдан',e:'действует до'} — подпись ставится на строку «KP1.<данные>».
   Режимы: full — действующий код; grace — переходный период для тех, кто пользовался до 4.12 (30 дней); demo — без кода:
   только просмотр каталога (DEMO_VIEWS), любые действия (кнопки вне DEMO_KEYS) закрыты окном «Доступно по коду».
   Стоп-лист: D.revoked (номера кодов) — из листа «Доступы» Google-таблицы, приходит с обновлением базы.
   Защита от перевода даты назад: klapp-maxd — самая поздняя дата, которую видело приложение. */
const ACC_KEYS={s1:{x:'dSyrN0JW1la_NBqWsO0VQb_c2GZxaPquZ3ZQHt3u9YQ',y:'mdAf6ZHpOkAR9BuCY8-plsaOwub7sRsB-HwAZoZTPLQ'}};
const ACC_REV=new Set(((D&&D.revoked)||[]).map(String));
const ACC_GRACE=30,ACC_WARN=14,ACC_TERMS='1';
const ACC_RE=/KP1\.([A-Za-z0-9_-]{8,900})\.([A-Za-z0-9_-]{86})/;
const DEMO_VIEWS=new Set(['catalog','lines','line','item','search','spec','step','settings','help','locked']);   /* 4.15.5: без энциклопедии активов и INCI */
const DEMO_KEYS=new Set(['back','cs','cs2','hint','hintbox','item','jump','line','lineh','seg','tab','anch','step','spec','mode','q','scht','thm','uiset','uihue','fsz']);
let ACC=LS('klapp-acc',null);
/* 4.68: поля доступа — из самого кода (подпись проверяется ниже, асинхронно) */
if(ACC&&ACC.c){try{const m=ACC_RE.exec(String(ACC.c));let b=m?m[1].replace(/-/g,'+').replace(/_/g,'/'):'';while(b.length%4)b+='=';const p=m&&JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b),ch=>ch.charCodeAt(0))));ACC=p&&p.i?accFromP(p,ACC.c,ACC.t):null;}catch(e){ACC=null;}if(!ACC)try{localStorage.removeItem('klapp-acc');}catch(e){}}
else if(ACC){ACC=null;try{localStorage.removeItem('klapp-acc');}catch(e){}}
/* 4.41: куратор — «Смотреть как»: приложение ведёт себя как у выбранной роли (в памяти, код не меняется); у менеджерских ролей — свои демо-базы */
const VIEWAS_L=[['c','Косметолог'],['cp','В программе'],['m','Менеджер'],['p','Партнёр'],['r','Региональный'],['b','Бренд-менеджер'],['t','Тренер']];
let ACC0=ACC,VIEWAS=null;
/* 4.42: бренд-менеджер тоже «смотрит как», но только косметолог и косметолог в программе */
const VIEWAS_B=[['c','Косметолог'],['cp','В программе']];
const vaList=()=>ACC0&&ACC0.r==='b'?VIEWAS_B:VIEWAS_L;
(()=>{try{const v=LS('klapp-viewas',null);if(ACC&&(ACC.r==='k'||ACC.r==='b')&&v&&vaList().some(x=>x[0]===v.r)){VIEWAS={r:v.r,st:v.r==='cp'?(+v.st>=1&&+v.st<=4?+v.st:2):0,rg:v.r==='cp'&&+v.rg===1?1:0};if(VIEWAS.rg&&VIEWAS.st<2)VIEWAS.st=2;
  ACC=Object.assign({},ACC,{r:v.r==='cp'?'c':v.r,st:v.r==='cp'?VIEWAS.st:v.r==='c'?0:ACC.st,rg:VIEWAS.rg,np:v.r==='c'?1:0,tr:v.r==='t'?1:0});}
  else if(v)localStorage.removeItem('klapp-viewas');}catch(e){}})();
const isCuratorReal=()=>!!(ACC0&&ACC0.r==='k'&&ACC&&ACC.c===ACC0.c);
const isViewerReal=()=>!!(ACC0&&(ACC0.r==='k'||ACC0.r==='b')&&ACC&&ACC.c===ACC0.c);
function viewAs(r,st,rg){try{if(!r)localStorage.removeItem('klapp-viewas');else LSset('klapp-viewas',{r,st:st||0,rg:r==='cp'&&+rg===1?1:0});}catch(e){}location.reload();}
/* 4.84: куратор и бренд-менеджер могут смотреть общую и региональную программы; rg живёт только в предпросмотре, код не меняется */
const vaIsReg=()=>!!(VIEWAS&&VIEWAS.r==='cp'&&VIEWAS.rg===1);
const vaOpts=()=>{const cur=VIEWAS?VIEWAS.r:'',reg=vaIsReg(),st=VIEWAS&&VIEWAS.r==='cp'?(+VIEWAS.st||2):0,L=vaList().filter(x=>x[0]!=='cp'),stages=reg?[2,3,4]:[1,2,3,4];
  return `<div class="vas" role="group" aria-label="Смотреть как">${[['',ACC0.r==='b'?'Бренд-менеджер':'Куратор'],...L].map(([k,n])=>`<button data-viewas="${k||'-'}" aria-pressed="${cur===k}">${n}</button>`).join('')}</div>
   <div class="vas vast" role="group" aria-label="Программа косметолога"><span>Программа:</span>${[['0','Общая'],['1','Региональная']].map(([k,n])=>`<button data-viewprog="${k}" aria-pressed="${cur==='cp'&&reg===(k==='1')}">${n}</button>`).join('')}</div>
   <div class="vas vast" role="group" aria-label="Ступень выбранной программы"><span>Ступень:</span>${stages.map(i=>`<button data-viewst="${i}" aria-pressed="${st===i}">${['I','II','III','IV'][i-1]}</button>`).join('')}</div>`;};
const vaSeg=()=>{if(!isViewerReal())return '';return `<details class="vaw"><summary class="vak">Смотреть как · <b>${esc(VIEWAS?vaName():(ACC0.r==='b'?'Бренд-менеджер':'Куратор'))}</b></summary>${vaOpts()}</details>`;};
function vaSheet(){sheet(`<b>Смотреть как</b>${vaOpts()}<button class="cx2" data-sheetx>Закрыть</button>`);}
/* 4.46: роль «смотрю как» — в шапке вместо «skin care science», ничего не закрывает */
const vaShort=()=>{if(!VIEWAS)return '';if(VIEWAS.r==='cp')return (vaIsReg()?'Регион':'В программе')+' · '+['I','II','III','IV'][(+VIEWAS.st||2)-1];const n=(vaList().find(x=>x[0]===VIEWAS.r)||[])[1]||'';return n.replace('Региональный','Регион. менеджер');};
const vaName=()=>{if(!VIEWAS)return '';const n=(vaList().find(x=>x[0]===VIEWAS.r)||[])[1]||'';return n+(VIEWAS.r==='cp'?(vaIsReg()?' · региональная':'')+' · ступень '+['I','II','III','IV'][(+VIEWAS.st||2)-1]:'');};
function vaBar(){return;if(!VIEWAS||!isViewerReal()||document.getElementById('vabar'))return;const n=(vaList().find(x=>x[0]===VIEWAS.r)||[])[1]||'';const b=document.createElement('button');b.id='vabar';b.dataset.viewas='-';
  b.innerHTML=`Вы смотрите как: <b>${esc(n)}${VIEWAS.r==='cp'?' · ступень '+['I','II','III','IV'][(+VIEWAS.st||2)-1]:''}</b> · вернуться`;document.body.appendChild(b);}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-viewas],[data-viewprog],[data-viewst],[data-vachip]');if(!b)return;e.stopPropagation();e.preventDefault();
  if('vachip' in b.dataset){vaSheet();return;}
  if(b.dataset.viewprog){viewAs('cp',2,b.dataset.viewprog);return;}
  if(b.dataset.viewst){viewAs('cp',+b.dataset.viewst,vaIsReg()?1:0);return;}const r=b.dataset.viewas;viewAs(r==='-'?'':r,r==='cp'?2:0);},true);
if(document.readyState!=='loading')setTimeout(vaBar,0);else document.addEventListener('DOMContentLoaded',vaBar);
/* строки из памяти: и в JSON-кавычках, и без (проверки пишут без) */
const accGet=k=>{try{const v=localStorage.getItem(k);if(v==null)return '';try{const j=JSON.parse(v);return j==null?'':String(j);}catch(e){return v;}}catch(e){return '';}};
const accB64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;};
const accDate=s=>s?s.slice(8,10)+'.'+s.slice(5,7)+'.'+s.slice(0,4):'';
/* VIP-код: срок 9999-12-31 = бессрочно */
const accUntil=e=>e&&e>='9999'?'бессрочно':'до '+accDate(e);
function accToday(){const t=todayS(),m=LS('klapp-maxd','');const r=m&&m>t?m:t;if(r!==m)LSset('klapp-maxd',r);return r;}
/* проверка кода: {ok, p (данные), why} */
async function accVerify(text){
  const m=ACC_RE.exec(String(text||'').replace(/\s+/g,''));
  if(!m)return {ok:false,why:'Код не найден. Скопируйте сообщение куратора целиком или только код — он начинается с «KP1.»'};
  let p;try{p=JSON.parse(new TextDecoder().decode(accB64(m[1])));}catch(e){return {ok:false,why:'Код повреждён — скопируйте его ещё раз.'};}
  const K=ACC_KEYS[p&&p.k];if(!K)return {ok:false,why:'Код выдан для другой версии приложения или отключён. Обратитесь к куратору KLAPP.'};
  if(!(window.crypto&&crypto.subtle))return {ok:false,soft:true,why:'Телефон не может проверить код: обновите браузер или Android System WebView и попробуйте снова.'};
  try{const key=await crypto.subtle.importKey('jwk',{kty:'EC',crv:'P-256',x:K.x,y:K.y,ext:true},{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
    const good=await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,accB64(m[2]),new TextEncoder().encode('KP1.'+m[1]));
    if(!good)return {ok:false,why:'Код не подходит. Проверьте, что скопировали его полностью, или попросите новый.'};}
  catch(e){return {ok:false,soft:true,why:'Не удалось проверить код на этом телефоне. Попробуйте ещё раз.'};}
  if(!p.i||!p.e||!/^\d{4}-\d\d-\d\d$/.test(p.e))return {ok:false,why:'Код повреждён — попросите новый.'};
  if(ACC_REV.has(String(p.i)))return {ok:false,why:'Этот код отключён. Обратитесь к куратору KLAPP.'};
  if(p.e<accToday())return {ok:false,why:`Срок этого кода закончился ${accDate(p.e)}. Попросите новый у куратора.`};
  return {ok:true,p,c:'KP1.'+m[1]+'.'+m[2]};
}
function accMode(){const t=accToday();
  if(ACC&&ACC.e&&ACC_KEYS[ACC.k]&&!ACC_REV.has(String(ACC.i))&&t<=ACC.e)return 'full';
  const g=accGet('klapp-grace');if(g&&t<=g)return 'grace';
  return 'demo';}
function isDemo(){try{return accMode()==='demo';}catch(e){return false;}}
const accLeft=()=>ACC&&ACC.e?Math.round((Date.parse(ACC.e)-Date.parse(accToday()))/864e5):0;
const accWho=()=>ACC?[ACC.n,ACC.s].filter(Boolean).join(', '):'';
/* 4.22: роли доступа (поле r в коде): c — косметолог, m — менеджер, t — тренер, p — партнёр, k — куратор.
   Старые коды без r: tr=1 → тренер, иначе косметолог. Участие в программе лояльности — ступень st 1–4 (st 0 — не участвует;
   в кодах до 4.22 ступень была всегда, поэтому их владельцы — в программе). */
const ROLES={c:{n:'Косметолог',t:''},m:{n:'Менеджер',t:'менеджер KLAPP'},t:{n:'Тренер',t:'тренер KLAPP'},p:{n:'Партнёр',t:'партнёр KLAPP'},k:{n:'Куратор',t:'куратор KLAPP Pro'},r:{n:'Региональный менеджер',t:'региональный менеджер KLAPP'},b:{n:'Бренд-менеджер',t:'бренд-менеджер KLAPP'}};
function accRole(){try{if(!(ACC&&accMode()==='full'))return '';const r=ACC.r||(+ACC.tr===1?'t':'c');return ROLES[r]?r:'c';}catch(e){return '';}}
const inProgram=()=>{const r=accRole();return !!r&&(+ACC.st>=1&&+ACC.st<=4||+ACC.np!==1);};   /* np=1 — код выдан явно «не участвует»; старые коды без ступени — в программе, «не присвоена» */
const canSharePro=()=>'mtpkrb'.includes(accRole()||'x');
const isBrand=()=>accRole()==='b';
const signWho=()=>({m:'менеджер',r:'менеджер',p:'партнёр',t:'тренер',b:'бренд-менеджер'})[accRole()]||'косметолог';   /* 4.30: подпись на карточках и сторис по роли */
/* 4.59: подпись роли — «Ваш косметолог»; у сотрудников и партнёров — с маркой: «Ваш менеджер KLAPP» (решение 21.11) */
const signRole=()=>{const w=signWho();return 'Ваш '+w+(w==='косметолог'?'':' KLAPP');};
const isCurator=()=>accRole()==='k';
const roleTitle=()=>{const r=accRole();return r?ROLES[r].t:'';};
/* подпись куратора — своя, редактируется в Настройках */
const curSign=()=>isCurator()?String(LS('klapp-sign','')||'').trim().slice(0,80):'';
/* подпись на бланках и в заказе */
/* 4.15.6: подпись для менеджера (заказ, отчёты): «Мария Петрова, эксперт, код доступа №K7M2QX» — ступень всегда, даже «новичок» */
function mgrSign(){const nm=((ACC&&ACC.n)||QZS.name||'').trim()+(ACC&&ACC.s?` (${ACC.s})`:'');
  if(!(ACC&&accMode()==='full'))return nm;
  let st='ступень не присвоена';try{const s=stepNow();if(s.set)st=s.n.toLowerCase();}catch(e){}
  if(curSign())return [nm,curSign(),'код доступа №'+ACC.i].filter(Boolean).join(', ');
  return [nm,inProgram()?st:'',roleTitle(),'код доступа №'+ACC.i].filter(Boolean).join(', ');}
const accTag=()=>ACC&&accMode()==='full'?`${accWho()}${curSign()?' · '+curSign():roleTitle()?' · '+roleTitle():inProgram()&&+ACC.st>=2?' · '+stepNow().n+' KLAPP':''} · код №${ACC.i}`:'';   /* 4.22: подпись по роли */   /* 4.14: ступень программы — с «Специалиста» */
/* первый запуск 4.12: тем, кто уже пользовался приложением, — переходный период */
(function(){if(accGet('klapp-acc-init'))return;const t=todayS();LSset('klapp-acc-init',t);
  let old=false;try{old=!!localStorage.getItem('klapp-onb')||!!localStorage.getItem('klapp-cab-v1')||!!localStorage.getItem('klapp-quiz-v1');}catch(e){}
  if(old&&!ACC){const d=new Date(Date.parse(t)+ACC_GRACE*864e5);LSset('klapp-grace',iso(d));}})();
/* сохранённый код перепроверяем при каждом запуске (вдруг правили память вручную) */
/* 4.68: роль, ступень, срок и имя — всегда из самого кода, а не из сохранённой записи: правка памяти браузера (роль «куратор» при коде косметолога) не даёт прав */
function accFromP(p,c,t){return {c,k:p.k,i:String(p.i),n:p.n||'',s:p.s||'',d:p.d||'',e:p.e,t:t||todayS(),st:+p.st>=1&&+p.st<=4?+p.st:0,rg:+p.rg===1?1:0,tr:+p.tr===1?1:0,ml:typeof p.ml==='string'&&/^https:\/\//.test(p.ml)?p.ml.slice(0,300):'',r:/^[cmtpkrb]$/.test(p.r||'')?p.r:'',np:p.st===0?1:0,pr:+p.pr===1?1:0};}
if(ACC&&ACC.c)accVerify(ACC.c).then(r=>{if(!r.ok&&!r.soft){ACC=null;LSset('klapp-acc',null);render(false);}}).catch(()=>{});

/* ---------- экраны ---------- */
const ACC_TERMS_HTML=`<ol class="accterms">
<li><b>KLAPP Pro — приложение, открывающее новые горизонты в работе с KLAPP.</b> Полный доступ открывается персональным кодом, который выдаёт куратор KLAPP на ограниченный срок. Без кода доступен только просмотр каталога.</li>
<li><b>Код личный.</b> Его нельзя передавать другим людям. Имя и салон из кода показываются в приложении и на документах, которые оно создаёт.</li>
<li><b>Карточки и сторис — для ваших клиентов и соцсетей.</b> Рекомендации, сторис, памятки, схемы и итоги визита, которые создаёт приложение, можно отправлять клиентам и публиковать у себя — для этого они и сделаны. Нельзя выкладывать и передавать третьим лицам сами материалы приложения целиком: каталог, протоколы, тесты, разборы составов. Ссылкой на приложение (gru-pro.ru) можно делиться с коллегами: полный доступ им откроет только личный код от куратора KLAPP.</li>
<li><b>Сведения о препаратах справочные</b> и не заменяют инструкцию производителя и решение специалиста. Противопоказания проверяйте перед назначением.</li>
<li><b>Данные клиентов хранятся только на вашем телефоне</b> и уходят из него только по вашему действию (отправка, резервная копия). Согласие клиента на обработку персональных данных (152-ФЗ) оформляйте сами — бланк есть в карточке клиента.</li>
<li><b>Доступ может быть прекращён</b> при нарушении этих условий или окончании сотрудничества.</li></ol>`;
function accOverlay(){let o=document.getElementById('acc');if(o)o.remove();o=document.createElement('div');o.id='acc';o.className='onb accov';document.body.appendChild(o);return o;}
function accClose(){const o=document.getElementById('acc');if(o){o.classList.add('out');setTimeout(()=>o.remove(),300);}}
function accTerms(next){const o=accOverlay();
  o.innerHTML=`<div class="onbin" role="dialog" aria-label="Условия использования"><div class="accsc"><h2>Условия использования</h2>${ACC_TERMS_HTML}</div>
    <div class="onbbtns"><button class="btn red" data-accterms>Принимаю</button></div></div>`;
  o.querySelector('[data-accterms]').onclick=()=>{LSset('klapp-terms',ACC_TERMS);accClose();setTimeout(next,320);};}
/* экран кода. after — что делать после (активация или «позже») */
function accCodeScreen(after,why){const o=accOverlay(),m=accMode();
  const exp=ACC&&ACC.e&&accToday()>ACC.e,rev=ACC&&ACC_REV.has(String(ACC.i));
  const lead=why||(rev?'Ваш код отключён. Обратитесь к куратору KLAPP за новым.':exp?(ACC.pr?`Пробный доступ закончился ${accDate(ACC.e)}. Чтобы продолжить, запросите персональный код.`:`Срок вашего кода закончился ${accDate(ACC.e)}. Попросите новый у куратора KLAPP.`)
    :m==='grace'?`До ${accDate(accGet('klapp-grace'))} приложение работает как раньше. Чтобы не потерять доступ, введите код от куратора KLAPP.`
    :'Полный доступ открывается персональным кодом. Его выдаёт ваш куратор KLAPP.');
  o.innerHTML=`<div class="onbin" role="dialog" aria-label="Код доступа"><h2 class="acch">Код доступа</h2><p>${esc(lead)}</p>
    <ol class="accsteps"><li>Скопируйте сообщение куратора с кодом целиком.</li><li>Нажмите на поле ниже и удерживайте палец — выберите «Вставить».</li></ol>
    <textarea id="acccode" class="onbin2 acccode" rows="3" placeholder="Нажмите и удерживайте, чтобы вставить" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea>
    <p class="accerr" id="accerr" role="alert"></p>
    <div class="onbbtns"><button class="btn red" data-accok>Открыть доступ</button>
    <button class="btn" data-accreq>Запросить код</button>
    <button class="btn ghost" data-acclater>${m==='grace'?'Позже':ACC&&m==='full'?'Отмена':'Пробный режим — только каталог'}</button></div></div>`;
  const ta=o.querySelector('#acccode'),er=o.querySelector('#accerr');let busy=false;
  const tryIt=async()=>{if(busy)return;busy=true;const b=o.querySelector('[data-accok]');b.disabled=true;er.textContent='Проверяю…';const r=await accVerify(ta.value);b.disabled=false;busy=false;
    if(!r.ok){er.textContent=r.why;buzz(20);return;}
    ACC=accFromP(r.p,r.c,todayS());LSset('klapp-acc',ACC);LSset('klapp-grace','');
    ACC0=ACC;VIEWAS=null;try{localStorage.removeItem('klapp-viewas');}catch(e){}const vb=document.getElementById('vabar');if(vb)vb.remove();
    er.textContent='';ta.blur();accClose();toast(`Доступ открыт ${accUntil(ACC.e)}`);buzz(12);
    render(false);accWarn(()=>{if(after)setTimeout(()=>after(true),350);else if(!LS('klapp-onb',''))setTimeout(onbShow,350);else trnCheckHi();});};
  o.querySelector('[data-accok]').onclick=tryIt;
  o.querySelector('[data-accreq]').onclick=()=>accReqScreen(()=>accCodeScreen(after,why));
  /* вставили текст с кодом — проверяем сразу, без лишней кнопки */
  ta.addEventListener('input',()=>{er.textContent='';if(ACC_RE.test(ta.value.replace(/\s+/g,'')))tryIt();});
  o.querySelector('[data-acclater]').onclick=()=>{LSset('klapp-acc-asked',todayS());accClose();render(false);if(after)after(false);};}
/* при запуске: условия → (без кода) экран кода. Возвращает true, если показали экран */
function accStart(next){
  if(accGet('klapp-terms')!==ACC_TERMS){accTerms(()=>{if(!accStart(next)&&next)next();});return true;}
  const m=accMode();
  const ask=m==='demo'&&accGet('klapp-acc-asked')!==todayS();          /* без кода — экран кода не чаще раза в день */
  if(ask){accCodeScreen(()=>next&&next());return true;}
  return false;}
/* окно «Доступно по коду» на закрытые действия */
function accLockSheet(){let m=document.getElementById('fmtm');if(m)m.remove();m=document.createElement('div');m.id='fmtm';m.className='fmtm accm';
  m.innerHTML=`<div class="fmtc" role="dialog" aria-label="Доступно по коду"><b>Доступно по коду доступа</b>
    <p class="snote" style="margin:4px 0 10px">В пробном режиме открыты только линии и карточки препаратов. Состав INCI, энциклопедия активов, кабинет, подбор, заказ, тесты, протоколы и отправка клиентам открываются кодом от куратора KLAPP.</p>
    <button class="btn red" data-accgo>Ввести код</button><button class="btn ghost" data-fmt="x">Закрыть</button></div>`;
  document.body.appendChild(m);}
/* пробный режим: всё, что не просмотр каталога, — через окно «Доступно по коду» */
document.addEventListener('click',e=>{
  const b=e.target.closest('button,[data-line],.il[data-c],[data-qstart],[data-fcflip],a[href]');if(!b)return;
  if(b.closest('#acc,#onb'))return;
  const d=b.dataset;
  if('accgo' in d){e.preventDefault();e.stopImmediatePropagation();ovlThen(()=>accCodeScreen());return;}
  if('accterms2' in d){e.preventDefault();e.stopImmediatePropagation();accTermsView();return;}
  if(!isDemo())return;
  if(b.closest('.accm'))return;
  if(d.open&&(d.open==='search'||d.open==='settings'||d.open==='help'))return;
  if(d.fmt==='x')return;
  const ks=Object.keys(d);
  if((d.cs&&d.cs!=='lines')||(d.cs2&&d.cs2!=='lines')){e.preventDefault();e.stopImmediatePropagation();accLockSheet();return;}   /* Активы и Состав INCI — по коду */
  if(ks.every(k=>DEMO_KEYS.has(k)))return;
  e.preventDefault();e.stopImmediatePropagation();accLockSheet();},true);
function accTermsView(){let m=document.getElementById('fmtm');if(m)m.remove();m=document.createElement('div');m.id='fmtm';m.className='fmtm accm';
  m.innerHTML=`<div class="fmtc" role="dialog" aria-label="Условия использования"><b>Условия использования</b>${ACC_TERMS_HTML}<button class="btn ghost" data-fmt="x">Закрыть</button></div>`;
  document.body.appendChild(m);}
/* плашка на главной и в настройках: переходный период / скоро конец срока / пробный режим */
function accBanner(){const m=accMode();
  if(m==='grace')return `<div class="accbn"><span><b>Нужен код доступа</b>До ${accDate(accGet('klapp-grace'))} всё работает как раньше. Потом без кода откроется только каталог — попросите код у куратора KLAPP.</span><button class="btn sm red" data-accgo>Ввести код</button></div>`;
  if(m==='full'&&ACC.pr){const n=accLeft();return `<div class="accbn"><span><b>Пробный доступ · ${n<1?'последний день':'ещё '+n+' '+plural(n,'день','дня','дней')}</b>Всё открыто, как с персональным кодом. ${n<=1?'Завтра откроется только каталог — запросите код сейчас.':'Чтобы не прерываться, запросите персональный код.'}</span><button class="btn sm red" data-accreq>Запросить код</button></div>`;}
  if(m==='full'&&accLeft()<=ACC_WARN)return `<div class="accbn"><span><b>Доступ до ${accDate(ACC.e)}</b>Осталось ${accLeft()} ${plural(accLeft(),'день','дня','дней')}. Попросите новый код у куратора KLAPP.</span><button class="btn sm red" data-accgo>Ввести код</button></div>`;
  return '';}
/* страница вместо закрытого раздела в пробном режиме */
VIEWS.locked=function(s){const home=!s||s.view==='home';setTop(home?'':'Доступно по коду',!home);
  const exp=ACC&&ACC.e&&accToday()>ACC.e,rev=ACC&&ACC_REV.has(String(ACC.i));
  return `<section class="intro acclock"><p class="kick">Пробный режим</p><h1>${home?'KLAPP Pro':'Этот раздел открывается кодом'}</h1>
    <p>${rev?'Ваш код доступа отключён. ':exp?`Срок вашего кода закончился ${accDate(ACC.e)}. `:''}Без кода доступа можно смотреть каталог: линии, карточки препаратов и наборов. Всё остальное открывается персональным кодом от куратора KLAPP.</p></section>
    <div class="acccta"><button class="btn red" data-accgo>Ввести код доступа</button><button class="btn" data-accreq>Запросить код</button><button class="btn ghost" data-tab="catalog">Открыть каталог</button></div>
    <div class="grp">С кодом откроются</div>
    <ul class="accl"><li>Кабинет: карты клиентов, визиты, курсы и напоминания</li><li>Подбор ухода и схемы для клиента</li><li>Заказ менеджеру и сравнение</li><li>Протоколы, процедуры и бланки для клиентов</li><li>Академия: тесты, карточки, семинары, награды</li></ul>
    <p class="snote" style="padding:0 20px">Код выдаёт ваш куратор KLAPP. <button class="lnk" data-accterms2>Условия использования</button></p>`;};
/* блок в настройках */
function accSettings(){const m=accMode(),sn=m==='full'?stepNow():null;
  const row=m==='full'?`<div class="accst"><b>${esc(accWho())||'Код доступа'}${accRole()!=='c'?' · '+esc(ROLES[accRole()].n.toLowerCase()):ACC.rg===1?' · регион':''}</b><span>${sn.set?'Ступень «'+esc(sn.n)+'» · действует':ACC.pr?'Пробный доступ':'Действует'} ${accUntil(ACC.e)} · код №${esc(ACC.i)}</span></div>${isCurator()?`<p class="vh" style="padding:10px 20px 0">Подпись на бланках и в заказе</p><input id="cursign" class="vsel" style="margin:4px 20px 0;width:calc(100% - 40px)" maxlength="80" placeholder="куратор KLAPP Pro" value="${esc(curSign())}"><p class="snote" style="padding:4px 20px 0">Пусто — будет «куратор KLAPP Pro».</p>`:''}`
    :m==='grace'?`<div class="accst"><b>Переходный период</b><span>До ${accDate(accGet('klapp-grace'))} — без кода. Попросите код у куратора KLAPP.</span></div>`
    :`<div class="accst"><b>Пробный режим</b><span>Открыты только линии и карточки препаратов.</span></div>`;
  return `<div class="grp">Доступ</div>${row}<button class="row" data-accgo><span class="tx"><span class="nm">${m==='full'?'Ввести новый код':'Ввести код доступа'}</span><span class="sb">Код выдаёт куратор KLAPP</span></span>${I.go}</button>
    ${m!=='full'||ACC.pr?`<button class="row" data-accreq><span class="tx"><span class="nm">Запросить код</span><span class="sb">Шаблон и чат куратора в Telegram</span></span>${I.go}</button>`:''}
    <button class="row" data-accterms2><span class="tx"><span class="nm">Условия использования</span></span>${I.go}</button>`;}
window.__klappAcc={role:accRole,program:()=>inProgram(),mode:accMode,verify:t=>accVerify(t),get:()=>ACC,rev:()=>[...ACC_REV],tag:()=>accTag(),sign:()=>mgrSign(),order:()=>orderText()};

/* 4.22: подпись куратора сохраняется при вводе */
document.addEventListener('change',e=>{if(e.target&&e.target.id==='cursign'){LSset('klapp-sign',e.target.value.trim().slice(0,80));toast('Подпись сохранена');}});

/* 4.39: сразу после ввода кода — крупное предупреждение: код личный, передача = отключение доступа (стоп-лист D.revoked).
   Один раз на каждый номер кода; кнопка становится активной через 3 секунды — чтобы текст успели прочитать. */
function accWarn(next){next=next||(()=>{});if(!ACC||!ACC.i||LS('klapp-accw','')===String(ACC.i)){next();return;}
  let o=document.getElementById('accw');if(o)o.remove();o=document.createElement('div');o.id='accw';o.className='accw';o.setAttribute('role','alertdialog');o.setAttribute('aria-labelledby','accwt');
  o.innerHTML=`<div class="accw-c"><div class="accw-i" aria-hidden="true"><svg viewBox="0 0 64 64" width="64" height="64"><rect x="14" y="28" width="36" height="26" rx="6" fill="none" stroke="currentColor" stroke-width="4"/><path d="M22 28v-7a10 10 0 0 1 20 0v7" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="32" cy="40" r="4" fill="currentColor"/><path d="M32 44v5" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg></div>
   <p class="accw-k">важно · прочитайте</p><h2 id="accwt">Ваш код —<br>только ваш</h2>
   <p class="accw-big">Если код окажется у другого человека, доступ к KLAPP Pro отключат — <b>и у него, и у вас</b>.</p>
   <ul class="accw-l"><li>В коде — ваше имя${ACC.n?' ('+esc(ACC.n)+')':''} и ступень программы.</li><li>Каждый заказ из приложения подписан номером кода № ${esc(ACC.i)}.</li><li>Нужен доступ коллеге — новый код выдаст куратор KLAPP.</li></ul>
   <button class="btn accw-b" data-accw disabled>Понятно, код — только мой <span id="accwn">3</span></button></div>`;
  document.body.appendChild(o);try{buzz(30);}catch(e){}
  let n=3;const b=o.querySelector('[data-accw]'),sp=o.querySelector('#accwn');const tk=setInterval(()=>{n--;if(n>0)sp.textContent=n;else{clearInterval(tk);sp.remove();b.disabled=false;b.focus();}},1000);
  b.onclick=()=>{LSset('klapp-accw',String(ACC.i));o.classList.add('out');setTimeout(()=>{o.remove();next();},250);};}

/* 4.73: «Запросить код» — Telegram куратора (+ почта, если задана в базе: D.req.mail); шаблон письма копируется */
const ACC_REQ=Object.assign({tg:'gru_s',mail:''},(typeof D!=='undefined'&&D&&D.req)||{});
const accReqText=()=>'Здравствуйте! Прошу код доступа KLAPP Pro.\nИмя: \nСалон / клиника и город: \nЯ: косметолог / менеджер / партнёр';
function accReqHTML(back){const mail=/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(ACC_REQ.mail||'')?ACC_REQ.mail:'';
  return `<div class="onbin" role="dialog" aria-label="Запросить код"><h2 class="acch">Запросить код</h2><p>Напишите куратору — код придёт в ответ. Шаблон уже готов: допишите имя и салон.</p>
   <pre class="accreqt">${esc(accReqText())}</pre>
   <div class="onbbtns"><a class="btn red" href="https://t.me/${esc(ACC_REQ.tg)}" target="_blank" rel="noopener" data-accreqtg>Telegram · @${esc(ACC_REQ.tg)}</a>
   ${mail?`<a class="btn" href="mailto:${esc(mail)}?subject=${encodeURIComponent('Код KLAPP Pro')}&body=${encodeURIComponent(accReqText())}" data-accreqm>Почта · ${esc(mail)}</a>`:''}
   <button class="btn ghost" data-accreqx>${back?'Назад':'Закрыть'}</button></div></div>`;}
function accReqScreen(back){const o=accOverlay();o.innerHTML=accReqHTML(!!back);
  o.querySelector('[data-accreqtg]').addEventListener('click',()=>{try{navigator.clipboard.writeText(accReqText());toast('Шаблон скопирован — вставьте в чат');}catch(e){}if(typeof statEv==='function')statEv('запрос кода','telegram');});
  const m=o.querySelector('[data-accreqm]');if(m)m.addEventListener('click',()=>{if(typeof statEv==='function')statEv('запрос кода','почта');});
  o.querySelector('[data-accreqx]').onclick=()=>{if(back)back();else{accClose();}};}
document.addEventListener('click',e=>{const b=e.target.closest('[data-accreq]');if(!b||b.closest('.onbin'))return;e.preventDefault();accReqScreen(null);});
