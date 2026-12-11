"""4.68: правка памяти браузера не даёт прав: код косметолога + «r:'k'» в klapp-acc → после перезапуска роль снова «c»; чужая запись без кода — сброс.
Запуск: python3 tools/qa_acc_tamper.py file:///…/klapp-guide.html"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'qa_mgr.py')).read()
exec(src[:src.index('with sync_playwright() as p:')])
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    login(pg, 'c', 'Анна Косметолог')
    chk('код косметолога принят', pg.evaluate("()=>__klappAcc.role()") == 'c')
    pg.evaluate("()=>{const a=JSON.parse(localStorage.getItem('klapp-acc'));a.r='k';a.st=4;a.e='2099-12-31';a.n='Взлом';localStorage.setItem('klapp-acc',JSON.stringify(a));}")
    pg.reload(); pg.wait_for_timeout(1500)
    chk('после правки памяти роль — снова косметолог', pg.evaluate("()=>__klappAcc.role()") == 'c', pg.evaluate("()=>__klappAcc.get()"))
    g = pg.evaluate("()=>__klappAcc.get()")
    chk('имя и срок — из кода, прежние поля не восстановлены', g['n'] == 'Анна Косметолог' and g['e'] != '2099-12-31' and all(k not in g for k in ('st','rg','np','o')), g)
    chk('«Смотреть как» не открылось', pg.locator('.vaw').count() == 0)
    pg.evaluate("()=>localStorage.setItem('klapp-acc',JSON.stringify({r:'k',n:'Без кода',e:'2099-12-31'}))"); pg.reload(); pg.wait_for_timeout(1500)
    chk('запись без кода — сброшена', pg.evaluate("()=>__klappAcc.get()") is None and pg.evaluate("()=>__klappAcc.mode()") != 'full')
    chk('ошибок JS нет', not errs, errs[:2])
    b.close()
print('ИТОГ: всё чисто' if not bad else f'ИТОГ: {len(bad)} ✗'); sys.exit(1 if bad else 0)
