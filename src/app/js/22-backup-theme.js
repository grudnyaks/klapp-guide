/* ---------- 3.9: копия данных, менеджер, подпись косметолога ---------- */
let BK=LS('klapp-backup',{last:0,snooze:0});
const bkDays=()=>BK.last?Math.floor((Date.now()-BK.last)/864e5):null;
const bkNeed=()=>(CAB.clients.length>0||(typeof MB!=='undefined'&&MB.cos.length>0))&&(!BK.last||bkDays()>=(BK.auto&&Date.now()-BK.auto<10*864e5?30:7))&&Date.now()>(BK.snooze||0);
function bkLine(){const d=bkDays(),al=(typeof bkAutoLine==='function'&&bkAutoLine())?bkAutoLine()+' · ':'';return al+(BK.last?`Последняя копия: ${new Date(BK.last).toLocaleDateString('ru-RU',{day:'numeric',month:'long'})} · ${d===0?'сегодня':d+' '+plural(d,'день','дня','дней')+' назад'}`:'Копию ещё не сохраняли');}
function bkCard(){if(!bkNeed())return '';return `<div class="bkcard"><span class="hic">${I.safe}</span><span class="tx"><b>Сохраните копию клиентов</b><span>${esc(bkLine())}. Карты клиентов хранятся только на этом телефоне — сохраните копию на Google Диск, в iCloud или в «Избранное» Telegram.</span><span class="bkb"><button class="btn red sm" data-cexport>Сохранить копию</button><button class="btn ghost sm" data-bksnooze>Позже</button></span></span></div>`;}
let MGR=LS('klapp-mgr',{n:'',ch:'wa',c:''});
const mgrOk=()=>!!(MGR.c&&MGR.c.trim());
const MGRCH={wa:'WhatsApp',tg:'Telegram',max:'MAX'};
const mgrCh=()=>MGRCH[MGR.ch]||'WhatsApp';
function mgrUrl(text){const c=MGR.c.trim();
  if(MGR.ch==='max'){let u=c.replace(/^https?:\/\//,'').replace(/^(web\.)?max\.ru\//,'').replace(/^@/,'').replace(/[\s?#].*$/,'');return 'https://max.ru/'+u;}
  if(MGR.ch==='tg'){
    /* 4.58: контакт менеджера в Telegram — номер телефона или имя пользователя. По номеру — t.me/+7…, иначе Telegram открывался
       на главном экране, а не в чате (так работает и «Жду поступления»). */
    const raw=c.replace(/^https?:\/\/t\.me\//,'').replace(/^@/,'').trim(),dg=raw.replace(/\D/g,'');
    if(/^[+\d\s()\-]+$/.test(raw)&&dg.length>=10){let d=dg;if(d.length===11&&d[0]==='8')d='7'+d.slice(1);if(d.length===10)d='7'+d;return 'https://t.me/+'+d;}
    const u=raw.replace(/^\+/,'').replace(/[^\w]/g,'');return 'https://t.me/'+u+'?text='+encodeURIComponent(text);}
  let d=c.replace(/\D/g,'');if(d.length===11&&d[0]==='8')d='7'+d.slice(1);if(d.length===10)d='7'+d;return 'https://wa.me/'+d+'?text='+encodeURIComponent(text);}
/* 4.11: внешняя ссылка (мессенджер менеджера, сайт). В приложении — прямой переход главного окна: Android отдаёт его
   системе как Intent каждый раз (ссылка-«якорь» с target=_blank в WebView срабатывала через раз). Повторное нажатие в течение 1,5 с игнорируем */
let EXT_T=0;
function openExt(url){const now=Date.now();if(now-EXT_T<1500)return;EXT_T=now;
  if(/^mailto:/i.test(url)){try{window.location.href=url;}catch(e){}return;}   /* 4.20: письмо — почтовому приложению телефона */
  const nat=!!(window.androidBridge||(window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.bridge));
  if(nat&&/^https?:/i.test(url)){try{window.location.href=url;return;}catch(e){}}
  let w=null;if(!nat){try{w=window.open(url,'_blank');if(w){try{w.opener=null;}catch(e){}return;}}catch(e){}}
  const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove();}
/* 4.20: письма об ошибках — разработчику */
const DEV_MAIL='grudnyaks@gmail.com';
function devInfo(){const ua=navigator.userAgent||'';const os=/iPhone|iPad/.test(ua)?'iOS '+((ua.match(/OS (\d+[_\d]*)/)||[])[1]||'').replace(/_/g,'.'):/Android/.test(ua)?'Android '+((ua.match(/Android ([\d.]+)/)||[])[1]||''):'браузер';
  const how=window.androidBridge?'приложение':(navigator.standalone||matchMedia('(display-mode: standalone)').matches)?'значок на экране':'вкладка браузера';
  return `Версия приложения: __VER__\nУстройство: ${os} · ${how}\nКод доступа: ${ACC&&ACC.i?'№'+ACC.i:'нет'}`;}
function devMail(subj,body){openExt('mailto:'+DEV_MAIL+'?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(body));}
let PRO=LS('klapp-pro',{salon:'',phone:'',link:''});
if(typeof vsMigrateAddrNote==='function')vsMigrateAddrNote();
const proSign=()=>[QZS.name?'Ваш '+signWho()+': '+QZS.name:'',PRO.salon,PRO.phone,PRO.link].map(x=>(x||'').trim()).filter(Boolean).join(' · ');
const proFoot=t=>{const s=proSign();return (s?s+'. ':'')+t;};
/* 4.46: настройки по роли — «Мой менеджер» только у косметологов (и тренера, куратора); у партнёра — «Мой региональный менеджер»;
   у менеджерских ролей контакты для косметологов, без салона (у партнёра — «Компания») */
const setRole=()=>{let r='';try{r=accRole();}catch(e){}return r;};
const setMgrRole=()=>'mrpb'.includes(setRole()||'x');
function settings39(){const R=setRole(),MR=setMgrRole(),ch=MGR.ch;const ph=ch==='tg'?'@username в Telegram':ch==='max'?'Ссылка на профиль, например https://max.ru/…':'Телефон с WhatsApp, например +7 916 123-45-67';
  const bkTxt=(R==='b'?'В копию входят ваши контакты, фото, избранное, тесты, награды и настройки вида.':MR?`В копию входят база (${R==='r'?'дистрибьюторы':'косметологи'}), заказы и история связи, ожидания поступления, ваши контакты, фото и настройки вида.`:'В копию входят карты клиентов (с отметками о согласии), протоколы, мои препараты, ваши правки схем ухода, свои памятки, заказ и сравнение, избранное, тесты, награды и рекорд игры, карточки и вопросы дня, ваши контакты, фото, менеджер и настройки вида.')+(typeof sklOk==='function'&&sklOk()?' Для куратора также сохраняются прогресс, маршрут и аттестация «Кода доверия».':'');
  const mgrBlock=(MR&&R!=='p')?'':`<div class="grp">${R==='p'?'Мой региональный менеджер':'Мой менеджер'}</div><p class="snote" style="padding:0 20px 8px">Укажите один раз — и «Мой заказ» будет уходить ${R==='p'?'региональному менеджеру':'менеджеру'} в одно касание.</p>`;
  const contTitle=R==='b'?'Мои контакты для подписи':MR?'Мои контакты для '+(R==='r'?'дистрибьюторов':'косметологов'):'Мои контакты для клиентов';
  const contNote=R==='b'?'Появятся внизу карточек препаратов и сторис.':MR?'Появятся внизу карточек препаратов и сторис, которые вы отправляете.':'Появятся внизу шпаргалки по уходу и итогов визита — клиент будет знать, куда написать.';
  const salon=MR&&R!=='p'?'':`<label class="vf" style="padding:0 20px"><span>${R==='p'?'Компания':'Салон или клиника'}</span><input id="pro-salon" value="${esc(PRO.salon||'')}" placeholder="${R==='p'?'Название вашей компании':'Тут можно вписать название вашего салона или клиники'}"></label>${R==='p'?'':`<label class="vf" style="padding:0 20px"><span>Адрес для клиента</span><input id="pro-addr" value="${esc(PRO.addr||'')}" placeholder="Город, улица, дом" autocomplete="street-address"></label><label class="vf" style="padding:0 20px"><span>Примечание для клиента · по желанию</span><input id="pro-note" value="${esc(PRO.note||'')}" placeholder="Например: вход через ресепшен"><small>Не добавляется в общий шаблон автоматически. Чтобы отправлять приписку, добавьте {примечание} в свой шаблон сообщения. В маршрут она не попадает.</small></label><label class="vf" style="padding:0 20px"><span>Адрес или координаты для маршрута · по желанию</span><input id="pro-map" value="${esc(PRO.map||'')}" placeholder="Город, улица, дом или 57.152200, 65.527200"><small>Координаты надёжнее: найдите салон в Яндекс Картах, нажмите на здание и скопируйте «широта, долгота» в это поле. Можно оставить только адрес — приложение использует найденную точку лишь после проверки города, улицы и дома.</small></label>`}`;   /* 4.54: адрес — в сообщение и файл календаря клиенту; 4.93 — отдельный адрес для карты; 4.99 — отдельное примечание */
  return settings39b(ch,ph,mgrBlock,contTitle,contNote,salon,bkTxt);}
function settings39b(ch,ph,mgrBlock,contTitle,contNote,salon,bkTxt){
  return `${mgrBlock}${mgrBlock?`
  <div class="vgrid" style="padding:0 20px"><label class="vf"><span>Имя</span><input id="mgr-n" value="${esc(MGR.n||'')}" placeholder="Например, Валерия"></label><label class="vf"><span>Мессенджер</span><select id="mgr-ch"><option value="max" ${ch==='max'?'selected':''}>MAX</option><option value="tg" ${ch==='tg'?'selected':''}>Telegram</option><option value="wa" ${ch!=='tg'&&ch!=='max'?'selected':''}>WhatsApp</option></select></label></div>
  <label class="vf" style="padding:0 20px"><span>${ch==='tg'?'Имя пользователя':ch==='max'?'Ссылка на профиль в MAX':'Телефон'}</span><input id="mgr-c" value="${esc(MGR.c||'')}" placeholder="${ph}" inputmode="${ch==='wa'||!ch?'tel':ch==='max'?'url':'text'}"></label>${ch==='max'?'<p class="snote" style="padding:0 20px 8px">Ссылку менеджер найдёт в MAX: свой профиль → «Поделиться». Текст заказа скопируется — в чате останется вставить его и отправить.</p>':''}`:''}
  <div class="grp">${contTitle}</div><p class="snote" style="padding:0 20px 8px">${contNote}</p>
  ${salon}
  <div class="vgrid" style="padding:0 20px"><label class="vf"><span>Телефон</span><input id="pro-phone" value="${esc(PRO.phone||'')}" placeholder="+7 …" inputmode="tel"></label><label class="vf"><span>Соцсети или сайт</span><input id="pro-link" value="${esc(PRO.link||'')}" placeholder="@ваш_профиль или сайт"></label></div>
  <div class="signprev"><small>Так подпись увидят ${setMgrRole()?(setRole()==='r'?'дистрибьюторы':'косметологи'):'клиенты'}</small><span id="signprev">${esc(proSign()||'Заполните имя и контакты')}</span></div>
  <div class="prophoto"><span class="pav">${PROPH?`<img src="${PROPH}" alt="Ваше фото">`:I.cam}</span><span class="tx"><b>Ваше фото</b><small>По желанию. Появится внизу «Моей рекомендации», шпаргалки клиенту и результата теста — рядом с контактами.</small><span class="pbtns"><label class="btn ghost sm">${PROPH?'Заменить':'Добавить фото'}<input type="file" accept="image/*" id="pro-photo-in" hidden></label>${PROPH?'<button class="btn ghost sm" data-prophdel>Убрать</button>':''}</span></span></div>
  <div class="grp">Карточки и сторис${setMgrRole()?'':' для клиентов'}</div><p class="snote" style="padding:0 20px 8px">Стиль «Моей рекомендации» и сторис. Его можно поменять и прямо при отправке.</p>
  ${stStyleSeg()}
  <div class="cbtns" style="padding-top:4px"><button class="btn ghost sm" data-tipsty="quote">Сторис «Совет эксперта»</button></div>
  <div class="grp">Резервная копия</div><p class="snote" style="padding:0 20px">${esc(bkLine())}. ${bkTxt}</p>
  <div class="cbtns" style="padding-top:8px"><button class="btn ghost sm" data-cexport>Сохранить копию</button><label class="btn ghost sm" style="cursor:pointer">Загрузить из файла<input type="file" accept="application/json,.json" data-cimport hidden></label>${BK.autof?'<button class="btn ghost sm" data-bkauto>Восстановить автокопию</button>':''}</div>`;}
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.id)return;
  if(t.id==='pro-photo-in'){proPhotoSet(t.files&&t.files[0]);t.value='';return;}
  if(t.id.startsWith('mgr-')){MGR[t.id.slice(4)]=t.value.trim();LSset('klapp-mgr',MGR);if(t.id==='mgr-ch')render(false);else toast('Менеджер сохранён');}
  if(t.id.startsWith('pro-')){PRO[t.id.slice(4)]=t.value.trim();LSset('klapp-pro',PRO);const p=$('#signprev');if(p)p.textContent=proSign()||'Заполните имя и контакты';toast('Сохранено');}});
function v39Click(d,b){
  if('bksnooze' in d){BK.snooze=Date.now()+3*864e5;LSset('klapp-backup',BK);render(false);return true;}
  if('osend2' in d){statEv('заказ',ordCount()+' поз. · '+ordUnits()+' шт. · менеджеру');const c=$('#o-com');if(c){ORD.comment=c.value.trim();ordSave();}const t=orderText();try{navigator.clipboard&&navigator.clipboard.writeText(t).catch(()=>{});}catch(e){}openExt(mgrUrl(t));if(MGR.ch==='max')toast('Текст заказа скопирован — вставьте его в чат MAX и отправьте');else if(MGR.ch==='tg')toast('Текст заказа скопирован — если не подставился, вставьте его в чат');return true;}
  return false;}

/* --- тема и дизайн интерфейса --- */
let TH=LS('klapp-theme','auto'), UIX=LS('klapp-ui','classic');
function setLook(t,u){if(t)TH=t;if(u)UIX=u;LSset('klapp-theme',TH);LSset('klapp-ui',UIX);window.__klappApplyLook&&window.__klappApplyLook(TH,UIX);}
const UIS=[['classic','Классика','Белый, строгий'],['glass','Стекло','Тёплые тона KLAPP'],['aurora','Аврора','Холодное сияние'],
  ['cloud','Облако','Цвет года Pantone 2026'],['frost','Иней','Зима: морозное стекло'],['cherry','Вишня','Тренд: cherry red']];   /* 4.51: «Своя гамма» убрана; 4.53: + «Иней» и «Вишня» (решение 18.11) */
if(UIX==='custom'){UIX='glass';try{localStorage.setItem('klapp-ui',JSON.stringify('glass'));}catch(e){}setTimeout(()=>{try{window.__klappApplyLook&&window.__klappApplyLook(TH,UIX);}catch(e){}},0);}
const UI_HUES=[['Роза',345],['Персик',20],['Песок',40],['Мята',150],['Бирюза',182],['Небо',205],['Лаванда',255],['Слива',295]];
function lookHTML(){return `<div class="grp">Оформление</div><p class="lkh">Тема</p>
  <div class="fsz">${[['auto','Как в системе'],['light','Светлая'],['dark','Тёмная']].map(([v,l])=>`<button data-thm="${v}" aria-pressed="${TH===v}">${l}</button>`).join('')}</div>
  ${TH==='auto'&&window.androidBridge&&verCmp(apkVer(),'4.8')<0?`<p class="dz-note">Чтобы «Как в системе» следовал тёмной теме телефона, установите новую версию приложения (APK 4.8) — её даст менеджер.</p>`:''}
  ${isDemo()?'<p class="snote" style="padding:4px 20px 0">Дизайны и фоны — с кодом доступа.</p>':!featOn('themes')?'':`<p class="lkh">Дизайн</p>
  <div class="uis">${UIS.map(([v,l,sb])=>`<button data-uiset="${v}" aria-pressed="${UIX===v}"><span class="uip uip-${v}" aria-hidden="true"${v==='custom'?` style="${uiHuePv()}"`:''}><i></i><i></i><i></i><u></u></span><b>${l}</b><small>${sb}</small></button>`).join('')}</div>
  ${UIX==='custom'?`<p class="lkh">Своя гамма <em>эксперимент</em></p><div class="dz-hues" role="group" aria-label="Цвет гаммы">${UI_HUES.map(([n,h])=>`<button data-uihue="${h}" aria-pressed="${+LS('klapp-ui-hue',345)===h}" style="--h:${h}"><i></i><small>${n}</small></button>`).join('')}</div><p class="dz-note">Фон и стекло подстраиваются под выбранный цвет, фирменный красный KLAPP остаётся.</p>`:''}`}`;}
function uiHuePv(){const v=window.__klappHueVars?window.__klappHueVars(LS('klapp-ui-hue',345),false):null;if(!v)return '';
  return `--pv-bg:radial-gradient(70% 60% at 100% 0%,${v['--g1'].replace(/,[\d.]+\)$/,',.8)')},transparent 70%),radial-gradient(70% 60% at 0% 45%,${v['--g2'].replace(/,[\d.]+\)$/,',.85)')},transparent 70%),radial-gradient(70% 60% at 90% 100%,${v['--g3'].replace(/,[\d.]+\)$/,',.8)')},transparent 70%),${v['--g-bg']}`;}
/* --- размер шрифта --- */
let FS=LS('klapp-fs',1);
function setFont(v){FS=v;LSset('klapp-fs',v);main.style.zoom=v;document.documentElement.dataset.fs=v>1.1?'big':'';}
function fontHTML(){return `<div class="grp">Размер текста</div><div class="fsz">${[[1,'Обычный'],[1.12,'Крупный'],[1.25,'Очень крупный']].map(([v,l])=>`<button data-fs="${v}" aria-pressed="${FS===v}">${l}</button>`).join('')}</div>`;}

