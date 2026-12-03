/* --- режим процедуры --- */
let RUN=null, WAKE=null;
async function wakeOn(){try{if('wakeLock' in navigator&&!WAKE){WAKE=await navigator.wakeLock.request('screen');WAKE.addEventListener('release',()=>{WAKE=null;});}}catch(e){}}
function wakeOff(){try{WAKE&&WAKE.release();}catch(e){}WAKE=null;}
function runSteps(src,id){
  if(src==='proto'){const p=PROTOS.find(x=>x.id===id);if(!p)return null;return {title:p.name,steps:p.steps.map(st=>{const it=st.type!=='custom'?itemById[st.id]:null;return {tag:st.type==='custom'?'Свой этап':st.type==='my'?_t('Мой препарат'):CATNAME(st.step),name:it?it.name:(st.text||'Свой этап'),sub:it?[brandOf(it),it.art?'арт. '+it.art:''].filter(Boolean).join(' · '):'',how:st.note||(it?it.how:'')||'',min:prMin(st),ph:it&&it._f!=='my'?it._id:null};})};}
  if(src==='menu'){const m=menuById[id];if(!m)return null;return {title:m.n,steps:m.steps.map(st=>{const it=mArt(st.art);const t=String(st.h).match(/(\d+)\s*(?:[–-]\s*(\d+))?\s*мин/);
    /* 4.86: явный min важнее первого числа в тексте — у пилинга сначала указана стартовая экспозиция 5–7. */
    return {tag:st.l,name:st.n,sub:st.art?'арт. '+st.art:'Подготовка',how:st.h,min:Number.isFinite(st.min)?st.min:(t?+(t[2]||t[1]):0),ph:it?it._id:null};})};}
  const k=itemById[id];if(!k||!k.steps)return null;
  return {title:'Набор «'+k.sub+'»',steps:k.steps.map((st,i)=>{const m=String(st.how||'').match(/(\d+)\s*(?:[–-]\s*(\d+))?\s*мин/);return {tag:'Процедурный набор',name:st.name,sub:st.dose||'',how:st.how||'',min:m?+(m[2]||m[1]):0,ph:null};})};}
VIEWS.run=function(s){const R=runSteps(s.src,s.id);if(!R)return VIEWS.home();
  if(!RUN||RUN.key!==s.src+s.id){RUN={key:s.src+s.id,i:0,left:null,tm:null};}
  const st=R.steps[RUN.i], n=R.steps.length; if(RUN.left===null) RUN.left=st.min*60;
  setTop(R.title,true); wakeOn();
  const mm=x=>String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0');
  return `<div class="runbar">${R.steps.map((_,i)=>`<i class="${i<RUN.i?'d':i===RUN.i?'c':''}"></i>`).join('')}</div>
   <section class="runc" id="runc"><p class="rk">Этап ${RUN.i+1} из ${n} · ${esc(st.tag)}</p>
    ${st.ph&&PH[st.ph]?`<div class="rph"><img src="${PH[st.ph]}" alt=""></div>`:''}
    <h1 class="rn">${nice(st.name)}</h1>${st.sub?`<p class="rs">${esc(st.sub)}</p>`:''}
    ${st.how?`<p class="rh">${nice(st.how)}</p>`:''}
    ${st.min?`<div class="rtm"><b id="rtime">${mm(RUN.left)}</b><div><button class="btn red" data-rtimer>${RUN.tm?'Пауза':RUN.left<st.min*60&&RUN.left>0?'Продолжить':'Старт таймера'}</button><button class="btn ghost sm" data-rreset>Сбросить</button></div></div>`:''}
   </section>
   <div class="wnav runnav"><button class="btn ghost" data-rgo="-1" ${RUN.i===0?'disabled':''}>← Назад</button><button class="btn red" data-rgo="1">${RUN.i+1<n?'Следующий этап →':'Завершить'}</button></div>
   <p class="snote" style="padding:10px 20px 0;text-align:center">Экран не гаснет, пока открыт режим процедуры. Листайте этапы свайпом.</p>`;};
function runTick(){if(!RUN||!RUN.tm)return;RUN.left=Math.max(0,RUN.left-1);const el=document.getElementById('rtime');if(el)el.textContent=String(Math.floor(RUN.left/60)).padStart(2,'0')+':'+String(RUN.left%60).padStart(2,'0');
  if(RUN.left<=0){clearInterval(RUN.tm);RUN.tm=null;buzz([200,100,200]);try{const c=audioCtx();if(c){tone(c,c.currentTime+.02,880,.25,'sine',.15);tone(c,c.currentTime+.32,880,.25,'sine',.15);tone(c,c.currentTime+.62,1175,.5,'sine',.15);}}catch(e){}toast('Время этапа вышло');render(false);}}
function runClick(d){
  if(d.runp){try{statEv('процедура','свой протокол');}catch(e){}go({view:'run',src:'proto',id:d.runp});return true;}
  if(d.runk){try{statEv('процедура','набор '+((itemById[d.runk]||{}).art||''));}catch(e){}go({view:'run',src:'kit',id:d.runk});return true;}
  if('rtimer' in d&&RUN){if(RUN.tm){clearInterval(RUN.tm);RUN.tm=null;}else{audioCtx();RUN.tm=setInterval(runTick,1000);}render(false);return true;}
  if('rreset' in d&&RUN){clearInterval(RUN.tm);RUN.tm=null;RUN.left=null;render(false);return true;}
  if(d.rgo&&RUN){const R=runSteps(state.src,state.id);const n=R.steps.length;const k=RUN.i+(+d.rgo);clearInterval(RUN.tm);RUN.tm=null;RUN.left=null;
    if(k>=n){RUN=null;wakeOff();toast('Процедура завершена');history.back();return true;} RUN.i=Math.max(0,k);buzz(10);render(true);return true;}
  return false;}
(function(){let x0=null;document.addEventListener('touchstart',e=>{if(state.view==='run')x0=e.touches[0].clientX;},{passive:true});
 document.addEventListener('touchend',e=>{if(state.view!=='run'||x0===null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>70)runClick({rgo:dx<0?'1':'-1'});},{passive:true});})();
/* --- сообщить об ошибке --- */
function errSheet(id){const p=itemById[id];if(!p)return;let m=document.getElementById('fmtm');if(m)m.remove();m=document.createElement('div');m.id='fmtm';m.className='fmtm';
  const parts=['Описание','Применение','Органолептика','Активы','Состав INCI','Фото','Объём или артикул','Другое'];
  m.innerHTML=`<div class="fmtc" role="dialog" aria-label="Сообщить об ошибке"><b>Ошибка в карточке</b><p class="snote" style="margin:0">${esc(p._f==='kit'?'Набор «'+p.sub+'»':p.name)} · ${esc(p._l.name)} · арт. ${esc(p.art)}</p>
   <div class="syms" style="padding:0">${parts.map(x=>`<button data-errp="${x}" aria-pressed="false">${x}</button>`).join('')}</div>
   <textarea id="errt" class="vsel" rows="3" placeholder="Что не так и как должно быть"></textarea>
   <p class="snote" style="margin:0">Письмо уйдёт разработчику приложения. Если почта на телефоне не настроена — «Другим способом».</p>
   <button class="btn red" data-errsend="${esc(id)}">Отправить разработчику</button><button class="btn ghost" data-errsend="${esc(id)}" data-errshare="1">Другим способом</button><button class="cx2" data-fmt="x">Отмена</button></div>`;
  document.body.appendChild(m);}
function v34Click(d,b){
  if(d.qdx!==undefined){QDX=QDX===todayS()?null:todayS();render(false);return true;}
  if(d.qd!==undefined){const t=todayS();if(DQ.days[t])return true;const q=dayQuestion(t,'qd');const i=+d.qd;DQ.days[t]={a:i,ok:i===q.c};QDX=t;LSset('klapp-daily',DQ);statEv('вопрос дня',i===q.c?'верно':'неверно');{const hg=hidCheck();if(hg.length)setTimeout(()=>flash(hg.map(k=>({hid:k}))),700);}buzz(i===q.c?15:[30,50,30]);render(false);return true;}
  if(d.fcflip!==undefined&&FCS&&!FCS.flip&&!b.closest('[data-g],[data-item],[data-line]')){FCS.flip=true;render(false);setTimeout(()=>{const w=document.querySelector('.fc~.wnav');if(w)w.scrollIntoView({block:'nearest',behavior:'smooth'});},80);return true;}
  if(d.fcans!==undefined){fcAnswer(d.fcans==='1');try{statCount('карточки');}catch(e){}return true;}
  if('season' in d){go({view:'season'});return true;}
  if('advent' in d){go({view:'advent'});return true;}
  if(d.advd){go({view:'advday',d:d.advd});return true;}
  if(d.advq){const [dd,i]=d.advq.split('|').map(Number);advAnswer(dd,i);return true;}
  if(d.pxcopy){const q=itemById[d.pxcopy];const t=q&&q.px&&q.px.say;if(t){(async()=>{try{await navigator.clipboard.writeText(t);toast('Фраза скопирована');}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');toast('Фраза скопирована');}catch(_){}a.remove();}})();}return true;}
  if(d.errgo){errSheet(d.errgo);return true;}
  if(d.errp){const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);return true;}
  if(d.errsend){const p=itemById[d.errsend];const parts=[...document.querySelectorAll('[data-errp][aria-pressed="true"]')].map(x=>x.dataset.errp);const t=(document.getElementById('errt')||{}).value||'';
    const m=document.getElementById('fmtm');if(m)m.remove();
    const what=`${p._f==='kit'?'Набор «'+p.sub+'»':p.name} (${p._l.name}, арт. ${p.art})`;
    const body=`${what}\nРаздел: ${parts.join(', ')||'не указан'}\nКомментарий: ${t.trim()||'—'}\n${QZS.name?'От: '+QZS.name+'\n':''}\n${devInfo()}`;
    if(d.errshare)doShare('KLAPP Pro · ошибка в карточке\n'+body+'\n\nДля разработчика: '+DEV_MAIL);else devMail('KLAPP Pro · ошибка в карточке: '+what,body);return true;}
  if(d.fs){setFont(+d.fs);render(false);return true;}
  if(contentClick(d))return true;
  if(d.thm){setLook(d.thm,null);buzz(8);render(false);return true;}
  if(d.uiset){setLook(null,d.uiset);buzz(8);render(false);return true;}
  if('stinfo' in d){stInfo();return true;}
  if(d.uihue){LSset('klapp-ui-hue',+d.uihue);setLook(null,'custom');buzz(8);render(false);return true;}
  if(runClick(d))return true;
  return false;}
