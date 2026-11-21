/* запуск: со скачанной базой; если она сломана — пометить и перезапуститься на встроенной */
window.__klappBoot.then(function(B){
  try{__klappMain(B);try{window.__otaOk();}catch(_){}}
  catch(e){
    if(window.__OTA&&window.__OTA.on&&window.__otaFail(String(e&&e.message||e))){console.error('Скачанная версия кода не запустилась, возврат к встроенной',e);return;}
    if(B&&B.cv){try{localStorage.setItem('klapp-content-bad',B.cv);}catch(_){}console.error('Скачанная база не запустилась, возврат к встроенной',e);location.reload();}
    else throw e;
  }
});
/* 4.20: просим браузер не вытеснять данные приложения (карты клиентов) при нехватке места */
try{if(navigator.storage&&navigator.storage.persisted)navigator.storage.persisted().then(p=>{if(!p&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});}).catch(()=>{});}catch(e){}
/* 4.21: без масштабирования двумя пальцами (iPhone игнорирует user-scalable=no) */
try{['gesturestart','gesturechange'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));document.addEventListener('touchmove',e=>{if(e.touches&&e.touches.length>1)e.preventDefault();},{passive:false});}catch(e){}
