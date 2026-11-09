import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from shots415_base import *
with sync_playwright() as p:
    b, pg = session(p)
    try:
        pg.evaluate(NAV, {'tab': 'home', 'view': 'settings'}); pg.wait_for_timeout(500); pg.evaluate("()=>document.querySelector('[data-wnew]').click()"); pg.wait_for_timeout(800); shot(pg, 'o_whatsnew')
    except Exception as e: print('ERR', str(e)[:200])
    b.close()
