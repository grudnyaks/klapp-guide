"""4.64: кабинет по чек-листу Сергея — порядок главного экрана, «Пора напомнить» по клиенту, «Сегодня» свёрнуто,
«Мой месяц» в начале месяца, один вход в визит, анамнез из прошлого визита, набор и препараты в одном поле, без аппаратной диагностики.
Запуск: python3 tools/qa_cabhome.py URL tools/qa_seed.js"""
import sys, json, base64, datetime, tempfile, os
from playwright.sync_api import sync_playwright
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric.utils import decode_dss_signature
URL, SEED = sys.argv[1], open(sys.argv[2]).read()
ACC = json.dumps({'k': 's1', 'i': 'QA0001', 'n': 'Мария Петрова', 's': 'Клиника', 'd': '2026-11-01', 'e': '9999-12-31', 'st': 2, 'r': 'c', 'c': 'KP1.x.y', 't': '2026-11-01'})
NAV = "s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
READY = "()=>window.__klappAcc&&window.__klappCabHome&&document.querySelector('#tabs [data-tab]')"
DIAG = """()=>({history:history.state,mode:window.__klappAcc?__klappAcc.mode():'нет __klappAcc',main:(document.querySelector('#main')||{}).innerText||'',tabs:(document.querySelector('#tabs')||{}).innerText||'',cabHome:!!window.__klappCabHome,overlays:[...document.querySelectorAll('.fmtm,.celeb,#onb,#acc')].map(e=>e.id||e.className)})"""
fails = []
def ok(c, m, extra=''):
    print(('✓ ' if c else '✗ ') + m + ('' if c else '  ← ' + str(extra)[:300]))
    if not c: fails.append(m)
def start(p, fake=None, app_url=URL, access=ACC):
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 360, 'height': 1600})
    # Внешняя сеть заблокирована; при запуске по HTTP разрешён только локальный каталог приложения.
    base = app_url.rsplit('/', 1)[0] + '/' if app_url.startswith('http') else ''
    pg.route('http*://**', lambda r: r.continue_() if base and r.request.url.startswith(base) else r.abort())
    if fake: pg.add_init_script("(()=>{const T=new Date('%s').getTime(),R=Date,o=R.now();class D extends R{constructor(...a){super(...(a.length?a:[T+(R.now()-o)]));}static now(){return T+(R.now()-o);}};window.Date=D;})()" % fake)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(app_url); pg.wait_for_timeout(800); pg.evaluate(SEED)
    # Дата курса относительная: блок «Пора пригласить» не должен исчезать с возрастом общего QA-сидера.
    pg.evaluate("""()=>{const C=JSON.parse(localStorage.getItem('klapp-cab-v1')),c=C.clients.find(x=>x.id==='c2'),d=new Date();d.setDate(d.getDate()-8);c.visits[0].date=d.toISOString().slice(0,10);localStorage.setItem('klapp-cab-v1',JSON.stringify(C));}""")
    pg.evaluate(f"localStorage.setItem('klapp-acc',{json.dumps(access)});localStorage.setItem('klapp-stat',JSON.stringify({{ok:0}}));localStorage.setItem('klapp-onb','\"9.9\"');localStorage.setItem('klapp-seen-ver','\"9.9\"')"); pg.reload(); pg.wait_for_function(READY, timeout=15000)
    pg.evaluate("()=>document.querySelectorAll('.fmtm,.celeb,#onb').forEach(e=>e.remove())")
    return b, pg, errs

def reveal(pg, selector):
    pg.locator(selector).evaluate("d=>d.open=true")

# Закрытый блок куратора проверяем с настоящей подписью временным тестовым ключом, не меняя рабочий код.
def curator_fixture():
    assert URL.startswith('file://'), 'Для проверки куратора нужен file:// URL собранного приложения'
    key=ec.generate_private_key(ec.SECP256R1()); pub=key.public_key().public_numbers()
    b64=lambda b:base64.urlsafe_b64encode(b).rstrip(b'=').decode()
    payload={'v':1,'k':'s1','i':'QACUR98','n':'Куратор QA','s':'','d':datetime.date.today().isoformat(),'e':'9999-12-31','r':'k'}
    body=b64(json.dumps(payload,ensure_ascii=False,separators=(',',':')).encode())
    r,s=decode_dss_signature(key.sign(('KP1.'+body).encode(),ec.ECDSA(hashes.SHA256())))
    code='KP1.'+body+'.'+b64(r.to_bytes(32,'big')+s.to_bytes(32,'big'))
    html=open(URL[7:],encoding='utf-8').read(); mark="const ACC_KEYS={s1:{x:'"; i=html.index(mark); j=html.index('}}',i)
    html=html[:i]+"const ACC_KEYS={s1:{x:'%s',y:'%s'}}"%(b64(pub.x.to_bytes(32,'big')),b64(pub.y.to_bytes(32,'big')))+html[j+2:]
    path=os.path.join(tempfile.mkdtemp(),'cabhome-curator.html');open(path,'w',encoding='utf-8').write(html)
    return 'file://'+path,json.dumps(dict(payload,c=code,t=datetime.date.today().isoformat()),ensure_ascii=False)
CURATOR_URL,CURATOR_ACC=curator_fixture()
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
    ok(first.locator('[data-rebuy]').count() >= 1 and first.locator('[data-pedit]').count() == 0 and first.locator('[data-oq]').count() == 0, 'на виду только «Написать» и «Повторная покупка»')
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
    # 4.95: своё средство прямо из визита, индивидуальные подпись и инструкция, автоматический чек-ап.
    pg.click('[data-vstep="3"]'); pg.wait_for_timeout(300); reveal(pg,'#vnxw')
    ok(pg.get_attribute('[data-vnd="2"]','aria-pressed')=='true' and 'Автоматически: через 2 дня' in pg.inner_text('#vnxw').replace('\xa0',' '), 'после обычной процедуры автоматически выбран чек-ап через 2 дня',pg.inner_text('#vnxw'))
    pg.click('[data-ccnew]'); pg.wait_for_timeout(200); pg.click('[data-ccsave]'); pg.wait_for_timeout(150)
    ok(pg.locator('#cc-name').count()==1, 'своё средство: название обязательно')
    pg.fill('#cc-name','Регенерирующий крем QA'); pg.fill('#cc-brand','Другой бренд QA'); pg.fill('#cc-label','Для восстановления после процедуры QA'); pg.fill('#cc-how','Наносить тонким слоем утром и вечером QA'); pg.select_option('#cc-fpd','2'); pg.click('[data-ccsave]'); pg.wait_for_timeout(400)
    custom=pg.evaluate("""async()=>{const c=JSON.parse(localStorage.getItem('klapp-cab-v1')).clients.find(x=>x.id==='c1'),pl=c.plans[c.plans.length-1],m=JSON.parse(localStorage.getItem('klapp-my-v1')).find(x=>x.id===pl.item),sh=await __klappSheet('care','c1'),row=__klappCliExp.tables().P.find(r=>r[1].includes('Регенерирующий крем QA'));window.__qaPlan=pl.id;return {pl,m,txt:sh.text,url:sh.url,row};}""")
    ok(custom['m'] and custom['m']['use']=='home' and custom['pl']['label'].endswith('QA') and custom['pl']['how'].endswith('QA'), 'своё средство сохранено в MY и назначении с подписью и инструкцией',custom)
    ok('Для восстановления после процедуры QA' in custom['txt'] and 'Наносить тонким слоем утром и вечером QA' in custom['txt'], 'подпись и инструкция в текстовом назначении',custom['txt'])
    ok(custom['url'].startswith('data:image/jpeg') and len(custom['url'])>1000, 'PNG/JPEG-бланк назначения формируется с новыми данными',custom['url'][:80])
    ok(custom['row'][-2:]==['Для восстановления после процедуры QA','Наносить тонким слоем утром и вечером QA'], 'подпись и инструкция в Excel-выгрузке',custom['row'])
    pg.locator('[data-vsave]:not([data-vsend])').click(); pg.wait_for_timeout(400)
    saved=pg.evaluate("""async()=>{const v=JSON.parse(localStorage.getItem('klapp-cab-v1')).clients.find(x=>x.id==='c1').visits.at(-1),sh=await __klappSheet('visit','c1',v.id);window.__qaVisit=v.id;return {nx:v.nx,text:sh.text,url:sh.url};}""")
    ok(saved['nx'] and saved['nx']['k']=='check' and saved['nx']['d']==2 and saved['nx']['auto']==1, 'чек-ап через 2 дня сохранён в визите',saved['nx'])
    ok(pg.evaluate("()=>localStorage.getItem('klapp-visit-draft-v1')") is None, 'после сохранения подробного визита черновик очищен')
    ok('Дистанционный чек-ап' in saved['text'] and 'Для восстановления после процедуры QA' in saved['text'] and 'Наносить тонким слоем утром и вечером QA' in saved['text'], 'подпись, инструкция и дистанционный чек-ап в итогах визита',saved['text'])
    ok(saved['url'].startswith('data:image/jpeg') and len(saved['url'])>1000, 'PNG/JPEG-бланк итогов визита формируется',saved['url'][:80])
    def botox_open():
        pg.evaluate(NAV, {'tab':'cab','view':'cvisit','cid':'c1'}); pg.wait_for_timeout(300)
        pg.click('[data-vstep="2"]'); pg.wait_for_timeout(200); reveal(pg,'.vsec > .vdrop'); pg.click('[data-oproc="Ботулинотерапия"]'); pg.wait_for_timeout(150); pg.click('[data-vstep="3"]'); pg.wait_for_timeout(250); reveal(pg,'#vnxw')
    botox_open()
    ok(pg.get_attribute('[data-vnd="14"]','aria-pressed')=='true' and 'ботулинотерапии' in pg.inner_text('#vnxw'), 'после ботулинотерапии автоматически выбраны 14 дней',pg.inner_text('#vnxw'))
    pg.click('[data-vstep="2"]'); pg.wait_for_timeout(150); reveal(pg,'.vsec > .vdrop'); pg.click('[data-oproc="Ботулинотерапия"]'); pg.click('[data-oproc="Биоревитализация"]'); pg.click('[data-vstep="3"]'); pg.wait_for_timeout(250)
    ok(pg.get_attribute('[data-vnd="2"]','aria-pressed')=='true', 'автоматический срок пересчитывается при смене процедуры')
    pg.click('[data-vstep="2"]'); pg.wait_for_timeout(150); reveal(pg,'.vsec > .vdrop'); pg.click('[data-oproc="Биоревитализация"]'); pg.click('[data-oproc="Ботулинотерапия"]'); pg.click('[data-vstep="3"]'); pg.wait_for_timeout(200); pg.locator('[data-vsave]:not([data-vsend])').click(); pg.wait_for_timeout(350)
    ok(pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-cab-v1')).clients.find(x=>x.id==='c1').visits.at(-1).nx.d")==14, 'автоматические 14 дней сохраняются')
    botox_open(); pg.click('[data-vnd="21"]'); pg.wait_for_timeout(150); pg.click('[data-vstep="2"]'); pg.wait_for_timeout(150); reveal(pg,'.vsec > .vdrop'); pg.click('[data-oproc="Биоревитализация"]'); pg.click('[data-vstep="3"]'); pg.wait_for_timeout(250); reveal(pg,'#vnxw')
    ok(pg.get_attribute('[data-vnd="21"]','aria-pressed')=='true' and 'Автоматически:' not in pg.inner_text('#vnxw'), 'ручной срок не перезаписывается при смене процедур',pg.inner_text('#vnxw'))
    pg.locator('[data-vsave]:not([data-vsend])').click(); pg.wait_for_timeout(350)
    manual=pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-cab-v1')).clients.find(x=>x.id==='c1').visits.at(-1).nx")
    ok(manual['d']==21 and manual['auto']==0, 'ручной следующий визит сохранён без флага автоматики',manual)
    pg.evaluate(NAV, {'tab':'cab','view':'cvisit','cid':'c1'}); pg.wait_for_timeout(250); pg.click('[data-vstep="2"]'); pg.wait_for_timeout(150); pg.click('[data-vstep="3"]'); pg.wait_for_timeout(250); reveal(pg,'#vnxw')
    ok(pg.get_attribute('[data-vnd="2"]','aria-pressed')=='false' and pg.get_attribute('[data-vnd="14"]','aria-pressed')=='false' and 'Автоматически:' not in pg.inner_text('#vnxw'), 'без выполненной процедуры автоматический срок не создаётся')
    # 4.97: подробный черновик переживает перезапуск и осознанно удаляется без нового визита.
    pg.click('[data-vstep="2"]');pg.wait_for_timeout(150);pg.fill('#v-note','Подробный черновик QA');pg.wait_for_timeout(250)
    before_draft=pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-cab-v1')).clients.find(x=>x.id==='c1').visits.length")
    stored=pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-visit-draft-v1'))")
    ok(stored and stored['cid']=='c1' and not stored['quick'] and stored['data']['note']=='Подробный черновик QA','подробный черновик сохраняется локально по мере заполнения',stored)
    pg.reload();pg.wait_for_function(READY,timeout=15000);pg.evaluate(NAV,{'tab':'cab','view':'cvisit','cid':'c1'});pg.wait_for_timeout(350)
    ok(pg.locator('#v-note').count()==1 and pg.input_value('#v-note')=='Подробный черновик QA','подробный черновик восстановлен после перезапуска на том же шаге')
    ok(pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-cab-v1')).clients.find(x=>x.id==='c1').visits.length")==before_draft,'восстановление черновика не создаёт визит')
    pg.click('[data-vdraftdel]');pg.wait_for_timeout(150);pg.locator('[data-vdraftdelok]').click();pg.wait_for_timeout(300)
    ok(pg.evaluate("()=>localStorage.getItem('klapp-visit-draft-v1')") is None and pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-cab-v1')).clients.find(x=>x.id==='c1').visits.length")==before_draft,'осознанное удаление очищает черновик без сохранения визита')
    # Быстрый повтор: восстановление, одно сохранение без дубля и очистка.
    pg.evaluate(NAV, {'tab':'cab','view':'cquick','cid':'c1'});pg.wait_for_timeout(300);pg.fill('#v-note','Быстрый черновик QA');pg.wait_for_timeout(250)
    quick_stored=pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-visit-draft-v1'))")
    ok(quick_stored and quick_stored['quick'] and quick_stored['data']['note']=='Быстрый черновик QA','быстрый черновик хранится со своим типом сценария',quick_stored)
    pg.reload();pg.wait_for_function(READY,timeout=15000);pg.evaluate(NAV,{'tab':'cab','view':'cquick','cid':'c1'});pg.wait_for_timeout(350)
    ok(pg.input_value('#v-note')=='Быстрый черновик QA','быстрый черновик восстановлен после перезапуска')
    pg.locator('[data-vsave]:not([data-vsend])').click(); pg.wait_for_timeout(400)
    quick=pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-cab-v1')).clients.find(x=>x.id==='c1').visits.at(-1).nx")
    ok(quick and quick['k']=='check' and quick['d']==14 and quick['auto']==1, 'быстрый повторный визит тоже создаёт чек-ап через 14 дней',quick)
    ok(pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-cab-v1')).clients.find(x=>x.id==='c1').visits.length")==before_draft+1 and pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-cab-v1')).clients.find(x=>x.id==='c1').visits.at(-1).note")=='Быстрый черновик QA','восстановленный быстрый визит сохранён ровно один раз')
    ok(pg.evaluate("()=>localStorage.getItem('klapp-visit-draft-v1')") is None,'после сохранения быстрого визита черновик очищен')
    pg.reload();pg.wait_for_function(READY,timeout=15000);pg.evaluate(NAV,{'tab':'cab','view':'cquick','cid':'c1'});pg.wait_for_timeout(300)
    ok(pg.input_value('#v-note')=='','сохранённый быстрый визит не восстанавливается повторно как черновик')
    ok(not errs, 'без ошибок JS', errs); b.close()
    # 4.98: нейтральный блок «Как говорить с клиентом» не создаёт горизонтальную прокрутку.
    b, pg, errs = start(p, app_url=CURATOR_URL, access=CURATOR_ACC)
    ok(pg.evaluate("()=>__klappAcc.role()")=='k', 'тестовый доступ куратора принят')
    pg.evaluate(NAV, {'tab':'cab','view':'cclient','id':'c1'}); pg.wait_for_timeout(400)
    ok(pg.locator('.grp', has_text='Как говорить с клиентом').count()==1 and 'Как с ней говорить' not in pg.inner_text('#main'), 'нейтральный заголовок «Как говорить с клиентом»')
    ok(pg.locator('.skl-pt button').count()==4, 'в карте четыре компактные кнопки стиля общения')
    for width, zoom in [(320,1),(360,1.25),(360,1.4),(390,1.4)]:
        pg.set_viewport_size({'width':width,'height':1000})
        pg.evaluate("z=>localStorage.setItem('klapp-fs',JSON.stringify({z}))", zoom)
        pg.reload(); pg.wait_for_function(READY, timeout=15000)
        pg.evaluate(NAV, {'tab':'cab','view':'cclient','id':'c1'}); pg.wait_for_timeout(350)
        size=pg.evaluate("""()=>{const m=document.querySelector('#main'),g=document.querySelector('.skl-pt'),de=document.scrollingElement,B=[...g.querySelectorAll('button')].map(b=>{const r=b.getBoundingClientRect();return {l:r.left,r:r.right,w:r.width,h:r.height}}),r=g.getBoundingClientRect();return {vw:innerWidth,doc:de.scrollWidth,main:m.scrollWidth,client:m.clientWidth,grid:getComputedStyle(g).display,left:r.left,right:r.right,B}}""")
        ok(size['doc']<=width+1 and size['main']<=size['client']+1 and size['left']>=0 and size['right']<=width+1 and all(x['l']>=0 and x['r']<=width+1 and x['w']>50 and x['h']<70 for x in size['B']), f'карта без горизонтального сдвига: {width}px, шрифт ×{zoom}', size)
    ok(not errs, 'без ошибок JS при проверке адаптивности карты', errs); b.close()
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
