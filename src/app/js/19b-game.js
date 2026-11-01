/* 4.6: секретная игра «Путь к Exo|Gen» — вход долгим нажатием на портрет Герхарда в «Бренде».
   Падающие препараты: два одинаковых сливаются в следующий по цепочке. Финал — Exo|Gen → «Золотой Герхард».
   Своя физика кругов (без библиотек), canvas, работает офлайн. Префикс классов gm-. Рекорд и открытия — QZS.gm (едут в резервной копии). */
const GM_CHAIN=['home:1202','home:C1001','home:2505','home:1706','home:1954','home:1802','home:2530','home:C6002','home:C3102','home:C2002','home:2523','home:4306','home:C9005','home:A9011','home:A9100'];
const GM_BG=['#E4EEF6','#DCEFEF','#E3F1DD','#F2EDD5','#F6E3D4','#F4DCDF','#DAE7F6','#FFF0C4','#E7E1F4','#F5DEE9','#E6E4DF','#EDE0D4','#D9E8E2','#E5EAF5','#FFE9A8'];
const GM_RING=['#9DB7CC','#8CC2C1','#9FC495','#C9BC86','#D6A585','#CF959D','#90AED6','#E2BE52','#A897D2','#D293B0','#ABA79C','#BF9E83','#86B3A1','#9AA8CC','#C9961E'];
const GM_TOP=GM_CHAIN.length-1, GM_SPAWN=5;
QZS.gm=QZS.gm||{best:0,seen:0,plays:0,mute:false};
let GM=null;
const gmItem=lv=>itemById[GM_CHAIN[lv]];
const gmName=lv=>{const it=gmItem(lv);return it?it._l.name+' · '+it.name:'';};
const gmLine=lv=>{const it=gmItem(lv);return it?it._l.name:'';};
const gmPts=lv=>(lv+1)*(lv+2)/2;
let GM_IMG=null;
function gmImgs(){if(GM_IMG)return GM_IMG;GM_IMG=GM_CHAIN.map(id=>{const im=new Image();im.decoding='async';if(PH[id])im.src=PH[id];return im;});return GM_IMG;}

/* ---------- вход: долгое нажатие на портрет ---------- */
(function(){let t=0,sx=0,sy=0,el=null;
  const stop=()=>{clearTimeout(t);t=0;if(el)el.classList.remove('gm-hold');el=null;};
  document.addEventListener('pointerdown',e=>{const im=e.target.closest&&e.target.closest('[data-gmh]');if(!im)return;stop();el=im;sx=e.clientX;sy=e.clientY;im.classList.add('gm-hold');
    t=setTimeout(()=>{const x=el;stop();if(x){buzz(30);gmOpen();}},900);},{passive:true});
  document.addEventListener('pointermove',e=>{if(t&&Math.hypot(e.clientX-sx,e.clientY-sy)>12)stop();},{passive:true});
  ['pointerup','pointercancel','scroll'].forEach(k=>document.addEventListener(k,()=>{if(t)stop();},{passive:true,capture:true}));
  document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('[data-gmh]'))e.preventDefault();});
})();

/* ---------- оболочка: пролёт препаратов → заставка → игра ---------- */
function gmOpen(){
  if(document.getElementById('gm'))return;
  gmImgs();
  const el=document.createElement('div');el.id='gm';el.className='gm gm-intro';el.setAttribute('role','dialog');el.setAttribute('aria-label','Секретная игра «Путь к Exo|Gen»');
  const fly=[];for(let k=0;k<34;k++){const lv=k%GM_CHAIN.length,id=GM_CHAIN[lv];if(!PH[id])continue;const a=(k*137.5)%360*Math.PI/180,d=70+((k*53)%40);
    fly.push(`<img class="gm-fly" src="${PH[id]}" alt="" style="--dx:${(Math.cos(a)*d).toFixed(1)}vmax;--dy:${(Math.sin(a)*d).toFixed(1)}vmax;--dl:${(k*38)}ms;--rt:${((k*47)%60)-30}deg">`);}
  el.innerHTML=`<div class="gm-warp">${fly.join('')}</div>
   <div class="gm-title"><p class="gm-k">Секретная игра</p><h2>Путь к Exo|Gen</h2><p class="gm-d">Соединяйте два одинаковых препарата — получится следующий. Пятнадцать ступеней: от Clean & Active до Exo|Gen.</p>${QZS.gm.best?`<p class="gm-rec">Ваш рекорд: <b>${QZS.gm.best}</b></p>`:''}<button class="btn red" data-gmplay>Играть</button><button class="gm-lnk" data-gmchain>Посмотреть цепочку</button><button class="gm-lnk" data-gmx>Выйти</button></div>
   <div class="gm-game" hidden>
    <div class="gm-bar"><button class="gm-ic" data-gmx aria-label="Закрыть">✕</button><div class="gm-sc"><small>Счёт</small><b id="gm-s">0</b></div><div class="gm-sc"><small>Рекорд</small><b id="gm-b">${QZS.gm.best||0}</b></div><div class="gm-nx"><small>Дальше</small><canvas id="gm-n" width="72" height="72"></canvas></div><button class="gm-ic" data-gmmute aria-label="Звук">${QZS.gm.mute?'🔇':'🔊'}</button></div>
    <div class="gm-box"><canvas id="gm-c"></canvas><div class="gm-msg" id="gm-m" aria-live="polite"></div></div>
    <button class="gm-strip" data-gmchain aria-label="Цепочка препаратов">${GM_CHAIN.map((id,lv)=>`<i class="${lv<=Math.max(QZS.gm.seen,GM_SPAWN-1)?'on':''}" style="--bg:${GM_BG[lv]}">${PH[id]&&lv<=Math.max(QZS.gm.seen,GM_SPAWN-1)?`<img src="${PH[id]}" alt="">`:'?'}</i>`).join('')}</button>
   </div>`;
  document.body.appendChild(el);document.documentElement.classList.add('gm-on');
  try{history.pushState(Object.assign({},state,{gmo:1}),'');}catch(e){}
  setTimeout(()=>{if(el.isConnected)el.classList.replace('gm-intro','gm-menu');},1900);
}
function gmClose(){const el=document.getElementById('gm');if(!el)return;gmStop();el.classList.add('gm-out');document.documentElement.classList.remove('gm-on');setTimeout(()=>el.remove(),300);}
window.addEventListener('popstate',e=>{if(document.getElementById('gm')&&!(e.state&&e.state.gmo))gmClose();});
document.addEventListener('visibilitychange',()=>{if(GM)GM.paused=document.hidden;if(GM&&!document.hidden)GM.last=performance.now();});

function gmChainSheet(){
  const open=Math.max(QZS.gm.seen,GM_SPAWN-1);
  const box=document.createElement('div');box.className='gm-sheet';
  box.innerHTML=`<div class="gm-sh"><b>Цепочка</b><button class="gm-ic" data-gmshx aria-label="Закрыть">✕</button></div><ol>${GM_CHAIN.map((id,lv)=>{const on=lv<=open;return `<li class="${on?'':'off'}"><span class="gm-cc" style="--bg:${GM_BG[lv]};--rg:${GM_RING[lv]}">${on&&PH[id]?`<img src="${PH[id]}" alt="">`:'?'}</span><span><small>${lv+1} · ${on?esc(gmLine(lv)):'ещё не открыто'}</small>${on?nice(gmItem(lv).name):'···'}</span></li>`;}).join('')}</ol>`;
  document.getElementById('gm').appendChild(box);
}

/* ---------- игра ---------- */
function gmStart(){
  const el=document.getElementById('gm');if(!el)return;
  el.classList.remove('gm-menu','gm-intro');el.querySelector('.gm-title').hidden=true;el.querySelector('.gm-game').hidden=false;
  const cv=document.getElementById('gm-c'),box=cv.parentElement;
  const W=box.clientWidth,H=Math.round(Math.min(box.clientHeight,W*1.55)),dpr=Math.min(2.5,window.devicePixelRatio||1);
  cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';
  const R=lv=>W*.052*Math.pow(1.142,lv);
  const top=R(GM_SPAWN-1)*2+14;
  GM={cv,ctx:cv.getContext('2d'),W,H,dpr,R,top,bodies:[],score:0,aim:W/2,cur:gmRand(),next:gmRand(),cool:0,over:0,ended:false,paused:false,last:performance.now(),fx:[],seen:QZS.gm.seen,goldNow:false,uid:0,raf:0};
  QZS.gm.plays=(QZS.gm.plays||0)+1;qzSave();
  gmNext();gmScore();
  const pos=e=>{const r=cv.getBoundingClientRect();return e.clientX-r.left;};
  cv.onpointerdown=e=>{if(GM.ended)return;cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);GM.aim=pos(e);GM.down=true;};
  cv.onpointermove=e=>{if(GM.down||e.pointerType==='mouse')GM.aim=pos(e);};
  cv.onpointerup=e=>{if(!GM.down)return;GM.down=false;GM.aim=pos(e);gmDrop();};
  cv.onpointercancel=()=>{GM.down=false;};
  GM.raf=requestAnimationFrame(gmLoop);
}
function gmStop(){if(GM){cancelAnimationFrame(GM.raf);GM.ended=true;}GM=null;}
function gmRand(){const w=[5,4,3,2,1];let r=Math.random()*15;for(let i=0;i<w.length;i++){r-=w[i];if(r<0)return i;}return 0;}
function gmDrop(){
  if(!GM||GM.ended||GM.cool>0)return;const r=GM.R(GM.cur);
  const x=Math.max(r,Math.min(GM.W-r,GM.aim));
  GM.bodies.push({id:++GM.uid,x,y:GM.top-r-4,vx:0,vy:60,r,lv:GM.cur,age:0,pop:0});
  GM.cur=GM.next;GM.next=gmRand();GM.cool=.42;gmNext();buzz(6);
}
function gmNext(){const c=document.getElementById('gm-n');if(!c||!GM)return;const x=c.getContext('2d');x.clearRect(0,0,72,72);gmDisc(x,36,36,26,GM.next,1);}
function gmScore(){const s=document.getElementById('gm-s'),b=document.getElementById('gm-b');if(s&&GM)s.textContent=GM.score;if(b)b.textContent=Math.max(QZS.gm.best||0,GM?GM.score:0);}
function gmMsg(t,long){const m=document.getElementById('gm-m');if(!m)return;m.innerHTML=t;m.classList.remove('in');void m.offsetWidth;m.classList.add('in');clearTimeout(gmMsg.t);gmMsg.t=setTimeout(()=>m.classList.remove('in'),long?3200:2000);}
function gmSnd(lv){if(QZS.gm.mute)return;const c=audioCtx();if(!c)return;const t=c.currentTime+.01,f=330*Math.pow(1.0595,lv*2);tone(c,t,f,.16,'sine',.06);tone(c,t+.06,f*1.5,.16,'sine',.035);}
function gmDisc(x,cx,cy,r,lv,s){
  s=s||1;r*=s;const gold=lv===GM_TOP;
  x.save();x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);
  if(gold){const g=x.createRadialGradient(cx-r*.3,cy-r*.4,r*.1,cx,cy,r);g.addColorStop(0,'#FFF8E1');g.addColorStop(.6,'#FFE08A');g.addColorStop(1,'#E2A824');x.fillStyle=g;}else x.fillStyle=GM_BG[lv];
  x.fill();x.lineWidth=Math.max(1.5,r*.07);x.strokeStyle=GM_RING[lv];x.stroke();
  const im=GM_IMG&&GM_IMG[lv];
  if(im&&im.complete&&im.naturalWidth){const k=Math.min(r*1.5/im.naturalWidth,r*1.62/im.naturalHeight);const w=im.naturalWidth*k,h=im.naturalHeight*k;x.beginPath();x.arc(cx,cy,r*.93,0,Math.PI*2);x.clip();x.drawImage(im,cx-w/2,cy-h/2+r*.02,w,h);}
  else{x.fillStyle='#1d1d1b';x.font=`400 ${Math.round(r*.7)}px "Roboto Mono",monospace`;x.textAlign='center';x.textBaseline='middle';x.fillText(String(lv+1),cx,cy);}
  x.restore();
  if(gold){x.save();x.globalAlpha=.55+.25*Math.sin(performance.now()/300);x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.arc(cx,cy,r+3,0,Math.PI*2);x.stroke();x.restore();}
}
function gmLoop(now){
  if(!GM)return;GM.raf=requestAnimationFrame(gmLoop);
  let dt=Math.min(1/30,(now-GM.last)/1000);GM.last=now;if(GM.paused||GM.ended){gmDraw();return;}
  GM.cool=Math.max(0,GM.cool-dt);
  const N=8,h=dt/N;for(let i=0;i<N;i++)gmPhys(h);
  // опасная линия: держится выше неё дольше 1,6 с → конец
  const hi=GM.bodies.some(b=>b.age>1.1&&b.y-b.r<GM.top);
  GM.over=hi?GM.over+dt:Math.max(0,GM.over-dt*2);
  if(GM.over>1.6)gmEnd();
  GM.fx=GM.fx.filter(f=>(f.t+=dt)<f.d);
  gmDraw();
}
function gmPhys(h){
  const B=GM.bodies,G=1700*GM.W/360,e=.12,W=GM.W,H=GM.H,merges=[];
  for(const b of B){b.vy+=G*h;b.x+=b.vx*h;b.y+=b.vy*h;b.age+=h;if(b.pop<1)b.pop=Math.min(1,b.pop+h*6);b.vx*=.9995;}
  for(let it=0;it<3;it++){
    for(let i=0;i<B.length;i++){const a=B[i];if(a.dead)continue;
      for(let j=i+1;j<B.length;j++){const b=B[j];if(b.dead)continue;
        const dx=b.x-a.x,dy=b.y-a.y,m=a.r+b.r,d2=dx*dx+dy*dy;if(d2>=m*m)continue;
        const d=Math.sqrt(d2)||.01,nx=dx/d,ny=dy/d;
        if(a.lv===b.lv){a.dead=b.dead=true;merges.push([a,b]);break;}
        const ma=a.r*a.r,mb=b.r*b.r,ov=m-d,ka=mb/(ma+mb),kb=ma/(ma+mb);
        a.x-=nx*ov*ka;a.y-=ny*ov*ka;b.x+=nx*ov*kb;b.y+=ny*ov*kb;
        const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
        if(rv<0){const j2=-(1+e)*rv/(1/ma+1/mb);a.vx-=j2/ma*nx;a.vy-=j2/ma*ny;b.vx+=j2/mb*nx;b.vy+=j2/mb*ny;
          const tx=-ny,ty=nx,rt=(b.vx-a.vx)*tx+(b.vy-a.vy)*ty,f=rt*.08;a.vx+=f*tx*ka;a.vy+=f*ty*ka;b.vx-=f*tx*kb;b.vy-=f*ty*kb;}
      }
    }
    for(const b of B){if(b.x-b.r<0){b.x=b.r;if(b.vx<0)b.vx*=-e;}if(b.x+b.r>W){b.x=W-b.r;if(b.vx>0)b.vx*=-e;}if(b.y+b.r>H){b.y=H-b.r;if(b.vy>0)b.vy*=-e;b.vx*=.985;}}
  }
  if(!merges.length)return;
  GM.bodies=B.filter(b=>!b.dead);
  merges.forEach(([a,b])=>{
    const x=(a.x+b.x)/2,y=(a.y+b.y)/2;
    if(a.lv===GM_TOP){GM.score+=gmPts(GM_TOP)*2;GM.fx.push({x,y,r:a.r*1.6,t:0,d:.9,c:'#F2C14E'});gmMsg('Exo|Gen + Exo|Gen — <b>двойное золото!</b>');gmSnd(GM_TOP+2);buzz(40);return;}
    const lv=a.lv+1,r=GM.R(lv);
    GM.bodies.push({id:++GM.uid,x,y,vx:(a.vx+b.vx)/2,vy:Math.min(a.vy,b.vy)/2,r,lv,age:1.2,pop:.55});
    GM.score+=gmPts(lv);GM.fx.push({x,y,r:r*1.25,t:0,d:.35,c:GM_RING[lv]});gmSnd(lv);buzz(lv>8?20:8);
    if(lv>GM.seen){GM.seen=lv;if(lv>QZS.gm.seen){QZS.gm.seen=lv;qzSave();gmStrip();gmMsg(`Открыто: <b>${esc(gmLine(lv))}</b> · ${nice(gmItem(lv).name)}`,true);}}
    if(lv===GM_TOP)gmGold();
  });
  gmScore();
}
function gmStrip(){const s=document.querySelector('.gm-strip');if(!s)return;const open=Math.max(QZS.gm.seen,GM_SPAWN-1);
  s.querySelectorAll('i').forEach((i,lv)=>{if(lv<=open&&!i.classList.contains('on')){i.classList.add('on','gm-new');const id=GM_CHAIN[lv];if(PH[id])i.innerHTML=`<img src="${PH[id]}" alt="">`;}});}
function gmGold(){
  const first=!(QZS.secret&&QZS.secret.gold);
  if(first){QZS.secret=QZS.secret||{};QZS.secret.gold=Date.now();qzSave();GM.paused=true;setTimeout(()=>{celebrate('gold');const t=setInterval(()=>{if(!document.querySelector('.celeb')){clearInterval(t);if(GM){GM.paused=false;GM.last=performance.now();}}},400);},500);}
  else gmMsg('Снова <b>Exo|Gen</b> — путь пройден ещё раз!',true);
}
function gmEnd(){
  if(!GM||GM.ended)return;GM.ended=true;const rec=GM.score>(QZS.gm.best||0);if(rec){QZS.gm.best=GM.score;qzSave();}
  const m=document.createElement('div');m.className='gm-end';
  m.innerHTML=`<p class="gm-k">Игра окончена</p><h3>${GM.score}</h3><p>${rec&&GM.score?'Новый рекорд!':'Рекорд: '+(QZS.gm.best||0)}</p><p class="gm-d">Дальше всего: ${esc(gmLine(GM.seen))}</p><button class="btn red" data-gmagain>Ещё раз</button><button class="gm-lnk" data-gmx>Выйти</button>`;
  document.querySelector('.gm-box').appendChild(m);buzz(30);
}
function gmDraw(){
  const g=GM;if(!g)return;const x=g.ctx;x.setTransform(g.dpr,0,0,g.dpr,0,0);x.clearRect(0,0,g.W,g.H);
  // опасная линия
  x.save();x.setLineDash([6,6]);x.lineWidth=1.5;x.strokeStyle=g.over>0?`rgba(255,68,56,${.5+.5*Math.sin(performance.now()/90)})`:'rgba(29,29,27,.18)';x.beginPath();x.moveTo(0,g.top);x.lineTo(g.W,g.top);x.stroke();x.restore();
  // прицел и препарат в руке
  if(!g.ended){const r=g.R(g.cur),ax=Math.max(r,Math.min(g.W-r,g.aim));
    x.save();x.strokeStyle='rgba(29,29,27,.12)';x.lineWidth=1;x.setLineDash([2,5]);x.beginPath();x.moveTo(ax,g.top-r);x.lineTo(ax,g.H);x.stroke();x.restore();
    x.globalAlpha=g.cool>0?.35:1;gmDisc(x,ax,g.top-r-4,r,g.cur);x.globalAlpha=1;}
  for(const b of g.bodies)gmDisc(x,b.x,b.y,b.r,b.lv,.55+.45*b.pop+(b.pop<1?.08*Math.sin(b.pop*Math.PI):0));
  for(const f of g.fx){const k=f.t/f.d;x.save();x.globalAlpha=1-k;x.strokeStyle=f.c;x.lineWidth=3*(1-k)+1;x.beginPath();x.arc(f.x,f.y,f.r*(.8+.5*k),0,Math.PI*2);x.stroke();x.restore();}
}
function gmClick(d){
  if('gmplay' in d){gmStart();return true;}
  if('gmagain' in d){const e=document.querySelector('.gm-end');if(e)e.remove();gmStop();gmStart();return true;}
  if('gmx' in d){if(history.state&&history.state.gmo)history.back();else gmClose();return true;}
  if('gmmute' in d){QZS.gm.mute=!QZS.gm.mute;qzSave();const b=document.querySelector('[data-gmmute]');if(b)b.textContent=QZS.gm.mute?'🔇':'🔊';return true;}
  if('gmchain' in d){if(GM)GM.paused=true;gmChainSheet();return true;}
  if('gmshx' in d){const s=document.querySelector('.gm-sheet');if(s)s.remove();if(GM&&!document.querySelector('.celeb')){GM.paused=false;GM.last=performance.now();}return true;}
  return false;
}
/* для проверок */
window.__klappGame={open:gmOpen,start:gmStart,state:()=>GM&&{n:GM.bodies.length,score:GM.score,ended:GM.ended,seen:GM.seen},
  drop:x=>{if(GM){GM.cool=0;GM.aim=x;gmDrop();}},put:(lv,x,y)=>{if(GM)GM.bodies.push({id:++GM.uid,x,y,vx:0,vy:0,r:GM.R(lv),lv,age:2,pop:1});}};
