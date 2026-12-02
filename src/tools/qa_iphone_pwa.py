"""4.80: iPhone home-screen PWA — safe-area без двойной полосы; .ics через Web Share или именованное скачивание; Android без регрессии.
python3 tools/qa_iphone_pwa.py file:///.../klapp-guide.html tools/qa_seed.js
Тест подменяет значения env(safe-area-inset-*) только во временной копии HTML: Linux-браузеры не выдают настоящие отступы iPhone.
"""
import sys,os,json,tempfile
from pathlib import Path
from urllib.parse import urlparse,unquote
from playwright.sync_api import sync_playwright

URL=sys.argv[1];SEED=Path(sys.argv[2]).read_text();bad=[]
IOS_UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
def chk(n,c,e=''):
  print(('✓ ' if c else '✗ ')+n+('' if c else ' — '+str(e)[:400]))
  if not c: bad.append(n)

def safe_copy(top,bottom):
  if not URL.startswith('file:'): raise SystemExit('Для симуляции safe-area нужен file:// URL собранного HTML')
  src=Path(unquote(urlparse(URL).path));s=src.read_text()
  s=s.replace('env(safe-area-inset-top,0px)',f'{top}px').replace('env(safe-area-inset-bottom,0px)',f'{bottom}px')
  f=tempfile.NamedTemporaryFile('w',suffix='.html',prefix='klapp-ios-',delete=False);f.write(s);f.close();return Path(f.name).as_uri()

def prepare(pg,with_event=False):
  pg.set_default_timeout(20000);pg.route('http*://**',lambda r:r.abort())
  pg.goto(URL,wait_until='domcontentloaded',timeout=60000);pg.evaluate(SEED)
  pg.evaluate("""()=>{localStorage.setItem('klapp-terms','1');localStorage.setItem('klapp-grace','2099-12-31');localStorage.setItem('klapp-onb','\"9.9\"');localStorage.setItem('klapp-seen-ver','\"9.9\"');localStorage.setItem('klapp-intro-day',new Date().toISOString().slice(0,10));}""")
  if with_event:
    pg.evaluate("""()=>{const d=new Date();d.setDate(d.getDate()+1);const dt=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');const C=JSON.parse(localStorage.getItem('klapp-cab-v1'));C.clients.push({id:'k1',name:'Мария Календарёва',phone:'+79001112233',plans:[],visits:[],book:{k:'proc',dt,t:'15:00',note:'пилинг'}});localStorage.setItem('klapp-cab-v1',JSON.stringify(C));localStorage.setItem('klapp-test-date',dt);}""")
  pg.reload(wait_until='domcontentloaded',timeout=60000);pg.wait_for_timeout(1400)
  pg.evaluate("document.querySelectorAll('.fmtm,#onb,#acc,#intro').forEach(e=>e.remove())")

def layout(engine,label,w,h,top,bottom):
  global URL
  original=URL;URL=safe_copy(top,bottom)
  try:
    c=engine.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,user_agent=IOS_UA)
    pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));prepare(pg)
    d=pg.evaluate("""()=>{const r=e=>{const x=e.getBoundingClientRect(),c=getComputedStyle(e);return {top:x.top,bottom:x.bottom,height:x.height,padTop:parseFloat(c.paddingTop),padBottom:parseFloat(c.paddingBottom)}};return {iw:innerWidth,sw:document.documentElement.scrollWidth,ih:innerHeight,root:r(document.documentElement),body:r(document.body),app:r(document.querySelector('.app')),main:r(document.querySelector('#main')),tabs:r(document.querySelector('.tabs'))}}""")
    ok=abs(d['body']['bottom']-h)<=1 and abs(d['app']['bottom']-h)<=1 and abs(d['tabs']['bottom']-h)<=1
    chk(f'{label}: панель доходит до низа экрана без лишней полосы',ok,d)
    chk(f'{label}: safe-area остаётся внутри панели, а не повторяется у страницы',d['root']['padBottom']==0 and d['tabs']['padBottom']==bottom,d)
    chk(f'{label}: верхний safe-area и внутренняя прокрутка сохранены',abs(d['body']['top']-top)<=1 and abs(d['main']['bottom']-d['tabs']['top'])<=1 and d['main']['height']>100,d)
    chk(f'{label}: нет горизонтального переполнения и ошибок JS',d['sw']<=d['iw'] and not errs,{'size':(d['sw'],d['iw']),'errors':errs})
    pg.screenshot(path=f'/tmp/klapp-{label.replace(" ","-")}.png');c.close()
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
  chromium=p.chromium.launch();webkit=p.webkit.launch()
  for label,w,h,top,bottom in [('iPhone-14',390,844,47,34),('iPhone-16',393,852,62,34),('iPhone-17-Pro-Max',440,956,62,34)]: layout(chromium,label,w,h,top,bottom)
  layout(webkit,'WebKit-iPhone-14',390,844,47,34)
  share_test(chromium,'Chromium');share_test(webkit,'WebKit')
  fallback_test(webkit);android_test(chromium)
  chromium.close();webkit.close()
print('ИТОГ: всё чисто' if not bad else 'ИТОГ: '+str(len(bad))+' ✗')
sys.exit(1 if bad else 0)
