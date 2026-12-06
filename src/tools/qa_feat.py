"""4.90: девять ступеней открытия функций косметолога. Stage 3 — единый пакет cards + honors; этапы 4–9 остаются закрыты.
Запуск: python3 tools/qa_feat.py URL tools/qa_seed.js"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'qa_mgr.py')).read()
_a = sys.argv[:]; exec(_src[:_src.index('with sync_playwright() as p:')]); sys.argv = _a
SEED = open(sys.argv[2]).read()
NAV = "s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
VIS = "sel=>[...document.querySelectorAll(sel)].some(e=>e.offsetParent!==null||getComputedStyle(e).display!=='none'&&e.getClientRects().length)"
READY = "()=>window.__klappFeat&&document.querySelector('#tabs [data-tab]')"
ALL = ['cmp','cal','calhome','cards','honors','mysch','story_fact','story','reel','run','game','themes','share']
BASE = ['cmp','cal','calhome']
FUTURE = ['themes','game','story_fact','story','reel','run','mysch']

def clean(pg):
    pg.evaluate("()=>document.querySelectorAll('.fmtm,.celeb,#onb,.hint,#acc,#accw').forEach(e=>e.remove())")

def nav(pg, st):
    pg.evaluate(NAV, st); pg.wait_for_timeout(450); clean(pg)

def stage(pg, n):
    pg.evaluate("n=>{localStorage.setItem('klapp-featqa',n);localStorage.setItem('klapp-stat',JSON.stringify({ok:0}));localStorage.setItem('klapp-onb','\"9.9\"');localStorage.setItem('klapp-seen-ver','\"9.9\"')}", str(n))
    pg.reload(); pg.wait_for_function(READY, timeout=15000); pg.wait_for_timeout(700); clean(pg)

def probe(pg):
    r = {}
    nav(pg, {'tab': 'catalog', 'view': 'item', 'id': 'home:1825'}); r['cmp'] = pg.evaluate(VIS, '[data-cmptoggle],[data-cmpgo]'); r['share'] = pg.evaluate(VIS, '[data-recsh]')
    nav(pg, {'tab': 'catalog', 'view': 'item', 'id': 'kit:834'}); r['run'] = pg.evaluate(VIS, '[data-runk]')
    nav(pg, {'tab': 'cab', 'view': 'cab'}); r['cal'] = pg.evaluate(VIS, '[data-calv="cal"]')
    nav(pg, {'tab': 'home', 'view': 'home'}); r['calhome'] = pg.evaluate(VIS, '[data-calhome]'); r['story_fact'] = pg.evaluate(VIS, '[data-tipsty]')
    nav(pg, {'tab': 'academy', 'view': 'academy'}); r['cards'] = pg.evaluate(VIS, '.learnsw [data-am="cards"]')
    nav(pg, {'tab': 'academy', 'view': 'academy', 'am': 'honors'}); r['honors'] = pg.locator('.ahons .awboard').count() == 1
    r['game'] = pg.evaluate("()=>__klappFeat.on('game')")
    nav(pg, {'tab': 'pick', 'view': 'pick', 'mode': 'schemes'}); r['mysch'] = pg.evaluate(VIS, '[data-sgrp="my"]')
    nav(pg, {'tab': 'catalog', 'view': 'item', 'id': 'home:1825'}); pg.evaluate("()=>{const b=document.querySelector('[data-recsh]');if(b)b.click();}"); pg.wait_for_timeout(500)
    r['story'] = pg.evaluate(VIS, '[data-recfmt="story"]'); r['reel'] = pg.evaluate(VIS, '[data-recfmt="reel"]')
    clean(pg)
    nav(pg, {'tab': 'home', 'view': 'home'}); pg.evaluate("()=>{const b=document.querySelector('[data-open=settings]');if(b)b.click();}"); pg.wait_for_timeout(600)
    pg.evaluate("()=>document.querySelectorAll('details').forEach(d=>d.open=true)"); pg.wait_for_timeout(200)
    r['themes'] = 'data-uiset="frost"' in pg.inner_html('body')
    return r

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    login(pg, 'c', 'Анна Косметолог'); pg.evaluate(SEED)
    chk('в данных выпуска установлена ступень 3', json.load(open(os.path.join(os.path.dirname(__file__),'..','data3.json')))['feat']['stage'] == 3)
    chk('очередь содержит девять ступеней без отдельной honors', pg.evaluate("()=>__klappFeat.order") == ['cmp','cal','cards','themes','game','story','reel','run','mysch'])
    seq = pg.evaluate("()=>[4,5,6,7,8,9].map(n=>{localStorage.setItem('klapp-featqa',String(n));return ['themes','game','story','reel','run','mysch'].filter(k=>__klappFeat.on(k));})")
    expected = [['themes'],['themes','game'],['themes','game','story'],['themes','game','story','reel'],['themes','game','story','reel','run'],['themes','game','story','reel','run','mysch']]
    chk('будущий порядок: дизайны → игра → сторис → рилс → процедура → своя схема', seq == expected, seq)
    stage(pg, 0); r0 = probe(pg); print('c stage0', r0)
    for k in ALL:
        chk(f'косметолог, ступень 0: скрыто {k}' if k != 'share' else 'ступень 0: обычная карточка «Поделиться» работает', r0[k] if k == 'share' else not r0[k])
    chk('honors — псевдоним cards', pg.evaluate("()=>[0,2,3,9].map(n=>{localStorage.setItem('klapp-featqa',String(n));return __klappFeat.on('cards')===__klappFeat.on('honors')}).every(Boolean)"))

    stage(pg, 2); r2 = probe(pg); print('c stage2', r2)
    chk('ступень 2: сравнение и календарь открыты', all(r2[k] for k in BASE))
    for k in ['cards','honors'] + FUTURE: chk(f'ступень 2: закрыто {k}', not r2[k])
    for am in ['cards','honors','coll']:
        nav(pg, {'tab':'academy','view':'academy','am':am})
        chk(f'ступень 2: старая ссылка {am} не открывает функцию', pg.locator('.fc,.ahons .awboard').count() == 0)

    stage(pg, 3); r3 = probe(pg); print('c stage3', r3)
    chk('ступень 3: прежние функции, карточки и награды открыты', all(r3[k] for k in BASE + ['cards','honors','share']))
    for k in FUTURE: chk(f'ступень 3: будущий этап закрыт {k}', not r3[k])
    for am in ['honors','coll']:
        nav(pg, {'tab':'academy','view':'academy','am':am})
        chk(f'ступень 3: старая ссылка {am} ведёт к доске и коллекции', pg.locator('.ahons .awboard').count() == 1 and pg.locator('#a-coll').count() == 1 and pg.locator('.aseg [data-am="tests"]').get_attribute('aria-selected') == 'true')
    nav(pg, {'tab':'academy','view':'academy','am':'cards'})
    chk('ступень 3: старая ссылка cards открывает карточки', pg.locator('.fc').count() == 1 and pg.locator('.learnsw [data-am="cards"]').get_attribute('aria-selected') == 'true')
    nav(pg, {'tab':'academy','view':'honors'})
    chk('ступень 3: прямой старый экран honors сохранён', pg.locator('.awboard').count() == 1)

    stage(pg, 9); r9 = probe(pg); print('c stage9', r9)
    for k in ALL: chk(f'косметолог, финальная ступень 9: открыто {k}', r9[k])

    for role, name in [('m','Ольга Менеджер'),('t','Тамара Тренер'),('k','Ксения Куратор'),('b','Борис Бренд'),('p','Павел Партнёр'),('r','Регина Регион')]:
        e = login(pg, role, name); pg.evaluate(SEED); stage(pg, 0)
        chk(f'роль {role}: код принят', e == '', e)
        flags = pg.evaluate("()=>['cmp','cal','cards','honors','mysch','story','reel','run','game','themes'].map(k=>__klappFeat.on(k))")
        chk(f'роль {role}: косметологические ступени не скрывают функции', all(flags), flags)
        nav(pg, {'tab':'academy','view':'academy','am':'tests'})
        cards_ok = pg.locator('.learnsw [data-am="cards"]').count() == 1
        nav(pg, {'tab':'academy','view':'academy','am':'honors'})
        chk(f'роль {role}: карточки и награды доступны', cards_ok and pg.locator('.ahons .awboard').count() == 1)
        if role == 't': chk('тренер: раздел «Тренерская» сохранён', pg.locator('[data-am="trainer"]').count() == 1)
        if role == 'm':
            nav(pg, {'tab': 'catalog', 'view': 'item', 'id': 'home:1825'})
            chk('менеджер видит «Сравнить» при ступени 0', pg.evaluate(VIS, '[data-cmptoggle],[data-cmpgo]'))
    chk('без ошибок JS', not errs, errs)
    b.close()
print('ИТОГ:', 'всё чисто' if not bad else 'ошибок: %d' % len(bad)); sys.exit(1 if bad else 0)
