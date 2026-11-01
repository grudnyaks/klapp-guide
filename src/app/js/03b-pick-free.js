/* 4.5: «Подбор» — свободный ввод. Описание своими словами → состояния кожи (D.symptoms) → обычный подбор.
   Офлайн, без ИИ: словарь основ слов, опечатки (биграммы), неверная раскладка, отрицания «не/нет/без».
   Правило: [id состояния, 'часть часть …'] — все части рядом (в пределах 3 слов, в любом порядке).
   Часть: варианты через «/»; «=слово» — точное слово; «!» в начале правила — отрицание не отменяет
   («нет сияния», «не хватает упругости» — это и есть жалоба). */
const PF_RULES=[
 ['dry','сух'],['dry','стянут/стягив/=тянет'],['dry','ксероз'],['dry','липид'],
 ['dehyd','обезвож/дегидрат'],['dehyd','!влаг'],['dehyd','!увлажн'],
 ['flaky','шелуш/шерохов/шершав/бугрист/рельеф/ороговен/гиперкератоз/текстур/чешуй/наждач'],['flaky','неровн'],
 ['oily','жирн/блест/блеск/сальн/себум/себоре/комбинир/пористост/=пористая'],['oily','=пор/=поры/=порами/=порах'],['oily','=т зон'],
 ['comed','комедон/черноточ/закупор'],['comed','черн точк'],['comed','забит пор'],
 ['acne','акне/прыщ/воспал/высыпан/пустул/папул/=угри/=угрей/угрев/юношеск'],
 ['postacne','постакне/поствоспал/рубц/рубец/рубчик/шрам/ямк/застойн'],['postacne','пост акне'],['postacne','след/пятн акне/прыщ/высыпан/воспал'],
 ['rosacea','купероз/розаце/покрасн/красн/красне/сосуд/звездочк/сеточк/капилляр/эритем/=приливы'],
 ['sens','чувствит/реактив/раздраж/жжен/=жжет/зуд/=чешется/щип/аллерг'],['sens','тонк кож'],
 ['atopic','атоп/дерматит/экзем'],
 ['pigm','пигмент/пятн/веснуш/мелазм/хлоазм/лентиг'],
 ['dull','тускл/землист/блекл/безжизнен/сероват/серост/=серый/=серая/=серое/=серого'],['dull','!сияни'],['dull','!свежест'],['dull','неровн тон/цвет'],
 ['tired','устал/стресс/недосып/утомл/переутомл/=уставшая/=уставший'],
 ['mimic','морщ/мимич/межбров/=лоб/=лбу'],
 ['deep','носогуб/залом/складк'],['deep','глубок/выражен морщ'],
 ['firm','дряб/вял/возраст/зрел/увяд/атони'],['firm','!упруг/!плотн/!тургор/!эластич/!тонус'],
 ['ptosis','втор подбород'],['ptosis','птоз/овал/брыл/опущ/поплыв/провис/гравитац/лифтинг/контур'],
 ['photo','фотостар/фотоповрежд/солнц/солнечн/загар/загор/инсоляц/пляж/=уф'],
 ['eyes','отек/отеч/мешк/синяк/пастозн/=круги'],['eyes','темн круг'],
 ['eyewr','морщ/лапк глаз/=веки/=веках/=века'],['eyewr','гусин лапк'],['eyewr','=веки/=веко/=веках'],
 ['neck','=шея/=шеи/=шею/=шее/=шеей/декольте'],
];
/* Осторожность: в базе нет сведений о беременности/ГВ и изотретиноине — честно говорим об этом. */
const PF_WARN=[
 ['preg','беремен/лактац/кормлю/кормит/=гв','В базе нет данных о применении при беременности и грудном вскармливании — уточните у технолога KLAPP или у врача.'],
 ['allerg','аллерг','Есть аллергия — сверьте состав INCI в карточке каждого препарата.'],
 ['iso','изотретин/роаккут/акнекутан/сотрет','Приём изотретиноина — процедуры и кислоты согласуйте с врачом клиента.'],
];
const PF_NEG=['не','нет','без','нету','ни'];
const PF_STOP=new Set('и или а но на в во с со у по для при от до из за к ко о об что как это очень сильно немного чуть кожа кожи коже кожу лицо лица лице клиент клиентка клиента клиентки есть стала стало стали появились появилась беспокоит беспокоят жалуется жалобы хочет хочу нужно надо лет год года после также еще ещё тоже бывает иногда часто'.split(' '));
const pfParts=r=>{const neg=r[1][0]==='!';return {id:r[0],neg,parts:r[1].replace(/!/g,'').split(' ').map(p=>p.split('/'))};};
const PF_R=PF_RULES.map(pfParts).sort((a,b)=>b.parts.length-a.parts.length);
const PF_W=PF_WARN.map(w=>({id:w[0],alts:w[1].split('/'),t:w[2]}));
const pfHit=(tok,alts)=>alts.some(a=>a[0]==='='?tok===a.slice(1):tok.startsWith(a));
/* словарь для исправления опечаток: полные слова, к которым приводим похожие */
const PF_VOCAB='сухость сухая стянутость обезвоженность обезвоженная шелушение шелушится неровный рельеф жирная жирный блеск расширенные поры комбинированная комедоны черные точки воспаления акне прыщи высыпания постакне рубцы покраснение купероз розацеа сосудики чувствительная чувствительность раздражение атопичная дерматит пигментация пигментные пятна веснушки мелазма тусклый тусклая землистый усталость стресс морщины морщинки мимические носогубные глубокие упругость упругости плотность тургор дряблость возрастная птоз овал брыли подбородок фотостарение солнце загар отеки отечность мешки круги темные синяки гусиные лапки веки шея декольте'.split(' ');
function pfTokens(raw){
  let s=norm(raw);
  // неверная раскладка: латиница без кириллицы → переводим
  if(/[a-z]/.test(s)&&!/[а-я]/.test(s)){const sw=norm(swapLayout(s));if(/[а-я]/.test(sw))s=sw;}
  return s.split(/[^а-яa-z0-9]+/).filter(Boolean).map(t=>{
    if(t.length<5||PF_STOP.has(t)||PF_R.some(r=>r.parts.some(p=>pfHit(t,p)))) return t;
    let best='',bs=0;PF_VOCAB.forEach(v=>{const x=simil(t,v);if(x>bs){bs=x;best=v;}});
    return bs>=.62?best:t;});
}
function pfParse(raw){
  const T=pfTokens(raw),used=new Array(T.length).fill(false),ids=[],pos={},hits={},warn=[];
  const negAt=i=>[i-1,i-2].some(j=>j>=0&&PF_NEG.includes(T[j]));
  PF_R.forEach(r=>{
    for(let i=0;i<T.length;i++){
      if(used[i]||!pfHit(T[i],r.parts[0])) continue;
      const got=[i];
      for(let k=1;k<r.parts.length;k++){let f=-1;for(const dj of [1,2,3,-1,-2]){const j=i+dj;if(j>=0&&j<T.length&&!used[j]&&!got.includes(j)&&pfHit(T[j],r.parts[k])){f=j;break;}}if(f<0)break;got.push(f);}
      if(got.length<r.parts.length) continue;
      got.forEach(j=>used[j]=true);
      if(!r.neg&&negAt(Math.min(...got))) continue;
      const at=Math.min(...got);if(!ids.includes(r.id)){ids.push(r.id);pos[r.id]=at;}else pos[r.id]=Math.min(pos[r.id],at);
      (hits[r.id]=hits[r.id]||[]).push(got.sort((a,b)=>a-b).map(j=>T[j]).join(' '));
    }
  });
  PF_W.forEach(w=>{if(T.some(t=>pfHit(t,w.alts)))warn.push(w.t);});
  ids.sort((a,b)=>pos[a]-pos[b]);
  return {ids:ids.filter(id=>symById[id]),hits,warn,n:T.filter(t=>!PF_STOP.has(t)&&!PF_NEG.includes(t)).length};
}
let PFQ='',PFAUTO=[];
/* текст изменился: добавить распознанные, убрать то, что было распознано раньше и исчезло из текста */
function pfApply(raw){
  PFQ=String(raw||'');
  const r=pfParse(PFQ);
  PFAUTO.filter(id=>!r.ids.includes(id)).forEach(id=>{const i=PSYM.indexOf(id);if(i>=0)PSYM.splice(i,1);});
  r.ids.forEach(id=>{if(!PSYM.includes(id))PSYM.push(id);});
  PFAUTO=r.ids.slice();
  return r;
}
function pfOut(r){
  if(!PFQ.trim()) return '';
  if(!r.ids.length) return `<p class="pf-none">${r.n?'Не удалось распознать описание. Попробуйте другими словами — «сухость», «покраснение», «морщины у глаз» — или отметьте состояния ниже.':''}</p>`+r.warn.map(t=>`<p class="pf-warn">${esc(t)}</p>`).join('');
  return `<p class="pf-got"><span>Поняли так:</span> ${r.ids.map(id=>`<b>${esc(symById[id].n)}</b>`).join(', ')}</p>`+r.warn.map(t=>`<p class="pf-warn">${esc(t)}</p>`).join('');
}
function pfBox(){
  const r=PFQ?pfParse(PFQ):{ids:[],warn:[],n:0};
  return `<div class="pf-box"><textarea id="pfq" rows="2" autocomplete="off" placeholder="Опишите своими словами: «сухость и шелушение, мелкие морщинки у глаз»" aria-label="Описание состояния кожи своими словами">${esc(PFQ)}</textarea>${PFQ||PSYM.length?`<button class="pf-clr" data-pfclr aria-label="Очистить">Очистить</button>`:''}</div><div id="pfout" aria-live="polite">${pfOut(r)}</div><p class="pf-or">или отметьте состояния:</p>`;
}
function pfRefresh(){
  document.querySelectorAll('[data-psym]').forEach(b=>b.setAttribute('aria-pressed',PSYM.includes(b.dataset.psym)));
  const res=$('#psres');if(res)res.innerHTML=psymRes();
}
function pfInput(e){
  if(e.target.id!=='pfq') return false;
  const v=e.target.value;clearTimeout(pfInput.t);
  pfInput.t=setTimeout(()=>{const r=pfApply(v);const o=$('#pfout');if(o)o.innerHTML=pfOut(r);pfRefresh();
    if(!$('.pf-clr')){const bx=$('.pf-box');if(bx&&(PFQ||PSYM.length))bx.insertAdjacentHTML('beforeend','<button class="pf-clr" data-pfclr aria-label="Очистить">Очистить</button>');}},220);
  return true;
}
function pfClick(d){
  if('pfclr' in d){PFQ='';PFAUTO=[];PSYM.length=0;render(false);return true;}
  if(d.pfgo!==undefined){pfApply(d.pfgo);go({tab:'pick',view:'pick',mode:'sym'});return true;}
  return false;
}
/* для общего поиска: похоже на описание кожи → предложить подбор */
function pfSearchCard(raw){
  const r=pfParse(raw);
  if(!r.ids.length) return '';
  return `<button class="pf-card" data-pfgo="${esc(raw)}"><span class="tx"><small>Похоже на описание кожи</small><span class="nm">${r.ids.map(id=>esc(symById[id].n)).join(' · ')}</span><span class="sb">Подобрать домашний уход и процедуру</span></span>${I.go}</button>`;
}
window.__klappPf=t=>{const r=pfParse(t);return r.ids.map(id=>id).concat(r.warn.length?['WARN']:[]);};
