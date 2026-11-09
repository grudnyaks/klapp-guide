import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from shots415_base import *
with sync_playwright() as p:
    b, pg = session(p)
    pg.evaluate(NAV, {'tab': 'home', 'view': 'settings'}); pg.wait_for_timeout(500)
    pg.evaluate("()=>{const b=document.querySelector('[data-onb]');b&&b.click()}"); pg.wait_for_timeout(700)
    shot(pg, 'o_onb0')
    for i in range(1, 6):
        if pg.locator('[data-onbnext]').count() == 0: break
        pg.locator('[data-onbnext]').first.click(); pg.wait_for_timeout(500); shot(pg, f'o_onb{i}')
    b.close()
    b, pg = session(p, js="localStorage.setItem('klapp-seen-ver','\"4.15\"');")
    pg.evaluate("()=>{}"); pg.wait_for_timeout(500)
    pg.reload(); pg.wait_for_timeout(1500); shot(pg, 'o_whatsnew')
    b.close()
