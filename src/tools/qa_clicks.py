"""Проверка нажатий: первая и последняя строка каждого подраздела всех линий.
Нажатие → адрес «карточка» → карточка реально отрисована (панель препарата либо hero аппарата), без ошибок JS.
python3 tools/qa_clicks.py URL   (код выхода 1 при сбоях)"""
import sys
import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import qa_nbsp  # noqa
from playwright.sync_api import sync_playwright
U=sys.argv[1];NAV="s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
with sync_playwright() as p:
  b=p.chromium.launch();bad=[];ok=0;errs=[]
  c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);pg=c.new_page()
  pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
  pg.goto(U);pg.evaluate("()=>{localStorage.setItem('klapp-terms','1');localStorage.setItem('klapp-grace','2099-12-31');localStorage.setItem('klapp-onb','\"9.9\"');localStorage.setItem('klapp-seen-ver','\"9.9\"');localStorage.setItem('klapp-intro-day',new Date().toISOString().slice(0,10))}");pg.reload();pg.wait_for_timeout(900)
  pg.evaluate(NAV,{'tab':'catalog','view':'catalog'});pg.wait_for_timeout(300)
  lines=pg.evaluate("()=>[...document.querySelectorAll('[data-line]')].map(e=>e.dataset.line)")
  if not lines: bad.append(('каталог пуст',))
  for lid in lines:
    for seg in ['pro','kit','home']:
      pg.evaluate(NAV,{'tab':'catalog','view':'line','id':lid,'seg':seg});pg.wait_for_timeout(100)
      if pg.evaluate("()=>document.querySelector('#main .seg.stk [aria-selected=\"true\"]')?.dataset.seg")!=seg: continue
      n=pg.locator('#main .prow').count()
      for k in (sorted({0,n-1}) if n else []):
        pg.evaluate(NAV,{'tab':'catalog','view':'line','id':lid,'seg':seg});pg.wait_for_timeout(80)
        r=pg.locator('#main .prow').nth(k);want=r.get_attribute('data-item');nm=r.locator('.nm').inner_text().strip()
        e0=len(errs);r.scroll_into_view_if_needed();r.tap();pg.wait_for_timeout(150)
        st=pg.evaluate("history.state")
        drawn=pg.evaluate("want=>!!document.querySelector(want.startsWith('device:')?'#main .dhero':'#main .pbar')",want)
        ttl=pg.evaluate("()=>(document.querySelector('#top .ttl')||{}).textContent||''")
        if st.get('view')=='item' and st.get('id')==want and want and drawn and len(errs)==e0: ok+=1
        else: bad.append((lid,seg,k,want,st.get('view'),'нарисована' if drawn else 'НЕ нарисована',ttl[:30],errs[e0:][:1]))
  print(f'нажатий: {ok} ок, сбоев: {len(bad)}; ошибок JS всего: {len(errs)}')
  for x in bad[:10]: print('  сбой',x)
  fail=bool(bad) or not ok
  print('ИТОГ:','ЕСТЬ СБОИ' if fail else 'всё чисто');b.close()
  sys.exit(1 if fail else 0)
