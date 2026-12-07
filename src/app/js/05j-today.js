/* ---------- 4.52: кабинет косметолога — «Сегодня», «давно не были», уход → «Мой заказ», телефон в быстрой записи и из контактов,
   автокопия раз в неделю в память приложения. Префикс tdy. Решение Сергея 18.11 (разбор, раздел «Кабинет»). ---------- */
/* «Давно не были»: последний визит дольше обычного интервала ×1,5 (не меньше 35 дней), без будущей записи, не писали 30 дней */
function tdyLapsed(){const t=todayS(),out=[],booked=new Set();
  try{Object.values(calEvents(t,addD(t,3700))).flat().forEach(e=>{if(e.act==='ics')booked.add(e.c.id);});}catch(e){}
  CAB.clients.forEach(c=>{const vs=(c.visits||[]).map(v=>v.date).filter(Boolean).sort();if(!vs.length)return;
    if(booked.has(c.id))return;
    const last=vs[vs.length-1],gaps=[];for(let i=1;i<vs.length;i++)gaps.push(dDiff(vs[i-1],vs[i]));
    gaps.sort((a,b)=>a-b);const med=gaps.length?gaps[Math.floor(gaps.length/2)]:30,lim=Math.max(35,Math.round(med*1.5)),days=dDiff(last,t);
    if(days<lim||days>365)return;if(crmLast(c,'back',null,30))return;
    try{const co=clientCourse(c);if(co&&co.state!=='done'&&co.state!=='lapsed')return;}catch(e){}   /* курс — уже в «Пора пригласить» */
    out.push({c,days,last});});
  return out.sort((a,b)=>b.days-a.days);}
function tdyHTML(){if(!CAB.clients.length)return '';const t=todayS();let E=[];try{E=(calEvents(t,t)[t]||[]);}catch(e){}
  const vis=E.filter(e=>e.k==='v'||e.k==='c'),bd=E.filter(e=>e.k==='bd'),lap=tdyLapsed();
  if(!vis.length&&!bd.length&&!lap.length)return `<div class="tdy"><div class="tdyh"><b>Сегодня</b><span>${esc(fD(t))}</span></div><p class="snote" style="margin:0">Записей и дел нет — можно пригласить клиентов или заняться заказом.</p><button class="btn ghost sm" data-calhome>Открыть календарь</button></div>`;
  const row=(c,sub,btn)=>`<div class="tdyr"><button class="tx" data-cl="${esc(c.id)}"><span class="nm">${esc(c.name)}</span><span class="sb">${esc(sub)}</span></button>${btn}</div>`;
  return `<div class="tdy"><div class="tdyh"><b>Сегодня</b><span>${esc(fD(t))}</span></div>
   ${vis.length?`<p class="tdyg">Визиты · ${vis.length}</p>`+vis.map(e=>row(e.c,(e.t?e.t+' · ':'')+e.sub,e.act==='ics'?`<button class="btn ghost sm" data-calmanage="${esc(e.ref)}">${e.k==='c'?'Чек-ап':'Запись'}</button>`:`<button class="btn ghost sm" data-vshare="${esc(e.ref)}">Итоги</button>`)).join(''):''}
   ${bd.length?`<p class="tdyg">День рождения</p>`+bd.map(e=>row(e.c,'Поздравить',`<button class="btn ghost sm" data-crmmsg="${esc(e.ref)}">Поздравить</button>`)).join(''):''}
   ${lap.length?`<p class="tdyg">Давно не были · ${lap.length}</p>`+lap.slice(0,5).map(x=>row(x.c,'Последний визит '+fD(x.last)+' · '+x.days+' '+plural(x.days,'день','дня','дней'),`<button class="btn ghost sm" data-crmmsg="${esc(x.c.id)}|back|">Пригласить</button>`)).join('')+(lap.length>5?`<p class="snote" style="margin:4px 0 0">И ещё ${lap.length-5} — в списке клиентов.</p>`:''):''}
   <button class="btn ghost sm" data-calhome>Весь календарь</button></div>`;}
{const _cab=VIEWS.cab;VIEWS.cab=function(s){const h=_cab.apply(this,arguments);
  try{if(s.cv==='cal'||(typeof mbOnly==='function'&&mbOnly())||(typeof isBrand==='function'&&isBrand()))return h;
    const k='<button class="ocard" data-oopen>';if(h.indexOf(k)<0)return h;return h.replace(k,tdyHTML()+k);}catch(e){return h;}};}
/* --- тексты «давно не были» --- */
{const _t=crmTexts;crmTexts=function(c,kind,ref){if(kind!=='back')return _t.apply(this,arguments);
  const nm=crmFirst(c),hi=nm?nm+', здравствуйте!':'Здравствуйте!',sg=proSign()?'\n\n'+proSign():'';
  return {soft:`${hi} Давно не виделись — как ваша кожа, как дела? Если захотите освежить уход или просто посоветоваться, я на связи.${sg}`,
    use:`${hi} С последнего визита прошло время — самое удобное, чтобы оценить кожу и поправить домашний уход под сезон. Записать вас на короткий осмотр?${sg}`,
    visit:`${hi} С удовольствием приглашаю вас на уход — подберу процедуру под то, что сейчас нужно коже. Какой день вам удобен?${sg}`};};}
/* заголовок окна для «back» и кнопка «В Мой заказ» для напоминания о средстве */
{const _m=crmMsg;crmMsg=function(cid,kind,ref){_m.apply(this,arguments);
  try{const st=document.querySelector('#fmtm .fmtc > b');if(kind==='back'&&st)st.textContent='Пригласить снова';
    if(kind==='remind'){const c=cById(cid),pl=c&&(c.plans||[]).find(p=>p.id===ref),p=pl&&itemById[pl.item];
      const ta=document.getElementById('crmtxt');if(p&&ta&&!document.querySelector('[data-tdyord]')){const v=(variants(p)[0]||{}).art||p.art;
        ta.insertAdjacentHTML('afterend',`<button class="btn ghost" data-tdyord="${esc(p._id)}|${esc(v)}">${I.plus} Положить «${esc(p.name)}» в «Мой заказ»</button>`);}}}catch(e){}};}
/* --- быстрая запись: имя и телефон; «Из контактов», если телефон умеет --- */
/* 4.58: в приложении Android — нативный выбор контакта (плагин Contacts): браузерная функция выбора контактов в WebView не работает */
const tdyContacts=()=>!!(window.androidBridge||(navigator.contacts&&navigator.contacts.select));
{const _q=crmQuickHTML;crmQuickHTML=function(){return `<div class="cqadd"><input id="cqname" autocomplete="off" maxlength="60" placeholder="Новый клиент: имя" aria-label="Имя нового клиента"><input id="cqphone" type="tel" inputmode="tel" autocomplete="off" maxlength="20" placeholder="Телефон (можно потом)" aria-label="Телефон нового клиента"><button class="btn red sm" data-cqadd>Добавить</button></div>${tdyContacts()?'<div class="cbtns" style="padding-top:4px"><button class="btn ghost sm" data-cqcont>Из контактов телефона</button></div>':''}`;};}
{const _a=crmQuickAdd;crmQuickAdd=function(){const ph=($('#cqphone')||{}).value||'';const n0=CAB.clients.length;_a.apply(this,arguments);
  if(ph.trim()&&CAB.clients.length>n0){CAB.clients[CAB.clients.length-1].phone=ph.trim();cabSave();}};}
async function tdyPick(){const cap=await window.__cap;
  const ctOk=!!(window.Capacitor&&window.Capacitor.isPluginAvailable&&window.Capacitor.isPluginAvailable('Contacts'));
  if(cap&&window.androidBridge&&!ctOk){toast('Чтобы выбирать из контактов, обновите приложение: скачайте свежий APK на app.gru-pro.ru');return null;}   /* старый APK без плагина, код обновлён по сети */
  if(cap&&cap.CT&&ctOk){try{const p=await cap.CT.checkPermissions();if(!p||p.contacts!=='granted'){const r=await cap.CT.requestPermissions();if(!r||r.contacts!=='granted'){toast('Разрешите доступ к контактам в настройках телефона');return null;}}}catch(e){}
    const cv=x=>{const nm=(x&&x.name)||{};return {name:(nm.display||[nm.given,nm.family].filter(Boolean).join(' ')||'').trim(),phone:(((x&&x.phones||[])[0]||{}).number||'').trim()};};
    try{const r=await cap.CT.pickContact({projection:{name:true,phones:true}});const x=r&&r.contact;if(!x)return null;return cv(x);}
    catch(e){const m=String(e&&e.message||e);if(/cancel|отмен/i.test(m))return null;try{statEv('сбой','contacts.pick');}catch(_){}
      /* 4.70: системное окно выбора не открылось — свой список с поиском */
      try{const r=await cap.CT.getContacts({projection:{name:true,phones:true}});const L=((r&&r.contacts)||[]).map(cv).filter(x=>x.name||x.phone).sort((a,b)=>a.name.localeCompare(b.name,'ru'));
        if(!L.length){toast('В контактах телефона пусто');return null;}return await tdyList(L);}
      catch(e2){const m2=String(e2&&e2.message||e2);try{statEv('сбой','contacts.list');}catch(_){}toast(/Missing the following permissions/i.test(m2)?'Для контактов нужна новая версия приложения: скачайте KLAPP Pro заново с gru-pro.ru и установите поверх — данные сохранятся':'Контакты не открылись: '+m2.slice(0,80));return null;}}}
  if(navigator.contacts&&navigator.contacts.select){const L=await navigator.contacts.select(['name','tel'],{multiple:false});const x=L&&L[0];if(!x)return null;return {name:((x.name||[])[0]||'').trim(),phone:((x.tel||[])[0]||'').trim()};}
  toast('На этом телефоне выбор контакта недоступен — впишите имя и телефон');return null;}
function tdyList(L){return new Promise(res=>{let done=false;const fin=v=>{if(done)return;done=true;ovlThen(()=>res(v));};   /* окно закрывается вместе со своей записью в истории — потом переход к клиенту */
  const row=(x,i)=>`<button class="prow" data-tdyc="${i}"><span class="tx"><span class="nm">${esc(x.name||x.phone)}</span>${x.name&&x.phone?`<span class="sb">${esc(x.phone)}</span>`:''}</span></button>`;
  sheet(`<b>Из контактов</b><input class="vsel" id="tdycq" type="search" autocomplete="off" placeholder="Имя или телефон" aria-label="Поиск по контактам" style="margin:8px 0"><div id="tdycl" style="max-height:55vh;overflow:auto">${L.slice(0,200).map(row).join('')}</div><button class="cx2" data-tdycx>Отмена</button>`);
  const m=document.getElementById('fmtm');if(!m){res(null);return;}
  const q=m.querySelector('#tdycq'),box=m.querySelector('#tdycl');let V=L.map((x,i)=>[x,i]);
  q.addEventListener('input',()=>{const t=q.value.trim().toLowerCase(),d=t.replace(/\D/g,'');V=L.map((x,i)=>[x,i]).filter(([x])=>!t||x.name.toLowerCase().includes(t)||(d&&x.phone.replace(/\D/g,'').includes(d)));box.innerHTML=V.slice(0,200).map(([x,i])=>row(x,i)).join('')||'<p class="snote">Никого не нашли</p>';});
  m.addEventListener('click',e=>{const b=e.target.closest('[data-tdyc],[data-tdycx]');if(!b)return;e.preventDefault();e.stopPropagation();fin('tdyc' in b.dataset?L[+b.dataset.tdyc]:null);});
  const ob=new MutationObserver(()=>{if(!document.getElementById('fmtm')){ob.disconnect();fin(null);}});ob.observe(document.body,{childList:true});});}
async function tdyFromContacts(){try{const x=await tdyPick();if(!x)return;
  const name=x.name,phone=x.phone;if(!name&&!phone)return;
  const c={id:uid(),created:todayS(),visits:[],plans:[],name:name||phone,phone,year:'',skin:'',note:''};CAB.clients.push(c);cabSave();statEv('клиент','из контактов');
  go({tab:'cab',view:'cclient',id:c.id});toast('Клиент добавлен из контактов');}catch(e){const m=String(e&&e.message||e);try{statEv('сбой','contacts.open');}catch(_){}toast('Не удалось открыть контакты: '+m.slice(0,80));}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-tdyord],[data-cqcont]');if(!b)return;e.preventDefault();
  if('cqcont' in b.dataset){tdyFromContacts();return;}
  const [id,art]=b.dataset.tdyord.split('|');if(stkArt(art)){stkSheet(id);return;}
  /* 4.53: ничего не кладём в заказ молча — сначала окно: что, артикул, сколько; решает косметолог */
  const p=itemById[id]||{},had=oFind(id,art);let q=1;TDYB=b;
  sheet(`<b>Добавить в «Мой заказ»?</b><p class="snote" style="margin:-4px 0 10px"><span class="art">${esc(art)}</span> ${esc(nice(p.name||''))}${had?' · уже есть в заказе — добавим ещё':''}</p>
   <div class="tdyq"><button class="btn ghost sm" data-tdyq="-1" aria-label="Меньше">−</button><b id="tdyqn">1</b> шт.<button class="btn ghost sm" data-tdyq="1" aria-label="Больше">+</button></div>
   <button class="btn red" data-tdyok="${esc(id)}|${esc(art)}">Добавить</button><button class="btn ghost" data-sheetx>Не сейчас</button>`);});
let TDYB=null;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-tdyq],[data-tdyok]');if(!b)return;e.preventDefault();
  const n=$('#tdyqn');if('tdyq' in b.dataset){if(n)n.textContent=Math.max(1,Math.min(20,(+n.textContent||1)+(+b.dataset.tdyq)));return;}
  const [id,art]=b.dataset.tdyok.split('|'),q=n?+n.textContent||1:1;ordAdd(id,art,q);try{ordSave();}catch(_){}
  try{closeSheet();}catch(_){const x=document.querySelector('[data-sheetx]');if(x)x.click();}
  if(TDYB){TDYB.disabled=true;TDYB.textContent='В «Моём заказе» ✓';}toast(`В «Мой заказ»: ${q} шт.`);});
/* --- автокопия: раз в неделю в память приложения (только приложение на телефоне), хранятся 4 последние --- */
function bkPayload(){return JSON.stringify({app:'klapp-guide',v:2,saved:new Date().toISOString(),auto:1,clients:CAB.clients,protocols:PROTOS,my:MY,favorites:favs,tests:QZS,order:ORD,daily:DQ,cards:FC,seen:[...SEEN],advent:ADV,pro:PRO,prophoto:PROPH||'',mgr:MGR,mb:MB,compare:CMP,schemes:SCHX,mysch:MYS,path:PTH,trainer:{done:TRN.done},school:(typeof sklExport==='function'?sklExport():null),team:(typeof TEAM!=='undefined'?TEAM:null),recent:LS('klapp-recent',[]),cph:CPH,
  prefs:{theme:TH,ui:UIX,hue:LS('klapp-ui-hue',345),fs:FS,card:cardStyle(),hints:HINTS,onb:LS('klapp-onb',null)}});}
async function bkAuto(){try{const cap=await window.__cap;if(!cap||!cap.FS)return;
  const has=CAB.clients.length>0||(typeof MB!=='undefined'&&MB.cos.length>0);if(!has)return;
  if(BK.auto&&Date.now()-BK.auto<7*864e5)return;
  const name='klapp-auto-'+todayS()+'.json';
  await cap.FS.writeFile({path:'autobackup/'+name,data:bkPayload(),directory:'DATA',encoding:'utf8',recursive:true});
  BK.auto=Date.now();BK.autof=name;LSset('klapp-backup',BK);
  try{const r=await cap.FS.readdir({path:'autobackup',directory:'DATA'});const fs=(r.files||[]).map(f=>typeof f==='string'?f:f.name).filter(n=>/^klapp-auto-/.test(n)).sort();
    for(const n of fs.slice(0,Math.max(0,fs.length-4)))await cap.FS.deleteFile({path:'autobackup/'+n,directory:'DATA'});}catch(e){}}catch(e){console.warn('автокопия',e);}}
async function bkAutoRestore(){try{const cap=await window.__cap;if(!cap||!cap.FS||!BK.autof)return;
  const r=await cap.FS.readFile({path:'autobackup/'+BK.autof,directory:'DATA',encoding:'utf8'});doImport(new File([r.data],BK.autof,{type:'application/json'}));}catch(e){toast('Автокопия не найдена');}}
const bkAutoLine=()=>BK.auto?`Автокопия на телефоне: ${new Date(BK.auto).toLocaleDateString('ru-RU',{day:'numeric',month:'long'})}`:'';
setTimeout(bkAuto,4000);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-bkauto]');if(!b)return;e.preventDefault();bkAutoRestore();});
window.__klappToday={lapsed:()=>tdyLapsed().map(x=>({id:x.c.id,days:x.days})),html:()=>tdyHTML(),payload:()=>bkPayload().length};
