import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from shots415_base import *
with sync_playwright() as p:
    b, pg = session(p)
    pg.evaluate(NAV, {'tab': 'catalog', 'view': 'item', 'id': 'home:C3102'}); pg.wait_for_timeout(600)
    pg.get_by_text('31 компонентов').first.click(); pg.wait_for_timeout(500)
    shot(pg, 'n_inci', scroll='#a-inci')
    pg.evaluate("()=>{const m=document.querySelector('#main');m.scrollTop+=330}"); pg.wait_for_timeout(300); shot(pg, 'n_inci2')
    b.close()
