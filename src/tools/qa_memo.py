"""4.59: конец визита — свободные рекомендации, памятки (готовые и свои), несколько зон, фамилия в итогах визита.
Запуск: python3 tools/qa_memo.py URL tools/qa_seed.js [папка для картинок]"""
import sys, json, base64
from playwright.sync_api import sync_playwright

URL, SEED = sys.argv[1], open(sys.argv[2]).read()
OUT = sys.argv[3] if len(sys.argv) > 3 else ''
ACC = json.dumps({'k': 's1', 'i': 'QA0001', 'n': 'Мария Петрова', 's': 'Клиника', 'd': '2026-11-01', 'e': '9999-12-31', 'st': 2, 'r': 'c', 'c': 'KP1.x.y', 't': '2026-11-01'})
NAV = "s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
fails = []
def ok(c, m):
    print(('✓ ' if c else '✗ ') + m)
    if not c: fails.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 360, 'height': 800})
    pg.route('http*://**', lambda r: r.abort())
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(800); pg.evaluate(SEED)
    pg.evaluate(f"localStorage.setItem('klapp-acc',{json.dumps(ACC)});localStorage.setItem('klapp-fs','1.25')")
    pg.reload(); pg.wait_for_timeout(1400)
    clean = "()=>document.querySelectorAll('.fmtm,.celeb,#onb').forEach(e=>e.remove())"
    pg.evaluate(clean)
    pg.evaluate(NAV, {'tab': 'cab', 'view': 'cvisit', 'cid': 'c1'}); pg.wait_for_timeout(500)
    pg.click('[data-vstep="2"]'); pg.wait_for_timeout(300)
    ok(pg.locator('.vnote textarea').count() == 1 and pg.locator('.vnote').inner_text().replace('\xa0', ' ').lower().startswith('заметки для себя'), 'большое поле «Заметки для себя»')
    ok(pg.evaluate("()=>document.querySelector('#v-note').getBoundingClientRect().height") >= 150, 'поле заметок высокое')
    pg.fill('#v-note', 'Реакция на кислоты — лёгкая')
    pg.click('[data-oproc="Ботулинотерапия"]'); pg.wait_for_timeout(200)
    pg.click('[data-vzone="o:Ботулинотерапия"]'); pg.wait_for_timeout(200)
    for z in ['межбровье', 'лоб', 'гусиные лапки']: pg.click(f'#fmtm [data-vzt="{z}"]')
    pg.click('#fmtm [data-sheetx]'); pg.wait_for_timeout(150)
    zv = pg.input_value('input[data-vq="o:Ботулинотерапия|z"]')
    ok(zv == 'межбровье, лоб, гусиные лапки', f'несколько зон через запятую: «{zv}»')
    pg.click('[data-vzone="o:Ботулинотерапия"]'); pg.click('#fmtm [data-vzt="лоб"]'); pg.click('#fmtm [data-sheetx]')
    ok(pg.input_value('input[data-vq="o:Ботулинотерапия|z"]') == 'межбровье, гусиные лапки', 'зона снимается повторным нажатием')
    pg.click('[data-vstep="3"]'); pg.wait_for_timeout(300)
    ok(pg.locator('#v-rec').count() == 1, 'поле «Рекомендации клиенту»')
    pg.fill('#v-rec', 'Пить больше воды\n• Не загорать две недели')
    ok(pg.locator('[data-memo]').count() >= 6, 'готовые памятки на шаге 3')
    pg.click('[data-memo="r:btx"]')
    # своя памятка
    pg.click('[data-memolist]'); pg.wait_for_timeout(150)
    pg.click('#fmtm [data-memoed="new"]'); pg.wait_for_timeout(150)
    pg.fill('#mmt', 'После массажа'); pg.fill('#mmx', 'Пейте воду\nВечером — без кислот')
    pg.click('#fmtm [data-memosave]'); pg.wait_for_timeout(200); pg.click('#fmtm [data-sheetx]')
    own = pg.evaluate("()=>__klappMemo.own()")
    ok(len(own) == 1 and own[0]['t'] == 'После массажа', 'своя памятка сохранена')
    pg.click(f'[data-memo="{own[0]["id"]}"]')
    dr = pg.evaluate("()=>__klappMemo.draft()")
    ok([m['id'] for m in dr['memo']] == ['r:btx', own[0]['id']], 'в визите выбраны две памятки')
    pg.click('.wnav [data-vsave]'); pg.wait_for_timeout(600)
    v = pg.evaluate("()=>{const c=JSON.parse(localStorage.getItem('klapp-cab-v1')).clients.find(x=>x.id==='c1');return c.visits[c.visits.length-1]}")
    ok(v.get('rec', '').startswith('Пить больше воды') and len(v.get('memo', [])) == 2 and v['note'].startswith('Реакция'), 'визит сохранён с рекомендациями, памятками и заметкой')
    ok(v['q'].get('o:Ботулинотерапия', {}).get('z') == 'межбровье, гусиные лапки', 'зоны в визите')
    r = pg.evaluate("async id=>await window.__klappSheet('visit','c1',id)", v['id'])
    t = r['text']
    ok('Рекомендации:\n• Пить больше воды\n• Не загорать две недели' in t, 'рекомендации в тексте итогов')
    ok('Памятка · После ботулинотерапии' in t and 'Памятка · После массажа' in t, 'памятки в тексте итогов')
    ok('Реакция' not in t, 'заметки для себя не уходят клиенту')
    if OUT:
        open(OUT + '/visit.jpg', 'wb').write(base64.b64decode(r['url'].split(',')[1]))
    # фамилия: переключатель в окне отправки
    pg.evaluate(NAV, {'tab': 'cab', 'view': 'cclient', 'id': 'c1'}); pg.wait_for_timeout(400)
    pg.evaluate("id=>{const b=document.createElement('button');b.dataset.vshare='c1|'+id;document.querySelector('#main').appendChild(b);b.click();}", v['id']); pg.wait_for_timeout(500)
    ok(pg.locator('[data-rfpart="fam"]').count() == 1 and pg.locator('[data-rfpart="memo"]').count() == 1 and pg.locator('[data-rfpart="rec"]').count() == 1, 'в окне отправки — «Рекомендации», «Памятка», «Фамилия»')
    ok(not errs, 'без ошибок JS: ' + '; '.join(errs[:3]))
    b.close()
print('ИТОГ: всё работает' if not fails else f'ИТОГ: ошибок — {len(fails)}')
sys.exit(1 if fails else 0)
