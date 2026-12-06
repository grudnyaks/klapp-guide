/* ---------- 4.27: выгрузка клиентов в таблицу (Excel .xlsx и CSV) ----------
   Без библиотек: .xlsx собирается как ZIP без сжатия из пяти XML-файлов. Три листа — Клиенты, Визиты, Назначения. */
const XL_CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
const xlCrc=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=XL_CRC[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;};
function xlZip(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;
  const u16=v=>[v&255,(v>>>8)&255],u32=v=>[v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255];
  files.forEach(([name,txt])=>{const nb=enc.encode(name),db=enc.encode(txt),crc=xlCrc(db);
    const h=[...u32(0x04034b50),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(db.length),...u32(db.length),...u16(nb.length),...u16(0)];
    parts.push(new Uint8Array(h),nb,db);
    cen.push(new Uint8Array([...u32(0x02014b50),...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(db.length),...u32(db.length),...u16(nb.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]),nb);
    off+=h.length+nb.length+db.length;});
  const cs=cen.reduce((a,b)=>a+b.length,0);
  return new Blob([...parts,...cen,new Uint8Array([...u32(0x06054b50),...u16(0),...u16(0),...u16(files.length),...u16(files.length),...u32(cs),...u32(off),...u16(0)])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});}
const xlEsc=s=>String(s==null?'':s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const xlCol=i=>{let s='';i++;while(i){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26);}return s;};
function xlSheet(rows,widths,af){
  const body=rows.map((r,ri)=>`<row r="${ri+1}">${r.map((v,ci)=>{const ref=xlCol(ci)+(ri+1),st=ri===0?' s="1"':'';
    return typeof v==='number'&&isFinite(v)?`<c r="${ref}"${st}><v>${v}</v></c>`:`<c r="${ref}" t="inlineStr"${st}><is><t xml:space="preserve">${xlEsc(v)}</t></is></c>`;}).join('')}</row>`).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${body}</sheetData>${af&&rows.length?`<autoFilter ref="A1:${xlCol(Math.max(0,rows[0].length-1))}${rows.length}"/>`:''}</worksheet>`;}
function xlBook(sheets){const n=sheets.length;
  const files=[['[Content_Types].xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
   ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
   ['xl/workbook.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s,i)=>`<sheet name="${xlEsc(s.name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`],
   ['xl/_rels/workbook.xml.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${n+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
   ['xl/styles.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>']];
  sheets.forEach((s,i)=>files.push(['xl/worksheets/sheet'+(i+1)+'.xml',xlSheet(s.rows,s.w,s.af)]));
  return xlZip(files);}
/* данные: три таблицы */
function cliTables(){const ru=s=>{const m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[3]+'.'+m[2]+'.'+m[1]:(s||'');},nm=id=>{const p=itemById[id];return p?(p._f==='kit'?'Набор «'+p.sub+'»':p.name+' ('+p._l.name+')'):'';};
  const symN=ids=>(ids||[]).map(id=>{const x=(D.symptoms||[]).find(s=>s.id===id);return x?x.n:'';}).filter(Boolean).join(', ');
  const C=[['Имя','Телефон','Год рождения','Тип кожи','Заметки','Согласие на обработку данных','Дата согласия','Визитов','Последний визит','Активные назначения']],V=[['Клиент','Дата','Состояние кожи','Процедура','Препараты','Другое','Заметка']],P=[['Клиент','Средство','Артикул','Начало','Статус','Закончится примерно','Подпись','Как применять']];
  CAB.clients.slice().sort((a,b)=>a.name.localeCompare(b.name,'ru')).forEach(c=>{const vs=(c.visits||[]).slice().sort((a,b)=>a.date<b.date?-1:1),act=(c.plans||[]).filter(p=>p.status==='active');
    C.push([c.name||'',c.phone||'',c.year?+c.year||c.year:'',c.skin||'',c.note||'',c.consent?'да':'нет',ru(c.consentDate),vs.length,vs.length?ru(vs[vs.length-1].date):'',act.map(p=>nm(p.item)).filter(Boolean).join('; ')]);
    vs.forEach(v=>{const pr=v.proto?PROTOS.find(x=>x.id===v.proto):null;V.push([c.name,ru(v.date),symN(v.sym),pr?pr.name:v.kit?nm(v.kit):'',(v.proc||[]).map(nm).filter(Boolean).join('; '),v.other||'',v.note||'']);});
    (c.plans||[]).forEach(pl=>{const p=itemById[pl.item],k=planCalc(pl);P.push([c.name,nm(pl.item),p?p.art:'',ru(pl.start),pl.status==='active'?'активно':'завершено',k?ru(k.end):'',pl.label||'',pl.how||'']);});});
  return {C,V,P};}
function cliCsv(rows){return '﻿'+rows.map(r=>r.map(v=>{const s=String(v==null?'':v);return /[;"\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;}).join(';')).join('\r\n');}
async function cliSave(blob,name,mime){const cap=await window.__cap;
  if(cap&&cap.FS&&cap.SH){try{const b64=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=no;r.readAsDataURL(blob);});
    const r=await cap.FS.writeFile({path:name,data:b64,directory:'CACHE'});await cap.SH.share({title:'Клиенты KLAPP Pro',files:[r.uri]});return;}catch(e){console.warn(e);}}
  try{const f=new File([blob],name,{type:mime});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Клиенты KLAPP Pro'});return;}}catch(e){if(e&&e.name==='AbortError')return;}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1500);toast('Файл сохранён');}catch(e){toast('Не удалось сохранить файл');}}
function cliExportAsk(){if(!CAB.clients.length){toast('Клиентов пока нет');return;}
  sheet(`<b>Выгрузить клиентов таблицей</b><p class="snote" style="margin:-4px 0 8px">${CAB.clients.length} ${plural(CAB.clients.length,'клиент','клиента','клиентов')}. Excel — три листа: клиенты, визиты, назначения. CSV — только список клиентов, откроется в любой таблице.</p>
   <button class="btn red" data-cliexp="xlsx">Excel (.xlsx)</button><button class="btn ghost" data-cliexp="csv">CSV</button>
   <p class="snote" style="margin:8px 0 0">В файле персональные данные клиентов — не пересылайте его в общие чаты. Чтобы перенести клиентов на другой телефон, используйте «Сохранить копию».</p><button class="cx2" data-sheetx>Отмена</button>`);}
async function cliExport(fmt){const fm=document.getElementById('fmtm');if(fm)fm.remove();const T=cliTables(),d=todayS();
  if(fmt==='csv')return cliSave(new Blob([cliCsv(T.C)],{type:'text/csv;charset=utf-8'}),'klapp-klienty-'+d+'.csv','text/csv');
  return cliSave(xlBook([{name:'Клиенты',rows:T.C,w:[26,18,12,16,40,14,14,9,14,50]},{name:'Визиты',rows:T.V,w:[26,12,36,34,50,24,40]},{name:'Назначения',rows:T.P,w:[26,44,10,12,12,18,40,60]}]),'klapp-klienty-'+d+'.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');}
function cliExpClick(d){if('cliexpask' in d){cliExportAsk();return true;}if(d.cliexp){cliExport(d.cliexp);return true;}return false;}
window.__klappCliExp={tables:()=>cliTables(),xlsx:async()=>{const T=cliTables();const b=xlBook([{name:'Клиенты',rows:T.C,w:[20,20,10,10,20,10,10,8,10,20]},{name:'Визиты',rows:T.V,w:[20,10,20,20,20,20,20]},{name:'Назначения',rows:T.P,w:[20,20,10,10,10,10,30,40]}]);const u8=new Uint8Array(await b.arrayBuffer());let s='';u8.forEach(x=>s+=String.fromCharCode(x));return btoa(s);},csv:()=>cliCsv(cliTables().C)};
/* 4.27: согласие одной галочкой прямо в карте клиента */
document.addEventListener('change',e=>{const el=e.target;if(!el||!el.matches||!el.matches('[data-cconsent]'))return;const c=cById(el.dataset.cconsent);if(!c)return;
  c.consent=!!el.checked;if(c.consent){if(!c.consentDate)c.consentDate=todayS();}else delete c.consentDate;cabSave();render(false);toast(c.consent?'Согласие отмечено':'Отметка согласия снята');});
