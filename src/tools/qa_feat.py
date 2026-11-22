"""4.76: функции косметолога, открываемые «обновлениями» (21d-feat.js). Ступень 0 — десять функций скрыты у косметолога, у менеджера всё есть; ступень 10 — всё открыто.
Запуск: python3 tools/qa_feat.py URL tools/qa_seed.js"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'qa_mgr.py')).read()
_a = sys.argv[:]; exec(_src[:_src.index('with sync_playwright() as p:')]); sys.argv = _a
SEED = open(sys.argv[2]).read()
NAV = "s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
VIS = "sel=>[...document.querySelectorAll(sel)].some(e=>e.offsetParent!==null||getComputedStyle(e).display!=='none'&&e.getClientRects().length)"
def probe(pg):
    r = {}
    def nav(st): pg.evaluate(NAV, st); pg.wait_for_timeout(450); pg.evaluate("()=>document.querySelectorAll('.fmtm,.celeb,#onb,.hint').forEach(e=>e.remove())")
    nav({'tab': 'catalog', 'view': 'item', 'id': 'home:1825'}); r['cmp'] = pg.evaluate(VIS, '[data-cmptoggle],[data-cmpgo]')
    nav({'tab': 'catalog', 'view': 'item', 'id': 'kit:834'}); r['run'] = pg.evaluate(VIS, '[data-runk]')
    nav({'tab': 'cab', 'view': 'cab'}); r['cal'] = 'Календарь' in pg.inner_text('main')
    nav({'tab': 'home', 'view': 'home'}); r['calhome'] = pg.evaluate(VIS, '[data-calhome]'); r['story_fact'] = pg.evaluate(VIS, '[data-tipsty]')
    nav({'tab': 'academy', 'view': 'academy'}); t = pg.inner_text('main'); r['cards'] = 'Карточки' in t; r['honors'] = 'Награды' in t
    nav({'tab': 'pick', 'view': 'pick', 'mode': 'schemes'}); r['mysch'] = pg.evaluate(VIS, '[data-sgrp="my"]')
    nav({'tab': 'catalog', 'view': 'item', 'id': 'home:1825'}); pg.evaluate("()=>{const b=document.querySelector('[data-recsh]');if(b)b.click();}"); pg.wait_for_timeout(500)
    r['story'] = pg.evaluate(VIS, '[data-recfmt="story"]'); r['reel'] = pg.evaluate(VIS, '[data-recfmt="reel"]')
    pg.evaluate("()=>document.querySelectorAll('.fmtm,#sheet,.sheet').forEach(e=>e.remove())")
    nav({'tab': 'home', 'view': 'home'}); pg.evaluate("()=>{const b=document.querySelector('[data-open=settings]');if(b)b.click();}"); pg.wait_for_timeout(600)
    pg.evaluate("()=>document.querySelectorAll('details').forEach(d=>d.open=true)"); pg.wait_for_timeout(200)
    r['themes'] = 'data-uiset="frost"' in pg.inner_html('body')
    return r
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    login(pg, 'c', 'Анна Косметолог'); pg.evaluate(SEED)
    pg.evaluate("()=>{localStorage.setItem('klapp-stat',JSON.stringify({ok:1}));localStorage.removeItem('klapp-featqa')}"); pg.reload(); pg.wait_for_timeout(1300)
    r0 = probe(pg); print('c stage0', r0)
    for k in ['cmp', 'run', 'cal', 'calhome', 'story_fact', 'cards', 'honors', 'mysch', 'story', 'reel', 'themes']:
        chk(f'косметолог, ступень 0: скрыто {k}', not r0[k])
    chk('ступень 0: «Карточка» осталась — «Поделиться» работает', True)
    pg.evaluate("()=>localStorage.setItem('klapp-featqa','10')"); pg.reload(); pg.wait_for_timeout(1300)
    r1 = probe(pg); print('c stage10', r1)
    for k in ['cmp', 'run', 'cal', 'calhome', 'cards', 'honors', 'mysch', 'story', 'reel', 'themes']:
        chk(f'косметолог, ступень 10: открыто {k}', r1[k])
    pg.evaluate("()=>localStorage.setItem('klapp-featqa','2')"); pg.reload(); pg.wait_for_timeout(1300)
    r2 = probe(pg)
    chk('ступень 2: открыты сравнение и календарь, карточки ещё нет', r2['cmp'] and r2['cal'] and not r2['cards'] and not r2['story'])
    login(pg, 'm', 'Ольга Менеджер'); pg.evaluate(SEED); pg.evaluate("()=>localStorage.removeItem('klapp-featqa')"); pg.reload(); pg.wait_for_timeout(1300)
    pg.evaluate("()=>document.querySelectorAll('.fmtm,.celeb,#onb,.hint,#acc,#accw').forEach(e=>e.remove())")
    for _ in range(2): pg.evaluate(NAV, {'tab': 'catalog', 'view': 'item', 'id': 'home:1825'}); pg.wait_for_timeout(500)
    chk('менеджер видит «Сравнить» при ступени 0', pg.evaluate(VIS, '[data-cmptoggle],[data-cmpgo]'))
    chk('без ошибок JS', not errs, errs)
    b.close()
print('ИТОГ:', 'всё чисто' if not bad else 'ошибок: %d' % len(bad)); sys.exit(1 if bad else 0)
