"""4.11: «назад» и окна: препарат→препарат не копит шаги, вкладка с чистого листа, назад/крестик/свайп закрывают окно. python3 tools/qa_nav.py URL"""
import sys
import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import qa_nbsp  # noqa
from playwright.sync_api import sync_playwright
U=sys.argv[1];SEED=open('tools/qa_seed.js').read()
bad=[]
def chk(n,c,e=''):
  print(('✓ ' if c else '✗ ')+n+('' if c else '  '+str(e)));(None if c else bad.append(n))
with sync_playwright() as p:
  b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':800},has_touch=True,is_mobile=True);pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.goto(U);pg.evaluate(SEED);pg.evaluate("()=>{localStorage.setItem('klapp-terms','1');localStorage.setItem('klapp-grace','2099-12-31');localStorage.setItem('klapp-onb','\"9.9\"');localStorage.setItem('klapp-seen-ver','\"9.9\"');localStorage.setItem('klapp-intro-day',new Date().toISOString().slice(0,10))}");pg.reload();pg.wait_for_timeout(1000)
  pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}");pg.wait_for_timeout(300)
  V=lambda:pg.evaluate("()=>({v:history.state.view,id:history.state.id||'',d:history.state._d,len:history.length,ov:!!document.querySelector('.fmtm')})")
  back=lambda:(pg.go_back(),pg.wait_for_timeout(350))
  T=lambda t:(pg.locator(f'#tabs [data-tab="{t}"]').click(),pg.wait_for_timeout(350))
  T('catalog');pg.locator('[data-line="immun"]').first.click();pg.wait_for_timeout(300)
  pg.locator('#main [data-item]').first.click();pg.wait_for_timeout(300);s1=V()
  pg.evaluate("()=>{const b=[...document.querySelectorAll('#main [data-item]')].find(x=>x.dataset.item!==history.state.id);b.click()}");pg.wait_for_timeout(300);s2=V()
  chk('препарат→препарат не копит шаг',s2['v']=='item' and s2['id']!=s1['id'] and s2['d']==s1['d'],(s1,s2))
  back();chk('назад с препарата → линия',V()['v']=='line',V())
  back();chk('назад → корень каталога',V()['v'] in ('catalog','lines'),V())
  back();chk('назад → Главная',V()['v']=='home',V())
  # глубоко → другая вкладка → назад = Главная
  T('cab');pg.locator('[data-cl="c1"]').first.click();pg.wait_for_timeout(300)
  T('academy');chk('вкладка открылась с чистого листа (_d=1)',V()['v']=='academy' and V()['d']==1,V())
  back();chk('назад из корня вкладки → Главная',V()['v']=='home',V())
  # окно: назад закрывает только окно
  T('cab');pg.locator('[data-cl="c1"]').first.click();pg.wait_for_timeout(300)
  pg.locator('[data-cli2="c1"]').first.click();pg.wait_for_timeout(400)
  chk('окно открыто, у окна есть крестик',V()['ov'] and pg.locator('.fmtm .ovx').count()==1)
  pg.evaluate("()=>{document.querySelector('main').scrollTop=0}");
  back();s=V();chk('назад закрыл окно, страница та же',not s['ov'] and s['v']=='cclient',s)
  back();chk('следующее назад — к кабинету',V()['v']=='cab',V())
  pg.locator('[data-cl="c1"]').first.click();pg.wait_for_timeout(300)
  pg.locator('[data-cli2="c1"]').first.click();pg.wait_for_timeout(400);h0=pg.evaluate("history.length")
  pg.locator('.fmtm .ovx').click();pg.wait_for_timeout(400);s=V()
  chk('крестик закрыл окно, лишней записи нет',not s['ov'] and s['v']=='cclient',s)
  back();chk('после крестика назад — к кабинету',V()['v']=='cab',V())
  pg.locator('[data-cl="c1"]').first.click();pg.wait_for_timeout(300);pg.locator('[data-cli2="c1"]').first.click();pg.wait_for_timeout(400)
  pg.locator('.fmtm').dispatch_event('touchstart',{'touches':[{'identifier':1,'clientX':200,'clientY':500}],'changedTouches':[{'identifier':1,'clientX':200,'clientY':500}]}) if False else None
  pg.evaluate("""()=>{const m=document.querySelector('.fmtm');const T=(x,y)=>new Touch({identifier:1,target:m,clientX:x,clientY:y});
     m.dispatchEvent(new TouchEvent('touchstart',{touches:[T(200,500)],changedTouches:[T(200,500)],bubbles:true}));
     m.dispatchEvent(new TouchEvent('touchend',{touches:[],changedTouches:[T(205,640)],bubbles:true}));}""");pg.wait_for_timeout(400)
  chk('свайп вниз закрыл окно',not V()['ov'] and V()['v']=='cclient',V())
  chk('фон не листается под окном (класс ovl снят)',not pg.evaluate("document.body.classList.contains('ovl')"))
  chk('ошибок JS нет',not errs,errs[:2])
  b.close()
print('ИТОГ:', 'всё чисто' if not bad else 'СБОИ: '+str(len(bad)));sys.exit(1 if bad else 0)
