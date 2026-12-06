"""Пробный код (pr), «Запросить код», только техническая статистика без метки устройства.
Запуск: python3 tools/qa_block5.py URL"""
import sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'qa_mgr.py')).read()
_a = sys.argv[:]; exec(_src[:_src.index('with sync_playwright() as p:')]); sys.argv = _a
def pcode(days, i='PRB001', n='Мария Пробная', pr=1):
    pl = {'v': 1, 'k': 's1', 'i': i, 'n': n, 's': 'Салон', 'd': TODAY.isoformat(), 'e': D(days)}
    if pr: pl['pr'] = 1
    p = B(json.dumps(pl, ensure_ascii=False, separators=(',', ':')).encode())
    r, s_ = decode_dss_signature(KEY.sign(('KP1.' + p).encode(), ec.ECDSA(hashes.SHA256())))
    return f'KP1.{p}.{B(r.to_bytes(32, "big") + s_.to_bytes(32, "big"))}'
def clean(pg): pg.evaluate("()=>{['onb','acc','fmtm','accw'].forEach(i=>{const e=document.getElementById(i);if(e)e.remove();});}")
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844})
    pg.route('http*://**', lambda r: r.abort())   # статистика и внешние ссылки наружу не уходят
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    # 1. экран кода: кнопка «Запросить код» → Telegram, назад
    fresh(pg, "()=>localStorage.setItem('klapp-stat',JSON.stringify({ok:1}))"); pg.click('[data-accterms]'); pg.wait_for_timeout(400)
    chk('на экране кода есть «Запросить код»', pg.locator('#acc [data-accreq]').count() == 1)
    pg.click('#acc [data-accreq]'); pg.wait_for_timeout(300)
    t = pg.inner_text('#acc')
    chk('экран запроса: Telegram @gru_s и шаблон', '@gru_s' in t and 'Прошу код доступа' in t, t[:200])
    chk('ссылка Telegram', pg.get_attribute('[data-accreqtg]', 'href') == 'https://t.me/gru_s')
    import json as _j
    _m = (_j.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data3.json'))).get('req') or {}).get('mail', '')
    chk('кнопка почты есть, только если адрес задан в базе', pg.locator('[data-accreqm]').count() == (1 if _m else 0))
    pg.click('[data-accreqx]'); pg.wait_for_timeout(300)
    chk('«Назад» возвращает к вводу кода', pg.locator('#acccode').count() == 1)
    # 2. пробный код на 3 дня: всё открыто, плашка на главной
    e = enter(pg, pcode(3)); clean(pg); pg.wait_for_timeout(300)
    chk('пробный код принят, полный доступ', pg.evaluate("()=>__klappAcc.mode()") == 'full' and pg.evaluate("()=>__klappAcc.get().pr") == 1, e)
    pg.click('[data-tab="home"]'); pg.wait_for_timeout(500)
    t = T_(pg, '#main')
    chk('плашка «Пробный доступ · ещё 3 дня»', 'пробный доступ · ещё 3 дня' in t, t[:300])
    chk('в плашке кнопка «Запросить код»', pg.locator('.accbn [data-accreq]').count() == 1)
    pg.click('.accbn [data-accreq]'); pg.wait_for_timeout(300)
    chk('из плашки открывается запрос кода', '@gru_s' in pg.inner_text('#acc'))
    pg.click('[data-accreqx]'); pg.wait_for_timeout(400)
    # 3. техническая статистика: прежняя очередь и метка стираются, рабочие события не принимаются
    pg.evaluate("()=>{localStorage.setItem('kpdev','AB12C');localStorage.setItem('klapp-stat-schema','1');localStorage.setItem('klapp-statq',JSON.stringify([['2026-12-06T00:00:00.000Z','тест','Имя · 100%'],['2026-12-06T00:00:01.000Z','заказ','5 поз.']]));}")
    pg.reload(); pg.wait_for_timeout(1400)
    pl = pg.evaluate("()=>__klappStat.pl()")
    chk('платформа без метки устройства', ' · ' not in pl and pg.evaluate("()=>localStorage.getItem('kpdev')") is None, pl)
    chk('старая очередь с рабочими событиями очищена', pg.evaluate("()=>__klappStat.q().length") == 0 and pg.evaluate("()=>localStorage.getItem('klapp-stat-schema')") == '2')
    pg.evaluate("()=>{__klappStat.ev('тест','Секрет · 100%');__klappStat.ev('сессия',42);__klappStat.ev('сбой','произвольный текст');}")
    chk('принята только длительность сессии', pg.evaluate("()=>__klappStat.q().filter(e=>e[1]!=='запуск').map(e=>[e[1],e[2]])") == [['сессия','42']])
    chk('текст согласия без прежней метки', 'только техническую статистику' in pg.evaluate("()=>__klappStat.txt()") and 'служебная отметка устройства' not in pg.evaluate("()=>__klappStat.txt()"))
    # 4. последний день и конец пробного
    fresh(pg, "()=>localStorage.setItem('klapp-stat',JSON.stringify({ok:1}))"); pg.click('[data-accterms]'); pg.wait_for_timeout(400)
    enter(pg, pcode(0, i='PRB002')); clean(pg); pg.click('[data-tab="home"]'); pg.wait_for_timeout(500)
    chk('последний день — предупреждение', 'последний день' in T_(pg, '#main'))
    fresh(pg, "()=>localStorage.setItem('klapp-stat',JSON.stringify({ok:1}))"); pg.click('[data-accterms]'); pg.wait_for_timeout(400)
    enter(pg, pcode(-1, i='PRB003'))
    t = pg.inner_text('#acc') if pg.locator('#acc').count() else ''
    chk('просроченный пробный: без переходного месяца', pg.evaluate("()=>__klappAcc.mode()") == 'demo')
    # 5. обычный код — без пометки «пробный»
    fresh(pg, "()=>localStorage.setItem('klapp-stat',JSON.stringify({ok:1}))"); pg.click('[data-accterms]'); pg.wait_for_timeout(400)
    enter(pg, pcode(90, i='PRB004', pr=0)); clean(pg); pg.click('[data-tab="home"]'); pg.wait_for_timeout(500)
    chk('обычный код — без плашки пробного', 'пробный доступ' not in T_(pg, '#main'))
    chk('без ошибок JS', not errs, errs)
    b.close()
print('ИТОГ:', 'всё хорошо' if not bad else 'ошибок: %d' % len(bad)); sys.exit(1 if bad else 0)
