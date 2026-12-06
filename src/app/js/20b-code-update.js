/* --- 4.2: обновление кода по сети (только приложение Android) ---
   Сайт: code/manifest.json {ver,file,sha256,sig,apk_min,ph[]} + code/index-<ver>.html (подписывает «Выпуск», секрет OTA_SIGN_KEY).
   Скачанное кладётся в DATA/ota/<ver>/ (index.html, capacitor.js, cordova*.js, content/ph/*), запись klapp-ota → ранний загрузчик в shell/head.html. */
const OTA_PUB={"kty":"EC","crv":"P-256","x":"GuD-azS6d49WmEk7T6RBrsUsenzQANRnmTGMZowEP7k","y":"FxT-uWhGGFentYMR44am2qHzYeJiAadWPOLxtv8uZRE"};
let OTA_BUSY=false;
const otaRoot=()=>{const c=cUrl();return c?c.replace(/content\/?$/,''):'';};
const otaGet=()=>{try{return JSON.parse(localStorage.getItem('klapp-ota')||'null');}catch(e){return null;}};
const otaPut=o=>{try{localStorage.setItem('klapp-ota',JSON.stringify(o));}catch(e){}};
const apkVer=()=>{try{return localStorage.getItem('klapp-apk-ver')||'__VER__';}catch(e){return '__VER__';}};
async function otaVerify(text,sigB64){
  const key=await crypto.subtle.importKey('jwk',OTA_PUB,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  const sig=Uint8Array.from(atob(sigB64),c=>c.charCodeAt(0));
  return crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,sig,new TextEncoder().encode(text));}
function otaBanner(ver){if(document.getElementById('nvb'))return;const b=document.createElement('div');b.id='nvb';b.className='nvb';b.setAttribute('role','status');
  b.innerHTML='<span class="tx"><b>Обновление '+esc(ver)+' загружено</b><small>Перезапуск займёт секунду, данные сохранятся</small></span><button type="button" class="nvbgo">Перезапустить</button><button type="button" class="nvbx" aria-label="Позже">×</button>';
  b.querySelector('.nvbgo').onclick=otaSwitchNow;b.querySelector('.nvbx').onclick=()=>b.remove();document.body.appendChild(b);}
function otaSwitchNow(){try{sessionStorage.removeItem('klapp-ota-on');sessionStorage.removeItem('klapp-ota-skip');}catch(e){}
  if(window.Capacitor&&window.Capacitor.nativePromise)window.Capacitor.nativePromise('WebView','setServerAssetPath',{path:'public'}).catch(()=>location.reload());else location.reload();}
/* Техническая диагностика OTA: раз в сутки на версию и причину, только фиксированные коды без текста ошибки. */
function otaStatWhy(why){const s=String(why||'');if(s==='ok')return'ok';if(s.includes('подпись'))return'signature';if(/(^|: )wait$/.test(s)||s==='wait')return'download';if(/manifest/i.test(s))return'manifest';if(/fetch|network|failed/i.test(s))return'network';if(s.includes('нет доступа к файлам'))return'storage';if(s.includes('путь'))return'path';if(s.includes('закрылось'))return'crash';if(s.includes('запуск'))return'startup';return'other';}
function otaReport(kind,ver,why){try{const k='klapp-ota-rep',R=JSON.parse(localStorage.getItem(k)||'{}'),id=kind+'|'+ver+'|'+why,d=todayS();if(R[id]===d)return;R[id]=d;localStorage.setItem(k,JSON.stringify(R));statEv('обновление',{kind,ver:String(ver||'unknown'),why:otaStatWhy(why)});}catch(e){}}
async function codeCheck(manual){
  if(!window.androidBridge||OTA_BUSY)return;const root=otaRoot();if(!root){if(manual)toast('Адрес обновлений не настроен');return;}
  if(!manual&&Date.now()-(+LS('klapp-code-check',0))<5*60*1000)return;   /* 4.28: было раз в 6 часов */
  OTA_BUSY=true;let step='манифест',mv='';
  try{
    const r=await fetch(root+'code/manifest.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error('manifest '+r.status);
    const m=await r.json();LSset('klapp-code-check',Date.now());
    if(!m||!m.ver||!m.file||!m.sha256||!m.sig)throw new Error('manifest');
    if(verCmp(m.ver,'__VER__')<=0){if(manual)toast('Код приложения — последней версии');return;}
    if(m.apk_min&&verCmp(apkVer(),m.apk_min)<0){if(manual)toast('Для версии '+m.ver+' нужен новый APK — попросите его у менеджера');return;}
    mv=m.ver;const o=otaGet();
    if(o&&o.ver===m.ver){if(o.state==='bad'){if(manual)toast('Версия '+m.ver+' не запустилась на этом телефоне — ждём исправления');return;}otaBanner(m.ver);return;}
    step='загрузка';const rf=await fetch(root+m.file+'?t='+Date.now(),{cache:'no-store'});if(!rf.ok)throw new Error('wait');   /* 4.12.4: файла ещё нет на сайте — публикация не закончена */
    const t=await rf.text();
    if(await sha256hex(t)!==m.sha256)throw new Error('wait');
    if(!(await otaVerify(t,m.sig)))throw new Error('подпись');
    step='запись';const cap=await window.__cap;const FS=cap&&cap.FS;if(!FS)throw new Error('нет доступа к файлам');
    const dir='ota/'+String(m.ver).replace(/[^0-9.]/g,'');
    const W=(path,data,enc)=>FS.writeFile(Object.assign({path:dir+'/'+path,data,directory:'DATA',recursive:true},enc?{encoding:'utf8'}:{}));
    for(const f of ['capacitor.js','cordova.js','cordova_plugins.js']){try{const x=await fetch(f);if(x.ok)await W(f,await x.text(),1);}catch(e){}}
    for(const h of (m.ph||[])){const p='content/ph/'+h+'.webp';let x=null;
      try{x=await fetch(p);if(!x.ok)x=null;}catch(e){x=null;}
      if(!x){try{x=await fetch(root+p);if(!x.ok)x=null;}catch(e){x=null;}}
      if(x){try{await W(p,(await blobToURL(await x.blob())).split(',')[1],0);}catch(e){}}}   /* 4.70: одно фото не валит всё обновление */
    /* 4.28: картинки коллекции и тренеров — тоже в папку обновления */
    for(const p of [...new Set(t.match(/content\/img\/[0-9a-f]{16}\.(?:webp|jpg|png)/g)||[])]){let x=null;try{x=await fetch(p);if(!x.ok)x=null;}catch(e){x=null;}
      if(!x){try{x=await fetch(root+p);if(!x.ok)x=null;}catch(e){x=null;}}
      if(x){try{await W(p,(await blobToURL(await x.blob())).split(',')[1],0);}catch(e){}}}
    step='запись кода';await W('index.html',t,1);
    const u=await FS.getUri({path:dir,directory:'DATA'});const path=decodeURIComponent(String(u.uri||'').replace(/^file:\/\//,''));if(!path)throw new Error('путь');
    try{const run=(window.__OTA&&window.__OTA.on)?window.__OTA.ver:'';const L=await FS.readdir({path:'ota',directory:'DATA'});
      for(const e of (L.files||[])){const n=typeof e==='string'?e:e.name;if(n!==String(m.ver)&&n!==run)await FS.rmdir({path:'ota/'+n,directory:'DATA',recursive:true}).catch(()=>{});}}catch(e){}
    otaPut({ver:m.ver,dir:path,state:'ready',tries:0,apk:m.apk_min||''});otaReport('скачана',m.ver,'ok');
    otaBanner(m.ver);
  }catch(e){console.warn('code',e);LSset('klapp-code-check',Date.now()-3*60*1000);   /* 4.28: не вышло (сайт ещё выкладывается, нет сети) — повтор через 2 минуты */const em=String(e&&e.message||e||'?').slice(0,120);otaReport('ошибка',mv,step+': '+em);
    if(manual)toast(em==='wait'?'Обновление ещё выкладывается на сайт — попробуйте через 10–15 минут':em==='подпись'?'Обновление не прошло проверку подписи — установлено не будет':step==='манифест'&&/fetch|network|Failed/i.test(em)?'Не удалось проверить обновления: нет связи с сайтом':'Обновление '+(mv||'')+' не скачалось ('+step+': '+em+'). Причина ушла в статистику');}
  finally{OTA_BUSY=false;}
}
if(window.androidBridge){setTimeout(()=>codeCheck(false),6000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')codeCheck(false);});
  setInterval(()=>{if(document.visibilityState==='visible')codeCheck(false);},3*60*1000);}   /* 4.28: и пока приложение просто открыто */

/* 4.70: что было с прошлым запуском скачанной версии — в статистику */
setTimeout(()=>{try{const f=JSON.parse(localStorage.getItem('klapp-ota-fail')||'null');if(f){localStorage.removeItem('klapp-ota-fail');otaReport('не запустилась',f.v,f.w||'?');}
  if(window.__OTA&&window.__OTA.on){const o=otaGet();if(o&&o.state==='good')otaReport('работает',window.__OTA.ver,'ok');}}catch(e){}},8000);
