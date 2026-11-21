/* 4.59: конец визита — свободные рекомендации клиенту и памятки (готовые и свои); зоны выбираются списком, несколько через запятую.
   Памятка сохраняется в визите копией текста (v.memo=[{id,t,x}]): правка или удаление памятки позже не меняет уже отправленные итоги. */
const MEMO_READY=[
 {id:'r:clean',t:'После чистки лица',x:`Первые 12 часов — без декоративной косметики.
Не трогайте лицо руками и ничего не выдавливайте.
Первые сутки — без бани, сауны, бассейна и спорта.
Умывайтесь мягким очищающим средством, без скрабов.
Дни 1–3: тоник, сыворотка и крем из назначенного ухода, днём — SPF 50.
С 4-го дня — обычный домашний уход.
Пилинг — не раньше чем через 5–7 дней; ретиноиды и кислоты — после полного заживления.`},
 {id:'r:peel',t:'После пилинга',x:`Покраснение, стянутость и шелушение в первые дни — нормальная реакция кожи.
Не снимайте и не сдирайте шелушащиеся частички — кожа обновится сама.
Умывайтесь мягким средством без скрабов; кожу промакивайте, не трите.
Пока кожа шелушится — без кислот, ретиноидов и скрабов.
Каждый день — SPF 50, даже в пасмурную погоду; без загара и солярия 2 недели.
2–3 дня — без бани, сауны, бассейна и интенсивного спорта.
Если появятся пузыри, корочки или сильное жжение — сразу напишите мне.`},
 {id:'r:elpor',t:'После электропорации',x:`Лёгкое покраснение проходит за 30–60 минут.
24 часа — без солнца, бани, сауны и интенсивных нагрузок.
24 часа — без кислот и скрабов.
Каждый день — SPF 30 и выше, особенно на время курса.`},
 {id:'r:inj',t:'После инъекционной процедуры',x:`Небольшие папулы, отёчность и покраснение в местах уколов проходят за 1–3 дня; возможны синяки.
В первые сутки не трогайте и не массируйте зону, не наносите декоративную косметику.
2–3 дня — без бани, сауны, бассейна, спорта и алкоголя.
2 недели — без загара, солярия и пилингов; днём — SPF.
Если отёк нарастает, появилась сильная боль или изменился цвет кожи — сразу напишите мне.`},
 {id:'r:btx',t:'После ботулинотерапии',x:`4 часа — не ложитесь и не наклоняйтесь надолго.
В первые сутки не трогайте, не массируйте и не растирайте зону уколов.
1–2 дня — без бани, сауны, спорта и алкоголя.
Эффект появляется через 3–7 дней, полностью — к 14-му дню.
Контрольный визит — через 2 недели.`},
 {id:'r:needle',t:'После микронидлинга',x:`Покраснение и ощущение лёгкого загара держатся 1–2 дня.
Первые сутки — без декоративной косметики; наносите только назначенные средства.
5–7 дней — без кислот, ретиноидов и скрабов.
Каждый день — SPF 50; без загара и солярия 2 недели.
2–3 дня — без бани, сауны, бассейна и спорта.`}];
let MEMO=[];setTimeout(()=>{try{const m=LS('klapp-memo',[]);if(Array.isArray(m))MEMO.push(...m);}catch(e){}},0);   /* LS объявлен позже по порядку склейки */
function memoSave(){LSset('klapp-memo',MEMO);}
const memoAll=()=>MEMO_READY.concat(MEMO);
const memoItems=x=>String(x||'').split(/\n+/).map(l=>l.replace(/^[\s•·\-–—*]+/,'').trim()).filter(Boolean).map(t=>({t,p:1}));
const memoOn=(d,id)=>(d.memo||[]).some(m=>m.id===id);
function vRecBlock(d){return `<div class="vhc"><label class="field" style="padding:0"><span>Рекомендации клиенту · войдут в итоги визита</span><textarea id="v-rec" rows="4" placeholder="Своими словами, каждая с новой строки: например, «Пить больше воды», «Наносить SPF перед выходом»">${esc(d.rec||'')}</textarea></label></div>`;}
function memoBlock(d){const L=memoAll(),extra=(d.memo||[]).filter(m=>!L.some(z=>z.id===m.id));
  return `<div class="vhc" id="vmemow"><div class="vhr"><span>Памятка клиенту</span><button class="btn ghost sm" data-memolist>Мои памятки</button></div>
   <div class="syms" style="padding:0" role="group" aria-label="Памятки">${L.concat(extra).map(m=>`<button data-memo="${esc(m.id)}" aria-pressed="${memoOn(d,m.id)}">${esc(m.t)}</button>`).join('')}</div>
   <p class="snote" style="margin:0">Выбранные памятки войдут в итоги визита. Готовые можно поправить под себя: «Мои памятки» → «Изменить».</p></div>`;}
function memoRef(){const w=document.getElementById('vmemow');if(w&&VDRAFT)w.outerHTML=memoBlock(VDRAFT);}
/* список своих и готовых памяток */
function memoListSheet(){const row=(m,own)=>`<div class="mmr"><span class="tx"><b>${esc(m.t)}</b><small>${esc(memoItems(m.x).length)} ${plural(memoItems(m.x).length,'пункт','пункта','пунктов')}${own?' · моя':' · готовая'}</small></span><button class="btn ghost sm" data-memoed="${esc(m.id)}">${own?'Изменить':'Изменить копию'}</button></div>`;
  sheet(`<b>Мои памятки</b><p class="snote" style="margin:-4px 0 6px">Готовые памятки — образец; «Изменить копию» сохранит вашу версию. Свои памятки входят в резервную копию.</p>
   ${MEMO.map(m=>row(m,1)).join('')}${MEMO_READY.map(m=>row(m,0)).join('')}
   <button class="btn red" data-memoed="new">${I.plus} Новая памятка</button><button class="cx2" data-sheetx>Закрыть</button>`);}
function memoEditSheet(id){const own=MEMO.find(m=>m.id===id),rd=MEMO_READY.find(m=>m.id===id),m=own||rd||{t:'',x:''};
  sheet(`<b>${own?'Памятка':rd?'Своя версия памятки':'Новая памятка'}</b><p class="snote" style="margin:-4px 0 6px">Каждый пункт — с новой строки. Клиент увидит заголовок и пункты в итогах визита.</p>
   <label class="vf"><span>Название</span><input id="mmt" maxlength="60" value="${esc(rd&&!own?m.t:m.t)}" placeholder="Например, После массажа"></label>
   <label class="vf"><span>Пункты</span><textarea id="mmx" class="crmtxt" rows="9" placeholder="Что делать и чего избегать — по пункту в строке">${esc(m.x)}</textarea></label>
   <button class="btn red" data-memosave="${esc(own?own.id:rd?'from:'+rd.id:'')}">Сохранить</button>${own?`<button class="btn ghost danger" data-memodel="${esc(own.id)}">Удалить</button>`:''}<button class="cx2" data-sheetx>Отмена</button>`);}
/* выбор зон: несколько через запятую */
let VZK='';
const vzList=k=>String(((VDRAFT&&VDRAFT.q[k])||{}).z||'').split(/\s*,\s*/).map(z=>z.trim()).filter(Boolean);
function vzSheet(k){VZK=k;const cur=vzList(k),all=VZONES.concat(cur.filter(z=>!VZONES.includes(z)));
  sheet(`<b>Зоны</b><p class="snote" style="margin:-4px 0 6px">Отметьте все, что обрабатывали. Свою зону впишите в поле — через запятую.</p>
   <div class="syms" style="padding:0" role="group" aria-label="Зоны">${all.map(z=>`<button data-vzt="${esc(z)}" aria-pressed="${cur.includes(z)}">${esc(z)}</button>`).join('')}</div>
   <button class="btn red" data-sheetx style="margin-top:12px">Готово</button>`);}
function vzSet(k,list){if(!VDRAFT)return;(VDRAFT.q[k]=VDRAFT.q[k]||{}).z=list.join(', ');
  document.querySelectorAll('input[data-vq]').forEach(i=>{if(i.dataset.vq===k+'|z')i.value=VDRAFT.q[k].z;});}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-memo],[data-memolist],[data-memoed],[data-memosave],[data-memodel],[data-vzone],[data-vzt]');if(!b)return;e.preventDefault();e.stopPropagation();const d=b.dataset;
  if(d.vzone){vzSheet(d.vzone);return;}
  if(d.vzt!=null){const l=vzList(VZK),i=l.indexOf(d.vzt);if(i>=0)l.splice(i,1);else l.push(d.vzt);vzSet(VZK,l);b.setAttribute('aria-pressed',i<0);return;}
  if(d.memo&&VDRAFT){VDRAFT.memo=VDRAFT.memo||[];const i=VDRAFT.memo.findIndex(m=>m.id===d.memo);
    if(i>=0)VDRAFT.memo.splice(i,1);else{const m=memoAll().find(z=>z.id===d.memo);if(m)VDRAFT.memo.push({id:m.id,t:m.t,x:m.x});}
    b.setAttribute('aria-pressed',i<0);return;}
  if('memolist' in d){memoListSheet();return;}
  if(d.memoed){memoEditSheet(d.memoed==='new'?'':d.memoed);return;}
  if('memosave' in d){const t=(($('#mmt')||{}).value||'').trim(),x=(($('#mmx')||{}).value||'').trim();if(!t||!x){toast('Впишите название и хотя бы один пункт');return;}
    let id=d.memosave;const from=id.indexOf('from:')===0?id.slice(5):'';
    if(!id||from){id='u:'+uid();MEMO.push({id,t:t.slice(0,60),x:x.slice(0,3000)});
      if(from&&VDRAFT){const j=(VDRAFT.memo||[]).findIndex(m=>m.id===from);if(j>=0)VDRAFT.memo[j]={id,t,x};}}
    else{const m=MEMO.find(z=>z.id===id);if(m){m.t=t.slice(0,60);m.x=x.slice(0,3000);}const j=VDRAFT?(VDRAFT.memo||[]).findIndex(z=>z.id===id):-1;if(j>=0)VDRAFT.memo[j]={id,t,x};}
    memoSave();toast('Памятка сохранена');memoListSheet();memoRef();return;}
  if(d.memodel){const i=MEMO.findIndex(m=>m.id===d.memodel);if(i>=0){MEMO.splice(i,1);memoSave();}if(VDRAFT)VDRAFT.memo=(VDRAFT.memo||[]).filter(m=>m.id!==d.memodel);toast('Памятка удалена');memoListSheet();memoRef();return;}
},true);
document.addEventListener('input',e=>{if(e.target.id==='v-rec'&&VDRAFT)VDRAFT.rec=e.target.value;});
window.__klappMemo={ready:()=>MEMO_READY.map(m=>m.id),own:()=>MEMO,draft:()=>VDRAFT&&{rec:VDRAFT.rec,memo:VDRAFT.memo,q:VDRAFT.q}};
