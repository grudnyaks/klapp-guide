/* ---------- «Код доверия»: маршруты, конструктор и аттестация ----------
   Аддитивная надстройка: исходные шесть модулей, klapp-skl, c.ptype и v.hc не меняются.
   Только куратор. В «Что нового» не включать. SKL.studio=false возвращает классический экран. */
const SKLS_KIND={framework:'Полный каркас',decision:'Модель решений',skill:'Микро-навык'};
const SKLS_FRAMEWORKS=[
 {id:'fw-consult',kind:'framework',t:'Сквозная консультация',s:'Задача → наблюдение → назначение → домашний уход → курс и контроль.',L:['l21','l22','l23','l31','l32','l33','l34','l35','l41','l42','l43']},
 {id:'fw-retail',kind:'framework',t:'Розничная консультация',s:'От экспертной позиции и вопросов до понятного назначения с собой.',L:['l11','l12','l13','l14','l21','l22','l23','l31','l32','l33','l34','l35']},
 {id:'fw-course',kind:'framework',t:'Курс и сопровождение',s:'Домашний уход между процедурами, план курса и следующий контакт.',L:['l31','l32','l33','l34','l35','l41','l42','l43']}
];
const SKLS_DECISIONS=[
 {id:'dm-value',kind:'decision',t:'Ценность перед предложением',s:'Сначала задача и польза, затем состав, цена и объём назначения.',L:['l11','l12','l13','l31','l32','l33','l34']},
 {id:'dm-objection',kind:'decision',t:'Возражение как запрос на ясность',s:'Признать чувство, уточнить сомнение, ответить без давления и договориться о шаге.',L:['l51','l52','l53','l54','l55']},
 {id:'dm-adapt',kind:'decision',t:'Адаптация к человеку и ситуации',s:'Меняем темп, аргументы и сложность плана, а не «типизируем» клиента.',L:['l12','l13','l32','l61','l62','l63']},
 {id:'dm-follow',kind:'decision',t:'Непрерывность и контроль',s:'Письменный план, следующий контакт и коррекция вместо разовой продажи.',L:['l14','l35','l42','l43','l64']}
];
const SKLS_SKILLS=SKL_M.flatMap(m=>m.L.map(l=>({id:'sk-'+l.id,kind:'skill',t:l.t,s:m.t,L:[l.id]})));
const SKLS_COMPONENTS=[...SKLS_FRAMEWORKS,...SKLS_DECISIONS,...SKLS_SKILLS];
const SKLS_BY_ID=Object.fromEntries(SKLS_COMPONENTS.map(x=>[x.id,x]));
const SKLS_PRESETS=[
 {id:'standard',t:'Стандартный',s:'Все шесть исходных модулей и 25 уроков.',all:true},
 {id:'trust360',t:'360 · KLAPP',s:'Собственный продуктовый маршрут KLAPP: вся консультация, решения и сопровождение.',C:['fw-consult','dm-objection','dm-adapt','dm-follow']},
 {id:'consult',t:'Консультация',s:'Полный приём: от задачи клиента до курса и контроля.',C:['fw-consult','dm-objection','dm-value']},
 {id:'retail',t:'Розничная консультация',s:'Экспертная рекомендация домашнего ухода без давления.',C:['fw-retail','dm-objection','dm-follow']},
 {id:'custom',t:'Свой микс',s:'Один каркас, выбранные модели решений и отдельные навыки.',custom:true}
];
const SKLS_PRESET=Object.fromEntries(SKLS_PRESETS.map(x=>[x.id,x]));
const SKLS_DEFAULT_CUSTOM={framework:'fw-consult',decisions:['dm-objection'],skills:['sk-l14','sk-l35']};
let SKLS_READY=false,SKLS_DRAFT=null,SKLS_EXAM_DRAFT=null;
const sklsClone=o=>JSON.parse(JSON.stringify(o));
function sklsCleanCustom(o){
 o=o&&typeof o==='object'?o:{};const fw=SKLS_FRAMEWORKS.some(x=>x.id===o.framework)?o.framework:SKLS_DEFAULT_CUSTOM.framework;
 const clean=(a,valid)=>Array.from(new Set((Array.isArray(a)?a:[]).filter(id=>valid.some(x=>x.id===id))));
 return {framework:fw,decisions:clean(o.decisions,SKLS_DECISIONS),skills:clean(o.skills,SKLS_SKILLS)};
}
function sklsCleanExam(o){
 o=o&&typeof o==='object'?o:{};const attempts=(Array.isArray(o.attempts)?o.attempts:[]).filter(a=>a&&Number.isFinite(+a.score)).slice(-5).map(a=>({d:String(a.d||'').slice(0,24),score:Math.max(0,Math.min(100,+a.score||0)),passed:+a.score>=80,answers:Array.isArray(a.answers)?a.answers.slice(0,5).map(x=>+x||0):[]}));
 const best=Math.max(0,+o.best||0,...attempts.map(a=>a.score)),passed=!!o.passed||attempts.some(a=>a.passed);
 return {best:Math.min(100,best),passed,passedAt:passed?String(o.passedAt||attempts.find(a=>a.passed)?.d||'').slice(0,24):'',attempts};
}
function sklsEnsure(){
 if(SKLS_READY)return;SKLS_READY=true;
 try{if(localStorage.getItem('klapp-skl-v1-backup')===null)localStorage.setItem('klapp-skl-v1-backup',localStorage.getItem('klapp-skl')||JSON.stringify(SKL));}catch(e){}
 SKL.v=2;SKL.studio=SKL.studio!==false;SKL.preset=SKLS_PRESET[SKL.preset]?SKL.preset:'standard';
 SKL.custom=sklsCleanCustom(SKL.custom);SKL.exam=sklsCleanExam(SKL.exam);sklSave();
}
function sklsComponents(){
 if(SKL.preset==='standard')return SKLS_COMPONENTS;
 if(SKL.preset==='custom'){const c=sklsCleanCustom(SKL.custom);return [c.framework,...c.decisions,...c.skills].map(id=>SKLS_BY_ID[id]).filter(Boolean);}
 return ((SKLS_PRESET[SKL.preset]||{}).C||[]).map(id=>SKLS_BY_ID[id]).filter(Boolean);
}
function sklsActiveIds(){if(SKL.preset==='standard')return new Set(sklAll().map(l=>l.id));return new Set(sklsComponents().flatMap(c=>c.L));}
function sklsRoute(){sklsEnsure();return SKLS_PRESET[SKL.preset]||SKLS_PRESET.standard;}
function sklsProgress(){const ids=sklsActiveIds(),L=sklAll().filter(l=>ids.has(l.id)),done=L.filter(l=>SKL.done[l.id]).length;return {L,done,total:L.length,ok:L.length>0&&done===L.length};}
function sklsCertState(){const p=sklsProgress(),e=SKL.exam||sklsCleanExam();return {p,e,ok:p.ok&&e.passed};}
const sklsFiction=()=>`<div class="skls-fiction"><b>Учебная ситуация</b><span>Алина — вымышленный клиент. Сценарий не связан с Кабинетом и не использует данные реальных людей.</span></div>`;
/* Короткое объяснение доступно прямо при выборе, без смены маршрута или перехода со страницы. */
function sklsInfoSheet(kind,id){
 if(!sklOk())return;let title='',kicker='',desc='',body='';
 if(kind==='preset'){
  const r=SKLS_PRESET[id];if(!r)return;title=r.t;kicker='авторский маршрут KLAPP';desc=r.s;
  const n=sklsActiveIdsFor(r).size,C=(r.C||[]).map(x=>SKLS_BY_ID[x]).filter(Boolean);
  body=`<div class="skls-infofact"><b>${n}</b><span>${plural(n,'уникальный урок','уникальных урока','уникальных уроков')} · повторы засчитываются один раз</span></div>
   ${C.length?`<div class="skl-g">Что входит</div><div class="skls-infolist">${C.map(c=>`<div><span>${esc(SKLS_KIND[c.kind])}</span><b>${esc(c.t)}</b><small>${esc(c.s)}</small></div>`).join('')}</div>`:''}
   <p class="snote">Маршрут определяет набор уроков и порядок обучения. Сам по себе он не меняет кабинет: связь с клиентами и визитами включается отдельно в настройке «Профиль консультации».</p>`;
 }else{
  const c=SKLS_BY_ID[id];if(!c)return;title=c.t;kicker=SKLS_KIND[c.kind];desc=c.s;
  const L=c.L.map(x=>{const [m,l]=sklLes(x);return l?{m,l}:null;}).filter(Boolean);
  body=`<div class="skls-infofact"><b>${L.length}</b><span>${plural(L.length,'урок','урока','уроков')} в этой части маршрута</span></div>
   <div class="skl-g">Что будете практиковать</div><ol class="skls-infolessons">${L.map(x=>`<li><b>${esc(x.l.t)}</b><small>${esc(x.m.t)}</small></li>`).join('')}</ol>
   <p class="snote">Это учебный компонент маршрута. Выбор можно изменить до сохранения; уже пройденные уроки и опыт не исчезнут.</p>`;
 }
 const m=sheet(`<span class="skl-k">${esc(kicker)}</span><b class="wnt">${esc(title)}</b><p class="skls-infolead">${esc(desc)}</p>${body}<button class="btn skl-btn" data-sheetx>Понятно</button>`);
 const dlg=m&&m.querySelector('.fmtc');if(dlg){dlg.setAttribute('aria-modal','true');dlg.setAttribute('aria-label','Подробнее: '+title);}
}
function sklsRouteCard(){
 const r=sklsRoute(),p=sklsProgress(),e=SKL.exam,pct=p.total?Math.round(p.done/p.total*100):0;
 return `<section class="skls-route"><span class="skl-k">ваш маршрут</span><h2>${esc(r.t)}</h2><p>${esc(r.s)}</p>
 ${r.id==='trust360'?'<p class="skls-own">«360» — авторский пресет KLAPP, а не общепризнанная клиническая модель.</p>':''}
 <div class="skls-meter" aria-label="Пройдено ${pct}%"><i style="width:${pct}%"></i></div><div class="skls-stats"><span><b>${p.done}/${p.total}</b> уроков</span><span><b>${e.passed?e.best+'%':'не пройдена'}</b> аттестация</span></div>
 <div class="skls-eq"><button class="btn ghost" data-sklsstd aria-pressed="${r.id==='standard'}">Оставить стандартный</button><button class="btn skl-btn" data-sklsedit>Настроить под себя</button></div></section>`;
}
function sklsComponentHTML(c){
 const n=c.L.filter(id=>SKL.done[id]).length;
 return `<button class="skls-comp" data-sklscomp="${c.id}"><span class="skls-kind">${SKLS_KIND[c.kind]}</span><b>${esc(c.t)}</b><small>${esc(c.s)}</small><span class="skls-count">${n}/${c.L.length} ${I.go}</span></button>`;
}
function sklsMain(){
 const p=sklsProgress(),ids=sklsActiveIds(),cert=sklsCertState(),rec=sklRecHTML();
 const groups=['framework','decision','skill'].map(kind=>{const C=sklsComponents().filter(c=>c.kind===kind);if(!C.length)return '';
  return `<details class="skls-group"${kind!=='skill'?' open':''}><summary><span>${SKLS_KIND[kind]}</span><small>${C.length}</small></summary><div class="skls-grid">${C.map(sklsComponentHTML).join('')}</div></details>`;}).join('');
 const mods=SKL_M.map((m,i)=>{const L=m.L.filter(l=>ids.has(l.id));if(!L.length)return '';const n=L.filter(l=>SKL.done[l.id]).length;return `<button class="skl-mod" data-sklm="${m.id}"><span class="skl-n">${['I','II','III','IV','V','VI'][i]}</span><span class="skl-tx"><b>${esc(m.t)}</b><small>${esc(m.s)} · в маршруте ${L.length}/${m.L.length}</small></span><span class="skl-c">${n}/${L.length}</span></button>`;}).join('');
 const inactive=sklAll().filter(l=>!ids.has(l.id)).length;
 return `${sklsRouteCard()}${rec}
 <button class="skls-exam ${cert.e.passed?'ok':''}" data-skls-exam><span class="skl-k">отдельная аттестация · порог 80%</span><b>${cert.e.passed?'Аттестация пройдена · '+cert.e.best+'%':'Практика с вымышленным клиентом'}</b><small>${cert.e.passed?'Можно пересдать, чтобы улучшить результат.':'5 ситуаций · разбор каждого ответа · без данных реальных клиентов'}</small></button>
 <div class="skl-g">Три уровня маршрута</div>${groups}
 <div class="skl-g">Уроки по исходным модулям</div>${mods}
 ${inactive?`<button class="skls-lib" data-sklslib>Вся библиотека · ещё ${inactive} ${plural(inactive,'урок','урока','уроков')} вне маршрута ${I.go}</button>`:''}
 <button class="skl-cert ${cert.ok?'ok':''}" data-sklscert><span class="skl-k">обучение + аттестация</span><b>Сертификат «Код доверия»</b><small>${cert.ok?'Оба результата подтверждены — открыть и поделиться':(cert.p.ok?'Обучение завершено. Осталась аттестация.':'Пройдено '+p.done+' из '+p.total+' уроков маршрута · аттестация '+(cert.e.passed?'пройдена':'не пройдена'))}</small></button>
 <div class="skl-g">Практика</div><div class="skl-tiles">
  <button data-sklgo="dlg"><span class="skl-k">тренажёр · вымышленные люди</span><b>Диалог с клиентом</b><small>${SKL_P.length} сценариев · шкала доверия</small></button>
  <button data-sklgo="calc"><span class="skl-k">калькулятор</span><b>Экономика кабинета</b><small>финансовый сценарий, не мера доверия</small></button>
  <button data-sklgo="conv"><span class="skl-k">мои отметки</span><b>${sklConv().pct==null?'—':sklConv().pct+'%'}</b><small>описание практики, не норматив</small></button>
  <button data-sklgo="types"><span class="skl-k">стиль общения</span><b>4 подхода</b><small>что говорить разным клиентам</small></button>
 </div><button class="skls-classic" data-sklslegacy>Классическая версия и откат</button>`;
}

VIEWS.sklsedit=function(){if(!sklOk())return '';sklsEnsure();setTop('Мой маршрут',true);
 if(!SKLS_DRAFT){const r=sklsRoute(),C=r.id==='custom'?SKL.custom:{framework:(r.C||[]).find(id=>SKLS_BY_ID[id]?.kind==='framework')||'fw-consult',decisions:(r.C||[]).filter(id=>SKLS_BY_ID[id]?.kind==='decision'),skills:[]};SKLS_DRAFT=sklsCleanCustom(C);}
 const d=SKLS_DRAFT,choice=(c,on,attr)=>`<div class="skls-choice"><button class="skls-pick ${on?'on':''}" data-${attr}="${c.id}" aria-pressed="${on}"><span><b>${esc(c.t)}</b><small>${esc(c.s)}</small></span><i>${on?'✓':''}</i></button><button class="skls-more" data-sklsinfo="component:${c.id}" aria-label="Подробнее: ${esc(c.t)}">Подробнее</button></div>`;
 return `<div class="sklw skls-setup">${sklHead('мой маршрут','Настроить под себя','Сначала выберите готовый пресет. Кнопка «Подробнее» только открывает описание и ничего не меняет. Если пресет не подходит, соберите свой микс ниже.')}
 <div class="skls-presets">${SKLS_PRESETS.filter(r=>!r.custom&&!r.all).map(r=>`<div class="skls-presetwrap"><button class="skls-preset ${SKL.preset===r.id?'on':''}" data-sklspreset="${r.id}"><b>${esc(r.t)}</b><small>${esc(r.s)}</small><span>${sklsActiveIdsFor(r).size} уроков</span></button><button class="skls-more" data-sklsinfo="preset:${r.id}" aria-label="Подробнее: ${esc(r.t)}">Подробнее</button></div>`).join('')}</div>
 <div class="skl-g">Конструктор своего микса</div><p class="skl-hint">Один полный каркас обязателен. Модели решений и микро-навыки можно комбинировать; повторяющиеся уроки засчитываются один раз.</p>
 <details class="skls-build" open><summary><span>1. Полный каркас</span><small>один</small></summary>${SKLS_FRAMEWORKS.map(c=>choice(c,d.framework===c.id,'sklsfw')).join('')}</details>
 <details class="skls-build"><summary><span>2. Модели решений</span><small>${d.decisions.length} выбрано</small></summary>${SKLS_DECISIONS.map(c=>choice(c,d.decisions.includes(c.id),'sklsdm')).join('')}</details>
 <details class="skls-build"><summary><span>3. Отдельные микро-навыки</span><small>${d.skills.length} выбрано</small></summary>${SKL_M.map(m=>`<div class="skls-bmod">${esc(m.t)}</div>`+m.L.map(l=>{const c=SKLS_BY_ID['sk-'+l.id];return choice(c,d.skills.includes(c.id),'sklssk');}).join('')).join('')}</details>
 <div class="cbtns"><button class="btn skl-btn" data-sklsave>Сохранить свой микс</button><button class="btn ghost" data-sklsstd>Оставить стандартный</button></div></div>`;};
function sklsActiveIdsFor(r){if(r.all)return new Set(sklAll().map(l=>l.id));return new Set((r.C||[]).flatMap(id=>SKLS_BY_ID[id]?.L||[]));}
VIEWS.sklcomp=function(s){if(!sklOk())return '';sklsEnsure();const c=SKLS_BY_ID[s.id];if(!c)return '';setTop(c.t,true);
 return `<div class="sklw">${sklHead(SKLS_KIND[c.kind],c.t,c.s)}<div class="skls-comphead"><span>${c.L.filter(id=>SKL.done[id]).length}/${c.L.length} уроков</span><small>Все сценарии практики используют вымышленных людей.</small></div>
 ${c.L.map(id=>{const [m,l]=sklLes(id);return l?`<button class="skl-les ${SKL.done[id]?'ok':''}" data-skll="${id}"><span class="skl-n">${SKL.done[id]?'✓':'·'}</span><span class="skl-tx"><b>${esc(l.t)}</b><small>${esc(m.t)} · ${SKL.done[id]?'пройден':'3 минуты'}</small></span>${I.go}</button>`:'';}).join('')}</div>`;};
VIEWS.skllib=function(){if(!sklOk())return '';sklsEnsure();setTop('Вся библиотека',true);const ids=sklsActiveIds();
 return `<div class="sklw">${sklHead('библиотека','Все шесть модулей','Уроки вне активного маршрута остаются доступны. Пройденные уроки и опыт не исчезают.')}
 ${SKL_M.map(m=>`<details class="skls-build"><summary><span>${esc(m.t)}</span><small>${m.L.filter(l=>SKL.done[l.id]).length}/${m.L.length}</small></summary>${m.L.map(l=>`<button class="skl-les ${SKL.done[l.id]?'ok':''}" data-skll="${l.id}"><span class="skl-n">${ids.has(l.id)?'•':'○'}</span><span class="skl-tx"><b>${esc(l.t)}</b><small>${ids.has(l.id)?'в активном маршруте':'только в библиотеке'}${SKL.done[l.id]?' · пройден':''}</small></span>${I.go}</button>`).join('')}</details>`).join('')}</div>`;};

const SKLS_EXAM_BANK=[
 {q:'Алина впервые в кабинете и говорит: «Не знаю, с чего начать. Просто хочу, чтобы коже было комфортнее». Что вы сделаете первым?',o:['Покажу три новинки, чтобы ускорить выбор','Спрошу, что сейчас беспокоит и какой уход уже используется','Предложу универсальный крем, не уточняя задачу'],a:1,w:'Сначала выясняем запрос, текущий уход и ограничения. До этого рекомендация была бы предположением.'},
 {q:'После подбора Алина говорит: «Мне дорого». Какой ответ лучше продолжит разговор?',o:['«Понимаю, сумма имеет значение. Можно обсудить более простой план, отложить решение или пока ничего не менять»','«Тогда возьмите, пока действует скидка»','«Качественный уход не может стоить дешевле»'],a:0,w:'Признаём значимость бюджета и предлагаем варианты без давления. Скидка или спор не заменяют свободный выбор.'},
 {q:'Алина говорит: «У меня дома уже всё есть». Ваш следующий шаг?',o:['Объяснить, чем её средства хуже','Предложить заменить весь уход одновременно','Предложить вместе разобрать текущий уход и решить, что оставить без изменений'],a:2,w:'Разбор текущего ухода уважает выбор клиента. Иногда лучший итог — ничего не добавлять или убрать лишнее.'},
 {q:'Алина согласна попробовать одно средство. Как завершить назначение?',o:['Дать короткую схему применения и договориться, как оценить переносимость и когда пересмотреть план','Просто упаковать средство, чтобы не перегружать её словами','Добавить ещё два средства, пока она настроена на покупку'],a:0,w:'Понятный план помогает применять средство. Ожидаемый результат не гарантируем, а способ пересмотра обсуждаем заранее.'},
 {q:'Через неделю Алина пишет: «Пока не вижу результата, наверное, ничего не помогает». Как ответить?',o:['«Нужно просто ждать, всё обязательно получится»','«Понимаю разочарование. Расскажите, как применяете средство и что чувствуете. Вместе решим, нужно ли менять план»','«Тогда лучше сразу перейти на более сильное средство»'],a:1,w:'Не обещаем результат автоматически: уточняем применение и ощущения, затем решаем, нужен ли пересмотр плана.'}
];
function sklsExamIntro(){const e=SKL.exam;return `${sklsFiction()}<div class="skls-examintro"><span class="skl-k">5 ситуаций · 80% для успеха</span><h2>Аттестация отдельна от уроков</h2><p>Выберите ответ, получите объяснение и переходите к следующей ситуации. Результат сохраняется только после завершения. Можно пересдать.</p>${e.attempts.length?`<p class="skls-best">Лучший результат: <b>${e.best}%</b> · попыток: ${e.attempts.length}</p>`:''}<button class="btn skl-btn" data-skls-exam-start>Начать аттестацию</button></div>`;}
function sklsExamFinish(){const d=SKLS_EXAM_DRAFT,score=Math.round(d.answers.filter((a,i)=>a===SKLS_EXAM_BANK[i].a).length/SKLS_EXAM_BANK.length*100),passed=score>=80;
 const at={d:new Date().toISOString(),score,passed,answers:d.answers.slice()};SKL.exam.attempts.push(at);SKL.exam.attempts=SKL.exam.attempts.slice(-5);SKL.exam.best=Math.max(SKL.exam.best,score);if(passed){SKL.exam.passed=true;if(!SKL.exam.passedAt)SKL.exam.passedAt=at.d;}sklSave();SKLS_EXAM_DRAFT={done:true,score,passed,answers:d.answers.slice()};render(false);}
VIEWS.sklsexam=function(){if(!sklOk())return '';sklsEnsure();setTop('Аттестация',true);const d=SKLS_EXAM_DRAFT;
 if(!d)return `<div class="sklw">${sklHead('практическая аттестация','Решения в ситуации','Не заучивание фраз, а выбор следующего шага без давления на клиента.')}${sklsExamIntro()}</div>`;
 if(d.done){const c=sklsCertState();return `<div class="sklw">${sklHead('итог аттестации',d.passed?'Аттестация пройдена':'Нужна ещё одна попытка')}${sklsFiction()}<div class="skls-score ${d.passed?'ok':'no'}"><b>${d.score}%</b><span>${d.answers.filter((a,i)=>a===SKLS_EXAM_BANK[i].a).length} из ${SKLS_EXAM_BANK.length} верных · порог 80%</span></div><p class="skl-hint">${d.passed?(c.ok?'Оба результата подтверждены. Сертификат уже доступен.':'Результат сохранён. Сертификат станет доступен после завершения всех уроков активного маршрута.'):'Лучший результат и пройденные уроки сохранены. Повторите сценарии и используйте объяснения после каждого ответа.'}</p><div class="cbtns"><button class="btn skl-btn" data-skls-exam-start>Пройти ещё раз</button>${c.ok?'<button class="btn ghost" data-sklscert>Открыть сертификат</button>':'<button class="btn ghost" data-skls-home>Вернуться к маршруту</button>'}</div></div>`;}
 const i=d.i,q=SKLS_EXAM_BANK[i],picked=d.pick!=null;
 return `<div class="sklw">${sklHead('аттестация · '+(i+1)+'/'+SKLS_EXAM_BANK.length,'Ситуация с Алиной')}${sklsFiction()}<div class="skls-q"><p>${esc(q.q)}</p>${q.o.map((o,j)=>`<button class="${picked?(j===q.a?'ok':j===d.pick?'no':''):''}" data-sklsanswer="${j}" ${picked?'disabled':''}>${esc(o)}</button>`).join('')}${picked?`<div class="skls-why"><b>${d.pick===q.a?'Верно':'Разберём ответ'}</b><p>${esc(q.w)}</p></div><button class="btn skl-btn" data-sklsnext>${i===SKLS_EXAM_BANK.length-1?'Завершить аттестацию':'Следующая ситуация'}</button>`:''}</div></div>`;};

function sklsCertStatus(){const c=sklsCertState();return `<div class="skls-certstatus"><div class="${c.p.ok?'ok':''}"><b>${c.p.ok?'✓':'1'}</b><span><strong>Обучение</strong><small>${c.p.done}/${c.p.total} уроков · маршрут «${esc(sklsRoute().t)}»</small></span></div><div class="${c.e.passed?'ok':''}"><b>${c.e.passed?'✓':'2'}</b><span><strong>Аттестация</strong><small>${c.e.passed?'пройдена · лучший результат '+c.e.best+'%':'ещё не пройдена · порог 80%'}</small></span></div></div>`;}
VIEWS.sklcert=function(){if(!sklOk())return '';sklsEnsure();setTop('Сертификат',true);const c=sklsCertState();
 return `<div class="sklw">${sklHead('два подтверждённых результата','Сертификат «Код доверия»','Сертификат подтверждает и завершение обучения по выбранному маршруту, и отдельную практическую аттестацию.')}${sklsCertStatus()}${c.ok?`<div class="skls-ready"><b>Оба результата подтверждены</b><p>В сертификате будут указаны маршрут, число уроков, результат аттестации и дата.</p></div><div class="cbtns"><button class="btn skl-btn" data-sklcert>Поделиться сертификатом</button></div>`:`<div class="cbtns">${!c.p.ok?'<button class="btn skl-btn" data-skls-home>Продолжить обучение</button>':''}${!c.e.passed?'<button class="btn skl-btn" data-skls-exam>Перейти к аттестации</button>':''}</div>`}</div>`;};
sklCertCanvas=function(){const c=document.createElement('canvas');c.width=1600;c.height=1130;const x=c.getContext('2d'),G='#cfae6b',st=sklsCertState(),r=sklsRoute(),last=SKL.exam.passedAt||todayS();
 x.fillStyle='#0e0d0c';x.fillRect(0,0,1600,1130);const g=x.createRadialGradient(1300,160,0,1300,160,900);g.addColorStop(0,'rgba(207,174,107,.22)');g.addColorStop(1,'rgba(207,174,107,0)');x.fillStyle=g;x.fillRect(0,0,1600,1130);x.strokeStyle='rgba(207,174,107,.55)';x.lineWidth=2;x.strokeRect(48,48,1504,1034);x.strokeStyle='rgba(207,174,107,.25)';x.strokeRect(62,62,1476,1006);
 x.fillStyle='#ff4438';x.beginPath();x.arc(132,150,9,0,7);x.fill();x.fillStyle=G;x.font='400 24px "Roboto Mono"';x.fillText('KLAPP · SKIN CARE SCIENCE',156,158);x.fillStyle='#fff';x.font='300 104px Jost';x.fillText('Сертификат',120,330);x.fillStyle=G;x.font='500 62px Jost';x.fillText('«Код доверия»',124,420);x.fillStyle='#bdb5a8';x.font='300 32px Jost';x.fillText('обучение и практическая аттестация',124,486);
 const nm=(typeof QZS!=='undefined'&&QZS.name)||(typeof ACC!=='undefined'&&ACC&&ACC.n)||'';x.fillStyle='#fff';x.font='400 56px Jost';x.fillText(nm||' ',124,620);x.fillStyle='rgba(207,174,107,.5)';x.fillRect(124,640,900,2);x.fillStyle='#9c9286';x.font='300 25px Jost';x.fillText('имя участника',124,682);
 const lines=['Маршрут: '+r.t,'Обучение: '+st.p.total+' уроков завершено','Аттестация: пройдена · '+st.e.best+'%'];x.fillStyle='#efe8dc';x.font='300 31px Jost';lines.forEach((t,i)=>x.fillText('— '+t,124,790+i*50));x.fillStyle='#9c9286';x.font='300 25px Jost';x.fillText('Дата аттестации: '+new Date(last).toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}),124,1000);
 x.save();x.translate(1300,820);x.strokeStyle=G;x.lineWidth=3;x.beginPath();x.arc(0,0,130,0,7);x.stroke();x.lineWidth=1.5;x.beginPath();x.arc(0,0,112,0,7);x.stroke();x.fillStyle=G;x.textAlign='center';x.font='600 46px Jost';x.fillText('KLAPP',0,-8);x.font='400 18px "Roboto Mono"';x.fillText('КОД ДОВЕРИЯ',0,30);x.fillText(String(new Date(last).getFullYear()),0,58);x.restore();return c;};
sklCertShare=async function(){sklsEnsure();if(!sklsCertState().ok){toast('Завершите обучение и аттестацию');return;}try{const c=sklCertCanvas();await shareFile('KLAPP-kod-doveriya.png','image/png',c.toDataURL('image/png').split(',')[1],'Сертификат об обучении и аттестации «Код доверия»');}catch(e){toast('Не получилось сохранить');}};

/* Классический экран остаётся целиком и доступен для мгновенного отката. */
const sklsLegacyMain=VIEWS.skl,sklsLegacyModule=VIEWS.sklm,sklsLegacyDialog=VIEWS.skld;
VIEWS.skl=function(s){if(!sklOk())return '';sklsEnsure();
 if(SKL.studio===false)return `<div class="skls-rollback"><b>Классическая версия</b><span>Маршрут, аттестация и весь прогресс сохранены.</span><button class="btn ghost sm" data-sklsmodern>Вернуть новую версию</button></div>`+sklsLegacyMain(s);
 return `<div class="sklw skls-main">${sklsMain()}<div class="skl-foot">KLAPP · ${esc(SKL_NAME)}</div></div>`;};
VIEWS.sklm=function(s){if(!sklOk())return '';sklsEnsure();if(SKL.studio===false||SKL.preset==='standard')return sklsLegacyModule(s);
 const m=SKL_M.find(x=>x.id===s.id);if(!m)return sklsLegacyModule(s);const ids=sklsActiveIds(),L=m.L.filter(l=>ids.has(l.id));if(!L.length)return sklsLegacyModule(s);setTop(m.t,true);
 return `<div class="sklw">${sklHead('модуль · активный маршрут',m.t,m.s)}<p class="skl-hint">Показаны только уроки маршрута «${esc(sklsRoute().t)}». Остальные сохранены в общей библиотеке.</p>${L.map((l,i)=>`<button class="skl-les ${SKL.done[l.id]?'ok':''}" data-skll="${l.id}"><span class="skl-n">${i+1}</span><span class="skl-tx"><b>${esc(l.t)}</b><small>${SKL.done[l.id]?'пройден':'3 минуты'}${sklActDone(l)?' · задание ✓':''}</small></span>${I.go}</button>`).join('')}<button class="skls-lib" data-sklslib>Открыть всю библиотеку ${I.go}</button></div>`;};
VIEWS.skld=function(s){if(!sklOk())return '';const h=sklsLegacyDialog(s);return h.replace('<div class="sklw">','<div class="sklw">'+sklsFiction());};
['skll','sklc','sklv','sklt'].forEach(k=>{const base=VIEWS[k];VIEWS[k]=function(s){return sklOk()?base(s):'';};});

const sklsLegacyClick=sklClick;
function sklsPickSync(b,single){const root=b.closest('.skls-build');if(!root)return;const attr=b.hasAttribute('data-sklsfw')?'sklsfw':b.hasAttribute('data-sklsdm')?'sklsdm':'sklssk';
 if(single)root.querySelectorAll(`[data-${attr}]`).forEach(x=>{const on=x===b;x.setAttribute('aria-pressed',on);x.classList.toggle('on',on);const i=x.querySelector('i');if(i)i.textContent=on?'✓':'';});
 else{const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);b.classList.toggle('on',on);const i=b.querySelector('i');if(i)i.textContent=on?'✓':'';}
 const sm=root.querySelector('summary small');if(sm&&!single){const n=root.querySelectorAll(`[data-${attr}][aria-pressed="true"]`).length;sm.textContent=n+' выбрано';}}
sklClick=function(d,b){
 if('sklsstd' in d){if(!sklOk())return true;sklsEnsure();SKL.preset='standard';SKLS_DRAFT=null;sklSave();toast('Стандартный маршрут сохранён');go({tab:'academy',view:'academy',am:'school'});return true;}
 if('sklsedit' in d){if(!sklOk())return true;SKLS_DRAFT=null;go({tab:'academy',view:'sklsedit'});return true;}
 if(d.sklsinfo){if(!sklOk())return true;const i=d.sklsinfo.indexOf(':');if(i>0)sklsInfoSheet(d.sklsinfo.slice(0,i),d.sklsinfo.slice(i+1));return true;}
 if(d.sklspreset){if(!sklOk())return true;sklsEnsure();if(SKLS_PRESET[d.sklspreset]&&!SKLS_PRESET[d.sklspreset].custom){SKL.preset=d.sklspreset;SKLS_DRAFT=null;sklSave();toast('Маршрут применён');go({tab:'academy',view:'academy',am:'school'});}return true;}
 if(d.sklscomp){if(!sklOk())return true;go({tab:'academy',view:'sklcomp',id:d.sklscomp});return true;}
 if('sklslib' in d){if(!sklOk())return true;go({tab:'academy',view:'skllib'});return true;}
 if(d.sklsfw){if(!sklOk())return true;SKLS_DRAFT.framework=d.sklsfw;sklsPickSync(b,true);return true;}
 if(d.sklsdm){if(!sklOk())return true;const a=SKLS_DRAFT.decisions,i=a.indexOf(d.sklsdm);i<0?a.push(d.sklsdm):a.splice(i,1);sklsPickSync(b,false);return true;}
 if(d.sklssk){if(!sklOk())return true;const a=SKLS_DRAFT.skills,i=a.indexOf(d.sklssk);i<0?a.push(d.sklssk):a.splice(i,1);sklsPickSync(b,false);return true;}
 if('sklsave' in d){if(!sklOk())return true;SKL.custom=sklsCleanCustom(SKLS_DRAFT);SKL.preset='custom';sklSave();toast('Свой микс сохранён');go({tab:'academy',view:'academy',am:'school'});return true;}
 if('sklsExam' in d){if(!sklOk())return true;sklsEnsure();SKLS_EXAM_DRAFT=null;go({tab:'academy',view:'sklsexam'});return true;}
 if('sklsExamStart' in d){if(!sklOk())return true;SKLS_EXAM_DRAFT={i:0,answers:[],pick:null};render(false);return true;}
 if(d.sklsanswer!=null){if(!sklOk()||!SKLS_EXAM_DRAFT||SKLS_EXAM_DRAFT.pick!=null)return true;SKLS_EXAM_DRAFT.pick=+d.sklsanswer;SKLS_EXAM_DRAFT.answers[SKLS_EXAM_DRAFT.i]=+d.sklsanswer;sklStay(()=>render(false),'[data-sklsnext]');return true;}
 if('sklsnext' in d){if(!sklOk()||!SKLS_EXAM_DRAFT)return true;if(SKLS_EXAM_DRAFT.i>=SKLS_EXAM_BANK.length-1)sklsExamFinish();else{SKLS_EXAM_DRAFT.i++;SKLS_EXAM_DRAFT.pick=null;sklStay(()=>render(false),'.skls-q');}return true;}
 if('sklsHome' in d){if(!sklOk())return true;SKLS_EXAM_DRAFT=null;go({tab:'academy',view:'academy',am:'school'});return true;}
 if('sklscert' in d){if(!sklOk())return true;go({tab:'academy',view:'sklcert'});return true;}
 if('sklslegacy' in d){if(!sklOk())return true;sklsEnsure();SKL.studio=false;sklSave();toast('Классическая версия включена. Данные сохранены.');render(false);return true;}
 if('sklsmodern' in d){if(!sklOk())return true;sklsEnsure();SKL.studio=true;sklSave();render(false);return true;}
 /* Из компонента или библиотеки после урока возвращаемся в исходный список. */
 if(d.skldone&&sklOk()&&(state.from==='sklcomp'||state.from==='skllib')){const was=SKL.done[d.skldone];SKL.done[d.skldone]=todayS();sklSave();if(!was){try{statEv('обучение','школа: '+d.skldone);}catch(e){}}toast('Урок пройден');if(history.length>1)history.back();else go({tab:'academy',view:state.from,id:state.id});return true;}
 return sklsLegacyClick(d,b);
};

/* Резервная копия: школа добавляется только новым полем, формат клиентов не меняется. */
function sklExport(){try{return sklsClone(SKL);}catch(e){return null;}}
function sklImport(o){
 if(!o||typeof o!=='object')return;sklsEnsure();const ids=new Set(sklAll().map(l=>l.id));
 const mergeDates=(dst,src)=>{if(src&&typeof src==='object')Object.keys(src).forEach(k=>{if(ids.has(k)&&typeof src[k]==='string'&&!dst[k])dst[k]=src[k].slice(0,20);});};
 mergeDates(SKL.done,o.done);mergeDates(SKL.open,o.open);
 if(o.ev&&typeof o.ev==='object')Object.keys(o.ev).forEach(k=>{if(!['rec','msg','visit','hc'].includes(k)||!Array.isArray(o.ev[k]))return;const a=SKL.ev[k]||(SKL.ev[k]=[]);o.ev[k].filter(x=>typeof x==='string').forEach(x=>{if(!a.includes(x))a.push(x.slice(0,20));});SKL.ev[k]=a.slice(-250);});
 if(o.dlg&&typeof o.dlg==='object')SKL_P.forEach(p=>{const v=o.dlg[p.id];if(!v||typeof v!=='object')return;const cur=SKL.dlg[p.id]||(SKL.dlg[p.id]={best:-99,first:0});cur.best=Math.max(cur.best,Math.max(-8,Math.min(8,+v.best||0)));if(!cur.first&&Number.isFinite(+v.first))cur.first=+v.first;});
 if(o.calc&&typeof o.calc==='object')SKL_CF.forEach(([k,,min,max])=>{if(Number.isFinite(+o.calc[k]))SKL.calc[k]=Math.max(min,Math.min(max,+o.calc[k]));});
 if(SKLS_PRESET[o.preset])SKL.preset=o.preset;if(o.custom)SKL.custom=sklsCleanCustom(o.custom);
 if(o.exam){const e=sklsCleanExam(o.exam),all=[...SKL.exam.attempts,...e.attempts];const seen=new Set();SKL.exam.attempts=all.filter(a=>{const k=a.d+'|'+a.score;if(seen.has(k))return false;seen.add(k);return true;}).slice(-5);SKL.exam.best=Math.max(SKL.exam.best,e.best);SKL.exam.passed=SKL.exam.passed||e.passed;if(!SKL.exam.passedAt&&e.passedAt)SKL.exam.passedAt=e.passedAt;}
 if(typeof o.studio==='boolean')SKL.studio=o.studio;sklSave();
}
const sklsApi=window.__klappSkl,sklsLegacyReset=sklsApi.reset;
sklsApi.reset=function(){sklsLegacyReset();SKLS_READY=false;SKLS_DRAFT=null;SKLS_EXAM_DRAFT=null;sklsEnsure();};
window.__klappSklStudio={
 ok:sklOk,state:()=>{sklsEnsure();return SKL;},components:()=>sklsComponents().map(c=>({id:c.id,kind:c.kind,lessons:c.L.slice()})),
 presets:()=>SKLS_PRESETS.map(x=>x.id),active:()=>Array.from(sklsActiveIds()),progress:()=>{const p=sklsProgress();return {done:p.done,total:p.total,ok:p.ok};},
 certificate:()=>{const c=sklsCertState();return {training:c.p.ok,exam:c.e.passed,ok:c.ok};},examBank:()=>SKLS_EXAM_BANK.map(q=>({answer:q.a})),
 backupKey:'klapp-skl-v1-backup',rollback:()=>{SKL.studio=false;sklSave();},activate:()=>{SKL.studio=true;sklSave();},
 save:sklSave,canvas:()=>sklCertCanvas().toDataURL('image/png'),exportBackup:()=>doExport(),importBackup:o=>doImport(new File([JSON.stringify(o)],'klapp-backup.json',{type:'application/json'}))
};
