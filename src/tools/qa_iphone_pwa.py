"""4.87: iPhone home-screen PWA — единая геометрия и safe-area во всех темах; .ics через Web Share или именованное скачивание; Android без регрессии.
python3 tools/qa_iphone_pwa.py file:///.../klapp-guide.html tools/qa_seed.js
Тест подменяет env(safe-area-inset-*) только во временной копии HTML: Linux-браузеры не выдают настоящие отступы iPhone.
Standalone-сценарий также моделирует холодный запуск iOS: процентный корень и 100dvh уменьшены на верхний inset. Для исправленной PWA должен работать явный 100vh в display-mode:standalone.
"""
import sys,os,json,tempfile
from pathlib import Path
from urllib.parse import urlparse,unquote
from playwright.sync_api import sync_playwright
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric.utils import decode_dss_signature
import datetime,base64

URL=sys.argv[1];SEED=Path(sys.argv[2]).read_text();bad=[]
# Необязательный третий аргумент позволяет Actions выполнять Chromium и WebKit параллельно.
# Без аргумента локальный запуск по-прежнему выполняет весь набор проверок.
ENGINE=sys.argv[3] if len(sys.argv)>3 else ''
assert ENGINE in ('','chromium','webkit'),ENGINE
IOS_UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
KEY=ec.generate_private_key(ec.SECP256R1());PN=KEY.public_key().public_numbers()
def b64(b): return base64.urlsafe_b64encode(b).rstrip(b'=').decode()
def access_code(role):
  pl={'v':1,'k':'s1','i':'IOSQA'+role.upper(),'n':'Тест iPhone','s':'QA','d':datetime.date.today().isoformat(),'e':(datetime.date.today()+datetime.timedelta(days=2)).isoformat(),'r':role}
  p=b64(json.dumps(pl,ensure_ascii=False,separators=(',',':')).encode());r,s=decode_dss_signature(KEY.sign(('KP1.'+p).encode(),ec.ECDSA(hashes.SHA256())))
  return 'KP1.'+p+'.'+b64(r.to_bytes(32,'big')+s.to_bytes(32,'big'))
def chk(n,c,e=''):
  print(('✓ ' if c else '✗ ')+n+('' if c else ' — '+str(e)[:400]))
  if not c: bad.append(n)

def safe_copy(top,bottom,standalone=False):
  if not URL.startswith('file:'): raise SystemExit('Для симуляции safe-area нужен file:// URL собранного HTML')
  src=Path(unquote(urlparse(URL).path));s=src.read_text()
  a="const ACC_KEYS={s1:{x:'";i0=s.index(a);i1=s.index('}}',i0)
  s=s[:i0]+"const ACC_KEYS={s1:{x:'%s',y:'%s'}}"%(b64(PN.x.to_bytes(32,'big')),b64(PN.y.to_bytes(32,'big')))+s[i1+2:]
  s=s.replace('env(safe-area-inset-top,0px)',f'{top}px').replace('env(safe-area-inset-bottom,0px)',f'{bottom}px')
  if standalone:
    # Воспроизводим два известных значения холодного iOS PWA. После исправления явный standalone 100vh должен перекрыть уменьшенный 100dvh.
    s=s.replace('html{height:100%;',f'html{{height:calc(100% - {top}px);',1)
    s=s.replace('height:100vh;height:100dvh;max-width:760px',f'height:100vh;height:calc(100dvh - {top}px);max-width:760px',1)
    s=s.replace('@media (display-mode:standalone)','@media all')
  f=tempfile.NamedTemporaryFile('w',suffix='.html',prefix='klapp-ios-',delete=False);f.write(s);f.close();return Path(f.name).as_uri()

def prepare(pg,with_event=False,role=''):
  pg.set_default_timeout(20000);pg.route('http*://**',lambda r:r.abort())
  pg.goto(URL,wait_until='domcontentloaded',timeout=60000);pg.evaluate(SEED)
  pg.evaluate("""role=>{localStorage.setItem('klapp-stat',JSON.stringify({ok:0}));localStorage.setItem('klapp-terms','1');if(role)localStorage.removeItem('klapp-grace');else localStorage.setItem('klapp-grace','2099-12-31');localStorage.setItem('klapp-onb','\"9.9\"');localStorage.setItem('klapp-seen-ver','\"9.9\"');localStorage.setItem('klapp-intro-day',new Date().toISOString().slice(0,10));}""",role)
  if with_event:
    pg.evaluate("""()=>{const d=new Date();d.setDate(d.getDate()+1);const dt=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');const C=JSON.parse(localStorage.getItem('klapp-cab-v1'));C.clients.push({id:'k1',name:'Мария Календарёва',phone:'+79001112233',plans:[],visits:[],book:{k:'proc',dt,t:'15:00',note:'пилинг'}});localStorage.setItem('klapp-cab-v1',JSON.stringify(C));localStorage.setItem('klapp-test-date',dt);}""")
  pg.reload(wait_until='domcontentloaded',timeout=60000);pg.wait_for_timeout(1400)
  if role:
    if pg.evaluate("()=>__klappAcc.role()")!=role:
      if not pg.locator('#acccode').count() and pg.locator('[data-accgo]').count(): pg.locator('[data-accgo]').first.click();pg.wait_for_timeout(400)
      if pg.locator('[data-accterms]').count(): pg.click('[data-accterms]');pg.wait_for_timeout(300)
      if pg.locator('#acccode').count(): pg.fill('#acccode',access_code(role));pg.wait_for_timeout(900)
      if pg.is_visible('[data-accok]'): pg.click('[data-accok]');pg.wait_for_timeout(700)
      if pg.locator('#accw').count():
        pg.evaluate("()=>{const b=document.querySelector('#accw [data-accw]');b.disabled=false;b.click();}");pg.wait_for_timeout(700)
    chk(f'доступ роли {role} для проверки кабинета',pg.evaluate("()=>__klappAcc.role()")==role,pg.inner_text('body')[:500])
  pg.evaluate("document.querySelectorAll('.fmtm,#onb,#acc,#accw,#intro').forEach(e=>e.remove())")

def layout(engine,label,w,h,top,bottom,full=False,standalone=False):
  global URL
  original=URL;URL=safe_copy(top,bottom,standalone)
  try:
    c=engine.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,user_agent=IOS_UA)
    pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));prepare(pg,role='m')
    themes=[(u,t) for u in ('classic','glass','aurora','cloud','frost','cherry') for t in (('light','dark') if full else ('light',))]
    if not full: themes=[('classic','light'),('classic','dark'),('cherry','light'),('cherry','dark')]
    views=('home','settings','cab') if full else ('home','settings')
    for ui,theme in themes:
      for view in views:
        pg.evaluate("""({ui,theme,view})=>{window.__klappApplyLook(theme,ui);const s=view==='home'?{tab:'home',view:'home'}:view==='settings'?{tab:'home',view:'settings'}:{tab:'cab',view:'cab'};history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));document.querySelectorAll('.fmtm,#onb,#acc,#accw,#intro,.toast').forEach(e=>e.remove());}""",{'ui':ui,'theme':theme,'view':view});pg.wait_for_timeout(400)
        d=pg.evaluate("""()=>{const r=e=>{const x=e.getBoundingClientRect(),c=getComputedStyle(e);return {top:x.top,bottom:x.bottom,height:x.height,padTop:parseFloat(c.paddingTop),padBottom:parseFloat(c.paddingBottom),marginBottom:parseFloat(c.marginBottom)}};return {iw:innerWidth,sw:document.documentElement.scrollWidth,ih:innerHeight,root:r(document.documentElement),body:r(document.body),app:r(document.querySelector('.app')),topbar:r(document.querySelector('.top')),main:r(document.querySelector('#main')),tabs:r(document.querySelector('.tabs'))}}""")
        floating=ui!='classic';gap=h-d['tabs']['bottom'];safe_ok=(not floating and d['tabs']['padBottom']==bottom and abs(gap)<=1) or (floating and d['tabs']['padBottom']==0 and abs(d['tabs']['marginBottom']-(bottom+8))<=1 and abs(gap-(bottom+8))<=1)
        geo_ok=abs(d['root']['top'])<=1 and abs(d['root']['bottom']-h)<=1 and abs(d['body']['top'])<=1 and abs(d['body']['bottom']-h)<=1 and abs(d['app']['top'])<=1 and abs(d['app']['bottom']-h)<=1 and abs(d['app']['padTop']-top)<=1 and abs(d['topbar']['top']-top)<=1 and abs(d['main']['bottom']-d['tabs']['top'])<=1 and d['main']['height']>100
        chk(f'{label} · {ui}/{theme} · {view}: экран, панель и единый safe-area',geo_ok and safe_ok and d['root']['padTop']==0 and d['root']['padBottom']==0,d)
        chk(f'{label} · {ui}/{theme} · {view}: нет переполнения',d['sw']<=d['iw'],(d['sw'],d['iw']))
        pg.screenshot(path=f'/tmp/klapp-{label}-{ui}-{theme}-{view}.png')
    chk(f'{label}: нет ошибок JS во всех темах и экранах',not errs,errs[:3]);c.close()
  finally: URL=original

def share_test(engine,label):
  c=engine.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,user_agent=IOS_UA)
  pg=c.new_page();pg.add_init_script("""Object.defineProperty(navigator,'canShare',{configurable:true,value:o=>!!(o&&o.files&&o.files.length)});Object.defineProperty(navigator,'share',{configurable:true,value:async o=>{const f=o.files[0];window.__iosShared={name:f.name,type:f.type,text:await f.text()};}});""")
  errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));prepare(pg,True)
  pg.evaluate("()=>__klappCal.phone('k1|book')")
  d=pg.evaluate("()=>({shared:window.__iosShared||null,date:localStorage.getItem('klapp-test-date'),url:location.href})")
  x=d['shared'] or {};txt=x.get('text','');start='DTSTART:'+d['date'].replace('-','')+'T150000'
  chk(f'{label}: iPhone передаёт именованный .ics в системное «Поделиться»',x.get('name')=='KLAPP-'+d['date']+'.ics' and x.get('type')=='text/calendar',x)
  chk(f'{label}: переданный файл содержит событие и два напоминания',txt.startswith('BEGIN:VCALENDAR') and start in txt and 'TRIGGER:-P1D' in txt and 'TRIGGER:-PT2H' in txt,txt[:500])
  chk(f'{label}: системный вызов не меняет страницу и не даёт ошибок JS',d['url']==URL and not errs,{'url':d['url'],'errors':errs})
  c.close()

def fallback_test(engine):
  c=engine.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,user_agent=IOS_UA,accept_downloads=True)
  pg=c.new_page();prepare(pg,True)
  with pg.expect_download() as wait: pg.evaluate("()=>__klappCal.phone('k1|book')")
  dl=wait.value;path='/tmp/klapp-iphone-fallback.ics';dl.save_as(path);txt=Path(path).read_text();date=pg.evaluate("()=>localStorage.getItem('klapp-test-date')")
  chk('WebKit без Web Share: скачивается файл с именем .ics',dl.suggested_filename=='KLAPP-'+date+'.ics',dl.suggested_filename)
  chk('WebKit без Web Share: скачан корректный календарь, страница не потеряна',txt.startswith('BEGIN:VCALENDAR') and 'SUMMARY:' in txt and pg.url==URL,{'url':pg.url,'head':txt[:100]})
  c.close()

def android_test(engine):
  c=engine.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
  pg=c.new_page();prepare(pg,True)
  pg.evaluate("""()=>{window.__androidEvent=null;window.__cap=Promise.resolve({SB:{addEvent:o=>{window.__androidEvent=o;return Promise.resolve();}}});}""")
  pg.evaluate("()=>__klappCal.phone('k1|book')")
  d=pg.evaluate("()=>window.__androidEvent")
  chk('Android: нативное прямое добавление события сохранено',d and d.get('title','').startswith('Процедура') and int(d['end'])-int(d['begin'])==3600000,d)
  c.close()

with sync_playwright() as p:
  models=[('iPhone-15',393,852,59,34),('iPhone-16',393,852,62,34),('iPhone-17',402,874,62,34),('iPhone-17-Pro-Max',440,956,62,34),('iPhone-18-Pro',402,874,62,34),('iPhone-18-Pro-Max',440,956,62,34)]
  if ENGINE in ('','chromium'):
    chromium=p.chromium.launch()
    layout(chromium,'iPhone-14-Pro',393,852,59,34,True,True)
    for label,w,h,top,bottom in models:layout(chromium,label,w,h,top,bottom,False,True)
    share_test(chromium,'Chromium');android_test(chromium);chromium.close()
  if ENGINE in ('','webkit'):
    webkit=p.webkit.launch()
    layout(webkit,'WebKit-iPhone-14-Pro',393,852,59,34,True,True)
    for label,w,h,top,bottom in models:layout(webkit,'WebKit-'+label,w,h,top,bottom,False,True)
    share_test(webkit,'WebKit');fallback_test(webkit);webkit.close()
print('ИТОГ: всё чисто' if not bad else 'ИТОГ: '+str(len(bad))+' ✗')
sys.exit(1 if bad else 0)
