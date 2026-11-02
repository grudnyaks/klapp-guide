/* ---------- карточки-картинки и PDF ---------- */
async function fontsReady(){try{await Promise.all(['600 60px Jost','500 40px Jost','400 30px Jost','300 30px Jost','400 40px "Roboto Mono"','300 40px "Roboto Mono"'].map(f=>document.fonts.load(f)));}catch(e){}}
function wrapLines(x,text,maxW){const words=String(text).split(/\s+/);const out=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(x.measureText(t).width>maxW&&cur){out.push(cur);cur=w;}else cur=t;}if(cur)out.push(cur);return out;}
/* sheet: {kicker,title,sub,sections:[{h,items:[{t,s,tag}]}],foot} */
async function drawSheet(sh){
  await fontsReady();
  const sg=proSign(),PHO=(sh.foot&&sg&&sh.foot.indexOf(sg)===0)?await proPhotoImg():null;
  for(const sec of sh.sections) for(const it of sec.items) if(it.ph&&PH[it.ph]&&!it._ph){try{const im=new Image();im.src=PH[it.ph];await im.decode();it._ph=im;}catch(e){}}
  for(const sec of sh.sections) for(const it of sec.items) if(it.ic&&!it._img){try{const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(it.ic.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));await im.decode();it._img=im;}catch(e){}}
  const W=1080,P=72,IW=W-2*P; const c=document.createElement('canvas'); const x=c.getContext('2d');
  const ops=[]; let y=0;
  const text=(t,font,color,lh,opts)=>{x.font=font;const ls=wrapLines(x,t,(opts&&opts.w)||IW);ls.forEach(l=>{ops.push({k:'t',t:l,f:font,c:color,y:y+lh*0.78,x:(opts&&opts.x)||P});y+=lh;});};
  y=0; ops.push({k:'hdr'}); y=250;
  if(sh.kicker){text(sh.kicker.toUpperCase(),'500 26px Jost','#ff4438',40);y+=6;}
  text(sh.title,'400 54px "Roboto Mono"','#000',68); if(sh.sub){y+=8;text(sh.sub,'300 32px Jost','#55554f',44);}
  y+=26;
  for(const s of sh.sections){ if(!s.items.length) continue; y+=24; ops.push({k:'line',y}); y+=34; text(s.h.toUpperCase(),'500 26px Jost','#ff4438',40); y+=6;
    s.items.forEach((it,i)=>{const y0=y; const ind=it._ph?116:it._img?84:56; ops.push({k:'dot',y:y0+22,n:it.n,img:it._img,ph:it._ph}); text(it.t,'500 34px Jost','#111',44,{x:P+ind,w:IW-ind}); if(it.s){text(it.s,'300 28px Jost','#55554f',38,{x:P+ind,w:IW-ind});} if(it.tag){text(it.tag,'400 24px "Roboto Mono"','#8a8a85',34,{x:P+ind,w:IW-ind});} if(it._img&&y<y0+70)y=y0+70; if(it._ph&&y<y0+104)y=y0+104; y+=16;});}
  /* 4.8.3: подвал — как у «Моей рекомендации»: чёрная полоса, фото в красном кольце, «Ваш косметолог», имя, контакты, приписка */
  const F=(()=>{const sg=proSign(),f=sh.foot||'',has=!!(sg&&f.indexOf(sg)===0),note=has?f.slice(sg.length).replace(/^[.\s]+/,''):f;
    const D=136,TX=P+(PHO?D+40:0),TW=W-P-TX,L=[];let ty=0;
    if(has){ty+=52;L.push({t:'ВАШ КОСМЕТОЛОГ',f:'500 19px Jost',c:'#ff4438',y:ty,ls:'3px'});
      const name=(QZS.name||PRO.salon||'').trim();if(name){ty+=48;x.font='500 34px Jost';L.push({t:wrapLines(x,name,TW)[0],f:'500 34px Jost',c:'#fff',y:ty});}
      const l2=[QZS.name?PRO.salon:'',PRO.phone,PRO.link].map(v=>(v||'').trim()).filter(Boolean).join('  ·  ');
      x.font='300 26px Jost';wrapLines(x,l2,TW).slice(0,2).forEach(l=>{ty+=(L.length===1?48:40);L.push({t:l,f:'300 26px Jost',c:'#c9c8c2',y:ty});});}
    if(note){x.font='300 24px Jost';wrapLines(x,note,TW).forEach((l,i)=>{ty+=i?32:(has?44:56);L.push({t:l,f:'300 24px Jost',c:'#a5a49e',y:ty});});}
    const h=Math.max(ty,PHO?40+D:0)+110;return {L,TX,D,h};})();
  y+=40; ops.push({k:'foot',y}); y+=F.h;
  c.width=W; c.height=Math.max(1350,Math.ceil(y));
  x.fillStyle='#fff'; x.fillRect(0,0,W,c.height);
  for(const o of ops){
    if(o.k==='hdr'){x.fillStyle='#ff4438';x.fillRect(0,0,W,190);x.fillStyle='#fff';x.textAlign='left';x.font='600 64px Jost';x.fillText('KLAPP',P,112);x.font='400 22px Jost';x.fillText('S K I N   C A R E   S C I E N C E',P,152);
      x.textAlign='right';x.font='300 26px Jost';x.fillText(new Date().toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}),W-P,112);x.textAlign='left';}
    else if(o.k==='t'){x.font=o.f;x.fillStyle=o.c;x.fillText(o.t,o.x,o.y);}
    else if(o.k==='line'){x.fillStyle='#e4e4e2';x.fillRect(P,o.y,IW,2);}
    else if(o.k==='dot'){if(o.ph){const T=o.y-24,S=96;x.fillStyle='#f2f2f0';if(x.roundRect){x.beginPath();x.roundRect(P,T,S,S,16);x.fill();}else x.fillRect(P,T,S,S);const r=Math.min((S-14)/o.ph.width,(S-14)/o.ph.height);const w=o.ph.width*r,h=o.ph.height*r;x.drawImage(o.ph,P+(S-w)/2,T+(S-h)/2,w,h);if(o.n){x.fillStyle='#ff4438';x.font='500 22px Jost';x.fillText(String(o.n),P+6,T+24);}}else if(o.img){x.drawImage(o.img,P,o.y-22,64,64);}else if(o.n){x.fillStyle='#ff4438';x.font='400 30px "Roboto Mono"';x.fillText(String(o.n),P,o.y+10);}else{x.fillStyle='#ff4438';x.beginPath();x.arc(P+12,o.y,7,0,Math.PI*2);x.fill();}}
    else if(o.k==='foot'){x.fillStyle='#111111';x.fillRect(0,o.y,W,c.height-o.y);
      if(PHO){const cx=P+F.D/2,cy=o.y+40+F.D/2;x.save();x.beginPath();x.arc(cx,cy,F.D/2,0,Math.PI*2);x.closePath();x.clip();const k=Math.max(F.D/PHO.width,F.D/PHO.height);x.drawImage(PHO,cx-PHO.width*k/2,cy-PHO.height*k/2,PHO.width*k,PHO.height*k);x.restore();x.strokeStyle='#ff4438';x.lineWidth=3;x.beginPath();x.arc(cx,cy,F.D/2+6,0,Math.PI*2);x.stroke();}
      F.L.forEach(l=>{x.font=l.f;x.fillStyle=l.c;try{x.letterSpacing=l.ls||'0px';}catch(e){}x.fillText(l.t,F.TX,o.y+l.y);});try{x.letterSpacing='0px';}catch(e){}
      x.fillStyle='#ff4438';x.font='400 24px Jost';x.fillText('У вашей кожи много талантов. Мы раскроем их.',P,c.height-44);
      x.fillStyle='#8a8a84';x.font='500 20px Jost';x.textAlign='right';try{x.letterSpacing='4px';}catch(e){}x.fillText('KLAPP',W-P,c.height-44);x.textAlign='left';try{x.letterSpacing='0px';}catch(e){}}
  }
  return c;
}

