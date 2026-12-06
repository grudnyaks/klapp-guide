/* ---------- шпаргалка клиенту и итоги визита ---------- */
function careSections(c){
  const act=(c.plans||[]).filter(x=>x.status==='active').map(x=>({pl:x,p:itemById[x.item]})).filter(x=>x.p);
  const G={both:[],am:[],pm:[],day:[],per:[]};
  act.forEach(({pl,p})=>{const w=((p.__ru&&p.__ru.when)||p.when||'').toLowerCase(),my=p._f==='my',own=String(pl.how||'').trim(),base=my?cut(p.how||'',260):(homeHow(p)||cut(firstSent(p.desc||''),140))+(p.org&&p.org.notes?' '+p.org.notes.join('. ')+'.':'');const it={ph:my?null:p._id,t:[p.name,brandOf(p)].filter(Boolean).join(' · '),s:[String(pl.label||'').trim(),own?cut(own,600):base].filter(Boolean).join(' — '),tag:[p.art?'арт. '+p.art:'',pl.fpd<0.9?freqName(pl.fpd).toLowerCase():''].filter(Boolean).join(' · ')};
    if(pl.fpd<0.9) G.per.push(it); else if(pl.fpd>=1.9||(/утро/.test(w)&&/вечер/.test(w))) G.both.push(it); else if(/утро/.test(w)) G.am.push(it); else if(/вечер/.test(w)) G.pm.push(it); else G.day.push(it);});
  return [{h:'Утром и вечером',items:G.both},{h:'Утром',items:G.am},{h:'Вечером',items:G.pm},{h:'Ежедневно',items:G.day},{h:'Курсами и по графику',items:G.per}];
}
/* 4.10: в назначениях или на визите есть препараты других брендов — бланк обезличенный, в стиле косметолога */
const careNeutral=c=>hasMy((c.plans||[]).filter(x=>x.status==='active').map(x=>x.item));
const visitNeutral=(c,v)=>{const pr=v.proto?PROTOS.find(x=>x.id===v.proto):null;return careNeutral(c)||hasMy(v.proc||[])||!!(pr&&protoHasMy(pr));};
/* 4.41: клиенту — только имя; состояние кожи и заметки остаются в карте */
const firstName=n=>String(n||'').trim().split(/\s+/)[0]||'';
/* 4.59: в итогах визита — имя и фамилия (переключатель «Фамилия» в окне отправки); отчество не печатаем */
const fullName=n=>String(n||'').trim().split(/\s+/).slice(0,2).join(' ');
function careJob(c){const nt=careNeutral(c);return {doc:1,title:'Назначение для клиента',file:(nt?'uhod-':'klapp-uhod-')+todayS(),text:shareText(c),short:nt?'Ваш домашний уход':'Ваш домашний уход KLAPP',
  canvas:()=>drawSheet({neutral:nt,kicker:'Ваш домашний уход',title:firstName(c.name),sub:'Средства подобраны под состояние вашей кожи. Вводите новые средства постепенно, днём используйте SPF.',sections:careSections(c),foot:proFoot('Если появится дискомфорт — напишите мне.')})};}
const vqLine=q=>q?[q.n?q.n+(q.u?' '+q.u:''):'',q.z].filter(Boolean).join(' · '):'';
function visitDone(c,v){const q=v.q||{},L=[];
  if(v.kit&&itemById[v.kit])L.push({ph:v.kit,t:'Процедурный набор «'+itemById[v.kit].sub+'»',s:[itemById[v.kit]._l.name,vqLine(q.kit)].filter(Boolean).join(' · ')});
  const pr=v.proto?PROTOS.find(x=>x.id===v.proto):null;if(pr)L.push({t:'Процедура «'+pr.name+'»',s:vqLine(q.proto)});
  (v.proc||[]).forEach(id=>{const it=itemById[id];if(it)L.push({ph:it._f!=='my'?id:null,t:it._f==='kit'?'Процедурный набор «'+it.sub+'»':it.name,s:[brandOf(it),vqLine(q['p:'+id])].filter(Boolean).join(' · ')});});
  (v.other||[]).forEach(t=>L.push({t,s:vqLine(q['o:'+t])}));if(v.otherNote)L.push({t:v.otherNote});return L;}
const NXK={check:'Дистанционный чек-ап',proc:'Процедура'};
function visitNext(v){const nx=v.nx;if(!nx)return null;const dt=vNxDate(v.date,nx);const t=[NXK[nx.k]||'Следующий визит',nx.d?'через '+nx.d+' '+(nx.d%10===1&&nx.d%100!==11?'день':nx.d%10>=2&&nx.d%10<=4&&(nx.d%100<10||nx.d%100>=20)?'дня':'дней'):''].filter(Boolean).join(' ');return {t,s:dt?fD(dt):''};}
/* Своя редакция итога хранится визите: result — единый текст для отправки, PNG и PDF. */
const visitResult=v=>v&&typeof v.result==='string'&&v.result.trim()?v.result.trim().slice(0,8000):'';
function visitJob(c,v){
  const pr=v.proto?PROTOS.find(x=>x.id===v.proto):null;
  const nt=visitNeutral(c,v),done=visitDone(c,v),care=careSections(c),hasCare=care.some(s=>s.items.length),nx=visitNext(v);
  const recL=String(v.rec||'').split(/\n+/).map(x=>x.replace(/^[\s•·\-–—*]+/,'').trim()).filter(Boolean),memos=(v.memo||[]).filter(m=>m&&m.x);
  const parts=[['done','Выполнено',done.length]].concat(recL.length?[['rec','Рекомендации',recL.length]]:[]).concat(hasCare?[['care','Домашний уход',care.reduce((n,s)=>n+s.items.length,0)]]:[]).concat(memos.length?[['memo','Памятка',memos.length]]:[]).concat(nx?[['next','Следующий визит',1]]:[]).concat(fullName(c.name)!==firstName(c.name)?[['fam','Фамилия',0]]:[]);
  const job={doc:1,title:'Итоги визита',file:(nt?'vizit-':'klapp-vizit-')+v.date,short:'Итоги визита',parts,off:{},visit:{c,v}};
  job.isEdited=()=>!!visitResult(v);
  const on=k=>!job.off[k];
  const careOn=()=>hasCare&&on('care');
  const memoLines=m=>memoItems(m.x).map(i=>i.hd?'\n'+i.t+':':'• '+i.t).join('\n');
  const autoText=()=>`${firstName(c.name)}, итоги визита ${fD(v.date)}:\n${on('done')&&done.length?'Выполнено:\n'+done.map(i=>'• '+i.t+(i.s?' — '+i.s:'')).join('\n')+'\n':''}${on('rec')&&recL.length?'\nРекомендации:\n'+recL.map(t=>'• '+t).join('\n')+'\n':''}${on('memo')?memos.map(m=>'\nПамятка · '+m.t+':\n'+memoLines(m)+'\n').join(''):''}${on('next')&&nx?'\nСледующий визит: '+nx.t+(nx.s?', '+nx.s:'')+'\n':''}${careOn()?'\n'+shareText(c):''}`;
  job.textf=()=>visitResult(v)||autoText();
  Object.defineProperty(job,'text',{get:job.textf,enumerable:true});
  job.canvas=()=>{const edited=visitResult(v);return drawSheet(edited?{neutral:nt,kicker:'Итоги визита · '+fD(v.date),title:'',sub:'',raw:edited,
      foot:proFoot('Сохраните эту памятку и покажите её на следующем визите.')}
    :{neutral:nt,kicker:'Итоги визита · '+fD(v.date),title:on('fam')?fullName(c.name):firstName(c.name),sub:'',sections:[{h:'Выполнено',items:on('done')?done:[]}].concat(on('rec')?[{h:'Рекомендации',items:recL.map(t=>({t,p:1}))}]:[]).concat(careOn()?care.map(s=>({h:'Домашний уход · '+s.h.toLowerCase(),items:s.items})):[]).concat(on('memo')?memos.map(m=>({h:'Памятка · '+m.t,items:memoItems(m.x)})):[]).concat(on('next')&&nx?[{h:'Следующий визит',items:[nx]}]:[]),
      foot:proFoot(careOn()?'Если появится дискомфорт — напишите мне.':'Сохраните эту памятку и покажите её на следующем визите.')});};
  return job;
}
/* для проверок: картинка бланка */
window.__klappSheet=async(k,a,b)=>{const c=cById(a);const j=k==='care'?careJob(c):k==='visit'?visitJob(c,(c.visits||[]).find(v=>v.id===b)):k==='proto'?protoJob(PROTOS.find(p=>p.id===a)):null;if(!j)return null;const cv=await j.canvas();return {url:cv.toDataURL('image/jpeg',.82),text:j.text,file:j.file};};
