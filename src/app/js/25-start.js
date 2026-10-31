/* запуск: со скачанной базой; если она сломана — пометить и перезапуститься на встроенной */
window.__klappBoot.then(function(B){
  try{__klappMain(B);try{window.__otaOk();}catch(_){}}
  catch(e){
    if(window.__OTA&&window.__OTA.on&&window.__otaFail()){console.error('Скачанная версия кода не запустилась, возврат к встроенной',e);return;}
    if(B&&B.cv){try{localStorage.setItem('klapp-content-bad',B.cv);}catch(_){}console.error('Скачанная база не запустилась, возврат к встроенной',e);location.reload();}
    else throw e;
  }
});
