"""Экраны для презентации 4.8 (390×800 @3x, 03.11.2026, демо-данные qa_seed): Академия с плашкой статуса, дизайны 4.7.
Запуск из корня репозитория после сборки → /tmp/deck48/shots/; рамки — presentation/deck46/mock46.py."""
import datetime
from playwright.sync_api import sync_playwright
APP='file:///home/claude/klapp-guide/_out/klapp-guide.html'; OUT='/tmp/deck48/shots/'
SEED=open('/home/claude/klapp-guide/src/tools/qa_seed.js').read()
NAV="s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
def run(p,name,state,ui='classic',theme='light',hue=None,js=None,scroll=None):
  b=p.chromium.launch(args=['--lang=ru-RU'])
  c=b.new_context(viewport={'width':390,'height':800},device_scale_factor=3,has_touch=True,is_mobile=True,locale='ru-RU',timezone_id='Europe/Moscow');pg=c.new_page()
  pg.clock.install(time=datetime.datetime(2026,11,3,11,0,tzinfo=datetime.timezone(datetime.timedelta(hours=3))))
  pg.goto(APP);pg.evaluate(SEED)
  pg.evaluate(f"""()=>{{localStorage.setItem('klapp-onb','"9.9"');localStorage.setItem('klapp-seen-ver','"9.9"');localStorage.setItem('klapp-ui','"{ui}"');localStorage.setItem('klapp-theme','"{theme}"');
    localStorage.setItem('klapp-intro-day',new Date().toISOString().slice(0,10));{f"localStorage.setItem('klapp-ui-hue','{hue}');" if hue else ''}
    localStorage.setItem('klapp-hints',JSON.stringify({{catalog:1,pick:1,order:1,cclient:1,line:1,item:1,cab:1,visit:1,academy:1,tests:1}}));}}""")
  pg.reload();pg.wait_for_timeout(1300);pg.add_style_tag(content='.toast,#toast,.hint{display:none!important}')
  pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
  pg.evaluate(NAV,{'tab':'academy','view':'academy','am':'tests'});pg.wait_for_timeout(400)
  q=pg.locator('[data-qd]')
  if q.count(): q.first.click();pg.wait_for_timeout(300)   # вопрос дня отвечен — не заслоняет экран
  pg.evaluate(NAV,state);pg.wait_for_timeout(700)
  if js: pg.evaluate(js);pg.wait_for_timeout(500)
  if scroll: pg.evaluate(scroll);pg.wait_for_timeout(400)
  pg.screenshot(path=OUT+name+'.png')
  if name=='honors48':   # картинка «Доска почёта» — та же, что уходит менеджеру
    pg.evaluate("()=>{navigator.share=undefined;navigator.canShare=undefined;}")
    pg.click('[data-hsend]');pg.wait_for_timeout(300)
    with pg.expect_download() as d: pg.click('[data-fmt="png"]')
    d.value.save_as(OUT+'honors_card.png')
  b.close()
with sync_playwright() as p:
  run(p,'honors48',{'tab':'academy','view':'academy','am':'honors'})
  run(p,'coll48',{'tab':'academy','view':'academy','am':'coll'})
  run(p,'home_cloud',{'tab':'home','view':'home'},ui='cloud')
  run(p,'home_teal_dark',{'tab':'home','view':'home'},ui='teal',theme='dark')
  run(p,'look48',{'tab':'home','view':'settings'},ui='glass',scroll="()=>{const e=document.querySelector('.lkh');const m=document.querySelector('#main');m.scrollTop=e.getBoundingClientRect().top+m.scrollTop-110}")
