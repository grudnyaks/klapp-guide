"""Снимки экранов игры «Путь к Exo|Gen» для презентации 4.6: 390×800 @3x (экран под строкой состояния).
Запуск из корня репозитория после сборки: python3 presentation/deck46/shots46.py → /tmp/deck46/shots/"""
import datetime
from playwright.sync_api import sync_playwright
APP='file:///home/claude/klapp-guide/_out/klapp-guide.html'; OUT='/tmp/deck46/shots/'
with sync_playwright() as p:
  b=p.chromium.launch(args=['--lang=ru-RU'])
  c=b.new_context(viewport={'width':390,'height':800},device_scale_factor=3,has_touch=True,is_mobile=True,locale='ru-RU',timezone_id='Europe/Moscow');pg=c.new_page()
  pg.clock.install(time=datetime.datetime(2026,11,3,11,0,tzinfo=datetime.timezone(datetime.timedelta(hours=3))))
  errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.goto(APP)
  pg.evaluate("""()=>{localStorage.setItem('klapp-onb','"9.9"');localStorage.setItem('klapp-seen-ver','"9.9"');localStorage.setItem('klapp-ui','"classic"');localStorage.setItem('klapp-theme','"light"');
    localStorage.setItem('klapp-intro-day',new Date().toISOString().slice(0,10));
    localStorage.setItem('klapp-quiz-v1',JSON.stringify({name:'Мария',att:[],gm:{best:2140,seen:14,plays:12,mute:true}}));}""")
  pg.reload();pg.wait_for_timeout(1200)
  pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
  pg.evaluate("()=>__klappGame.open()");pg.wait_for_timeout(2300)
  pg.screenshot(path=OUT+'gm_menu.png')
  pg.click('[data-gmplay]');pg.wait_for_timeout(400)
  W=pg.evaluate("document.getElementById('gm-c').clientWidth")
  # красивая партия: крупные внизу, мелкие сверху
  lay=[(10,.24),(8,.72),(9,.5),(7,.12),(6,.88),(5,.36),(6,.62),(4,.1),(3,.48),(4,.8),(2,.3),(1,.66),(3,.92),(2,.05),(0,.55),(1,.2)]
  for i,(lv,fx) in enumerate(lay):
    pg.evaluate("a=>__klappGame.put(a[0],a[1],300)",[lv,fx*W]);pg.wait_for_timeout(300)
  pg.wait_for_timeout(2500)
  pg.evaluate("()=>{const m=document.getElementById('gm-m');m.innerHTML='Открыто: <b>Caviar Power</b> · Сыворотка «Империал»';m.classList.add('in');}")
  pg.evaluate("()=>{document.getElementById('gm-s').textContent='1 386'}");pg.wait_for_timeout(500)
  pg.screenshot(path=OUT+'gm_play.png')
  pg.evaluate("()=>document.getElementById('gm-m').classList.remove('in')")
  pg.click('.gm-strip');pg.wait_for_timeout(600)
  pg.screenshot(path=OUT+'gm_chain.png')
  pg.click('[data-gmshx]');pg.wait_for_timeout(300)
  # «Золотой Герхард»: два Skin Boost → первый Exo|Gen → праздник
  pg.evaluate("()=>__klappGame.put(13,120,300)");pg.evaluate("()=>__klappGame.put(13,130,120)");pg.wait_for_timeout(7200)
  pg.screenshot(path=OUT+'gm_gold.png')
  print('errors',errs);b.close()
