/* 3.11.4: плашка «Вышла новая версия» для сайта (window.klappNewVer — для проверок) */
window.klappNewVer=function(){newVerBanner();};
function newVerBanner(){if(document.getElementById('nvb'))return;
  var cur='__VER__';
  function show(v){if(v&&v===cur)return;var b=document.createElement('div');b.id='nvb';b.className='nvb';b.setAttribute('role','status');
    b.innerHTML='<span class="tx"><b>Вышла новая версия'+(v?' '+v:'')+'</b><small>Обновление займёт секунду</small></span><button type="button" class="nvbgo">Обновить</button><button type="button" class="nvbx" aria-label="Позже">×</button>';
    b.querySelector('.nvbgo').onclick=function(){location.reload();};b.querySelector('.nvbx').onclick=function(){b.remove();};document.body.appendChild(b);}
  fetch('sw.js',{cache:'no-store'}).then(function(r){return r.text();}).then(function(t){var m=/'(\d+(?:\.\d+)+)'/.exec(t);show(m?m[1]:'');}).catch(function(){show('');});}
try{if('serviceWorker' in navigator&&location.protocol==='https:'&&!window.androidBridge&&!(window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.bridge)&&!/claude\.ai|claudeusercontent/.test(location.host)){navigator.serviceWorker.register('sw.js').then(function(reg){
    var had=!!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange',function(){if(had)newVerBanner();});
    var chk=function(){try{reg.update();}catch(e){}};
    document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')chk();});
    setInterval(chk,30*60*1000);
  }).catch(function(){});}}catch(e){}
contentStart();
setTimeout(firstRun,400);
}
