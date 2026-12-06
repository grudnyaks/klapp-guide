"""4.72: «Бренд» → «Отправить PDF о бренде» — файл из docs/, без интернета для APK; 40+ препаратов.
Запуск: python3 tools/qa_brandpdf.py URL tools/qa_seed.js  (file:// не отдаёт docs/ — проверяется запасной путь с сайта)"""
import sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'qa_mgr.py')).read()
_a = sys.argv[:]; exec(_src[:_src.index('with sync_playwright() as p:')]); sys.argv = _a
from playwright.sync_api import sync_playwright
URL, SEED = sys.argv[1], open(sys.argv[2]).read()
NAV = "s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
fails = []
def ok(m, c, extra=''):
    print(('✓ ' if c else '✗ ') + m + ('' if c else '  ← ' + str(extra)[:200]))
    if not c: fails.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844})
    PDF = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'klapp-o-brende.pdf'), 'rb').read()
    pg.route('http*://**', lambda r: r.abort())   # внешняя статистика из теста не отправляется
    pg.route('**/docs/klapp-o-brende.pdf', lambda r: r.fulfill(status=200, body=PDF, content_type='application/pdf'))
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    login(pg, 'c', 'Анна Косметолог'); pg.evaluate(SEED)
    pg.evaluate("()=>localStorage.setItem('klapp-stat',JSON.stringify({ok:1}))"); pg.reload(); pg.wait_for_timeout(1400)
    pg.evaluate("()=>document.querySelectorAll('.fmtm,.celeb,#onb').forEach(e=>e.remove())")
    pg.evaluate(NAV, {'tab': 'academy', 'view': 'academy', 'am': 'brand'}); pg.wait_for_timeout(600)
    t = pg.inner_text('main')
    ok('кнопка «Отправить PDF о бренде» в разделе', pg.locator('[data-bpdf]').count() == 1, t[:200])
    ok('40+ препаратов, без 80+', '40+' in t and '80+' not in t)
    pg.evaluate("()=>{window.__SH=null;window.__cap=Promise.resolve({FS:{writeFile:async o=>{__SH={n:o.path,len:o.data.length};return {uri:'file://x'}}},SH:{share:async o=>{__SH.t=o.text}}})}")
    pg.click('[data-bpdf]'); pg.wait_for_timeout(1500)
    sh = pg.evaluate("()=>window.__SH")
    ok('PDF ушёл в «Поделиться»', bool(sh) and sh['n'].endswith('.pdf') and sh['len'] > 100000, sh)
    ev = pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-statq')||'[]').filter(e=>e[1]==='pdf бренда').map(e=>e[2])")
    ok('отправка PDF не входит в техническую статистику', not ev, ev)
    ok('без ошибок JS', not errs, errs)
    b.close()
print('ИТОГ:', 'всё хорошо' if not fails else 'ошибок: %d' % len(fails)); sys.exit(1 if fails else 0)
