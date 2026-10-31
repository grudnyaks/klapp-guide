/* ---------- шпаргалка клиенту и итоги визита ---------- */
function careSections(c){
  const act=(c.plans||[]).filter(x=>x.status==='active').map(x=>({pl:x,p:itemById[x.item]})).filter(x=>x.p);
  const G={both:[],am:[],pm:[],day:[],per:[]};
  act.forEach(({pl,p})=>{const w=(p.when||'').toLowerCase();const it={ph:p._id,t:p.name+' · '+p._l.name,s:cut(firstSent(p.how||p.desc||''),140)+(p.org&&p.org.notes?' '+p.org.notes.join('. ')+'.':''),tag:'арт. '+p.art+(pl.fpd<0.9?' · '+freqName(pl.fpd).toLowerCase():'')};
    if(pl.fpd<0.9) G.per.push(it); else if(pl.fpd>=1.9||(/утро/.test(w)&&/вечер/.test(w))) G.both.push(it); else if(/утро/.test(w)) G.am.push(it); else if(/вечер/.test(w)) G.pm.push(it); else G.day.push(it);});
  return [{h:'Утром и вечером',items:G.both},{h:'Утром',items:G.am},{h:'Вечером',items:G.pm},{h:'Ежедневно',items:G.day},{h:'Курсами и по графику',items:G.per}];
}
function careJob(c){return {title:'Назначение для клиента',file:'klapp-uhod-'+todayS(),text:shareText(c),short:'Ваш домашний уход KLAPP',
  canvas:()=>drawSheet({kicker:'Ваш домашний уход',title:c.name,sub:'Средства подобраны под состояние вашей кожи. Вводите новые средства постепенно, днём используйте SPF.',sections:careSections(c),foot:proFoot('Если появится дискомфорт — напишите мне.')})};}
function visitJob(c,v){
  const pr=v.proto?PROTOS.find(x=>x.id===v.proto):null;
  const procItems=pr?pr.steps.map((st,i)=>{const it=st.type==='item'?itemById[st.id]:null;return {n:i+1,ph:it?it._id:null,t:it?it.name:(st.text||'Свой этап'),s:it?it._l.name+(st.min?' · '+st.min+' мин':''):(st.min?st.min+' мин':'')};})
    :(v.proc||[]).map((id,i)=>{const it=itemById[id];return it?{n:i+1,t:it._f==='kit'?'Процедурный набор «'+it.sub+'»':it.name,s:it._l.name}:null;}).filter(Boolean);
  const kitI=v.kit&&itemById[v.kit]?[{ph:v.kit,t:'Процедурный набор «'+itemById[v.kit].sub+'»',s:itemById[v.kit]._l.name}]:[];
  const othI=(v.other||[]).map(t=>({t})).concat(v.otherNote?[{t:v.otherNote}]:[]);
  const syms=(v.sym||[]).map(x=>symById[x]?symById[x].n:'').filter(Boolean);
  return {title:'Итоги визита',file:'klapp-vizit-'+v.date,short:'Итоги визита',
    text:`${c.name}, итоги визита ${fD(v.date)}:\n${syms.length?'Состояние кожи: '+syms.join(', ')+'\n':''}${pr?'Процедура: '+pr.name+'\n':''}\n`+shareText(c),
    canvas:()=>drawSheet({kicker:'Итоги визита · '+fD(v.date),title:c.name,sub:pr?('Процедура: '+pr.name):'',sections:[{h:'Состояние кожи',items:syms.map(s=>({t:s}))},{h:'Процедурный набор',items:kitI},{h:pr?'Этапы процедуры':'Процедура',items:procItems},{h:'Другие процедуры',items:othI}].concat(careSections(c).map(s=>({h:'Домашний уход · '+s.h.toLowerCase(),items:s.items}))).concat(v.note?[{h:'Заметки',items:[{t:v.note}]}]:[]),
      foot:proFoot('Сохраните эту памятку — по ней удобно ухаживать за кожей до следующего визита.')})};
}
