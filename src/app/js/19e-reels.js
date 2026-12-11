/* 4.60: генератор рилс — видео 15 с, 1080×1920, из карточки препарата (концепция v2, одобрена 21.11):
   хук → пакшот → 3 актива → как применять → подпись «Ваш косметолог / менеджер KLAPP».
   4.89: типографика по брендбуку (стр. 8–10): заголовки Roboto Mono Regular, подзаголовки и активы
   Roboto Mono Light, текст Jost Light; без курсива и искусственных капитальных строк, трекинг Mono −0,05 em.
   Препарат на экране всё время и плавно переезжает между сценами. 4 стиля: Чистый, Стекло, Вишня, Редакция.
   Музыка — лаунж, синтезируется прямо в телефоне (3 варианта, без чужих прав и без загрузки).
   Видео: WebCodecs H.264 + свой упаковщик MP4 (AAC, если умеет телефон, иначе Opus); где WebCodecs нет — запись экрана (MediaRecorder).
   Правило текста: короткие слова и числа не висят на конце строки (glueShort + typoGlue). */
const REEL_ST=[['clean','Чистый'],['glass','Стекло'],['cherry','Вишня'],['edit','Редакция']];
const REEL_MU=[['m3','Лаунж'],['off','Без музыки']];   /* 4.66: Сергей оставил только третью мелодию */
const REEL_T=15,REEL_FPS=30,RLW=1080,RLH=1920;
const REEL=()=>{const o=LS('klapp-reel',null)||{};return {st:REEL_ST.some(s=>s[0]===o.st)?o.st:'clean',mu:REEL_MU.some(s=>s[0]===o.mu)?o.mu:'m3'};};
const REEL_PAL={
  clean:{ink:'#141414',sub:'#5f5e59',acc:'#ff4438',mono:'#8d8c86',card:'rgba(20,20,20,.045)',line:'rgba(20,20,20,.14)',sh:'rgba(0,0,0,.18)',logo:'#141414'},
  glass:{ink:'#1f1a1c',sub:'#5a5154',acc:'#e5372d',mono:'#8a7c80',card:'rgba(255,255,255,.58)',line:'rgba(255,255,255,.95)',sh:'rgba(120,60,70,.24)',logo:'#1f1a1c'},
  cherry:{ink:'#fff4f0',sub:'rgba(255,232,226,.78)',acc:'#ff8577',mono:'rgba(255,214,206,.62)',card:'rgba(255,255,255,.07)',line:'rgba(255,255,255,.18)',sh:'rgba(0,0,0,.5)',logo:'#fff4f0'},
  edit:{ink:'#111111',sub:'#4f4c46',acc:'#ff4438',mono:'#77726a',card:'rgba(17,17,17,.035)',line:'#111111',sh:'rgba(60,40,20,.2)',logo:'#111111'}};
/* --- текст --- */
const rlPrep=t=>{let s=String(t||'').replace(/\s+/g,' ').trim();s=s.replace(/(\d) (?=[^\s\d])/g,'$1\u00a0');try{s=typoGlue(s.replace(NBSP_RE,'$1$2 ').replace(NBSP_RE,'$1$2 '));}catch(e){}return s;};
function rlWrap(x,t,w){const ws=glueShort(rlPrep(t).split(' ').filter(Boolean)),out=[];let cur='';
  for(const wd of ws){const tr=cur?cur+' '+wd:wd;if(!cur||x.measureText(tr).width<=w)cur=tr;else{out.push(cur);cur=wd;}}if(cur)out.push(cur);return out;}
function rlFit(x,t,fam,sizes,w,maxL){for(const z of sizes){rlSetFont(x,fam(z));const ls=rlWrap(x,t,w);if(ls.length<=maxL&&ls.every(l=>x.measureText(l).width<=w+1))return {ls,z,f:fam(z)};}
  /* 4.66: слово длиннее колонки («Супероксиддисмутаза») — уменьшаем кегль, пока самая длинная строка не войдёт: текст не заходит на банку */
  let z=sizes[sizes.length-1];rlSetFont(x,fam(z));let ls=rlWrap(x,t,w).slice(0,maxL);
  for(let i=0;i<12;i++){const mw=Math.max(...ls.map(l=>x.measureText(l).width));if(mw<=w+1||z<=24)break;z=Math.max(24,Math.floor(z*w/mw));rlSetFont(x,fam(z));ls=rlWrap(x,t,w).slice(0,maxL);}
  return {ls,z,f:fam(z)};}
/* фраза целиком; длинная — до запятой или тире; strict — иначе пусто (не обрываем на полуслове: «…для интенсивного») */
const rlShort=(t,max,strict)=>{t=String(t||'').replace(/\s+/g,' ').trim();if(!t)return '';const m=t.match(/^.+?[.!?](?=\s|$)/);let s=m?m[0]:t;
  if(s.length>max){const c=s.slice(0,max+1),k=Math.max(c.lastIndexOf(', '),c.lastIndexOf(' — '),c.lastIndexOf('; '),c.lastIndexOf(': '));
    if(k>=24)s=c.slice(0,k);else if(strict)return '';else{const ws=c.slice(0,c.lastIndexOf(' ')).split(' ');while(ws.length>2&&(SHORTW.test(ws[ws.length-1])||/(ого|его|ому|ему|ой|ей|ых|их|ый|ий|ая|яя|ое|ее|ые|ие|ым|им)$/i.test(ws[ws.length-1])))ws.pop();s=ws.join(' ');}}
  s=s.replace(/[\s,;:—–.-]+$/,'');return s.charAt(0).toUpperCase()+s.slice(1);};
const RMH=z=>`400 ${z}px "Roboto Mono"`,RML=z=>`300 ${z}px "Roboto Mono"`,JL=z=>`300 ${z}px Jost`,JM=z=>`500 ${z}px Jost`;
/* Брендбук: Roboto Mono — без верхнего регистра, трекинг −50/1000 em; Jost — без курсива. */
function rlSetFont(x,f){x.font=f;const m=f.match(/(\d+(?:\.\d+)?)px/);rlLS(x,/Roboto Mono/.test(f)&&m?(-.05*parseFloat(m[1]))+'px':'0px');}
/* --- модель ролика --- */
async function reelModel(id,o){o=o||{};await fontsReady();
  const R=recData(id);if(!R||(R.kind!=='home'&&R.kind!=='kit'&&R.kind!=='glow'))return null;const p=itemById[id];
  if(R.kind==='kit')return reelKitModel(id,o,R,p);
  if(R.kind==='glow'||R.limited)return reelGiftModel(id,o,R,p);
  let img=null;if(PH[id]){try{const im=new Image();im.src=PH[id];await im.decode();img=im;}catch(e){}}
  const sd=await sigData(),sg=sd.sign||{};
  let hook=rlShort(o.hook,90);if(!hook){const d=rlShort(R.desc,120,1);if(d&&d.length>=18)hook=d;}
  if(!hook&&(R.effects||[]).length)hook=rlShort(R.effects[0],90,1);if(!hook)hook=R.name;
  let acts=(R.actives||[]).filter(a=>a.n).slice(0,3).map(a=>({k:'Актив',n:a.n,t:rlShort(a.t,110)}));
  if(acts.length<3)(R.effects||[]).forEach(e=>{if(acts.length<3)acts.push({k:'Эффект',n:'',t:rlShort(e,100)});});
  let how='';try{how=p&&p._f==='home'?homeHow(p):'';}catch(e){}how=rlShort(how||R.how||'',170)||(p&&p._f==='pro'?'Процедура в кабинете косметолога':'');
  return {id,R,img,tint:storyTint(img),st:o.st||REEL().st,hook,acts,how,when:p&&p._f==='home'?rlShort(R.when,60):'',
    who:(sg.name||sg.salon||'').trim(),cont:storyAll(sg),photo:sd.photo||null,role:signRole(),L:{}};}
/* 4.60.1: набор — ролик-приглашение на процедуру: первая фраза → коробка → шаги → результат и курс → «Запишитесь на процедуру» */
async function reelKitModel(id,o,R,p){let img=null;if(PH[id]){try{const im=new Image();im.src=PH[id];await im.decode();img=im;}catch(e){}}
  const sd=await sigData(),sg=sd.sign||{},cap=t=>{t=String(t||'').toLowerCase().replace(/\s*·\s*/g,' · ').trim();return t.charAt(0).toUpperCase()+t.slice(1);};
  let hook=rlShort(o.hook,90);if(!hook){const d=rlShort(String(p.intro||'').replace(/[:\s]+$/,''),120,1);if(d&&d.length>=18)hook=d;}
  if(!hook)hook=rlShort(p.feature,110,1)||rlShort((p.bullets||[])[0],90,1)||kitLblT(p);
  const st=(p.steps||[]).filter(x=>x&&x.name).slice(0,5).map(x=>({k:'Шаг',n:x.name,t:cap(x.tags)||rlShort(x.desc||x.how,90)}));
  const res=(p.bullets||[]).slice(0,3).map(b=>rlShort(b,80)).filter(Boolean);
  const when=[p.time,p.course?'курс '+p.course:'',p.freq].filter(Boolean).join(' · ');
  return {id,kit:1,R:Object.assign({},R,{name:kitLblT(p),line:'Процедурный набор',vol:p._l&&p._l.name||''}),img,tint:storyTint(img),st:o.st||REEL().st,hook,acts:st,how:res.join('. '),howT:'Результат',when,
    who:(sg.name||sg.salon||'').trim(),cont:storyAll(sg),photo:sd.photo||null,role:signRole(),L:{}};}
/* Подарочный набор: фраза → коробка → состав и эффект → как применять и для кого → подпись. */
async function reelGiftModel(id,o,R,p){let img=null;if(PH[id]){try{const im=new Image();im.src=PH[id];await im.decode();img=im;}catch(e){}}
  const sd=await sigData(),sg=sd.sign||{},items=(R.items||[]).filter(i=>i&&i.t),effects=R.effects||[],ideal=R.ideal||[];
  let hook=rlShort(o.hook,90);if(!hook)hook=rlShort(R.arg||effects[0],120,1)||rlShort(R.desc,120,1)||R.name;
  const acts=items.slice(0,2).map(i=>({k:'В наборе',n:rlShort(i.t,80),t:i.v||''}));
  if(effects[0])acts.push({k:'Эффект',n:rlShort(effects[0],110),t:items.length>2?rlShort('Ещё в наборе: '+items.slice(2).map(i=>i.t).join(' · '),110):''});
  if(ideal[0]&&acts.length<3)acts.push({k:'Для кого',n:rlShort(ideal[0],100),t:rlShort(ideal[1],90)});
  while(acts.length<3)acts.push({k:'О наборе',n:rlShort(R.desc,100)||R.name,t:''});
  const how=rlShort(R.how||R.use||R.desc,170),when=rlShort(ideal[0]||R.desc,110);
  return {id,kit:1,R:Object.assign({},R,{name:R.name,line:R.shortLine||R.line||'KLAPP',vol:'Подарочный набор'}),img,tint:storyTint(img),st:o.st||REEL().st,hook,acts:acts.slice(0,3),how,howT:'Как применять',
    when,cta:'Подарите уход KLAPP',who:(sg.name||sg.salon||'').trim(),cont:storyAll(sg),photo:sd.photo||null,role:signRole(),L:{}};}
/* --- анимация --- */
const rlE=u=>u<=0?0:u>=1?1:u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
const rlSeg=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)));
const rlIn=(t,a,b,d,o)=>rlE(rlSeg(t,a,a+(d||.55)))*(1-rlE(rlSeg(t,b-(o||.4),b)));
const RL_KF=[[0,540,2350,700,420],[1.5,540,1530,620,420],[3.1,540,1530,620,420],[3.9,540,860,960,820],[5.7,540,860,960,820],[6.5,800,800,720,360],[10.5,800,800,720,360],[11.2,270,760,680,330],[12.8,270,760,680,330],[13.5,540,720,700,560],[15,540,700,740,590]];   /* t, x, y, высота, ширина (банки кремов — по ширине) */
/* набор: коробка широкая — в сценах шагов и результата она сверху по центру, текст ниже на всю ширину */
const RL_KF_KIT=[[0,540,2350,700,560],[1.5,540,1560,560,560],[3.1,540,1560,560,560],[3.9,540,860,900,900],[5.7,540,860,900,900],[6.5,540,500,300,640],[12.8,540,500,300,640],[13.5,540,720,600,760],[15,540,700,640,800]];
function rlPos(t,kit){const KF=kit?RL_KF_KIT:RL_KF;let i=0;while(i<KF.length-2&&t>KF[i+1][0])i++;const a=KF[i],b=KF[i+1],u=rlE(rlSeg(t,a[0],b[0]));
  return {x:a[1]+(b[1]-a[1])*u,y:a[2]+(b[2]-a[2])*u+Math.sin(t*1.25)*9,h:a[3]+(b[3]-a[3])*u,w:a[4]+(b[4]-a[4])*u,r:Math.sin(t*.7)*.012};}
function rlBg(x,M,t,P,pos){const st=M.st;
  if(st==='glass'){const g=x.createLinearGradient(0,0,0,RLH);g.addColorStop(0,'#f8eee8');g.addColorStop(1,'#eee5f3');x.fillStyle=g;x.fillRect(0,0,RLW,RLH);
    [[880+70*Math.sin(t*.4),330,620,'255,176,166,.55'],[160,980+60*Math.cos(t*.35),640,'255,212,170,.5'],[860,1620+50*Math.sin(t*.3),700,'196,186,250,.5']].forEach(([cx,cy,r,c])=>{const q=x.createRadialGradient(cx,cy,0,cx,cy,r);q.addColorStop(0,'rgba('+c+')');q.addColorStop(1,'rgba('+c.replace(/[\d.]+$/,'0')+')');x.fillStyle=q;x.fillRect(0,0,RLW,RLH);});}
  else if(st==='cherry'){const g=x.createLinearGradient(0,0,RLW*.3,RLH);g.addColorStop(0,'#7a1322');g.addColorStop(1,'#2a050c');x.fillStyle=g;x.fillRect(0,0,RLW,RLH);
    const q=x.createRadialGradient(pos.x,pos.y,0,pos.x,pos.y,760);q.addColorStop(0,'rgba('+M.tint+',.34)');q.addColorStop(1,'rgba('+M.tint+',0)');x.fillStyle=q;x.fillRect(0,0,RLW,RLH);}
  else if(st==='edit'){x.fillStyle='#f1ece4';x.fillRect(0,0,RLW,RLH);x.strokeStyle='#111';x.lineWidth=2;x.strokeRect(36,36,RLW-72,RLH-72);x.fillStyle='#111';x.fillRect(72,212,RLW-144,2);}
  else{x.fillStyle='#ffffff';x.fillRect(0,0,RLW,RLH);const q=x.createRadialGradient(540,1900,0,540,1900,900);q.addColorStop(0,'rgba(0,0,0,.05)');q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(0,0,RLW,RLH);}}
function rlLS(x,v){try{x.letterSpacing=v;}catch(e){}}
function rlMono(x,t,z,col,X,Y,al,strong){rlSetFont(x,(strong?RMH:RML)(z));x.fillStyle=col;x.textAlign=al||'left';x.fillText(String(t),X,Y);x.textAlign='left';rlLS(x,'0px');}
function rlLines(x,L,col,X,Y,lh,al,a,stag,t0,t){rlSetFont(x,L.f);x.fillStyle=col;x.textAlign=al||'left';L.ls.forEach((l,i)=>{let aa=a;if(stag){const u=rlE(rlSeg(t,t0+i*stag,t0+i*stag+.5));aa=a*u;const oa=x.globalAlpha;rlSetFont(x,L.f);x.globalAlpha=aa;x.fillText(l,X,Y+i*lh+(1-u)*34);x.globalAlpha=oa;}else{x.globalAlpha=aa;x.fillText(l,X,Y+i*lh);x.globalAlpha=1;}});x.textAlign='left';rlLS(x,'0px');return L.ls.length*lh;}
function rlCard(x,M,P,X,Y,W,H,a){if(M.st!=='glass'&&M.st!=='cherry')return;x.save();x.globalAlpha=a;x.fillStyle=P.card;cardRR(x,X,Y,W,H,36);x.fill();x.strokeStyle=P.line;x.lineWidth=2;x.stroke();x.restore();}
function rlLay(M,x,k,fn){return M.L[k]||(M.L[k]=fn());}
function drawReel(x,t,M){const P=REEL_PAL[M.st]||REEL_PAL.clean,pos=rlPos(t,M.kit),R=M.R,K=!!M.kit;
  x.save();rlBg(x,M,t,P,pos);
  /* шапка */
  x.globalAlpha=1;rlSetFont(x,'600 46px Jost');x.fillStyle=P.logo;x.fillText('KLAPP',72,150);rlMono(x,'Skin care science',17,P.acc,74,186,'left');
  if(R.art){rlSetFont(x,JL(22));x.fillStyle=P.mono;x.textAlign='right';x.fillText('арт. '+R.art,RLW-72,150);x.textAlign='left';}
  /* препарат — всё время на экране */
  if(M.img){const im=M.img,k=Math.min(pos.h/im.height,pos.w/im.width),h=im.height*k,w=im.width*k;x.save();x.translate(pos.x,pos.y);x.rotate(pos.r);
    if(M.st==='cherry'){x.shadowColor='rgba('+M.tint+',.55)';x.shadowBlur=90;}else{x.shadowColor=P.sh;x.shadowBlur=70;x.shadowOffsetY=34;}
    x.imageSmoothingQuality='high';x.drawImage(im,-w/2,-h/2,w,h);x.restore();}
  const W=RLW-144;
  /* 1. хук */
  {const a=rlIn(t,.15,3.25);if(a>0){const L=rlLay(M,x,'hook',()=>rlFit(x,M.hook,RMH,[104,96,88,80,72,64,58],W,5));
    rlMono(x,R.line||'KLAPP',24,P.acc,72,330,'left');x.globalAlpha=1;rlLines(x,L,P.ink,72,450,Math.round(L.z*1.18),'left',a,.16,.25,t);}}
  /* 2. пакшот */
  {const a=rlIn(t,3.7,5.85);if(a>0){const L=rlLay(M,x,'nm',()=>rlFit(x,R.name,RMH,[66,60,54,48,44],W,3));const y0=1470;
    const oa=x.globalAlpha;x.globalAlpha=a;rlMono(x,[R.line,R.vol].filter(Boolean).join(' · '),24,P.acc,RLW/2,y0,'center');x.globalAlpha=oa;
    rlLines(x,L,P.ink,RLW/2,y0+86,Math.round(L.z*1.22),'center',a);}}
  /* 3. три актива — по очереди, внизу список */
  {const n=M.acts.length,T0=6.0,D=4.5/Math.max(1,n);if(n&&t>T0-.3&&t<10.7){const CW=K?W:520,X=72;
    const la=rlIn(t,T0,10.6);rlCard(x,M,P,X-24,1420,W+48,90+n*72,la*.9);
    M.acts.forEach((ac,i)=>{const s=T0+i*D,e=i===n-1?10.6:s+D,a=K?rlIn(t,s,e,.3,.2):rlIn(t,s,e,.5);
      const on=t>=s&&t<e,ly=1500+i*72;x.save();x.globalAlpha=la*(t>=s-.1?1:.35);rlMono(x,String(i+1).padStart(2,'0')+'  '+(ac.n||ac.t).slice(0,34),24,on?P.acc:P.mono,X,ly,'left');x.restore();
      if(a<=0)return;const Ln=ac.n?rlLay(M,x,'an'+i,()=>rlFit(x,ac.n,RML,[84,76,68,60,54],CW,K?2:3)):null,Lt=rlLay(M,x,'at'+i,()=>rlFit(x,ac.t,JL,[42,38,35,32],CW,K?3:(ac.n?5:6)));
      const dy=(1-rlE(rlSeg(t,s,s+.6)))*40;let y=(K?800:560)+dy;x.save();x.globalAlpha=a;rlMono(x,String(i+1).padStart(2,'0')+' / '+String(n).padStart(2,'0')+' · '+ac.k,24,P.acc,X,y,'left');x.restore();y+=86;
      if(Ln)y+=rlLines(x,Ln,P.ink,X,y+Ln.z*.8,Math.round(Ln.z*1.14),'left',a)+18;rlLines(x,Lt,P.sub,X,y+Lt.z*.9,Math.round(Lt.z*1.36),'left',a);});}}
  /* 4. как применять */
  {const a=rlIn(t,11.0,12.95);if(a>0&&(M.how||M.when)){const X=K?72:500,CW=RLW-72-X,dy=(1-rlE(rlSeg(t,11,11.6)))*40;
    const L=rlLay(M,x,'how',()=>rlFit(x,M.how||M.when,JL,[48,44,40,37,34],CW,9));const Lw=M.when?rlLay(M,x,'when',()=>rlFit(x,M.when,RML,[24,22,20],CW,2)):null;let y=(K?800:540)+dy;rlCard(x,M,P,X-28,y-70,CW+56,Math.round(L.ls.length*L.z*1.38)+(Lw?190+Lw.ls.length*34:130),a*.9);
    const oa=x.globalAlpha;x.globalAlpha=a;rlMono(x,M.howT||'Как применять',24,P.acc,X,y,'left');x.globalAlpha=oa;y+=70;y+=rlLines(x,L,P.ink,X,y+L.z*.8,Math.round(L.z*1.38),'left',a);
    if(Lw){x.save();x.globalAlpha=a;rlLines(x,Lw,P.mono,X,y+40,34,'left',a);x.restore();}}}
  /* 5. подпись */
  {const a=rlE(rlSeg(t,13.3,13.9));if(a>0){const cx=RLW/2;let y=1160;x.save();x.globalAlpha=a;
    if(M.photo||M.who){const D=150,cy=y+D/2;x.save();x.beginPath();x.arc(cx,cy,D/2,0,Math.PI*2);x.clip();
      if(M.photo){const ph=M.photo,k=Math.max(D/ph.width,D/ph.height);x.drawImage(ph,cx-ph.width*k/2,cy-ph.height*k/2,ph.width*k,ph.height*k);}
      else{x.fillStyle=P.acc;x.fillRect(cx-D/2,cy-D/2,D,D);rlSetFont(x,JM(54));x.fillStyle='#fff';x.textAlign='center';x.fillText(M.who.split(/\s+/).slice(0,2).map(w=>w.charAt(0)).join('').toUpperCase(),cx,cy+19);x.textAlign='left';}
      x.restore();if(M.photo){x.strokeStyle=P.acc;x.lineWidth=4;x.beginPath();x.arc(cx,cy,D/2+8,0,Math.PI*2);x.stroke();}y+=D+64;}
    else y+=40;
    rlMono(x,M.role,24,P.acc,cx,y,'center');y+=70;
    if(M.who){rlSetFont(x,JM(56));x.fillStyle=P.ink;x.textAlign='center';x.fillText(rlWrap(x,M.who,W)[0]||'',cx,y);y+=62;}
    else{const L=rlLay(M,x,'nosg',()=>rlFit(x,'Подберём уход под вашу кожу',RMH,[64,56],W,2));x.restore();x.save();x.globalAlpha=a;y+=rlLines(x,L,P.ink,cx,y,Math.round(L.z*1.15),'center',a);}
    if(M.cont){rlSetFont(x,JL(36));x.fillStyle=P.sub;x.textAlign='center';x.fillText(rlWrap(x,M.cont,W)[0]||'',cx,y);}
    x.textAlign='left';x.restore();
    x.save();x.globalAlpha=a;rlSetFont(x,RML(32));x.fillStyle=P.sub;x.textAlign='center';if(M.kit){rlSetFont(x,RMH(42));x.fillStyle=P.acc;x.fillText(rlPrep(M.cta||'Запишитесь на процедуру'),cx,1724);}else x.fillText(rlPrep('У вашей кожи много талантов. Мы раскроем их.'),cx,1730);
    rlMono(x,'KLAPP · made in Germany',20,P.mono,cx,1790,'center');x.restore();}}
  x.restore();}
/* --- музыка: лаунж, синтез в OfflineAudioContext --- */
async function reelMusic(v){const sr=48000,ac=new OfflineAudioContext(2,REEL_T*sr,sr),bpm=[84,76,90][v]||84,beat=60/bpm,bar=beat*4;
  const PROG=[[[38,57,60,64,65],[43,53,57,59,64],[36,55,59,62,64],[45,55,60,62,64]],[[41,57,60,64,67],[40,55,59,62,64],[38,53,57,60,64],[36,52,55,59,62]],[[45,55,60,64,67],[41,57,60,64,65],[36,55,60,62,64],[43,55,59,62,65]]][v]||[];
  let seed=17+v*31;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const master=ac.createGain();master.gain.setValueAtTime(0,0);master.gain.linearRampToValueAtTime(.85,.5);master.gain.setValueAtTime(.85,REEL_T-2.2);master.gain.linearRampToValueAtTime(0,REEL_T-.05);
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=3;master.connect(comp);comp.connect(ac.destination);
  const rv=ac.createConvolver(),ir=ac.createBuffer(2,sr*2.4,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(rnd()*2-1)*Math.pow(1-i/d.length,3.2);}rv.buffer=ir;
  const rg=ac.createGain();rg.gain.value=.32;rv.connect(rg);rg.connect(master);
  const nz=ac.createBuffer(1,sr,sr);{const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=rnd()*2-1;}
  const mf=m=>440*Math.pow(2,(m-69)/12);
  const note=(t,f,d,g)=>{const o=ac.createOscillator(),o2=ac.createOscillator(),gn=ac.createGain(),g2=ac.createGain(),lp=ac.createBiquadFilter(),pn=ac.createStereoPanner();
    o.type='sine';o.frequency.value=f;o2.type='triangle';o2.frequency.value=f*2.003;g2.gain.value=.12;lp.type='lowpass';lp.frequency.value=2600;pn.pan.value=rnd()*.7-.35;
    gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(g,t+.012);gn.gain.exponentialRampToValueAtTime(g*.4,t+.4);gn.gain.exponentialRampToValueAtTime(.0004,t+d+.7);
    o.connect(gn);o2.connect(g2);g2.connect(gn);gn.connect(lp);lp.connect(pn);pn.connect(master);pn.connect(rv);o.start(t);o2.start(t);o.stop(t+d+.8);o2.stop(t+d+.8);};
  const bass=(t,f,d)=>{const o=ac.createOscillator(),g=ac.createGain(),lp=ac.createBiquadFilter();o.type='sine';o.frequency.value=f;lp.type='lowpass';lp.frequency.value=380;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.3,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(lp);lp.connect(master);o.start(t);o.stop(t+d+.05);};
  const kick=t=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(115,t);o.frequency.exponentialRampToValueAtTime(42,t+.13);g.gain.setValueAtTime(.55,t);g.gain.exponentialRampToValueAtTime(.001,t+.38);o.connect(g);g.connect(master);o.start(t);o.stop(t+.4);};
  const hit=(t,typ,fq,gv,d,wet)=>{const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nz;f.type=typ;f.frequency.value=fq;g.gain.setValueAtTime(gv,t);g.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(f);f.connect(g);g.connect(master);if(wet)g.connect(rv);s.start(t,rnd()*.5);s.stop(t+d+.02);};
  for(let b=0;b*bar<REEL_T;b++){const ch=PROG[b%4],t0=b*bar;
    [[0,2.2,.06],[2.5,1.1,.04]].forEach(([off,dd,g])=>{const tt=t0+off*beat;if(tt<REEL_T)ch.slice(1).forEach((m,i)=>note(tt+i*.014,mf(m),beat*dd,g));});
    [[0,.9],[1.5,.4],[2,.9],[3.5,.4]].forEach(([bb,dd],i)=>{const tt=t0+bb*beat;if(tt<REEL_T)bass(tt,mf(ch[0]+(i===3?7:0)),beat*dd);});
    for(let q=0;q<4;q++){const tt=t0+q*beat;if(tt>=REEL_T)break;if(q===0||q===2)kick(tt);else hit(tt,'bandpass',1700,.08,.14,1);const th=tt+beat/2;if(th<REEL_T)hit(th,'highpass',7500,.03,.05,0);}}
  return ac.startRendering();}
/* --- упаковщик MP4 (H.264 + AAC/Opus), без сторонних библиотек --- */
function mp4Mux(V,A){const te=new TextEncoder();
  const cat=a=>{let n=0;a.forEach(q=>n+=q.length);const o=new Uint8Array(n);let p=0;a.forEach(q=>{o.set(q,p);p+=q.length;});return o;};
  const u8=v=>new Uint8Array([v&255]),u16=v=>new Uint8Array([(v>>>8)&255,v&255]),u32=v=>new Uint8Array([(v>>>24)&255,(v>>>16)&255,(v>>>8)&255,v&255]),s4=t=>te.encode(t),Z=n=>new Uint8Array(n);
  const box=(t,...p)=>{const b=cat(p);return cat([u32(b.length+8),s4(t),b]);};
  const fb=(t,v,f,...p)=>box(t,u8(v),u8(f>>>16),u8(f>>>8),u8(f),...p);
  const MAT=cat([0x10000,0,0,0,0x10000,0,0,0,0x40000000].map(u32));
  const stts=ds=>{const r=[];ds.forEach(d=>{if(r.length&&r[r.length-1][1]===d)r[r.length-1][0]++;else r.push([1,d]);});return fb('stts',0,0,u32(r.length),...r.flatMap(([c,d])=>[u32(c),u32(d)]));};
  const VTS=90000,vd=Math.round(VTS/V.fps),vDur=V.chunks.length*vd,vMs=Math.round(vDur*1000/VTS);
  const ftyp=box('ftyp',s4('isom'),u32(512),s4('isom'),s4('iso2'),s4('avc1'),s4('mp41'));
  const vData=cat(V.chunks.map(c=>c.b)),aData=A?cat(A.chunks.map(c=>c.b)):Z(0);
  const vOff=ftyp.length+8,aOff=vOff+vData.length;
  const trak=(id,isV,ts,dur,ms,sizes,deltas,sync,off,entry)=>box('trak',
    fb('tkhd',0,3,u32(0),u32(0),u32(id),u32(0),u32(ms),Z(8),u16(0),u16(0),u16(isV?0:0x100),u16(0),MAT,u32(isV?V.w*65536:0),u32(isV?V.h*65536:0)),
    box('mdia',fb('mdhd',0,0,u32(0),u32(0),u32(ts),u32(dur),u16(0x55c4),u16(0)),
      fb('hdlr',0,0,u32(0),s4(isV?'vide':'soun'),Z(12),s4(isV?'VideoHandler':'SoundHandler'),Z(1)),
      box('minf',isV?fb('vmhd',0,1,Z(8)):fb('smhd',0,0,Z(4)),box('dinf',fb('dref',0,0,u32(1),fb('url ',0,1))),
        box('stbl',fb('stsd',0,0,u32(1),entry),stts(deltas),...(sync?[fb('stss',0,0,u32(sync.length),...sync.map(u32))]:[]),
          fb('stsc',0,0,u32(1),u32(1),u32(sizes.length),u32(1)),fb('stsz',0,0,u32(0),u32(sizes.length),...sizes.map(u32)),fb('stco',0,0,u32(1),u32(off))))));
  const avc1=box('avc1',Z(6),u16(1),Z(16),u16(V.w),u16(V.h),u32(0x480000),u32(0x480000),u32(0),u16(1),Z(32),u16(0x18),u16(0xffff),box('avcC',V.desc));
  const sync=[];V.chunks.forEach((c,i)=>{if(c.key)sync.push(i+1);});
  const tV=trak(1,1,VTS,vDur,vMs,V.chunks.map(c=>c.b.length),V.chunks.map(()=>vd),sync,vOff,avc1);
  let tA=null;
  if(A&&A.chunks.length){const sr=A.sr,ds=A.chunks.map(c=>A.aac?1024:Math.max(1,Math.round((c.dur||20000)*sr/1e6))),aDur=ds.reduce((s,d)=>s+d,0);
    const head=[Z(6),u16(1),Z(8),u16(A.ch),u16(16),u16(0),u16(0),u32(sr*65536)];let entry;
    if(A.aac){let asc=A.desc&&A.desc.length?A.desc:null;if(!asc){const fi=[96000,88200,64000,48000,44100,32000,24000,22050,16000,12000,11025,8000].indexOf(sr);asc=new Uint8Array([(2<<3)|(fi>>1),((fi&1)<<7)|(A.ch<<3)]);}
      const d5=cat([u8(5),u8(asc.length),asc]),d4=cat([u8(4),u8(13+d5.length),u8(0x40),u8(0x15),Z(3),u32(128000),u32(128000),d5]),d6=cat([u8(6),u8(1),u8(2)]);
      entry=box('mp4a',...head,fb('esds',0,0,u8(3),u8(3+d4.length+d6.length),u16(1),u8(0),d4,d6));}
    else{let pre=312;if(A.desc&&A.desc.length>=12&&String.fromCharCode(...A.desc.slice(0,8))==='OpusHead')pre=A.desc[10]|(A.desc[11]<<8);
      entry=box('Opus',...head,box('dOps',u8(0),u8(A.ch),u16(pre),u32(sr),u16(0),u8(0)));}
    tA=trak(2,0,sr,aDur,Math.round(aDur*1000/sr),A.chunks.map(c=>c.b.length),ds,null,aOff,entry);}
  const mvhd=fb('mvhd',0,0,u32(0),u32(0),u32(1000),u32(vMs),u32(0x10000),u16(0x100),Z(10),MAT,Z(24),u32(tA?3:2));
  return cat([ftyp,box('mdat',vData,aData),box('moov',mvhd,tV,...(tA?[tA]:[]))]);}
/* --- кодирование --- */
const rlSleep=ms=>new Promise(r=>setTimeout(r,ms));
async function rlVCodec(){if(typeof VideoEncoder==='undefined')return '';for(const c of ['avc1.640028','avc1.4D4028','avc1.42E028'])try{if((await VideoEncoder.isConfigSupported({codec:c,width:RLW,height:RLH,bitrate:8e6,framerate:REEL_FPS,avc:{format:'avc'}})).supported)return c;}catch(e){}return '';}
async function rlACodec(){if(typeof AudioEncoder==='undefined')return '';for(const c of ['mp4a.40.2','opus'])try{if((await AudioEncoder.isConfigSupported({codec:c,sampleRate:48000,numberOfChannels:2,bitrate:128000})).supported)return c;}catch(e){}return '';}
async function rlEncAudio(buf,codec){const sr=buf.sampleRate,chunks=[];let desc=null,err=null;
  const en=new AudioEncoder({output:(c,m)=>{const b=new Uint8Array(c.byteLength);c.copyTo(b);chunks.push({b,dur:c.duration});if(m&&m.decoderConfig&&m.decoderConfig.description)desc=new Uint8Array(m.decoderConfig.description.buffer||m.decoderConfig.description);},error:e=>{err=e;}});
  en.configure({codec,sampleRate:sr,numberOfChannels:2,bitrate:128000});const L=buf.length,F=1024,a=buf.getChannelData(0),b=buf.getChannelData(1);
  for(let o=0;o<L;o+=F){const n=Math.min(F,L-o),d=new Float32Array(n*2);d.set(a.subarray(o,o+n),0);d.set(b.subarray(o,o+n),n);
    const ad=new AudioData({format:'f32-planar',sampleRate:sr,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(o/sr*1e6),data:d});en.encode(ad);ad.close();}
  await en.flush();en.close();if(err)throw err;return {chunks,desc,sr,ch:2,aac:codec!=='opus'};}
async function rlEncode(M,buf,vc,acod,prog){const cv=document.createElement('canvas');cv.width=RLW;cv.height=RLH;const x=cv.getContext('2d');
  const chunks=[];let desc=null,err=null;
  const en=new VideoEncoder({output:(c,m)=>{const b=new Uint8Array(c.byteLength);c.copyTo(b);chunks.push({b,key:c.type==='key'});if(m&&m.decoderConfig&&m.decoderConfig.description)desc=new Uint8Array(m.decoderConfig.description.buffer||m.decoderConfig.description);},error:e=>{err=e;}});
  en.configure({codec:vc,width:RLW,height:RLH,bitrate:8e6,framerate:REEL_FPS,avc:{format:'avc'}});
  const N=REEL_T*REEL_FPS;for(let i=0;i<N;i++){if(err)throw err;drawReel(x,i/REEL_FPS,M);const fr=new VideoFrame(cv,{timestamp:Math.round(i*1e6/REEL_FPS),duration:Math.round(1e6/REEL_FPS)});
    en.encode(fr,{keyFrame:i%(REEL_FPS*2)===0});fr.close();while(en.encodeQueueSize>4)await rlSleep(4);if(i%6===0){prog(i/N*.92);await rlSleep(0);}}
  await en.flush();en.close();if(err)throw err;if(!desc)throw new Error('нет avcC');
  const A=buf&&acod?await rlEncAudio(buf,acod):null;prog(.98);
  return {blob:new Blob([mp4Mux({chunks,desc,w:RLW,h:RLH,fps:REEL_FPS},A)],{type:'video/mp4'}),ext:'mp4',mime:'video/mp4',how:'wc'+(A?(A.aac?'+aac':'+opus'):'')};}
async function rlRecord(M,buf,prog){const cv=document.createElement('canvas');cv.width=RLW;cv.height=RLH;const x=cv.getContext('2d');drawReel(x,0,M);
  const st=cv.captureStream(REEL_FPS);let ac=null,src=null;
  if(buf){ac=new AudioContext();src=ac.createBufferSource();src.buffer=buf;const d=ac.createMediaStreamDestination();src.connect(d);d.stream.getAudioTracks().forEach(t=>st.addTrack(t));}
  const mime=['video/mp4;codecs=avc1,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m))||'';
  const rec=new MediaRecorder(st,mime?{mimeType:mime,videoBitsPerSecond:8e6}:{}),parts=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data);};
  const done=new Promise(r=>rec.onstop=r);rec.start(250);if(src)src.start();const t0=performance.now();
  await new Promise(res=>{const f=()=>{const t=(performance.now()-t0)/1000;drawReel(x,Math.min(t,REEL_T),M);prog(Math.min(1,t/REEL_T));if(t<REEL_T+.15)requestAnimationFrame(f);else res();};requestAnimationFrame(f);});
  rec.stop();await done;if(ac)try{ac.close();}catch(e){}const ty=(rec.mimeType||mime||'video/webm').split(';')[0];
  return {blob:new Blob(parts,{type:ty}),ext:/mp4/.test(ty)?'mp4':'webm',mime:ty,how:'mr'};}
async function reelMake(M,mu,prog,force){const buf=mu==='off'?null:await reelMusic(Math.max(0,+String(mu).slice(1)-1));prog(.02);
  const vc=force==='mr'?'':await rlVCodec(),acod=buf?await rlACodec():'',mrMp4=typeof MediaRecorder!=='undefined'&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported('video/mp4');
  if(vc&&(!buf||acod==='mp4a.40.2'||force==='wc'))return rlEncode(M,buf,vc,acod,prog);   /* быстро: H.264 (+ AAC) */
  if(mrMp4&&force!=='wc')return rlRecord(M,buf,prog);                                      /* iPhone и др.: запись в реальном времени, MP4 со звуком */
  if(vc)return rlEncode(M,buf,vc,acod,prog);                                               /* H.264 + Opus */
  if(typeof MediaRecorder!=='undefined')return rlRecord(M,buf,prog);
  throw new Error('Телефон не умеет создавать видео');}
/* --- окно --- */
let RLX={id:'',M:null,raf:0,t0:0,au:null,busy:0};
function reelAsk(id){if(typeof featOn==='function'&&!featOn('reel'))return;const R=recData(id);if(!R||(R.kind!=='home'&&R.kind!=='kit'&&R.kind!=='glow'))return;if(isDemo()){toast('Рилс — с кодом доступа');return;}
  const o=REEL();RLX.id=id;RLX.M=null;
  sheet(`<b>Рилс · 15 секунд</b><p class="snote" style="margin:-6px 0 2px">${esc(recName(itemById[id]))} — видео 1080×1920 с музыкой: для Reels, Shorts, сторис и Telegram.</p>
   <div class="rlpv"><canvas id="rlcv" width="540" height="960" aria-label="Превью рилс"></canvas><button class="rlplay" data-rlplay aria-label="Сначала со звуком">▶ Сначала со звуком</button></div>
   <p class="rlh">Стиль</p><div class="fsz stsg rlseg" role="group" aria-label="Стиль рилс">${REEL_ST.map(([k,n])=>`<button data-rlst="${k}" aria-pressed="${o.st===k}">${n}</button>`).join('')}</div>
   <p class="rlh">Музыка</p><div class="fsz stsg rlseg" role="group" aria-label="Музыка">${REEL_MU.map(([k,n])=>`<button data-rlmu="${k}" aria-pressed="${o.mu===k}">${n}</button>`).join('')}</div>
   <label class="vf"><span>Первая фраза · по желанию</span><input id="rl-hook" maxlength="90" autocomplete="off" placeholder="Например: Кожа спокойнее уже через месяц"></label>
   <div id="sigw">${sigSeg()}</div>
   <div id="rlprog" class="rlprog" hidden><i><b></b></i><span>Готовлю видео…</span></div>
   <button class="btn red" data-rlgo="${esc(id)}">Создать видео</button><button class="btn ghost" data-rlback="${esc(id)}">Назад к карточке</button><button class="cx2" data-sheetx>Отмена</button>`);
  const h=$('#rl-hook');if(h){let tm=0;h.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>reelPreview(id),450);});}
  reelPreview(id);}
async function reelPreview(id){const n=reelPreview.n=(reelPreview.n||0)+1;const M=await reelModel(id,{st:REEL().st,hook:(($('#rl-hook')||{}).value||'').trim()});
  if(n!==reelPreview.n||!$('#rlcv'))return;RLX.M=M;if(!RLX.raf){RLX.t0=performance.now();rlLoop();}}
function rlLoop(){const cv=$('#rlcv');if(!cv||!RLX.M){RLX.raf=0;rlStopAu();return;}const x=cv.getContext('2d');x.setTransform(cv.width/RLW,0,0,cv.height/RLH,0,0);
  const t=((performance.now()-RLX.t0)/1000)%REEL_T;drawReel(x,t,RLX.M);RLX.raf=requestAnimationFrame(rlLoop);}
function rlStopAu(){if(RLX.au){try{RLX.au.close();}catch(e){}RLX.au=null;}}
async function rlPlay(){rlStopAu();const mu=REEL().mu;RLX.t0=performance.now();if(mu==='off')return;try{const buf=await reelMusic(+mu.slice(1)-1);const ac=new AudioContext(),s=ac.createBufferSource();s.buffer=buf;s.connect(ac.destination);s.start();RLX.au=ac;RLX.t0=performance.now();}catch(e){}}
async function reelGo(id,force){if(RLX.busy)return;const M=RLX.M||await reelModel(id,{st:REEL().st,hook:(($('#rl-hook')||{}).value||'').trim()});if(!M)return;
  RLX.busy=1;rlStopAu();const pb=$('#rlprog'),bar=pb&&pb.querySelector('b'),lab=pb&&pb.querySelector('span'),go=$('[data-rlgo]');if(pb)pb.hidden=false;if(go)go.disabled=true;
  const prog=v=>{if(bar)bar.style.width=Math.round(v*100)+'%';if(lab)lab.textContent=v<.97?'Готовлю видео… '+Math.round(v*100)+'%':'Почти готово';};
  try{const r=await reelMake(M,REEL().mu,prog,force);RLX.last=r;prog(1);
    try{statEv('отправка','рилс · '+M.st+' · '+REEL().mu+' · '+r.how);}catch(e){}
    if(window.__klappReelOut){window.__klappReelOut(r);}
    else{const b64=await new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>ok(String(fr.result).split(',')[1]);fr.onerror=no;fr.readAsDataURL(r.blob);});
      await shareFile('KLAPP-rils-'+String(M.R.art||'').replace(/[^\w-]+/g,'')+'.'+r.ext,r.mime,b64,'');}
    if(lab)lab.textContent='Готово: видео '+(r.ext==='mp4'?'MP4':'WEBM')+', 15 секунд';}
  catch(e){console.warn(e);if(lab)lab.textContent='Не получилось: '+((e&&e.message)||'ошибка')+'. Попробуйте «Без музыки» или обновите приложение.';}
  RLX.busy=0;if(go)go.disabled=false;}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rlst],[data-rlmu],[data-rlgo],[data-rlback],[data-rlplay]');if(!b)return;e.preventDefault();e.stopPropagation();const d=b.dataset,o=REEL();
  if(d.rlst){o.st=d.rlst;LSset('klapp-reel',o);document.querySelectorAll('[data-rlst]').forEach(z=>z.setAttribute('aria-pressed',z.dataset.rlst===o.st));reelPreview(RLX.id);return;}
  if(d.rlmu){o.mu=d.rlmu;LSset('klapp-reel',o);document.querySelectorAll('[data-rlmu]').forEach(z=>z.setAttribute('aria-pressed',z.dataset.rlmu===o.mu));if(RLX.au)rlPlay();return;}
  if('rlplay' in d){rlPlay();return;}
  if(d.rlgo){reelGo(d.rlgo);return;}
  if(d.rlback){rlStopAu();recAsk(d.rlback);return;}
},true);
window.__klappReel={model:(id,o)=>reelModel(id,o||{}),draw:(M,t,c)=>{const x=c.getContext('2d');x.setTransform(c.width/RLW,0,0,c.height/RLH,0,0);drawReel(x,t,M);},
  make:(id,o)=>reelModel(id,o||{}).then(M=>reelMake(M,(o&&o.mu)||'m3',()=>{},o&&o.force)),music:v=>reelMusic(v),mux:mp4Mux,ask:id=>reelAsk(id)};
