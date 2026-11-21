/* ---------- тесты на знание ассортимента ---------- */
const QZ_KEY='klapp-quiz-v1';
let QZS={name:'',att:[]};
try{const raw=localStorage.getItem(QZ_KEY); if(raw){const o=JSON.parse(raw); if(o&&Array.isArray(o.att)) QZS=o;}}catch(e){}
const qzSave=()=>{try{localStorage.setItem(QZ_KEY,JSON.stringify(QZS));}catch(e){}};
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const pickN=(a,n)=>shuffle(a).slice(0,n);
const uniq=a=>[...new Set(a)];
/* 4.10: укорачиваем по границе фразы (запятая, точка с запятой, двоеточие, тире), если она не слишком рано; иначе — по слову */
const cut=(t,n)=>{t=String(t);if(t.length<=n)return t;const s=t.slice(0,n-1);let k=-1;s.replace(/[,;:](?=\s)|\s[—–](?=\s)|\.(?=\s)/g,(m,i)=>{k=i;return m;});
  if(k>=n*.55){const r=s.slice(0,k).trim();if(r.split('(').length===r.split(')').length)return r+'…';}
  let r=s.replace(/[\s,;.]+\S*$/,'');const o=r.lastIndexOf('('),c=r.lastIndexOf(')');if(o>c&&o>n*.4)r=r.slice(0,o).replace(/[\s,;:—–]+$/,'');return r+'…';};
/* 4.10: кавычки в названиях. unq — снять внешние, только если всё название в одних кавычках («Зелёный коллаген»);
   qn — взять в кавычки, если внутри их нет (Сыворотка «Реструктура 50+» остаётся как есть) */
const unq=n=>{n=String(n||'');return /^«[^«»]*»$/.test(n)?n.slice(1,-1):n;};
const qn=n=>{n=unq(n);return /[«»]/.test(n)?n:'«'+n+'»';};
const PNAME=p=>`${qn(p.name)} (${p._l.name})`;
const ALLP=ITEMS.filter(i=>i._f!=='kit'), KITS=ITEMS.filter(i=>i._f==='kit');
/* «утечка»: слово из названия в вопросе повторяется в ответе — такой вопрос слишком очевиден */
const LKSTOP=new Set('препарат кожи кожа кожу лица лицо глаз век день ночь линия набор комплекс care skin line pure cream serum mask complex'.split(' '));
const LKTR=[[/^retin/,'ретин'],[/^hyalu/,'гиалу'],[/^colla/,'колла'],[/^vitam/,'витам'],[/^niaci/,'ниаци'],[/^pepti/,'пепти'],[/^elast/,'эласт'],[/^immun/,'иммун'],[/^acne/,'акне'],[/^lift/,'лифти'],[/^caviar/,'икра'],[/^икр/,'икра'],[/^aloe/,'алоэ'],[/^energ/,'энерг'],[/^colla/,'колла'],[/^cell/,'клетк'],[/^клеточ/,'клетк'],[/^гиалуро/,'гиалу'],[/^увлаж/,'увлаж'],[/^влаж/,'увлаж']];
const lkWords=t=>{const s=new Set();norm(t).split(/[^a-zа-я0-9]+/).forEach(w=>{if(w.length<4||LKSTOP.has(w))return;let st=w.slice(0,5);for(const [r,v] of LKTR) if(r.test(w)){st=v;break;}s.add(st);});return s;};
const leakSet=(subj,t)=>{const a=subj instanceof Set?subj:lkWords(subj);return new Set([...lkWords(t)].filter(x=>a.has(x)));};
const hasAll=(t,L)=>{const w=lkWords(t);for(const x of L) if(!w.has(x)) return false;return true;};
const leaks=(subj,t)=>{if(!subj)return false;const a=subj instanceof Set?subj:lkWords(subj);if(!a.size)return false;for(const x of lkWords(t)) if(a.has(x)) return true;return false;};
let MK_SUBJ=null;
function mk(q,correct,distr,explain,ref,type){
  distr=uniq(distr.filter(d=>d&&d!==correct)); if(distr.length<3||!correct) return null;
  let pick=pickN(distr,3);
  if(MK_SUBJ&&leaks(MK_SUBJ,correct)){ /* допустимо, только если все неверные варианты «подсказывают» так же */
    const L=leakSet(MK_SUBJ,correct), lk=distr.filter(d=>hasAll(d,L)); if(lk.length<3) return null; pick=pickN(lk,3);}
  const opts=shuffle([correct].concat(pick));
  return {q,opts,c:opts.indexOf(correct),ex:explain||'',ref:ref||'',t:type};
}
function cardGs(p){const s=new Set();(p.actives||[]).forEach(a=>{if(a.x)return;(a.g||[]).forEach(g=>{s.add(g);(gById[g]&&gById[g].comp||[]).forEach(c=>s.add(c));});});return s;}
const stems=t=>new Set(norm(t).split(/[^a-zа-я0-9]+/).filter(w=>w.length>=5).map(w=>w.slice(0,5)));
const overlap=(a,b)=>{for(const x of a) if(b.has(x)) return true; return false;};
/* 4.10: конец первого предложения — не внутри скобок и кавычек, не после сокращения («т. ч.», «др.», «напр.»), следующее слово — с заглавной */
const SENT_ABBR=/(?:^|[\s(«.\-])(?:т|е|ч|д|п|н|к|др|пр|напр|см|ср|ок|рис|табл|англ|лат|греч|вкл|прим|мн|ед|г|гг|мг|мл|млн|млрд|тыс|ул|стр|рус|max|min|vs|e\.g|i\.e|etc|ca|approx|incl|spp?|var|subsp)$/i;
const sentEnd=t=>{let dp=0,dq=0;for(let i=0;i<t.length;i++){const c=t[i];
  if(c==='(')dp++;else if(c===')'&&dp)dp--;else if(c==='«')dq++;else if(c==='»'&&dq)dq--;
  else if((c==='.'||c==='!'||c==='?')&&!dp&&!dq&&(i+1>=t.length||/\s/.test(t[i+1]))){
    if(c==='.'&&SENT_ABBR.test(t.slice(Math.max(0,i-12),i)))continue;
    const nx=t.slice(i+1).replace(/^[\s"“”]+/,'');if(nx&&/^[a-zа-яё]/.test(nx))continue;
    return i+1;}}
  return -1;};
/* 4.37: «как применять» для клиента — без кабинетных слов («внедрить», «в завершение чистки», «протонизированную»),
   без обрезки по тире (раньше «Несколько капель…, после впитывания — крем по типу кожи» превращалось в «Крем по типу кожи») */
const HOW_FIX={'1115':'Небольшую порцию — на очищенную кожу лёгкими массажными движениями, последним шагом ухода.','C3105':'Распределить маску по очищенной коже на 15–20 минут, остатки впитать.'};
const HOW_CAB=/чист(ок|ки|ке)\b|процедур|аппарат|инъекц|компрессн/i;
const howClean=x=>x.replace(/внедрить в кожу/gi,'нанести на кожу').replace(/внедрить/gi,'нанести').replace(/помпажными и массажными движениями/gi,'лёгкими похлопываниями')
  .replace(/\s*в завершение чистки/gi,'').replace(/очищенную протонизированную кожу( лица, шеи и декольте)?/gi,(m,z)=>'очищенную кожу'+(z||'')+' после тоника').replace(/ и протонизировать/gi,', затем — тоник').replace(/протонизированн\S*/gi,'после тоника').replace(/\s+/g,' ').trim();
function homeHow(p,mx){if(!p)return '';const a=String(p.art||'').split(' ')[0];if(HOW_FIX[a]&&!(p.__ru&&p.__ru.how))return HOW_FIX[a];
  const t=String((p.__ru&&p.__ru.how)||p.how||'').replace(/\s+/g,' ').trim();if(!t)return '';
  let out='';for(const x0 of (t.match(/[^.!?]+[.!?]*/g)||[t])){const x=howClean(x0);if(!x)continue;if(HOW_CAB.test(x)){if(out)continue;}
    if(out&&(out+' '+x).length>(mx||150))break;out=out?out+' '+x:x;}
  return out.charAt(0).toUpperCase()+out.slice(1);}
const firstSent=(t,mx)=>{t=String(t||'');const e=sentEnd(t);let x=(e>0?t.slice(0,e):t).trim();const k=x.indexOf(' — ');if(k>0&&k<70&&!/^[а-яё]+(ого|его|ому|ему|ой|ей|ых|их)\s/.test(x.slice(k+3)))x=x.slice(k+3);x=x.charAt(0).toUpperCase()+x.slice(1);return cut(x,mx||130);};
const FAM={hyd:/увлаж|влаг|гидрат|обезвож/,calm:/успок|раздраж|покрасн|реактив|чувствит|комфорт|аллерг/,seb:/себо|поры|пор\b|жирн|воспал|акне|комедон|высып|постакне|блеск/,
 pigm:/пигмент|осветл|гиперхром|пятн|\bтон\b|тона|тону|ровн\w* тон|сияни/,age:/морщ|упруг|лифт|возраст|коллаген|эластин|овал|плотн|омолож|старени|зрел|атонич|залом|40\+|50\+|60\+/,
 vasc:/сосуд|купероз|капилл|микроцирк/,exf:/обновл|отшел|рельеф|кератоз|шелуш|эксфол|ороговев|очищ/,energy:/сияни|свеж|устал|энерг|тонус|цвет|тускл|стресс|серост/,
 lipid:/барьер|липид|питат|смягч|сухост|сухая|сухой/,prot:/защит|антиоксид|радикал|оксидат|детокс/,eye:/отёк|отек|круги|век|глаз/,sun:/солн|uv|загар|инсоляц|spf/,regen:/регенер|заживл|восстанов/};
const fams=t=>{t=norm(t);const s=new Set();for(const k in FAM) if(FAM[k].test(t)) s.add(k);return s;};
const disjoint=(a,b)=>{for(const x of a) if(b.has(x)) return false; return true;};
const famPick=(target,list)=>{list=shuffle(list);const tf=new Set();target.forEach(t=>fams(t).forEach(x=>tf.add(x)));if(!tf.size) return null;
  const seen=new Set();return list.filter(d=>{const f=fams(d);if(!f.size||!disjoint(f,tf))return false;const k=[...f].sort().join();if(seen.has(k))return false;seen.add(k);return true;});};
const OPP={dry:['oily','comed','acne'],oily:['dry','atopic','eyes','eyewr','neck'],acne:['eyes','eyewr','neck','ptosis'],rosacea:['flaky','comed','oily'],
  pigm:['eyes','eyewr','neck','dry'],eyes:['acne','oily','flaky','comed'],mimic:['acne','comed','oily'],ptosis:['acne','comed','oily'],
  sens:['flaky','comed','photo'],tired:['acne','comed'],comed:['dry','atopic','eyes','eyewr'],atopic:['oily','comed','flaky']};
/* 4.11: «всё, что есть в препарате» — активы (в т. ч. второстепенные), их компоненты, INCI-связи и классы, к которым они относятся
   (если в креме есть пальмитоил тетрапептид-7, то и «Матрикины», и Regestril-рутин не могут быть «неверным» вариантом) */
const closeSet=s=>{let grew=true;while(grew){grew=false;GL.forEach(x=>{if(s.has(x.id)){(x.comp||[]).forEach(c=>{if(!s.has(c)){s.add(c);grew=true;}});}});}
  GL.forEach(x=>{if(!s.has(x.id)&&(x.comp||[]).some(c=>s.has(c)))s.add(x.id);});return s;};
const present=p=>{const s=new Set();(p.actives||[]).forEach(a=>(a.g||[]).forEach(g=>s.add(g)));(p.gi||[]).forEach(g=>s.add(g));
  (p.steps||[]).forEach(st=>(st.actives||[]).forEach(a=>(a.g||[]).forEach(g=>s.add(g))));return closeSet(s);};
/* названия активов с карточки («Масла жожоба, ши», «11 аминокислот») — чтобы не предлагать их же под другим именем */
const actText=p=>norm([(p.actives||[]).map(a=>a.n).join(' '),(p.steps||[]).map(st=>(st.actives||[]).map(a=>a.n).join(' ')).join(' ')].join(' '));
const nameIn=(x,txt)=>{const w=norm(unq(x.n).replace(/\(.*?\)/g,'')).split(/[^a-zа-я0-9-]+/).filter(t=>t.length>=4);if(!w.length)return false;return w.every(t=>txt.includes(t.slice(0,Math.max(4,t.length-2))));};
const clash=(x,pr,txt)=>pr.has(x.id)||(x.comp||[]).some(c=>pr.has(c))||GL.some(par=>(par.comp||[]).includes(x.id)&&pr.has(par.id))||(txt?nameIn(x,txt):false);
/* грамматическая форма варианта: «Смягчают…» (мн. ч.), «Смягчает…» (ед. ч.), «Смягчение…» (существительное) — варианты одного вопроса в одной форме */
const vform=t=>{const ws=norm(t).match(/[а-яё-]+/g)||[];for(const w of ws.slice(0,2)){if(w.length>4&&/(ют|ят|ут)$/.test(w))return 'pl';if(w.length>4&&/(ет|ит|ёт)$/.test(w))return 'sg';}return 'n';};
const sameForm=(c,list)=>{const f=vform(c);return list.filter(d=>vform(d)===f);};
/* тип средства — неверные варианты «для кого» берём у средств того же типа (сыворотка ↔ сыворотки, не тоник и не умывалка) */
const ptype=p=>{const c=(p.cm||{}).cat,n=norm(p.name);if(/век|глаз/.test(n)||c==='eye')return 'eye';if(c==='serum'||c==='amp'||/сыворот|концентрат|ампул|бустер|эликсир/.test(n))return 'serum';
  if(/пилинг|скраб|эксфол|гоммаж/.test(n))return 'peel';   /* 4.37: «Энзимный пилинг» — пилинг, а не очищение */
  if(c==='clean'||c==='enz'||/очищ|умыв|молочко|пенк|демакияж|гель для/.test(n))return 'clean';if(c==='toner'||/тоник|лосьон/.test(n))return 'toner';
  if(c==='peel'||/пилинг|скраб|эксфол|гоммаж/.test(n))return 'peel';if(c==='mask'||c==='sheet'||/маск/.test(n))return 'mask';if(c==='body'||/тел[ао]/.test(n))return 'body';
  if(c==='spf'||/spf|солн/.test(n))return 'spf';if(c==='cushion'||/кушон|тональн/.test(n))return 'tone';if(c==='caps'||/капсул/.test(n))return 'caps';return 'cream';};
const GENERIC=/люб(ой|ого|ая|ую|ые|ых)\s+(тип|кож)|все(х)?\s+тип|для всех|универсал/;
const pick1=a=>a[rnd(a.length)];
/* название в начале вопроса — с заглавной: «Крем «Жемчужное желе» (Caviar Power): …» */
const PN=p=>{const n=PNAME(p);return n.charAt(0).toUpperCase()+n.slice(1);};
const Q={
  active:p=>{const own=(p.actives||[]).filter(a=>!a.x&&a.g&&a.g.length===1&&gById[a.g[0]]&&!gById[a.g[0]].base&&!leaks(MK_SUBJ,gById[a.g[0]].n)); if(!own.length) return null;
    const a=own[rnd(own.length)], g=gById[a.g[0]], pr=present(p), txt=actText(p);
    const d=GL.filter(x=>x.id!==g.id&&!x.base&&!clash(x,pr,txt)&&(x.c===g.c||Math.random()<.3)).map(x=>x.n);
    const q=pick1([`${PN(p)}: какой из этих активов есть в составе?`,`Что из перечисленного входит в формулу — ${PNAME(p)}?`,`${PN(p)}: какой актив отвечает за действие средства?`]);
    return mk(q,g.n,d,`${g.n}: ${a.t||firstSent(g.d)}`,p._id,'active');},
  actfn:p=>{const own=(p.actives||[]).filter(a=>!a.x&&a.t&&a.t.length>8&&!((a.g||[]).length&&(a.g||[]).every(g=>gById[g]&&gById[g].base))&&fams(a.t).size&&!leaks(MK_SUBJ,a.t)&&!leaks(a.n,a.t)); if(!own.length) return null; const a=own[rnd(own.length)], mine=new Set((a.g||[]));
    const tgt=[a.t].concat((a.g||[]).map(g=>gById[g]?gById[g].d:''));
    let pool=ALLP.flatMap(x=>(x.actives||[]).filter(y=>y.t&&y.t.length>8&&!(y.g||[]).some(g=>mine.has(g))&&!/^[^:]{2,40}:/.test(y.t)).map(y=>y.t));
    pool=sameForm(a.t,pool); const d=famPick(tgt,pool); if(!d) return null;
    const pl=vform(a.n)==='pl'||/,|\sи\s|^масла|^экстракты|^кислоты|^пептиды|^витамины|^\d+\s/i.test(a.n);
    const q=pick1([`${PN(p)}: какую роль ${pl?'играют':'играет'} ${qn(a.n)}?`,`${PN(p)}: что ${pl?'делают':'делает'} ${qn(a.n)} в этой формуле?`,`${PN(p)}: зачем в формуле ${qn(a.n)}?`]);
    return mk(q,a.t,d,`${a.n} — ${a.t.charAt(0).toLowerCase()+a.t.slice(1)}.`,p._id,'actfn');},
  effect:p=>{const ef=(p.effects||[]).filter(e=>e.length>4&&fams(e).size&&!leaks(MK_SUBJ,e)); if(!ef.length) return null; const e=ef[rnd(ef.length)];
    const own=new Set((p.effects||[]).map(norm));
    const pool=sameForm(e,ALLP.filter(x=>x._l!==p._l).flatMap(x=>(x.effects||[])).filter(x=>!own.has(norm(x))));
    const d=famPick((p.effects||[]).concat([p.desc||'',p.ideal||'']).concat((p.actives||[]).map(x=>x.t||'')).concat([...present(p)].map(g=>gById[g]?firstSent(gById[g].d):'')),pool); if(!d) return null;
    const q=vform(e)==='n'?pick1([`${PN(p)}: какой эффект даёт средство?`,`${PN(p)}: какого эффекта стоит ждать?`]):`${PN(p)}: что делает средство?`;
    return mk(q,e,d,`Эффекты: ${ef.join(', ').toLowerCase()}.`,p._id,'effect');},
  ideal:p=>{if(!p.ideal||p.ideal.length<10||GENERIC.test(norm(p.ideal))) return null; const t=ptype(p);
    const grp=x=>({cream:'L',serum:'L',mask:'L',eye:'E',spf:'L',clean:'R',toner:'R',peel:'R',body:'B'})[x]||'L';
    const base=ALLP.filter(x=>x.ideal&&x._l!==p._l&&!GENERIC.test(norm(x.ideal))&&cut(x.ideal,95)!==cut(p.ideal,95)), tg=[p.ideal,p.desc||''].concat(p.effects||[]);
    let d=famPick(tg,base.filter(x=>ptype(x)===t).map(x=>cut(x.ideal,95)));
    if(!d||d.length<3) d=uniq((d||[]).concat(famPick(tg,base.filter(x=>ptype(x)!==t&&grp(ptype(x))===grp(t)).map(x=>cut(x.ideal,95)))||[]));
    if(d.length<3) return null;
    const q=pick1([`${PN(p)}: кому это средство подойдёт лучше всего?`,`Для какой кожи создано средство ${PNAME(p)}?`,`${PN(p)}: какому клиенту вы его порекомендуете?`]);
    return mk(q,cut(p.ideal,95),d,`Идеальный клиент: ${p.ideal}`,p._id,'ideal');},
  hasActive:g=>{if(g.base) return null; const key=[...g._direct].map(id=>itemById[id]).filter(x=>x&&x._f!=='kit'&&!leaks(MK_SUBJ,PNAME(x))); if(!key.length) return null; const p=key[rnd(key.length)];
    const d=ALLP.filter(x=>!g._key.has(x._id)&&!g._inci.has(x._id)&&!clash(g,present(x),actText(x))).map(PNAME);
    return mk(pick1([`В каком из этих средств ${qn(g.n)} — один из ключевых активов?`,`${qn(g.n)}: в каком средстве это ключевой актив?`]),PNAME(p),d,`${g.n}: ${firstSent(g.d)}`,p._id,'hasActive');},
  gfn:g=>{if(!g.d) return null; const st=stems(g.d.slice(0,80)), ans=firstSent(g.d);
    const rel=new Set([g.id].concat(g.comp||[]));GL.forEach(x=>{if((x.comp||[]).includes(g.id)||(x.comp||[]).some(c=>rel.has(c)))rel.add(x.id);}); const nr=x=>!rel.has(x.id)&&!(x.comp||[]).some(c=>rel.has(c));
    /* если в описании повторяется название (масло, водоросль…) — берём неверные варианты, где то же слово тоже есть */
    const AL=leakSet(MK_SUBJ,ans); const d=AL.size?GL.filter(x=>x.id!==g.id&&nr(x)&&x.d&&hasAll(firstSent(x.d),AL)&&!leaks(MK_SUBJ,x.n)&&!overlap(stems(x.d.slice(0,80)),new Set([...st].filter(w=>!MK_SUBJ.has(w))))).map(x=>firstSent(x.d))
      :GL.filter(x=>x.id!==g.id&&nr(x)&&x.c!==g.c&&x.d&&!overlap(stems(x.d.slice(0,80)),st)).map(x=>firstSent(x.d));
    return mk(pick1([`Что верно об активе ${qn(g.n)}?`,`Актив ${qn(g.n)}: какое описание ему соответствует?`]),ans,d,g.d,'','gfn');},
  complex:g=>{const own=new Set(g.comp); const cc=g.comp.filter(id=>gById[id]&&!leaks(MK_SUBJ,gById[id].n)); if(!cc.length) return null; const c=gById[cc[rnd(cc.length)]];
    return mk(/^комплекс/i.test(unq(g.n))?`Что входит в ${qn(g.n)}?`:pick1([`Что входит в состав комплекса ${qn(g.n)}?`,`Комплекс ${qn(g.n)}: какой компонент в нём есть?`]),c.n,GL.filter(x=>!own.has(x.id)&&x.id!==g.id&&!x.base&&!(x.comp||[]).length).map(x=>x.n),cut(g.d,180),'','complex');},
  symptom:sy=>{const recs=new Set(sy.r); const ok=sy.r.map(a=>homeByArt[a]).filter(x=>x&&!leaks(MK_SUBJ,PNAME(x))); const opp=OPP[sy.id]; if(!ok.length||!opp) return null;
    const p=ok[rnd(ok.length)]; const d=uniq(opp.flatMap(o=>(symById[o]||{r:[]}).r)).filter(a=>!recs.has(a)).map(a=>homeByArt[a]).filter(x=>x&&x._l!==p._l).map(PNAME);
    return mk(pick1([`Что из домашнего ухода подойдёт клиенту с жалобой «${sy.n.toLowerCase()}»?`,`Жалоба клиента — «${sy.n.toLowerCase()}». Что из домашнего ухода вы порекомендуете?`]),PNAME(p),d,`${p.name}: ${firstSent(p.desc)}`,p._id,'symptom');},
  task:L=>{const d=famPick([L.task,L.tagline||''],LINES.filter(x=>x!==L).map(x=>x.task)); return d?mk(pick1([`Какую задачу решает линия ${L.name}?`,`Линия ${L.name}: для чего она создана?`]),L.task,d,`${L.full}: ${L.tagline||L.task}`,'','task'):null;},
  kitActive:k=>{const own=present(k), txt=actText(k);
    const steps=k.steps.map(st=>({st,c:(st.actives||[]).flatMap(a=>(a.g||[]).filter(g=>gById[g]&&!gById[g].base&&!leaks(MK_SUBJ,gById[g].n)).map(g=>({a,g:gById[g]})))})).filter(x=>x.c.length);
    if(!steps.length) return null; const S=pick1(steps), P=pick1(S.c), a=P.a.g.length===1?P.a:{t:''}, g=P.g;
    const q=pick1([`Процедура ${k._l.name} «${k.sub}», этап «${S.st.name}». Какой актив работает на этом этапе?`,`${k._l.name} «${k.sub}»: что входит в средство «${S.st.name}» из этого набора?`]);
    return mk(q,g.n,GL.filter(x=>!x.base&&!clash(x,own,txt)).map(x=>x.n),`${S.st.name}: ${g.n} — ${(a.t||firstSent(g.d)).replace(/^[А-ЯЁ]/,c=>c.toLowerCase())}`,k._id,'kitActive');},
  kitIdeal:k=>{const ki=(k.ideal||[]).filter(x=>!leaks(MK_SUBJ,x)); if(!ki.length) return null; const c=ki[rnd(ki.length)]; const own=new Set((k.ideal||[]).map(norm)); const d=famPick(k.ideal.concat([k.intro||'',k.tags||'',k.sub]).concat(k.bullets||[]),KITS.filter(x=>x!==k).flatMap(x=>x.ideal||[]).filter(x=>!own.has(norm(x))&&!GENERIC.test(norm(x)))); if(!d) return null;
    return mk(pick1([`Для какого клиента подходит процедура ${k._l.name} «${k.sub}»?`,`Процедура ${k._l.name} «${k.sub}»: кому она показана в первую очередь?`]),c,d,`Идеальный клиент: ${k.ideal.join('; ').toLowerCase()}.`,k._id,'kitIdeal');},
  kitEffect:k=>{const ef=(k.bullets||[]).filter(x=>fams(x).size&&!leaks(MK_SUBJ,x)); if(!ef.length) return null; const e=ef[rnd(ef.length)];
    const own=new Set((k.bullets||[]).map(norm));
    const d=famPick((k.bullets||[]).concat([k.intro||'',k.tags||'',k.sub,k.feature||'']).concat(k.ideal||[]),sameForm(e,KITS.filter(x=>x!==k).flatMap(x=>x.bullets||[]).filter(x=>!own.has(norm(x))))); if(!d) return null;
    const q=vform(e)==='n'?`Процедура ${k._l.name} «${k.sub}»: какой результат она даёт?`:`Процедура ${k._l.name} «${k.sub}»: что она делает для кожи?`;
    return mk(q,e,d,`Эффекты процедуры: ${k.bullets.map(x=>x.replace(/[.;]$/,'')).join('; ').toLowerCase()}.`,k._id,'kitEffect');}
};
const SUBJ={active:p=>p.name+' '+p._l.name,actfn:p=>p.name+' '+p._l.name,effect:p=>p.name+' '+p._l.name,ideal:p=>p.name+' '+p._l.name,
  hasActive:g=>g.n,gfn:g=>g.n,complex:g=>g.n,symptom:sy=>sy.n,task:L=>L.name+' '+(L.full||''),kitActive:k=>k.sub+' '+k._l.name,kitIdeal:k=>k.sub+' '+k._l.name,kitEffect:k=>k.sub+' '+k._l.name};
const QQ=(fn,x)=>{MK_SUBJ=lkWords(SUBJ[fn](x));try{return Q[fn](x);}finally{MK_SUBJ=null;}};
/* для проверок: все вопросы всех тестов (по 3 прогона — варианты случайные) */
window.__klappQT={GL,ALLP,KITS,present,actText,clash,vform,QQ,PNAME,norm,GENERIC};
window.__klappQs=()=>{const out=[];['global','cat:home','cat:pro','cat:kit'].concat(LINES.map(L=>'line:'+L.id)).forEach(sc=>poolFor(sc).forEach(f=>{for(let r=0;r<3;r++){try{const q=f();if(q)out.push({q:q.q,o:q.opts,c:q.c,t:q.t,ex:q.ex||''});}catch(e){out.push({err:String(e)});}}}));return out;};
function poolFor(scope){
  const P=[]; const add=(fn,x,w)=>{for(let i=0;i<(w||1);i++)P.push(()=>QQ(fn,x));};
  const prodQs=(p,set)=>set.forEach(t=>add(t,p));
  const gOfItems=items=>{const s=new Set();items.forEach(p=>cardGs(p).forEach(g=>s.add(g)));return [...s].map(g=>gById[g]).filter(g=>g&&!g.base);};
  if(scope.startsWith('line:')){const L=byId[scope.slice(5)];
    L.pro.forEach(p=>prodQs(p,['active','actfn','effect','ideal']));
    L.home.forEach(p=>prodQs(p,['active','actfn','effect']));
    L.kits.forEach(k=>{add('kitActive',k,2);add('kitIdeal',k);add('kitEffect',k);});
    gOfItems(L.pro.concat(L.home)).forEach(g=>{add('gfn',g);if((g.comp||[]).length>=2)add('complex',g,2);});
    add('task',L);
  } else if(scope==='cat:home'){const H=ALLP.filter(p=>p._f==='home');H.forEach(p=>prodQs(p,['active','actfn','effect']));(D.symptoms||[]).forEach(sy=>add('symptom',sy,2));}
  else if(scope==='cat:pro'){ALLP.filter(p=>p._f==='pro').forEach(p=>prodQs(p,['active','actfn','effect','ideal']));}
  else if(scope==='cat:kit'){KITS.forEach(k=>{add('kitActive',k,2);add('kitIdeal',k,2);add('kitEffect',k,2);});}
  else {ALLP.forEach(p=>prodQs(p,p._f==='pro'?['active','actfn','effect','ideal']:['active','actfn','effect']));KITS.forEach(k=>{add('kitActive',k);add('kitIdeal',k);add('kitEffect',k);});
    (D.symptoms||[]).forEach(sy=>add('symptom',sy,3)); GL.filter(g=>!g.base&&(g._key.size||g._inci.size)).forEach(g=>{add('gfn',g);add('hasActive',g);});
    GL.filter(g=>(g.comp||[]).length>=2).forEach(g=>add('complex',g,4)); LINES.forEach(L=>add('task',L));}
  return P;
}
function buildQuiz(scope,n){
  /* 4.62: итоговые тесты обучения команды (треки 1 и 3) — в общем движке тестов: вопрос за вопросом, разбор, результат */
  if(scope.startsWith('team:')){const Q=(typeof TEAM_Q!=='undefined'&&TEAM_Q[scope.slice(5)])||[];return shuffle(Q.map(([q,o,c])=>{const ord=shuffle(o.map((_,i)=>i));return {t:'team',q,opts:ord.map(i=>o[i]),c:ord.indexOf(c),ex:''};}));}
  const gens=shuffle(poolFor(scope)); const out=[], seen=new Set(), perType={};
  const cap=Math.max(2,Math.ceil(n*0.35));
  for(const g of gens){ if(out.length>=n) break; const q=g(); if(!q) continue; const key=q.q; if(seen.has(key)) continue;
    if((perType[q.t]||0)>=cap&&gens.length>n*2) continue; seen.add(key); perType[q.t]=(perType[q.t]||0)+1; out.push(q);}
  if(out.length<n){for(const g of gens){if(out.length>=n)break;const q=g();if(!q||seen.has(q.q))continue;seen.add(q.q);out.push(q);}}
  return out;
}
function scopeTitle(sc){if(/^team:L\d+$/.test(sc)&&typeof MS_L!=='undefined'){const l=MS_L.find(x=>x.id===sc.slice(5));if(l)return 'Школа · '+l.t;}if(sc==='team:t1')return 'Адаптация · итоговый тест';if(sc==='team:t3')return 'Продажи и сервис · итоговый тест';if(/^att:[2-4]$/.test(sc))return 'Аттестация на ступень «'+STEPS[+sc.slice(4)-1].n+'»';if(sc==='global')return 'Глобальный тест по ассортименту';if(sc==='cat:home')return 'Домашний уход';if(sc==='cat:pro')return 'Профессиональные препараты';if(sc==='cat:kit')return 'Процедурные наборы';const L=byId[sc.slice(5)];return L?'Линия '+L.name:'Тест';}
const SCOPE_N={'team:t1':8,'team:t3':8,'team:L1':5,'team:L2':5,'team:L3':5,'team:L4':5,'team:L5':5,'team:L6':5,'team:L7':5,'team:L8':5,'team:L9':5,'team:L10':5,global:50,'cat:home':30,'cat:pro':30,'cat:kit':30,'att:2':30,'att:3':40,'att:4':50};   /* 4.14: аттестация на ступень программы */
const best=sc=>{const a=QZS.att.filter(x=>x.scope===sc);return a.length?Math.max(...a.map(x=>x.pct)):null;};
const grade=p=>p>=90?'Эксперт по ассортименту':p>=75?'Уверенное знание':p>=55?'Хорошая база':'Есть над чем поработать';
let QZ=null;
/* 4.46: косметолог отправляет результаты менеджеру, остальные роли — тренеру или куратору */
const qzTo=()=>{let r='';try{r=accRole();}catch(e){}return !r||r==='c'?'менеджеру':r==='t'?'куратору':'тренеру или куратору';};
/* 4.8: после ответа экран сам докручивается до кнопки «Следующий вопрос» — она не прячется под нижним меню */
function qzReveal(){requestAnimationFrame(()=>{const b=document.querySelector('[data-qnext]');if(!b)return;const r=b.getBoundingClientRect(),t=document.getElementById('tabs');
  const lim=Math.min(innerHeight,t&&t.offsetHeight?t.getBoundingClientRect().top:innerHeight)-14;if(r.bottom>lim)main.scrollBy({top:r.bottom-lim,behavior:'auto'});});}
VIEWS.tests=function(){
  setTop('',false);
  const card=(sc,sub)=>{const b=best(sc);return `<button class="qcard" data-qstart="${sc}"><span class="tx"><span class="nm">${esc(scopeTitle(sc))}</span><span class="sb">${sub}</span></span>${awardChip(sc)}<span class="qbest${b===null?' none':''}">${b===null?'—':b+'%'}</span></button>`;};
  const hist=QZS.att.slice(-8).reverse();
  return `<section class="intro"><h1>Тесты</h1><p>Проверьте знание ассортимента: по линии, по категории или по всему каталогу. Вопросы каждый раз новые, результаты сохраняются на устройстве.</p></section>
  <button class="ocard" data-hopen style="margin-top:4px"><span class="tx"><b>Доска почёта</b><span>${honors().list.length?honors().list.length+' '+plural(honors().list.length,'награда','награды','наград')+' — посмотреть и отправить менеджеру':'Медали, кубки и короны за тесты'}</span></span>${I.go}</button>
  <label class="field"><span>Ваше имя для отчёта ${qzTo()}</span><input id="qz-name" value="${esc(QZS.name||'')}" autocomplete="name" placeholder="Например, Мария Петрова"></label>
  <div class="qhero" data-qstart="global" role="button" tabindex="0"><span class="k">Главный тест</span><b>Весь ассортимент</b><span>${SCOPE_N.global} вопросов на понимание препаратов: составы, эффекты, комплексы, подбор</span><em>${best('global')===null?'Пройти тест →':'Лучший результат: '+best('global')+'% · пройти ещё →'}</em></div>
  <div class="grp">По категориям</div>
  ${card('cat:home',SCOPE_N['cat:home']+' вопросов · активы, эффекты, подбор по состоянию кожи')}${card('cat:pro',SCOPE_N['cat:pro']+' вопросов · активы, эффекты, идеальный клиент')}${card('cat:kit',SCOPE_N['cat:kit']+' вопросов · активы процедур и показания')}
  <div class="grp">По линиям</div>
  ${LINES.map(L=>card('line:'+L.id,esc(L.task))).join('')}
  ${hist.length?`<div class="grp">Последние попытки</div>`+hist.map(a=>`<button class="row" data-qres="${a.id}"><span class="tx"><span class="nm">${esc(a.title)}</span><span class="sb">${new Date(a.date).toLocaleDateString('ru-RU',{day:'numeric',month:'long'})} · ${a.correct} из ${a.total}</span></span><span class="qbest">${a.pct}%</span></button>`).join(''):''}`;
};
VIEWS.quiz=function(){
  if(!QZ) return VIEWS.tests();
  const q=QZ.qs[QZ.i], ans=QZ.ans[QZ.i];
  setTop(QZ.title,true);
  const okN=QZ.ans.reduce((n,a,i)=>n+(a===QZ.qs[i].c?1:0),0), left=QZ.qs.length-QZ.i-(ans!==undefined?1:0);
  return `<div class="qline" aria-label="Прогресс теста">${QZ.qs.map((qq,i)=>{const a=QZ.ans[i];return `<i class="${a===undefined?(i===QZ.i?'cur':''):(a===qq.c?'ok':'no')}"></i>`;}).join('')}</div>
  <div class="qcount"><span>Вопрос <b>${QZ.i+1}</b> из ${QZ.qs.length}</span><span>${left?'до конца '+left+' '+plural(left,'вопрос','вопроса','вопросов'):'последний вопрос'} · верно ${okN}</span></div>
  <section class="qbox" style="padding-top:8px"><h2 class="qq">${nice(q.q)}</h2>
  <div class="qopts">${q.opts.map((o,i)=>{let cls='';if(ans!==undefined){if(i===q.c)cls='ok';else if(i===ans)cls='no';}return `<button class="qopt ${cls}" data-qa="${i}" ${ans!==undefined?'disabled':''}><span class="l">${'ABCD'[i]}</span><span>${nice(o)}</span></button>`;}).join('')}</div>
  ${ans!==undefined?`<div class="qex ${ans===q.c?'ok':'no'}"><b>${ans===q.c?'Верно':'Неверно'}</b>${q.ex?`<span>${nice(q.ex)}</span>`:''}${q.ref&&itemById[q.ref]?`<button data-item="${esc(q.ref)}">Открыть карточку →</button>`:''}</div>
   <div class="cbtns" style="padding:16px 0 0"><button class="btn red" data-qnext>${QZ.i+1<QZ.qs.length?'Следующий вопрос':'Узнать результат'}</button></div>`:''}
  </section>`;
};
function finishQuiz(){
  const correct=QZ.ans.reduce((s,a,i)=>s+(a===QZ.qs[i].c?1:0),0), total=QZ.qs.length;
  const att={id:uid(),scope:QZ.scope,title:QZ.title,date:new Date().toISOString(),total,correct,pct:Math.round(correct/total*100),sec:Math.round((Date.now()-QZ.t0)/1000),
    wrong:QZ.qs.map((q,i)=>QZ.ans[i]===q.c?null:{q:q.q,a:q.opts[QZ.ans[i]],r:q.opts[q.c],ref:q.ref}).filter(Boolean),
    qs:QZ.qs.map((q,i)=>({q:q.q,o:q.opts,c:q.c,a:QZ.ans[i],ref:q.ref})),disp:{}};
  QZS.secret=QZS.secret||{}; QZS.seen=QZS.seen||{};
  if(att.scope==='global'&&att.pct===100&&!QZS.att.some(x=>x.scope==='global')&&!QZS.secret.gerhard){QZS.secret.gerhard=att.date;att.fx='gerhard';}
  else if(att.pct===0&&!QZS.seen.zero){QZS.seen.zero=1;att.fx='zero';}
  else if(att.pct>0&&att.pct<20&&!QZS.seen.low){QZS.seen.low=1;att.fx='low';}
  if(att.fx) audioCtx();
  const prevB=best(att.scope); QZS.att.push(att); try{statEv('тест',scopeTitle(att.scope)+' · '+att.pct+'%');}catch(e){} att.flash=newAward(att.scope,att.pct,prevB); att.hid=hidCheck(att); QZS.bestc=testBest(); if(QZS.att.length>200) QZS.att=QZS.att.slice(-200); qzSave(); QZ=null;
  go({tab:'tests',view:'qres',id:att.id,anim:1},true);
}
VIEWS.qres=function(s){
  const a=QZS.att.find(x=>x.id===s.id); if(!a) return VIEWS.tests();
  setTop('Результат',true);
  const m=Math.floor(a.sec/60), sc=a.sec%60;
  const R=88, C=2*Math.PI*R;
  return `<section class="qres" id="qres" data-pct="${a.pct}" data-anim="${s.anim?1:0}">
   <div class="qsq" aria-hidden="true">${Array.from({length:18},(_,i)=>`<i style="--x:${rnd(100)}%;--d:${(rnd(30)/10).toFixed(1)}s;--s:${6+rnd(10)}px"></i>`).join('')}</div>
   <p class="qt">${esc(a.title)}</p>
   <div class="ring"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="${R}" class="bg"/><circle cx="100" cy="100" r="${R}" class="fg" id="qarc" style="stroke-dasharray:${C.toFixed(1)};stroke-dashoffset:${s.anim?C.toFixed(1):(C*(1-a.pct/100)).toFixed(1)}"/></svg><div class="num"><b id="qnum">${s.anim?0:a.pct}</b><span>%</span></div></div>
   <p class="qg" id="qgrade" style="${s.anim?'opacity:0':''}">${grade(a.pct)}</p>
   ${(()=>{const aw=awardOf(a.scope,a.pct);if(aw)return `<div class="qaw" style="${s.anim?'opacity:0':''}">${awSVG(aw.kind,aw.rank,64)}<span>${KINDN[aw.kind]} · ${RANKN[aw.rank]}</span></div>`;if(a.pct===0)return `<div class="qaw" style="${s.anim?'opacity:0':''}">${awSVG('zero','',56)}<span>Номинация «${JOKES.zero.n}»</span></div>`;if(a.pct<20)return `<div class="qaw" style="${s.anim?'opacity:0':''}">${awSVG('low','',56)}<span>Номинация «${JOKES.low.n}»</span></div>`;return '';})()}
   <p class="qs">${a.correct} из ${a.total} верно · ${m?m+' мин ':''}${sc} с${QZS.name?' · '+esc(QZS.name):''}</p>
   <div class="qbtns"><button class="btn wh" data-qsend="${a.id}">${/^att:/.test(a.scope)?'Отправить отчёт '+qzTo():'Отправить '+qzTo()}</button><button class="btn wo" data-qstart="${a.scope}">Пройти ещё раз</button>${/^team:/.test(a.scope)?'<button class="btn wo" data-teamback>К трекам</button>':''}</div>
  </section>
  ${a.qs?`<div class="grp">Спорные вопросы${Object.keys(a.disp||{}).length?' · отмечено '+Object.keys(a.disp).length:''}</div>
   <p class="snote" style="padding:0 20px">Если в вопросе, на ваш взгляд, ошибка или подходит несколько ответов — отметьте его. Отметки уйдут ${qzTo()} вместе с результатом.</p>
   <details class="qdl" ${Object.keys(a.disp||{}).length?'open':''}><summary>Все вопросы теста · ${a.qs.length}${I.plus}</summary>${a.qs.map((q,i)=>{const on=a.disp&&a.disp[i]!==undefined;return `<div class="qd ${on?'on':''}"><p><span class="n">${i+1}.</span> ${nice(q.q)}</p><span class="${q.a===q.c?'ok':'no'}">${q.a===q.c?'✓':'✗'} Ваш ответ: ${nice(q.o[q.a]||'—')}</span>${q.a!==q.c?`<span class="ok">По тесту верно: ${nice(q.o[q.c])}</span>`:''}
     <button class="btn ghost sm" data-qdisp="${a.id}|${i}" aria-pressed="${on}">⚑ ${on?'Отмечен как спорный':'Спорный вопрос'}</button>${on?`<textarea data-qdc="${a.id}|${i}" placeholder="Что не так? Необязательно, но поможет исправить вопрос">${esc(a.disp[i]||'')}</textarea>`:''}</div>`;}).join('')}</details>`:''}
  ${a.wrong.length?`<div class="grp">Разбор ошибок · ${a.wrong.length}</div>`+a.wrong.map(w=>`<div class="qw"><p>${nice(w.q)}</p><span class="no">Ваш ответ: ${nice(w.a)}</span><span class="ok">Верно: ${nice(w.r)}</span>${w.ref&&itemById[w.ref]?`<button data-item="${esc(w.ref)}">Открыть карточку →</button>`:''}</div>`).join(''):`<p class="empty">Ошибок нет — отличный результат.</p>`}`;
};
function animateResult(){
  const el=document.getElementById('qres'); if(!el||el.dataset.anim!=='1') return;
  el.dataset.anim='0'; history.replaceState(Object.assign({},state,{anim:0}),''); state.anim=0;
  const pct=+el.dataset.pct, num=document.getElementById('qnum'), arc=document.getElementById('qarc'), C=2*Math.PI*88;
  const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches; const dur=reduce?300:1900; const t0=performance.now();
  const ease=t=>1-Math.pow(1-t,3);
  function f(now){const t=Math.min(1,(now-t0)/dur), v=ease(t)*pct; num.textContent=Math.round(v); arc.style.strokeDashoffset=(C*(1-v/100)).toFixed(1);
    if(t<1) requestAnimationFrame(f); else {el.classList.add('done'); const g=document.getElementById('qgrade'); if(g) g.style.opacity=1; const aw=el.querySelector('.qaw'); if(aw){aw.style.opacity=1;aw.classList.add('pop');} const at=QZS.att.find(x=>x.id===state.id); const fl=at&&!at.flDone?[...(at.flash?[at.flash]:[]),...(at.hid||[]).map(k=>({hid:k}))]:[];if(at&&fl.length){at.flDone=1;qzSave();}
    if(at&&at.fx&&!at.fxDone){at.fxDone=1;qzSave();FLQ=FLQ.concat(fl);setTimeout(()=>celebrate(at.fx),500);}else if(fl.length)setTimeout(()=>flash(fl),550); if(pct>=80) el.classList.add('win');}}
  requestAnimationFrame(f);
}
async function resultImage(a){
  try{await Promise.all(['600 120px Jost','400 40px Jost','300 200px "Roboto Mono"','400 40px "Roboto Mono"'].map(f=>document.fonts.load(f)));}catch(e){}
  const W=1080,H=1350,c=document.createElement('canvas');const x=c.getContext('2d');shSize(c,x,W,H);
  x.fillStyle='#ff4438';x.fillRect(0,0,W,H);
  x.fillStyle='rgba(255,255,255,.14)';for(let i=0;i<14;i++){const s=14+rnd(26);x.fillRect(rnd(W),rnd(H),s,s);}
  x.fillStyle='#fff';x.textAlign='center';
  x.font='600 96px Jost, sans-serif';x.fillText('KLAPP',W/2,190);
  x.font='400 30px Jost, sans-serif';x.fillText('S K I N   C A R E   S C I E N C E',W/2,245);
  x.font='400 40px "Roboto Mono", monospace';x.fillText(cut(a.title,36),W/2,420);
  x.lineWidth=26;x.strokeStyle='rgba(255,255,255,.25)';x.beginPath();x.arc(W/2,720,230,0,Math.PI*2);x.stroke();
  x.strokeStyle='#fff';x.lineCap='butt';x.beginPath();x.arc(W/2,720,230,-Math.PI/2,-Math.PI/2+Math.PI*2*a.pct/100);x.stroke();
  x.font='300 190px "Roboto Mono", monospace';x.fillText(a.pct+'%',W/2,785);
  x.font='400 46px Jost, sans-serif';x.fillText(grade(a.pct),W/2,1050);
  x.font='300 36px Jost, sans-serif';x.fillText(`${a.correct} из ${a.total} верно · ${new Date(a.date).toLocaleDateString('ru-RU')}`,W/2,1115);
  const PHO=await proPhotoImg();
  if(QZS.name||PHO){x.font='400 40px "Roboto Mono", monospace';const nm=QZS.name?cut(QZS.name,PHO?26:32):'';const tw=nm?x.measureText(nm).width:0,D=PHO?96:0,G=PHO&&nm?26:0,X0=W/2-(D+G+tw)/2;
    if(PHO){const cx=X0+D/2,cy=1176;x.save();x.beginPath();x.arc(cx,cy,D/2,0,Math.PI*2);x.clip();const k=Math.max(D/PHO.width,D/PHO.height);x.drawImage(PHO,cx-PHO.width*k/2,cy-PHO.height*k/2,PHO.width*k,PHO.height*k);x.restore();x.strokeStyle='#fff';x.lineWidth=4;x.beginPath();x.arc(cx,cy,D/2+5,0,Math.PI*2);x.stroke();}
    if(nm){x.textAlign='left';x.fillText(nm,X0+D+G,1190);x.textAlign='center';}}
  const nd=Object.keys(a.disp||{}).length; if(nd){x.font='400 30px Jost, sans-serif';x.fillText('⚑ Отмечено спорных вопросов: '+nd,W/2,PHO?1262:1245);}
  x.font='300 26px Jost, sans-serif';x.globalAlpha=.8;x.fillText('KLAPP Pro · тест на знание ассортимента',W/2,1295);x.globalAlpha=1;
  return c;
}
async function sendResult(id){
  const a=QZS.att.find(x=>x.id===id); if(!a) return;
  if(!QZS.name){const n=prompt('Как вас подписать в отчёте?',''); if(n&&n.trim()){QZS.name=n.trim();qzSave();}}
  const m=Math.floor(a.sec/60), s=a.sec%60;
  const text=`KLAPP Pro — результат теста\n${mgrSign()?mgrSign()+'\n':''}${a.title}: ${a.pct}% (${a.correct} из ${a.total})\n${grade(a.pct)} · ${new Date(a.date).toLocaleString('ru-RU',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})} · время ${m?m+' мин ':''}${s} с${a.wrong.length?'\nОшибки: '+a.wrong.length:''}`;
  const dk=Object.keys(a.disp||{}).sort((x,y)=>x-y);
  const dtext=dk.length&&a.qs?'\n\nСпорные вопросы ('+dk.length+'):\n'+dk.map(i=>{const q=a.qs[i];return `${+i+1}. ${q.q}\n   ответ: ${q.o[q.a]||'—'}; верно по тесту: ${q.o[q.c]}${a.disp[i]?'\n   комментарий: '+a.disp[i]:''}`;}).join('\n'):'';
  const full=text+(/^att:/.test(a.scope)&&typeof pthLines==='function'?'\n\n'+pthLines().slice(2).join('\n'):'')+dtext;   /* 4.15: аттестация — сразу с отчётом по пути */
  const canvas=await resultImage(a);
  const cap=await window.__cap;
  if(cap&&cap.FS&&cap.SH){try{const b64=canvas.toDataURL('image/png').split(',')[1];const r=await cap.FS.writeFile({path:'klapp-test-'+a.pct+'.png',data:b64,directory:'CACHE'});await cap.SH.share({title:'Результат теста',text:full,files:[r.uri]});return;}catch(e){console.warn(e);}}
  try{const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));const file=new File([blob],'klapp-test-'+a.pct+'.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],text:full});return;}}catch(e){if(e&&e.name==='AbortError')return;}
  if(navigator.share){try{await navigator.share({text:full});return;}catch(e){if(e&&e.name==='AbortError')return;}}
  try{await navigator.clipboard.writeText(full);toast('Результат скопирован — вставьте его в чат '+({'менеджеру':'с менеджером','куратору':'с куратором'}[qzTo()]||'с тренером или куратором'));return;}catch(e){}
  try{const l=document.createElement('a');l.href=canvas.toDataURL('image/png');l.download='klapp-test-'+a.pct+'.png';document.body.appendChild(l);l.click();l.remove();toast('Картинка с результатом сохранена');}catch(e){toast('Не удалось отправить');}
}
window.__klappResultImage=id=>resultImage(QZS.att.find(x=>x.id===id)).then(c=>c.toDataURL('image/png'));
window.__klappBuildQuiz=(sc,n)=>buildQuiz(sc,n).map(q=>({t:q.t,q:q.q,o:q.opts,c:q.c}));
function quizClick(d,b){
  if(d.qstart){const sc=d.qstart, n=sc.startsWith('line:')?10:SCOPE_N[sc];const qs=buildQuiz(sc,n);
    if(qs.length<3){toast('Для этой линии пока мало данных для теста');return true;}
    QZ={scope:sc,title:scopeTitle(sc),qs,i:0,ans:[],t0:Date.now()}; go({tab:'tests',view:'quiz'},state.view==='qres'); return true;}
  if(d.qa!==undefined&&QZ){if(QZ.ans[QZ.i]===undefined){QZ.ans[QZ.i]=+d.qa;buzz(+d.qa===QZ.qs[QZ.i].c?15:[30,50,30]);render(false);qzReveal();}return true;}
  if('qnext' in d&&QZ){if(QZ.i+1<QZ.qs.length){QZ.i++;render(true);}else finishQuiz();return true;}
  if(d.qres){go({tab:'tests',view:'qres',id:d.qres});return true;}
  if(d.qsend){sendResult(d.qsend);return true;}
  if(d.qdisp){const [id,i]=d.qdisp.split('|');const a=QZS.att.find(x=>x.id===id);if(!a)return true;a.disp=a.disp||{};
    if(a.disp[i]!==undefined) delete a.disp[i]; else a.disp[i]=''; qzSave(); render(false);
    if(a.disp[i]!==undefined) setTimeout(()=>{const t=document.querySelector(`[data-qdc="${id}|${i}"]`);if(t)t.focus();},50); return true;}
  return false;
}

