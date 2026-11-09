import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from shots415_base import *
with sync_playwright() as p:
    b, pg = session(p)
    shot(pg, 'n_home', {'tab': 'home', 'view': 'home'})
    shot(pg, 'n_px', {'tab': 'catalog', 'view': 'item', 'id': 'home:C3102'}, scroll='#a-px')
    pg.evaluate("()=>{document.querySelectorAll('#a-px details').forEach(d=>d.open=true)}"); pg.wait_for_timeout(300)
    shot(pg, 'n_px2', scroll='#a-px details:nth-of-type(2)')
    shot(pg, 'n_kitpx', {'tab': 'catalog', 'view': 'item', 'id': 'home:1844'}, scroll='#a-px')
    shot(pg, 'n_comp', {'tab': 'catalog', 'view': 'comp', 'id': 'c295'}, js="()=>{document.querySelectorAll('details.cosd').forEach(d=>d.open=true)}")
    b.close()
