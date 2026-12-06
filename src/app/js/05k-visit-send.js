/* 4.54: запись — клиенту. Сообщение по шаблону (дата, время, адрес салона) + файл .ics: клиент добавит визит в свой календарь.
   В карте клиента — «Запланировано»: следующий визит и запись из календаря, с кнопками «В мой календарь» и «Отправить клиенту».
   4.92: геометка — маршрут в Яндекс Картах от текущего положения клиента до сохранённого адреса.
   4.93: примечания не попадают в геокодер; отдельный адрес для карты; короткая ссылка Яндекса с длинным запасным вариантом. */
const VS_TPL54='{имя}, напоминаю о записи: {дата}, {время} — {визит}.\nАдрес: {адрес}.\nЕсли планы изменятся, напишите мне, пожалуйста. До встречи!\n{я}';
const VS_TPL0='{имя}, напоминаю о записи: {дата}, {время} — {визит}.\nАдрес: {адрес}.\nМаршрут в Яндекс Картах: {геометка}\nЕсли планы изменятся, напишите мне, пожалуйста. До встречи!\n{я}';
const vsTpl=()=>{const t=LS('klapp-vs-tpl',VS_TPL0);return !t||t===VS_TPL54?VS_TPL0:t;};
const vsAddr=()=>[(PRO.addr||'').trim(),(PRO.salon||'').trim()].filter(Boolean).join(', ');
/* В карту — только адрес. Примечания для клиента остаются в сообщении и .ics, но не ломают геокодирование. */
const vsGeoAddr=()=>{const a=(PRO.addr||'').trim();if(!a)return '';const own=(PRO.map||'').trim();if(own)return own;
  const rx=/(?:\r?\n|;|\.\s+|,\s*)(?=при\s+себе(?![а-яё])|с\s+собой(?![а-яё])|паспорт(?![а-яё])|вход(?![а-яё])|домофон(?![а-яё])|подъезд(?![а-яё])|этаж(?![а-яё])|кабинет(?![а-яё])|офис(?![а-яё])|звонить(?![а-яё])|позвонить(?![а-яё])|написать(?![а-яё]))/i,m=rx.exec(a);
  return (m?a.slice(0,m.index):a).trim().replace(/[.,;\s]+$/,'');};
const vsGeoLong=()=>{const a=vsGeoAddr();return a?'https://yandex.ru/maps/?rtext=~'+encodeURIComponent(a):'';};
const VS_SHORT_RX=/^https:\/\/clck\.ru\/[A-Za-z0-9_-]{2,40}$/;
function vsGeoCache(long){try{const c=LS('klapp-geo-short',null);return c&&c.src===long&&VS_SHORT_RX.test(c.url||'')?c.url:'';}catch(e){return '';}}
const vsGeo=()=>{const long=vsGeoLong();return long?vsGeoCache(long)||long:'';};
let VS_SHORT=null;
async function vsShortGeo(){const long=vsGeoLong();if(!long)return '';const cached=vsGeoCache(long);if(cached)return cached;
  if(VS_SHORT&&VS_SHORT.src===long)return VS_SHORT.p;
  const p=(async()=>{let timer=null,ctrl=null;try{
    if(typeof AbortController==='function'){ctrl=new AbortController();timer=setTimeout(()=>ctrl.abort(),6500);}
    const r=await fetch('https://clck.ru/--?url='+encodeURIComponent(long),{signal:ctrl?ctrl.signal:undefined}),u=(await r.text()).trim();
    if(r.ok&&VS_SHORT_RX.test(u)){LSset('klapp-geo-short',{src:long,url:u});return u;}
  }catch(e){}finally{if(timer)clearTimeout(timer);}return long;})();
  VS_SHORT={src:long,p};try{return await p;}finally{if(VS_SHORT&&VS_SHORT.p===p)VS_SHORT=null;}}
const vsDay=d=>{const x=pD(d);return x.toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'});};
function vsKind(E){return (E.title||'Визит').split(':')[0].toLowerCase();}
function vsText(E,tpl){const first=String(E.c.name||'').trim().split(/\s+/)[0]||'';
  let m=(tpl||vsTpl()).replace(/\{имя\}/g,first).replace(/\{дата\}/g,vsDay(E.d)).replace(/\{время\}/g,E.t?'в '+E.t:'время уточню')
   .replace(/\{визит\}/g,vsKind(E)).replace(/\{я\}/g,[(QZS.name||'').trim(),(PRO.phone||'').trim()].filter(Boolean).join(', '));
  const a=vsAddr(),g=vsGeo();m=a?m.replace(/\{адрес\}/g,a):m.replace(/^.*\{адрес\}.*\n?/m,'');
  m=g?m.replace(/\{геометка\}/g,g):m.replace(/^.*\{геометка\}.*\n?/m,'');
  return m.replace(/\n{3,}/g,'\n\n').trim();}
/* .ics для клиента: его взгляд — «Визит к косметологу», место — ваш адрес */
function vsIcs(E){const who=(QZS.name||'').trim(),sal=(PRO.salon||'').trim();
  const t=calIcs({c:E.c,d:E.d,t:E.t,title:(vsKind(E)==='визит'?'Визит к косметологу':vsKind(E)[0].toUpperCase()+vsKind(E).slice(1))+(sal?' · '+sal:who?' · '+who:''),
    desc:[who?'Косметолог: '+who:'',PRO.phone?'Телефон: '+PRO.phone:''].filter(Boolean).join('\n')});
  const a=vsAddr();return a?t.replace('\r\nSUMMARY:','\r\nLOCATION:'+icsEsc(a)+'\r\nSUMMARY:'):t;}
let VSE=null;
function vsSheet(ref){const E=calEv(ref);if(!E){toast('Не нашли запись');return;}VSE=E;const d=crmDigits(E.c.phone);
  sheet(`<b>Отправить запись клиенту</b><p class="snote" style="margin:-4px 0 6px">${esc(E.c.name)} · ${esc(fD(E.d))}${E.t?' в '+esc(E.t):''}. Текст можно поправить.${vsAddr()?'':' <b>Ваш адрес не указан</b> — впишите в Настройках → «Профиль и контакты».'}</p>
   <textarea id="vstxt" class="crmtxt" rows="7">${esc(vsText(E))}</textarea>
   <button class="btn red" data-vssend="ics">Отправить с файлом календаря</button>
   ${d?`<button class="btn" data-vssend="wa">Только текст в WhatsApp</button>`:''}<button class="btn ghost" data-vssend="share">Только текст — другим способом</button>
   <button class="lnk" data-vstpl style="margin:8px auto 0;display:block">Изменить шаблон сообщения</button><button class="cx2" data-sheetx>Отмена</button>`);
  const long=vsGeoLong();if(long&&!vsGeoCache(long))vsShortGeo().then(u=>{const ta=$('#vstxt');if(ta&&VSE===E&&u!==long)ta.value=ta.value.split(long).join(u);});}
function vsTplSheet(){sheet(`<b>Шаблон сообщения о записи</b><p class="snote" style="margin:-4px 0 6px">Подставится само: {имя} {дата} {время} {визит} {адрес} {геометка} {я}. Строка с {адрес} исчезнет, если адрес не указан. {геометка} — короткая ссылка на маршрут в Яндекс Картах; без интернета останется обычная длинная. Без адреса эта строка тоже исчезнет.</p>
   <textarea id="vstpl" class="crmtxt" rows="8">${esc(vsTpl())}</textarea><button class="btn red" data-vstplsave>Сохранить</button><button class="btn ghost" data-vstpl0>Вернуть исходный</button><button class="cx2" data-sheetx>Отмена</button>`);}
/* блок «Запланировано» в карте клиента */
function vsPlanned(c){const t=todayS(),E=calEvents(t,addD(t,370)),L=[];
  Object.keys(E).sort().forEach(d=>E[d].forEach(e=>{if(e.c===c&&e.act==='ics')L.push(Object.assign({d},e));}));
  if(!L.length)return `<div class="grp">Запланировано</div><p class="snote" style="padding:0 20px 4px">Следующего визита нет. Запишите клиента из календаря или отметьте «следующий визит» в конце визита.</p><div class="cbtns" style="padding-top:6px"><button class="btn ghost sm" data-calbook="${esc(c.id)}">${I.plus} Записать</button></div>`;
  return `<div class="grp">Запланировано · ${L.length}</div>`+L.map(e=>`<div class="vsp"><div class="tx"><b>${esc(fD(e.d))}${e.t?' · '+esc(e.t):''}</b><span>${esc(e.sub)}</span></div>
   <div class="vspb"><button class="btn red sm" data-vsopen="${esc(e.ref)}">Отправить клиенту</button><button class="btn ghost sm" data-calics="${esc(e.ref)}">В мой календарь</button></div></div>`).join('');}
VIEWS.cclient=(_v=>function(s){const h=_v.apply(this,arguments);const c=cById(s.id);if(!c||typeof calEvents!=='function')return h;
  const k='<div class="grp">Визиты · ';const i=h.indexOf(k);return i<0?h+vsPlanned(c):h.slice(0,i)+vsPlanned(c)+h.slice(i);})(VIEWS.cclient);
/* в окне «В календарь телефона» — ещё и «Отправить клиенту» */
{const _a=calIcsAsk;calIcsAsk=function(ref){_a(ref);const m=document.querySelector('#fmtm .cx2');if(m&&CALE)m.insertAdjacentHTML('beforebegin',`<button class="btn ghost" data-vsopen="${esc(ref)}">Отправить клиенту</button>`);};}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-vsopen],[data-vssend],[data-vstpl],[data-vstplsave],[data-vstpl0]');if(!b)return;e.preventDefault();const d=b.dataset;
  if(d.vsopen){vsSheet(d.vsopen);return;}
  if('vstpl' in d){vsTplSheet();return;}
  if('vstplsave' in d){const v=($('#vstpl')||{}).value||'';LSset('klapp-vs-tpl',v.trim()||VS_TPL0);toast('Шаблон сохранён');closeSheet();return;}
  if('vstpl0' in d){LSset('klapp-vs-tpl',VS_TPL0);toast('Вернули исходный шаблон');closeSheet();return;}
  if(d.vssend&&VSE){const E=VSE,txt=(($('#vstxt')||{}).value||vsText(E)).trim();statEv('клиенту','запись · '+d.vssend);
    try{crmLog(E.c,{k:'book',ref:E.d});cabSave();}catch(_){}
    if(d.vssend==='ics'){closeSheet();shareFile('Запись-'+E.d+'.ics','text/calendar',btoa(unescape(encodeURIComponent(vsIcs(E)))),txt);return;}
    if(d.vssend==='wa'){closeSheet();openExt('https://wa.me/'+crmDigits(E.c.phone)+'?text='+encodeURIComponent(txt));return;}
    closeSheet();if(navigator.share){navigator.share({text:txt}).catch(()=>{});}else{try{navigator.clipboard.writeText(txt);toast('Текст скопирован');}catch(_){}}return;}
},true);
window.__klappVS={text:(ref,tpl)=>{const E=calEv(ref);return E?vsText(E,tpl):'';},ics:ref=>{const E=calEv(ref);return E?vsIcs(E):'';},geoLong:vsGeoLong,geoAddr:vsGeoAddr,short:vsShortGeo};
