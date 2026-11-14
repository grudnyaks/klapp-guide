/* ---------- шпаргалка клиенту и итоги визита ---------- */
function careSections(c){
  const act=(c.plans||[]).filter(x=>x.status==='active').map(x=>({pl:x,p:itemById[x.item]})).filter(x=>x.p);
  const G={both:[],am:[],pm:[],day:[],per:[]};
  act.forEach(({pl,p})=>{const w=((p.__ru&&p.__ru.when)||p.when||'').toLowerCase(),my=p._f==='my';const it={ph:my?null:p._id,t:[p.name,brandOf(p)].filter(Boolean).join(' · '),s:my?cut(p.how||'',260):(homeHow(p)||cut(firstSent(p.desc||''),140))+(p.org&&p.org.notes?' '+p.org.notes.join('. ')+'.':''),tag:[p.art?'арт. '+p.art:'',pl.fpd<0.9?freqName(pl.fpd).toLowerCase():''].filter(Boolean).join(' · ')};
    if(pl.fpd<0.9) G.per.push(it); else if(pl.fpd>=1.9||(/утро/.test(w)&&/вечер/.test(w))) G.both.push(it); else if(/утро/.test(w)) G.am.push(it); else if(/вечер/.test(w)) G.pm.push(it); else G.day.push(it);});
  return [{h:'Утром и вечером',items:G.both},{h:'Утром',items:G.am},{h:'Вечером',items:G.pm},{h:'Ежедневно',items:G.day},{h:'Курсами и по графику',items:G.per}];
}
/* 4.10: в назначениях или на визите есть препараты других брендов — бланк обезличенный, в стиле косметолога */
const careNeutral=c=>hasMy((c.plans||[]).filter(x=>x.status==='active').map(x=>x.item));
const visitNeutral=(c,v)=>{const pr=v.proto?PROTOS.find(x=>x.id===v.proto):null;return careNeutral(c)||hasMy(v.proc||[])||!!(pr&&protoHasMy(pr));};
function careJob(c){const nt=careNeutral(c);return {title:'Назначение для клиента',file:(nt?'uhod-':'klapp-uhod-')+todayS(),text:shareText(c),short:nt?'Ваш домашний уход':'Ваш домашний уход KLAPP',
  canvas:()=>drawSheet({neutral:nt,kicker:'Ваш домашний уход',title:c.name,sub:'Средства подобраны под состояние вашей кожи. Вводите новые средства постепенно, днём используйте SPF.',sections:careSections(c),foot:proFoot('Если появится дискомфорт — напишите мне.')})};}
function visitJob(c,v){
  const pr=v.proto?PROTOS.find(x=>x.id===v.proto):null;
  const nt=visitNeutral(c,v);
  const procItems=pr?pr.steps.map((st,i)=>{const it=st.type!=='custom'?itemById[st.id]:null;return {n:i+1,ph:it&&it._f!=='my'?it._id:null,t:it?it.name:(st.text||'Свой этап'),s:[it?brandOf(it):'',st.min?st.min+' мин':''].filter(Boolean).join(' · ')};})
    :(v.proc||[]).map((id,i)=>{const it=itemById[id];return it?{n:i+1,t:it._f==='kit'?'Процедурный набор «'+it.sub+'»':it.name,s:brandOf(it)}:null;}).filter(Boolean);
  const kitI=v.kit&&itemById[v.kit]?[{ph:v.kit,t:'Процедурный набор «'+itemById[v.kit].sub+'»',s:itemById[v.kit]._l.name}]:[];
  const othI=(v.other||[]).map(t=>({t})).concat(v.otherNote?[{t:v.otherNote}]:[]);
  const syms=(v.sym||[]).map(x=>symById[x]?symById[x].n:'').filter(Boolean);
  return {title:'Итоги визита',file:(nt?'vizit-':'klapp-vizit-')+v.date,short:'Итоги визита',
    text:`${c.name}, итоги визита ${fD(v.date)}:\n${syms.length?'Состояние кожи: '+syms.join(', ')+'\n':''}${pr?'Процедура: '+pr.name+'\n':''}\n`+shareText(c),
    canvas:()=>drawSheet({neutral:nt,kicker:'Итоги визита · '+fD(v.date),title:c.name,sub:pr?('Процедура: '+pr.name):'',sections:[{h:'Состояние кожи',items:syms.map(s=>({t:s}))},{h:'Процедурный набор',items:kitI},{h:pr?'Этапы процедуры':'Процедура',items:procItems},{h:'Другие процедуры',items:othI}].concat(careSections(c).map(s=>({h:'Домашний уход · '+s.h.toLowerCase(),items:s.items}))).concat(v.note?[{h:'Заметки',items:[{t:v.note}]}]:[]),
      foot:proFoot('Сохраните эту памятку — по ней удобно ухаживать за кожей до следующего визита.')})};
}
/* для проверок: картинка бланка */
window.__klappSheet=async(k,a,b)=>{const c=cById(a);const j=k==='care'?careJob(c):k==='visit'?visitJob(c,(c.visits||[]).find(v=>v.id===b)):k==='proto'?protoJob(PROTOS.find(p=>p.id===a)):null;if(!j)return null;const cv=await j.canvas();return {url:cv.toDataURL('image/jpeg',.82),text:j.text,file:j.file};};
