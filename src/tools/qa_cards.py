import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import qa_nbsp  # noqa
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':375,'height':812},is_mobile=True,has_touch=True,device_scale_factor=2)
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/klapp-guide-source/out/klapp-guide.html'); pg.evaluate("localStorage.setItem('klapp-ui','\"glass\"')"); pg.reload(); pg.wait_for_timeout(4500)
    pg.evaluate("""()=>{const b=[...document.querySelectorAll('button,[data-am2]')].find(x=>x.dataset.am2==='tests');if(b)b.click();}"""); pg.wait_for_timeout(600)
    pg.evaluate("""()=>{const b=[...document.querySelectorAll('[data-am]')].find(x=>x.dataset.am==='cards');b.click();}"""); pg.wait_for_timeout(600)
    if not pg.query_selector('.fc'):
        print([ (e.get_attribute('data-am2')) for e in pg.query_selector_all('[data-am2]')][:20])
    for i in range(4):
        box=pg.query_selector('.fc').bounding_box()
        pg.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']/2); pg.wait_for_timeout(700)
        flipped=pg.evaluate("document.querySelector('.fc').classList.contains('flip')")
        pg.wait_for_timeout(500); bt=pg.query_selector(f'[data-fcans="{1 if i<3 else 0}"]').bounding_box(); print('  btn y',round(bt['y']),'tabs',round(pg.query_selector('#tabs').bounding_box()['y']))
        pg.touchscreen.tap(bt['x']+bt['width']/2,bt['y']+bt['height']/2); pg.wait_for_timeout(300)
        print(i,'flipped',flipped,'toast:',pg.evaluate("document.getElementById('toast')?.innerText"))
    print(pg.evaluate("document.querySelector('.fcst').innerText.replace(/\\n/g,' ')"))
    pg.evaluate("document.querySelector('.fchelp').open=true"); pg.wait_for_timeout(200)
    pg.screenshot(path='cards.png')
    print('errors',errs)
    b.close()
