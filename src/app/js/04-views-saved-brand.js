VIEWS.saved=function(){
  setTop('Избранное',true);
  const list=favs.map(id=>itemById[id]).filter(Boolean);
  return `<section class="intro"><h1>Избранное</h1><p>Отмечайте звёздочкой препараты и наборы, к которым возвращаетесь чаще всего. Список хранится на этом устройстве.</p></section>`+
   (list.length?list.map(i=>`<button class="prow" data-item="${esc(i._id)}">${thumb(i._id)}<span class="art">${esc(i.art)}</span><span class="tx"><span class="nm">${i._f==='kit'?'Набор «'+esc(i.sub)+'»':nice(i.name)}</span><span class="sb">${esc(i._l.name)} · ${i._f==='pro'?'кабинет':i._f==='kit'?'процедурный набор':'дом'}</span></span><span class="vol">${esc(i.vol||i.time||'')}</span></button>`).join('')
   :`<p class="empty">Здесь пока пусто. Откройте карточку препарата и нажмите на звёздочку вверху экрана.</p>`);
};

VIEWS.brand=function(s){
  setTop('',false);
  const mode=['brand','edu','team','author'].includes(s.mode)?s.mode:'brand';
  const lk=k=>s.embed?`data-am="${k}"`:`data-bmode="${k}"`;
  const E=D.edu||{dirs:[],sem:[],tr:[]};
  let body='';
  if(mode==='brand') body=`
  <section class="sec"><p class="big">У вашей кожи много талантов. Мы раскроем их.</p></section>
  <section class="sec"><h2>Основатель</h2><div class="founder"><img src="${D.img.founder}" alt="Доктор Герхард Клапп" loading="lazy" data-gmh draggable="false"><div><p>Доктор Герхард Клапп основал бренд в 1980 году. Всемирно признанный специалист в эстетической косметологии, натуропатии и создании косметических средств, он первым в мире получил высокоочищенный клеточный экстракт для применения в косметике — это стало прорывом для отрасли.</p><small>Доктор Клапп остаётся главным вдохновителем бренда и привносит свой опыт во все рецептуры</small></div></div></section>
  <section class="sec"><h2>Вехи бренда</h2><div class="miles">${[['1980','Доктор Герхард Клапп основывает бренд в Германии'],['1984','Выходит крем Vitamine A — начало линии A Classic'],['1990','Появляется линия ASA Peel'],['1996','Выходит линия C Pure'],['2002','Запуск линии Caviar Power'],['2014','Выходит премиальная линия Repagen Exclusive'],['2022','Все формулы KLAPP — 100% vegan'],['2023','KAP Complex — Keep · Activate · Prevent: новое понимание того, что должен уметь косметический продукт'],['2026','Exo|Gen Triple Action Restore — растительные экзосомы в портфеле'],['сегодня','Более 35 000 салонов и клиник в 60+ странах']].map(([y,t])=>`<div><b>${y}</b><span>${t}</span></div>`).join('')}</div></section>
  <figure class="photo"><img src="${D.img.hq}" alt="Здание KLAPP в Хессиш-Лихтенау" loading="lazy"><figcaption>Головной офис, лаборатории и производство — Хессиш-Лихтенау, Германия: 17 500 м², стандарт GMP, сертификация ISO 9001.</figcaption></figure>
  <section class="sec"><div class="stats">
   <div><b>45+</b><span>лет разработки профессиональной косметики</span></div>
   <div><b>35 000</b><span>салонов и клиник работают с KLAPP</span></div>
   <div><b>60+</b><span>стран присутствия бренда</span></div>
   <div><b>40+</b><span>препаратов в профессиональном объёме</span></div></div></section>
  <section class="sec"><h2>Миссия</h2><p class="lead" style="font-size:16px">Создавать уникальные продукты на основе научного опыта для здоровья и красоты кожи — и применять их как в практике косметолога, так и в домашнем уходе.</p>
   <div class="pill3">${[['Наука','в основе каждой формулы'],['Кабинет + дом','одна система ухода, без разрывов'],['Здоровье кожи','как условие её красоты']].map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}</div></section>
  <section class="sec"><h2>Философия</h2><p style="font-weight:500;margin-bottom:6px">Важно не только то, что мы добавляем, но и то, что исключаем.</p><p>В формулах — только те ингредиенты, которые либо непосредственно полезны для здоровья кожи, либо поддерживают целостность рецептур: составы, которые кожа распознаёт, оптимальные молекулярные структуры и эффективные активы.</p>
   <div class="pill3">${[['Индивидуальность','Признаём индивидуальность кожи и помогаем ей оптимально заботиться о себе'],['Самооценка','Красивая, ухоженная кожа — формула положительной самооценки'],['Качество','Высочайшие стандарты, которые постоянно развиваются']].map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}</div></section>
  <section class="sec"><h2>Принцип Triple Action</h2><p style="margin-bottom:10px">Multi Level Performance — каждая формула работает сразу по трём направлениям.</p><div class="kap">
   <div><b>Keep<small>сохраняем</small></b><span>Снабжаем кожу ингредиентами для нормального функционирования и сохраняем её собственные ценные вещества.</span></div>
   <div><b>Activate<small>активируем</small></b><span>Запускаем синтез нужных коже компонентов — так реализуется основной эффект препарата.</span></div>
   <div><b>Prevent<small>предотвращаем</small></b><span>Превентивно защищаем от оксидативного стресса и ранних возрастных изменений, «запирая» активы в коже.</span></div></div></section>
  <section class="sec"><h2>Clean Beauty · 100% vegan с 2022 года</h2></section>
  <section class="sec"><h2>Кластеры и паттерны на упаковке</h2><div class="clusters">${[['purify','PURIFY','Очищают, улучшают барьер, регулируют кератогенез'],['balance','BALANCE','Закрывают базовые потребности кожи'],['resist','RESIST AGING','Уменьшают выраженность возрастных изменений'],['calm','CALM','Специализированный уход для гиперчувствительной кожи'],['recharge','RECHARGE','Улучшают энергетику и метаболизм, устраняют серость'],['protect','PROTECT','Защищают от неблагоприятных факторов среды'],['skinboost','SKIN BOOST','Решают разноплановые косметологические состояния']].map(([k,n,t])=>`<div class="cl"><img src="${D.img.pat[k]}" alt="" aria-hidden="true"><div><b>${n}</b><span>${t}</span></div></div>`).join('')}</div></section>
  <section class="sec"><h2>Три категории — одна система ухода</h2><div class="acts">
   <div><b>Профессиональные препараты</b><span>40+ препаратов в профессиональном объёме для составных процедур, готовые протоколы и авторские уходы.</span></div>
   <div><b>Процедурные наборы</b><span>Всё для одной процедуры в индивидуальной подаче. Часто — эксклюзивные препараты, которых нет в больших объёмах.</span></div>
   <div><b>Домашний уход</b><span>27 линий для ежедневного ухода: продлевают и усиливают результат процедур.</span></div></div>
   <p style="margin-top:10px">Одна линия может сопровождать клиента весь путь: процедура в кабинете → процедурный набор → домашний уход.</p></section>
  <section class="sec"><h2>Назначение домашнего ухода за 4 шага</h2>${[['Диагностика','Тип кожи и одна главная задача → задача и линия'],['Рутина','4 шага утром и вечером: очищение, тонизация, актив, крем; днём — SPF'],['Расширение','1–2 средства: пилинг, маска или курс концентратов'],['Контроль','Через 2–4 недели оцените результат и скорректируйте уход']].map((x,i)=>`<div class="step"><div class="n">${i+1}</div><div><h3>${x[0]}</h3><p>${x[1]}</p></div></div>`).join('')}</section>
  <section class="sec"><h2>Три правила безопасности</h2><div class="acts">
   <div><b>Постепенно</b><span>Ретиноиды, кислоты и витамин C вводите в вечерний уход постепенно.</span></div>
   <div><b>SPF обязательно</b><span>С ASA Peel, Retinol MLP, A Classic и Vitamin C — дневная защита SPF 50.</span></div>
   <div><b>Одна линия</b><span>Домашний уход — из той же линии, что и процедура: активы продолжают работать, а результат держится дольше.</span></div></div></section>
  <section class="sec"><h2>Для нового клиента</h2><p style="margin-bottom:10px">Пять страниц о бренде: история, способы работы, система ухода, миссия и контакты. Удобно отправить салону или косметологу, который только знакомится с KLAPP.</p><button class="btn red" data-bpdf>${I.share||''}Отправить PDF о бренде</button></section>
  <section class="sec"><h2>Контакты</h2><div class="contact"><b>Beauty Alliance · ООО «Бьюти Альянс»</b><span>Эксклюзивный представитель KLAPP в России и Республике Беларусь — головной офис в Москве</span>
   <p>127254, Москва, Огородный проезд, 16/1, стр. 4, офис 1201</p><div class="cbtns" style="padding:8px 0 0"><a class="btn sm" href="tel:+74959601436">+7 (495) 960-14-36</a><a class="btn ghost sm" href="https://klapprussia.ru" target="_blank" rel="noopener">klapprussia.ru</a></div></div>
   <p class="snote" style="margin-top:12px;color:var(--ink)">Партнёра KLAPP в вашем городе вы найдёте в папке «Контакты представителей» в нашем сообществе в Telegram.</p></section>
  <a class="tgc" href="${TG}" target="_blank" rel="noopener">${I.tgm}<span><b>Сообщество специалистов KLAPP</b><span>Telegram: новости, протоколы, вопросы коллегам</span></span><i>→</i></a>`;
  else if(mode==='edu'||mode==='team'){   /* 4.51: «Обучение» = семинары + тренеры: сначала инструкция, темы и тренеры — раскрывающиеся плашки */
   const semList=E.dirs.map((dd,i)=>`<div class="grp">0${i+1} · ${esc(dd.n)}</div><p class="snote" style="padding:0 4px 6px">${esc(dd.d)}. Для кого: ${esc(dd.who.toLowerCase())}.</p>`+E.sem.filter(x=>x.d===i+1).map(x=>`<details class="semc"><summary><div><b>${esc(x.t)}${x.b?` <em class="${x.b==='NEW'?'nw':'up'}">${x.b}</em>`:''}</b><span>${esc(x.s)}</span></div>${I.plus}</summary>
     <div class="semb"><p class="sublbl">Для кого</p><ul class="bul">${x.who.map(w=>`<li>${esc(w)}</li>`).join('')}</ul>
     <p class="sublbl">Программа</p>${x.prog.map((p,j)=>`<div class="semp"><span>${String(j+1).padStart(2,'0')}</span><div><b>${esc(p[0])}</b><small>${esc(p[1])}</small></div></div>`).join('')}
     ${x.prac.length?`<p class="sublbl">Практика</p><ul class="bul">${x.prac.map(w=>`<li>${esc(w)}</li>`).join('')}</ul>`:''}
     <p class="semf">${esc(x.fmt)}</p></div></details>`).join('')).join('');
   const trList=E.tr.map(t=>`<div class="trainer"><img src="${D.img.trainers[t.id]}" alt="${esc(t.n)}" loading="lazy"><div class="tb"><h3>${esc(t.n)}</h3><p class="tr-k">${/главный тренер/i.test(t.r)?'Главный тренер KLAPP':'Тренер-эксперт KLAPP'}</p><p class="tr-r">${esc(t.r)}</p>
    <div class="tcard"><div><small>Стаж с KLAPP</small><b>${esc(t.y)}</b></div><div><small>Любимый препарат</small><b>${esc(t.fav)}</b></div><div><small>Девиз</small><b>«${esc(t.m)}»</b></div></div>
    <p>${esc(t.d)}</p><p class="tr-t"><span>Любимый семинар</span>${esc(t.topics)}</p></div></div>`).join('');
   const steps=[['Выберите тему','Начните со «Старта», дальше — темы под вашу практику'],['Узнайте даты','Актуальное расписание — в официальных каналах и у менеджера KLAPP'],['Запишитесь','На сайте KLAPP или у вашего менеджера'],['Приходите','Москва, Огородный проезд, 16/1, стр. 4, офис 1201']];
   body=`
  <section class="sec"><p class="big" style="font-size:20px">Студия KLAPP · Москва · 2026–2027</p><p>${E.sem.length} ${plural(E.sem.length,'семинар','семинара','семинаров')} в ${E.dirs.length} направлениях. Сквозной принцип: процедура в кабинете + домашний уход из той же линии.</p></section>
  <div class="grp">Как попасть на семинар</div>
  ${steps.map((x,i)=>`<div class="step" style="padding:12px 20px"><div class="n">${i+1}</div><div><h3>${x[0]}</h3><p>${x[1]}</p></div></div>${i===0?`<details class="edudd edutop" id="edu-topics"${s.open==='topics'?' open':''}><summary><b>Выберите тему</b><span>${E.sem.length} ${plural(E.sem.length,'семинар','семинара','семинаров')} — описание и программа каждого</span>${I.plus}</summary><div class="edub">${semList}</div></details>`:''}`).join('')}
  <div class="cbtns" style="padding:8px 20px 4px"><a class="btn red" href="https://klapprussia.ru/studiya-klapp/calendar/" target="_blank" rel="noopener">Расписание и запись на сайте</a></div>
  <p class="snote" style="padding:6px 20px 0">В студии: демонстрации процедур, постановка руки в парах, дегустация препаратов и живое общение с тренером.</p>
  <details class="edudd edutr" id="edu-team"${mode==='team'?' open':''}><summary>${I.team}<b>Кто ведёт семинары</b><span>${E.tr.length} ${plural(E.tr.length,'тренер','тренера','тренеров')} студии KLAPP</span>${I.plus}</summary><div class="edub">${trList}</div></details>`;}
  else body=`<section class="author">
   <p class="kick">От автора</p>
   <p>Идея этого приложения появилась в 2018 году. Хотелось, чтобы у косметолога под рукой была не стопка каталогов и презентаций, а один понятный инструмент: открыл — и видишь линию, препарат, состав, протокол.</p>
   <p>Тогда для этого не хватало ни материала, ни возможностей. Годы работы с KLAPP — семинары, разборы составов, вопросы коллег, сотни собранных протоколов — постепенно сложились в то, что вы держите в руках. По сути, это квинтэссенция нашей работы с брендом: всё, что мы знаем о препаратах и о том, как с ними работать каждый день.</p>
   <p>Здесь нет ничего лишнего — ассортимент, активы и составы, схемы ухода, тесты и рабочий кабинет. Если чего-то не хватает или где-то закралась неточность, напишите. Приложение будет развиваться дальше.</p>
   <p>Спасибо, что работаете с KLAPP и делаете свою работу хорошо.</p>
   <img class="sign" src="${D.img.sign}" alt="Подпись автора"><p class="who">Сергей Грудняк<br><span>главный тренер KLAPP Skin Care Science Russia</span></p></section>`;
  if(s.embed) return body+(mode==='brand'?'<p class="foot">made in Germany</p>':'');
  return `<section class="intro"><h1>${mode==='brand'?'О бренде':mode==='edu'||mode==='team'?'Обучение':'&nbsp;'}</h1></section>
   <div class="seg stk" role="tablist">${[['brand','Бренд'],['edu','Обучение'],['author','✦']].map(([k,l])=>`<button role="tab" aria-selected="${mode===k||(k==='edu'&&mode==='team')}" data-bmode="${k}" ${k==='author'?'class="egg" aria-label="От автора"':''}>${l}</button>`).join('')}</div>${body}
   ${mode==='brand'?'<p class="foot">made in Germany</p>':''}`;
};

function schItem(it,n){
  const p=homeByArt[it.a];
  return p?`<button class="si" data-item="${esc(p._id)}"><span class="n">${n}</span><span class="t">${nice(p.name)}<small>${esc(p._l.name)}</small></span><span class="a">${esc(it.a)}</span></button>`
   :`<div class="si"><span class="n">${n}</span><span class="t">${nice(it.t)}</span><span class="a">${esc(it.a)}</span></div>`;
}


/* 4.72: PDF о бренде для новых клиентов (docs/klapp-o-brende.pdf — в APK и на сайте; если в старом APK файла нет — с сайта) */
async function brandPdf(){const nm='docs/klapp-o-brende.pdf';let buf=null;
  for(const u of [nm,(typeof otaRoot==='function'?otaRoot():'')+nm]){if(!u)continue;try{const r=await fetch(u,{cache:'no-cache'});if(r.ok){const b=await r.arrayBuffer();if(b.byteLength>10000){buf=new Uint8Array(b);break;}}}catch(e){}}
  if(!buf){toast('PDF не загрузился — нужен интернет');if(typeof statEv==='function')statEv('pdf бренда','не загрузился');return;}
  if(typeof statEv==='function')statEv('pdf бренда','отправка');
  await shareFile('KLAPP — о бренде.pdf','application/pdf',b64(buf),'KLAPP Skin Care Science — о бренде');}
document.addEventListener('click',e=>{if(e.target.closest('[data-bpdf]'))brandPdf();});
