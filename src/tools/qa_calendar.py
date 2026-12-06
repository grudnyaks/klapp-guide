"""4.43: календарь в кабинете косметолога — переключатель, неделя/месяц, события, запись, .ics, день рождения, время визита.
python3 tools/qa_calendar.py URL seed.js"""
import sys,json
from urllib.parse import urlparse,parse_qs
import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import qa_nbsp  # noqa
from playwright.sync_api import sync_playwright
U=sys.argv[1];SEED=open(sys.argv[2]).read();UI='classic'
NAV="s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
bad=[]
def chk(n,c,e=''):
  print(('✓ ' if c else '✗ ')+n+('' if c else ' — '+str(e)[:300]))
  if not c: bad.append(n)
with sync_playwright() as p:
  b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);pg=c.new_page();pg.set_default_timeout(20000)
  geo_calls=[];short_calls=[];geo_mode={'v':'valid'}
  wrong={'geometry':{'coordinates':[69.0370645,61.0066916]},'properties':{'city':'Ханты-Мансийск','street':'улица Мира','housenumber':'52'}}
  right={'geometry':{'coordinates':[65.5272,57.1522]},'properties':{'city':'Тюмень','street':'улица Мира','housenumber':'5'}}
  def geocode(r):
    geo_calls.append(r.request.url)
    features=[wrong,right] if geo_mode['v']=='valid' else [wrong]
    r.fulfill(status=200,content_type='application/json',body=json.dumps({'features':features},ensure_ascii=False))
  def shorten(r):
    short_calls.append(r.request.url)
    r.fulfill(status=200,content_type='text/plain',body='https://clck.ru/Test123')
  pg.route('https://photon.komoot.io/api/?q=*',geocode)
  pg.route('https://clck.ru/--?url=*',shorten)
  errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
  pg.goto(U);pg.evaluate(SEED)
  pg.evaluate("u=>{localStorage.setItem('klapp-terms','1');localStorage.setItem('klapp-grace','2099-12-31');localStorage.setItem('klapp-onb','\"9.9\"');localStorage.setItem('klapp-seen-ver','\"9.9\"');localStorage.setItem('klapp-intro-day',new Date().toISOString().slice(0,10));localStorage.setItem('klapp-ui',JSON.stringify(u));localStorage.setItem('klapp-pro',JSON.stringify({salon:'Студия «Лаванда»',phone:'+7 900 000-00-00',link:''}))}",UI);pg.reload();pg.wait_for_timeout(1000)
  pg.evaluate("""()=>{const t=new Date(),iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),a=n=>{const d=new Date(t);d.setDate(d.getDate()+n);return iso(d);};
    const C=JSON.parse(localStorage.getItem('klapp-cab-v1'));const md=a(0).slice(5);
    C.clients.push({id:'k1',name:'Мария Календарёва',phone:'+79001112233',bd:md,plans:[],visits:[{id:'v1',date:a(-3),sym:[],proc:[],other:[],nx:{k:'check',d:0,dt:a(2),t:'11:30'}}]});
    C.clients.push({id:'k2',name:'Ольга <b>Тест</b>',phone:'',plans:[],visits:[],book:{k:'proc',dt:a(1),t:'<img src=x onerror=alert(1)>',note:'пилинг'}});
    localStorage.setItem('klapp-cab-v1',JSON.stringify(C));window.__A=a;}""")
  pg.reload();pg.wait_for_timeout(1200);pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
  A=pg.evaluate("""()=>{const t=new Date(),iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),a=n=>{const d=new Date(t);d.setDate(d.getDate()+n);return iso(d);};return [a(0),a(1),a(2),a(-3)];}""")
  T0,T1,T2,TM3=A
  pg.evaluate(NAV,{'tab':'cab','view':'cab'});pg.wait_for_timeout(300)
  chk('переключатель «Клиенты | Календарь», по умолчанию клиенты',pg.locator('.calsw [data-calv]').count()==2 and pg.get_attribute('.calsw [data-calv=""]','aria-selected')=='true' and 'Кабинет косметолога' in pg.inner_text('#main'))
  pg.click('.calsw [data-calv="cal"]');pg.wait_for_timeout(300)
  chk('календарь открылся, неделя: 7 дней',pg.locator('.calwk .cald').count()==7)
  m=pg.inner_text('#main')
  chk('сегодня: день рождения Марии',('Мария Календарёва' in m) and ('День рождения' in m),m[:400])
  def selday(d):   # неделя в календаре — с понедельника: нужный день может быть на соседней неделе
    for step in ('1', '-1', '-1'):
      if pg.locator(f'[data-cald="{d}"]').count(): break
      pg.click(f'[data-calnav="{step}"]'); pg.wait_for_timeout(200)
    pg.click(f'[data-cald="{d}"]')
  selday(T2);pg.wait_for_timeout(250);m=pg.inner_text('#main')
  chk('следующий визит с временем 11:30 (чек-ап)','11:30' in m and 'Дистанционный чек-ап' in m,m[-500:])
  selday(T1);pg.wait_for_timeout(250);m=pg.inner_text('#main')
  chk('запись из календаря видна, опасное время не выводится',('Тест' in m) and pg.locator('.calw img').count()==0 and '<b>' not in pg.inner_html('.calit .nm') if pg.locator('.calit').count() else False, m[-400:])
  chk('время-ловушка заменено на «—»',pg.locator('.calit .calt').first.inner_text().strip()=='—')
  pg.click('[data-calm="month"]');pg.wait_for_timeout(250)
  chk('месяц: сетка и сводка',pg.locator('.calmo .calcell:not(.e)').count()>=28 and pg.locator('.calsum').count()==1)
  pg.evaluate("()=>{document.getElementById('main').scrollTop=180;}");pg.wait_for_timeout(100);y0=pg.evaluate("()=>document.getElementById('main').scrollTop")
  pg.evaluate("d=>document.querySelector('[data-cald=\"'+d+'\"]').click()",T0[:8]+'15');pg.wait_for_timeout(250);y1=pg.evaluate("()=>document.getElementById('main').scrollTop")
  chk('выбор дня не дёргает экран вверх',y0>60 and y1>y0*0.6,f'{y0}→{y1}')
  chk('вид месяца запоминается',pg.evaluate("()=>localStorage.getItem('klapp-calm')")=='"month"')
  pg.click('[data-calnav="1"]');pg.wait_for_timeout(200);pg.click('[data-calnav="-1"]');pg.wait_for_timeout(200)
  chk('листание месяцев',pg.locator('.calmo').count()==1)
  pg.screenshot(path='/tmp/cal_month.png')
  pg.click('[data-calm="week"]');pg.wait_for_timeout(200)
  # запись
  pg.click(f'[data-cald="{T0}"]');pg.wait_for_timeout(200)
  pg.click('[data-calbook]');pg.wait_for_timeout(250)
  pg.click('[data-cbksave]');pg.wait_for_timeout(200)
  chk('без клиента не записывает',pg.locator('#cbk-c').count()==1)
  pg.select_option('#cbk-c','k1');pg.click('[data-cbkk="proc"]');pg.wait_for_timeout(150)
  chk('клиент не сбрасывается при переключении типа',pg.input_value('#cbk-c')=='k1')
  pg.fill('#cbk-d',T2);pg.fill('#cbk-t','15:00');pg.fill('#cbk-n','мезотерапия');pg.click('[data-cbksave]');pg.wait_for_timeout(300)
  m=pg.inner_text('#main')
  chk('запись сохранена и показана на её дне','15:00' in m and 'мезотерапия' in m and pg.evaluate("()=>history.state.cd")==T2,m[-400:])
  chk('запись заменила прежний «следующий визит»','11:30' not in m)
  pg.screenshot(path='/tmp/cal_week.png')
  # ics
  ics=pg.evaluate("()=>__klappCal.ics('k1|book')")
  chk('.ics: время, два напоминания',f"DTSTART:{T2.replace('-','')}T150000" in ics and 'TRIGGER:-P1D' in ics and 'TRIGGER:-PT2H' in ics,ics[:300])
  g=pg.evaluate("()=>__klappCal.google('k1|book')")
  chk('Google Календарь: ссылка с датой',g.startswith('https://calendar.google.com/') and T2.replace('-','') in g)
  pg.locator('.calit [data-calics]').first.click();pg.wait_for_timeout(200)
  chk('окно «В календарь телефона»',pg.locator('[data-calicsgo="file"]').count()==1 and pg.locator('[data-calicsgo="g"]').count()==1)
  pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
  # поздравление
  pg.click(f'[data-cald="{T0}"]');pg.wait_for_timeout(200)
  pg.locator('.calit [data-crmmsg*="|bd|"]').first.click();pg.wait_for_timeout(250)
  chk('поздравление с днём рождения','С днём рождения' in pg.input_value('#crmtxt'))
  pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
  # прошлый визит → «Итоги»
  pg.click(f'[data-cald="{T0}"]');pg.wait_for_timeout(100)
  pg.evaluate("d=>{history.replaceState(Object.assign({},history.state,{cd:d}),'');dispatchEvent(new PopStateEvent('popstate',{state:history.state}));}",TM3);pg.wait_for_timeout(250)
  chk('прошлый визит с кнопкой «Итоги»',pg.locator('.calit [data-vshare]').count()>=1,pg.inner_text('#main')[-300:])
  # карта клиента: день рождения
  pg.evaluate(NAV,{'tab':'cab','view':'cedit','id':'k2'});pg.wait_for_timeout(300)
  if pg.locator('#f-bd').count():
    pg.fill('#f-bd','7.3');pg.click('[data-csave]');pg.wait_for_timeout(300)
    chk('день рождения сохраняется как ММ-ДД',pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-cab-v1')).clients.find(c=>c.id==='k2').bd")=='03-07')
  else: chk('поле «День рождения» в карте',False,pg.inner_text('#main')[:200])
  # визит: время следующего визита
  pg.evaluate(NAV,{'tab':'cab','view':'cab'});pg.wait_for_timeout(200)
  pg.click('[data-tab="home"]');pg.wait_for_timeout(200);pg.click('[data-tab="cab"]');pg.wait_for_timeout(300)
  chk('кабинет снова открывается на «Клиентах»',pg.get_attribute('.calsw [data-calv=""]','aria-selected')=='true')
  pg.evaluate(NAV,{'tab':'cab','view':'cvisit','cid':'k1'});pg.wait_for_timeout(300)
  for _ in range(3):
    if pg.locator('[data-vnx="t"]').count(): break
    nx=pg.locator('.wnav [data-vstep]').last
    if nx.count(): nx.click();pg.wait_for_timeout(250)
  chk('в визите есть поле времени следующего визита',pg.locator('[data-vnx="t"]').count()==1)
  if pg.locator('[data-vnx="t"]').count():
    pg.locator('[data-vnx="t"]').fill('09:15');pg.locator('[data-vnx="t"]').dispatch_event('change')
    pg.click('[data-vnk="check"]');pg.wait_for_timeout(200)
    chk('время сохраняется в черновике визита',pg.input_value('[data-vnx="t"]')=='09:15')
  # 4.54: запись клиенту — сообщение с адресом и .ics с местом; «Запланировано» в карте клиента
  pg.evaluate("()=>{localStorage.setItem('klapp-pro',JSON.stringify({salon:'Студия Лето',phone:'+7 900 555-00-11',link:'',addr:'Тюмень, ул. Мира, 5, при себе необходимо иметь паспорт',map:''}));}")
  pg.reload();pg.wait_for_timeout(1200);pg.evaluate("()=>document.querySelectorAll('.fmtm,#onb,#acc,#intro').forEach(e=>e.remove())")
  pg.evaluate(NAV,{'tab':'cab','view':'cclient','id':'k1'});pg.wait_for_timeout(500)
  m=pg.evaluate("()=>document.getElementById('main').textContent")
  i=m.find('Запланировано');ref=pg.evaluate("()=>{const b=document.querySelector('#main [data-vsopen]');return b?b.dataset.vsopen:''}")
  chk('карта клиента: блок «Запланировано» с записью и кнопкой «Отправить клиенту»',i>=0 and ref.startswith('k1|'),(i,m[i-50:i+200]))
  pg.evaluate("r=>document.querySelector('#main [data-vsopen=\"'+r+'\"]').click()",ref)
  pg.wait_for_function("()=>document.querySelector('#vstxt')&&document.querySelector('#vstxt').value.includes('https://clck.ru/Test123')")
  t=pg.input_value('#vstxt')
  chk('сообщение клиенту: имя, время, полный адрес и примечание',t.startswith('Мария') and ' в ' in t and 'Тюмень, ул. Мира, 5, при себе необходимо иметь паспорт' in t,t)
  route=pg.evaluate(r"""()=>{const u=new URL(__klappVS.geoLong());return {protocol:u.protocol,host:u.host,path:u.pathname,to:u.searchParams.get('rtext'),search:u.searchParams.get('text'),mode:u.searchParams.get('rtt')};}""")
  chk('геометка: маршрут по проверенным координатам, без примечания и типа транспорта',route=={'protocol':'https:','host':'yandex.ru','path':'/maps/','to':'~57.152200,65.527200','search':None,'mode':None},route)
  chk('неподходящие город и дом отклонены, выбран следующий точный результат',len(geo_calls)==1 and pg.evaluate("()=>__klappVS.valid('Тюмень, ул. Мира, 5',{city:'Ханты-Мансийск',street:'улица Мира',housenumber:'52'})") is False and pg.evaluate("()=>__klappVS.valid('Тюмень, ул. Мира, 5',{city:'Тюмень',street:'улица Мира',housenumber:'5'})") is True,geo_calls)
  chk('в приглашении компактная ссылка с честной нейтральной подписью','Яндекс Карты: https://clck.ru/Test123' in t and 'yandex.ru/maps/' not in t and '{геометка}' not in t,t)
  chk('примечание не попало в адрес для геокодера','паспорт' not in pg.evaluate("()=>__klappVS.geoAddr()"))
  chk('короткая ссылка ведёт именно на координатный маршрут',len(short_calls)==1 and parse_qs(urlparse(short_calls[-1]).query).get('url',[''])[0].startswith('https://yandex.ru/maps/?rtext=~57.152200%2C65.527200'),short_calls)
  cached_calls=len(geo_calls);cached=pg.evaluate("()=>__klappVS.resolve()")
  chk('проверенные координаты сохранены и геокодер повторно не вызывается','rtext=~57.152200%2C65.527200' in cached and len(geo_calls)==cached_calls and pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-geo-point')).addr")=='Тюмень, ул. Мира, 5',(cached,geo_calls))
  old_tpl='{имя}, напоминаю о записи: {дата}, {время} — {визит}.\nАдрес: {адрес}.\nЕсли планы изменятся, напишите мне, пожалуйста. До встречи!\n{я}'
  pg.evaluate("t=>localStorage.setItem('klapp-vs-tpl',JSON.stringify(t))",old_tpl)
  chk('прежний стандартный шаблон получает геометку после обновления','Яндекс Карты:' in pg.evaluate("()=>__klappVS.text('k1|book')"))
  old93='{имя}, напоминаю о записи: {дата}, {время} — {визит}.\nАдрес: {адрес}.\nМаршрут в Яндекс Картах: {геометка}\nЕсли планы изменятся, напишите мне, пожалуйста. До встречи!\n{я}'
  pg.evaluate("t=>localStorage.setItem('klapp-vs-tpl',JSON.stringify(t))",old93)
  migrated=pg.evaluate("()=>__klappVS.text('k1|book')")
  chk('стандарт 4.93 заменяется нейтральной подписью без ложного обещания','Яндекс Карты:' in migrated and 'Маршрут в Яндекс Картах' not in migrated,migrated)
  pg.evaluate("()=>localStorage.setItem('klapp-vs-tpl',JSON.stringify('{имя}: {адрес}'))")
  own=pg.evaluate("()=>__klappVS.text('k1|book')")
  chk('собственный шаблон пользователя не перезаписывается',own=='Мария: Тюмень, ул. Мира, 5, при себе необходимо иметь паспорт, Студия Лето',own)
  pg.evaluate("()=>localStorage.removeItem('klapp-vs-tpl')")
  ics=pg.evaluate("r=>__klappVS.ics(r)",ref)
  chk('.ics клиенту: полное место с примечанием, без имени клиентки','LOCATION:Тюмень\\, ул. Мира\\, 5\\, при себе необходимо иметь паспорт\\, Студия Лето' in ics and 'Календарёва' not in ics and 'SUMMARY:' in ics,ics[:400])
  chk('.ics клиенту: маршрут в описании и URL, проверенные координаты в GEO','Маршрут в Яндекс Карты: https://clck.ru/Test123' in ics and 'URL;VALUE=URI:https://clck.ru/Test123' in ics and 'GEO:57.152200;65.527200' in ics,ics)
  # 4.95: чек-ап дистанционный — ни адреса и геометки, ни сетевых запросов для них.
  pg.evaluate("""()=>{const C=JSON.parse(localStorage.getItem('klapp-cab-v1'));C.clients.push({id:'k3',name:'Анна Дистанционная',phone:'+79003334455',plans:[],visits:[],book:{k:'check',dt:(()=>{const d=new Date();d.setDate(d.getDate()+3);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');})(),t:'12:00',note:''}});localStorage.setItem('klapp-cab-v1',JSON.stringify(C));}""");pg.reload();pg.wait_for_timeout(1200)
  remote=pg.evaluate("()=>__klappVS.text('k3|book')")
  chk('тип записи check доходит до сообщения',pg.evaluate("()=>__klappVS.remote('k3|book')") is True)
  chk('сообщение чек-апа явно дистанционное и без адреса или геометки','дистанционный чек-ап' in remote.lower() and 'Тюмень' not in remote and 'Яндекс' not in remote and 'clck.ru' not in remote and 'yandex.ru' not in remote,remote)
  remote_custom=pg.evaluate("()=>__klappVS.text('k3|book','{имя}\\nАдрес: {адрес}.\\nКарта: {геометка}\\nДо связи')")
  chk('пользовательский шаблон чек-апа очищается от адреса и геометки',remote_custom=='Анна\nДо связи',repr(remote_custom))
  remote_ics=pg.evaluate("()=>__klappVS.ics('k3|book')")
  chk('.ics чек-апа содержит дистанционный формат и не содержит LOCATION','Формат: дистанционно' in remote_ics and 'LOCATION:' not in remote_ics and 'SUMMARY:' in remote_ics,remote_ics[:500])
  chk('.ics чек-апа не содержит ссылку на карты, URL и GEO','URL;VALUE=URI:' not in remote_ics and 'GEO:' not in remote_ics and 'Яндекс' not in remote_ics and 'yandex.ru' not in remote_ics and 'clck.ru' not in remote_ics,remote_ics)
  geo_before=len(geo_calls);short_before=len(short_calls)
  pg.evaluate(NAV,{'tab':'cab','view':'cclient','id':'k3'});pg.wait_for_timeout(400);pg.locator('#main [data-vsopen]').first.click();pg.wait_for_timeout(700)
  chk('окно чек-апа не вызывает геокодер и сокращатель ссылок',len(geo_calls)==geo_before and len(short_calls)==short_before,(geo_calls[geo_before:],short_calls[short_before:]))
  chk('в окне чек-апа нет предупреждения об адресе','Дистанционный чек-ап: адрес и геометка не добавляются' in pg.inner_text('#fmtm') and 'Ваш адрес не указан' not in pg.inner_text('#fmtm'),pg.inner_text('#fmtm'))
  t2=pg.evaluate("()=>__klappVS.text('k2|book','{имя} {время} {адрес}')")
  chk('шаблон не исполняет код из записи','<img' not in pg.inner_html('#fmtm') and 'onerror' not in pg.evaluate("()=>document.getElementById('vstxt').outerHTML"),t2)
  pg.evaluate("()=>localStorage.removeItem('klapp-geo-short')")
  pg.unroute('https://clck.ru/--?url=*');pg.route('https://clck.ru/--?url=*',lambda r:r.abort())
  fallback=pg.evaluate("()=>__klappVS.short()")
  chk('сбой сокращения не мешает отправить координатный маршрут',fallback==pg.evaluate("()=>__klappVS.geoLong()") and 'rtext=~57.152200%2C65.527200' in fallback,fallback)
  pg.evaluate("()=>{const p=JSON.parse(localStorage.getItem('klapp-pro'));p.map='Тюмень, ул. Садовая, 7';localStorage.setItem('klapp-pro',JSON.stringify(p));}")
  pg.reload();pg.wait_for_timeout(1200)
  chk('отдельный адрес для карты имеет приоритет',pg.evaluate("()=>__klappVS.geoAddr()")=='Тюмень, ул. Садовая, 7')
  pg.evaluate("()=>{const p=JSON.parse(localStorage.getItem('klapp-pro'));p.map='57.153000, 65.528000';localStorage.setItem('klapp-pro',JSON.stringify(p));}")
  pg.reload();pg.wait_for_timeout(1200)
  manual=pg.evaluate("()=>__klappVS.geoLong()")
  chk('ручные координаты имеют приоритет и работают без геокодера','rtext=~57.153000%2C65.528000' in manual and pg.evaluate("()=>__klappVS.geoAddr()")=='Тюмень, ул. Мира, 5',manual)
  manual_ics=pg.evaluate("()=>__klappVS.ics('k1|book')")
  chk('.ics с ручными координатами содержит GEO и ссылку на тот же маршрут','GEO:57.153000;65.528000' in manual_ics and 'URL;VALUE=URI:'+manual in manual_ics and 'Маршрут в Яндекс Карты: '+manual in manual_ics,manual_ics)
  chk('координаты вне допустимого диапазона отклоняются',pg.evaluate("()=>__klappVS.point('157.1,65.2')") is None and pg.evaluate("()=>__klappVS.point('57.1,265.2')") is None)
  geo_mode['v']='wrong'
  pg.evaluate("()=>{const p=JSON.parse(localStorage.getItem('klapp-pro'));p.map='';localStorage.setItem('klapp-pro',JSON.stringify(p));localStorage.removeItem('klapp-geo-point');localStorage.removeItem('klapp-geo-short');}")
  pg.reload();pg.wait_for_timeout(1200)
  rejected=pg.evaluate("()=>__klappVS.resolve()")
  chk('если точный адрес не подтверждён, отправляется поиск, а не чужой маршрут','text=' in rejected and 'rtext=' not in rejected and '%D0%A2%D1%8E%D0%BC%D0%B5%D0%BD%D1%8C' in rejected and pg.evaluate("()=>localStorage.getItem('klapp-geo-point')") is None,rejected)
  safe_text=pg.evaluate("()=>__klappVS.text('k1|book')")
  chk('запасной вариант не обещает неподтверждённый маршрут','Яндекс Карты:' in safe_text and 'Маршрут в Яндекс Картах' not in safe_text,safe_text)
  rejected_ics=pg.evaluate("()=>__klappVS.ics('k1|book')")
  chk('.ics с неподтверждённым адресом содержит поиск, но не выдуманные координаты','URL;VALUE=URI:'+rejected in rejected_ics and 'Яндекс Карты: '+rejected in rejected_ics and 'Маршрут в Яндекс Карты:' not in rejected_ics and 'GEO:' not in rejected_ics,rejected_ics)
  geo_mode['v']='valid';pg.unroute('https://clck.ru/--?url=*');pg.route('https://clck.ru/--?url=*',shorten)
  pg.evaluate("u=>{localStorage.setItem('klapp-geo-short',JSON.stringify({src:u,url:'https://clck.ru/Old999'}));}",rejected)
  pg.reload();pg.wait_for_timeout(1200);pg.evaluate(NAV,{'tab':'cab','view':'cclient','id':'k1'});pg.wait_for_timeout(400)
  pg.locator('#main [data-vsopen]').first.click()
  pg.wait_for_function("()=>document.querySelector('#vstxt')&&document.querySelector('#vstxt').value.includes('https://clck.ru/Test123')")
  chk('сохранённый поиск автоматически заменяется точным маршрутом при восстановлении геокодера','rtext=~57.152200%2C65.527200' in pg.evaluate("()=>__klappVS.geoLong()") and 'Old999' not in pg.input_value('#vstxt'),pg.input_value('#vstxt'))
  pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
  # без адреса приглашение остаётся рабочим, а строки адреса и геометки не оставляют пустых ссылок
  pg.evaluate("()=>{localStorage.setItem('klapp-pro',JSON.stringify({salon:'',phone:'+7 900 555-00-11',link:'',addr:''}));localStorage.removeItem('klapp-vs-tpl');}")
  pg.reload();pg.wait_for_timeout(1200)
  empty=pg.evaluate("()=>__klappVS.text('k1|book')")
  chk('без адреса: приглашение сохраняется, геометки и пустых строк нет',empty.startswith('Мария') and 'Если планы изменятся' in empty and 'Адрес:' not in empty and 'Яндекс' not in empty and '{геометка}' not in empty,empty)
  custom=pg.evaluate("()=>__klappVS.text('k1|book','{имя}\\nАдрес: {адрес}.\\nМаршрут: {геометка}\\nКонец')")
  chk('без адреса: оба необязательных поля чисто удаляются из шаблона',custom=='Мария\nКонец',repr(custom))
  empty_ics=pg.evaluate("()=>__klappVS.ics('k1|book')")
  chk('без адреса: .ics по-прежнему создаётся','SUMMARY:' in empty_ics and 'LOCATION:' not in empty_ics and 'URL;VALUE=URI:' not in empty_ics and 'GEO:' not in empty_ics and 'Яндекс' not in empty_ics,empty_ics[:300])
  pg.evaluate(NAV,{'tab':'cab','view':'cclient','id':'k2'});pg.wait_for_timeout(400)
  chk('у второй клиентки блок «Запланировано» тоже есть',pg.evaluate("()=>document.getElementById('main').textContent.includes('Запланировано')"))
  chk('ошибок JS нет',not errs,errs)
  b.close()
print('ИТОГ: всё чисто' if not bad else 'ИТОГ: '+str(len(bad))+' ✗')
sys.exit(1 if bad else 0)
