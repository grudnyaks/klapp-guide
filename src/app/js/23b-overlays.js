/* ---------- 4.11: окна (#fmtm, праздник награды) ----------
   Открытое окно получает свою запись в истории: первое «назад» (кнопка Android, жест, кнопка браузера) закрывает окно,
   а не страницу под ним. Крестик в углу, свайп вниз или вбок, тап по затемнению — тоже закрывают. Фон под окном не листается. */
const OVL_SEL='.fmtm,.celeb';
let OVL_PUSHED=false,OVL_SKIP=0,OVL_AFTER=null;
/* закрыть окно и потом перейти: переход ждёт, пока история вернётся с записи окна (иначе «назад» съест новую страницу) */
function ovlThen(fn){const top=ovlTop();if(!top){fn();return;}OVL_AFTER=fn;top.remove();}
const ovlRunAfter=()=>{const f=OVL_AFTER;OVL_AFTER=null;if(f)setTimeout(f,0);};
function ovlTop(){const a=document.querySelectorAll(OVL_SEL);return a.length?a[a.length-1]:null;}
function ovlClose(el){
  if(!el) return;
  const x=el.querySelector('[data-fmt="x"],[data-sheetx],[data-wnx],[data-celok]');
  if(x){x.click();if(!document.body.contains(el))return;}
  el.remove();
}
/* вызывается из обработчика popstate роутера: true — событие обработано здесь, страницу не перерисовывать */
function ovlPop(e){
  if(OVL_SKIP){OVL_SKIP--;ovlRunAfter();return true;}                         /* наш собственный шаг назад после закрытия окна */
  const top=ovlTop();
  if(top&&!(e.state&&e.state._ov)){OVL_PUSHED=false;ovlClose(top);return true;}
  return false;
}
function ovlDecorate(m){
  if(m._ovd) return; m._ovd=1;
  const c=m.querySelector('.fmtc');
  if(c&&!c.querySelector('.ovx')){const b=document.createElement('button');b.className='ovx';b.type='button';b.setAttribute('aria-label','Закрыть');b.innerHTML='✕';b.addEventListener('click',ev=>{ev.stopPropagation();ovlClose(m);});c.prepend(b);}
  /* тап по затемнению */
  m.addEventListener('click',ev=>{if(ev.target===m)ovlClose(m);});
  /* свайп: вниз (когда окно прокручено к началу) или вбок */
  let x0=0,y0=0,t0=0,sc=0;
  m.addEventListener('touchstart',ev=>{const t=ev.touches[0];x0=t.clientX;y0=t.clientY;t0=Date.now();sc=c?c.scrollTop:0;},{passive:true});
  m.addEventListener('touchend',ev=>{const t=ev.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;if(Date.now()-t0>700)return;
    if((dy>90&&sc<=0&&Math.abs(dx)<dy)||(Math.abs(dx)>90&&Math.abs(dx)>Math.abs(dy)*1.6))ovlClose(m);},{passive:true});
}
document.addEventListener('keydown',ev=>{if(ev.key!=='Escape')return;const top=ovlTop();if(!top)return;ev.preventDefault();ovlClose(top);});
new MutationObserver(()=>{
  const top=ovlTop();
  document.body.classList.toggle('ovl',!!top);
  if(top){ovlDecorate(top);if(!OVL_PUSHED){OVL_PUSHED=true;try{history.pushState(Object.assign({},history.state||state,{_ov:1}),'');}catch(e){}}}
  else{if(OVL_PUSHED){OVL_PUSHED=false;if(history.state&&history.state._ov){OVL_SKIP++;history.back();return;}}ovlRunAfter();}
}).observe(document.body,{childList:true});
