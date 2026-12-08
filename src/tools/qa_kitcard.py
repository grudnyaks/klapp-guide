"""4.82: у 55 шагов отдельные описание и инструкция; домашний уход и нижняя панель без пустого поля.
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
    # Локальную сборку проверяем без подмены её ещё не опубликованным сетевым контентом.
    pg.route('http*://**', lambda r: r.abort())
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
    # 4.82: все 55 шагов — описание и исходная протокольная инструкция раздельно, включая узкий экран и крупный текст.
    allkits = [('kit:' + re.sub(r'^арт\.\s*', '', k['arts'][0]).split(' ')[0], k) for L in _d['lines'] for k in L.get('kits', [])]
    def open_kit(kid, k):
        # Окно не должно перехватить popstate; ждём DOM именно запрошенного набора, а не паузу.
        pg.evaluate("""s=>{document.querySelectorAll('.fmtm,.celeb').forEach(e=>e.remove());history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}""", {'tab':'catalog','view':'item','id':kid})
        pg.wait_for_function("""x=>history.state&&history.state.view==='item'&&history.state.id===x.id&&document.querySelector('.phead h1')&&document.querySelector('.phead h1').textContent.includes(x.title)""", arg={'id':kid,'title':k['title']}, timeout=15000)
    for zoom, width in [(1, 320), (1.4, 360)]:
        pg.set_viewport_size({'width': width, 'height': 844}); pg.evaluate("z=>{document.querySelector('main').style.zoom=z}", zoom)
        for kid, k in allkits:
            open_kit(kid, k)
            got = pg.evaluate("""()=>[...document.querySelectorAll('.step')].map(e=>({d:(e.querySelector('.sdesc')||{}).textContent||'',h:(e.querySelector('.show span')||{}).textContent||''}))""")
            norm = lambda x: x.replace('\xa0', ' ').replace('\u202f', ' ')
            exp = [{'d': norm(s['desc']), 'h': norm(s['how'])} for s in k['steps']]
            got = [{'d': norm(x['d']), 'h': norm(x['h'])} for x in got]
            diff = [{'step': i + 1, 'expected': e, 'got': g} for i, (e, g) in enumerate(zip(exp, got)) if e != g]
            chk(f'{kid}: описания и инструкции разделены, zoom={zoom}', got == exp, diff[:2])
            sw = pg.evaluate("document.documentElement.scrollWidth")
            chk(f'{kid}: нет горизонтального переполнения, zoom={zoom}', sw <= width, (sw, width))
            if kid == 'kit:834' and zoom == 1.4: pg.screenshot(path='/tmp/kitcard-834-big.png', full_page=True)
    pg.evaluate("()=>{document.querySelector('main').style.zoom=1}"); pg.set_viewport_size({'width': 390, 'height': 844})
    # Связи исправленных активов с конкретными компонентами INCI: подсветка и переход в карточку компонента.
    comp_ids = {c['n']: c['id'] for c in _d['comps']}
    active_components = [
        ('kit:834', 1, 'SOY ISOFLAVONES'), ('kit:516', 2, 'MACROCYSTIS PYRIFERA (KELP) EXTRACT'),
        ('kit:507', 0, 'GLUCONIC ACID'), ('kit:507', 0, 'HYDROGENATED JOJOBA OIL'),
        ('kit:307', 2, 'RETINOL'), ('kit:307', 3, 'CITRUS UNSHIU PEEL EXTRACT'),
        ('kit:307', 4, 'RETINOL'), ('kit:C2016', 0, 'ALUMINA'),
        ('kit:660', 0, 'ARGANIA SPINOSA SHELL POWDER'), ('kit:660', 2, 'AVENA STRIGOSA SEED EXTRACT')]
    for kid, si, cn in active_components:
        k = next(k for k_id, k in allkits if k_id == kid)
        open_kit(kid, k)
        loc = pg.locator('.step').nth(si).locator(f'[data-c="{comp_ids[cn]}"]')
        chk(f'{kid}: шаг {si + 1}, {cn} связан с ключевым активом', loc.count() == 1 and 'k' in (loc.get_attribute('class') or '').split(), loc.count())
    pg.evaluate(NAV, {'tab': 'catalog', 'view': 'item', 'id': 'pro:' + pro0}); pg.wait_for_timeout(500)
    chk('карточка препарата: под панелью нет пустого поля', abs(pg.evaluate(GAP)) <= 2, pg.evaluate(GAP))
    chk('без ошибок JS', not errs, errs)
    b.close()
print('ИТОГ:', 'всё чисто' if not bad else 'ошибок: %d' % len(bad)); sys.exit(1 if bad else 0)
