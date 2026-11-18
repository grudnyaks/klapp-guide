"""4.52: кабинет — «Сегодня», «давно не были», уход → «Мой заказ», быстрая запись с телефоном.
Запуск: python3 tools/qa_today.py file:///…/klapp-guide.html tools/qa_seed.js"""
import sys, json
import os as _o; sys.path.insert(0, _o.path.dirname(__file__)); import qa_nbsp  # noqa
from playwright.sync_api import sync_playwright
U, SEED = sys.argv[1], sys.argv[2]
NAV = "s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
bad = []
def chk(n, ok, x=''):
    print(('✓ ' if ok else '✗ ') + n + (f' — {x}' if x and not ok else ''))
    if not ok: bad.append(n)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
    pg.add_init_script(path=SEED); pg.goto(U); pg.wait_for_timeout(1500)
    pg.evaluate("()=>document.querySelectorAll('.fmtm,#onb,#acc,#intro').forEach(e=>e.remove())")
    # клиентка, которая давно не была: два визита с интервалом 30 дней, последний — 70 дней назад (дописываем после демо-данных)
    pg.add_init_script("""(()=>{const d=n=>{const x=new Date();x.setDate(x.getDate()-n);return x.toISOString().slice(0,10)};
      const c=JSON.parse(localStorage.getItem('klapp-cab-v1')||'{"clients":[]}');if(!c.clients.some(x=>x.id==='qlap'))c.clients.push({id:'qlap',name:'Ольга Давняя',phone:'+79001112233',created:d(120),visits:[{id:'v1',date:d(100)},{id:'v2',date:d(70)}],plans:[]});
      localStorage.setItem('klapp-cab-v1',JSON.stringify(c));})()""")
    pg.reload(); pg.wait_for_timeout(1300); pg.evaluate("()=>document.querySelectorAll('.fmtm,#onb,#acc,#intro').forEach(e=>e.remove())")
    lap = pg.evaluate("()=>__klappToday.lapsed()")
    chk('«давно не были» находит клиентку', any(x['id'] == 'qlap' and x['days'] == 70 for x in lap), lap)
    pg.evaluate(NAV, {'tab': 'cab', 'view': 'cab'}); pg.wait_for_timeout(700)
    chk('в кабинете есть блок «Сегодня»', pg.locator('.tdy').count() == 1)
    chk('в «Сегодня» — приглашение «Ольга Давняя»', 'ольга давняя' in pg.inner_text('.tdy').lower() and pg.locator('.tdy [data-crmmsg="qlap|back|"]').count() == 1)
    pg.click('.tdy [data-crmmsg="qlap|back|"]'); pg.wait_for_timeout(400)
    chk('окно «Пригласить снова» с текстом', pg.locator('#fmtm').count() == 1 and 'пригласить снова' in pg.inner_text('#fmtm').lower() and 'ольга' in pg.input_value('#crmtxt').lower())
    pg.evaluate("()=>document.querySelectorAll('.fmtm').forEach(e=>e.remove())")
    # быстрая запись с телефоном
    pg.fill('#cqname', 'Тест Быстрая'); pg.fill('#cqphone', '+7 900 000-00-01'); pg.click('[data-cqadd]'); pg.wait_for_timeout(600)
    c = pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-cab-v1')).clients.find(x=>x.name==='Тест Быстрая')")
    chk('быстрая запись сохраняет телефон', c and c['phone'] == '+7 900 000-00-01', c)
    # напоминание о средстве → «Мой заказ»
    pl = pg.evaluate("()=>{const C=JSON.parse(localStorage.getItem('klapp-cab-v1')).clients;for(const c of C)for(const p of (c.plans||[]))if(p.status==='active')return c.id+'|remind|'+p.id;return ''}")
    if pl:
        pg.evaluate(NAV, {'tab': 'cab', 'view': 'cab'}); pg.wait_for_timeout(500)
        pg.evaluate("r=>{const b=document.createElement('button');b.dataset.crmmsg=r;document.querySelector('#main').appendChild(b);b.click();}", pl); pg.wait_for_timeout(400)
        n0 = pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-order-v1')||'{\"items\":[]}').items.reduce((a,x)=>a+x.qty,0)")
        has = pg.locator('#fmtm [data-tdyord]').count() == 1
        if has: pg.click('#fmtm [data-tdyord]'); pg.wait_for_timeout(300)
        n1 = pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-order-v1')||'{\"items\":[]}').items.reduce((a,x)=>a+x.qty,0)")
        oos = pg.evaluate("()=>{const b=document.querySelector('#fmtm [data-tdyord]');return b?b.textContent:''}")
        chk('напоминание: кнопка «в Мой заказ» добавляет позицию (или нет на складе)', has and (n1 == n0 + 1 or 'склад' in str(oos)), (has, n0, n1))
    chk('копия: данные собираются', pg.evaluate("()=>__klappToday.payload()") > 500)
    chk('без ошибок JS', not errs, errs[:2])
    b.close()
print('ИТОГ:', 'всё чисто' if not bad else f'{len(bad)} проблем'); sys.exit(1 if bad else 0)
