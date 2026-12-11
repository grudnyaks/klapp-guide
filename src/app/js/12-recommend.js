let PROPH=(()=>{try{return JSON.parse(localStorage.getItem('klapp-pro-photo')||'""')||'';}catch(e){return '';}})(),PROPH_IMG=null;
async function proPhotoImg(){if(!PROPH)return null;if(PROPH_IMG&&PROPH_IMG._src===PROPH)return PROPH_IMG;try{const im=new Image();im.src=PROPH;await im.decode();im._src=PROPH;PROPH_IMG=im;return im;}catch(e){return null;}}
function proPhotoSet(f){if(!f)return;const u=URL.createObjectURL(f);const im=new Image();
  im.onload=()=>{const S=Math.min(im.naturalWidth,im.naturalHeight),D=360,c=document.createElement('canvas');c.width=c.height=D;const x=c.getContext('2d');
    x.drawImage(im,(im.naturalWidth-S)/2,(im.naturalHeight-S)/2,S,S,0,0,D,D);URL.revokeObjectURL(u);
    try{PROPH=c.toDataURL('image/jpeg',0.86);localStorage.setItem('klapp-pro-photo',JSON.stringify(PROPH));PROPH_IMG=null;render(false);toast('Фото добавлено');}catch(e){toast('Не удалось сохранить фото');}};
  im.onerror=()=>{URL.revokeObjectURL(u);toast('Не удалось открыть фото');};im.src=u;}
const recName=p=>p._f==='gift'?p._set.name:p._f==='kit'?'Набор «'+p.sub+'»':p.name;
const GIFT_LINE={'1349':'Repagen Exclusive','1354':'KLAPP','1341':'Cashmere','1339':'KLAPP','1343':'Stri-Pexan','1347':'Exo|Gen','1348':'Men','4090':'Hyaluronic','4091':'C Pure','4092':'ASA Peel','4093':'Cell Pro','1365':'Cell Pro','1369':'Cell Pro','4110':'Skin Boost','4112':'Hyaluronic','4113':'Retinol MLP'};
function recData(id){const p=itemById[id];if(!p)return null;
  if(p._f==='device'&&canSharePro())return {kind:'home',line:p._l.name,name:p.name,vol:'',art:p.art,when:'Профессиональный аппарат',desc:p.short||'',how:(p.method||[]).join(' '),nb:p.note||'',effects:['Super E-Poration','Безыгольная мезотерапия','Электропорация и электроосмос'],actives:[{n:'Super E-Poration',t:p.tech||''}]};
  if(p._f==='gift'){const st=p._set;return {kind:'home',limited:true,line:'Лимитированная коллекция',shortLine:GIFT_LINE[st.art]||st.name,name:st.name,vol:'Подарочный набор',art:st.art,when:'',desc:st.desc||'',use:st.use||'',items:(st.items||[]).map(i=>({t:i.t,v:i.v||''})),effects:st.arg?[st.arg]:[],ideal:st.ideal||[]};}
  if(p._f==='kit')return {kind:'kit',line:p._l.name,name:p.title,sub:p.sub||'',art:p.art,kit:{time:p.time||'',course:p.course||'',freq:p.freq||'',intro:p.intro||'',bullets:p.bullets||[],ideal:p.ideal||[]}};
  if(p._f==='home')return {kind:'home',line:p._l.name,name:p.name,vol:p.vol||'',art:p.art,when:p.when||'',desc:p.desc||'',how:p.how||'',nb:p.nb||'',effects:p.effects||[],actives:(p.actives||[]).filter(a=>!a.x&&a.n).map(a=>({n:a.n,t:a.t||''}))};
  if(p._f==='pro'&&canSharePro())return {kind:'home',line:p._l.name,name:p.name,vol:p.vol||'',art:p.art,when:'Процедура в кабинете',desc:p.desc||'',how:'',nb:'',effects:p.effects||[],actives:(p.actives||[]).filter(a=>!a.x&&a.n).map(a=>({n:a.n,t:a.t||''}))};   /* 4.22: проф. препараты — менеджер, тренер, партнёр, куратор */
  return null;}
async function recCanvas(id,o){await fontsReady();if(o&&o.fmt==='story')return storyFromRec(id,o);const R=recData(id);if(!R)return null;
  if(PH[id]){try{const im=new Image();im.src=PH[id];await im.decode();R.img=im;}catch(e){}}
  {const sd=await sigData();R.sign=sd.sign;R.photo=sd.photo;}R.forName=(o&&o.forName)||'';R.note=(o&&o.note)||'';R.style=(o&&o.style)||'';
  return drawRec(R);}
function recAsk(id){const p=itemById[id];if(!p||!recData(id))return;RECF.id=id;const glow=false;   /* 4.30: сторис и для рождественской коллекции */
  sheet(`<b>Моя рекомендация</b><p class="snote" style="margin:-6px 0 2px">${esc(recName(p))} — фирменная карточка для клиента${glow?'':' или сторис'}.</p>
  ${glow||!(featOn('story')||featOn('reel'))?'':`<div class="fsz stsg" role="group" aria-label="Формат">${[['card','Карточка']].concat(featOn('story')?[['story','Сторис']]:[]).concat(featOn('reel')&&recData(id)&&/^(home|kit|glow)$/.test(recData(id).kind)?[['reel','Рилс']]:[]).map(([k,l])=>`<button data-recfmt="${k}" aria-pressed="${RECF.fmt===k}">${l}</button>`).join('')}</div><div class="cardonly">${stStyleSeg()}</div><div class="storyonly">${stStorySeg()}</div>`}
  <div class="recpv" id="recpv"><span>Готовлю превью…</span></div>
  <label class="vf recfor"><span>Кому · по желанию</span><input id="rec-for" placeholder="Имя клиента, например: Мария" autocomplete="off" maxlength="40"></label>
  <label class="vf"><span class="cardonly">Ваш комментарий · по желанию</span><span class="storyonly">Подпись на сторис · по желанию</span><textarea id="rec-note" rows="3" maxlength="300" placeholder="Например: утром и вечером, через 4 недели — контрольный визит"></textarea></label>
  <div id="sigw">${sigSeg()}</div>
  <button class="btn red" data-recgo="png|${esc(id)}">Отправить картинкой</button><button class="btn cardonly" data-recgo="pdf|${esc(id)}">Отправить PDF</button><button class="cx2" data-fmt="x">Отмена</button>`);
  const fc=document.querySelector('#fmtm .fmtc');if(fc){fc.classList.add('recs');fc.classList.toggle('isstory',RECF.fmt==='story');}
  let t=0;const upd=()=>{clearTimeout(t);t=setTimeout(()=>recPreview(id),450);};['rec-for','rec-note'].forEach(k=>{const el=$('#'+k);if(el)el.addEventListener('input',upd);});recPreview(id);}
const recOpts=()=>({forName:(($('#rec-for')||{}).value||'').trim(),note:(($('#rec-note')||{}).value||'').trim(),fmt:RECF.fmt,style:RECF.fmt==='story'?storyStyle():cardStyle()});
async function recPreview(id){const box=$('#recpv');if(!box)return;const n=recPreview.n=(recPreview.n||0)+1;const c=await recCanvas(id,recOpts());if(!c||!$('#recpv')||n!==recPreview.n)return;const u=c.toDataURL('image/jpeg',0.8);$('#recpv').innerHTML=`<img src="${u}" alt="Превью карточки">`;}
function recGo(v){const [f,id]=v.split('|');const p=itemById[id];if(!p)return;const o=recOpts();
  SHEET_JOB={title:o.fmt==='story'?'Сторис':'Моя рекомендация',file:(o.fmt==='story'?'KLAPP-storis-':'KLAPP-rekomendaciya-')+String(p.art||'').replace(/[^\w-]+/g,''),short:recName(p),canvas:()=>recCanvas(id,o)};runFormat(f);}
