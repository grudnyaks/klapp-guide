/* 4.54: запись — клиенту. Сообщение по шаблону (дата, время, адрес салона) + файл .ics: клиент добавит визит в свой календарь.
   В карте клиента — «Запланировано»: следующий визит и запись из календаря, с кнопками «В мой календарь» и «Отправить клиенту».
   4.94: маршрут строится только по координатам. Ручная точка имеет приоритет; автоматическая принимается лишь при совпадении
   города, улицы и дома. Если точный адрес не подтверждён, отправляется поиск в Яндекс Картах, а не маршрут в случайную точку. */
const VS_TPL54='{имя}, напоминаю о записи: {дата}, {время} — {визит}.\nАдрес: {адрес}.\nЕсли планы изменятся, напишите мне, пожалуйста. До встречи!\n{я}';
const VS_TPL93='{имя}, напоминаю о записи: {дата}, {время} — {визит}.\nАдрес: {адрес}.\nМаршрут в Яндекс Картах: {геометка}\nЕсли планы изменятся, напишите мне, пожалуйста. До встречи!\n{я}';
const VS_TPL99='{имя}, напоминаю о записи: {дата}, {время} — {визит}.\nАдрес: {адрес}.\n{примечание}\nЯндекс Карты: {геометка}\nЕсли планы изменятся, напишите мне, пожалуйста. До встречи!\n{я}';
const VS_TPL0='{имя}, напоминаю о записи: {дата}, {время} — {визит}.\nАдрес: {адрес}.\nЯндекс Карты: {геометка}\nЕсли планы изменятся, напишите мне, пожалуйста. До встречи!\n{я}';
const VS_TPL_CHECK='{имя}, напоминаю: {дата}, {время} — дистанционный чек-ап.\nЕсли планы изменятся, напишите мне, пожалуйста. До связи!\n{я}';
const vsTpl=()=>{const t=LS('klapp-vs-tpl',VS_TPL0);return !t||t===VS_TPL54||t===VS_TPL93||t===VS_TPL99?VS_TPL0:t;};
const vsTplCheck=()=>LS('klapp-vs-check-tpl',VS_TPL_CHECK)||VS_TPL_CHECK;
const vsRemote=E=>!!E&&E.k==='check';
/* 4.99: адрес и примечание — разные настройки. 4.100: приписка отправляется только при явном {примечание} в шаблоне. */
const VS_ADDR_NOTE_RX=/(?:\r?\n|;|\.\s+|,\s*)(?=при\s+себе(?![а-яё])|с\s+собой(?![а-яё])|паспорт(?![а-яё])|вход(?![а-яё])|домофон(?![а-яё])|подъезд(?![а-яё])|этаж(?![а-яё])|кабинет(?![а-яё])|офис(?![а-яё])|звонить(?![а-яё])|позвонить(?![а-яё])|написать(?![а-яё]))/i;
function vsAddrParts(v){const a=String(v||'').trim(),m=VS_ADDR_NOTE_RX.exec(a);let addr=(m?a.slice(0,m.index):a).trim().replace(/[.,;\s]+$/,''),note=m?a.slice(m.index+m[0].length).trim():'';
  note=note.replace(/\.{2,}$/,'.');if(note&&!/[.!?…]$/.test(note))note+='.';return {addr,note};}
const vsAddr=()=>[vsAddrParts(PRO.addr).addr,(PRO.salon||'').trim()].filter(Boolean).join(', ');
const vsNote=()=>String(PRO.note||'').trim();
function vsMigrateAddrNote(){const p=vsAddrParts(PRO.addr);if(!p.note)return;const notes=[String(PRO.note||'').trim(),p.note].filter((v,i,a)=>v&&a.indexOf(v)===i);PRO.addr=p.addr;PRO.note=notes.join('\n');LSset('klapp-pro',PRO);
  /* Шаблон пользователя не меняем: личная приписка отправляется только при явном {примечание}. */}
function vsGeoPoint(s){const m=String(s||'').trim().match(/^(-?\d{1,3}(?:\.\d+)?)\s*[,;]\s*(-?\d{1,3}(?:\.\d+)?)$/),lat=m?+m[1]:NaN,lon=m?+m[2]:NaN;
  return m&&isFinite(lat)&&isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180?{lat,lon}:null;}
/* В маршрут — только адрес. Примечание клиента отправляется отдельной строкой и не геокодируется. */
const vsGeoAddr=()=>{const a=(PRO.addr||'').trim(),own=(PRO.map||'').trim();if(own&&!vsGeoPoint(own))return own;return vsAddrParts(a).addr;};
const vsCoordUrl=p=>'https://yandex.ru/maps/?rtext=~'+encodeURIComponent(p.lat.toFixed(6)+','+p.lon.toFixed(6));
const vsSearchUrl=a=>'https://yandex.ru/maps/?text='+encodeURIComponent(a);
function vsPointCache(addr){try{const c=LS('klapp-geo-point',null),p=c&&c.addr===addr?vsGeoPoint(c.lat+','+c.lon):null;return p||null;}catch(e){return null;}}
const vsGeoLong=()=>{const manual=vsGeoPoint(PRO.map);if(manual)return vsCoordUrl(manual);const a=vsGeoAddr();if(!a)return '';const p=vsPointCache(a);return p?vsCoordUrl(p):vsSearchUrl(a);};
const VS_SHORT_RX=/^https:\/\/clck\.ru\/[A-Za-z0-9_-]{2,40}$/;
function vsGeoCache(long){try{const c=LS('klapp-geo-short',null);return c&&c.src===long&&VS_SHORT_RX.test(c.url||'')?c.url:'';}catch(e){return '';}}
const vsGeo=()=>{const long=vsGeoLong();return long?vsGeoCache(long)||long:'';};
const vsGeoNorm=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[«»„“”"']/g,' ').replace(/[^a-zа-я0-9]+/gi,' ').trim().replace(/\s+/g,' ');
const vsGeoStreet=s=>vsGeoNorm(s).replace(/(^| )(улица|ул|проспект|пр т|пр|переулок|пер|шоссе|ш|набережная|наб|бульвар|б р|площадь|пл|тракт|тупик|аллея|дорога|микрорайон|мкр)(?= |$)/g,' ').replace(/\s+/g,' ').trim();
function vsGeoKeys(addr){const parts=String(addr||'').split(',').map(x=>x.trim()).filter(x=>x&&!/^(?:россия|рф|российская федерация)$/i.test(x)),rx=/(?:^|\s)(?:ул\.?|улица|проспект|пр-т|пр\.?|переулок|пер\.?|шоссе|ш\.?|набережная|наб\.?|бульвар|б-р|площадь|пл\.?|тракт|тупик|аллея|дорога|микрорайон|мкр\.?)(?:\s|$)/i;
  const si=parts.findIndex(x=>rx.test(x));if(si<1||!parts[si+1])return null;
  const before=parts.slice(0,si).filter(x=>!/область|край|республика|округ|район/i.test(x)),city=(before[before.length-1]||'').replace(/^(?:г|город|посёлок|поселок|пос|село|деревня|д)\.?\s+/i,''),street=vsGeoStreet(parts[si]);
  const hp=parts.slice(si+1).find(x=>/\d/.test(x))||'',m=vsGeoNorm(hp).match(/\d+[a-zа-я]?(?:\s*(?:корпус|корп|к|строение|стр|с)\s*\d+[a-zа-я]?)?/i),house=m?m[0].replace(/\s+/g,'').replace(/корпус|корп/g,'к').replace(/строение|стр/g,'с'):'';
  return city&&street&&house?{city:vsGeoNorm(city),street,house}:null;}
function vsGeoValid(addr,p){const q=vsGeoKeys(addr);if(!q||!p)return false;const city=[p.city,p.town,p.village,p.hamlet].map(vsGeoNorm).find(x=>x===q.city),street=vsGeoStreet(p.street),hm=vsGeoNorm(p.housenumber).match(/\d+[a-zа-я]?(?:\s*(?:корпус|корп|к|строение|стр|с)\s*\d+[a-zа-я]?)?/i),house=hm?hm[0].replace(/\s+/g,'').replace(/корпус|корп/g,'к').replace(/строение|стр/g,'с'):'';
  return !!city&&street===q.street&&house===q.house;}
async function vsGeocode(addr){let timer=null,ctrl=null;try{
  if(typeof AbortController==='function'){ctrl=new AbortController();timer=setTimeout(()=>ctrl.abort(),6500);}
  const r=await fetch('https://photon.komoot.io/api/?q='+encodeURIComponent(addr)+'&limit=10',{signal:ctrl?ctrl.signal:undefined});if(!r.ok)return null;
  const j=await r.json(),F=Array.isArray(j.features)?j.features:[];for(const f of F){const c=f&&f.geometry&&f.geometry.coordinates,p=c?vsGeoPoint(c[1]+','+c[0]):null;if(p&&vsGeoValid(addr,f.properties))return p;}return null;
}catch(e){return null;}finally{if(timer)clearTimeout(timer);}}
let VS_GEO=null;
async function vsResolveGeo(){const initial=vsGeoLong();if(!initial||initial.includes('rtext='))return initial;const addr=vsGeoAddr();if(!addr)return initial;
  if(VS_GEO&&VS_GEO.addr===addr)return VS_GEO.p;
  const p=(async()=>{const point=await vsGeocode(addr);if(point){LSset('klapp-geo-point',{addr,lat:point.lat,lon:point.lon});return vsCoordUrl(point);}return vsSearchUrl(addr);})();
  VS_GEO={addr,p};try{return await p;}finally{if(VS_GEO&&VS_GEO.p===p)VS_GEO=null;}}
let VS_SHORT=null;
async function vsShortGeo(){const long=await vsResolveGeo();if(!long)return '';const cached=vsGeoCache(long);if(cached)return cached;
  if(VS_SHORT&&VS_SHORT.src===long)return VS_SHORT.p;
  const p=(async()=>{let timer=null,ctrl=null;try{
    if(typeof AbortController==='function'){ctrl=new AbortController();timer=setTimeout(()=>ctrl.abort(),6500);}
    const r=await fetch('https://clck.ru/--?url='+encodeURIComponent(long),{signal:ctrl?ctrl.signal:undefined}),u=(await r.text()).trim();
    if(r.ok&&VS_SHORT_RX.test(u)){LSset('klapp-geo-short',{src:long,url:u});return u;}
  }catch(e){}finally{if(timer)clearTimeout(timer);}return long;})();
  VS_SHORT={src:long,p};try{return await p;}finally{if(VS_SHORT&&VS_SHORT.p===p)VS_SHORT=null;}}
const vsDay=d=>{const x=pD(d);return x.toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'});};
function vsKind(E){return (E.title||'Визит').split(':')[0].toLowerCase();}
function vsText(E,tpl){const first=String(E.c.name||'').trim().split(/\s+/)[0]||'',remote=vsRemote(E);
  let m=(tpl||(remote?vsTplCheck():vsTpl())).replace(/\{имя\}/g,first).replace(/\{дата\}/g,vsDay(E.d)).replace(/\{время\}/g,E.t?'в '+E.t:'время уточню')
   .replace(/\{визит\}/g,vsKind(E)).replace(/\{я\}/g,[(QZS.name||'').trim(),(PRO.phone||'').trim()].filter(Boolean).join(', '));
  const a=remote?'':vsAddr(),g=remote?'':vsGeo(),n=remote?'':vsNote();m=a?m.replace(/\{адрес\}/g,a):m.replace(/^.*\{адрес\}.*\n?/m,'');
  m=n?m.replace(/\{примечание\}/g,n):m.replace(/^.*\{примечание\}.*\n?/m,'');
  m=g?m.replace(/\{геометка\}/g,g):m.replace(/^.*\{геометка\}.*\n?/m,'');
  return m.replace(/\n{3,}/g,'\n\n').trim();}
/* .ics для клиента: его взгляд — «Визит к косметологу», место — ваш адрес */
function vsIcs(E){const who=(QZS.name||'').trim(),sal=(PRO.salon||'').trim(),remote=vsRemote(E),g=remote?'':vsGeo(),n=!remote&&vsTpl().includes('{примечание}')?vsNote():'',point=remote?null:(vsGeoPoint(PRO.map)||vsPointCache(vsGeoAddr()));
  const t=calIcs({c:E.c,d:E.d,t:E.t,title:(vsKind(E)==='визит'?'Визит к косметологу':vsKind(E)[0].toUpperCase()+vsKind(E).slice(1))+(sal?' · '+sal:who?' · '+who:''),
    desc:[remote?'Формат: дистанционно':'',E.course?'Событие курса: '+E.course.seq+' из '+E.course.total:'',n?'Примечание для клиента: '+n:'',who?'Косметолог: '+who:'',PRO.phone?'Телефон: '+PRO.phone:'',g?(point?'Маршрут в Яндекс Карты: ':'Яндекс Карты: ')+g:''].filter(Boolean).join('\n'),url:g,geo:point});
  const a=remote?'':vsAddr();return a?t.replace('\r\nSUMMARY:','\r\nLOCATION:'+icsEsc(a)+'\r\nSUMMARY:'):t;}
let VSE=null;
function vsSheet(ref){const E=calEv(ref);if(!E){toast('Не нашли запись');return;}VSE=E;const d=crmDigits(E.c.phone),remote=vsRemote(E);
  sheet(`<b>Отправить запись клиенту</b><p class="snote" style="margin:-4px 0 6px">${esc(E.c.name)} · ${esc(fD(E.d))}${E.t?' в '+esc(E.t):''}. Текст можно поправить.${remote?' Дистанционный чек-ап: адрес и геометка не добавляются.':vsAddr()||vsGeoPoint(PRO.map)?'':' <b>Ваш адрес не указан</b> — впишите в Настройках → «Профиль и контакты».'}</p>
   <textarea id="vstxt" class="crmtxt" rows="7">${esc(vsText(E))}</textarea>
   <button class="btn red" data-vssend="ics">Отправить с файлом календаря</button>
   ${d?`<button class="btn" data-vssend="wa">Только текст в WhatsApp</button>`:''}<button class="btn ghost" data-vssend="share">Только текст — другим способом</button>
   <button class="lnk" data-vstpl style="margin:8px auto 0;display:block">Изменить шаблон сообщения</button><button class="cx2" data-sheetx>Отмена</button>`);
  if(remote)return;const long=vsGeoLong(),old=long?vsGeoCache(long):'';if(long)vsShortGeo().then(u=>{const ta=$('#vstxt');if(!ta||VSE!==E)return;let v=ta.value;if(old&&u!==old)v=v.split(old).join(u);if(u!==long)v=v.split(long).join(u);ta.value=v;});}
function vsTplSheet(){const remote=vsRemote(VSE);sheet(`<b>Шаблон сообщения о записи</b><p class="snote" style="margin:-4px 0 6px">Подставится само: {имя} {дата} {время} {визит} {адрес} {примечание} {геометка} {я}. ${remote?'Это шаблон дистанционного чек-апа: строки с {адрес} и {геометка} всегда удаляются, а в файл календаря добавляется отметка «Формат: дистанционно» без места.':'Строка с {адрес} исчезнет, если адрес не указан. {примечание} — отдельный текст из Настроек; в исходном шаблоне его нет, добавьте маркер сами, если приписку нужно отправлять. В построении маршрута он не участвует. {геометка} — короткая ссылка на Яндекс Карты. Для подтверждённых координат откроется маршрут от текущего положения; если точный адрес не удалось проверить — поиск адреса. Без интернета останется обычная длинная ссылка, без адреса и координат строка исчезнет.'}</p>
   <textarea id="vstpl" class="crmtxt" rows="8">${esc(remote?vsTplCheck():vsTpl())}</textarea><button class="btn red" data-vstplsave>Сохранить</button><button class="btn ghost" data-vstpl0>Вернуть исходный</button><button class="cx2" data-sheetx>Отмена</button>`);}
/* Удаляется только выбранная запись KLAPP. Визиты, назначения, остальной курс и календарь телефона не затрагиваются. */
function vsDeleteAsk(ref){const E=calEv(ref),S=calSource(ref);if(!E||!S){toast('Не нашли запись');return;}
 const origin=S.w==='nx'?'Источник: следующий контакт после последнего визита.':S.w==='event'&&S.src.group?`Источник: событие курса ${S.src.seq} из ${S.src.total}. Остальные события курса сохранятся.`:S.w==='event'?'Источник: отдельное событие клиента.':'Источник: отдельная запись клиента.';
 sheet(`<b>Удалить запись?</b><p class="snote" style="margin:-4px 0 6px">${esc(E.c.name)} · ${esc(fD(E.d))}${E.t?' · '+esc(E.t):' · время не указано'}<br>${esc(E.title)}</p><p class="snote">${esc(origin)}</p><p class="snote">Исчезнет только эта запись из календаря KLAPP. Визиты, назначения, другие записи и события, уже добавленные в календарь телефона, останутся без изменений.</p><button class="btn red" data-vsdelok="${esc(ref)}">Удалить только эту запись</button><button class="cx2" data-sheetx>Оставить</button>`);}
function vsDelete(ref){if(!calSource(ref)||!calEv(ref)){closeSheet();toast('Запись уже не активна');return;}
 /* Источник у ref разный: последний визит, карточка клиента или событие курса.
    Общий calCancelDo скрывает только его и восстанавливает через Undo. */
 calCancelDo(ref);}
/* блок «Запланировано» в карте клиента */
function vsPlanned(c){const t=todayS(),E=calEvents(t,addD(t,370)),L=[];
  Object.keys(E).sort().forEach(d=>E[d].forEach(e=>{if(e.c===c&&e.act==='ics')L.push(Object.assign({d},e));}));
  const actions=`<div class="cbtns" style="padding-top:6px"><button class="btn ghost sm" data-calbook="${esc(c.id)}">${I.plus} Ещё запись</button><button class="btn ghost sm" data-calcourse="${esc(c.id)}">${I.plus} Записать на курс</button></div>`;
  if(!L.length)return `<div class="grp">Запланировано</div><p class="snote" style="padding:0 20px 4px">Будущих записей нет. Добавьте одну запись или сразу весь курс с нужным интервалом.</p>`+actions;
  return `<div class="grp">Запланировано · ${L.length}</div>`+L.map(e=>`<div class="vsp"><div class="tx"><b>${esc(fD(e.d))}${e.t?' · '+esc(e.t):' · время не указано'}</b><span>${esc(e.sub)}</span></div>
   <div class="vspb"><button class="btn red sm" data-vsopen="${esc(e.ref)}">Отправить клиенту</button><button class="btn ghost sm" data-calmove="${esc(e.ref)}">Изменить</button><button class="btn ghost sm" data-calics="${esc(e.ref)}">В мой календарь</button><button class="btn ghost sm danger" data-vsdel="${esc(e.ref)}">Удалить</button></div></div>`).join('')+actions;}
VIEWS.cclient=(_v=>function(s){const h=_v.apply(this,arguments);const c=cById(s.id);if(!c||typeof calEvents!=='function')return h;
  const k='<div class="grp">Визиты · ';const i=h.indexOf(k);return i<0?h+vsPlanned(c):h.slice(0,i)+vsPlanned(c)+h.slice(i);})(VIEWS.cclient);
/* в окне «В календарь телефона» — ещё и «Отправить клиенту» */
{const _a=calIcsAsk;calIcsAsk=function(ref){_a(ref);const m=document.querySelector('#fmtm .cx2');if(m&&CALE)m.insertAdjacentHTML('beforebegin',`<button class="btn ghost" data-vsopen="${esc(ref)}">Отправить клиенту</button>`);};}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-vsopen],[data-vsdel],[data-vsdelok],[data-vssend],[data-vstpl],[data-vstplsave],[data-vstpl0]');if(!b)return;e.preventDefault();const d=b.dataset;
  if(d.vsdel){vsDeleteAsk(d.vsdel);return;}
  if(d.vsdelok){vsDelete(d.vsdelok);return;}
  if(d.vsopen){vsSheet(d.vsopen);return;}
  if('vstpl' in d){vsTplSheet();return;}
  if('vstplsave' in d){const v=($('#vstpl')||{}).value||'',remote=vsRemote(VSE);LSset(remote?'klapp-vs-check-tpl':'klapp-vs-tpl',v.trim()||(remote?VS_TPL_CHECK:VS_TPL0));toast('Шаблон сохранён');closeSheet();return;}
  if('vstpl0' in d){const remote=vsRemote(VSE);LSset(remote?'klapp-vs-check-tpl':'klapp-vs-tpl',remote?VS_TPL_CHECK:VS_TPL0);toast('Вернули исходный шаблон');closeSheet();return;}
  if(d.vssend&&VSE){const E=VSE,txt=(($('#vstxt')||{}).value||vsText(E)).trim();statEv('клиенту','запись · '+d.vssend);
    try{crmLog(E.c,{k:'book',ref:E.d});cabSave();}catch(_){}
    if(d.vssend==='ics'){closeSheet();shareFile('Запись-'+E.d+'.ics','text/calendar',btoa(unescape(encodeURIComponent(vsIcs(E)))),txt);return;}
    if(d.vssend==='wa'){closeSheet();openExt('https://wa.me/'+crmDigits(E.c.phone)+'?text='+encodeURIComponent(txt));return;}
    closeSheet();if(navigator.share){navigator.share({text:txt}).catch(()=>{});}else{try{navigator.clipboard.writeText(txt);toast('Текст скопирован');}catch(_){}}return;}
},true);
window.__klappVS={text:(ref,tpl)=>{const E=calEv(ref);return E?vsText(E,tpl):'';},ics:ref=>{const E=calEv(ref);return E?vsIcs(E):'';},geoLong:vsGeoLong,geoAddr:vsGeoAddr,short:vsShortGeo,resolve:vsResolveGeo,point:vsGeoPoint,valid:vsGeoValid,remote:ref=>{const E=calEv(ref);return vsRemote(E);}};
