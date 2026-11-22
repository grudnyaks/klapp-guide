window.__qaSgAll=1;   // автотесты: группы настроек раскрыты (4.53)
// демо-данные для скриншотов (сегодня 2026-10-28)
(()=>{
const d=(s)=>s;
const uid=()=>Math.random().toString(36).slice(2,10);
const P=(item,start,extra={})=>Object.assign({id:uid(),item,start,dose:item.includes('A9')?1:(item.includes('C6002')?1:0.5),fpd:/A90/.test(item)?1:(/C6002/.test(item)?1:2),area:'',packs:1,status:'active',rebuy:0},extra);
const stl1={fit:'II',type:'Чувствительная',hyd:'Снижена',seb:'Норма',tur:'Сохранены',por:'Не расширены',rel:'Ровный',col:'Эритема',ves:'Единичные телеангиэктазии',les:'Нет',wr:'Мимические',ed:'Нет',txt:'Эритема в области щёк и крыльев носа, усиливается после горячих напитков'};
const clients=[
 {id:'c1',name:'Анна Смирнова',phone:'+7 916 123-45-67',year:'1986',skin:'Чувствительная',note:'Реагирует на отдушки. Предпочитает утренние визиты.',consent:true,consentDate:'2026-09-02',
  plans:[P('home:1715','2026-09-26'),P('home:1705','2026-10-01'),P('home:C6002','2026-10-10',{fpd:1,dose:1}),P('home:A9007','2026-10-24',{fpd:1,dose:1})],
  visits:[{id:'v1',date:'2026-10-24',sym:['rosacea','sens','dehyd'],proc:[],note:'Хорошо перенесла процедуру, эритема уменьшилась к концу.',proto:'',kit:'kit:710',other:['Массаж лица'],otherNote:'',anam:{comp:'Покраснение щёк, жжение после умывания',allerg:'Отдушки',care:'Мицеллярная вода, крем масс-маркет',proc:'Нет',med:'Нет',life:'Сон 6–7 ч, кофе 3 раза в день'},stl:stl1,diag:{hydv:'38',sebv:'62',phv:'5,6',txt:'Визуальный осмотр, дерматоскопия: телеангиэктазии на крыльях носа'}},
          {id:'v0',date:'2026-09-26',sym:['rosacea','sens'],proc:[],note:'Первичная консультация',proto:'',kit:'',other:[],otherNote:'',anam:{},stl:{},diag:{}}]},
 {id:'c2',name:'Елена Кузнецова',phone:'+7 903 555-12-08',year:'1979',skin:'Сухая',note:'Курс Cell Pro Firming, 6 процедур.',consent:true,consentDate:'2026-08-15',
  plans:[P('home:C9004','2026-09-30'),P('home:C9003','2026-09-30'),P('home:C9007','2026-10-12',{dose:0.2})],
  visits:[{id:'v2',date:'2026-10-21',sym:['firm','mimic','dry'],proc:[],note:'',proto:'',kit:'kit:C9017P',other:[],otherNote:'',anam:{},stl:{},diag:{}}]},
 {id:'c3',name:'Мария Волкова',phone:'+7 926 700-33-91',year:'1996',skin:'Комбинированная',note:'',consent:true,consentDate:'2026-10-03',
  plans:[P('home:1113','2026-09-20',{dose:1}),P('home:176','2026-09-25'),P('home:1115','2026-10-03')],
  visits:[{id:'v3',date:'2026-10-03',sym:['acne','comed','oily'],proc:[],note:'',proto:'',kit:'kit:811',other:[],otherNote:'',anam:{},stl:{},diag:{}}]},
 {id:'c4',name:'Ольга Романова',phone:'+7 915 210-44-17',year:'1968',skin:'Нормальная',note:'Любит насыщенные текстуры.',consent:true,consentDate:'2026-07-11',
  plans:[P('home:4308','2026-10-05'),P('home:4306','2026-10-05')],
  visits:[{id:'v4',date:'2026-10-05',sym:['deep','ptosis','photo'],proc:[],note:'',proto:'',kit:'kit:307',other:['Биоревитализация'],otherNote:'',anam:{},stl:{},diag:{}}]},
 {id:'c5',name:'Дарья Белова',phone:'+7 985 431-20-55',year:'1999',skin:'Жирная',note:'',consent:true,consentDate:'2026-10-14',
  plans:[P('home:Y1001','2026-10-14',{dose:1}),P('home:C3102','2026-10-14')],visits:[{id:'v5',date:'2026-10-14',sym:['oily','dull'],proc:[],note:'',proto:'',kit:'kit:516',other:[],otherNote:'',anam:{},stl:{},diag:{}}]},
 {id:'c6',name:'Ирина Соколова',phone:'+7 917 088-61-40',year:'1984',skin:'Комбинированная',note:'',consent:false,
  plans:[P('home:C2002','2026-10-20'),P('home:C6002','2026-10-20',{fpd:1,dose:1})],visits:[{id:'v6',date:'2026-10-20',sym:['photo','pigm','flaky'],proc:[],note:'',proto:'',kit:'kit:C2016',other:[],otherNote:'',anam:{},stl:{},diag:{}}]}
];
localStorage.setItem('klapp-cab-v1',JSON.stringify({clients,nids:[]}));
localStorage.setItem('klapp-proto-v1',JSON.stringify([{id:'pr1',name:'Антикуперозный уход с массажем',steps:[{type:'item',step:1,id:'pro:C1002P',min:'',note:''},{type:'item',step:2,id:'pro:204',min:'',note:''},{type:'item',step:4,id:'pro:718',min:'15',note:'Тонким слоем, без массажа'},{type:'item',step:7,id:'pro:706',min:'',note:''}]}]));
localStorage.setItem('klapp-order-v1',JSON.stringify({items:[{id:'pro:C1002P',art:'C1002P',qty:2},{id:'kit:710',art:'710',qty:5},{id:'home:1715',art:'1715',qty:3},{id:'home:C6002',art:'C6002',qty:4},{id:'home:A9007',art:'A9007',qty:6},{id:'kit:C9017P',art:'C9017P',qty:6}],comment:'Доставка до пятницы, пожалуйста'}));
const att=(scope,title,pct,total,date)=>({id:uid(),scope,title,date,total,correct:Math.round(pct*total/100),pct,sec:400,wrong:[],qs:[],disp:{}});
localStorage.setItem('klapp-quiz-v1',JSON.stringify({name:'Мария Петрова',att:[
 att('line:immun','Линия Immun',100,10,'2026-10-02T10:00:00Z'),att('line:aclassic','Линия A Classic',90,10,'2026-10-05T10:00:00Z'),att('line:cellpro','Линия Cell Pro',80,10,'2026-10-08T10:00:00Z'),
 att('line:cpure','Линия C Pure',100,10,'2026-10-09T10:00:00Z'),att('line:retinolmlp','Линия Retinol MLP',90,10,'2026-10-11T10:00:00Z'),att('line:hyaluronic','Линия Hyaluronic',80,10,'2026-10-12T10:00:00Z'),
 att('cat:home','Домашний уход',87,30,'2026-10-15T10:00:00Z'),att('cat:kit','Процедурные наборы',97,30,'2026-10-18T10:00:00Z'),att('cat:pro','Профессиональные препараты',77,30,'2026-10-20T10:00:00Z'),
 att('global','Глобальный тест по ассортименту',96,50,'2026-10-26T10:00:00Z')],secret:{},seen:{}}));
const days={};for(let i=1;i<=23;i++){const t=new Date(Date.UTC(2026,9,28-i));days[t.toISOString().slice(0,10)]={a:0,ok:i%5!==0};}
localStorage.setItem('klapp-daily',JSON.stringify({days}));
localStorage.setItem('klapp-intro-day',JSON.stringify('2026-10-28').replace(/"/g,''));
localStorage.setItem('klapp-recent',JSON.stringify(['home:1715','kit:710','home:C9004','pro:830','home:A9100']));
localStorage.setItem('klapp-favs',JSON.stringify(['home:1715','kit:710','home:C6002']));
localStorage.setItem('klapp-terms','1');localStorage.setItem('klapp-grace','2099-12-31');localStorage.setItem('klapp-onb','"3.9"');localStorage.setItem('klapp-seen-ver','"3.9"');
localStorage.setItem('klapp-backup',JSON.stringify({last:Date.now()-2*864e5,snooze:0}));
localStorage.setItem('klapp-hints',JSON.stringify({catalog:1,pick:1,order:1,client:1,cab:1,visit:1}));
localStorage.setItem('klapp-mgr',JSON.stringify({n:'Анна',ch:'wa',c:'+7 916 555-12-34'}));
localStorage.setItem('klapp-pro',JSON.stringify({salon:'Студия «Лаванда»',phone:'+7 916 123-00-11',link:'@lavanda.studio'}));
})();

// 4.76: автотесты видят все функции косметолога (их открытие «обновлениями» проверяет qa_feat.py)
try{localStorage.setItem('klapp-featqa','10');}catch(e){}
