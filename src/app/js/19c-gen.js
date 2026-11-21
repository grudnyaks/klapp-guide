/* ---------- 4.32: генератор анонсов семинаров и сертификатов ----------
   Открыт тренеру, партнёру, региональному менеджеру и куратору. 8 шаблонов анонса (7 сторис 1080×1920, пост 4:5) и 2 сертификата A4.
   Картинки — D.img.gen (лица из модулей бренда, логотипы, печать, подписи), фото тренеров — D.img.trainers. Подвала с контактами нет,
   только тонкая красная плашка BEAUTY ALLIANCE. Состояние формы — LS klapp-gen. Префикс gen. */
/* 4.62: у партнёра и бренд-менеджера — только анонсы, без сертификатов (решение 21.11) */
const genNoCert=()=>{let r='';try{r=accRole();}catch(e){}return r==='b'||r==='p';};
const genOk=()=>{let r='';try{r=accRole();}catch(e){}return 'tpkrmb'.includes(r||'x');};   /* 4.42: + менеджер и бренд-менеджер */
const GEN_T=[['A1','Образец','Классика бренда: красный блок, лицо, дата'],['A2','Крупная дата','Редакционный: огромная дата моноширинным'],['A4','Билет','Приглашение-билет с отрывной линией'],
  ['A5','Ночь','Тёмный фон и красное свечение'],['A6','Спикер','Цветное фото тренера крупно'],['A7','Сетка','Строгая сетка: город, дата, время'],['A8','Пост 4:5','Для ленты: лицо и красная панель'],
  ['C1','Сертификат','Классический бланк Beauty Alliance'],['C2','Сертификат','Красная шапка, сетка дата / город / часы']];
const GEN_TR={grudnyak:['Врач-косметолог, дерматовенеролог, главный тренер KLAPP Russia, руководитель департамента обучения Skin Care Beauty Alliance','главный тренер KLAPP Skin Care Science, врач-дерматовенеролог'],
  safarova:['Косметолог, тренер-эксперт KLAPP, тренер Alliance Aesthetics','врач-косметолог, тренер-эксперт KLAPP Skin Care Science'],
  nesterova:['Косметолог, тренер-эксперт KLAPP, тренер Alliance Aesthetics, психолог','косметолог-эстетист, тренер-эксперт KLAPP Skin Care Science']};
const GEN_DIR=['Светлана Васильева','Исполнительный директор ООО «Бьюти Альянс»'];
let GEN=null;
function genState(){if(GEN)return GEN;const o=LS('klapp-gen',{})||{};const sem=((D.edu||{}).sem||[]);
  GEN=Object.assign({kind:'ann',ta:'A1',tc:'C1',title:(sem[0]||{}).t||'',city:'',date:iso(new Date(Date.now()+14*864e5)),t1:'11:00',t2:'15:00',addr:'Адрес уточняйте у своего менеджера',tel:'',
    tr:'grudnyak',reg:'',face:1,names:'',prog:(sem[0]||{}).t||'',cdate:todayS(),ccity:'',hours:'',num:1},o);
  if(!GEN.v){GEN.tel='';GEN.v=2;}if(GEN.ta==='A3')GEN.ta='A1';   /* 4.35: телефон не подставляется из профиля; шаблон 3 убран */
  return GEN;}
const genSave=()=>LSset('klapp-gen',GEN);
const genTr=()=>(((D.edu||{}).tr)||[]).find(t=>t.id===GEN.tr)||(((D.edu||{}).tr)||[])[0]||{id:'',n:''};
const genReg=(cert)=>{const t=genTr(),d=GEN_TR[t.id]||[t.r||'',t.r||''];return (GEN.reg&&!cert?GEN.reg:'')||d[cert?0:1];};
const GEN_IMC={};
function genImg(src){if(!src)return Promise.resolve(null);if(GEN_IMC[src])return GEN_IMC[src];return GEN_IMC[src]=new Promise(ok=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>ok(null);im.src=src;});}
const gI=k=>genImg((((D.img||{}).gen)||{})[k]);
const trI=id=>genImg((((D.img||{}).trainers)||{})[id]);
const MON=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],WD=['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'];
const gDate=s=>{if(!s||!/^\d{4}-\d{2}-\d{2}/.test(s))return {long:'',short:'',wd:'',year:new Date().getFullYear(),full:'',num:''};const d=pD(s);return {long:d.getDate()+' '+MON[d.getMonth()],short:String(d.getDate()).padStart(2,'0')+'.'+String(d.getMonth()+1).padStart(2,'0'),wd:WD[d.getDay()],year:d.getFullYear(),full:d.getDate()+' '+MON[d.getMonth()]+' '+d.getFullYear()+' г.',num:String(d.getDate()).padStart(2,'0')+'.'+String(d.getMonth()+1).padStart(2,'0')+'.'+d.getFullYear()};};
const genFem=n=>{const w=String(n||'').trim().toLowerCase().split(/\s+/);if(!w[0])return null;if(w.some(x=>/(ова|ева|ёва|ина|ына|ская|цкая|ая)$/.test(x)))return true;if(w.some(x=>/(ов|ев|ёв|ин|ын|ский|цкий|ий)$/.test(x)))return false;
  const f=w.find(x=>/^[а-яё]{3,}$/.test(x));if(!f)return null;return /[ая]$/.test(f)&&!/^(никита|илья|фома|лука|савва|кузьма)$/.test(f)?true:/[бвгджзклмнпрстфхцчшщйь]$/.test(f)?false:null;};
/* ---- рисование ---- */
async function genDraw(tpl,o){await fontsReady();o=o||{};
  const post=tpl==='A8',cert=tpl[0]==='C',W=cert?1240:1080,H=cert?1754:post?1350:1920;
  const c=document.createElement('canvas'),x=c.getContext('2d');shSize(c,x,W,H);
  const RED='#FF4438',INK='#111111';
  const LSx=v=>{try{x.letterSpacing=v;}catch(e){}};
  const setF=(f,ls)=>{x.font=f;LSx(ls||'0px');};
  const wrap=(t,f,w,ls)=>{setF(f,ls);const out=[];String(t||'').split('\n').forEach(par=>{let line='';glueShort(par.split(/\s+/).filter(Boolean)).forEach(word=>{const tr=line?line+' '+word:word;if(x.measureText(tr).width<=w||!line)line=tr;else{out.push(line);line=word;}});if(line)out.push(line);});return out;};
  /* текст с переносом: целиком, без «…» — при нехватке места кегль уменьшается */
  const T=(t,f,col,X,Y,w,lh,op={})=>{t=String(t||'');if(op.up)t=t.toUpperCase();const m=f.match(/^(\S+) ([\d.]+)px (.+)$/);let sz=+m[2],ls=op.ls?op.ls*sz+'px':'0px',L=wrap(t,f,w,ls),k=1;
    while(op.max&&L.length>op.max&&k>0.55){k*=0.94;sz=Math.round(+m[2]*k);ls=op.ls?op.ls*sz+'px':'0px';L=wrap(t,m[1]+' '+sz+'px '+m[3],w,ls);}
    const ff=m[1]+' '+sz+'px '+m[3],l2=Math.round(lh*sz/+m[2]);setF(ff,ls);x.textAlign=op.al||'left';
    L.forEach((l,i)=>{x.fillStyle=op.colOf?op.colOf(i,L.length)||col:col;const ax=op.al==='right'?X+w:op.al==='center'?X+w/2:X;x.fillText(l,ax,Y+sz*0.82+i*l2);});x.textAlign='left';LSx('0px');return L.length*l2;};
  const mono=(t,sz,col,X,Y,op={})=>{setF(`${op.w||400} ${sz}px "Roboto Mono"`,(op.ls!=null?op.ls:0.18)*sz+'px');x.fillStyle=col;x.textAlign=op.al||'left';x.fillText(String(t).toUpperCase(),X,Y);x.textAlign='left';LSx('0px');};
  const box=(X,Y,w,h,col)=>{x.fillStyle=col;x.fillRect(X,Y,w,h);};
  const rr=(X,Y,w,h,r)=>{x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath();};
  const cover=(im,X,Y,w,h,fx,fy)=>{if(!im)return;fx=fx==null?.5:fx;fy=fy==null?.35:fy;const k=Math.max(w/im.width,h/im.height),sw=w/k,sh=h/k;x.drawImage(im,(im.width-sw)*fx,(im.height-sh)*fy,sw,sh,X,Y,w,h);};
  const circ=(im,cx,cy,r,ring,fy)=>{x.save();x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.clip();if(im)cover(im,cx-r,cy-r,2*r,2*r,.5,fy==null?.12:fy);else{x.fillStyle='#ddd';x.fill();}x.restore();if(ring){x.strokeStyle=ring[0];x.lineWidth=ring[1];x.beginPath();x.arc(cx,cy,r+ring[1]/2,0,Math.PI*2);x.stroke();}};
  const pic=(im,X,Y,w)=>{if(!im)return 0;const h=w*im.height/im.width;x.drawImage(im,X,Y,w,h);return h;};
  const shadow=(on)=>{x.shadowColor=on?'rgba(0,0,0,.12)':'transparent';x.shadowBlur=on?50:0;x.shadowOffsetY=on?20:0;};
  const bar=(bg,fg,h)=>{h=h||56;box(0,H-h,W,h,bg);mono('BEAUTY ALLIANCE',cert?18:22,fg,W/2,H-h/2+(cert?7:8),{al:'center',ls:0.5});};
  const G=genState(),tr=genTr(),d=gDate(G.date),time=G.t1&&G.t2?G.t1+'—'+G.t2:(G.t1||''),city=G.city||'',title=G.title||'',J=(...a)=>a.filter(Boolean).join(' · '),reg=genReg(false);
  const [logo,logow,face,trp]=await Promise.all([gI('logo'),gI('logow'),gI('face'+(+G.face||1)),trI(tr.id)]);
  x.fillStyle='#fff';x.fillRect(0,0,W,H);x.textBaseline='alphabetic';
  if(tpl==='A1'){box(0,0,560,1010,RED);mono(J(city,'семинар'),22,'#fff',66,96);T(title,'600 52px Jost','#fff',66,130,470,54,{up:1,max:6});
    pic(logo,600,60,330);x.save();x.translate(1046,70);x.rotate(Math.PI/2);mono('klapprussia.ru',20,INK,0,0,{ls:0.12});x.restore();
    cover(face,80,350,842,900,.5,.25);
    box(680,860,400,200,RED);T(d.long,'600 52px Jost','#fff',720,890,340,54,{up:1,max:1});T(time,'300 44px Jost','#fff',720,966,340,48,{max:1});
    if(city||G.addr||G.tel){shadow(1);box(160,1170,700,280,'#fff');shadow(0);let iy=1206;if(city){T('г. '+city,'600 34px Jost',INK,204,iy,612,40,{max:1});iy+=46;}if(G.addr)T(G.addr,'400 26px Jost','#555',204,iy,612,32,{max:2});
    if(G.tel){if(city||G.addr)box(204,1320,612,1,'#ddd');T('Запись\nпо телефону','400 24px Jost','#555',204,1346,250,30);T(G.tel,'600 40px Jost',INK,420,1360,396,44,{al:'right',max:1});}}
    x.save();x.beginPath();x.rect(80,1500,250,300);x.clip();cover(trp,80,1500,250,300,.5,.05);x.restore();
    mono('спикер',20,RED,370,1560);T(tr.n,'600 40px Jost',INK,370,1580,640,46,{max:1});T(reg,'400 26px Jost','#555',370,1640,600,34,{max:4});bar(RED,'#fff');}
  else if(tpl==='A2'){pic(logo,70,64,240);mono(J('семинар',city),20,'#888',1010,100,{al:'right'});
    setF('300 250px "Roboto Mono"',(-0.06*250)+'px');x.fillStyle=RED;x.fillText(d.short,62,470);LSx('0px');mono(J(d.wd,time),24,INK,78,524);
    T(title,'300 92px Jost',INK,70,575,940,96,{max:3});cover(face,0,930,1080,990,.5,.3);
    const PY=1920-110-200;box(70,PY,940,200,'#fff');circ(trp,70+34+60,PY+100,60);T(tr.n,'500 30px Jost',INK,250,PY+44,440,36,{max:1});T(reg,'400 21px Jost','#666',250,PY+86,440,27,{max:3});
    if(G.tel)mono('запись',16,'#888',976,PY+76,{al:'right'});T(G.tel,'600 30px Jost',INK,700,PY+92,276,36,{al:'right',max:1});bar(RED,'#fff');}
  else if(tpl==='A3'){box(0,0,W,H,RED);pic(logow,70,64,260);mono(J('семинар',city),24,'#fff',74,320);T(title,'600 96px Jost','#fff',70,345,940,94,{up:1,max:3});
    circ(face,540,1110,384,['#fff',6],.25);
    x.save();x.translate(885,1465);x.rotate(-0.17);x.fillStyle=INK;x.beginPath();x.arc(0,0,125,0,Math.PI*2);x.fill();const dd=G.date?pD(G.date):null;
    setF('600 58px Jost');x.fillStyle='#fff';x.textAlign='center';if(dd){x.fillText(String(dd.getDate()),0,-14);setF('400 30px Jost');x.fillText(MON[dd.getMonth()],0,24);}x.textAlign='left';mono(time.replace('—','–'),18,'#fff',0,60,{al:'center',ls:0.05});x.restore();
    x.fillStyle='#fff';rr(70,1600,940,170,85);x.fill();circ(trp,155,1685,65);mono('спикер',16,RED,240,1662);T(tr.n,'500 32px Jost',INK,240,1672,380,38,{max:1});
    T(G.tel,'600 30px Jost',INK,640,1650,330,36,{al:'right',max:1});T(G.addr,'400 19px Jost','#666',600,1694,370,24,{al:'right',max:2});bar('#fff',RED);}
  else if(tpl==='A4'){box(0,0,W,H,'#f2efea');cover(face,0,0,1080,1100,.5,.25);pic(logow,70,64,240);
    shadow(1);x.fillStyle='#fff';rr(60,820,960,960,36);x.fill();shadow(0);mono('приглашение на семинар',20,RED,120,900);T(title,'300 78px Jost',INK,120,925,840,82,{max:4});
    x.setLineDash([12,10]);x.strokeStyle='#ddd';x.lineWidth=3;x.beginPath();x.moveTo(90,1290);x.lineTo(990,1290);x.stroke();x.setLineDash([]);
    x.fillStyle='#f2efea';x.beginPath();x.arc(60,1290,30,0,Math.PI*2);x.arc(1020,1290,30,0,Math.PI*2);x.fill();
    [['дата',d.long],['время',time],['город',city],['запись',G.tel]].filter(a=>a[1]).forEach(([l,v],i)=>{const X=120+(i%2)*450,Y=1350+Math.floor(i/2)*120;mono(l,16,'#888',X,Y);T(v,'500 '+(i===3?34:40)+'px Jost',INK,X,Y+12,420,46,{max:1});});
    circ(trp,175,1675,55);T(tr.n,'500 30px Jost',INK,250,1636,720,36,{max:1});T(reg,'400 20px Jost','#666',250,1676,720,26,{max:2});bar(RED,'#fff');}
  else if(tpl==='A5'){box(0,0,W,H,'#121212');const g=x.createRadialGradient(756,864,10,756,864,640);g.addColorStop(0,'rgba(255,68,56,.45)');g.addColorStop(1,'rgba(255,68,56,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
    pic(logow,70,64,240);x.save();x.globalAlpha=.85;x.globalCompositeOperation='screen';cover(face,260,240,900,1050,.5,.25);x.restore();
    const fd=x.createLinearGradient(0,980,0,1290);fd.addColorStop(0,'rgba(18,18,18,0)');fd.addColorStop(1,'rgba(18,18,18,1)');x.fillStyle=fd;x.fillRect(0,980,W,320);
    mono(J(city,d.long,time),22,'#FF8A7F',74,1176,{ls:0.12});T(title,'300 100px Jost','#fff',70,1200,940,100,{max:3,colOf:(i,n)=>i===n-1?RED:'#fff'});
    x.strokeStyle='#333';x.lineWidth=2;rr(70,1590,940,146,73);x.stroke();circ(trp,145,1663,55);T(tr.n,'500 30px Jost','#fff',230,1622,420,36,{max:1});T('спикер · '+reg,'400 20px Jost','#aaa',230,1662,420,26,{max:2});
    T(G.tel,'600 30px Jost','#fff',660,1645,316,36,{al:'right',max:1});bar(RED,'#fff');}
  else if(tpl==='A6'){x.save();x.beginPath();x.rect(320,0,760,1140);x.clip();cover(trp,320,0,760,1140,.5,.08);x.restore();box(0,0,420,1140,RED);pic(logow,60,64,220);
    x.save();x.translate(128,1090);x.rotate(-Math.PI/2);T(d.long,'600 64px Jost','#fff',0,-64,700,66,{up:1,max:1});x.restore();
setF('400 26px "Roboto Mono"');x.fillStyle='#fff';[G.t1,'—',G.t2].forEach((s,i)=>x.fillText(s||'',180,800+i*42));
    mono(J('семинар',city),20,RED,70,1236);let y=1250+T(title,'600 76px Jost',INK,70,1250,940,78,{up:1,max:3})+26;
    y+=T([tr.n,reg].filter(Boolean).join(' — '),'400 28px Jost','#444',70,y,940,36,{max:2})+36;box(70,y,940,2,INK);
    T(G.addr,'400 24px Jost','#555',70,y+30,520,30,{max:2});T(G.tel,'600 34px Jost',INK,560,y+26,450,40,{al:'right',max:1});bar(RED,'#fff');}
  else if(tpl==='A7'){pic(logo,70,64,220);mono('семинар · '+d.year,18,INK,1010,110,{al:'right'});box(70,250,940,2,INK);
    T(title,'600 96px Jost',INK,70,282,940,96,{up:1,max:4,colOf:(i)=>i===1?RED:INK});cover(face,70,680,600,760,.5,.25);
    let y=680;[['город',city,40],['дата',d.long,40],['время',time,36],['запись',G.tel,28]].filter(a=>a[1]).forEach(([l,v,s])=>{box(700,y,310,2,INK);mono(l,16,'#888',700,y+34);y+=48+T(v,'500 '+s+'px Jost',INK,700,y+44,310,s+6,{max:2})+26;});
    if(G.addr){box(700,y,310,10,RED);const ah=T(G.addr,'400 20px Jost','#fff',720,y+18,270,26,{max:4});x.fillStyle=RED;x.fillRect(700,y,310,ah+36);T(G.addr,'400 20px Jost','#fff',720,y+18,270,26,{max:4});}
    box(70,1490,940,2,INK);x.save();x.beginPath();x.rect(70,1520,200,240);x.clip();cover(trp,70,1520,200,240,.5,.05);x.restore();
    mono('спикер',16,'#888',300,1556);T(tr.n,'600 42px Jost',INK,300,1572,710,48,{max:1});T(reg,'400 24px Jost','#555',300,1632,700,32,{max:4});bar(RED,'#fff');}
  else if(tpl==='A8'){cover(face,0,0,620,1294,.5,.3);box(560,0,520,1294,RED);pic(logow,616,64,200);mono(J(city,'семинар'),18,'#fff',616,236);
    let y=256+T(title,'600 44px Jost','#fff',616,256,420,47,{up:1,max:6})+60;y+=T(d.long,'600 46px Jost','#fff',616,y,420,50,{up:1,max:1});T(time,'300 40px Jost','#fff',616,y+4,420,46,{max:1});
    circ(trp,664,1186,48,['#fff',3]);T(tr.n,'500 26px Jost','#fff',730,1150,320,32,{max:1});T(G.tel,'600 24px Jost','#fff',730,1188,320,30,{max:1});bar(RED,'#fff');}
  else{ /* сертификаты */
    const nm=o.name!=null?o.name:(String(G.names||'').split('\n').map(s=>s.trim()).filter(Boolean)[0]||''),fem=genFem(nm),done=fem===true?'успешно прошла':fem===false?'успешно прошёл':'успешно прошёл(ла)';
    const cd=gDate(G.cdate),prog=G.prog||'',creg=genReg(true),num=o.num!=null?o.num:(+G.num||1);
    const [badges,seal,sigd,sigt]=await Promise.all([gI('badges'),gI('seal'),gI('sigdir'),gI('sig_'+tr.id)]);
    if(tpl==='C1'){box(0,0,28,H,RED);pic(logo,110,90,300);if(badges){const h=96,w=h*badges.width/badges.height;x.drawImage(badges,W-100-w,110,w,h);}
      setF('600 120px Jost','1px');x.fillStyle=INK;x.fillText('СЕРТИФИКАТ',106,500);LSx('0px');mono('подтверждает, что',20,'#888',114,578);
      T(nm,'300 64px Jost',INK,110,610,940,70,{max:1});box(110,712,940,2,INK);mono(done+' обучение по программе',20,'#888',114,778);
      T(prog,'600 56px Jost',RED,110,808,980,62,{up:1,max:4});
      T(tr.n,'600 30px Jost',INK,110,1130,520,36,{max:1});T(creg,'400 22px Jost','#555',110,1172,520,30,{max:4});if(sigt){const h=130;x.drawImage(sigt,640,1110,h*sigt.width/sigt.height,h);}
      T(GEN_DIR[0],'600 30px Jost',INK,110,1340,520,36,{max:1});T(GEN_DIR[1],'400 22px Jost','#555',110,1382,520,30,{max:2});if(sigd){const h=130;x.drawImage(sigd,600,1310,h*sigd.width/sigd.height,h);}
      if(seal)x.drawImage(seal,700,1250,240,240*seal.height/seal.width);
      T(cd.full,'400 28px Jost',INK,840,1470,300,34,{al:'right',max:1});T(G.ccity?'г. '+G.ccity:'','400 24px Jost','#555',840,1512,300,30,{al:'right',max:1});
      T('ООО «Бьюти Альянс» — эксклюзивный дистрибьютор KLAPP в России','400 20px Jost','#555',110,1600,760,26,{max:1});T('klapprussia.ru','400 20px Jost','#555',900,1600,240,26,{al:'right'});
      if(num)mono('№ '+String(num).padStart(4,'0')+' / '+cd.year,16,'#aaa',1140,90,{al:'right'});bar(RED,'#fff',44);}
    else{x.strokeStyle=INK;x.lineWidth=2;x.strokeRect(50,50,W-100,H-100);box(50,50,W-100,420,RED);pic(logow,130,110,260);mono('№ '+String(num||0).padStart(4,'0')+' / '+cd.year,20,'#fff',1110,140,{al:'right'});
      setF('300 130px Jost','2px');x.fillStyle='#fff';x.fillText('Сертификат',126,400);LSx('0px');
      mono('выдан'+(fem===true?'а':fem===false?'':'(а)'),20,'#888',130,580);T(nm,'500 70px Jost',INK,130,600,980,78,{max:1});mono('за обучение по программе',20,'#888',130,760);
      T(prog,'300 60px Jost',INK,130,785,980,66,{max:3});
      const cols=[['дата',cd.num],['город',G.ccity||''],['часов',G.hours||'']].filter(a=>a[1]);if(cols.length)box(130,1010,980,2,INK);cols.forEach(([l,v],i)=>{const X=130+i*327;mono(l,16,'#888',X,1056);T(v,'400 30px Jost',INK,X,1070,300,36,{max:1});});
      [[sigt,tr.n,creg,130],[sigd,GEN_DIR[0],GEN_DIR[1].replace('Исполнительный','исполнительный'),650]].forEach(([sg,n,r,X])=>{if(sg){const h=120;x.drawImage(sg,X,1190,h*sg.width/sg.height,h);}box(X,1318,460,1,INK);T(n,'500 26px Jost',INK,X,1332,460,32,{max:1});T(r,'400 19px Jost','#555',X,1370,460,26,{max:4});});
      if(seal)x.drawImage(seal,820,1140,230,230*seal.height/seal.width);if(badges){const h=80;x.drawImage(badges,130,H-150-h,h*badges.width/badges.height,h);}
      T('ООО «Бьюти Альянс»\nэксклюзивный дистрибьютор KLAPP в России · klapprussia.ru','400 19px Jost','#555',560,H-210,550,26,{al:'right'});bar(RED,'#fff',44);}}
  return c;}
/* многостраничный PDF (сертификаты на всех участников одним файлом) */
function genPdf(cs){const enc=s=>{const a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i)&255;return a;};
  const parts=[];let len=0;const offs=[];const push=s=>{const a=typeof s==='string'?enc(s):s;parts.push(a);len+=a.length;};const obj=(n,body)=>{offs[n]=len;push(n+' 0 obj\n');body();push('\nendobj\n');};
  const n=cs.length,W=595;push('%PDF-1.4\n');obj(1,()=>push('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2,()=>push(`<< /Type /Pages /Kids [${cs.map((_,i)=>(3+i*3)+' 0 R').join(' ')}] /Count ${n} >>`));
  cs.forEach((c,i)=>{const p=3+i*3,H=Math.round(c.height*W/c.width),jpg=atob(c.toDataURL('image/jpeg',0.92).split(',')[1]),cmd=`q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
    obj(p,()=>push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${p+1} 0 R >> >> /Contents ${p+2} 0 R >>`));
    obj(p+1,()=>{push(`<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`);push(enc(jpg));push('\nendstream');});
    obj(p+2,()=>push(`<< /Length ${cmd.length} >>\nstream\n${cmd}\nendstream`));});
  const N=3+n*3,xref=len;push('xref\n0 '+N+'\n0000000000 65535 f \n');for(let i=1;i<N;i++)push(String(offs[i]).padStart(10,'0')+' 00000 n \n');
  push(`trailer\n<< /Size ${N} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);const out=new Uint8Array(len);let o=0;parts.forEach(p=>{out.set(p,o);o+=p.length;});return out;}
/* ---- экран ---- */
VIEWS.gen=function(s){setTop(genNoCert()?'Анонсы':'Анонсы и сертификаты',true);{let r='';try{r=accRole();}catch(e){}const g=genState();if(r==='m'&&!g.city){g.city='Москва';if(!g.ccity)g.ccity='Москва';genSave();}if(genNoCert()&&g.kind==='cert'){g.kind='ann';genSave();}}setTimeout(genPreview,30);if(!genOk())return '<p class="empty">Раздел открыт тренерам, менеджерам, партнёрам и бренд-менеджерам.</p>';const G=genState(),ann=G.kind!=='cert',tp=ann?G.ta:G.tc;
  const sem=((D.edu||{}).sem||[]).map(x=>x.t),trs=((D.edu||{}).tr||[]);
  const selT=(id,v)=>`<select id="${id}" class="genin">${sem.map(t=>`<option ${t===v?'selected':''}>${esc(t)}</option>`).join('')}<option value="__own" ${v&&!sem.includes(v)?'selected':''}>Своё название…</option></select>${v&&!sem.includes(v)?`<input id="${id}-own" class="genin" value="${esc(v)}" maxlength="90" placeholder="Название">`:''}`;
  const fi=(lab,html)=>`<label class="vf gvf"><span>${lab}</span>${html}</label>`;
  return `${genNoCert()?'':`<div class="seg gensw" role="tablist"><button role="tab" aria-selected="${ann}" data-genk="ann">Анонс семинара</button><button role="tab" aria-selected="${!ann}" data-genk="cert">Сертификат</button></div>`}
   <div class="gentp noswipe">${GEN_T.filter(t=>(t[0][0]==='A')===ann).map(([k,n,dsc],i)=>`<button data-gent="${k}" aria-pressed="${tp===k}" title="${esc(dsc)}"><span>${esc(n)}</span><small>${esc(dsc)}</small></button>`).join('')}</div>
   <div class="genpv" id="genpv"><span>Готовлю превью…</span></div>
   <div class="genf">
   ${ann?`${fi('Название семинара',selT('gf-title',G.title))}
    <div class="g2">${fi('Город',`<input id="gf-city" class="genin" value="${esc(G.city)}" maxlength="40" placeholder="Например: Тюмень">`)}${fi('Дата',`<input id="gf-date" class="genin" type="date" value="${esc(G.date)}">`)}</div>
    <div class="g2">${fi('Начало',`<input id="gf-t1" class="genin" type="time" value="${esc(G.t1)}">`)}${fi('Окончание',`<input id="gf-t2" class="genin" type="time" value="${esc(G.t2)}">`)}</div>
    ${fi('Адрес',`<input id="gf-addr" class="genin" value="${esc(G.addr)}" maxlength="90">`)}${fi('Телефон для записи',`<input id="gf-tel" class="genin" type="tel" value="${esc(G.tel)}" maxlength="30">`)}`
   :`${fi('Участники — по одному на строку',`<textarea id="gf-names" class="genin" rows="4" placeholder="Анна Иванова&#10;Мария Петрова">${esc(G.names)}</textarea>`)}
    ${fi('Программа',selT('gf-prog',G.prog))}
    <div class="g2">${fi('Дата',`<input id="gf-cdate" class="genin" type="date" value="${esc(G.cdate)}">`)}${fi('Город',`<input id="gf-ccity" class="genin" value="${esc(G.ccity)}" maxlength="40">`)}</div>
    <div class="g2">${fi('Часов · по желанию',`<input id="gf-hours" class="genin" inputmode="numeric" value="${esc(G.hours)}" maxlength="4">`)}${fi('Номер первого',`<input id="gf-num" class="genin" type="number" min="1" value="${esc(G.num)}">`)}</div>`}
   ${fi('Тренер',`<select id="gf-tr" class="genin">${trs.map(t=>`<option value="${esc(t.id)}" ${t.id===G.tr?'selected':''}>${esc(t.n)}</option>`).join('')}</select>`)}
   ${ann?fi('Регалии на анонсе',`<input id="gf-reg" class="genin" value="${esc(G.reg||genReg(false))}" maxlength="140">`):''}
   ${ann&&tp!=='A6'?`<div class="gvf"><span>Фото</span><div class="genfaces">${[1,2,3,4,5,6,7,8].map(i=>`<button data-genface="${i}" aria-pressed="${+G.face===i}" aria-label="Фото ${i}"><img src="${esc((((D.img||{}).gen)||{})['face'+i]||'')}" alt=""></button>`).join('')}</div></div>`:''}
   </div>
   <div class="cbtns"><button class="btn red" data-gengo="png">Картинка (PNG)</button><button class="btn ghost" data-gengo="pdf">${ann?'PDF':'PDF — все участники'}</button></div>
   <p class="snote" style="padding:0 20px 20px">Подвала с контактами нет — только плашка BEAUTY ALLIANCE. ${ann?'Сторис 1080×1920, вариант 8 — пост 4:5.':'Сертификат A4; печать и подписи — как на бланке.'}</p>`;};
function genRead(){const G=genState(),v=id=>{const e=$('#'+id);return e?e.value:null;},set=(k,id)=>{const val=v(id);if(val!=null)G[k]=val.trim?val.trim():val;};
  const own=(k,id)=>{const s=v(id);if(s==null)return;if(s==='__own'){const o=v(id+'-own');G[k]=o!=null?o.trim():'';}else G[k]=s;};
  own('title','gf-title');own('prog','gf-prog');[['city','gf-city'],['date','gf-date'],['t1','gf-t1'],['t2','gf-t2'],['addr','gf-addr'],['tel','gf-tel'],['names','gf-names'],['cdate','gf-cdate'],['ccity','gf-ccity'],['hours','gf-hours'],['num','gf-num'],['reg','gf-reg']].forEach(([k,id])=>set(k,id));
  const t=v('gf-tr');if(t!=null&&t!==G.tr){G.tr=t;G.reg='';const r=$('#gf-reg');if(r)r.value=genReg(false);}genSave();}
async function genPreview(){const box=$('#genpv');if(!box)return;const n=genPreview.n=(genPreview.n||0)+1;const G=genState(),tp=G.kind==='cert'?G.tc:G.ta;const c=await genDraw(tp);if(n!==genPreview.n||!$('#genpv'))return;
  box.className='genpv '+(tp[0]==='C'?'gc':tp==='A8'?'gp':'gs');box.innerHTML=`<img src="${c.toDataURL('image/jpeg',0.82)}" alt="Превью">`;}
async function genGo(fmt){genRead();const G=genState(),cert=G.kind==='cert',tp=cert?G.tc:G.ta,t=(cert?G.prog:G.title)||'KLAPP',file=(cert?'KLAPP-sertifikat-':'KLAPP-anons-')+(gDate(cert?G.cdate:G.date).short||todayS().slice(5)).replace(/[.]/g,'-');
  try{statEv('генератор',(cert?'сертификат ':'анонс ')+tp+' · '+fmt);}catch(e){}toast('Готовлю файл…');
  if(cert){const names=String(G.names||'').split('\n').map(s=>s.trim()).filter(Boolean);const L=names.length?names:[''];const start=+G.num||1;
    if(fmt==='pdf'){const cs=[];for(let i=0;i<L.length;i++)cs.push(await genDraw(tp,{name:L[i]||'',num:start+i}));G.num=start+L.length;genSave();
      await shareFile(file+'.pdf','application/pdf',b64(genPdf(cs)),t);render(false);return;}
    const c=await genDraw(tp,{name:L[0]||'',num:start});await shareFile(file+'.png','image/png',c.toDataURL('image/png').split(',')[1],t);return;}
  const c=await genDraw(tp);if(fmt==='pdf')await shareFile(file+'.pdf','application/pdf',b64(genPdf([c])),t);else await shareFile(file+'.png','image/png',c.toDataURL('image/png').split(',')[1],t);}
function genClick(d){
  if(d.genset){genState().kind=d.genset==='cert'&&!genNoCert()?'cert':'ann';genSave();go({view:'gen'});return true;}
  if('genopen' in d){go({view:'gen'});return true;}
  if(d.genk){genRead();genState().kind=d.genk;genSave();render(false);setTimeout(genPreview,30);return true;}
  if(d.gent){genRead();const G=genState(),was=(d.gent[0]==='C'?G.tc:G.ta);if(d.gent[0]==='C')G.tc=d.gent;else G.ta=d.gent;genSave();
    document.querySelectorAll('[data-gent]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.gent===d.gent));
    if((was==='A6')!==(d.gent==='A6')){const sc=($('.gentp')||{}).scrollLeft||0,st=($('#main')||document.scrollingElement).scrollTop;render(false);const g=$('.gentp');if(g)g.scrollLeft=sc;}   /* 4.34: лента шаблонов не прыгает к первому */
    genPreview();return true;}
  if(d.genface){genRead();genState().face=+d.genface;genSave();document.querySelectorAll('[data-genface]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.genface===d.genface));genPreview();return true;}
  if(d.gengo){genGo(d.gengo);return true;}
  return false;}
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.classList||!t.classList.contains('genin'))return;clearTimeout(genClick.t);genClick.t=setTimeout(()=>{genRead();genPreview();},400);});
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.classList||!t.classList.contains('genin'))return;if((t.id==='gf-title'||t.id==='gf-prog')&&(t.value==='__own')!==!!$('#'+t.id+'-own')){genRead();render(false);setTimeout(genPreview,30);return;}genRead();genPreview();});
const genEntry=()=>genOk()?`<button class="ocard ro" data-genopen><span class="tx"><b>${genNoCert()?'Анонсы семинаров':'Анонсы и сертификаты'}</b><span>${genNoCert()?'Афиша семинара в 8 вариантах — PNG и PDF':'Афиша семинара в 8 вариантах и сертификаты участникам — PNG и PDF'}</span></span>${I.go}</button>`:'';
{const _tr=VIEWS.trainer;if(_tr)VIEWS.trainer=function(){return genEntry()+_tr.apply(this,arguments);};}
window.__klappGen={draw:(t,o)=>genDraw(t,o),state:()=>genState(),set:o=>{Object.assign(genState(),o);genSave();},ok:genOk,pdf:cs=>genPdf(cs)};
