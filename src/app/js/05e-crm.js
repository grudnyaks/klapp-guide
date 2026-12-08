/* ---------- 4.29: кабинет — связь с клиентом, готовые сообщения, итоги напоминаний, фото «до и после», «Мой месяц» ----------
   Журнал касаний: c.log=[{d:'ГГГГ-ММ-ДД',k:'remind'|'invite'|'rebuy',ref,ch,r:''|'buy'|'book'|'no'}] — только на телефоне, в копию входит.
   Фото клиентов — IndexedDB 'cph' {cid:[{id,d,u}]} (в localStorage не поместятся), в копию входят. Префикс crm. */
const crmDigits=p=>{let d=String(p||'').replace(/\D/g,'');if(d.length===11&&d[0]==='8')d='7'+d.slice(1);if(d.length===10)d='7'+d;return d.length>=11?d:'';};
const crmFirst=c=>String(c.name||'').trim().split(/\s+/)[0]||'';
const crmLog=(c,e)=>{c.log=Array.isArray(c.log)?c.log:[];if(e&&String(e.ref||'').indexOf(',')>=0){String(e.ref).split(',').forEach(id=>crmLog(c,Object.assign({},e,{ref:id})));return;}c.log.push(Object.assign({d:todayS(),r:''},e));if(c.log.length>300)c.log=c.log.slice(-300);};
const crmLast=(c,k,ref,days)=>{const L=(c.log||[]).filter(e=>e.k===k&&(ref==null||e.ref===ref)&&dDiff(e.d,todayS())<=(days||30));return L[L.length-1]||null;};
/* --- кнопки связи в карте клиента --- */
function crmContactHTML(c){const d=crmDigits(c.phone);if(!d)return '';
  return `<div class="crmct"><a class="btn ghost sm" href="tel:+${d}">Позвонить</a><button class="btn ghost sm" data-crmgo="wa|${esc(c.id)}">WhatsApp</button><button class="btn ghost sm" data-crmgo="tg|${esc(c.id)}">Telegram</button></div>`;}
function crmOpen(ch,c,text){const d=crmDigits(c.phone);
  if(text){try{navigator.clipboard&&navigator.clipboard.writeText(text).catch(()=>{});}catch(e){}}
  if(ch==='wa'&&d){openExt('https://wa.me/'+d+(text?'?text='+encodeURIComponent(text):''));return;}
  if(ch==='tg'&&d){if(text)toast('Текст скопирован — вставьте его в чат');openExt('https://t.me/+'+d);return;}
  if(text)shareInvite(text);}
/* --- готовые сообщения: три тона --- */
const CRM_TONES=[['soft','Мягко'],['use','С пользой'],['visit','С поводом']];
function crmTexts(c,kind,ref){const nm=crmFirst(c),hi=nm?nm+', здравствуйте!':'Здравствуйте!',sg=proSign()?'\n\n'+proSign():'';
  if(kind==='hc'){/* 4.38: после визита без домашнего ухода — спросить о коже */
    return {soft:`${hi} Как ваша кожа после процедуры? Всё ли спокойно, нет ли стянутости? Напишите — мне важно, как вы себя чувствуете.${sg}`,
      use:`${hi} Как кожа после процедуры? Чтобы результат держался дольше, дома достаточно одного средства — могу подсказать какое, коротко и без лишнего.${sg}`,
      visit:`${hi} Как кожа после процедуры? Если хотите, на следующем визите сравним фото и подберём домашний уход, который продлит результат.${sg}`};}
  if(kind==='bd'){/* 4.43: день рождения из календаря */
    return {soft:`${hi} С днём рождения! Пусть этот год будет лёгким, а кожа — сияющей и спокойной. Спасибо, что доверяете мне заботу о себе.${sg}`,
      use:`${hi} С днём рождения! Желаю здоровья, радости и сияющей кожи. Если захотите подарить себе уход — у меня есть для вас идеи, просто напишите.${sg}`,
      visit:`${hi} С днём рождения! Приглашаю на праздничный уход — освежим кожу и подберём что-то приятное. Когда вам удобно?${sg}`};}
  if(kind==='remind'){const pl=(c.plans||[]).find(p=>p.id===ref),k=pl&&planCalc(pl);if(!k)return null;const p=k.p,n='«'+p.name+'»',when=k.left>0?'примерно '+fD(k.end):'уже на днях';
    const eff=(p.effects||[]).slice(0,2).map(s=>String(s).replace(/[.;]+$/,'').toLowerCase()).join(', ');
    return {soft:`${hi} Как ваша кожа, всё ли нравится в уходе? По моим расчётам ${n} скоро закончится. Если захотите продолжить без перерыва — напишите, я подготовлю для вас новую упаковку.${sg}`,
      use:`${hi} ${n} у вас подходит к концу — ${when}. Чтобы результат не откатился, лучше не делать паузу${eff?': средство даёт '+eff:''}. Подготовить для вас следующую упаковку?${sg}`,
      visit:`${hi} Напоминаю: ${n} закончится ${when}. Заодно приглашаю на короткий осмотр — посмотрим, как изменилась кожа, и при необходимости скорректируем уход. Когда вам удобно?${sg}`};}
  const co=clientCourse(c);if(!co)return null;const t=kitTitle(co.k),w=co.state==='late'?'лучше не откладывать':co.state==='now'?'лучше всего до '+fD(co.to):'лучше всего '+fRange(co.from,co.to);
  return {soft:`${hi} Как кожа после прошлой процедуры? Подходит время ${co.next}-й процедуры курса ${t}. Когда вам было бы удобно прийти?${sg}`,
    use:`${hi} Пора на ${co.next}-ю процедуру курса ${t}: ${w}. Курс работает накопительно — важно выдержать интервал, чтобы закрепить результат. Записать вас?${sg}`,
    visit:`${hi} Подходит время ${co.next}-й процедуры курса ${t} — ${w}. На визите заодно проверим, как работает домашний уход, и подберём, что добавить. Какой день вам подходит?${sg}`};}
let CRMM=null;
function crmMsg(cid,kind,ref){const c=cById(cid);if(!c)return;const T=crmTexts(c,kind,ref);if(!T){toast('Не удалось собрать сообщение');return;}
  CRMM={cid,kind,ref:ref||'',tone:LS('klapp-crm-tone','soft'),T};if(!T[CRMM.tone])CRMM.tone='soft';const d=crmDigits(c.phone);
  sheet(`<b>${kind==='consult'?'Согласованный контакт':kind==='remind'?'Напомнить о средстве':kind==='hc'?'Спросить о коже':kind==='bd'?'Поздравить с днём рождения':'Пригласить на процедуру'}</b><p class="snote" style="margin:-4px 0 6px">${esc(c.name)} · текст можно поправить перед отправкой.</p>
   <div class="fsz stsg" role="group" aria-label="Тон">${CRM_TONES.map(([k,l])=>`<button data-crmtone="${k}" aria-pressed="${CRMM.tone===k}">${l}</button>`).join('')}</div>
   <textarea id="crmtxt" class="crmtxt" rows="7">${esc(T[CRMM.tone])}</textarea>
   ${d?`<button class="btn red" data-crmsend="wa">Отправить в WhatsApp</button><button class="btn" data-crmsend="tg">Открыть Telegram</button>`:'<p class="snote">Телефон клиента не указан — отправьте удобным способом.</p>'}
   <button class="btn ${d?'ghost':'red'}" data-crmsend="share">Другим способом</button><button class="cx2" data-sheetx>Отмена</button>`);}
/* --- итог касания: кнопки в строке назначения и в сводке карты --- */
function crmPlanBtns(c,pl,k){if(!k||!k.due)return '';const e=crmLast(c,'remind',pl.id,30);
  return `<button class="btn ghost sm" data-crmmsg="${esc(c.id)}|remind|${esc(pl.id)}">${e?'Написать ещё раз':'Написать клиенту'}</button>${e&&!e.r?`<button class="btn ghost sm" data-crmres="${esc(c.id)}|remind|${esc(pl.id)}|no">Нет ответа</button>`:''}`;}
const crmPlanNote=(c,pl)=>{const e=crmLast(c,'remind',pl.id,30);return e?`<div class="crmnote">Написали ${fD(e.d)}${e.r==='no'?' · нет ответа, напомним через неделю':''}</div>`:'';};
function crmInviteBtns(c,co){const e=crmLast(c,'invite',co.k._id,30);
  return `<button class="btn red" data-crmmsg="${esc(c.id)}|invite|${esc(co.k._id)}">${e?'Пригласить ещё раз':'Пригласить на '+co.next+'-ю процедуру'}</button>${e&&!e.r?`<button class="btn ghost" data-crmres="${esc(c.id)}|invite|${esc(co.k._id)}|book">Есть запись</button><button class="btn ghost" data-crmres="${esc(c.id)}|invite|${esc(co.k._id)}|no">Нет ответа</button>`:''}`;}
const crmSnoozed=(o)=>!!(o&&o.snz&&o.snz>todayS());
function crmRebuy(c,pl){const e=crmLast(c,'remind',pl.id,30);if(e&&!e.r)e.r='buy';crmLog(c,{k:'rebuy',ref:pl.id,by:e?1:0});delete pl.snz;}
/* --- фото клиента: «до и после» --- */
let CPH={};
try{window.__kcGet('cph').then(o=>{if(o&&typeof o==='object'){const ids=new Set(CAB.clients.map(c=>c.id));Object.keys(o).forEach(k=>{if(ids.has(k)&&Array.isArray(o[k]))CPH[k]=o[k].filter(p=>p&&/^data:image\//.test(p.u||''));});if(state.view==='cclient')render(false);}}).catch(()=>{});}catch(e){}
const cphSave=()=>{try{window.__kcSet('cph',CPH).catch(()=>toast('Не удалось сохранить фото — мало памяти'));}catch(e){}};
const cphOf=cid=>(CPH[cid]||[]).slice().sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
function cphHTML(c){const L=cphOf(c.id);
  return `<div class="grp">Фото · ${L.length}</div>${L.length?`<div class="cphs">${L.map(p=>`<button data-cphv="${esc(c.id)}|${esc(p.id)}"><img src="${p.u}" alt="Фото от ${fD(p.d)}" loading="lazy"><span>${fD(p.d)}</span></button>`).join('')}</div>`:'<p class="snote" style="padding:0 20px 4px">Фото «до и после» — лучший довод продолжать курс. Хранятся только на этом телефоне; снимайте с согласия клиента.</p>'}
   <div class="cbtns" style="padding-top:8px"><label class="btn ghost sm" style="cursor:pointer">${I.plus} Добавить фото<input type="file" accept="image/*" data-cphadd="${esc(c.id)}" hidden></label>${L.length>1?`<button class="btn red sm" data-cphcmp="${esc(c.id)}">До и после</button>`:''}</div>`;}
function cphAdd(cid,file){if(!file||!/^image\//.test(file.type))return;const r=new FileReader();
  r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1100/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);
      (CPH[cid]=CPH[cid]||[]).push({id:uid(),d:todayS(),u:cv.toDataURL('image/jpeg',0.8)});if(CPH[cid].length>40)CPH[cid].shift();cphSave();render(false);toast('Фото добавлено');};im.onerror=()=>toast('Не удалось открыть фото');im.src=r.result;};r.readAsDataURL(file);}
function cphView(cid,pid){const c=cById(cid),p=(CPH[cid]||[]).find(x=>x.id===pid);if(!c||!p)return;
  sheet(`<b>${esc(c.name)} · ${fD(p.d)}</b><div class="cphbig"><img src="${p.u}" alt=""></div>
   <label class="vf"><span>Дата снимка</span><input type="date" id="cphd" value="${esc(p.d)}" data-cphdate="${esc(cid)}|${esc(pid)}"></label>
   <div class="fsz stsg"><button data-cphset="${esc(cid)}|${esc(pid)}|a" aria-pressed="${c.phA===pid}">Это «до»</button><button data-cphset="${esc(cid)}|${esc(pid)}|b" aria-pressed="${c.phB===pid}">Это «после»</button></div>
   <button class="btn ghost" data-cphdel="${esc(cid)}|${esc(pid)}" style="border-color:var(--red);color:var(--red)">Удалить фото</button><button class="cx2" data-sheetx>Закрыть</button>`);}
function cphPair(c){const L=cphOf(c.id);if(L.length<2)return null;let a=L.find(p=>p.id===c.phA)||L[0],b=L.find(p=>p.id===c.phB)||L[L.length-1];if(a===b){a=L[0];b=L[L.length-1];}return [a,b];}
/* 4.41: «до и после» — тем же бланком, что и остальные памятки (стиль, подпись); старый рисунок — cphCanvas0 */
async function cphCanvas(c){const pr=cphPair(c);if(!pr)return null;const ims=await Promise.all(pr.map(p=>new Promise(ok=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>ok(null);im.src=p.u;})));
  const days=dDiff(pr[0].d,pr[1].d);
  return drawSheet({kicker:'До и после',title:firstName(c.name),sub:days>0?'Между снимками — '+days+' '+plural(days,'день','дня','дней'):'',pair:pr.map((p,i)=>({im:ims[i],t:(i?'После · ':'До · ')+fD(p.d)})),sections:[],foot:proFoot('Спасибо, что доверяете мне свою кожу.')});}
async function cphCanvas0(c){await fontsReady();const pr=cphPair(c);if(!pr)return null;const ims=await Promise.all(pr.map(p=>new Promise(ok=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>ok(null);im.src=p.u;})));
  const W=1080,P=40,G=16,cw=(W-2*P-G)/2,ch=Math.round(cw*1.33),H=150+ch+150,cv=document.createElement('canvas'),x=cv.getContext('2d');shSize(cv,x,W,H);
  x.fillStyle='#ffffff';x.fillRect(0,0,W,H);x.fillStyle='#111';x.font='500 44px Jost';x.fillText('До и после',P,86);x.fillStyle='#ff4438';x.fillRect(P,110,56,4);
  ims.forEach((im,i)=>{const X=P+i*(cw+G),Y=150;x.save();x.beginPath();if(x.roundRect)x.roundRect(X,Y,cw,ch,28);else x.rect(X,Y,cw,ch);x.clip();x.fillStyle='#eee';x.fillRect(X,Y,cw,ch);
    if(im){const k=Math.max(cw/im.width,ch/im.height);x.drawImage(im,X+(cw-im.width*k)/2,Y+(ch-im.height*k)/2,im.width*k,im.height*k);}x.restore();
    x.fillStyle='rgba(17,17,17,.78)';x.beginPath();if(x.roundRect)x.roundRect(X+16,Y+ch-72,260,54,27);else x.rect(X+16,Y+ch-72,260,54);x.fill();x.fillStyle='#fff';x.font='500 27px Jost';x.fillText((i?'После · ':'До · ')+fD(pr[i].d),X+36,Y+ch-36);});
  const days=dDiff(pr[0].d,pr[1].d),sg=proSign();x.fillStyle='#5d5d57';x.font='400 28px Jost';x.fillText(days>0?'Между снимками — '+days+' '+plural(days,'день','дня','дней'):'',P,150+ch+58);
  if(sg){x.fillStyle='#111';x.font='500 28px Jost';x.fillText(sg.split('\n')[0].slice(0,60),P,150+ch+104);}
  return cv;}
async function cphCompare(cid){const c=cById(cid);if(!c)return;const cv=await cphCanvas(c);if(!cv){toast('Нужно хотя бы два фото');return;}
  sheet(`<b>До и после</b><p class="snote" style="margin:-4px 0 6px">Какие снимки сравнивать, можно выбрать: откройте фото и отметьте «до» или «после».</p><div class="recpv"><img src="${cv.toDataURL('image/jpeg',0.8)}" alt="До и после"></div>
   <button class="btn red" data-cphsend="${esc(cid)}">Отправить клиенту картинкой</button><button class="cx2" data-sheetx>Закрыть</button>`);}
/* --- «Мой месяц» и цель недели --- */
function crmMonth(ym){let v=0,nw=0,ct=0,rb=0,back=0,hn=0,hy=0;
  CAB.clients.forEach(c=>{if(String(c.created||'').slice(0,7)===ym)nw++;const L=c.log||[];
    (c.visits||[]).forEach(x=>{if(String(x.date).slice(0,7)!==ym)return;v++;if(x.hn==='y'){hn++;if(x.hc==='y')hy++;}if(L.some(e=>e.k==='invite'&&e.d<=x.date&&dDiff(e.d,x.date)<=21))back++;});
    L.forEach(e=>{if(String(e.d).slice(0,7)!==ym)return;if(e.k==='remind'||e.k==='invite')ct++;if(e.k==='rebuy'){rb++;if(e.by)back++;}});});
  return {v,nw,ct,rb,back,hn,hy};}
function crmWeek(){const t=new Date(),wd=(t.getDay()+6)%7,mon=addD(todayS(),-wd);let n=0;
  CAB.clients.forEach(c=>{(c.visits||[]).forEach(x=>{if(x.date>=mon&&x.date<=todayS())n++;});(c.log||[]).forEach(e=>{if(e.d>=mon&&(e.k==='remind'||e.k==='invite'))n++;});});return n;}
const CRM_GOAL=5;
function crmMonthHTML(){if(!CAB.clients.length)return '';const now=new Date(),ym=iso(now).slice(0,7),pv=new Date(now.getFullYear(),now.getMonth()-1,1),ymp=iso(pv).slice(0,7),M=crmMonth(ym),Pm=crmMonth(ymp),w=crmWeek(),pc=Math.min(100,Math.round(w/CRM_GOAL*100));
  const dl=(a,b)=>b?(a>b?` <i class="up">+${a-b}</i>`:a<b?` <i class="dn">−${b-a}</i>`:''):'';
  const mn=now.toLocaleDateString('ru-RU',{month:'long'});
  return `<div class="crmm"><div class="crmh"><b>Мой ${esc(mn)}</b><span>в сравнении с прошлым месяцем</span></div>
   <div class="crmg">${[[M.v,Pm.v,plural(M.v,'визит','визита','визитов')],[M.nw,Pm.nw,plural(M.nw,'новый клиент','новых клиента','новых клиентов')],[M.ct,Pm.ct,plural(M.ct,'сообщение','сообщения','сообщений')+' клиентам'],[M.back,Pm.back,'вернулись по напоминанию']].map(([a,b,l])=>`<div><b>${a}${dl(a,b)}</b><span>${l}</span></div>`).join('')}</div>
   ${M.hn?`<div class="crmw crmhc"><span>Домашний уход: назначен в ${M.hn} ${plural(M.hn,'визите','визитах','визитах')}, приобретён — ${M.hy}</span><b>${Math.round(M.hy/M.hn*100)}%</b></div>`:''}
   <div class="crmw"><span>Цель недели: ${CRM_GOAL} касаний — визиты и сообщения клиентам</span><b>${Math.min(w,CRM_GOAL)} из ${CRM_GOAL}${w>=CRM_GOAL?' ✓':''}</b><i><u style="width:${Math.max(3,pc)}%"></u></i></div></div>`;}
/* опыт за работу с клиентами: визит 4, сообщение 3, докупка 5; не больше 400 всего */
function crmXP(){let x=0;try{CAB.clients.forEach(c=>{x+=(c.visits||[]).length*4;(c.log||[]).forEach(e=>{x+=e.k==='rebuy'?5:3;});});}catch(e){}return Math.min(400,x);}
/* --- быстрый клиент: только имя --- */
function crmQuickAdd(){const el=$('#cqname'),name=el?el.value.trim():'';if(!name){toast('Введите имя клиента');if(el)el.focus();return;}
  const c={id:uid(),created:todayS(),visits:[],plans:[],name,phone:'',year:'',skin:'',note:''};CAB.clients.push(c);cabSave();statEv('клиент','новый');go({tab:'cab',view:'cclient',id:c.id});toast('Клиент добавлен — детали можно внести позже');}
function crmQuickHTML(){return `<div class="cqadd"><input id="cqname" autocomplete="off" maxlength="60" placeholder="Новый клиент: имя — и «Добавить»" aria-label="Имя нового клиента"><button class="btn red sm" data-cqadd>Добавить</button></div>`;}
function crmClick(d,b){
  if('cqadd' in d){crmQuickAdd();return true;}
  if(d.crmgo){const [ch,cid]=d.crmgo.split('|');const c=cById(cid);if(c)crmOpen(ch,c,'');return true;}
  if(d.crmmsg){const [cid,kind,ref]=d.crmmsg.split('|');crmMsg(cid,kind,ref);return true;}
  if(d.crmtone&&CRMM){CRMM.tone=d.crmtone;LSset('klapp-crm-tone',CRMM.tone);document.querySelectorAll('[data-crmtone]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.crmtone===CRMM.tone));const t=$('#crmtxt');if(t)t.value=CRMM.T[CRMM.tone];return true;}
  if(d.crmsend&&CRMM){const c=cById(CRMM.cid);if(!c)return true;const text=(($('#crmtxt')||{}).value||'').trim();if(!text){toast('Текст пустой');return true;}
    crmLog(c,{k:CRMM.kind,ref:CRMM.ref,ch:d.crmsend});cabSave();statEv('касание',CRMM.kind==='remind'?'напоминание':CRMM.kind==='hc'?'после визита':'приглашение');const m=document.getElementById('fmtm');if(m)m.remove();
    const w=crmWeek();if(w===CRM_GOAL)setTimeout(()=>toast('Цель недели выполнена: '+CRM_GOAL+' касаний ✓'),1200);
    crmOpen(d.crmsend,c,text);CRMM=null;render(false);return true;}
  if(d.crmres){const [cid,kind,ref,r]=d.crmres.split('|');const c=cById(cid);if(!c)return true;const e=crmLast(c,kind,ref,30);if(e)e.r=r;
    if(kind==='remind'){const pl=(c.plans||[]).find(p=>p.id===ref);if(pl)pl.snz=addD(todayS(),7);toast('Напомним ещё раз через неделю');}
    else{c.invSnz=addD(todayS(),r==='book'?14:7);toast(r==='book'?'Отлично! Приглашение убрано из списка':'Напомним ещё раз через неделю');}
    cabSave();render(false);return true;}
  if(d.cphv){const [cid,pid]=d.cphv.split('|');cphView(cid,pid);return true;}
  if(d.cphset){const [cid,pid,w]=d.cphset.split('|');const c=cById(cid);if(c){const key=w==='a'?'phA':'phB';c[key]=c[key]===pid?'':pid;cabSave();cphView(cid,pid);}return true;}
  if(d.cphdel){const [cid,pid]=d.cphdel.split('|');CPH[cid]=(CPH[cid]||[]).filter(p=>p.id!==pid);cphSave();const m=document.getElementById('fmtm');if(m)m.remove();render(false);toast('Фото удалено');return true;}
  if(d.cphcmp){cphCompare(d.cphcmp);return true;}
  if(d.cphsend){const c=cById(d.cphsend);if(c&&cphPair(c))askFormat({doc:1,title:'До и после',file:'do-i-posle-'+todayS(),short:'До и после',canvas:()=>cphCanvas(c)});return true;}
  return false;}
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset)return;
  if(t.dataset.cphadd){cphAdd(t.dataset.cphadd,t.files&&t.files[0]);t.value='';}
  else if(t.dataset.cphdate){const [cid,pid]=t.dataset.cphdate.split('|');const p=(CPH[cid]||[]).find(x=>x.id===pid);if(p&&/^\d{4}-\d{2}-\d{2}$/.test(t.value)){p.d=t.value;cphSave();render(false);}}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='cqname'){e.preventDefault();crmQuickAdd();}});
window.__klappCrm={month:()=>crmMonth(todayS().slice(0,7)),week:()=>crmWeek(),xp:()=>crmXP(),texts:(cid,k,ref)=>crmTexts(cById(cid),k,ref),photos:cid=>cphOf(cid).length,
  addPhoto:(cid,u,d)=>{(CPH[cid]=CPH[cid]||[]).push({id:uid(),d:d||todayS(),u});render(false);},pair:async cid=>{const cv=await cphCanvas(cById(cid));return cv?cv.toDataURL('image/jpeg',.7):null;}};
