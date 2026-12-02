function pdfFromCanvas(c){
  const jpg=atob(c.toDataURL('image/jpeg',0.94).split(',')[1]); const W=595, H=Math.round(c.height*595/c.width);
  const enc=s=>{const a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i)&255;return a;};
  const parts=[];let len=0;const offs=[];const push=s=>{const a=typeof s==='string'?enc(s):s;parts.push(a);len+=a.length;};
  push('%PDF-1.4\n');
  const obj=(n,body)=>{offs[n]=len;push(n+' 0 obj\n');body();push('\nendobj\n');};
  obj(1,()=>push('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2,()=>push('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));
  obj(3,()=>push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`));
  obj(4,()=>{push(`<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`);push(enc(jpg));push('\nendstream');});
  const cs=`q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
  obj(5,()=>push(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`));
  const xref=len; push('xref\n0 6\n0000000000 65535 f \n'); for(let i=1;i<=5;i++) push(String(offs[i]).padStart(10,'0')+' 00000 n \n');
  push(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  const out=new Uint8Array(len);let o=0;parts.forEach(p=>{out.set(p,o);o+=p.length;});return out;
}
const b64=u8=>{let s='';for(let i=0;i<u8.length;i+=32768)s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));return btoa(s);};
async function shareFile(name,mime,base64,text){
  const cap=await window.__cap;
  if(cap&&cap.FS&&cap.SH){try{const r=await cap.FS.writeFile({path:name,data:base64,directory:'CACHE'});await cap.SH.share({title:name,text:text||'',files:[r.uri]});return;}catch(e){console.warn(e);}}
  try{const bin=atob(base64);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const file=new File([u],name,{type:mime});
    if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],text:text||''});return;}
    const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.appendChild(a);a.click();a.remove();toast('Файл сохранён');}catch(e){if(e&&e.name==='AbortError')return;toast('Не удалось отправить файл');}
}
/* меню: картинка / PDF / текст */
let SHEET_JOB=null;
/* 4.41: документ клиенту — одно окно для всех: так увидит клиент (превью), стиль, подпись, формат */
function askFormat(job){SHEET_JOB=job;let m=document.getElementById('fmtm');if(m)m.remove();m=document.createElement('div');m.id='fmtm';m.className='fmtm';
  const doc=!!job.doc,edited=!!(job.isEdited&&job.isEdited());
  m.innerHTML=`<div class="fmtc${doc?' rfdoc':''}" role="dialog" aria-label="Формат отправки">
    <b>${esc(job.title||'Отправить')}</b>
    ${doc?`<p class="snote" style="margin:0">Так увидит клиент:</p>
      <div id="rfpv" class="rfpv" aria-live="polite"><span class="snote">Готовлю…</span></div>
      ${edited?'<p class="snote" style="margin:0">Используется ваша сохранённая редакция. Чтобы изменить состав разделов, верните автоматический текст в редакторе.</p>':job.parts&&job.parts.length?`<div class="rfparts" role="group" aria-label="Что войдёт">${job.parts.map(([k,n,c])=>`<button data-rfpart="${k}" aria-pressed="${!job.off[k]}">${esc(n)}${c?` · ${c}`:''}</button>`).join('')}<span class="snote">Состояние кожи и заметки — только в карте клиента</span></div>`:''}
      ${docSeg()}<div id="sigw">${sigSeg()}</div>`:''}
    ${job.visit?`<button class="btn ghost" data-visedit>${edited?'Изменить сохранённый текст':'Редактировать текст'}</button>`:''}
    <button class="btn red" data-fmt="png">Картинка</button><button class="btn" data-fmt="pdf">PDF</button>${job.text?'<button class="btn ghost" data-fmt="txt">Текстом</button>':''}<button class="cx2" data-fmt="x">Отмена</button></div>`;
  document.body.appendChild(m);if(doc)rfPreview();}
function visitEditAsk(){const job=SHEET_JOB,ctx=job&&job.visit;if(!ctx)return;let m=document.getElementById('fmtm');if(m)m.remove();m=document.createElement('div');m.id='fmtm';m.className='fmtm';
  m.innerHTML=`<div class="fmtc rfdoc" role="dialog" aria-label="Редактирование итогов визита"><b>Редактирование итогов</b>
    <p class="snote" style="margin:0">Проверьте и исправьте текст. Один сохранённый вариант будет использован при отправке текстом, в картинке и PDF.</p>
    <label class="vf"><span>Итоговый текст</span><textarea id="visit-edit" rows="14" maxlength="8000" style="min-height:260px;line-height:1.45">${esc(job.text)}</textarea></label>
    <p class="snote" style="margin:0">До 8000 знаков и 180 строк. Правка сохранится в этом визите и попадёт в резервную копию.</p>
    <button class="btn red" data-vissave>Сохранить правки</button>
    ${job.isEdited()?'<button class="btn ghost" data-visreset>Вернуть автоматический текст</button>':''}
    <button class="cx2" data-viscancel>Отмена</button></div>`;
  document.body.appendChild(m);const t=document.getElementById('visit-edit');if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length);}}
function visitEditSave(){const job=SHEET_JOB,ctx=job&&job.visit,el=document.getElementById('visit-edit');if(!ctx||!el)return;
  const t=el.value.replace(/\r\n?/g,'\n').trim();if(!t){toast('Текст итогов не должен быть пустым');return;}if(t.length>8000||t.split('\n').length>180){toast('Сократите текст: до 8000 знаков и 180 строк');return;}
  const v=ctx.v,old=v.result,oldAt=v.resultAt;v.result=t;v.resultAt=new Date().toISOString();cabSave();
  if(!cabStoreOk){if(old===undefined)delete v.result;else v.result=old;if(oldAt===undefined)delete v.resultAt;else v.resultAt=oldAt;toast('Не удалось сохранить — мало памяти');return;}
  toast('Правки сохранены в карте клиента');askFormat(job);}
function visitEditReset(){const job=SHEET_JOB,ctx=job&&job.visit;if(!ctx)return;const v=ctx.v,old=v.result,oldAt=v.resultAt;delete v.result;delete v.resultAt;cabSave();
  if(!cabStoreOk){v.result=old;v.resultAt=oldAt;toast('Не удалось сохранить — мало памяти');return;}toast('Автоматический текст восстановлен');askFormat(job);}
function visitEditClick(d){if('visedit' in d){visitEditAsk();return true;}if('vissave' in d){visitEditSave();return true;}if('visreset' in d){visitEditReset();return true;}if('viscancel' in d){if(SHEET_JOB)askFormat(SHEET_JOB);return true;}return false;}
async function rfPreview(){const box=document.getElementById('rfpv'),job=SHEET_JOB;if(!box||!job||!job.canvas)return;const n=rfPreview.n=(rfPreview.n||0)+1;
  try{const c=await job.canvas();if(n!==rfPreview.n||!document.getElementById('rfpv'))return;const t=document.createElement('canvas'),k=420/c.width;t.width=420;t.height=Math.round(c.height*k);t.getContext('2d').drawImage(c,0,0,t.width,t.height);
    box.innerHTML=`<img alt="Предпросмотр документа для клиента" src="${t.toDataURL('image/jpeg',.82)}">`;}catch(e){box.innerHTML='';}}
async function runFormat(f){const m=document.getElementById('fmtm');if(m)m.remove();const job=SHEET_JOB;SHEET_JOB=null;if(!job||f==='x')return;statEv('отправка',[job.title,job.short].filter(Boolean).join(': ').slice(0,150)+' · '+f+(typeof RECF!=='undefined'&&/Сторис|рекомендац/i.test(job.title||'')?' · '+(/Сторис/.test(job.title||'')&&typeof storyStyle==='function'?storyStyle():cardStyle()):''));
  if(f==='txt'){doShare(job.text);return;}
  toast('Готовлю файл…');const c=await job.canvas();
  if(f==='png') await shareFile(job.file+'.png','image/png',c.toDataURL('image/png').split(',')[1],job.short||'');
  else await shareFile(job.file+'.pdf','application/pdf',b64(pdfFromCanvas(c)),job.short||'');
}
