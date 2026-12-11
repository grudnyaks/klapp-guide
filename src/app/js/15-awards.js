/* ---------- награды ---------- */
const AW_COL={bronze:'#C47F48',silver:'#A3A9B3',gold:'#E0A82E',diamond:'#5EC4F0',lock:'#d6d6d2'};
function awardOf(scope,pct){
  const kind=scope==='global'?'crown':scope.startsWith('cat:')?'cup':'medal';
  if(pct===null||pct===undefined) return null;
  if(kind==='crown'&&pct===100) return {kind,rank:'diamond'};
  if(pct>=95) return {kind,rank:'gold'}; if(pct>=85) return {kind,rank:'silver'}; if(pct>=75) return {kind,rank:'bronze'}; return null;
}
const RANKN={bronze:'бронза',silver:'серебро',gold:'золото',diamond:'бриллиант'};
const KINDN={medal:'Медаль',cup:'Кубок',crown:'Корона'};
const AW_G={bronze:['#FFE2C6','#D08E5B','#8A4F27','#5E3317'],silver:['#FFFFFF','#C9CED6','#8B929C','#5F6670'],gold:['#FFF4C2','#E6B84A','#A87A18','#6E4E0A'],diamond:['#F5FDFF','#9FE3FA','#3B9BD0','#1C5F8A'],lock:['#F4F4F2','#E2E2DF','#CFCFCB','#BDBDB8']};
const AW_SHAPE={
 medal:s=>`<circle cx="32" cy="32" r="${27*s}"/>`,
 cup:s=>{const p=[[0,-27],[23.4,-13.5],[23.4,13.5],[0,27],[-23.4,13.5],[-23.4,-13.5]].map(([x,y])=>`${32+x*s},${32+y*s}`).join(' ');return `<polygon points="${p}" stroke-linejoin="round"/>`;},
 crown:s=>{const k=v=>32+(v-32)*s;return `<path d="M${k(32)} ${k(5)} L${k(55)} ${k(12.5)} V${k(30)} C${k(55)} ${k(45)} ${k(45)} ${k(54)} ${k(32)} ${k(59.5)} C${k(19)} ${k(54)} ${k(9)} ${k(45)} ${k(9)} ${k(30)} V${k(12.5)} Z"/>`;}
};
const AW_GLYPH={
 medal:`<path d="M32 21l3.4 6.9 7.6 1.1-5.5 5.4 1.3 7.6L32 38.4l-6.8 3.6 1.3-7.6-5.5-5.4 7.6-1.1z"/>`,
 cup:`<path d="M24.5 21h15v6c0 4.7-3.3 8.5-7.5 8.5s-7.5-3.8-7.5-8.5zM30.4 35.5h3.2v4.2h-3.2zM26 39.7h12v3H26z"/><path d="M24.5 23h-3.3c0 3.8 2 6.4 5.5 7M39.5 23h3.3c0 3.8-2 6.4-5.5 7" fill="none" stroke-width="1.8"/>`,
 crown:`<path d="M21.5 40l-1.8-13.5 6.6 5.4 5.7-8.9 5.7 8.9 6.6-5.4L42.5 40zM21.5 42h21v2.8h-21z"/><circle cx="19.7" cy="25.2" r="1.7"/><circle cx="32" cy="21" r="1.7"/><circle cx="44.3" cy="25.2" r="1.7"/>`
};
let awUid=0;
function awSVG(kind,rank,sz){
  if(kind==='zero') return `<svg viewBox="0 0 64 64" width="${sz}" height="${sz}" aria-hidden="true"><defs><radialGradient id="zz${++awUid}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e9e9e6"/></radialGradient></defs><circle cx="32" cy="32" r="27" fill="url(#zz${awUid})" stroke="#ff4438" stroke-width="2" stroke-dasharray="1.5 3.5"/><rect x="23.5" y="19" width="17" height="23" rx="2.5" fill="#fff" stroke="#1d1d1b" stroke-width="1.6"/><path d="M27 25.5h10M27 29.5h10M27 33.5h6" stroke="#d4d4cf" stroke-width="1.6"/><circle cx="41" cy="41" r="5" fill="#ff4438"/><path d="M38.8 41h4.4" stroke="#fff" stroke-width="1.6"/></svg>`;
  if(kind==='low') return `<svg viewBox="0 0 64 64" width="${sz}" height="${sz}" aria-hidden="true"><defs><radialGradient id="ll${++awUid}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ffe3de"/></radialGradient></defs><circle cx="32" cy="32" r="27" fill="url(#ll${awUid})" stroke="#ff4438" stroke-width="2"/><path d="M32 45V31" stroke="#1d1d1b" stroke-width="2" stroke-linecap="round"/><path d="M32 34c-6.5 0-9.5-4.2-9.5-9.5 6.4 0 9.5 3.8 9.5 9.5zM32 31c0-5.4 3.2-9 9.5-9 0 5.4-3.2 9-9.5 9z" fill="#ff4438"/></svg>`;
  const r=AW_G[rank]?rank:'lock', g=AW_G[r], u=++awUid, lock=r==='lock', sh=AW_SHAPE[kind]||AW_SHAPE.medal;
  const defs=`<defs><linearGradient id="r${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g[0]}"/><stop offset=".45" stop-color="${g[1]}"/><stop offset=".8" stop-color="${g[2]}"/><stop offset="1" stop-color="${g[3]}"/></linearGradient>
   <radialGradient id="b${u}" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="${g[0]}"/><stop offset=".55" stop-color="${g[1]}"/><stop offset="1" stop-color="${g[2]}"/></radialGradient>
   <linearGradient id="h${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
   <clipPath id="c${u}">${sh(.84)}</clipPath></defs>`;
  const glyph=AW_GLYPH[kind]||AW_GLYPH.medal;
  return `<svg viewBox="0 0 64 64" width="${sz}" height="${sz}" aria-hidden="true" class="aw-${r}">${defs}
   <g fill="url(#r${u})" stroke="${g[3]}" stroke-width=".6" opacity="${lock?.9:1}">${sh(1)}</g>
   <g fill="url(#b${u})" stroke="${g[3]}" stroke-opacity=".35" stroke-width=".8">${sh(.84)}</g>
   <g clip-path="url(#c${u})"><ellipse cx="26" cy="12" rx="30" ry="14" fill="url(#h${u})" opacity="${lock?.4:.9}"/></g>
   <g transform="translate(.9 1.1)" fill="${g[3]}" stroke="${g[3]}" opacity="${lock?.15:.45}">${glyph}</g>
   <g fill="${lock?'#fff':g[0]}" stroke="${lock?'#fff':g[0]}">${glyph}</g>
   ${r==='diamond'?`<path d="M47 14l1.2 3 3 1.2-3 1.2L47 22.4l-1.2-3-3-1.2 3-1.2z" fill="#fff"/><path d="M16 46l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" fill="#fff" opacity=".9"/>`:''}</svg>`;
}
function gerhardSVG(sz,pal){const u=++awUid;
  const P={ruby:{g:['#FFE3E8','#F25C7A','#FFD0DA','#B3123A','#6E0820'],r:['#ffc2cf','#d8284f'],t:'#e0244e'},
    gold:{g:['#FFF8E1','#F2C14E','#FFF0C2','#B8861B','#6B4A08'],r:['#ffe6a3','#d9a21f'],t:'#e6b230'},
    dia:{g:['#F5FDFF','#9FE3FA','#E8F9FF','#3B9BD0','#1C5F8A'],r:['#bfeeff','#5ab8e4'],t:'#7fd0f2'}}[pal==='ruby'||pal==='gold'?pal:'dia'];
  return `<svg viewBox="0 0 120 120" width="${sz}" height="${sz}" aria-hidden="true"><defs><linearGradient id="gr${u}" x1="0" y1="0" x2="1" y2="1">${[0,.35,.6,.85,1].map((o,i)=>`<stop offset="${o}" stop-color="${P.g[i]}"/>`).join('')}</linearGradient><clipPath id="gc${u}"><circle cx="60" cy="60" r="40"/></clipPath><radialGradient id="gi${u}" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#dff6ff" stop-opacity=".0"/><stop offset="1" stop-color="${P.g[4]}" stop-opacity=".55"/></radialGradient></defs>
   ${Array.from({length:16},(_,i)=>{const a=i*Math.PI/8,a2=a+Math.PI/8,R1=56,R2=46;return `<path d="M${60+R2*Math.cos(a)} ${60+R2*Math.sin(a)} L${60+R1*Math.cos(a+Math.PI/16)} ${60+R1*Math.sin(a+Math.PI/16)} L${60+R2*Math.cos(a2)} ${60+R2*Math.sin(a2)}Z" fill="${P.r[i%2?0:1]}"/>`;}).join('')}
   <circle cx="60" cy="60" r="46" fill="url(#gr${u})"/><g clip-path="url(#gc${u})"><image href="${D.img.founder}" x="14" y="12" width="92" height="130" preserveAspectRatio="xMidYMin slice" style="filter:grayscale(1) contrast(1.1)"/><rect x="0" y="0" width="120" height="120" fill="${P.t}" opacity=".28" style="mix-blend-mode:color"/><circle cx="60" cy="60" r="40" fill="url(#gi${u})"/></g>
   <circle cx="60" cy="60" r="40" fill="none" stroke="#fff" stroke-width="1.5" opacity=".8"/><path d="M92 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff"/><path d="M26 92l1.4 3.4 3.4 1.4-3.4 1.4-1.4 3.4-1.4-3.4-3.4-1.4 3.4-1.4z" fill="#fff"/></svg>`;}
const JOKES={zero:{n:'Чистый лист',d:'Ни одного верного ответа — статистически это почти отдельный талант. Зато теперь точно известно, откуда начинать.'},low:{n:'Отважный первопроходец',d:'Меньше 20% — но вы пошли в тест без подготовки. Смелость есть, знания догонят.'}};
function honors(){
  const best={};QZS.att.forEach(a=>{if(best[a.scope]===undefined||a.pct>best[a.scope])best[a.scope]=a.pct;});
  const list=[];Object.entries(best).forEach(([sc,p])=>{const aw=awardOf(sc,p);if(aw)list.push({sc,p,...aw});});
  const zero=QZS.att.filter(a=>a.pct===0).length, low=QZS.att.filter(a=>a.pct>0&&a.pct<20).length;
  const cnt={};list.forEach(x=>{const k=x.kind+':'+x.rank;cnt[k]=(cnt[k]||0)+1;});
  return {best,list,zero,low,cnt};
}
function awardChip(sc){const b=best(sc);const aw=awardOf(sc,b);return aw?`<span class="awc" title="${KINDN[aw.kind]} · ${RANKN[aw.rank]}">${awSVG(aw.kind,aw.rank,26)}</span>`:'';}
VIEWS.honors=function(s){
  s=s||{};if(!s.embed)setTop('Доска почёта',true);{const hg=hidCheck();if(hg.length)setTimeout(()=>flash(hg.map(k=>({hid:k}))),500);}
  const h=honors(); const sc=['global','cat:home','cat:pro','cat:kit'].concat(LINES.map(L=>'line:'+L.id));
  const attempted=sc.filter(k=>h.best[k]!==undefined),passed=sc.filter(k=>(h.best[k]||0)>=75),perfect=sc.every(k=>h.best[k]===100);
  const coverage=Math.round(attempted.length/sc.length*100),quality=Math.round(attempted.reduce((n,k)=>n+h.best[k],0)/sc.length),score=Math.round(coverage*.45+quality*.55);
  const tone=!attempted.length?'gray':perfect?'diamond':score>=85?'gold':score>=55?'silver':'bronze';
  const material={gray:'Серый старт',bronze:'Бронза',silver:'Серебро',gold:'Переливающееся золото',diamond:'Бриллиант'}[tone];
  const foot=perfect?'Все тесты пройдены на 100% — доска сияет бриллиантом.':!attempted.length?'Пройдите первый тест — материал доски начнёт меняться.':`Пройдено на 75% и выше: ${passed.length} из ${sc.length}. До бриллианта — все тесты на 100%.`;
  const tile=s=>{const aw=awardOf(s,h.best[s]);const kind=s==='global'?'crown':s.startsWith('cat:')?'cup':'medal';
    return `<button class="awt ${aw?'':'lock'}" data-qstart="${s}">${awSVG(kind,aw?aw.rank:'lock',52)}<span>${esc(s.startsWith('line:')?byId[s.slice(5)].name:scopeTitle(s).replace('Глобальный тест по ассортименту','Весь ассортимент'))}</span><small>${h.best[s]!==undefined?h.best[s]+'%':'—'}</small></button>`;};
  const sum=[['crown','diamond'],['crown','gold'],['crown','silver'],['crown','bronze'],['cup','gold'],['cup','silver'],['cup','bronze'],['medal','gold'],['medal','silver'],['medal','bronze']].filter(([k,r])=>h.cnt[k+':'+r]).map(([k,r])=>`<span class="aws">${awSVG(k,r,30)}<b>${h.cnt[k+':'+r]}</b></span>`).join('');
  return `<div class="awboard">${s.embed?'':`<section class="intro"><h1>Доска почёта</h1><p>Медали за тесты по линиям, кубки за категории и корона за большой тест по всему ассортименту. Бронза — от 75%, серебро — от 85%, золото — от 95%, бриллиантовая корона — 100% в большом тесте.</p></section>`}
   <div class="awhero awb-${tone}" data-aw-tone="${tone}" data-aw-coverage="${coverage}" data-aw-quality="${quality}"><div class="awbhead"><span>Доска почёта</span><small>${material}</small></div><div class="awbstat"><span><b>${score}%</b> прогресс доски</span><strong>${h.list.length} ${plural(h.list.length,'награда','награды','наград')}</strong></div><div class="awbtrack" role="progressbar" aria-label="Прогресс доски почёта" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${score}"><i style="width:${score}%"></i></div><div class="awbfoot"><span>Попытки: ${attempted.length} из ${sc.length} · средний результат ${quality}%</span><small>${foot}</small></div><i class="awbshine" aria-hidden="true"></i></div>
   ${sum?`<div class="awsum">${sum}</div>`:'<p class="empty">Наград пока нет — пройдите любой тест, чтобы открыть первую.</p>'}
   <div class="cbtns" style="padding-top:8px"><button class="btn red" data-hsend>Отправить ${qzTo()}</button></div>
   <div class="grp">Большой тест</div><div class="awg">${tile('global')}</div>
   <div class="grp">Кубки по категориям</div><div class="awg">${['cat:home','cat:pro','cat:kit'].map(tile).join('')}</div>
   <div class="grp">Медали по линиям</div><div class="awg">${LINES.map(L=>tile('line:'+L.id)).join('')}</div>
   <div class="grp">Секретные награды</div><div class="awg">${XP_TIERS.filter(t=>QZS.secret&&QZS.secret[t.k]).reverse().map(t=>`<button class="awt sec ${t.k==='master'?'gold':''}" data-celreplay="${t.k}">${awSVG('crown',t.k==='master'?'gold':'diamond',56)}<span>${esc(t.n)}</span><small>${new Date(QZS.secret[t.k]).toLocaleDateString('ru-RU')}</small></button>`).join('')}${QZS.secret&&QZS.secret.gold?`<button class="awt sec gold" data-celreplay="gold">${gerhardSVG(64,'gold')}<span>Золотой Герхард</span><small>${new Date(QZS.secret.gold).toLocaleDateString('ru-RU')}</small></button>`:''}${QZS.secret&&QZS.secret.ruby?`<button class="awt sec ruby" data-celreplay="ruby">${gerhardSVG(64,'ruby')}<span>Рубиновый Герхард</span><small>${new Date(QZS.secret.ruby).toLocaleDateString('ru-RU')}</small></button>`:`<div class="awt lock"><svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="#f4f4f2" stroke="#cfcfcb" stroke-dasharray="3 3"/><text x="32" y="40" text-anchor="middle" font-size="22" fill="#bdbdb8" font-family="Roboto Mono">?</text></svg><span>Сезонная награда</span><small>ищите в декабре</small></div>`}${QZS.secret&&QZS.secret.gerhard?`<button class="awt sec" data-celreplay="gerhard">${gerhardSVG(64)}<span>Бриллиантовый Герхард</span><small>${new Date(QZS.secret.gerhard).toLocaleDateString('ru-RU')}</small></button>`:`<div class="awt lock"><svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="#f4f4f2" stroke="#cfcfcb" stroke-dasharray="3 3"/><text x="32" y="40" text-anchor="middle" font-size="22" fill="#bdbdb8" font-family="Roboto Mono">?</text></svg><span>Секретная награда</span><small>условие скрыто</small></div>`}</div>
   ${hidHonors()}
   ${h.zero||h.low?`<div class="grp">Особые номинации</div>${h.zero?`<div class="joke">${awSVG('zero','',44)}<div><b>${JOKES.zero.n}${h.zero>1?' × '+h.zero:''}</b><span>${JOKES.zero.d}</span></div></div>`:''}${h.low?`<div class="joke">${awSVG('low','',44)}<div><b>${JOKES.low.n}${h.low>1?' × '+h.low:''}</b><span>${JOKES.low.d}</span></div></div>`:''}`:''}</div>`;
};
function honorsJob(){const h=honors();
  /* 4.11: награды сгруппированы по виду и рангу — «Медаль · золото: A Classic, C Pure» вместо длинной простыни */
  const KO={crown:0,cup:1,medal:2}, RO={diamond:0,gold:1,silver:2,bronze:3}, nm=x=>x.sc.startsWith('line:')?byId[x.sc.slice(5)].name:scopeTitle(x.sc).replace('Глобальный тест по ассортименту','Весь ассортимент');
  const grp={};h.list.forEach(x=>{const k=x.kind+':'+x.rank;(grp[k]=grp[k]||[]).push(x);});
  const items=Object.keys(grp).sort((a,b)=>{const [ka,ra]=a.split(':'),[kb,rb]=b.split(':');return KO[ka]-KO[kb]||RO[ra]-RO[rb];}).map(k=>{const L=grp[k].sort((a,b)=>b.p-a.p),[kind,rank]=k.split(':');
    return {ic:awSVG(kind,rank,64),t:`${KINDN[kind]} · ${RANKN[rank]}${L.length>1?' × '+L.length:''}`,s:L.map(x=>`${nm(x)} (${x.p}%)`).join(', ')};});
  items.unshift(...hidItems());
  XP_TIERS.forEach(t=>{if(QZS.secret&&QZS.secret[t.k])items.unshift({ic:awSVG('crown',t.k==='master'?'gold':'diamond',64),t:t.n,s:'Секретный статус знаний: '+t.xp+' XP'});});
  if(QZS.secret&&QZS.secret.ruby) items.unshift({ic:gerhardSVG(64,'ruby'),t:'Рубиновый Герхард',s:'Сезонная награда: все 24 окошка адвент-календаря'});
  items.unshift({t:'Статус: '+xpInfo().grade,s:xpInfo().xp+' XP · коллекция линий: '+collection().filter(c=>c.done).length+' из '+LINES.length+' · серия вопросов дня: '+streakInfo().cur});
  if(QZS.secret&&QZS.secret.gold) items.unshift({ic:gerhardSVG(64,'gold'),t:'Золотой Герхард',s:'Секретная награда: путь от Clean & Active до Exo|Gen пройден'});
  if(QZS.secret&&QZS.secret.gerhard) items.unshift({ic:gerhardSVG(64),t:'Бриллиантовый Герхард',s:'Секретная награда: 100% в большом тесте с первой попытки'});
  const jokes=[];if(h.zero)jokes.push({ic:awSVG('zero','',64),t:JOKES.zero.n+(h.zero>1?' × '+h.zero:''),s:JOKES.zero.d});if(h.low)jokes.push({ic:awSVG('low','',64),t:JOKES.low.n+(h.low>1?' × '+h.low:''),s:JOKES.low.d});
  return {doc:1,title:'Доска почёта',file:'klapp-nagrady-'+todayS(),short:'Мои награды KLAPP Pro',
   text:`KLAPP Pro — доска почёта${mgrSign()?'\n'+mgrSign():''}\n\n`+(items.map(i=>i.ic?`• ${i.t}:\n   ${i.s}`:`${i.t} · ${i.s}\n`).join('\n')||'Наград пока нет')+(jokes.length?'\n\nОсобые номинации: '+jokes.map(j=>j.t).join(', '):''),
   canvas:()=>drawSheet({kicker:'Доска почёта',title:QZS.name||'Косметолог KLAPP',sub:`Наград: ${h.list.length} · пройдено тестов: ${QZS.att.length}`,sections:[{h:'Награды',items:items},{h:'Особые номинации',items:jokes}],foot:'KLAPP Pro · тесты на понимание ассортимента: составы, активы, эффекты, подбор.'})};}

/* ---------- секретные награды и праздничные анимации ---------- */
QZS.secret=QZS.secret||{};
function audioCtx(){try{if(!window.__actx){const A=window.AudioContext||window.webkitAudioContext;if(A)window.__actx=new A();}if(window.__actx&&window.__actx.state==='suspended')window.__actx.resume();return window.__actx;}catch(e){return null;}}
function tone(ctx,t,f,dur,type,vol){const o=ctx.createOscillator(),g=ctx.createGain(),fl=ctx.createBiquadFilter();o.type=type||'sawtooth';o.frequency.setValueAtTime(f,t);fl.type='lowpass';fl.frequency.value=2400;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.12,t+.03);g.gain.setValueAtTime(vol||.12,t+dur*.7);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(fl);fl.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+dur+.05);}
function fanfare(){const c=audioCtx();if(!c)return;const t=c.currentTime+.05;
  [[392,0,.18],[392,.2,.12],[392,.34,.12],[523.25,.5,.5],[392,1.05,.18],[523.25,1.25,.18],[659.25,1.45,.9]].forEach(([f,d,l])=>{tone(c,t+d,f,l,'sawtooth',.09);tone(c,t+d,f*2,l,'triangle',.04);});
  [523.25,659.25,783.99,1046.5].forEach(f=>tone(c,t+1.45,f,1.6,'sawtooth',.05));
  for(let i=0;i<6;i++){const n=c.createBufferSource(),b=c.createBuffer(1,c.sampleRate*.25,c.sampleRate),dd=b.getChannelData(0);for(let k=0;k<dd.length;k++)dd[k]=(Math.random()*2-1)*Math.pow(1-k/dd.length,3);n.buffer=b;const g=c.createGain();g.gain.value=.08;n.connect(g);g.connect(c.destination);n.start(t+2.2+i*.45+Math.random()*.2);}}
function wahwah(){const c=audioCtx();if(!c)return;const t=c.currentTime+.05;
  [[392,0,.45],[370,.5,.45],[349.2,1,.45],[329.6,1.5,1.1]].forEach(([f,d,l])=>{const o=c.createOscillator(),g=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f,t+d);if(l>1)o.frequency.linearRampToValueAtTime(f*.94,t+d+l);
    const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(500,t+d);fl.frequency.linearRampToValueAtTime(1400,t+d+.15);fl.frequency.linearRampToValueAtTime(500,t+d+l);
    g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.12,t+d+.05);g.gain.exponentialRampToValueAtTime(.0001,t+d+l);o.connect(fl);fl.connect(g);g.connect(c.destination);o.start(t+d);o.stop(t+d+l+.05);});}
function fireworks(cv,palette,confetti){
  const x=cv.getContext('2d');let W,H;const fit=()=>{W=cv.width=cv.offsetWidth*devicePixelRatio;H=cv.height=cv.offsetHeight*devicePixelRatio;};fit();
  const P=[];const burst=(bx,by)=>{const n=70;for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=(2+Math.random()*5)*devicePixelRatio;P.push({x:bx,y:by,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c:palette[Math.floor(Math.random()*palette.length)],s:(1.5+Math.random()*2)*devicePixelRatio});}};
  const conf=()=>{for(let i=0;i<8;i++)P.push({x:Math.random()*W,y:-20,vx:(Math.random()-.5)*2,vy:2+Math.random()*3,l:1.6,c:palette[Math.floor(Math.random()*palette.length)],s:(4+Math.random()*5)*devicePixelRatio,q:1,r:Math.random()*6});};
  let t=0,run=true;const step=()=>{if(!run)return;t++;x.globalCompositeOperation='source-over';x.fillStyle=confetti?'rgba(0,0,0,0)':'rgba(10,14,30,.22)';if(confetti)x.clearRect(0,0,W,H);else x.fillRect(0,0,W,H);
    if(!confetti&&t%28===1)burst(W*(.15+Math.random()*.7),H*(.12+Math.random()*.45));if(confetti&&t%3===0)conf();
    x.globalCompositeOperation=confetti?'source-over':'lighter';
    for(let i=P.length-1;i>=0;i--){const p=P[i];p.x+=p.vx;p.y+=p.vy;p.vy+=p.q?.02:.06*devicePixelRatio;p.vx*=.985;p.l-=p.q?.004:.012;if(p.l<=0||p.y>H+40){P.splice(i,1);continue;}
      x.globalAlpha=Math.max(0,Math.min(1,p.l));x.fillStyle=p.c;if(p.q){p.r+=.1;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore();}else{x.beginPath();x.arc(p.x,p.y,p.s,0,Math.PI*2);x.fill();}}
    x.globalAlpha=1;requestAnimationFrame(step);};
  step();return ()=>{run=false;};
}
function celebrate(kind){
  const cfg={gerhard:{cls:'cel-g',hold:6500,title:'Бриллиантовый Герхард',sub:'Секретная награда',text:'100% в большом тесте с первой попытки. Такое удаётся единицам — сам доктор Клапп был бы доволен.',art:gerhardSVG(220),pal:['#ffffff','#9fe3fa','#ffd36b','#ff4438','#e8f9ff'],snd:fanfare,conf:false},
    ruby:{cls:'cel-g cel-r',hold:6500,title:'Рубиновый Герхард',sub:'Сезонная награда',text:'Все 24 окошка адвент-календаря открыты. С наступающим — и спасибо, что учитесь каждый день.',art:gerhardSVG(220,'ruby'),pal:['#ffffff','#ff4d6d','#ffd36b','#ff8fa3','#ffe3e8'],snd:fanfare,conf:false},
    gold:{cls:'cel-g cel-au',hold:6000,title:'Золотой Герхард',sub:'Секретная награда',text:'Весь путь пройден — от Clean & Active до Exo|Gen. Вы нашли тайную игру и дошли до конца. Доктор Клапп аплодирует.',art:gerhardSVG(220,'gold'),pal:['#ffffff','#ffd36b','#f2c14e','#fff0c2','#ff4438'],snd:fanfare,conf:false},
    master:{cls:'cel-g cel-au',hold:5500,title:'Мастер KLAPP',sub:'Секретный статус знаний',text:'3000 XP знаний. Вы знаете KLAPP лучше большинства — статус «Мастер» теперь на вашей плашке и в отчётах менеджеру.',art:awSVG('crown','gold',190),pal:['#ffffff','#ffd36b','#f2c14e','#fff0c2','#ff4438'],snd:fanfare,conf:false},
    amb:{cls:'cel-g',hold:6500,title:'Амбассадор KLAPP',sub:'Высший статус знаний',text:'5000 XP знаний. Это вершина: вы — лицо бренда среди коллег. Доктор Клапп снимает шляпу.',art:awSVG('crown','diamond',190),pal:['#ffffff','#9fe3fa','#ffd36b','#ff4438','#e8f9ff'],snd:fanfare,conf:false},
    zero:{cls:'cel-j',hold:4200,title:JOKES.zero.n,sub:'Редкая номинация',text:JOKES.zero.d,art:awSVG('zero','',180),pal:['#ffffff','#1d1d1b','#ffd36b','#ffb4ab'],snd:wahwah,conf:true},
    low:{cls:'cel-j',hold:4200,title:JOKES.low.n,sub:'Редкая номинация',text:JOKES.low.d,art:awSVG('low','',180),pal:['#ffffff','#1d1d1b','#ffd36b','#ffb4ab'],snd:wahwah,conf:true}}[kind];
  if(!cfg)return;
  const el=document.createElement('div');el.className='celeb '+cfg.cls;el.setAttribute('role','dialog');el.setAttribute('aria-label',cfg.title);
  el.innerHTML=`<canvas></canvas><div class="cbox"><p class="ck">${esc(cfg.sub)}</p><div class="cart">${cfg.art}</div><h2>${esc(cfg.title)}</h2><p class="ct">${esc(cfg.text)}</p><button class="btn wh cgo" data-celok hidden>Забрать награду</button></div>`;
  document.body.appendChild(el);
  const stop=fireworks(el.querySelector('canvas'),cfg.pal,cfg.conf);
  try{cfg.snd();}catch(e){}
  try{navigator.vibrate&&navigator.vibrate([60,40,60,40,180]);}catch(e){}
  setTimeout(()=>{const b=el.querySelector('[data-celok]');b.hidden=false;b.classList.add('in');},cfg.hold);
  el._stop=stop;
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-celok]');if(!b)return;const el=b.closest('.celeb');if(el){el._stop&&el._stop();el.classList.add('out');setTimeout(()=>{el.remove();flash();},450);}},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-hidshow]');if(b)flash([{hid:b.dataset.hidshow}]);});

window.__klappHonors=att=>{if(att){QZS.att=att;}return honorsJob().text;};
