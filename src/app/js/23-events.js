/* ---------- events ---------- */
/* 3.11: свайп влево/вправо — соседний подраздел закреплённой полосы */
(function(){let sx=0,sy=0,st=0,ok=false;
  const blocked=el=>{for(;el&&el!==main;el=el.parentElement){if(el.matches&&el.matches('input,textarea,select,[contenteditable],.noswipe,canvas,.seg'))return true;const cs=getComputedStyle(el);if((cs.overflowX==='auto'||cs.overflowX==='scroll')&&el.scrollWidth>el.clientWidth+2)return true;}return false;};
  main.addEventListener('touchstart',e=>{ok=false;if(e.touches.length!==1)return;const t=e.touches[0];sx=t.clientX;sy=t.clientY;st=Date.now();ok=sx>24&&sx<innerWidth-24&&!!main.querySelector('.seg.stk')&&!blocked(e.target);},{passive:true});
  main.addEventListener('touchend',e=>{if(!ok)return;ok=false;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.abs(dx)<64||Math.abs(dx)<Math.abs(dy)*1.8||Date.now()-st>800)return;
    const sg=main.querySelector('.seg.stk');if(!sg)return;const bs=[...sg.querySelectorAll('button[role="tab"]')].filter(b=>!b.classList.contains('egg'));const i=bs.findIndex(b=>b.getAttribute('aria-selected')==='true');const nb=bs[i+(dx<0?1:-1)];if(i<0||!nb)return;
    SWIPE_DIR=dx<0?1:-1;nb.click();if(nb.scrollIntoView)nb.scrollIntoView({block:'nearest',inline:'center'});},{passive:true});})();
document.addEventListener('click',e=>{
  const b=e.target.closest('button,[data-line],.il[data-c],[data-qstart],[data-fcflip]'); if(!b) return;
  const d=b.dataset;
  /* 4.27.1: переход к препарату из всплывающего окна — сначала закрываем окно, иначе переход идёт «под ним» */
  if(d.item&&b.closest('#fmtm')){const fm=document.getElementById('fmtm');if(fm)fm.remove();}
  if('back' in d){history.back();return;}
  if(d.open){go({view:d.open});return;}
  if(mbClick(d,b)) return;
  if(sklClick(d,b)) return;
  if(genClick(d)) return;
  if(crmClick(d,b)) return;
  if(quickClick(d)) return;
  if(gmClick(d)) return;
  if(myClick(d,b)) return;
  if(pdClick(d)) return;
  if(cliExpClick(d)) return;
  if(statClick(d)) return;
  if(cabClick(d,b)) return;
  if(visitEditClick(d))return;
  if(d.rfpart&&SHEET_JOB&&SHEET_JOB.off){const k=d.rfpart;SHEET_JOB.off[k]=!SHEET_JOB.off[k];b.setAttribute('aria-pressed',!SHEET_JOB.off[k]);rfPreview();return;}
  if(d.fmt){runFormat(d.fmt);return;}
  if(storyClick(d,b))return;
  if(d.offx){const X=LS('klapp-offx',[]);if(!X.includes(d.offx)){X.push(d.offx);LSset('klapp-offx',X.slice(-50));}render(false);return;}
  if(menuClick(d))return;
  if(d.recsh){recAsk(d.recsh);return;}
  if(d.recgo){recGo(d.recgo);return;}
  if('prophdel' in d){PROPH='';PROPH_IMG=null;try{localStorage.removeItem('klapp-pro-photo');}catch(e){}render(false);toast('Фото убрано');return;}
  if('hopen' in d){go({view:'honors'});return;}
  if('hsend' in d){askFormat(honorsJob());return;}
  if(d.celreplay){celebrate(d.celreplay);return;}
  if(d.lineh){go({view:'line',id:d.lineh,seg:'home'});return;}
  if(altClick(d,b)) return;
  if(schClick(d,b)) return;
  if(mysClick(d)) return;
  if(pthClick(d)) return; if(trnClick(d)) return;
  if(cmpClick(d,b)) return;
  if(protoClick(d,b)) return;
  if(orderClick(d,b)) return;
  if(glowClick(d,b))return;
  if(v38Click(d,b))return;
  if(v39Click(d,b))return;
  if(v34Click(d,b)) return;
  if(quizClick(d,b)) return;
  if(d.tab){ if(state.tab===d.tab&&state.view===d.tab){main.scrollTo({top:0,behavior:'smooth'});return;} buzz(8); tabGo(d.tab); return; }
  if(d.cs){go(Object.assign({},state,{cs:d.cs}),true);return;}
  if(d.cs2){go({tab:'catalog',view:'catalog',cs:d.cs2});return;}
  if(d.am){go(Object.assign({},state,{am:d.am}),true);return;}
  if(d.am2){go({tab:'academy',view:'academy',am:d.am2});return;}
  if('vnew' in d&&d.vnew===''){go({tab:'cab',view:'vpick'});return;}
  if('qday' in d){const L=dayLine();quizClick({qstart:'line:'+L.id},b);return;}
  if('cmpgo' in d){go({view:CMP.length>=2?'cmp':'cmpadd'});return;}
  if(d.anch){const el=document.getElementById(d.anch);if(el)main.scrollTo({top:el.getBoundingClientRect().top-main.getBoundingClientRect().top+main.scrollTop-8,behavior:'smooth'});return;}
  if(d.asgo){assignSheet(d.asgo);return;}
  if(d.asg){const [cid,pid]=d.asg.split('|');const c=cById(cid);const m=document.getElementById('fmtm');if(m)m.remove();if(c){if(!inPlan(c,pid)){c.plans=c.plans||[];c.plans.push(defaultPlan(pid));cabSave();}buzz(20);toast('Назначено: '+c.name);}return;}
    if(d.jump){const el=document.getElementById(d.jump)||document.getElementById('L-'+d.jump); if(el){const rail=b.closest('.rail');const off=(rail?rail.offsetHeight:40)+2;main.scrollTo({top:el.getBoundingClientRect().top-main.getBoundingClientRect().top+main.scrollTop-off,behavior:'smooth'});} return;}
  if(d.line){go({view:'line',id:d.line});return;}
  if(d.seg){go(Object.assign({},state,{seg:d.seg}),true);return;}
  if(d.item){go({view:'item',id:d.item});return;}
  if(d.fav){buzz(10);const id=d.fav; favs=isFav(id)?favs.filter(x=>x!==id):[id].concat(favs); saveFavs(); b.setAttribute('aria-pressed',isFav(id)); return;}
  if(d.mode){go(Object.assign({},state,{mode:d.mode}),true);return;}
  if(d.bmode){go(Object.assign({},state,{mode:d.bmode}),true);return;}
  if(d.spec!==undefined){go({view:'spec',i:+d.spec});return;}
  if(d.step){go({view:'step',n:+d.step});return;}
  if(d.q){const inp=$('#q'); inp.value=d.q; onQ(d.q); return;}
  if(d.g){go({view:'gitem',id:d.g,tab:state.tab});return;}
  if(d.gcat){gcat=d.gcat;render(true);return;}
  if(d.ccat){ccat=d.ccat;render(true);return;}
  if(d.gt){go(Object.assign({},state,{gt:d.gt}),true);return;}
  if(d.c){go({view:'comp',id:d.c});return;}
  if(d.sgrp){go(Object.assign({},state,{sg:d.sgrp}),true);return;}
  if(d.rk){go(Object.assign({},state,{rk:d.rk==='one'?'one':''}),true);return;}
});
let qt;
function onQ(v){state.q=v;history.replaceState(state,'');$('#res').innerHTML=results(v);clearTimeout(onQ._t);onQ._t=setTimeout(()=>pushSearch(v),1500);}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='rk-q'){const q=norm(e.target.value);state.rq=e.target.value;let n=0;document.querySelectorAll('#rk-list [data-rkf]').forEach(b=>{const v=!q||b.dataset.rkf.includes(q);b.style.display=v?'':'none';n+=v;});const z=$('#rk-none');if(z)z.style.display=n?'none':'';}});
document.addEventListener('input',e=>{ const vc=e.target.dataset&&e.target.dataset.vc; if(vc&&VDRAFT){const [g,k]=vc.split('|');VDRAFT[g][k]=e.target.type==='checkbox'?e.target.checked:e.target.value;return;} if(e.target.id==='v-other'&&VDRAFT){VDRAFT.otherNote=e.target.value;return;} if(e.target.id==='csq'){state.q=e.target.value;history.replaceState(state,'');$('#csres').innerHTML=csResults(e.target.value);return;} if(orderInput(e)) return; if(myInput(e)) return; if(protoInput(e)) return; if(e.target.id==='cmpq'){state.q=e.target.value;history.replaceState(state,'');$('#cmpres').innerHTML=cmpResults(e.target.value);return;} if(e.target.id==='cq2'){const v=e.target.value;clearTimeout(qt);qt=setTimeout(()=>{state.cq2=v;history.replaceState(state,'');$('#clist2').innerHTML=compList(v);},120);return;} if(e.target.id==='qz-name'){QZS.name=e.target.value.trim();qzSave();return;} if(e.target.dataset&&e.target.dataset.qdc){const [id,i]=e.target.dataset.qdc.split('|');const a=QZS.att.find(x=>x.id===id);if(a&&a.disp){a.disp[i]=e.target.value;qzSave();}return;} if(cabInput(e)) return; if(e.target.id==='q'){clearTimeout(qt);const v=e.target.value;qt=setTimeout(()=>onQ(v),120);}
  if(e.target.id==='gq'){clearTimeout(qt);const v=e.target.value;qt=setTimeout(()=>{state.gq=v;history.replaceState(state,'');const tmp=document.createElement('div');tmp.innerHTML=VIEWS.gloss(state);$('#glist').replaceWith(tmp.querySelector('#glist'));},120);} });
document.addEventListener('change',e=>{ if(e.target.id==='v-proto'&&VDRAFT){VDRAFT.proto=e.target.value;return;} if(e.target.id==='v-kit'&&VDRAFT){VDRAFT.kit=e.target.value;return;} {const vc=e.target.dataset&&e.target.dataset.vc; if(vc&&VDRAFT){const [g,k]=vc.split('|');VDRAFT[g][k]=e.target.type==='checkbox'?e.target.checked:e.target.value;return;}} if(protoChange(e)) return; if(e.target.matches&&e.target.matches('[data-cimport]')&&e.target.files[0]){doImport(e.target.files[0]);e.target.value='';return;} if(['p-fpd','p-area','p-start'].includes(e.target.id)) cabInput(e); });
document.addEventListener('keydown',e=>{ if(e.target.id==='q'&&e.key==='Enter'){e.target.blur();} if(e.key==='Enter'&&e.target.classList&&e.target.classList.contains('il')){e.target.click();} });
try{setFont(FS);}catch(e){}
render(true);
setTimeout(loadPhotos,40);
