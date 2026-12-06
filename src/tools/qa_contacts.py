"""4.70: «Из контактов» — системное окно выбора не открылось → свой список с поиском; отмена; ошибка списка → понятный текст.
Запуск: python3 tools/qa_contacts.py URL tools/qa_seed.js"""
import sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'qa_mgr.py')).read()
_a = sys.argv[:]; exec(_src[:_src.index('with sync_playwright() as p:')]); sys.argv = _a
from playwright.sync_api import sync_playwright
URL, SEED = sys.argv[1], open(sys.argv[2]).read()
ACC = json.dumps({'k': 's1', 'i': 'QA0001', 'n': 'Мария Петрова', 's': 'Клиника', 'd': '2026-11-01', 'e': '9999-12-31', 'st': 2, 'r': 'c', 'c': 'KP1.x.y', 't': '2026-11-01'})
NAV = "s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
MOCK = """(mode)=>{window.androidBridge=window.androidBridge||{};window.Capacitor=window.Capacitor||{};window.Capacitor.isPluginAvailable=n=>n==='Contacts';
 const CT={checkPermissions:async()=>({contacts:'granted'}),requestPermissions:async()=>({contacts:'granted'}),
  pickContact:async()=>{throw new Error('No Activity found to handle Intent')},
  getContacts:async()=>{if(mode==='fail')throw new Error('Permission denied');return {contacts:[{name:{display:'Ольга Смирнова'},phones:[{number:'+7 900 111-22-33'}]},{name:{display:'Анна Иванова'},phones:[{number:'+7 911 222-33-44'}]},{name:{given:'Пётр'},phones:[]}]}}};
 window.__cap=Promise.resolve({CT});}"""
fails = []
def ok(m, c, extra=''):
    print(('✓ ' if c else '✗ ') + m + ('' if c else '  ← ' + str(extra)[:200]))
    if not c: fails.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844})
    pg.route('http*://**', lambda r: r.abort())
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    login(pg, 'c', 'Анна Косметолог'); pg.evaluate(SEED)
    pg.evaluate("()=>localStorage.setItem('klapp-stat',JSON.stringify({ok:1}))"); pg.reload(); pg.wait_for_timeout(1400)
    pg.evaluate("()=>document.querySelectorAll('.fmtm,.celeb,#onb').forEach(e=>e.remove())")
    pg.evaluate(MOCK, 'ok'); pg.evaluate(NAV, {'tab': 'cab', 'view': 'cab'}); pg.wait_for_timeout(500)
    n0 = pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-cab-v1')).clients.length")
    pg.evaluate(MOCK, 'ok'); pg.click('[data-cqcont]'); pg.wait_for_timeout(500)
    ok('окно выбора не открылось → свой список', pg.locator('#fmtm [data-tdyc]').count() == 3, pg.locator('#fmtm').count())
    ok('список по алфавиту', pg.locator('#fmtm [data-tdyc] .nm').first.inner_text() == 'Анна Иванова')
    pg.fill('#tdycq', '911'); pg.wait_for_timeout(200)
    ok('поиск по номеру', pg.locator('#fmtm [data-tdyc]').count() == 1)
    pg.evaluate("()=>{window.__H=[];const p=history.pushState.bind(history),r=history.replaceState.bind(history);history.pushState=(a,...b)=>{__H.push(['push',JSON.stringify(a)]);return p(a,...b)};history.replaceState=(a,...b)=>{__H.push(['rep',JSON.stringify(a)]);return r(a,...b)};addEventListener('popstate',e=>__H.push(['pop',JSON.stringify(e.state)]))}")
    pg.click('#fmtm [data-tdyc]'); pg.wait_for_timeout(600)
    c = pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-cab-v1')).clients.slice(-1)[0]")
    ok('клиент добавлен с именем и телефоном', c['name'] == 'Анна Иванова' and c['phone'] == '+7 911 222-33-44' and pg.evaluate("()=>history.state.view") == 'cclient', [c['name'], pg.evaluate("()=>history.state")])
    ok('окно закрылось', pg.locator('#fmtm').count() == 0)
    ev = pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-statq')||'[]').filter(e=>e[1]==='сбой').map(e=>e[2])")
    ok('отказ окна — только технический код', 'contacts.pick' in ev and not any('No Activity' in x for x in ev), ev)
    pg.evaluate(NAV, {'tab': 'cab', 'view': 'cab'}); pg.wait_for_timeout(400)
    pg.evaluate(MOCK, 'ok'); pg.click('[data-cqcont]'); pg.wait_for_timeout(400); pg.click('#fmtm [data-tdycx]'); pg.wait_for_timeout(400)
    ok('«Отмена» — никого не добавили', pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-cab-v1')).clients.length") == n0 + 1 and pg.locator('#fmtm').count() == 0)
    pg.evaluate(MOCK, 'fail'); pg.click('[data-cqcont]'); pg.wait_for_timeout(500)
    t = pg.evaluate("()=>{const t=document.querySelector('.toast,#toast');return t?t.textContent:''}")
    ok('список тоже не открылся → текст с причиной', 'Permission denied' in t, t)
    ok('без ошибок JS', not errs, errs[:2])
    b.close()
print('ИТОГ: ' + ('всё чисто' if not fails else 'ошибки: ' + '; '.join(fails)))
sys.exit(1 if fails else 0)
