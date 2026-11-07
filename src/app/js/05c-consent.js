/* ---------- 4.11: бланк согласия на обработку персональных данных (152-ФЗ) ----------
   С 1 сентября 2025 г. согласие оформляется отдельным документом (ч. 1 ст. 9 152-ФЗ в ред. 156-ФЗ),
   а сведения о здоровье (аллергии, противопоказания, беременность) — специальная категория:
   нужно согласие в письменной форме (п. 1 ч. 2 ст. 10). Обязательные реквизиты — ч. 4 ст. 9.
   Бланк — A4, черным по белому, без оформления бренда: его печатают и подписывают от руки. */
const PDF_W=1240, PDF_H=1754; /* A4 при 150 dpi */
function pdOperator(){const nm=(QZS.name||'').trim(), sl=(PRO.salon||'').trim();
  return [sl, nm&&sl?'специалист: '+nm:nm, PRO.phone?'тел. '+PRO.phone.trim():''].filter(Boolean).join(', ');}
function pdBlocks(c){
  const fio=c&&c.name?c.name:'', ph=c&&c.phone?c.phone:'', op=pdOperator();
  return [
   {k:'h',t:'СОГЛАСИЕ'},
   {k:'hs',t:'на обработку персональных данных, включая сведения о состоянии здоровья'},
   {k:'gap',h:8},
   {k:'f',l:'Я,',v:fio,n:'фамилия, имя, отчество'},
   {k:'f',l:'паспорт: серия',v:'',n:'серия, номер, кем и когда выдан'},
   {k:'f',l:'',v:'',n:''},
   {k:'f',l:'адрес регистрации:',v:'',n:''},
   {k:'f',l:'телефон:',v:ph,n:''},
   {k:'p',t:'в соответствии со статьями 9 и 10 Федерального закона от 27.07.2006 № 152-ФЗ «О персональных данных» свободно, своей волей и в своём интересе даю конкретное, предметное, информированное, сознательное и однозначное согласие оператору:'},
   {k:'f',l:'',v:op,n:'наименование организации или ФИО индивидуального предпринимателя, ИНН / ОГРН (ОГРНИП)'},
   {k:'f',l:'адрес оператора:',v:'',n:''},
   {k:'p',t:'(далее — Оператор) на обработку моих персональных данных на следующих условиях.'},
   {k:'n',i:'1',t:'Цели обработки: оказание мне косметических услуг и консультаций; подбор и назначение средств домашнего ухода; ведение карты клиента и истории процедур; напоминания о процедурах и уходе; связь со мной по вопросам оказания услуг.'},
   {k:'n',i:'2',t:'Перечень персональных данных: фамилия, имя, отчество; номер телефона; год рождения (возраст); тип, состояние и особенности кожи, жалобы; сведения о состоянии здоровья, которые влияют на выбор процедур и средств, — аллергические реакции, противопоказания, принимаемые препараты, беременность и период грудного вскармливания; история процедур и назначений; фотографии зоны процедуры до и после неё — если я дал(а) на это согласие ниже.'},
   {k:'n',i:'3',t:'Действия с данными: сбор, запись, систематизация, накопление, хранение, уточнение (обновление, изменение), извлечение, использование, блокирование, удаление, уничтожение. Способ обработки — смешанный: без средств автоматизации (бумажная карта) и с их использованием (электронная карта клиента на устройстве Оператора).'},
   {k:'n',i:'4',t:'Передача (предоставление, доступ) моих данных третьим лицам и их распространение, в том числе публикация фотографий, по этому согласию не допускаются. Для публикации нужно отдельное согласие.'},
   {k:'n',i:'5',t:'Согласие действует со дня подписания до достижения целей обработки или до его отзыва. После этого Оператор прекращает обработку и уничтожает данные в сроки, установленные статьёй 21 Закона № 152-ФЗ (по общему правилу — не позднее 30 дней).'},
   {k:'n',i:'6',t:'Я могу отозвать согласие, направив Оператору письменное заявление. Отзыв не влияет на законность обработки, проведённой до него.'},
   {k:'n',i:'7',t:'Мне разъяснены мои права субъекта персональных данных (статья 14 Закона № 152-ФЗ), в том числе право получать сведения об обработке моих данных и требовать их уточнения, блокирования или уничтожения.'},
   {k:'gap',h:10},
   {k:'p',t:'Дополнительно (отметьте нужное):',b:1},
   {k:'cb',t:'Согласен(на) на фотосъёмку зоны процедуры для карты клиента — без публикации.'},
   {k:'cb',t:'Согласен(на) получать напоминания о процедурах и уходе по телефону и в мессенджерах.'},
   {k:'gap',h:16},
   {k:'sig',l:'«____» ______________ 20____ г.',r:'подпись ______________ / ______________________',n:'расшифровка подписи'},
   {k:'gap',h:22},
   {k:'sig',l:'Согласие получено:',r:'______________ / ______________________',n:'подпись и ФИО представителя Оператора'}
  ];}
function pdRender(c,fs){fs=fs||22;const lh=Math.round(fs*1.36);
  const pages=[];let cv,x,y;const M=84, IW=PDF_W-2*M;
  const page=()=>{cv=document.createElement('canvas');cv.width=PDF_W;cv.height=PDF_H;x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,PDF_W,PDF_H);x.fillStyle='#111';x.textBaseline='alphabetic';pages.push(cv);y=M;};
  const need=h=>{if(y+h>PDF_H-96)page();};
  const lines=(t,font,w)=>{x.font=font;return wrapLines(x,t,w);};
  page();
  pdBlocks(c).forEach(b=>{
    if(b.k==='gap'){y+=b.h;return;}
    if(b.k==='h'){need(60);x.font='600 36px Jost, sans-serif';x.textAlign='center';x.fillText(b.t,PDF_W/2,y+36);x.textAlign='left';y+=52;return;}
    if(b.k==='hs'){const L=lines(b.t,'400 26px Jost, sans-serif',IW);need(L.length*34);x.textAlign='center';L.forEach(l=>{x.fillText(l,PDF_W/2,y+26);y+=34;});x.textAlign='left';return;}
    if(b.k==='p'||b.k==='n'){const ind=b.k==='n'?40:0,f='400'+` ${fs}px Jost, sans-serif`,L=lines(b.t,f,IW-ind);need(L.length*lh+10);y+=6;
      if(b.k==='n'){x.font=`500 ${fs}px Jost, sans-serif`;x.fillText(b.i+'.',M,y+24);}x.font=f;L.forEach(l=>{x.fillText(l,M+ind,y+24);y+=lh;});y+=4;return;}
    if(b.k==='f'){need(62);x.font=`400 ${fs}px Jost, sans-serif`;const lw=b.l?x.measureText(b.l+' ').width:0;if(b.l)x.fillText(b.l,M,y+30);
      x.fillStyle='#111';x.fillRect(M+lw,y+36,IW-lw,1.5);if(b.v){x.font='500 25px Jost, sans-serif';x.fillText(cut(b.v,70),M+lw+8,y+30);}
      if(b.n){x.font='300 17px Jost, sans-serif';x.fillStyle='#666';x.textAlign='center';x.fillText('('+b.n+')',M+lw+(IW-lw)/2,y+56);x.textAlign='left';x.fillStyle='#111';}y+=b.n?58:44;return;}
    if(b.k==='cb'){const L=lines(b.t,`400 ${fs}px Jost, sans-serif`,IW-50);need(L.length*lh+12);y+=6;x.strokeStyle='#111';x.lineWidth=2;x.strokeRect(M+2,y+4,24,24);x.font=`400 ${fs}px Jost, sans-serif`;L.forEach(l=>{x.fillText(l,M+46,y+24);y+=lh;});y+=6;return;}
    if(b.k==='sig'){need(80);x.font=`400 ${fs}px Jost, sans-serif`;x.fillText(b.l,M,y+30);x.textAlign='right';x.fillText(b.r,PDF_W-M,y+30);
      if(b.n){x.font='300 17px Jost, sans-serif';x.fillStyle='#666';x.fillText('('+b.n+')',PDF_W-M,y+56);x.fillStyle='#111';}x.textAlign='left';y+=62;return;}
  });
  pages.forEach((p,i)=>{const g=p.getContext('2d');g.font='300 16px Jost, sans-serif';g.fillStyle='#888';g.textAlign='center';g.fillText(`Согласие на обработку персональных данных · стр. ${i+1} из ${pages.length}`,PDF_W/2,PDF_H-50);});
  return pages;}
const pdFit=c=>{for(const fs of [22,21,20,19]){const p=pdRender(c,fs);if(p.length===1||fs===19)return p;}};
/* PDF из нескольких страниц-картинок (A4) */
function pdfPages(cs){
  const enc=s=>{const a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i)&255;return a;};
  const parts=[];let len=0;const offs=[];const push=s=>{const a=typeof s==='string'?enc(s):s;parts.push(a);len+=a.length;};
  const n=cs.length, W=595, H=842; push('%PDF-1.4\n');
  const obj=(k,body)=>{offs[k]=len;push(k+' 0 obj\n');body();push('\nendobj\n');};
  obj(1,()=>push('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2,()=>push(`<< /Type /Pages /Kids [${cs.map((_,i)=>(3+i*3)+' 0 R').join(' ')}] /Count ${n} >>`));
  cs.forEach((c,i)=>{const p=3+i*3,im=p+1,ct=p+2;const jpg=atob(c.toDataURL('image/jpeg',0.92).split(',')[1]);
    obj(p,()=>push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im${i} ${im} 0 R >> >> /Contents ${ct} 0 R >>`));
    obj(im,()=>{push(`<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`);push(enc(jpg));push('\nendstream');});
    const s=`q ${W} 0 0 ${H} 0 0 cm /Im${i} Do Q`;obj(ct,()=>push(`<< /Length ${s.length} >>\nstream\n${s}\nendstream`));});
  const tot=3+n*3, xref=len; push(`xref\n0 ${tot}\n0000000000 65535 f \n`); for(let i=1;i<tot;i++) push(String(offs[i]).padStart(10,'0')+' 00000 n \n');
  push(`trailer\n<< /Size ${tot} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  const out=new Uint8Array(len);let o=0;parts.forEach(a=>{out.set(a,o);o+=a.length;});return out;}
async function pdSend(cid){const c=cid?cById(cid):null;await fontsReady();toast('Готовлю бланк…');
  const pages=pdFit(c);const u=pdfPages(pages);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));
  const nm='soglasie-pd-'+todayS()+'.pdf';
  await shareFile(nm,'application/pdf',btoa(s),'Согласие на обработку персональных данных — распечатайте, заполните и подпишите');}
function pdCard(c){return `<div class="pdbox"><b>Согласие на обработку данных</b><span>Сведения о здоровье (аллергии, противопоказания) — особая категория: по закону нужно письменное согласие отдельным документом. Бланк заполнен данными клиента и вашими — распечатайте и дайте подписать.</span>
  <div class="cbtns" style="padding:8px 0 0"><button class="btn ghost sm" data-pdform="${c?esc(c.id):''}">Бланк согласия (PDF)</button></div></div>`;}
function pdClick(d){if(d.pdform!==undefined){pdSend(d.pdform||null);return true;}return false;}
window.__klappConsent=cid=>pdFit(cid?cById(cid):null).map(p=>p.toDataURL('image/png'));
