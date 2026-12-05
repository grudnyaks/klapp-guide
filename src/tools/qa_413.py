"""4.13: «Своя схема» — создать, добавить средства, сохранить, отправить, в заказ, «Сделать своей», переименовать, удалить, резервная копия.
Запуск: python3 tools/qa_413.py file:///…/klapp-guide.html tools/qa_seed.js"""
import sys, json
import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import qa_nbsp  # noqa
from playwright.sync_api import sync_playwright, TimeoutError as PlaywrightTimeoutError
U, SEED = sys.argv[1], sys.argv[2]
bad = []
def chk(n, ok, x=''):
    print(('✓ ' if ok else '✗ ') + n + (f' — {x}' if x and not ok else ''))
    if not ok: bad.append(n)
NAV = "s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
READY = "()=>window.__klappMySch&&window.__klappAcc&&window.__klappCabHome&&document.querySelector('#tabs [data-tab]')"
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script(path=SEED)
    pg.add_init_script("""(()=>{localStorage.setItem('klapp-stat',JSON.stringify({ok:0}));localStorage.setItem('klapp-onb','\"9.9\"');localStorage.setItem('klapp-seen-ver','\"9.9\"');})()""")
    pg.goto(U); pg.wait_for_function(READY, timeout=15000)
    pg.evaluate("()=>document.querySelectorAll('.fmtm,#onb,#acc,#intro').forEach(e=>e.remove())")
    pg.evaluate(NAV, {'tab': 'pick', 'view': 'pick', 'mode': 'schemes', 'sg': 'my'}); pg.wait_for_timeout(400)
    chk('вкладка «Мои» в схемах', pg.locator('[data-sgrp="my"][aria-pressed="true"]').count() == 1)
    pg.click('[data-mysnew]'); pg.wait_for_selector('#mysT')
    chk('редактор открылся', pg.is_visible('#mysT'))
    pg.click('[data-myssave]'); pg.wait_for_timeout(300)
    chk('без названия не сохраняет', len(pg.evaluate("()=>__klappMySch.list()")) == 0)
    pg.fill('#mysT', 'Анна — жирная кожа'); pg.fill('#mysN', 'По одному средству в неделю')
    pg.click('[data-mysadd="r"]'); pg.wait_for_selector('#mysq'); pg.fill('#mysq', 'гель'); pg.wait_for_timeout(300)
    n = pg.locator('#mysres [data-mysp]:not([disabled])').count(); chk('поиск средств в окне', n > 0, n)
    pg.locator('#mysres [data-mysp]:not([disabled])').first.click(); pg.wait_for_timeout(500)
    pg.click('[data-mysadd="r"]'); pg.wait_for_selector('#mysq'); pg.fill('#mysq', 'крем'); pg.wait_for_selector('#mysres [data-mysp]:not([disabled])')
    pg.locator('#mysres [data-mysp]:not([disabled])').first.click(); pg.wait_for_timeout(500)
    pg.click('[data-mysadd="x"]'); pg.wait_for_selector('#mysq'); pg.fill('#mysq', 'маска'); pg.wait_for_selector('#mysres [data-mysp]:not([disabled])')
    pg.locator('#mysres [data-mysp]:not([disabled])').first.click(); pg.wait_for_timeout(500)
    d = pg.evaluate("()=>__klappMySch.draft()")
    chk('в черновике 2 + 1 средства, название не потерялось', d and len(d['r']) == 2 and len(d['x']) == 1 and d['title'] == 'Анна — жирная кожа', d)
    a0 = d['r'][0]['a']; pg.click('[data-mysup="r|1"]'); pg.wait_for_timeout(200)
    chk('«выше» меняет порядок', pg.evaluate("()=>__klappMySch.draft().r[1].a") == a0)
    pg.click('[data-myssave]'); pg.wait_for_timeout(500)
    L = pg.evaluate("()=>__klappMySch.list()")
    chk('схема сохранена', len(L) == 1 and L[0]['title'] == 'Анна — жирная кожа')
    chk('после сохранения — список «Мои», схема раскрыта', pg.locator('details.scheme[open] [data-schsh="Анна — жирная кожа"]').count() == 1)
    pg.click('[data-schsh="Анна — жирная кожа"]'); pg.wait_for_timeout(400)
    chk('«Клиенту» открывает выбор формата', pg.locator('#fmtm').count() == 1)
    pg.evaluate("()=>document.querySelectorAll('.fmtm').forEach(e=>e.remove())")
    o0 = pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-order-v1')||'{\"items\":[]}').items.length")
    pg.click('[data-schoa="Анна — жирная кожа"]'); pg.wait_for_timeout(400)
    o1 = pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-order-v1')||'{\"items\":[]}').items.length")
    import json as _j, os as _os, re as _re
    _st = _j.load(open(_os.path.join(_os.path.dirname(__file__), '..', 'data3.json')))['stock']['s']
    _arts = [str(x['a']).split(':')[-1] for x in d['r'] + d['x']]
    _exp = sum(1 for a_ in _arts if not all(_st.get(z) for z in _re.split(r'\s*/\s*', a_)))
    chk('«Всё в заказ» добавляет всё, что есть на складе', o1 - o0 == _exp, (o0, o1, _arts, _exp))
    pg.evaluate("()=>document.querySelectorAll('.fmtm,#gm,.sheet,.scrim').forEach(e=>e.remove())")
    pg.click('[data-sgrp="task"]'); pg.wait_for_timeout(300)
    t0 = pg.evaluate("()=>document.querySelector('details.scheme').dataset.scht")
    pg.locator('details.scheme').first.locator('summary').click(); pg.wait_for_timeout(200)
    pg.locator('details.scheme[open] [data-myscopy]').first.click(); pg.wait_for_timeout(400)
    chk('«Сделать своей» заполняет редактор', pg.input_value('#mysT') == t0 + ' — моя' and len(pg.evaluate("()=>__klappMySch.draft().r")) > 0)
    pg.click('[data-myssave]'); pg.wait_for_timeout(400)
    chk('копия сохранена', len(pg.evaluate("()=>__klappMySch.list()")) == 2)
    pg.click(f'[data-mysedit="{L[0]["id"]}"]'); pg.wait_for_timeout(400)
    pg.fill('#mysT', t0); pg.click('[data-myssave]'); pg.wait_for_timeout(300)
    chk('нельзя назвать как схему из базы', pg.is_visible('#mysT'))
    pg.fill('#mysT', 'Анна — зима'); pg.click('[data-myssave]'); pg.wait_for_timeout(400)
    chk('переименование', any(x['title'] == 'Анна — зима' for x in pg.evaluate("()=>__klappMySch.list()")))
    pg.click(f'[data-mysedit="{L[0]["id"]}"]'); pg.wait_for_timeout(400)
    pg.click('[data-mysdel]'); pg.wait_for_timeout(200)
    chk('удаление — не с первого нажатия', len(pg.evaluate("()=>__klappMySch.list()")) == 2)
    pg.click('[data-mysdel]'); pg.wait_for_timeout(400)
    chk('удаление со второго нажатия', len(pg.evaluate("()=>__klappMySch.list()")) == 1)
    # чужие данные в памяти — не ломают и не внедряют код
    # Подкладываем повреждённую запись до старта приложения: у file:// запись из старого
    # документа может не успеть зафиксироваться перед reload под параллельной нагрузкой.
    pg.add_init_script("""(()=>localStorage.setItem('klapp-mysch',JSON.stringify([{id:'x\"><img src=x onerror=alert(1)>',title:'<img src=x onerror=window.__pwn=1>',r:[{a:'1715',t:'<b>x</b>'}],x:'bad'},{bad:1}])))()""")
    for _ in range(4):   # перезагрузка с чужими данными; ждём готовности приложения, а не фиксированную паузу
        pg.reload(); pg.wait_for_function(READY, timeout=15000)
        pg.evaluate("()=>document.querySelectorAll('.fmtm,#onb,#intro').forEach(e=>e.remove())")
        pg.evaluate(NAV, {'tab': 'pick', 'view': 'pick', 'mode': 'schemes', 'sg': 'my'})
        try:
            pg.wait_for_selector('details.scheme summary', timeout=10000)
            break
        except PlaywrightTimeoutError:
            pass
    pg.wait_for_selector('details.scheme summary', timeout=15000)
    pg.locator('details.scheme summary').first.click(); pg.wait_for_timeout(300)
    chk('чужая запись: без внедрения кода', not pg.evaluate("()=>window.__pwn") and pg.locator('details.scheme').count() == 1)
    chk('ошибок JS нет', not errs, errs[:3])
    b.close()
print('ИТОГ: всё чисто' if not bad else f'ИТОГ: ошибок {len(bad)}')
sys.exit(1 if bad else 0)
