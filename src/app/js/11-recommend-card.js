/* ---------- 3.11: «Моя рекомендация» — фирменная карточка клиенту ---------- */
/* KLAPP Pro — карточка «Моя рекомендация» (1080 px, высота от 1350, по содержимому).
   R = {kind:'home'|'pro'|'kit', line, name, sub, vol, art, when, desc, how, nb, effects[], actives[{n,t}],
        kit:{time,course,freq,intro,bullets[],ideal[]}, img:HTMLImageElement, forName, note,
        sign:{name,salon,phone,link}} */
async function drawRec(R){
  try{await Promise.all(['300 20px Jost','400 20px Jost','500 20px Jost','600 20px Jost','400 20px "Roboto Mono"','400 40px KGlow','400 40px "Great Vibes"'].map(f=>document.fonts.load(f,'Аа Zz 0,81%')));}catch(e){}
  const CST=R.style||cardStyle(),PL=CARD_ST[CST]||CARD_ST.classic;   /* Классика учитывает дизайн приложения; Крем и Ночь — явный выбор перед отправкой */
  const RED='#ff4438',INK=PL.ink,GREY=PL.grey,MUTE=PL.mute,PAPER=PL.paper,PANEL=PL.panel;
  const W=1080,P=72,IW=W-2*P;
  const c=document.createElement('canvas');const x=c.getContext('2d');
  const LS=v=>{try{x.letterSpacing=v;}catch(e){}};
  const MONO=s=>`400 ${s}px "Roboto Mono"`;
  const setF=f=>{x.font=f;LS(/Roboto Mono/.test(f)?(-0.045*parseFloat(f.split(' ')[1]))+'px':'0px');};
  const wrap=(t,f,w)=>{setF(f);const out=[];String(t||'').split('\n').forEach(par=>{let line='';glueShort(par.split(/\s+/).filter(Boolean)).forEach(word=>{const tr=line?line+' '+word:word;if(x.measureText(tr).width<=w||!line)line=tr;else{out.push(line);line=word;}});if(line)out.push(line);});return out;};
  const cl=t=>String(t||'').replace(/\s+([.,;:!?])/g,'$1').replace(/\s{2,}/g,' ').trim();
  ['name','sub','desc','how','nb','note','when'].forEach(k=>{if(R[k])R[k]=cl(R[k]);});
  if(R.effects)R.effects=R.effects.map(cl);if(R.actives)R.actives=R.actives.map(a=>({n:cl(a.n),t:cl(a.t)}));
  if(R.items)R.items=R.items.map(i=>({t:cl(i.t),v:cl(i.v)}));if(R.arg)R.arg=cl(R.arg);
  if(R.kit){R.kit.intro=cl(R.kit.intro);R.kit.bullets=(R.kit.bullets||[]).map(cl);R.kit.ideal=(R.kit.ideal||[]).map(cl);}
  const ops=[];let y=0;
  const text=(t,f,col,lh,o={})=>{const ls=wrap(t,f,o.w||IW);const n=o.max?Math.min(ls.length,o.max):ls.length;for(let i=0;i<n;i++){let s=ls[i];if(o.max&&i===n-1&&ls.length>n)s=s.replace(/[\s,.;:]*\S*$/,'')+'…';ops.push({k:'t',t:s,f,c:col,x:o.x||P,y:y+lh*0.76,al:o.al});y+=lh;}return n;};
  const cap=(t)=>{ops.push({k:'cap',t:t.toUpperCase(),y});y+=46;};

  /* ---- шапка ---- */
  ops.push({k:'hdr'});
  /* ---- герой ---- */
  const kit=R.kind==='kit',glow=R.kind==='glow';
  y=176;
  if(glow){
    const BH=440;ops.unshift({k:'glowband',h:BH});
    const HX=590,HW=W-P-HX,HT=196,HH=500;ops.push({k:'heroph',x:HX,y:HT,w:HW,h:HH,sq:R.box||RED});
    ops.push({k:'gv',y:300});ops.push({k:'t',t:(R.coll||'').toUpperCase(),f:'500 19px Jost',c:'#E6C47A',x:P,y:356,ls:'3px'});
    y=BH+44;const LW=HX-P-36;
    if(R.lab){ops.push({k:'badge',t:R.lab,y,x:P,col:R.box||RED});y+=66;}
    text(R.name,MONO(R.name.length>22?42:50),INK,R.name.length>22?54:62,{w:LW});
    y=Math.max(y,HT+HH)+52;
    if(R.desc){text(R.desc,'300 31px Jost',INK,44);y+=40;R._descIn=1;}
    if(R.items&&R.items.length){cap('В наборе');R.items.forEach(it=>{const y0=y;ops.push({k:'sq',x:P,y:y0+19});setF(MONO(24));const vw=it.v?x.measureText(it.v).width+30:0;
      text(it.t,'400 29px Jost',INK,40,{x:P+34,w:IW-34-vw});if(it.v)ops.push({k:'t',t:it.v,f:MONO(24),c:MUTE,x:W-P,y:y0+40*0.76,al:'right'});y+=10;});y+=30;}
    if(R.arg){cap('Чем хорош');text(R.arg,'400 29px Jost',INK,40);y+=40;}
  }
  else if(kit){
    ops.push({k:'kitph',y,h:330});y+=330+48;
    text((R.line+' · процедура').toUpperCase(),'500 24px Jost',RED,36);y+=8;
    text(R.name,MONO(58),INK,68);
    if(R.sub){y+=4;text(R.sub,'300 34px Jost',GREY,44);}
    y+=28;ops.push({k:'stats',y,items:[['Время',R.kit.time],['Курс',R.kit.course],['Частота',R.kit.freq]].filter(a=>a[1])});y+=128;
  }else{
    const HX=590,HW=W-P-HX,HT=y,HH=560;ops.push({k:'heroph',x:HX,y:HT,w:HW,h:HH});
    const LW=HX-P-36;
    text(R.line.toUpperCase(),'500 24px Jost',RED,36,{w:LW});y+=10;
    text(R.name,MONO(R.name.length>26?44:52),INK,R.name.length>26?56:64,{w:LW});
    y+=14;text([R.vol,R.art?'арт. '+R.art:''].filter(Boolean).join('  ·  '),MONO(24),MUTE,34,{w:LW});
    y+=34;
    const pill=R.kind==='home'?(R.when?'Когда: '+R.when:''):'Процедура в кабинете';
    if(pill){ops.push({k:'pill',t:pill,y,x:P});y+=64;}
    if(R.desc&&y+28+wrap(R.desc,'300 27px Jost',LW).length*38<=HT+HH){y+=28;text(R.desc,'300 27px Jost',INK,38,{w:LW});R._descIn=1;}
    y=Math.max(y,HT+HH)+52;
  }
  /* ---- описание ---- */
  if(R.desc&&!kit&&!R._descIn){text(R.desc,'300 31px Jost',INK,44);y+=40;}
  if(R.limited&&R.items&&R.items.length){cap('Состав набора');R.items.forEach(it=>{const y0=y;ops.push({k:'sq',x:P,y:y0+19});setF(MONO(24));const vw=it.v?x.measureText(it.v).width+30:0;
    text(it.t,'400 29px Jost',INK,40,{x:P+34,w:IW-34-vw});if(it.v)ops.push({k:'t',t:it.v,f:MONO(24),c:MUTE,x:W-P,y:y0+40*0.76,al:'right'});y+=10;});y+=30;}
  if(kit&&(R.kit.intro||R.kit.bullets.length)){if(R.kit.intro){text(R.kit.intro.replace(/:\s*$/,''),'300 31px Jost',INK,44);y+=22;}
    R.kit.bullets.forEach(b=>{const y0=y;ops.push({k:'sq',x:P,y:y0+19});text(b,'400 29px Jost',INK,40,{x:P+34,w:IW-34});y+=10;});y+=30;}
  /* ---- что даёт ---- */
  if(!kit&&R.effects&&R.effects.length){cap('Что даёт');const cw=(IW-32)/2;const eff=R.effects.slice(0,6);
    for(let i=0;i<eff.length;i+=2){const y0=y;let h=0;[0,1].forEach(j=>{const e=eff[i+j];if(!e)return;y=y0;const cx=P+j*(cw+32);ops.push({k:'sq',x:cx,y:y0+19});text(e,'400 29px Jost',INK,40,{x:cx+34,w:cw-34});h=Math.max(h,y-y0);});y=y0+h+12;}
    y+=28;}
  /* ---- для кого (процедура) ---- */
  if(kit&&R.kit.ideal&&R.kit.ideal.length){cap('Кому подходит');R.kit.ideal.forEach(t=>{ops.push({k:'sq',x:P,y:y+19});text(t,'400 29px Jost',INK,40,{x:P+34,w:IW-34});y+=10;});y+=30;}
  if(R.limited&&R.ideal&&R.ideal.length){cap('Для кого');R.ideal.forEach(t=>{ops.push({k:'sq',x:P,y:y+19});text(t,'400 29px Jost',INK,40,{x:P+34,w:IW-34});y+=10;});y+=30;}
  /* ---- активы ---- */
  if(R.kind!=='kit'&&R.actives&&R.actives.length){cap('Ключевые активы');R.actives.slice(0,R.kind==='pro'?4:3).forEach(a=>{const y0=y;ops.push({k:'sq',x:P,y:y0+19});
      setF('500 29px Jost');const nw=x.measureText(a.n+'  ').width;
      setF('300 29px Jost');const tw=a.t?x.measureText(a.t).width:0;
      if(a.t&&nw+tw<=IW-34){ops.push({k:'t',t:a.n,f:'500 29px Jost',c:INK,x:P+34,y:y+40*0.76});ops.push({k:'t',t:a.t,f:'300 29px Jost',c:GREY,x:P+34+nw,y:y+40*0.76});y+=40;}
      else{text(a.n,'500 29px Jost',INK,40,{x:P+34,w:IW-34});if(a.t)text(a.t,'300 27px Jost',GREY,38,{x:P+34,w:IW-34});}
      y+=10;});y+=30;}
  /* ---- как применять (дом) ---- */
  if((R.kind==='home'||R.kind==='glow')&&R.how){const y0=y;y+=36;text('КАК ПРИМЕНЯТЬ','500 22px Jost',RED,34,{x:P+40});y+=6;text(R.how,'400 30px Jost',INK,42,{x:P+40,w:IW-80});
    if(R.nb){y+=14;text('Важно: '+R.nb,'300 27px Jost',GREY,38,{x:P+40,w:IW-80});}
    y+=36;ops.unshift({k:'box',y:y0,h:y-y0});y+=40;}
  /* ---- комментарий косметолога ---- */
  if(R.note){const y0=y;y+=36;text('ОТ КОСМЕТОЛОГА','500 22px Jost',RED,34,{x:P+40});y+=6;text(R.note,'400 31px Jost',INK,44,{x:P+40,w:IW-60});y+=30;ops.unshift({k:'quote',y:y0,h:y-y0});y+=40;}
  /* ---- подвал ---- */
  const s=R.sign||{};const PHO=R.photo||null;const hasSign=!!(s.name||s.salon||s.phone||s.link||PHO);
  const FH=PHO?266:hasSign?236:150;
  const H=Math.max(1350,Math.ceil(y+FH+30));shSize(c,x,W,H);
  /* ---- рисуем ---- */
  if(CST!=='classic'){cardBg(x,W,H,CST);}else if(!sheetPaint(x,W,H,sheetLook())){x.fillStyle=PAPER;x.fillRect(0,0,W,H);}   /* 4.10: фон — по дизайну приложения */
  const rr=(X,Y,w,h,r)=>{x.beginPath();if(x.roundRect)x.roundRect(X,Y,w,h,r);else x.rect(X,Y,w,h);};
  const photo=(X,Y,w,h,pad)=>{const im=R.img;if(!im)return;const k=Math.min((w-2*pad)/im.width,(h-2*pad)/im.height);const iw=im.width*k,ih=im.height*k;
    x.save();x.shadowColor='rgba(0,0,0,.16)';x.shadowBlur=36;x.shadowOffsetY=18;x.drawImage(im,X+(w-iw)/2,Y+(h-ih)/2,iw,ih);x.restore();};
  for(const o of ops){
    if(o.k==='hdr'){const HI=glow?'#fff':INK,HG=glow?'rgba(255,255,255,.72)':GREY;setF('600 54px Jost');x.fillStyle=HI;x.textAlign='left';x.fillText('KLAPP',P,104);setF('400 17px Jost');LS('5px');x.fillStyle=HG;x.fillText('SKIN CARE SCIENCE',P+2,134);
      x.textAlign='right';setF('500 21px Jost');LS('3px');x.fillStyle=HI;const t='МОЯ РЕКОМЕНДАЦИЯ';x.fillText(t,W-P,96);const tw=x.measureText(t).width;x.fillStyle=RED;x.fillRect(W-P-tw-30,80,16,16);
      if(R.forName){setF('300 26px Jost');x.fillStyle=HG;x.fillText('для '+nameCase(R.forName,'gen'),W-P,132);}x.textAlign='left';LS('0px');}
    else if(o.k==='glowband'){const g=x.createLinearGradient(0,0,0,o.h);g.addColorStop(0,'#14298C');g.addColorStop(1,'#0B1650');x.fillStyle=g;x.fillRect(0,0,W,o.h);
      const r1=x.createRadialGradient(W*0.86,-40,10,W*0.86,-40,620);r1.addColorStop(0,'rgba(52,92,232,.85)');r1.addColorStop(1,'rgba(52,92,232,0)');x.fillStyle=r1;x.fillRect(0,0,W,o.h);
      const r2=x.createRadialGradient(-60,o.h*0.7,10,-60,o.h*0.7,520);r2.addColorStop(0,'rgba(108,58,196,.45)');r2.addColorStop(1,'rgba(108,58,196,0)');x.fillStyle=r2;x.fillRect(0,0,W,o.h);
      let sd=7;const rnd=()=>(sd=(sd*9301+49297)%233280)/233280;for(let i=0;i<70;i++){const sx=rnd()*W,sy=rnd()*o.h,sr=rnd()*2.2+0.6;x.fillStyle=`rgba(247,231,180,${(0.25+rnd()*0.6).toFixed(2)})`;x.beginPath();x.arc(sx,sy,sr,0,Math.PI*2);x.fill();}}
    else if(o.k==='gv'){x.font='400 120px KGlow,"Great Vibes"';LS('0px');const g=x.createLinearGradient(P,o.y-90,P+460,o.y);g.addColorStop(0,'#F7E7B4');g.addColorStop(0.5,'#E6C47A');g.addColorStop(1,'#F7E7B4');x.fillStyle=g;x.fillText('Let it glow',P-6,o.y);}
    else if(o.k==='badge'){setF('500 24px Jost');const w=x.measureText(o.t).width+48;x.fillStyle=o.col;rr(o.x,o.y,w,48,24);x.fill();const hx=String(o.col).replace('#','');let L=0;if(hx.length===6){const f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);};L=0.2126*f(parseInt(hx.slice(0,2),16))+0.7152*f(parseInt(hx.slice(2,4),16))+0.0722*f(parseInt(hx.slice(4,6),16));}x.fillStyle=(1.05/(L+0.05))>=((L+0.05)/0.0559)?'#fff':'#111';x.fillText(o.t,o.x+24,o.y+32);}
    else if(o.k==='heroph'&&CST!=='classic'){cardHero(x,o.x,o.y,o.w,o.h,CST);photo(o.x,o.y,o.w,o.h,54);}
    else if(o.k==='heroph'){x.fillStyle=PANEL;x.save();if(glow){x.shadowColor='rgba(7,14,54,.25)';x.shadowBlur=40;x.shadowOffsetY=16;}rr(o.x,o.y,o.w,o.h,40);x.fill();x.restore();photo(o.x,o.y,o.w,o.h,54);}
    else if(o.k==='kitph'){if(CST!=='classic')cardHero(x,P,o.y,IW,o.h,CST);else{x.fillStyle=PANEL;rr(P,o.y,IW,o.h,40);x.fill();}photo(P,o.y,IW,o.h,36);}
    else if(o.k==='stats'){const n=o.items.length,cw=IW/n;o.items.forEach(([k,v],i)=>{const X=P+i*cw;if(i){x.fillStyle=PL.line;x.fillRect(X,o.y,2,96);}
      const px=i?X+28:X;setF('500 20px Jost');LS('3px');x.fillStyle=MUTE;x.fillText(k.toUpperCase(),px,o.y+24);setF(MONO(30));x.fillStyle=INK;x.fillText(v,px,o.y+72);});LS('0px');}
    else if(o.k==='pill'){setF('400 26px Jost');const w=x.measureText(o.t).width+56;x.strokeStyle=INK;x.lineWidth=2;rr(o.x,o.y,w,52,26);x.stroke();x.fillStyle=INK;x.fillText(o.t,o.x+28,o.y+35);}
    else if(o.k==='cap'){setF('500 22px Jost');LS('3px');x.fillStyle=RED;x.fillText(o.t,P,o.y+24);LS('0px');}
    else if(o.k==='sq'){x.fillStyle=RED;x.fillRect(o.x,o.y-7,12,12);}
    else if(o.k==='box'){x.fillStyle=PANEL;rr(P,o.y,IW,o.h,32);x.fill();if(PL.edge){x.strokeStyle=PL.edge;x.lineWidth=2;x.stroke();}}
    else if(o.k==='quote'){x.fillStyle=PANEL;rr(P,o.y,IW,o.h,32);x.fill();if(PL.edge){x.strokeStyle=PL.edge;x.lineWidth=2;x.stroke();}x.fillStyle=RED;x.fillRect(P,o.y+24,6,o.h-48);}
    else if(o.k==='t'){setF(o.f);if(o.ls)LS(o.ls);x.fillStyle=o.c;x.textAlign=o.al||'left';x.fillText(o.t,o.x,o.y);x.textAlign='left';LS('0px');}
  }
  /* подвал */
  const FY=H-FH;x.fillStyle=glow?'#0B1650':PL.foot;x.fillRect(0,FY,W,FH);const ACC=glow?'#E6C47A':RED;
  if(hasSign){let TX=P;
    if(PHO){const D=136,cx=P+D/2,cy=FY+96;x.save();x.beginPath();x.arc(cx,cy,D/2,0,Math.PI*2);x.closePath();x.clip();const k=Math.max(D/PHO.width,D/PHO.height);x.drawImage(PHO,cx-PHO.width*k/2,cy-PHO.height*k/2,PHO.width*k,PHO.height*k);x.restore();
      x.strokeStyle=ACC;x.lineWidth=3;x.beginPath();x.arc(cx,cy,D/2+6,0,Math.PI*2);x.stroke();TX=P+D+40;}
    const TW2=W-P-TX;setF('500 19px Jost');LS('3px');x.fillStyle=ACC;x.fillText(signRole().toUpperCase(),TX,FY+52);LS('0px');
    if(s.name||s.salon){setF('500 34px Jost');x.fillStyle='#fff';x.fillText(wrap(s.name||s.salon,'500 34px Jost',TW2)[0],TX,FY+100);}
    const l2=[s.name?s.salon:'',s.phone,s.link].filter(Boolean).join('  ·  ');setF('300 26px Jost');x.fillStyle='#c9c8c2';
    const ls=wrap(l2,'300 26px Jost',TW2);ls.slice(0,2).forEach((l,i)=>x.fillText(l,TX,FY+144+i*34));}
  setF('400 24px Jost');x.fillStyle=ACC;x.fillText('У вашей кожи много талантов. Мы раскроем их.',P,H-44);
  setF('500 20px Jost');LS('4px');x.fillStyle='#8a8a84';x.textAlign='right';x.fillText('KLAPP',W-P,H-44);x.textAlign='left';LS('0px');
  return c;
}

