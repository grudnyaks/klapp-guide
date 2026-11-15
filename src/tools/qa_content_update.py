import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import qa_nbsp  # noqa
from playwright.sync_api import sync_playwright
U='http://localhost:8765/app.html'
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('dialog',lambda d:d.accept())
    pg.goto(U); pg.evaluate("localStorage.setItem('klapp-intro-day',new Date().toISOString().slice(0,10))"); pg.reload(); pg.wait_for_timeout(1500)
    name=lambda: pg.evaluate("""(async()=>{return JSON.parse(document.getElementById('data').textContent).lines[0].pro[0].name})()""")
    def shown():
        pg.evaluate("document.querySelector('[data-item=\"pro:830\"]')"); 
        return pg.evaluate("document.querySelector('.cver')?.innerText.replace(/\\n/g,' ')")
    print('1 старт:',shown())
    pg.wait_for_timeout(4500)   # автопроверка через 4 с
    print('2 баннер:',pg.evaluate("document.querySelector('.cupd')?.innerText.replace(/\\n/g,' ')"))
    print('  тост:',pg.evaluate("document.getElementById('toast')?.innerText"))
    pg.click('[data-capply]'); pg.wait_for_timeout(2000)
    print('3 после применения:',shown(),'| тост:',pg.evaluate("document.getElementById('toast')?.innerText"))
    pg.evaluate("location.hash=''"); 
    # открываем карточку препарата через поиск-индекс: кликаем через go — проще проверить заголовок через каталог
    pg.goto(U); pg.wait_for_timeout(1800)
    pg.evaluate("document.querySelector('#tabs [data-tab=\"catalog\"]').click()"); pg.wait_for_timeout(400)
    pg.evaluate("document.querySelector('[data-line]').click()"); pg.wait_for_timeout(600)
    print('  в каталоге есть новое имя:', pg.evaluate("document.body.innerText.includes('ТЕСТ-ОБНОВЛЕНИЕ')"))
    src=pg.evaluate("(()=>{const r=[...document.querySelectorAll('[data-item=\"pro:830\"] img, [data-item=\"pro:830\"]')];return r.length})()")
    ph=pg.evaluate("window.__kcGet('photos').then(x=>Object.keys(x||{}))")
    print('  скачанные фото:',ph)
    print('  ручная проверка ещё раз:'); pg.evaluate("document.querySelector('#tabs [data-tab=\"home\"]').click()"); pg.wait_for_timeout(300)
    pg.evaluate("document.querySelector('[data-ccheck]').click()"); pg.wait_for_timeout(1500); print('   ',pg.evaluate("document.getElementById('toast')?.innerText"))
    # 4 сбойная база: подкладываем базу, которая ломает запуск
    pg.evaluate("""window.__kcGet('content').then(c=>{c.cv='209912312359';c.data.lines[0].kits=[{}];return window.__kcSet('content',c)})"""); pg.wait_for_timeout(300)
    pg.reload(); pg.wait_for_timeout(3500)
    print('4 после сбойной базы:',shown(),'| bad =',pg.evaluate("localStorage.getItem('klapp-content-bad')"))
    # 5 вернуть встроенную
    pg.evaluate("window.__kcGet('content').then(c=>{c.cv='202610281959';c.data.lines[0].kits=[];return window.__kcSet('content',c)})"); pg.evaluate("localStorage.removeItem('klapp-content-bad')")
    pg.reload(); pg.wait_for_timeout(2000); print('5a снова загруженная:',shown())
    pg.evaluate("document.querySelector('[data-creset]').click()"); pg.wait_for_timeout(2500)
    print('5b после «Вернуть встроенную»:',shown())
    print('ошибки:',errs[:3])
    b.close()
