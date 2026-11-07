/* ---------- 4.10: «Мои препараты» — препараты других брендов, которые косметолог заносит сам ----------
   Не попадают в каталог, поиск, тесты, награды, избранное и заказ. Живут только в Кабинете:
   назначения домой, авторские протоколы (с таймером в режиме процедуры), отдельные препараты визита.
   Регистрируются в itemById с _f:'my' и id 'my:…' — так назначения, напоминания и бланки работают без отдельной ветки.
   Хранятся на устройстве (klapp-my-v1) и едут в резервной копии (поле my). Префикс классов my-. */
const MY_KEY='klapp-my-v1';
let MY=[];try{const o=JSON.parse(localStorage.getItem(MY_KEY)||'[]');if(Array.isArray(o))MY=o.filter(m=>m&&m.id&&m.name);}catch(e){}
const MY_DOSE={cream:.5,serum:.5,eye:.2,mask:4,peel:1,enz:4,amp:1,clean:1,toner:1,spf:1,cushion:.3,body:4,caps:1,sheet:1};
const MY_WHEN=[['','—'],['am',_t('Утром')],['pm',_t('Вечером')],['ampm',_t('Утром и вечером')],['per',_t('Курсами и по графику')]];
const MY_WHEN_T={am:'утро',pm:'вечер',ampm:'утро и вечер',per:'курсами'};
/* бренд для показа клиенту и в бланках: у своего препарата — только если указан */
const brandOf=p=>p?(p._f==='my'?(p.my.brand||''):p._l.name):'';
const isMy=id=>typeof id==='string'&&id.slice(0,3)==='my:';
const myById=id=>MY.find(m=>m.id===id);
const myUse=m=>m.use||'both';
const myVol=m=>m.qty?String(m.qty).replace('.',',')+' '+_t(m.unit||'мл'):'';
function myReg(){
  Object.keys(itemById).forEach(k=>{if(isMy(k))delete itemById[k];});
  MY.forEach(m=>{const cat=m.cat||'';const unit=cat==='amp'?'амп.':(m.unit||'мл');
    const w=MY_WHEN_T[m.when]||'';
    itemById[m.id]={_id:m.id,_f:'my',my:m,name:m.name,art:m.art||'',vol:myVol(m),how:m.how||'',desc:'',when:w?({am:_t('утро'),pm:_t('вечер'),ampm:_t('утро и вечер'),per:_t('курсами')})[m.when]:'',__ru:{when:w},
      _l:{name:m.brand||_t('Мой препарат'),id:''},
      cm:{qty:+m.qty||0,dose:+m.dose||MY_DOSE[cat]||.5,fpd:+m.fpd||(m.when==='ampm'?2:m.when==='per'?2/7:1),cat,unit}};});
}
myReg();
function mySave(){try{localStorage.setItem(MY_KEY,JSON.stringify(MY));}catch(e){toast(_t('Не удалось сохранить данные на устройстве. Проверьте свободную память.'));}myReg();}
/* где используется — удалять нельзя, пока препарат стоит в назначениях, протоколах или визитах */
function myUsage(id){let pl=0,pr=0,vi=0;
  (typeof CAB!=='undefined'?CAB.clients:[]).forEach(c=>{(c.plans||[]).forEach(p=>{if(p.item===id)pl++;});(c.visits||[]).forEach(v=>{if((v.proc||[]).includes(id))vi++;});});
  (typeof PROTOS!=='undefined'?PROTOS:[]).forEach(p=>{if(p.steps.some(s=>s.id===id))pr++;});
  return {pl,pr,vi,n:pl+pr+vi};}
/* есть ли в наборе позиций препараты других брендов — тогда бланк клиенту обезличенный */
const hasMy=ids=>ids.some(isMy);
const myThumb=p=>`<span class="pth cust my-ph" aria-hidden="true">${esc((p.name||'?').trim().charAt(0).toUpperCase())}</span>`;
const anyThumb=p=>p&&p._f==='my'?myThumb(p):thumb(p._id);
const myWhere=m=>({pro:_t('кабинет'),home:_t('дом'),both:_t('кабинет и дом')})[myUse(m)];

let MYD=null; // черновик формы
VIEWS.myl=function(s){
  setTop(_t('Мои препараты'),true);
  const q=norm(s.mq||'').trim();
  const list=MY.filter(m=>!q||mkMatch(q).match(norm(m.name+' '+(m.brand||'')+' '+(m.art||'')+' '+(m.note||'')))).sort((a,b)=>a.name.localeCompare(b.name,'ru'));
  return `<section class="intro"><h1>${_t('Мои препараты')}</h1><p>${_t('Препараты других брендов, с которыми вы работаете. Их можно добавлять в авторские протоколы и назначать клиентам домой. В каталог, тесты и заказ они не попадают и хранятся только на этом устройстве.')}</p></section>
   <div class="cbtns"><button class="btn red" data-mynew>${I.plus} ${_t('Добавить препарат')}</button></div>
   ${MY.length>6?`<div class="gsearch"><input id="myq" type="search" autocomplete="off" value="${esc(s.mq||'')}" placeholder="${_t('Название, бренд или артикул')}" aria-label="${_t('Поиск в моих препаратах')}"></div>`:''}
   <div class="grp">${_t('Мои препараты')} · ${MY.length}</div>
   <div id="mylist">${myRows(list)}</div>`;
};
function myRows(list){return list.map(m=>{const u=myUsage(m.id);return `<button class="row" data-myopen="${esc(m.id)}">${myThumb(m)}<span class="tx"><span class="nm">${esc(m.name)}</span><span class="sb">${[m.brand,myVol(m),m.art?_t('арт.')+' '+m.art:'',myWhere(m)].filter(Boolean).map(esc).join(' · ')}${u.n?' · '+_t('используется: {0}',u.n):''}</span></span>${I.go}</button>`;}).join('')||`<p class="empty">${_t('Пока пусто. Добавьте препарат — название, бренд, объём и как наносить.')}</p>`;}
VIEWS.myp=function(s){
  const ex=s.id?myById(s.id):null;
  if(!MYD||MYD._for!==(s.id||'new')+'|'+(s.cid||'')+'|'+(s.pj==null?'':s.pj)){
    MYD=ex?JSON.parse(JSON.stringify(ex)):{id:'',name:'',brand:'',art:'',qty:'',unit:'мл',use:s.pj!=null?'pro':s.cid?'home':'both',min:'',cat:'',when:'',dose:'',fpd:'',how:'',note:''};
    MYD._for=(s.id||'new')+'|'+(s.cid||'')+'|'+(s.pj==null?'':s.pj);}
  const m=MYD,u=myUse(m),pro=u!=='home',home=u!=='pro';
  setTop(ex?_t('Мой препарат'):_t('Новый препарат'),true);
  const f=(k,l,ph,o)=>`<label class="field"><span>${l}</span>${o&&o.ta?`<textarea data-mf="${k}" placeholder="${ph||''}">${esc(m[k]||'')}</textarea>`:`<input data-mf="${k}" value="${esc(m[k]==null?'':m[k])}" placeholder="${ph||''}"${o&&o.num?' inputmode="decimal"':''}>`}</label>`;
  const seg=(k,opts)=>`<div class="my-seg" role="group">${opts.map(([v,l])=>`<button data-myset="${k}|${v}" aria-pressed="${(m[k]||'')===v}">${l}</button>`).join('')}</div>`;
  return `<section class="intro" style="padding-bottom:4px"><h1>${ex?esc(ex.name):_t('Новый препарат')}</h1><p>${_t('Заполните то, что нужно вам: обязательно только название. Препарат увидите только вы и ваши клиенты в назначениях.')}</p></section>
   ${f('name',_t('Название *'),_t('Например: Hydra Serum'))}
   ${f('brand',_t('Бренд'),_t('Например: бренд, лаборатория'))}
   <div class="field"><div class="row2"><label><span class="my-l">${_t('Артикул')}</span><input data-mf="art" value="${esc(m.art||'')}"></label>
    <label><span class="my-l">${_t('Объём')}</span><span class="my-vol"><input data-mf="qty" inputmode="decimal" value="${esc(m.qty||'')}" placeholder="50"><select data-mf="unit">${['мл','г','шт.'].map(x=>`<option value="${x}" ${m.unit===x?'selected':''}>${_t(x)}</option>`).join('')}</select></span></label></div></div>
   <div class="field"><span class="my-l">${_t('Где применяете')}</span>${seg('use',[['pro',_t('В кабинете')],['home',_t('Дома')],['both',_t('И там, и там')]])}</div>
   ${pro?`<div class="grp">${_t('В кабинете')}</div>${f('min',_t('Время экспозиции, мин'),_t('Например: 15'),{num:1})}`:''}
   ${home?`<div class="grp">${_t('Домашний уход')}</div>
    <label class="field"><span>${_t('Тип средства')}</span><select data-mf="cat"><option value="">—</option>${Object.entries(CATN).map(([k,n])=>`<option value="${k}" ${m.cat===k?'selected':''}>${esc(_t(n))}</option>`).join('')}</select></label>
    <div class="field"><span class="my-l">${_t('Когда применять')}</span>${seg('when',MY_WHEN.slice(1))}</div>
    <div class="field"><div class="row2"><label><span class="my-l">${_t('Расход за раз')}</span><input data-mf="dose" inputmode="decimal" value="${esc(m.dose||'')}" placeholder="${String(MY_DOSE[m.cat]||.5).replace('.',',')}"></label>
     <label><span class="my-l">${_t('Частота')}</span><select data-mf="fpd"><option value="">${_t('по умолчанию')}</option>${FREQS.map(([v,n])=>`<option value="${v}" ${m.fpd&&Math.abs(+m.fpd-v)<.01?'selected':''}>${esc(_t(n))}</option>`).join('')}</select></label></div>
     <p class="snote" style="padding:6px 0 0">${_t('С объёмом и расходом приложение посчитает, когда средство закончится, и напомнит предложить его снова.')}</p></div>`:''}
   ${f('how',pro&&!home?_t('Как работать'):_t('Как наносить'),_t('Количество, техника, зона — увидит клиент в шпаргалке и вы в режиме процедуры'),{ta:1})}
   ${f('note',_t('Заметка для себя'),_t('Состав, показания, где купить — клиенту не показывается'),{ta:1})}
   <div class="cbtns" style="padding-top:12px"><button class="btn red" data-mysave>${_t('Сохранить')}</button>${ex?`<button class="btn ghost" data-mydel="${esc(ex.id)}" style="border-color:var(--red);color:var(--red)">${_t('Удалить')}</button>`:''}</div>`;
};
function myClick(d,b){
  if('mylist' in d){go({tab:'cab',view:'myl'});return true;}
  if('mynew' in d){MYD=null;go({tab:'cab',view:'myp',cid:d.mynew||undefined});return true;}
  if(d.myopen){MYD=null;go({tab:'cab',view:'myp',id:d.myopen});return true;}
  if(d.myset&&MYD){const i=d.myset.indexOf('|'),k=d.myset.slice(0,i),v=d.myset.slice(i+1);MYD[k]=(k==='when'&&MYD[k]===v)?'':v;render(false);return true;}
  if('mysave' in d&&MYD){const m=MYD;m.name=String(m.name||'').trim();if(!m.name){toast(_t('Укажите название препарата'));const el=document.querySelector('[data-mf="name"]');if(el)el.focus();return true;}
    const num=v=>{const x=parseFloat(String(v==null?'':v).replace(',','.'));return x>0?x:'';};
    const rec={id:m.id||'my:'+uid(),name:m.name,brand:String(m.brand||'').trim(),art:String(m.art||'').trim(),qty:num(m.qty),unit:m.unit||'мл',use:m.use||'both',
      min:num(m.min),cat:m.cat||'',when:m.when||'',dose:num(m.dose),fpd:num(m.fpd),how:String(m.how||'').trim(),note:String(m.note||'').trim(),created:m.created||todayS(),updated:todayS()};
    const i=MY.findIndex(x=>x.id===rec.id);if(i>=0)MY[i]=rec;else MY.push(rec);mySave();
    const s=state,isNew=i<0;MYD=null;toast(_t('Препарат сохранён'));
    /* из выбора препарата для назначения: экран назначения встаёт на место выбора — «Сохранить» вернёт в карту клиента */
    if(isNew&&s.cid){const t={tab:'cab',view:'cplan',cid:s.cid,item:rec.id};const on=()=>{removeEventListener('popstate',on);setTimeout(()=>go(t,true),0);};addEventListener('popstate',on);history.back();return true;}
    if(isNew&&s.pj!=null&&PD&&PD.steps[+s.pj]){const st=PD.steps[+s.pj];st.type='my';st.step=-1;st.id=rec.id;if(!st.min&&rec.min)st.min=String(rec.min);history.back();return true;}
    if(isNew){go({tab:'cab',view:'myl'},true);return true;}
    history.back();return true;}
  if(d.mydel){const m=myById(d.mydel);if(!m)return true;const u=myUsage(m.id);
    if(u.n){toast(_t('Препарат используется — назначений: {0}, протоколов: {1}, визитов: {2}. Сначала уберите его оттуда.',u.pl,u.pr,u.vi));return true;}
    const i=MY.indexOf(m);MY.splice(i,1);mySave();MYD=null;history.back();undoToast(_t('Препарат удалён'),()=>{MY.splice(i,0,m);mySave();render(false);});return true;}
  return false;
}
function myInput(e){const t=e.target;
  if(t.dataset&&t.dataset.mf&&MYD){MYD[t.dataset.mf]=t.value;if(t.dataset.mf==='cat'){const di=document.querySelector('[data-mf="dose"]');if(di)di.placeholder=String(MY_DOSE[t.value]||.5).replace('.',',');}return true;}
  if(t.id==='myq'){state.mq=t.value;history.replaceState(state,'');const q=norm(t.value).trim();$('#mylist').innerHTML=myRows(MY.filter(m=>!q||mkMatch(q).match(norm(m.name+' '+(m.brand||'')+' '+(m.art||'')+' '+(m.note||'')))).sort((a,b)=>a.name.localeCompare(b.name,'ru')));return true;}
  return false;}
/* поиск по своим препаратам для назначений (дом) и визита/протокола (кабинет) */
function myFind(q,where){q=norm(q||'').trim();return MY.filter(m=>(where==='home'?myUse(m)!=='pro':myUse(m)!=='home')&&(!q||mkMatch(q).match(norm(m.name+' '+(m.brand||'')+' '+(m.art||'')+' '+(m.note||''))))).map(m=>itemById[m.id]).filter(Boolean);}
