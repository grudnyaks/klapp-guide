"""4.74: карточка набора — блок «Домашний уход после набора»; внизу карточки нет пустого поля под панелью «В заказ».
Запуск: python3 tools/qa_kitcard.py URL tools/qa_seed.js"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'qa_mgr.py')).read()
_a = sys.argv[:]; exec(_src[:_src.index('with sync_playwright() as p:')]); sys.argv = _a
SEED = open(sys.argv[2]).read()
NAV = "s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
GAP = """()=>{const m=document.querySelector('main');m.scrollTop=m.scrollHeight;const pb=document.querySelector('.pbar');
 return Math.round(m.getBoundingClientRect().bottom-pb.getBoundingClientRect().bottom);}"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    login(pg, 'c', 'Анна'); pg.evaluate(SEED); pg.reload(); pg.wait_for_timeout(1300)
    pg.evaluate("()=>document.querySelectorAll('.fmtm,.celeb,#onb').forEach(e=>e.remove())")
    import json, re
    _d = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data3.json')))
    kits = ['kit:' + re.sub(r'^арт\.\s*', '', L['kits'][0]['arts'][0]).split(' ')[0] for L in _d['lines'] if L.get('kits') and L.get('home')][:3]
    pro0 = next(L for L in _d['lines'] if L.get('pro'))['pro'][0]['art']
    for k in kits:
        pg.evaluate(NAV, {'tab': 'catalog', 'view': 'item', 'id': k}); pg.wait_for_timeout(500)
        t = pg.inner_text('main')
        n = pg.evaluate("()=>{const h=[...document.querySelectorAll('main h2')].find(x=>/Домашний уход после набора/.test(x.textContent));if(!h)return -1;let c=0,e=h.closest('section').nextElementSibling;while(e&&e.classList.contains('prow')){c++;e=e.nextElementSibling;}return c;}")
        chk(f'{k}: блок «Домашний уход после набора» с препаратами', n > 0, n)
        g = pg.evaluate(GAP)
        chk(f'{k}: под панелью «В заказ» нет пустого поля', abs(g) <= 2, g)
    pg.evaluate("()=>{const b=[...document.querySelectorAll('[data-item]')];return 1}"); pg.evaluate(NAV, {'tab': 'catalog', 'view': 'item', 'id': 'pro:' + pro0}); pg.wait_for_timeout(500)
    chk('карточка препарата: под панелью нет пустого поля', abs(pg.evaluate(GAP)) <= 2, pg.evaluate(GAP))
    chk('без ошибок JS', not errs, errs)
    b.close()
print('ИТОГ:', 'всё чисто' if not bad else 'ошибок: %d' % len(bad)); sys.exit(1 if bad else 0)
