"""4.56: «Обучение команды» — менеджер видит раздел «Команда», уроки, итоговый тест трека 1 (порог 80%), событие «обучение» для таблицы куратора.
Запуск: python3 tools/qa_team.py file:///…/klapp-guide.html tools/qa_seed.js"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'qa_mgr.py')).read()
exec(src[:src.index('with sync_playwright() as p:')])
from playwright.sync_api import sync_playwright
NAV = "s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844})
    pg.route('http*://**', lambda r: r.abort())   # в таблицу Сергея из тестов ничего не уходит
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    login(pg, 'm', 'Ольга Менеджер')
    pg.evaluate("()=>localStorage.setItem('klapp-stat',JSON.stringify({ok:1}))"); pg.reload(); pg.wait_for_timeout(1200)
    pg.evaluate("()=>document.querySelectorAll('.fmtm,#onb,#acc,#intro').forEach(e=>e.remove())")
    pg.evaluate(NAV, {'tab': 'academy', 'view': 'academy'}); pg.wait_for_timeout(500)
    chk('менеджер: в Академии есть «Команда»', pg.locator('.aseg [data-am="crew"]').count() == 1)
    pg.click('.aseg [data-am="crew"]'); pg.wait_for_timeout(500)
    m = pg.evaluate("()=>document.getElementById('main').textContent")
    chk('три трека и аттестация', all(x in m for x in ['Адаптация', 'Продукт в глубину', 'Продажи и сервис', 'Аттестация']), m[:300])
    chk('трек 2 закрыт до «Адаптации»', pg.locator('.tmb .qcard[disabled]').count() == 3)
    pg.evaluate("()=>document.querySelector('[data-teamles=\"a1\"]').click()"); pg.wait_for_timeout(300)
    chk('урок отмечается', pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-team')).les.a1")==1)
    pg.evaluate("()=>document.querySelector('[data-teamq=\"t1\"]').click()"); pg.wait_for_timeout(400)
    chk('итоговый тест: 8 вопросов', pg.locator('.tmq').count() == 8)
    # отвечаем верно на все, кроме одного (7/8 = 88%)
    Q = pg.evaluate("()=>__klappTeam.q.t1.map(([q,o,c])=>o[c])")
    for i, right in enumerate(Q):
        btns = pg.locator(f'.tmq:nth-of-type({i+1}) .tmo')
        idx = pg.evaluate("a=>{const q=document.querySelectorAll('.tmq')[a[0]];const L=[...q.querySelectorAll('.tmo')];const n=t=>t.replace(/\s+/g,' ').trim();const k=L.findIndex(x=>n(x.textContent)===n(a[1]));return a[0]===7?(k+1)%L.length:k}", [i, right])
        pg.evaluate("a=>document.querySelectorAll('.tmq')[a[0]].querySelectorAll('.tmo')[a[1]].click()", [i, idx]); pg.wait_for_timeout(60)
    pg.evaluate("()=>document.querySelector('[data-teamfin]').click()"); pg.wait_for_timeout(400)
    chk('результат 88% — засчитано', '88%' in pg.inner_text('#main') and 'Засчитано' in pg.inner_text('#main'))
    pg.evaluate("()=>document.querySelector('[data-teamback]').click()"); pg.wait_for_timeout(400)
    chk('«К трекам» возвращает к трекам', pg.locator('details.tmt').count() == 3)
    ev = pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-statq')||'[]').filter(e=>e[1]==='обучение').map(e=>e[2])")
    chk('событие «обучение» для таблицы', any(x.startswith('Т1 · Адаптация · 88% · сдано') for x in ev), ev)
    pg.evaluate(NAV, {'tab': 'academy', 'view': 'academy', 'am': 'crew'}); pg.wait_for_timeout(400)
    chk('после «Адаптации» трек 2 открыт', pg.locator('.tmb .qcard[disabled]').count() == 0)
    login(pg, 'c', 'Анна Косметолог'); pg.evaluate(NAV, {'tab': 'academy', 'view': 'academy'}); pg.wait_for_timeout(400)
    chk('у косметолога «Команды» нет', pg.locator('.aseg [data-am="crew"]').count() == 0)
    chk('ошибок JS нет', not errs, errs[:2])
    b.close()
print('ИТОГ: всё чисто' if not bad else f'ИТОГ: {len(bad)} ✗'); sys.exit(1 if bad else 0)
