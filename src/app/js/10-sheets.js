/* ---------- карточки-картинки и PDF ---------- */
async function fontsReady(){try{await Promise.all(['600 60px Jost','500 40px Jost','400 30px Jost','300 30px Jost','400 40px "Roboto Mono"','300 40px "Roboto Mono"'].map(f=>Promise.all([document.fonts.load(f,'Aa'),document.fonts.load(f,'Жя')])));}catch(e){}}
function wrapLines(x,text,maxW){const words=String(text).split(/\s+/);const out=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(x.measureText(t).width>maxW&&cur){out.push(cur);cur=w;}else cur=t;}if(cur)out.push(cur);return out;}
/* 4.10: стиль бланка — по выбранному дизайну приложения (всегда светлый вариант: бланк уходит клиенту).
   «Классика» — белый лист как раньше; остальные — фон и цветные пятна дизайна, содержимое на светлой панели.
   Фирменное (красная шапка KLAPP, красные заголовки, чёрный подвал) остаётся; у обезличенного бланка — нет. */
const SHEET_LOOKS={glass:['#f6eeec','rgba(255,68,56,.42)','rgba(255,168,138,.55)','rgba(196,186,255,.50)','rgba(168,230,208,.45)'],
  aurora:['#eef0f6','rgba(120,110,255,.34)','rgba(80,200,230,.38)','rgba(255,120,170,.28)','rgba(150,240,200,.40)'],
  cloud:['#f0eee9','rgba(240,214,196,.62)','rgba(246,232,176,.58)','rgba(196,198,214,.55)','rgba(222,212,236,.50)']};
function sheetLook(){const u=typeof UIX!=='undefined'?UIX:'classic';if(!u||u==='classic')return null;
  if(u==='custom'&&window.__klappHueVars){const v=window.__klappHueVars(LS('klapp-ui-hue',345),false);if(v)return [v['--g-bg'],v['--g1'],v['--g2'],v['--g3'],v['--g4']];}
  return SHEET_LOOKS[u]||SHEET_LOOKS.glass;}
/* 4.15.4: картинки для отправки — вдвое чётче (2160 px по ширине), но не больше ~16 млн пикселей (предел холста на iPhone) */
function shSize(c,x,W,H){const k=Math.max(1,Math.min(2,Math.sqrt(16e6/(W*H))));c.width=Math.round(W*k);c.height=Math.round(H*k);x.setTransform(k,0,0,k,0,0);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';return k;}
function sheetPaint(x,W,H,L){if(!L)return false;x.fillStyle=L[0];x.fillRect(0,0,W,H);
  const B=[[.08,.06,.85,1],[.96,.24,.75,2],[.1,.62,.8,3],[.92,.92,.85,4]];
  B.forEach(([fx,fy,fr,i])=>{const cx=fx*W,cy=Math.min(fy*H,fy*2400),r=fr*W,g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,L[i]);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,W,H);});
  return true;}
const sheetRR=(x,X,Y,w,h,r)=>{x.beginPath();if(x.roundRect)x.roundRect(X,Y,w,h,r);else x.rect(X,Y,w,h);};
/* sheet: {kicker,title,sub,sections:[{h,items:[{t,s,tag}]}],foot,neutral} */
async function drawSheet(sh){
  await fontsReady();
  const sg=proSign(),SO=(typeof sigOpt==='function')?sigOpt():{ph:1,nm:1,ct:1,nk:1,off:0},PHO=(sh.foot&&sg&&sh.foot.indexOf(sg)===0&&!SO.off&&SO.ph)?await proPhotoImg():null;
  for(const sec of sh.sections) for(const it of sec.items) if(it.ph&&PH[it.ph]&&!it._ph){try{const im=new Image();im.src=PH[it.ph];await im.decode();it._ph=im;}catch(e){}}
  for(const sec of sh.sections) for(const it of sec.items) if(it.ic&&!it._img){try{const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(it.ic.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));await im.decode();it._img=im;}catch(e){}}
  const LK=sheetLook(),NT=!!sh.neutral,ACC=NT?'#1d1d1b':'#ff4438';
  const W=1080,P=LK?96:72,IW=W-2*P; const c=document.createElement('canvas'); const x=c.getContext('2d');
  const ops=[]; let y=0;
  const text=(t,font,color,lh,opts)=>{x.font=font;const ls=wrapLines(x,t,(opts&&opts.w)||IW);ls.forEach(l=>{ops.push({k:'t',t:l,f:font,c:color,y:y+lh*0.78,x:(opts&&opts.x)||P});y+=lh;});};
  y=0; ops.push({k:'hdr'}); y=NT?236:LK?268:250;
  if(sh.kicker){text(sh.kicker.toUpperCase(),'500 26px Jost',ACC,40);y+=6;}
  text(sh.title,'400 54px "Roboto Mono"','#000',68); if(sh.sub){y+=8;text(sh.sub,'300 32px Jost','#55554f',44);}
  y+=26;
  for(const s of sh.sections){ if(!s.items.length) continue; y+=24; ops.push({k:'line',y}); y+=34; text(s.h.toUpperCase(),'500 26px Jost',ACC,40); y+=6;
    s.items.forEach((it,i)=>{const y0=y; const ind=it._ph?116:it._img?84:56; ops.push({k:'dot',y:y0+22,n:it.n,img:it._img,ph:it._ph}); text(it.t,'500 34px Jost','#111',44,{x:P+ind,w:IW-ind}); if(it.s){text(it.s,'300 28px Jost','#55554f',38,{x:P+ind,w:IW-ind});} if(it.tag){text(it.tag,'400 24px "Roboto Mono"','#8a8a85',34,{x:P+ind,w:IW-ind});} if(it._img&&y<y0+70)y=y0+70; if(it._ph&&y<y0+104)y=y0+104; y+=16;});}
  /* 4.8.3: подвал — как у «Моей рекомендации»: чёрная полоса, фото в красном кольце, «Ваш косметолог», имя, контакты, приписка */
  const F=(()=>{const sg=proSign(),f=sh.foot||'',sig=!!(sg&&f.indexOf(sg)===0),note=sig?f.slice(sg.length).replace(/^[.\s]+/,''):f,has=sig&&!SO.off&&(SO.nm||SO.ct||SO.nk||!!PHO);
    const D=136,TX=P+(PHO?D+40:0),TW=W-P-TX,L=[];let ty=0;
    if(has){ty+=52;L.push({t:('Ваш '+signWho()).toUpperCase(),f:'500 19px Jost',c:NT?'#a5a49e':'#ff4438',y:ty,ls:'3px'});
      const name=SO.nm?(QZS.name||PRO.salon||'').trim():'';if(name){ty+=48;x.font='500 34px Jost';L.push({t:wrapLines(x,name,TW)[0],f:'500 34px Jost',c:'#fff',y:ty});}
      const l2=[SO.nm&&QZS.name?PRO.salon:'',SO.ct?PRO.phone:'',SO.nk?PRO.link:''].map(v=>(v||'').trim()).filter(Boolean).join('  ·  ');
      x.font='300 26px Jost';wrapLines(x,l2,TW).slice(0,2).forEach(l=>{ty+=(L.length===1?48:40);L.push({t:l,f:'300 26px Jost',c:'#c9c8c2',y:ty});});}
    if(note){x.font='300 24px Jost';wrapLines(x,note,TW).forEach((l,i)=>{ty+=i?32:(has?44:56);L.push({t:l,f:'300 24px Jost',c:'#a5a49e',y:ty});});}
    const h=Math.max(ty,PHO?40+D:0)+110;return {L,TX,D,h};})();
  y+=40; const yBody=y; ops.push({k:'foot',y}); y+=F.h;
  const HH=Math.max(1350,Math.ceil(y)); shSize(c,x,W,HH);
  {const fo=ops.find(o=>o.k==='foot');if(fo)fo.y=HH-F.h;}
  if(!sheetPaint(x,W,HH,LK)){x.fillStyle='#fff'; x.fillRect(0,0,W,HH);}
  else{const top=NT?36:214,bot=HH-F.h-24;x.save();x.shadowColor='rgba(40,30,30,.10)';x.shadowBlur=36;x.shadowOffsetY=10;x.fillStyle='rgba(255,255,255,.80)';sheetRR(x,P/2,top,W-P,bot-top,36);x.fill();x.restore();
    x.strokeStyle='rgba(255,255,255,.95)';x.lineWidth=2;sheetRR(x,P/2,top,W-P,bot-top,36);x.stroke();}
  for(const o of ops){
    if(o.k==='hdr'){const dt=new Date().toLocaleDateString(typeof LOC!=='undefined'?LOC:'ru-RU',{day:'numeric',month:'long',year:'numeric'});
      if(NT){/* обезличенный: имя косметолога или салона вместо логотипа, без цвета бренда */
        const who=(PRO.salon||QZS.name||'').trim()||_t('Рекомендации косметолога'),sub2=PRO.salon&&QZS.name?QZS.name:'';x.textAlign='left';x.fillStyle='#1d1d1b';x.font='400 44px "Roboto Mono"';x.fillText(who||'',P,(LK?96:104));
        x.font='300 24px Jost';x.fillStyle='#6b6b66';if(sub2)x.fillText(sub2,P,(LK?136:144));x.textAlign='right';x.fillText(dt,W-P,(LK?96:104));x.textAlign='left';
        x.fillStyle=LK?'rgba(29,29,27,.14)':'#e4e4e2';x.fillRect(P,(LK?170:180),IW,2);}
      else{if(LK){x.fillStyle='#ff4438';sheetRR(x,P/2,36,W-P,162,36);x.fill();}else{x.fillStyle='#ff4438';x.fillRect(0,0,W,190);}
        const hx=LK?P:P,hy=LK?16:0;x.fillStyle='#fff';x.textAlign='left';x.font='600 64px Jost';x.fillText('KLAPP',hx,112+hy);x.font='400 22px Jost';x.fillText('S K I N   C A R E   S C I E N C E',hx,152+hy);
        x.textAlign='right';x.font='300 26px Jost';x.fillText(dt,W-P,112+hy);x.textAlign='left';}}
    else if(o.k==='t'){x.font=o.f;x.fillStyle=o.c;x.fillText(o.t,o.x,o.y);}
    else if(o.k==='line'){x.fillStyle=LK?'rgba(29,29,27,.10)':'#e4e4e2';x.fillRect(P,o.y,IW,2);}
    else if(o.k==='dot'){if(o.ph){const T=o.y-24,S=96;x.fillStyle='#f2f2f0';if(x.roundRect){x.beginPath();x.roundRect(P,T,S,S,16);x.fill();}else x.fillRect(P,T,S,S);const r=Math.min((S-14)/o.ph.width,(S-14)/o.ph.height);const w=o.ph.width*r,h=o.ph.height*r;x.drawImage(o.ph,P+(S-w)/2,T+(S-h)/2,w,h);if(o.n){x.fillStyle=ACC;x.font='500 22px Jost';x.fillText(String(o.n),P+6,T+24);}}else if(o.img){x.drawImage(o.img,P,o.y-22,64,64);}else if(o.n){x.fillStyle=ACC;x.font='400 30px "Roboto Mono"';x.fillText(String(o.n),P,o.y+10);}else{x.fillStyle=ACC;x.beginPath();x.arc(P+12,o.y,7,0,Math.PI*2);x.fill();}}
    else if(o.k==='foot'){x.fillStyle='#111111';x.fillRect(0,o.y,W,HH-o.y);
      if(PHO){const cx=P+F.D/2,cy=o.y+40+F.D/2;x.save();x.beginPath();x.arc(cx,cy,F.D/2,0,Math.PI*2);x.closePath();x.clip();const k=Math.max(F.D/PHO.width,F.D/PHO.height);x.drawImage(PHO,cx-PHO.width*k/2,cy-PHO.height*k/2,PHO.width*k,PHO.height*k);x.restore();x.strokeStyle=NT?'#ffffff':'#ff4438';x.lineWidth=3;x.beginPath();x.arc(cx,cy,F.D/2+6,0,Math.PI*2);x.stroke();}
      F.L.forEach(l=>{x.font=l.f;x.fillStyle=l.c;try{x.letterSpacing=l.ls||'0px';}catch(e){}x.fillText(l.t,F.TX,o.y+l.y);});try{x.letterSpacing='0px';}catch(e){}
      {const tg=accTag();if(tg){x.font='300 16px Jost';x.fillStyle='#6a6a64';x.fillText('KLAPP Pro · '+tg,P,HH-14);}}
      if(!NT){x.fillStyle='#ff4438';x.font='400 24px Jost';x.fillText('У вашей кожи много талантов. Мы раскроем их.',P,HH-44);
      x.fillStyle='#8a8a84';x.font='500 20px Jost';x.textAlign='right';try{x.letterSpacing='4px';}catch(e){}x.fillText('KLAPP',W-P,HH-44);x.textAlign='left';try{x.letterSpacing='0px';}catch(e){}}}
  }
  return c;
}

