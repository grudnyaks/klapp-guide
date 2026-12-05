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
    # Полностью офлайн: statSend не сможет удалить событие из очереди после успешной отправки.
    pg.context.set_offline(True)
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
    pg.evaluate("()=>document.querySelector('[data-qstart=\"team:t1\"]').click()"); pg.wait_for_timeout(500)
    chk('итоговый тест — как тесты по ассортименту: вопрос за вопросом', pg.locator('.qline i').count() == 8 and pg.locator('.qopt').count() == 4)
    # отвечаем верно на все, кроме последнего (7/8 = 88%)
    Q = pg.evaluate("()=>Object.fromEntries(__klappTeam.q.t1.map(([q,o,c])=>[q,o[c]]))")
    for i in range(8):
        q = pg.evaluate("()=>document.querySelector('.qq').textContent.replace(/\\s+/g,' ').trim()")
        right = next((v for k, v in Q.items() if k.replace('\u00a0',' ') == q.replace('\u00a0',' ')), None)
        idx = pg.evaluate("a=>{const n=t=>t.replace(/\\s+/g,' ').trim();const L=[...document.querySelectorAll('.qopt span:last-child')].map(x=>n(x.textContent));const k=L.findIndex(x=>x===n(a[0]||''));return a[1]?(k+1)%L.length:k}", [right, i == 7])
        pg.evaluate("k=>document.querySelectorAll('.qopt')[k].click()", idx); pg.wait_for_timeout(120)
        pg.evaluate("()=>document.querySelector('[data-qnext]').click()"); pg.wait_for_timeout(250)
    pg.evaluate("()=>document.querySelectorAll('.fmtm,.celeb,#flash').forEach(e=>e.remove())")
    chk('результат 7 из 8 (88%)', '7 из 8 верно' in pg.inner_text('#main').replace('\u00a0',' '), pg.inner_text('#main')[:200])
    pg.evaluate("()=>document.querySelector('[data-teamback]').click()"); pg.wait_for_timeout(400)
    chk('«К трекам» возвращает к трекам', pg.locator('details.tmt').count() == 4)
    pg.wait_for_function("()=>JSON.parse(localStorage.getItem('klapp-statq')||'[]').some(e=>e[1]==='обучение'&&String(e[2]).startsWith('Т1 · Адаптация · 88% · сдано'))", timeout=5000)
    ev = pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-statq')||'[]').filter(e=>e[1]==='обучение').map(e=>e[2])")
    chk('событие «обучение» для таблицы', any(x.startswith('Т1 · Адаптация · 88% · сдано') for x in ev), ev)
    pg.evaluate(NAV, {'tab': 'academy', 'view': 'academy', 'am': 'crew'}); pg.wait_for_timeout(400)
    chk('после «Адаптации» трек 2 открыт', pg.locator('.tmb .qcard[disabled]').count() == 0)
    login(pg, 'c', 'Анна Косметолог'); pg.evaluate(NAV, {'tab': 'academy', 'view': 'academy'}); pg.wait_for_timeout(400)
    chk('у косметолога «Команды» нет', pg.locator('.aseg [data-am="crew"]').count() == 0)
    chk('ошибок JS нет', not errs, errs[:2])
    b.close()
print('ИТОГ: всё чисто' if not bad else f'ИТОГ: {len(bad)} ✗'); sys.exit(1 if bad else 0)
