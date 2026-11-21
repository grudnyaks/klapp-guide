"""4.63: «на сколько хватит» в карточке препарата — дом (дни) и кабинет (процедуры).
Запуск: python3 tools/qa_lasts.py URL tools/qa_seed.js"""
import sys, json
from playwright.sync_api import sync_playwright
URL, SEED = sys.argv[1], open(sys.argv[2]).read()
ACC = json.dumps({'k': 's1', 'i': 'QA0001', 'n': 'Мария Петрова', 's': 'Клиника', 'd': '2026-11-01', 'e': '9999-12-31', 'st': 2, 'r': 'c', 'c': 'KP1.x.y', 't': '2026-11-01'})
NAV = "s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
fails = []
def ok(c, m, extra=''):
    print(('✓ ' if c else '✗ ') + m + ('' if c else '  ← ' + str(extra)[:200]))
    if not c: fails.append(m)
CASES = [('home:1802', '≈ 3 месяца', '0,5 мл за раз, раз в день'),
         ('home:1514', '≈ 7 месяцев', '0,5 мл за раз, утром и вечером'),
         ('home:1214', '≈ 4 месяца', '1–2 раза в неделю'),
         ('home:A9104', '≈ 5 дней', 'амп.'),
         ('pro:830', '≈ 62 процедуры', '4 мл на процедуру'),
         ('pro:A9117P', '≈ 4 процедуры', '24 мл'),
         ('pro:C3105P', '≈ 10 процедур', 'шт.'),
         ('pro:110', '≈ 50 процедур', '2 мл на процедуру')]
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 360, 'height': 800})
    pg.route('http*://**', lambda r: r.abort())
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(800); pg.evaluate(SEED)
    pg.evaluate(f"localStorage.setItem('klapp-acc',{json.dumps(ACC)})"); pg.reload(); pg.wait_for_timeout(1400); pg.evaluate("()=>document.querySelectorAll('.fmtm,.celeb,#onb').forEach(e=>e.remove())")
    for id_, big, sub in CASES:
        pg.evaluate(NAV, {'tab': 'cat', 'view': 'item', 'id': id_}); pg.wait_for_selector('#a-lasts', timeout=3000) if True else None; pg.wait_for_timeout(200)
        t = pg.locator('#a-lasts').inner_text().replace('\xa0', ' ') if pg.locator('#a-lasts').count() else ''
        ok(big in t and sub in t, f'{id_}: {big} · {sub}', t)
    pg.evaluate(NAV, {'tab': 'cat', 'view': 'item', 'id': 'pro:830'}); pg.wait_for_timeout(350)
    ok(pg.evaluate("()=>{const a=document.querySelector('#a-lasts'),o=document.querySelector('#a-org');return !o||(o.compareDocumentPosition(a)&4)>0}"), 'плашка после органолептики')
    pg.screenshot(path='/tmp/lasts_pro.png', full_page=False)
    pg.evaluate("()=>document.querySelector('#a-lasts').scrollIntoView({block:'center'})"); pg.screenshot(path='/tmp/lasts_pro.png')
    pg.evaluate(NAV, {'tab': 'cat', 'view': 'item', 'id': 'home:1214'}); pg.wait_for_timeout(350)
    pg.evaluate("()=>document.querySelector('#a-lasts').scrollIntoView({block:'center'})"); pg.screenshot(path='/tmp/lasts_home.png')
    ok(not errs, 'без ошибок JS', errs)
    b.close()
print('ИТОГ: ' + ('всё чисто' if not fails else 'ошибки: ' + '; '.join(fails)))
sys.exit(1 if fails else 0)
