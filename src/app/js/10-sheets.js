/* ---------- карточки-картинки и PDF ---------- */
async function fontsReady(){try{await Promise.all(['600 60px Jost','500 40px Jost','400 30px Jost','300 30px Jost','400 40px "Roboto Mono"','300 40px "Roboto Mono"'].map(f=>Promise.all([document.fonts.load(f,'Aa'),document.fonts.load(f,'Жя')])));}catch(e){}}
/* 4.41: висячие предлоги — короткое слово (в, к, с, на, за, для…) не остаётся в конце строки, а переносится вместе со следующим */
const SHORTW=/^[«("„]?(?:[а-яё]{1,2}|для|без|под|над|при|про|через|из-за|из-под)$/i;
function glueShort(ws){const o=[];for(let i=0;i<ws.length;i++){if(i<ws.length-1&&SHORTW.test(ws[i])){ws[i+1]=ws[i]+' '+ws[i+1];continue;}o.push(ws[i]);}return o;}
function wrapLines(x,text,maxW){const words=glueShort(String(text).split(/\s+/).filter(Boolean));const out=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(x.measureText(t).width>maxW&&cur){out.push(cur);cur=w;}else cur=t;}if(cur)out.push(cur);return out;}
/* 4.10: стиль бланка — по выбранному дизайну приложения (всегда светлый вариант: бланк уходит клиенту).
   «Классика» — белый лист как раньше; остальные — фон и цветные пятна дизайна, содержимое на светлой панели.
   Фирменное (красная шапка KLAPP, красные заголовки, чёрный подвал) остаётся; у обезличенного бланка — нет. */
const SHEET_LOOKS={glass:['#f6eeec','rgba(255,68,56,.42)','rgba(255,168,138,.55)','rgba(196,186,255,.50)','rgba(168,230,208,.45)'],
  aurora:['#eef0f6','rgba(120,110,255,.34)','rgba(80,200,230,.38)','rgba(255,120,170,.28)','rgba(150,240,200,.40)'],
  cloud:['#f0eee9','rgba(240,214,196,.62)','rgba(246,232,176,.58)','rgba(196,198,214,.55)','rgba(222,212,236,.50)'],
  frost:['#eef4f8','rgba(150,195,230,.50)','rgba(255,255,255,.80)','rgba(185,205,225,.55)','rgba(232,68,58,.16)'],
  cherry:['#f7edee','rgba(210,32,58,.30)','rgba(120,40,50,.22)','rgba(240,170,180,.45)','rgba(150,95,80,.22)']};
function sheetLook(){const u=typeof UIX!=='undefined'?UIX:'classic';if(!u||u==='classic')return null;
  if(u==='custom'&&window.__klappHueVars){const v=window.__klappHueVars(LS('klapp-ui-hue',345),false);if(v)return [v['--g-bg'],v['--g1'],v['--g2'],v['--g3'],v['--g4']];}
  return SHEET_LOOKS[u]||SHEET_LOOKS.glass;}
/* 4.15.4: картинки для отправки — вдвое чётче (2160 px по ширине), но не больше ~16 млн пикселей (предел холста на iPhone) */
function shSize(c,x,W,H){const k=Math.max(1,Math.min(2,Math.sqrt(16e6/(W*H))));c.width=Math.round(W*k);c.height=Math.round(H*k);x.setTransform(k,0,0,k,0,0);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';return k;}
function sheetPaint(x,W,H,L){if(!L)return false;x.fillStyle=L[0];x.fillRect(0,0,W,H);
  const B=[[.08,.06,.85,1],[.96,.24,.75,2],[.1,.62,.8,3],[.92,.92,.85,4]];
  B.forEach(([fx,fy,fr,i])=>{const cx=fx*W,cy=Math.min(fy*H,fy*2400),r=fr*W,g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,L[i]);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,W,H);});
  return true;}
/* 4.41: документы из Кабинета и схемы (итоги визита, назначение, схема, протокол) — три стиля; тема приложения на бланк больше не влияет. «Моя рекомендация» и сторис — свои стили, без изменений */
const DOC_ST={official:{n:'Официальный',sb:'Белый, красная шапка KLAPP'},clinic:{n:'Клиника',sb:'Строгий, светлый'},cream:{n:'Крем',sb:'Тёплая бумага'}};
const docStyle=()=>{const v=LS('klapp-doc',null);return DOC_ST[v]?v:'official';};
function setDocStyle(v){if(DOC_ST[v])LSset('klapp-doc',v);}
const docSeg=(cur)=>`<div class="fsz stsg" role="group" aria-label="Стиль">${Object.keys(DOC_ST).map(k=>`<button data-docst="${k}" aria-pressed="${(cur||docStyle())===k}"><i class="stdot dst-${k}" aria-hidden="true"></i>${DOC_ST[k].n}</button>`).join('')}</div>`;
function docLook(st){
  if(st==='clinic')return {id:st,panel:1,bg:'#f3f5f5',card:'#ffffff',edge:'#e1e6e6',acc:'#4a5658',hf:'500 24px "Roboto Mono"',ink:'#1d2527',grey:'#5d6869',mute:'#8b9495',line:'#e1e6e6',hdr:'mono',
    foot:{bg:'#ffffff',top:'#e1e6e6',who:'#4a5658',name:'#1d2527',sub:'#5d6869',note:'#8b9495',ring:'#ff4438',tag:'#8b9495',slog:'#4a5658',brand:'#ff4438'}};
  if(st==='cream')return {id:st,panel:1,bg:'#f3ece3',card:'#fbf8f3',edge:'#e6dacb',acc:'#8a6f58',hf:'500 26px Jost',ink:'#1d1d1b',grey:'#665d55',mute:'#958a7f',line:'#e6dacb',hdr:'cream',
    foot:{bg:'#1d1d1b',who:'#d9b99b',name:'#fff',sub:'#d8cfc4',note:'#a99d90',ring:'#d9b99b',tag:'#8a8076',slog:'#d9b99b',brand:'#a99d90'}};
  return {id:'official',panel:0,bg:'#ffffff',acc:'#ff4438',hf:'500 26px Jost',ink:'#111111',grey:'#55554f',mute:'#8a8a85',line:'#e4e4e2',hdr:'red',
    foot:{bg:'#111111',who:'#ff4438',name:'#fff',sub:'#c9c8c2',note:'#a5a49e',ring:'#ff4438',tag:'#6a6a64',slog:'#ff4438',brand:'#8a8a84'}};}
const sheetRR=(x,X,Y,w,h,r)=>{x.beginPath();if(x.roundRect)x.roundRect(X,Y,w,h,r);else x.rect(X,Y,w,h);};
/* sheet: {kicker,title,sub,sections:[{h,items:[{t,s,tag}]}],foot,neutral}; raw — сохранённый свободный текст итогов визита */
async function drawSheet(sh){
  await fontsReady();
  const sg=proSign(),SO=(typeof sigOpt==='function')?sigOpt():{ph:1,nm:1,ct:1,nk:1,off:0},PHO=(sh.foot&&sg&&sh.foot.indexOf(sg)===0&&!SO.off&&SO.ph)?await proPhotoImg():null;
  for(const sec of sh.sections||[]) for(const it of sec.items) if(it.ph&&PH[it.ph]&&!it._ph){try{const im=new Image();im.src=PH[it.ph];await im.decode();it._ph=im;}catch(e){}}
  for(const sec of sh.sections||[]) for(const it of sec.items) if(it.ic&&!it._img){try{const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(it.ic.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));await im.decode();it._img=im;}catch(e){}}
  const DL=docLook(sh.style||docStyle()),LK=DL.panel?1:null,NT=!!sh.neutral,ACC=NT?'#1d1d1b':DL.acc,FC=DL.foot;
  const W=1080,P=LK?96:72,IW=W-2*P; const c=document.createElement('canvas'); const x=c.getContext('2d');
  const ops=[]; let y=0;
  const text=(t,font,color,lh,opts)=>{x.font=font;const ls=wrapLines(x,t,(opts&&opts.w)||IW);ls.forEach(l=>{ops.push({k:'t',t:l,f:font,c:color,y:y+lh*0.78,x:(opts&&opts.x)||P});y+=lh;});};
  y=0; ops.push({k:'hdr'}); y=NT?236:DL.hdr==='red'?250:DL.hdr==='mono'?236:252;
  if(sh.kicker){text(sh.kicker.toUpperCase(),NT?'500 26px Jost':DL.hf,ACC,40);y+=6;}
  text(sh.title,DL.id==='cream'?'400 58px Jost':'400 54px "Roboto Mono"',DL.ink,68); if(sh.sub){y+=8;text(sh.sub,'300 32px Jost',DL.grey,44);}
  y+=26;
  if(sh.pair&&sh.pair.length===2){y+=18;const G=16,cw=(IW-G)/2,ch=Math.round(cw*1.33);ops.push({k:'pair',y,cw,ch,G});y+=ch+10;}
  if(typeof sh.raw==='string')String(sh.raw).split(/\n/).forEach(line=>{
    const t=line.trim();if(!t){y+=16;return;}
    const head=t.length<=100&&/:$/.test(t)&&!/итоги визита/i.test(t)&&!/^[•·\-–—*]/.test(t);
    if(head){y+=24;ops.push({k:'line',y});y+=34;text(DL.id==='cream'&&!NT?t.slice(0,-1):t.slice(0,-1).toUpperCase(),NT?'500 26px Jost':DL.hf,ACC,40);y+=6;return;}
    const bullet=/^[•·\-–—*]\s*/.test(t),body=t.replace(/^[•·\-–—*]\s*/,''),ind=bullet?56:0,y0=y;
    if(bullet)ops.push({k:'dot',y:y0+22});
    text(body,/итоги визита/i.test(t)?'500 34px Jost':bullet?'300 30px Jost':'300 32px Jost',DL.ink,bullet?40:44,{x:P+ind,w:IW-ind});y+=12;
  });else for(const s of sh.sections){ if(!s.items.length) continue; y+=24; ops.push({k:'line',y}); y+=34; text(DL.id==='cream'&&!NT?s.h:s.h.toUpperCase(),NT?'500 26px Jost':DL.hf,ACC,40); y+=6;
    s.items.forEach((it,i)=>{if(it.hd){y+=10;text(it.t.toUpperCase(),'500 24px "Roboto Mono"',ACC,34,{x:P,w:IW});y+=10;return;} const y0=y; const ind=it._ph?116:it._img?84:56; ops.push({k:'dot',y:y0+22,n:it.n,img:it._img,ph:it._ph}); text(it.t,it.p?'300 30px Jost':'500 34px Jost',DL.ink,it.p?40:44,{x:P+ind,w:IW-ind}); if(it.s){text(it.s,'300 28px Jost',DL.grey,38,{x:P+ind,w:IW-ind});} if(it.tag){text(it.tag,'400 24px "Roboto Mono"',DL.mute,34,{x:P+ind,w:IW-ind});} if(it._img&&y<y0+70)y=y0+70; if(it._ph&&y<y0+104)y=y0+104; y+=16;});}
  /* 4.8.3: подвал — как у «Моей рекомендации»: чёрная полоса, фото в красном кольце, «Ваш косметолог», имя, контакты, приписка */
  const F=(()=>{const sg=proSign(),f=sh.foot||'',sig=!!(sg&&f.indexOf(sg)===0),note=sig?f.slice(sg.length).replace(/^[.\s]+/,''):f,has=sig&&!SO.off&&(SO.nm||SO.ct||SO.nk||!!PHO);
    const D=136,TX=P+(PHO?D+40:0),TW=W-P-TX,L=[];let ty=0;
    if(has){ty+=52;L.push({t:signRole().toUpperCase(),f:'500 19px Jost',c:NT?'#a5a49e':FC.who,y:ty,ls:'3px'});
      const name=SO.nm?(QZS.name||PRO.salon||'').trim():'';if(name){ty+=48;x.font='500 34px Jost';L.push({t:wrapLines(x,name,TW)[0],f:'500 34px Jost',c:NT?'#fff':FC.name,y:ty});}
      const l2=[SO.nm&&QZS.name?PRO.salon:'',SO.ct?PRO.phone:'',SO.nk?PRO.link:''].map(v=>(v||'').trim()).filter(Boolean).join('  ·  ');
      x.font='300 26px Jost';wrapLines(x,l2,TW).slice(0,2).forEach(l=>{ty+=(L.length===1?48:40);L.push({t:l,f:'300 26px Jost',c:NT?'#c9c8c2':FC.sub,y:ty});});}
    if(note){x.font='300 24px Jost';wrapLines(x,note,TW).forEach((l,i)=>{ty+=i?32:(has?44:56);L.push({t:l,f:'300 24px Jost',c:NT?'#a5a49e':FC.note,y:ty});});}
    const h=Math.max(ty,PHO?40+D:0)+110;return {L,TX,D,h};})();
  y+=40; const yBody=y; ops.push({k:'foot',y}); y+=F.h;
  const HH=Math.max(1350,Math.ceil(y)); shSize(c,x,W,HH);
  {const fo=ops.find(o=>o.k==='foot');if(fo)fo.y=HH-F.h;}
  x.fillStyle=DL.bg; x.fillRect(0,0,W,HH);
  if(LK){const top=NT?36:DL.hdr==='mono'?196:206,bot=HH-F.h-24;x.fillStyle=DL.card;sheetRR(x,P/2,top,W-P,bot-top,DL.id==='clinic'?18:36);x.fill();
    x.strokeStyle=DL.edge;x.lineWidth=2;sheetRR(x,P/2,top,W-P,bot-top,DL.id==='clinic'?18:36);x.stroke();}
  for(const o of ops){
    if(o.k==='hdr'){const dt=new Date().toLocaleDateString(typeof LOC!=='undefined'?LOC:'ru-RU',{day:'numeric',month:'long',year:'numeric'});
      if(NT){/* обезличенный: имя косметолога или салона вместо логотипа, без цвета бренда */
        const who=(PRO.salon||QZS.name||'').trim()||_t('Рекомендации косметолога'),sub2=PRO.salon&&QZS.name?QZS.name:'';x.textAlign='left';x.fillStyle='#1d1d1b';x.font='400 44px "Roboto Mono"';x.fillText(who||'',P,(LK?96:104));
        x.font='300 24px Jost';x.fillStyle='#6b6b66';if(sub2)x.fillText(sub2,P,(LK?136:144));x.textAlign='right';x.fillText(dt,W-P,(LK?96:104));x.textAlign='left';
        x.fillStyle=LK?'rgba(29,29,27,.14)':'#e4e4e2';x.fillRect(P,(LK?170:180),IW,2);}
      else if(DL.hdr==='red'){x.fillStyle='#ff4438';x.fillRect(0,0,W,190);
        x.fillStyle='#fff';x.textAlign='left';x.font='600 64px Jost';x.fillText('KLAPP',P,112);x.font='400 22px Jost';x.fillText('S K I N   C A R E   S C I E N C E',P,152);
        x.textAlign='right';x.font='300 26px Jost';x.fillText(dt,W-P,112);x.textAlign='left';}
      else if(DL.hdr==='mono'){x.fillStyle='#ff4438';x.fillRect(P,84,14,14);x.fillStyle=DL.ink;x.textAlign='left';x.font='500 40px Jost';x.fillText('KLAPP',P+30,104);
        x.font='400 20px "Roboto Mono"';x.fillStyle=DL.mute;x.fillText('SKIN CARE SCIENCE',P+30,138);x.textAlign='right';x.font='400 24px "Roboto Mono"';x.fillText(dt,W-P,104);x.textAlign='left';
        x.fillStyle=DL.line;x.fillRect(P,164,IW,2);}
      else{x.fillStyle=DL.ink;x.textAlign='left';x.font='600 58px Jost';x.fillText('KLAPP',P,112);x.font='400 20px Jost';x.fillStyle=DL.acc;x.fillText('S K I N   C A R E   S C I E N C E',P,148);
        x.textAlign='right';x.font='300 26px Jost';x.fillStyle=DL.grey;x.fillText(dt,W-P,112);x.textAlign='left';}}
    else if(o.k==='t'){x.font=o.f;x.fillStyle=o.c;x.fillText(o.t,o.x,o.y);}
    else if(o.k==='pair'){sh.pair.forEach((p,i)=>{const X=P+i*(o.cw+o.G),Y=o.y;x.save();sheetRR(x,X,Y,o.cw,o.ch,24);x.clip();x.fillStyle=DL.line;x.fillRect(X,Y,o.cw,o.ch);
        if(p.im){const k=Math.max(o.cw/p.im.width,o.ch/p.im.height);x.drawImage(p.im,X+(o.cw-p.im.width*k)/2,Y+(o.ch-p.im.height*k)/2,p.im.width*k,p.im.height*k);}x.restore();
        x.font='500 24px Jost';const tw=x.measureText(p.t).width+40;x.fillStyle='rgba(17,17,17,.78)';sheetRR(x,X+14,Y+o.ch-64,tw,46,23);x.fill();x.fillStyle='#fff';x.fillText(p.t,X+34,Y+o.ch-33);});}
    else if(o.k==='line'){x.fillStyle=NT?'#e4e4e2':DL.line;x.fillRect(P,o.y,IW,2);}
    else if(o.k==='dot'){if(o.ph){const T=o.y-24,S=96;x.fillStyle='#f2f2f0';if(x.roundRect){x.beginPath();x.roundRect(P,T,S,S,16);x.fill();}else x.fillRect(P,T,S,S);const r=Math.min((S-14)/o.ph.width,(S-14)/o.ph.height);const w=o.ph.width*r,h=o.ph.height*r;x.drawImage(o.ph,P+(S-w)/2,T+(S-h)/2,w,h);if(o.n){x.fillStyle=ACC;x.font='500 22px Jost';x.fillText(String(o.n),P+6,T+24);}}else if(o.img){x.drawImage(o.img,P,o.y-22,64,64);}else if(o.n){x.fillStyle=ACC;x.font='400 30px "Roboto Mono"';x.fillText(String(o.n),P,o.y+10);}else{x.fillStyle=ACC;x.beginPath();x.arc(P+12,o.y,7,0,Math.PI*2);x.fill();}}
    else if(o.k==='foot'){x.fillStyle=NT?'#111111':FC.bg;x.fillRect(0,o.y,W,HH-o.y);if(!NT&&FC.top){x.fillStyle=FC.top;x.fillRect(0,o.y,W,2);}
      if(PHO){const cx=P+F.D/2,cy=o.y+40+F.D/2;x.save();x.beginPath();x.arc(cx,cy,F.D/2,0,Math.PI*2);x.closePath();x.clip();const k=Math.max(F.D/PHO.width,F.D/PHO.height);x.drawImage(PHO,cx-PHO.width*k/2,cy-PHO.height*k/2,PHO.width*k,PHO.height*k);x.restore();x.strokeStyle=NT?'#ffffff':FC.ring;x.lineWidth=3;x.beginPath();x.arc(cx,cy,F.D/2+6,0,Math.PI*2);x.stroke();}
      F.L.forEach(l=>{x.font=l.f;x.fillStyle=l.c;try{x.letterSpacing=l.ls||'0px';}catch(e){}x.fillText(l.t,F.TX,o.y+l.y);});try{x.letterSpacing='0px';}catch(e){}
      {const tg=accTag();if(tg){x.font='300 16px Jost';x.fillStyle=NT?'#6a6a64':FC.tag;x.fillText('KLAPP Pro · '+tg,P,HH-14);}}
      if(!NT){x.fillStyle=FC.slog;x.font='400 24px Jost';x.fillText('У вашей кожи много талантов. Мы раскроем их.',P,HH-44);
      x.fillStyle=FC.brand;x.font='500 20px Jost';x.textAlign='right';try{x.letterSpacing='4px';}catch(e){}x.fillText('KLAPP',W-P,HH-44);x.textAlign='left';try{x.letterSpacing='0px';}catch(e){}}}
  }
  return c;
}

