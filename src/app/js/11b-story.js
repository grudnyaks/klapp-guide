/* ---------- 4.25: стили карточек клиенту (Классика / Крем / Ночь) и сторис 1080×1920 ---------- */
/* Цвета — только фирменные: белый, чёрный, красный KLAPP; «Крем» — тёплая бумага без медных акцентов. */
const CARD_ST={
  classic:{n:'Классика',sb:'Белый, как раньше',paper:'#f5f4f0',panel:'#ffffff',ink:'#111111',grey:'#5d5d57',mute:'#8a8a84',line:'#dcdbd5',foot:'#111111',soft:'#fff1ee',sp:'#f5f4f0'},
  cream:{n:'Крем',sb:'Тёплая бумага',paper:'#f3ece3',panel:'#fbf8f3',ink:'#1d1d1b',grey:'#665d55',mute:'#958a7f',line:'#dccfc0',foot:'#1d1d1b',soft:'#fbf5ee',sp:'#fbf8f3',edge:'#e6dacb'},
  night:{n:'Ночь',sb:'Тёмный, с красным',paper:'#111113',panel:'#1c1c20',ink:'#f4f1ee',grey:'#b3ada9',mute:'#85807c',line:'#2e2e33',foot:'#000000',soft:'#1f1f23',sp:'#1c1c20',edge:'#2c2c31'}};
const cardStyle=()=>{const v=LS('klapp-card','classic');return CARD_ST[v]?v:'classic';};
function setCardStyle(v){if(CARD_ST[v])LSset('klapp-card',v);}
const cardRR=(x,X,Y,w,h,r)=>{x.beginPath();if(x.roundRect)x.roundRect(X,Y,w,h,r);else x.rect(X,Y,w,h);};
function cardBg(x,W,H,st){const P=CARD_ST[st]||CARD_ST.classic;x.fillStyle=P.paper;x.fillRect(0,0,W,H);
  if(st==='night'){const g=x.createRadialGradient(W*.84,110,10,W*.84,110,780);g.addColorStop(0,'rgba(255,68,56,.34)');g.addColorStop(1,'rgba(255,68,56,0)');x.fillStyle=g;x.fillRect(0,0,W,Math.min(H,1150));}
  if(st==='cream'){x.strokeStyle=P.line;x.lineWidth=2;x.strokeRect(30,30,W-60,H-60);}}
function cardHero(x,X,Y,w,h,st){const P=CARD_ST[st];x.fillStyle=P.panel;cardRR(x,X,Y,w,h,40);x.fill();x.save();cardRR(x,X,Y,w,h,40);x.clip();
  if(st==='cream'){x.fillStyle='#ece2d6';x.beginPath();x.arc(X+w/2,Y+h/2,Math.min(w,h)*.42,0,Math.PI*2);x.fill();}
  if(st==='night'){const g=x.createRadialGradient(X+w/2,Y+h*.55,10,X+w/2,Y+h*.55,Math.max(w,h)*.62);g.addColorStop(0,'rgba(255,68,56,.42)');g.addColorStop(1,'rgba(255,68,56,0)');x.fillStyle=g;x.fillRect(X,Y,w,h);}
  x.restore();if(P.edge){x.strokeStyle=P.edge;x.lineWidth=2;cardRR(x,X,Y,w,h,40);x.stroke();}}
const STORY_T={product:'Продукт',quote:'Цитата',question:'Вопрос клиента',fact:'Факт дня'};
const storyAll=s=>{const l=String(s.link||'').trim().replace(/^https?:\/\/(www\.)?/i,'').replace(/\/$/,'');return [String(s.phone||'').trim(),l].filter(Boolean).join(' · ');};   /* 4.27.2: в подписи — и телефон, и ник */
const storyHandle=s=>{const l=String(s.link||'').trim().replace(/^https?:\/\/(www\.)?/i,'').replace(/\/$/,'');return l||String(s.phone||'').trim()||'';};

/* S = {tpl, style, R (данные препарата + img), note, badge, tip:{text,rule,q,a,pts[],kicker,term,tags[]}, sign:{name,salon,phone,link}, photo} */
async function drawStory(S){await fontsReady();
  const W=1080,H=1920,P=88,IW=W-2*P,st=CARD_ST[S.style]?S.style:cardStyle(),PL=CARD_ST[st],RED='#ff4438';
  const c=document.createElement('canvas'),x=c.getContext('2d');shSize(c,x,W,H);
  const LSp=v=>{try{x.letterSpacing=v;}catch(e){}};
  const setF=f=>{x.font=f;LSp(/Roboto Mono/.test(f)?(-0.045*parseFloat(f.split(' ')[1]))+'px':'0px');};
  const cl=t=>String(t||'').replace(/\s+([.,;:!?])/g,'$1').replace(/\s{2,}/g,' ').trim();
  /* 4.30: переносы по смыслу — «имя в кавычках» и короткие предлоги не отрываются */
  const toks=par=>{const ws=par.split(/\s+/).filter(Boolean),o=[];let q='';
    ws.forEach(w=>{if(q){q+=' '+w;if(w.indexOf('»')>=0){o.push(q);q='';}return;}if(w.indexOf('«')>=0&&w.indexOf('»')<0){q=w;return;}o.push(w);});if(q)o.push(q);
    for(let i=o.length-1;i>0;i--)if(/^[·—–]$/.test(o[i])&&i<o.length-1){o.splice(i-1,3,o[i-1]+' '+o[i]+' '+o[i+1]);i--;}
    const m=[];for(let i=0;i<o.length;i++){if(i<o.length-1&&/^[а-яё]{1,2}$/.test(o[i].replace(/[«(]/g,''))){o[i+1]=o[i]+' '+o[i+1];continue;}if(m.length&&/^[A-ZА-ЯЁ][.,;:]?$/.test(o[i])){m[m.length-1]+=' '+o[i];continue;}m.push(o[i]);}return m;};
  const wrap=(t,f,w)=>{setF(f);const out=[];cl(t).split('\n').forEach(par=>{let line='';toks(par).flatMap(tk=>tk.indexOf(' ')>0&&x.measureText(tk).width>w?tk.split(' '):[tk]).forEach(word=>{const tr=line?line+' '+word:word;if(x.measureText(tr).width<=w||!line)line=tr;else{out.push(line);line=word;}});if(line)out.push(line);});return out;};
  const lines=(t,f,w,max)=>{let ls=wrap(t,f,w),ff=f;const bad=a=>(max&&a.length>max)||a.some(l=>x.measureText(l).width>w+1);if(bad(ls)){const m=f.match(/^(\S+) ([\d.]+)px (.+)$/);
      if(m)for(let z=+m[2]*0.94;z>=+m[2]*0.55;z*=0.94){ff=m[1]+' '+Math.round(z)+'px '+m[3];ls=wrap(t,ff,w);if(!bad(ls))break;}
      if(bad(ls)){if(window.__stCut)window.__stCut.push([f,max,String(t).slice(0,60)]);if(max&&ls.length>max){ls=ls.slice(0,max);ls[max-1]=ls[max-1].replace(/[\s,;:—–-]+$/,'');}}}
    setF(ff);ls.f=ff;return ls;};
  /* 4.30: текст сторис помещается целиком — подбираем вариант и кегль, без обрыва «…» */
  const fitT=(cands,w,maxH,sizes,wt)=>{for(const t of cands.map(cl).filter(Boolean))for(const z of sizes){const f=(wt||'400')+' '+z+'px Jost',lh=Math.round(z*1.38),n=wrap(t,f,w).length;if(n*lh<=maxH)return {t,f,lh,n};}return null;};
  /* хук: короткая законченная фраза — целиком (до 110 знаков), иначе часть до двоеточия или до запятой */
  const shortOf=t=>{t=cl(t).replace(/[:;,\s]+$/,'');if(!t)return [];if(!/[.!?»]$/.test(t))t+='.';const out=[],end=s=>s.replace(/[\s,:;—–-]+$/,'')+'.';
    if(t.length<=110)out.push(t);const i=t.search(/[:—–]\s/);if(i>=24&&i<=110)out.push(end(t.slice(0,i)));
    let k=-1,j=t.indexOf(', ');while(j>0&&j<=125){k=j;j=t.indexOf(', ',j+1);}if(k>=40)out.push(end(t.slice(0,k)));if(!out.length)out.push(t);return out;};
  const txt=(t,f,col,lh,X,Y,w,o={})=>{const ls=lines(t,f,w,o.max);const k=parseFloat(ls.f.split(' ')[1])/parseFloat(f.split(' ')[1]);lh=Math.round(lh*k);setF(ls.f);x.fillStyle=col;x.textAlign=o.al||'left';ls.forEach((l,i)=>x.fillText(l,X,Y+lh*.78+i*lh));x.textAlign='left';return ls.length*lh;};
  const caps=(t,f,col,X,Y,ls,al)=>{setF(f);LSp(ls||'4px');x.fillStyle=col;x.textAlign=al||'left';x.fillText(String(t).toUpperCase(),X,Y);x.textAlign='left';LSp('0px');};
  const fit=(im,X,Y,w,h,sh)=>{if(!im)return;const k=Math.min(w/im.width,h/im.height);const iw=im.width*k,ih=im.height*k;x.save();if(sh){x.shadowColor=sh;x.shadowBlur=70;x.shadowOffsetY=26;}x.drawImage(im,X+(w-iw)/2,Y+(h-ih)/2,iw,ih);x.restore();};
  const logo=(col,sub)=>{setF('600 58px Jost');x.fillStyle=col;x.fillText('KLAPP',P,236);setF('400 17px Jost');LSp('5px');x.fillStyle=sub;x.fillText('SKIN CARE SCIENCE',P+2,268);LSp('0px');};
  const sg=S.sign||{},who=(sg.name||sg.salon||'').trim(),roleL=signWho()==='косметолог'?'':'ваш '+signWho(),whoR=who&&roleL?who+' · '+roleL:who,hd=storyHandle(sg),hda=storyAll(sg),PHO=S.photo||null;
  const sign=(Y,ink,sub)=>{if(!who&&!PHO&&!hda)return;let TX=P;const D=112;
    if(PHO||who){const cx=P+D/2,cy=Y+D/2;x.save();x.beginPath();x.arc(cx,cy,D/2,0,Math.PI*2);x.clip();
      if(PHO){const k=Math.max(D/PHO.width,D/PHO.height);x.drawImage(PHO,cx-PHO.width*k/2,cy-PHO.height*k/2,PHO.width*k,PHO.height*k);}
      else{x.fillStyle=RED;x.fillRect(cx-D/2,cy-D/2,D,D);setF('500 40px Jost');x.fillStyle='#fff';x.textAlign='center';x.fillText(who.split(/\s+/).slice(0,2).map(w=>w.charAt(0)).join('').toUpperCase(),cx,cy+14);x.textAlign='left';}
      x.restore();if(PHO){x.strokeStyle=RED;x.lineWidth=3;x.beginPath();x.arc(cx,cy,D/2+6,0,Math.PI*2);x.stroke();}TX=P+D+32;}
    const l1=whoR||hda,l2=who?(hda||(sg.name&&sg.salon?sg.salon:'ваш '+signWho())):'';
    setF('500 38px Jost');x.fillStyle=ink;x.fillText(lines(l1,'500 38px Jost',W-P-TX,1)[0]||'',TX,Y+(l2?48:68));
    if(l2){setF('400 32px Jost');x.fillStyle=sub;x.fillText(lines(l2,'400 32px Jost',W-P-TX,1)[0]||'',TX,Y+94);}};
  /* 4.29: подпись в сторис «Продукт» — фото (или инициалы), имя и контакты; без подписи — запасной текст */
  const pill=(bg,stroke,ink,accent,fallback)=>{const Y=1650,Hh=120;x.fillStyle=bg;cardRR(x,P,Y,IW,Hh,60);x.fill();if(stroke){x.strokeStyle=stroke;x.lineWidth=2;x.stroke();}
    if(!who&&!PHO&&!hda){setF('400 32px Jost');x.fillStyle=ink;x.fillText(lines(fallback,'400 32px Jost',IW-88,1)[0]||'',P+44,Y+71);return;}
    let TX=P+44;if(PHO||who){const D=88,cx=P+16+D/2,cy=Y+Hh/2;x.save();x.beginPath();x.arc(cx,cy,D/2,0,Math.PI*2);x.clip();
      if(PHO){const k=Math.max(D/PHO.width,D/PHO.height);x.drawImage(PHO,cx-PHO.width*k/2,cy-PHO.height*k/2,PHO.width*k,PHO.height*k);}
      else{x.fillStyle=RED;x.fillRect(cx-D/2,cy-D/2,D,D);setF('500 32px Jost');x.fillStyle='#fff';x.textAlign='center';x.fillText(who.split(/\s+/).slice(0,2).map(w=>w.charAt(0)).join('').toUpperCase(),cx,cy+11);x.textAlign='left';}
      x.restore();TX=P+16+D+24;}
    const mw=W-P-36-TX,l1=whoR||hda,l2=who?hda:'';
    if(l2){setF('500 32px Jost');x.fillStyle=ink;x.fillText(lines(l1,'500 32px Jost',mw,1)[0]||'',TX,Y+52);setF('400 28px Jost');x.fillStyle=accent;x.fillText(lines(l2,'400 28px Jost',mw,1)[0]||'',TX,Y+92);}
    else{setF('500 34px Jost');x.fillStyle=who?ink:accent;x.fillText(lines(l1,'500 34px Jost',mw,1)[0]||'',TX,Y+72);}};
  const R=Object.assign({},S.R||{}),T=S.tip||{};if(R.kind==='kit'&&R.sub)R.name=R.sub;
  /* 4.30: длинное название — линия (или тип средства) на одной строке, имя препарата на другой */
  const nmT=(f,w)=>{const n=cl(R.name);if(wrap(n,f,w).length<=1)return n;const L=cl(R.line);
    if(L&&n.toLowerCase().indexOf(L.toLowerCase()+' ')===0)return n.slice(0,L.length)+'\n'+n.slice(L.length+1);const i=n.indexOf('«');return i>0?n.slice(0,i).trim()+'\n'+n.slice(i):n;};
  const hookC=()=>shortOf(firstSent(R.desc||(R.kit&&R.kit.intro)||'',9999)).concat([(R.effects||[]).slice(0,3).map(e=>String(e).replace(/[.;]+$/,'')).join(' · ')],[cl(R.when)]).filter(Boolean);

  if(S.tpl==='product'){const note=cl(S.note);
    if(st==='classic'){x.fillStyle=RED;x.fillRect(0,0,W,H);const g=x.createRadialGradient(W*.1,H*.95,10,W*.1,H*.95,1200);g.addColorStop(0,'rgba(120,12,6,.38)');g.addColorStop(1,'rgba(120,12,6,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
      logo('#fff','rgba(255,255,255,.75)');caps(R.line||'','500 27px Jost','rgba(255,255,255,.88)',P,350,'5px');
      const th=txt(nmT('300 100px Jost',IW),'300 100px Jost','#fff',104,P,372,IW,{max:3});
      const fn=note?fitT([note],IW,340,[40,36,32,28,25]):fitT(hookC(),IW,170,[40,36]),nh=fn?fn.n*fn.lh:0;const PY=372+th+44,PH2=Math.max(480,Math.min(800,1600-PY-(nh?nh+44:0)));
      x.fillStyle='#fff';cardRR(x,P,PY,IW,PH2,48);x.fill();fit(R.img,P+60,PY+50,IW-120,PH2-100,'rgba(0,0,0,.16)');
      const bd=cl(S.badge);if(bd){const cx=W-P-70,cy=PY+20,r=122;x.save();x.translate(cx,cy);x.rotate(-0.21);x.fillStyle='#111';x.beginPath();x.arc(0,0,r,0,Math.PI*2);x.fill();
        const bl=lines(bd,'500 33px Jost',r*1.55,3);setF('500 33px Jost');x.fillStyle='#fff';x.textAlign='center';bl.forEach((l,i)=>x.fillText(l,0,(i-(bl.length-1)/2)*40+12));x.textAlign='left';x.restore();}
      if(fn)txt(fn.t,fn.f,'#fff',fn.lh,P,PY+PH2+40,IW);
      pill('#fff','', '#111',RED,[R.line,R.art?'арт. '+R.art:''].filter(Boolean).join(' · '));}
    else if(st==='cream'){cardBg(x,W,H,'cream');
      setF('400 26px "Roboto Mono"');LSp('6px');x.fillStyle=PL.mute;x.textAlign='center';x.fillText(('KLAPP · '+(R.line||'')).toUpperCase(),W/2,250);x.textAlign='left';LSp('0px');
      x.fillStyle='#e9dfd2';x.beginPath();x.arc(W/2,790,370,0,Math.PI*2);x.fill();fit(R.img,W/2-310,790-320,620,640,'rgba(80,50,20,.16)');
      let y=1220;y+=txt(nmT('300 90px Jost',IW),'300 90px Jost',PL.ink,96,W/2,y,IW,{max:2,al:'center'});
      const room=(PHO?1560:1604)-y-30,fb=note?fitT([note],IW-40,room,[40,36,32,29]):fitT(hookC(),IW-40,room,[40,36,33]);
      if(fb){y+=30;txt(fb.t,fb.f,PL.grey,fb.lh,W/2,y,IW-40,{al:'center'});}
      if(PHO){const D=84,cx=W/2,cy=1622;x.save();x.beginPath();x.arc(cx,cy,D/2,0,Math.PI*2);x.clip();const k=Math.max(D/PHO.width,D/PHO.height);x.drawImage(PHO,cx-PHO.width*k/2,cy-PHO.height*k/2,PHO.width*k,PHO.height*k);x.restore();}else{x.fillStyle=RED;x.fillRect(W/2-30,1640,60,4);}
      if(who){setF('500 36px Jost');x.fillStyle=PL.ink;x.textAlign='center';x.fillText(lines(whoR,'500 36px Jost',IW,1)[0],W/2,1706);}
      if(hda){setF('400 32px Jost');x.fillStyle=RED;x.textAlign='center';x.fillText(lines(hda,'400 32px Jost',IW,1)[0],W/2,who?1752:1706);}
      setF('400 20px "Roboto Mono"');LSp('5px');x.fillStyle=PL.mute;x.textAlign='center';x.fillText('MADE IN GERMANY',W/2,1836);x.textAlign='left';LSp('0px');}
    else{x.fillStyle=PL.paper;x.fillRect(0,0,W,H);
      logo('#fff','rgba(255,255,255,.6)');caps(cl(S.badge)||'Рекомендую','500 27px Jost',RED,P,350,'5px');
      const th=txt(nmT('300 98px Jost',IW),'300 98px Jost','#fff',102,P,372,IW,{max:3});
      const fn=note?fitT([note],IW,340,[40,36,32,28,25]):fitT(hookC(),IW,170,[40,36]),nh=fn?fn.n*fn.lh:0;const PY=372+th+40,PH2=Math.max(480,Math.min(860,1600-PY-(nh?nh+40:0)));
      const g=x.createRadialGradient(W/2,PY+PH2*.55,10,W/2,PY+PH2*.55,620);g.addColorStop(0,'rgba(255,68,56,.5)');g.addColorStop(1,'rgba(255,68,56,0)');x.fillStyle=g;x.fillRect(0,PY-200,W,PH2+400);
      fit(R.img,P+40,PY,IW-80,PH2,'rgba(0,0,0,.5)');
      if(fn)txt(fn.t,fn.f,'#c9c3c0',fn.lh,P,PY+PH2+40,IW);
      pill('rgba(255,255,255,.08)','rgba(255,255,255,.22)','#fff','#ff8a7e',[R.line,R.art?'арт. '+R.art:''].filter(Boolean).join(' · '));}
    return c;}

  /* «Совет эксперта»: цитата, вопрос клиента, факт дня */
  if(st==='classic'){x.fillStyle='#fff';x.fillRect(0,0,W,H);}else cardBg(x,W,H,st);
  logo(PL.ink,PL.grey);
  const top=(tot,min)=>Math.round(Math.max(min,(380+1560-tot)/2));
  if(S.tpl==='quote'){const tl=lines(T.text,'300 82px Jost',IW,8).length,rule=cl(T.rule),rl=rule?lines(rule,'400 42px Jost',IW-96,4).length:0,bh=rl*58+130;
    const y0=top(170+tl*96+(rule?60+bh:0),330);setF('400 300px Georgia,"Times New Roman",serif');x.fillStyle=RED;x.fillText('“',P-8,y0+230);
    let y=y0+170;y+=txt(T.text,'300 82px Jost',PL.ink,96,P,y,IW,{max:8});
    if(rule){y+=60;x.fillStyle=PL.soft;cardRR(x,P,y,IW,bh,36);x.fill();if(PL.edge){x.strokeStyle=PL.edge;x.lineWidth=2;x.stroke();}
      caps('Главное правило','500 25px Jost',RED,P+48,y+66,'4px');txt(rule,'400 42px Jost',PL.ink,58,P+48,y+88,IW-96,{max:4});}}
  else if(S.tpl==='question'){const q='«'+cl(T.q).replace(/^[«"]|[»"]$/g,'')+'»',qh=lines(q,'300 88px Jost',IW,4).length*100,ah=lines(T.a,'400 48px Jost',IW,5).length*68;
    const pts=(T.pts||[]).map(cl).filter(Boolean).slice(0,3);const y0=top(110+qh+96+ah+(pts.length?56+230:0),300);
    const chip='ВОПРОС ОТ КЛИЕНТА';setF('500 27px Jost');LSp('3px');const cw=x.measureText(chip).width+56;x.fillStyle=RED;cardRR(x,P,y0,cw,62,31);x.fill();x.fillStyle='#fff';x.fillText(chip,P+28,y0+41);LSp('0px');
    let y=y0+110;y+=txt(q,'300 88px Jost',PL.ink,100,P,y,IW,{max:4});
    y+=50;x.fillStyle=PL.line;x.fillRect(P,y,IW,2);y+=44;
    y+=txt(T.a,'400 48px Jost',PL.grey,68,P,y,IW,{max:5});
    if(pts.length){y+=56;const gap=24,bw=(IW-gap*(pts.length-1))/pts.length,bh=230;
      pts.forEach((p,i)=>{const X=P+i*(bw+gap);x.strokeStyle=PL.edge||'#e6e3dd';x.lineWidth=2;cardRR(x,X,y,bw,bh,28);x.stroke();
        setF('500 52px Jost');x.fillStyle=PL.ink;x.fillText('0'+(i+1),X+28,y+76);txt(p,'400 33px Jost',PL.grey,42,X+28,y+100,bw-56,{max:3});});}}
  else{const th=lines(T.term,'300 100px Jost',IW,2).length*104,tl=lines(T.text,'400 50px Jost',IW-96,9),bh=tl.length*74+96,tags=(T.tags||[]).map(cl).filter(Boolean).slice(0,4);
    const y0=top(22+th+50+bh+(tags.length?36+64:0),330);
    caps('Факт дня'+(T.kicker&&T.kicker!==T.term?' · '+T.kicker:''),'500 27px Jost',RED,P,y0,'5px');
    let y=y0+22;y+=txt(T.term,'300 100px Jost',PL.ink,104,P,y,IW,{max:2});y+=50;
    x.fillStyle=PL.sp;cardRR(x,P,y,IW,bh,40);x.fill();if(PL.edge){x.strokeStyle=PL.edge;x.lineWidth=2;x.stroke();}
    txt(T.text,'400 50px Jost',PL.ink,74,P+48,y+48,IW-96,{max:9});y+=bh+36;
    let tx=P;tags.forEach(t=>{setF('400 32px Jost');const w=x.measureText(t).width+52;if(tx+w>W-P){tx=P;y+=80;}if(y>1500)return;
      x.fillStyle=PL.sp;cardRR(x,tx,y,w,64,32);x.fill();if(PL.edge){x.strokeStyle=PL.edge;x.lineWidth=2;x.stroke();}x.fillStyle=PL.grey;x.fillText(t,tx+26,y+43);tx+=w+14;});}
  sign(1616,PL.ink,PL.grey);
  return c;}

/* --- сторис из карточки препарата --- */
function storyBadge(R){const e=(R.effects||[]).map(s=>String(s).replace(/[.;]+$/,'')).find(s=>s.length<=26);return e?e.charAt(0).toLowerCase()+e.slice(1):'мой выбор';}
async function storyFromRec(id,o){const R=recData(id);if(!R)return null;
  if(PH[id]){try{const im=new Image();im.src=PH[id];await im.decode();R.img=im;}catch(e){}}
  const sd=await sigData();return drawStory({tpl:'product',style:o.style,R,note:o.note,badge:cardStyleBadge(o.style,R),sign:sd.sign,photo:sd.photo});}
const cardStyleBadge=(st,R)=>st==='night'?(R.kind==='kit'?'Процедура в моём кабинете':'Рекомендую'):storyBadge(R);

/* --- «Совет эксперта» --- */
let TIP=null;
function tipFact(src){let term='',text='',kicker='',tags=[];
  const g=src&&src.indexOf('g:')===0?gById[src.slice(2)]:null;
  if(g){term=g.n;text=cut(firstSent(g.d)+(g.d.length>firstSent(g.d).length?' '+firstSent(g.d.slice(firstSent(g.d).length).trim()):''),300);kicker=D.gcats[g.c]||'';}
  else{const F=factPool();const n=dayN();const f=n%2===0?F.A[(n/2)%F.A.length]:F.B[((n-1)/2)%F.B.length];kicker=f.c||'';
    const gg=f.g&&gById[f.g];if(gg){term=gg.n;text=cut(firstSent(gg.d),300);}else{const m=String(f.t).match(/^(.{3,60}?)(?: — |: )(.+)$/);if(m){term=m[1];text=m[2].charAt(0).toUpperCase()+m[2].slice(1);}else{term='Знаете ли вы?';text=f.t;}}}
  return {term,text,kicker,tags};}
function tipAsk(src){const fact=(src==='fact'||String(src).indexOf('g:')===0)?tipFact(src):null;
  TIP={tpl:fact?'fact':(STORY_T[src]&&src!=='product'?src:'quote'),fact:fact||tipFact('fact')};
  sheet(`<b>Сторис «Совет эксперта»</b><p class="snote" style="margin:-6px 0 2px">Картинка 1080×1920 для сторис — с вашим именем и контактами.</p>
  <div class="fsz stsg" role="group" aria-label="Шаблон">${['quote','question','fact'].map(k=>`<button data-tiptpl="${k}" aria-pressed="${TIP.tpl===k}">${STORY_T[k]}</button>`).join('')}</div>
  ${stStyleSeg()}
  <div class="recpv story" id="recpv"><span>Готовлю превью…</span></div>
  <div id="tipf">${tipFields()}</div>
  <div id="sigw">${sigSeg()}</div>
  <button class="btn red" data-tipgo>Отправить картинкой</button><button class="cx2" data-fmt="x">Отмена</button>`);
  const fc=document.querySelector('#fmtm .fmtc');if(fc)fc.classList.add('recs');tipBind();tipPreview();}
const stStyleSeg=()=>`<div class="fsz stsg" role="group" aria-label="Стиль">${Object.keys(CARD_ST).map(k=>`<button data-recst="${k}" aria-pressed="${cardStyle()===k}"><i class="stdot st-${k}" aria-hidden="true"></i>${CARD_ST[k].n}</button>`).join('')}</div>`;
function tipFields(){const t=TIP.tpl,F=TIP.fact,v=k=>esc((TIP[t+'_'+k]!==undefined?TIP[t+'_'+k]:'')||'');
  if(t==='quote')return `<label class="vf"><span>Совет</span><textarea id="tip-text" rows="3" maxlength="220" placeholder="Например: осень — лучшее время для ретинола: солнце мягче, кожа успевает восстановиться">${v('text')}</textarea></label>
   <label class="vf"><span>Главное правило · по желанию</span><input id="tip-rule" maxlength="120" value="${v('rule')}" placeholder="Например: SPF каждый день, даже в пасмурную погоду"></label>`;
  if(t==='question')return `<label class="vf"><span>Вопрос клиента</span><input id="tip-q" maxlength="90" value="${v('q')}" placeholder="Например: можно ли ретинол осенью?"></label>
   <label class="vf"><span>Ваш ответ</span><textarea id="tip-a" rows="3" maxlength="260" placeholder="Коротко, 2–3 предложения">${v('a')}</textarea></label>
   <div class="vgrid3">${[1,2,3].map(i=>`<label class="vf"><span>Пункт ${i}</span><input id="tip-p${i}" maxlength="34" value="${v('p'+i)}" placeholder="${['вечером','2–3 раза в неделю','SPF утром'][i-1]}"></label>`).join('')}</div>`;
  return `<label class="vf"><span>Заголовок</span><input id="tip-term" maxlength="60" value="${esc(TIP.fact_term!==undefined?TIP.fact_term:F.term)}"></label>
   <label class="vf"><span>Текст</span><textarea id="tip-ftext" rows="4" maxlength="320">${esc(TIP.fact_ftext!==undefined?TIP.fact_ftext:F.text)}</textarea></label>
   <label class="vf"><span>Метки через запятую · по желанию</span><input id="tip-tags" maxlength="80" value="${v('tags')}" placeholder="успокаивает, после пилингов"></label>`;}
function tipBind(){let t=0;document.querySelectorAll('#tipf input,#tipf textarea').forEach(el=>el.addEventListener('input',()=>{TIP[TIP.tpl+'_'+el.id.replace(/^tip-/,'')]=el.value;clearTimeout(t);t=setTimeout(tipPreview,450);}));}
function tipData(){const t=TIP.tpl,g=k=>String(TIP[t+'_'+k]||'').trim(),F=TIP.fact;
  if(t==='quote')return {text:g('text')||'Осень — лучшее время для ретинола: солнце мягче, а кожа успевает восстановиться до зимы.',rule:g('rule')};
  if(t==='question')return {q:g('q')||'Можно ли ретинол осенью?',a:g('a')||'Да — осень лучшее время для ретиноидов. Вводите постепенно и поддерживайте барьер.',pts:[1,2,3].map(i=>g('p'+i))};
  return {term:TIP.fact_term!==undefined?String(TIP.fact_term).trim():F.term,text:TIP.fact_ftext!==undefined?String(TIP.fact_ftext).trim():F.text,kicker:F.kicker,tags:g('tags').split(/\s*,\s*/).filter(Boolean)};}
async function tipCanvas(){const sd=await sigData();return drawStory({tpl:TIP.tpl,style:cardStyle(),tip:tipData(),sign:sd.sign,photo:sd.photo});}
async function tipPreview(){const box=$('#recpv');if(!box||!TIP)return;const n=tipPreview.n=(tipPreview.n||0)+1;const c=await tipCanvas();if(!$('#recpv')||n!==tipPreview.n)return;$('#recpv').innerHTML=`<img src="${c.toDataURL('image/jpeg',0.8)}" alt="Превью сторис">`;}
function storyClick(d,b){
  if(d.tipsty){if(isDemo()){toast('Сторис — с кодом доступа');return true;}tipAsk(d.tipsty);return true;}
  if(d.tiptpl&&TIP){TIP.tpl=d.tiptpl;document.querySelectorAll('[data-tiptpl]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.tiptpl===TIP.tpl));const f=$('#tipf');if(f){f.innerHTML=tipFields();tipBind();}tipPreview();return true;}
  if(d.sigo){const o=sigOpt();if(d.sigo==='off')o.off=!o.off;else o[d.sigo]=!o[d.sigo];LSset('klapp-sigo',{ph:o.ph?1:0,nm:o.nm?1:0,ct:o.ct?1:0,nk:o.nk?1:0,off:o.off?1:0});
    const w=$('#sigw');if(w)w.innerHTML=sigSeg();if($('#tipf'))tipPreview();else if($('#recpv')&&RECF.id)recPreview(RECF.id);return true;}
  if(d.recst){setCardStyle(d.recst);document.querySelectorAll('[data-recst]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.recst===d.recst));
    if($('#tipf'))tipPreview();else if($('#recpv')&&RECF.id)recPreview(RECF.id);else render(false);return true;}
  if(d.recfmt){RECF.fmt=d.recfmt;document.querySelectorAll('[data-recfmt]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.recfmt===RECF.fmt));
    const m=document.querySelector('#fmtm .fmtc');if(m)m.classList.toggle('isstory',RECF.fmt==='story');if(RECF.id)recPreview(RECF.id);return true;}
  if('tipgo' in d&&TIP){const t=TIP.tpl;SHEET_JOB={title:'Сторис',file:'KLAPP-storis-'+t,short:STORY_T[t],canvas:()=>tipCanvas()};runFormat('png');return true;}
  return false;}
let RECF={id:'',fmt:'card'};
/* 4.26: что показывать в подписи — фото, имя, контакты, ник; «Инкогнито» — без личных данных */
const sigOpt=()=>{const o=LS('klapp-sigo',null)||{};return {ph:o.ph!==0,nm:o.nm!==0,ct:o.ct!==0,nk:o.nk!==0,off:o.off===1};};
async function sigData(){const o=sigOpt();if(o.off)return {sign:{name:'',salon:'',phone:'',link:''},photo:null};
  const accN=(signWho()!=='косметолог'&&typeof ACC!=='undefined'&&ACC&&ACC.n)||'';   /* 4.30: у менеджера, партнёра, тренера — имя из кода, если не заполнено */
  return {sign:{name:o.nm?QZS.name||accN:'',salon:o.nm?PRO.salon||'':'',phone:o.ct?PRO.phone||'':'',link:o.nk?PRO.link||'':''},photo:o.ph?await proPhotoImg():null};}
function sigSeg(){const o=sigOpt(),av=[['ph','Фото',!!PROPH],['nm','Имя',!!(QZS.name||PRO.salon||(signWho()!=='косметолог'&&ACC&&ACC.n))],['ct','Контакты',!!PRO.phone],['nk','Ник',!!PRO.link]].filter(a=>a[2]);
  if(!av.length)return '<p class="snote">Имя, контакты, ник и фото для подписи — в Настройках, «Мои контакты для клиентов».</p>';
  return `<div class="sigo" role="group" aria-label="Подпись"><span>Подпись:</span>${av.map(([k,l])=>`<button data-sigo="${k}" aria-pressed="${!o.off&&o[k]}" ${o.off?'disabled':''}>${l}</button>`).join('')}<button data-sigo="off" aria-pressed="${o.off}">Инкогнито</button></div>`;}
window.__klappStory={draw:drawStory,data:id=>recData(id),styles:()=>Object.keys(CARD_ST),style:cardStyle,tip:()=>TIP&&{tpl:TIP.tpl,data:tipData()},rec:(id,o)=>recCanvas(id,o),ask:t=>tipAsk(t),tipCanvas:()=>tipCanvas(),items:re=>Object.keys(itemById).filter(k=>new RegExp(re).test(k))};
