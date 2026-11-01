import sys
from playwright.sync_api import sync_playwright
NAV="s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
APP='file:///home/claude/repo/_out/klapp-guide.html'; SEED=open('/home/claude/repo/src/tools/qa_seed.js').read()
want=sys.argv[1:] 
with sync_playwright() as p:
  b=p.chromium.launch(args=['--lang=ru-RU']);c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=3,has_touch=True,is_mobile=True,locale='ru-RU',timezone_id='Europe/Moscow');pg=c.new_page()
  import datetime;pg.clock.install(time=datetime.datetime(2026,10,28,11,0,tzinfo=datetime.timezone(datetime.timedelta(hours=3))))
  errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.goto(APP);pg.evaluate(SEED)
  pg.evaluate("""()=>{localStorage.setItem('klapp-onb','"9.9"');localStorage.setItem('klapp-seen-ver','"9.9"');localStorage.setItem('klapp-ui','"classic"');localStorage.setItem('klapp-theme','"light"');localStorage.setItem('klapp-intro-day',new Date().toISOString().slice(0,10));
    localStorage.setItem('klapp-hints',JSON.stringify({catalog:1,pick:1,order:1,cclient:1,line:1,item:1,cab:1,visit:1}));
    localStorage.setItem('klapp-pro',JSON.stringify({salon:'',phone:'+7 916 884-46-35',link:'tg @gru_s'}));}""")
  pg.reload();pg.wait_for_timeout(1200);pg.add_style_tag(content='.toast,#toast,.hint{display:none!important}')
  def shot(name,state,scroll=0,js=None):
    pg.evaluate(NAV,state);pg.wait_for_timeout(500)
    if js: pg.evaluate(js);pg.wait_for_timeout(400)
    if scroll: pg.evaluate(f"document.querySelector('#main').scrollTop={scroll}");pg.wait_for_timeout(300)
    pg.screenshot(path=f'/tmp/deck/shots/{name}.png')
  for a in want:
    n,_,rest=a.partition('=')
  shot('cab44',{'tab':'cab','view':'cab'})
  shot('client44',{'tab':'cab','view':'cclient','id':'c1'})
  shot('quick44',{'tab':'cab','view':'cquick','cid':'c1'},js="()=>{document.querySelectorAll('#main input[type=date]').forEach(i=>{const v=i.value.split('-');i.type='text';i.value=v[2]+'.'+v[1]+'.'+v[0];})}")
  pg.evaluate("()=>{window.__sh=[];navigator.canShare=()=>true;navigator.share=async d=>{window.__sh.push(d.text||'')};}")
  pg.evaluate(NAV,{'tab':'cab','view':'cclient','id':'c1'});pg.wait_for_timeout(500)
  btn=pg.locator('#main button:has-text("Пригласить")').first
  if btn.count(): btn.click();pg.wait_for_timeout(800);print('INVITE:',pg.evaluate('window.__sh'))
  else: print('no invite button')
  print('errors',errs);b.close()
