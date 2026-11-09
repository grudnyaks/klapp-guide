import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from shots415_base import *
OPEN = "()=>{document.querySelectorAll('#a-px details').forEach(d=>d.open=true)}"
with sync_playwright() as p:
    b, pg = session(p)
    shot(pg, 'n_px3', {'tab': 'catalog', 'view': 'item', 'id': 'home:C3102'}, js=OPEN, scroll='.px-say')
    shot(pg, 'n_kit1', {'tab': 'catalog', 'view': 'item', 'id': 'kit:710'}, scroll='#a-px')
    shot(pg, 'n_kit2', {'tab': 'catalog', 'view': 'item', 'id': 'kit:710'}, js=OPEN, scroll='#a-px details:nth-of-type(3)')
    shot(pg, 'n_kit3', {'tab': 'catalog', 'view': 'item', 'id': 'kit:811'}, js=OPEN, scroll='#a-px details:nth-of-type(3)')
    shot(pg, 'n_inci', {'tab': 'catalog', 'view': 'item', 'id': 'home:C3102'}, js="()=>{document.querySelectorAll('details').forEach(d=>{if(/INCI|Состав/.test(d.textContent.slice(0,40)))d.open=true})}", scroll='#a-inci')
    shot(pg, 'n_comp2', {'tab': 'catalog', 'view': 'comp', 'id': 'c16'}, js="()=>{document.querySelectorAll('details.cosd').forEach(d=>d.open=true)}")
    shot(pg, 'n_comp3', {'tab': 'catalog', 'view': 'comp', 'id': 'c172'}, js="()=>{document.querySelectorAll('details.cosd').forEach(d=>d.open=true)}")
    b.close()
