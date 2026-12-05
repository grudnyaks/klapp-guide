"""4.64: кабинет по чек-листу Сергея — порядок главного экрана, «Пора напомнить» по клиенту, «Сегодня» свёрнуто,
«Мой месяц» в начале месяца, один вход в визит, анамнез из прошлого визита, набор и препараты в одном поле, без аппаратной диагностики.
Запуск: python3 tools/qa_cabhome.py URL tools/qa_seed.js"""
import sys, json
from playwright.sync_api import sync_playwright
URL, SEED = sys.argv[1], open(sys.argv[2]).read()
ACC = json.dumps({'k': 's1', 'i': 'QA0001', 'n': 'Мария Петрова', 's': 'Клиника', 'd': '2026-11-01', 'e': '9999-12-31', 'st': 2, 'r': 'c', 'c': 'KP1.x.y', 't': '2026-11-01'})
NAV = "s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
READY = "()=>window.__klappAcc&&window.__klappCabHome&&document.querySelector('#tabs [data-tab]')"
DIAG = """()=>({history:history.state,mode:window.__klappAcc?__klappAcc.mode():'нет __klappAcc',main:(document.querySelector('#main')||{}).innerText||'',tabs:(document.querySelector('#tabs')||{}).innerText||'',cabHome:!!window.__klappCabHome,overlays:[...document.querySelectorAll('.fmtm,.celeb,#onb,#acc')].map(e=>e.id||e.className)})"""
fails = []
def ok(c, m, extra=''):
    print(('✓ ' if c else '✗ ') + m + ('' if c else '  ← ' + str(extra)[:300]))
    if not c: fails.append(m)
def start(p, fake=None):
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 360, 'height': 1600})
    pg.route('http*://**', lambda r: r.abort())
    if fake: pg.add_init_script("(()=>{const T=new Date('%s').getTime(),R=Date,o=R.now();class D extends R{constructor(...a){super(...(a.length?a:[T+(R.now()-o)]));}static now(){return T+(R.now()-o);}};window.Date=D;})()" % fake)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(800); pg.evaluate(SEED)
    # Дата курса относительная: блок «Пора пригласить» не должен исчезать с возрастом общего QA-сидера.
    pg.evaluate("""()=>{const C=JSON.parse(localStorage.getItem('klapp-cab-v1')),c=C.clients.find(x=>x.id==='c2'),d=new Date();d.setDate(d.getDate()-8);c.visits[0].date=d.toISOString().slice(0,10);localStorage.setItem('klapp-cab-v1',JSON.stringify(C));}""")
    pg.evaluate(f"localStorage.setItem('klapp-acc',{json.dumps(ACC)});localStorage.setItem('klapp-stat',JSON.stringify({{ok:0}}));localStorage.setItem('klapp-onb','\"9.9\"');localStorage.setItem('klapp-seen-ver','\"9.9\"')"); pg.reload(); pg.wait_for_function(READY, timeout=15000)
    pg.evaluate("()=>document.querySelectorAll('.fmtm,.celeb,#onb').forEach(e=>e.remove())")
    return b, pg, errs
with sync_playwright() as p:
    b, pg, errs = start(p)
    pg.evaluate(NAV, {'tab': 'cab', 'view': 'cab'})
    try: pg.wait_for_selector('details.chm-tdy', state='attached', timeout=15000)
    except Exception:
        print('ДИАГНОСТИКА кабинета:', json.dumps(pg.evaluate(DIAG), ensure_ascii=False)); print('ОШИБКИ JS:', errs); raise
    pg.wait_for_timeout(100)
    order = pg.evaluate("""()=>{const m=document.getElementById('main'),q=s=>{const e=m.querySelector(s);return e?[...m.querySelectorAll('*')].indexOf(e):-1};
      return {cl:q('#clist'),qa:q('.cqadd'),td:q('.tdy'),oc:q('.ocard[data-oopen]'),inv:q('.cs-inv'),due:q('.chm-due'),mo:q('.crmm'),more:q('.cabmore'),bk:q('.bkst')}}""")
    seq = [order[k] for k in ('cl', 'qa', 'td', 'oc', 'inv', 'due', 'mo', 'more', 'bk')]
    ok(all(x >= 0 for x in seq) and seq == sorted(seq), 'порядок: клиенты → запись → Сегодня → заказ → пригласить → напомнить → месяц → Ещё → копия', order)
    ok(pg.evaluate("()=>{const d=document.querySelector('details.chm-tdy');return !!d&&!d.open}"), '«Сегодня» свёрнуто по умолчанию')
    ok('давно не' in pg.inner_text('details.chm-tdy summary').replace('\xa0', ' '), 'в заголовке «Сегодня» — сколько дел', pg.inner_text('details.chm-tdy summary'))
    pg.click('details.chm-tdy summary'); pg.wait_for_timeout(200)
    ok(pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-tdy-open'))") is True, 'раскрытие «Сегодня» запоминается')
    ncl = pg.evaluate("()=>__klappCabHome.due()")
    ok(pg.locator('.grp', has_text='Пора напомнить').inner_text().replace('\xa0', ' ').endswith(f'{ncl} клиентов') or str(ncl) in pg.locator('.grp', has_text='Пора напомнить').inner_text(), 'заголовок — число клиентов')
    ok(pg.locator('.chm-due').count() == min(3, ncl), 'видно 3 клиента, остальные под «Ещё»', pg.locator('.chm-due').count())
    if ncl > 3:
        pg.click('[data-chmdall="1"]'); pg.wait_for_timeout(300); ok(pg.locator('.chm-due').count() == ncl, '«Ещё N клиентов» раскрывает всех')
    first = pg.locator('.chm-due').first
    ok(first.locator('[data-rebuy]').count() >= 1 and first.locator('[data-pedit]').count() == 0 and first.locator('[data-oq]').count() == 0, 'на виду только «Написать» и «Докупил»')
    pg.locator('.chm-due').first.locator('[data-chmmenu]').first.click(); pg.wait_for_timeout(250)
    t = pg.inner_text('#fmtm')
    ok('Изменить назначение' in t and 'Карта клиента' in t, '«⋯» — изменить, в заказ, карта', t)
    pg.click('#fmtm [data-chmx][data-pedit]'); pg.wait_for_timeout(400)
    ok(pg.locator('#fmtm').count() == 0 and pg.evaluate("()=>history.state.view") == 'cplan', '«Изменить назначение» из «⋯» открывает назначение и закрывает окно')
    pg.evaluate(NAV, {'tab': 'cab', 'view': 'cab'}); pg.wait_for_timeout(500)
    multi = pg.evaluate("()=>{const b=[...document.querySelectorAll('.chm-due [data-crmmsg]')].find(x=>x.dataset.crmmsg.split('|')[2].includes(','));return b?b.dataset.crmmsg:''}")
    ok(bool(multi), 'у клиента с несколькими средствами — одно сообщение на все')
    if multi:
        cid, _, ref = multi.split('|')
        txt = pg.evaluate("([c,r])=>__klappCabHome.remindText(c,r)", [cid, ref])
        ok('подходят к концу' in txt and txt.count('«') >= 2, 'текст перечисляет все средства', txt)
        pg.evaluate("([c,r])=>__klappCabHome.log(c,r)", [cid, ref])
        ok(pg.evaluate("([c,r])=>__klappCabHome.logged(c,r)", [cid, ref]), 'в журнал — по записи на каждое средство')
    pg.evaluate(NAV, {'tab': 'cab', 'view': 'cclient', 'id': 'c1'}); pg.wait_for_timeout(500)
    g = pg.evaluate("()=>[...document.querySelectorAll('#main .grp')].map(e=>e.textContent)")
    vi = next((i for i, x in enumerate(g) if x.startswith('Визиты')), -1); pi = next((i for i, x in enumerate(g) if x.startswith('Назначения')), -1)
    ok(0 <= vi < pi, 'в карте визиты выше назначений', g)
    ok(pg.locator('[data-vrepeat]').count() == 0 and pg.locator('[data-vask]').count() == 1, 'одна кнопка «Визит»')
    pg.click('[data-vask]'); pg.wait_for_timeout(250)
    ok('как в прошлый раз' in pg.inner_text('#fmtm').replace('\xa0', ' '), 'вопрос «как в прошлый раз?»')
    pg.click('#fmtm [data-vrepeat]'); pg.wait_for_timeout(400)
    ok(pg.evaluate("()=>history.state.view") == 'cquick' and pg.locator('#fmtm').count() == 0, '«Да» → быстрый повторный визит')
    pg.evaluate(NAV, {'tab': 'cab', 'view': 'cclient', 'id': 'c1'}); pg.wait_for_timeout(400)
    pg.click('[data-vask]'); pg.wait_for_timeout(250); pg.click('#fmtm [data-vnew]'); pg.wait_for_timeout(400)
    ok(pg.evaluate("()=>history.state.view") == 'cvisit', '«Нет» → новый визит с диагностикой')
    has_anam = pg.evaluate("()=>__klappCabHome.hasAnam('c1')")
    sm = pg.evaluate("()=>[...document.querySelectorAll('details.vcard summary')].map(e=>e.textContent.replace(/\\u00a0/g,' '))")
    ok(not has_anam or any('как в визите' in x for x in sm), 'анамнез подставлен из прошлого визита и свёрнут', sm)
    ok(not any('диагностики' in x for x in sm), 'блока аппаратной диагностики нет', sm)
    pg.click('[data-vstep="2"]'); pg.wait_for_timeout(300)
    ok(pg.locator('#v-kit').count() == 0 and 'Процедура KLAPP' in pg.inner_text('#main'), 'набор и препараты — одно поле')
    pg.click('details.vkits summary'); pg.locator('details.vkits [data-procadd]').first.click(); pg.wait_for_timeout(200)
    ok(pg.evaluate("()=>__klappCabHome.draft().kitIsKit") and 'набор' in pg.inner_text('#procs'), 'набор из списка встаёт как процедурный набор визита')
    pg.fill('#prq', 'крем'); pg.wait_for_timeout(300); pg.locator('#prres [data-procadd^="pro:"]').first.click(); pg.wait_for_timeout(200)
    ok(pg.evaluate("()=>__klappCabHome.draft().proc")==1, 'препарат добавлен рядом с набором')
    pg.click('#procs [data-kitdel]'); pg.wait_for_timeout(200)
    ok(pg.evaluate("()=>__klappCabHome.draft().kit")=='', 'набор снимается крестиком')
    ok(len([x for x in pg.evaluate("()=>__klappMemo.ready()") if x.startswith('d:')]) == 7, 'семь памяток при заболеваниях кожи')
    ok(not errs, 'без ошибок JS', errs); b.close()
    b, pg, errs = start(p, '2026-12-02T10:00:00')
    pg.evaluate(NAV, {'tab': 'cab', 'view': 'cab'})
    try: pg.wait_for_selector('details.chm-tdy', state='attached', timeout=15000)
    except Exception:
        print('ДИАГНОСТИКА кабинета:', json.dumps(pg.evaluate(DIAG), ensure_ascii=False)); print('ОШИБКИ JS:', errs); raise
    pg.wait_for_timeout(100)
    h = pg.inner_text('.crmm').replace('\xa0', ' ')
    ok('Итог ноября' in h and 'декабрь только начался' in h, 'в начале месяца — итог прошлого месяца', h[:200])
    ok('Цель недели' in h, 'цель недели на месте')
    ok(not errs, 'без ошибок JS (2 декабря)', errs); b.close()
print('ИТОГ: ' + ('всё чисто' if not fails else 'ошибки: ' + '; '.join(fails)))
sys.exit(1 if fails else 0)
