"""4.12: проверка доступа по коду (условия, код, пробный режим, переходный период, срок, стоп-лист, подделка).
Ключи — одноразовые, создаются здесь же: в копию приложения подставляется тестовый открытый ключ.
Запуск: python3 tools/qa_access.py file:///…/klapp-guide.html"""
import sys, json, base64, re, datetime, tempfile, os
import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import qa_nbsp  # noqa
from playwright.sync_api import sync_playwright
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric.utils import decode_dss_signature

U = sys.argv[1]
SRC = U[len('file://'):] if U.startswith('file://') else U
B = lambda b: base64.urlsafe_b64encode(b).rstrip(b'=').decode()
KEY = ec.generate_private_key(ec.SECP256R1()); OTHER = ec.generate_private_key(ec.SECP256R1())
pn = KEY.public_key().public_numbers()
TODAY = datetime.date.today()
D = lambda n: (TODAY + datetime.timedelta(days=n)).isoformat()

def code(i='T3ST01', n='Иванова Анна', s='Салон «Тест»', e=None, k='s1', key=KEY, st=None, o=None, tr=None, ml=None):
    pl = {'v': 1, 'k': k, 'i': i, 'n': n, 's': s, 'd': TODAY.isoformat(), 'e': e or D(90)}
    if st: pl['st'] = st
    if o: pl['o'] = o
    if tr: pl['tr'] = 1
    if ml: pl['ml'] = ml
    p = B(json.dumps(pl, ensure_ascii=False, separators=(',', ':')).encode())
    r, s_ = decode_dss_signature(key.sign(('KP1.' + p).encode(), ec.ECDSA(hashes.SHA256())))
    return f'KP1.{p}.{B(r.to_bytes(32, "big") + s_.to_bytes(32, "big"))}'

h = open(SRC, encoding='utf-8').read()
a = "const ACC_KEYS={s1:{x:'"; i0 = h.index(a); i1 = h.index('}}', i0)
h = h[:i0] + "const ACC_KEYS={s1:{x:'%s',y:'%s'}}" % (B(pn.x.to_bytes(32, 'big')), B(pn.y.to_bytes(32, 'big'))) + h[i1 + 2:]
h = h.replace("const ACC_REV=new Set(((D&&D.revoked)||[]).map(String));", "const ACC_REV=new Set(((D&&D.revoked)||[]).map(String).concat(['REV001']));", 1)
assert 'REV001' in h
# 4.27: тестовый приёмник статистики (запросы перехватываются, наружу не уходят)
import re as _re
h, _nst = _re.subn(r'"stats":\{"url":"[^"]*"\}', '"stats":{"url":"https://script.google.com/macros/s/QA/exec"}', h, count=1)
assert _nst == 1
# В рабочей сборке лояльность скрыта. Включаем её только во временной копии,
# чтобы продолжить проверять подписанные ступени, подписи и внутреннюю механику.
assert 'const LOYALTY_UI=false;' in h, 'production-сборка должна скрывать программу лояльности'
h = h.replace('const LOYALTY_UI=false;', 'const LOYALTY_UI=true;', 1)
tmp = os.path.join(tempfile.mkdtemp(), 'acc.html'); open(tmp, 'w', encoding='utf-8').write(h)
T = 'file://' + tmp

bad = []
def chk(name, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + name + (f' — {extra}' if extra and not ok else ''))
    if not ok: bad.append(name)

def fresh(pg, pre=None):
    pg.goto(T); pg.evaluate('()=>localStorage.clear()')
    if pre: pg.evaluate(pre)
    pg.reload(); pg.wait_for_timeout(1400)

ACCW = []
STATQ = [False]
def enter(pg, text):
    pg.fill('#acccode', text); pg.wait_for_timeout(900)   # код в тексте → проверка сама, без кнопки
    if pg.is_visible('[data-accok]') and not pg.evaluate("()=>(document.getElementById('accerr')||{}).textContent"):
        pg.click('[data-accok]'); pg.wait_for_timeout(700)
    pg.wait_for_timeout(300)
    if pg.locator('#accw').count():   # 4.39: предупреждение «код — только ваш»
        ACCW.append(pg.evaluate("()=>document.querySelector('#accw [data-accw]').disabled"))
        pg.evaluate("()=>{const b=document.querySelector('#accw [data-accw]');b.disabled=false;b.click();}"); pg.wait_for_timeout(800)
    if not STATQ[0]: pg.evaluate("()=>{if(!localStorage.getItem('klapp-stat'))localStorage.setItem('klapp-stat',JSON.stringify({ok:0}))}")
    return pg.evaluate("()=>{const e=document.getElementById('accerr');return e?e.textContent:''}")

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844}); pg.add_init_script('window.__qaSgAll=1')
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    # 1. новый телефон: условия → код → пробный режим
    fresh(pg)
    chk('новый телефон: сначала условия', pg.is_visible('#acc [data-accterms]'))
    pg.click('[data-accterms]'); pg.wait_for_timeout(500)
    chk('после условий — экран кода', pg.is_visible('#acccode'))
    pg.click('[data-acclater]'); pg.wait_for_timeout(500)
    chk('пробный режим', pg.evaluate("()=>__klappAcc.mode()") == 'demo')
    chk('главная в пробном режиме — страница «Пробный режим»', pg.is_visible('.acclock'))
    pg.click('[data-tab="cab"]'); pg.wait_for_timeout(400)
    chk('кабинет закрыт', pg.is_visible('.acclock'))
    pg.click('[data-tab="catalog"]'); pg.wait_for_timeout(400)
    chk('каталог открыт', not pg.is_visible('.acclock') and pg.locator('[data-line]').count() > 3)
    pg.locator('[data-line]').first.click(); pg.wait_for_timeout(400)
    pg.locator('[data-item]').first.click(); pg.wait_for_timeout(500)
    chk('карточка препарата открывается', pg.evaluate("()=>history.state&&history.state.view") == 'item')
    # 4.15.5: состав INCI, активы и энциклопедия — только по коду
    chk('пробный режим: состав INCI закрыт', pg.locator('details.incibox').count() == 0 and pg.locator('.incibox.acclk').count() >= 1)
    gl = pg.locator('main [data-g], main [data-c]')
    if gl.count():
        gl.first.click(); pg.wait_for_timeout(300)
        chk('пробный режим: тап по активу → «Доступно по коду»', pg.is_visible('.accm') and pg.evaluate("()=>history.state.view") == 'item')
        pg.evaluate("()=>document.querySelectorAll('.fmtm').forEach(e=>e.remove())")
    pg.evaluate("s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}", {'tab': 'catalog', 'view': 'gitem', 'id': 'x'}); pg.wait_for_timeout(300)
    chk('пробный режим: энциклопедия по адресу закрыта', pg.is_visible('.acclock'))
    pg.evaluate("s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}", {'tab': 'catalog', 'view': 'catalog', 'cs': 'inci'}); pg.wait_for_timeout(300)
    chk('пробный режим: вкладка «Состав INCI» показывает линии', pg.locator('[data-line]').count() > 3)
    pg.locator('[data-cs="act"]').click(); pg.wait_for_timeout(300)
    chk('пробный режим: «Активы» → «Доступно по коду»', pg.is_visible('.accm'))
    pg.evaluate("()=>document.querySelectorAll('.fmtm').forEach(e=>e.remove())")
    pg.locator('[data-line]').first.click(); pg.wait_for_timeout(400); pg.locator('[data-item]').first.click(); pg.wait_for_timeout(500)
    n0 = pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-order-v1')||'{\"items\":[]}').items.length")
    ob = pg.locator('[data-oq]')
    if ob.count():
        ob.first.click(); pg.wait_for_timeout(300)
        chk('«В заказ» закрыто окном «Доступно по коду»', pg.is_visible('.accm'))
        n1 = pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-order-v1')||'{\"items\":[]}').items.length")
        chk('заказ не изменился', n0 == n1)
        pg.click('.accm [data-fmt="x"]'); pg.wait_for_timeout(300)
    fv = pg.locator('[data-fav]')
    if fv.count():
        fv.first.click(); pg.wait_for_timeout(300); chk('избранное закрыто', pg.is_visible('.accm'))
        pg.click('.accm [data-fmt="x"]'); pg.wait_for_timeout(300)
    # 2. коды: мусор, чужой ключ, просрочен, отключён, верный
    pg.click('[data-tab="catalog"]'); pg.wait_for_timeout(400); pg.click('[data-open="settings"]'); pg.wait_for_timeout(400)
    chk('настройки в пробном режиме — урезанные', pg.is_visible('.accst') and not pg.is_visible('#setname'))
    pg.click('button[data-accgo]'); pg.wait_for_timeout(400)
    chk('мусор не принимается', 'не найден' in enter(pg, 'привет'))
    chk('подделка (чужой ключ) не принимается', 'не подходит' in enter(pg, code(key=OTHER)))
    t = code(); t2 = t[:-3] + ('AAA' if t[-3:] != 'AAA' else 'BBB')
    chk('испорченная подпись не принимается', 'не подходит' in enter(pg, t2))
    chk('просроченный не принимается', 'закончился' in enter(pg, code(e=D(-1))))
    chk('отключённый не принимается', 'отключён' in enter(pg, code(i='REV001')))
    msg = 'Здравствуйте, Анна!\nВаш код доступа к KLAPP Pro:\n' + code() + '\nСсылка: https://example.com/apk'
    e = enter(pg, msg)
    chk('верный код из целого сообщения принимается', e == '' and pg.evaluate("()=>__klappAcc.mode()") == 'full', e)
    pg.wait_for_timeout(600)
    if pg.is_visible('#onb'): pg.click('[data-onbskip]'); pg.wait_for_timeout(300); pg.locator('[data-onbgo]').first.click(); pg.wait_for_timeout(500)
    pg.click('[data-tab="cab"]'); pg.wait_for_timeout(400)
    chk('после кода кабинет открыт', not pg.is_visible('.acclock'))
    chk('подпись «Доступ: имя · №» есть', 'Иванова Анна' in pg.evaluate("()=>__klappAcc.tag()") and '№T3ST01' in pg.evaluate("()=>__klappAcc.tag()"))
    pg.reload(); pg.wait_for_timeout(1400)
    chk('после перезапуска доступ сохраняется', pg.evaluate("()=>__klappAcc.mode()") == 'full')
    # 3. перевод даты назад не продлевает срок
    pg.evaluate("e=>{const a=JSON.parse(localStorage.getItem('klapp-acc'));localStorage.setItem('klapp-maxd',JSON.stringify(e));}", D(200))
    pg.reload(); pg.wait_for_timeout(1400)
    chk('дата «из будущего» в памяти: срок истёк → пробный режим', pg.evaluate("()=>__klappAcc.mode()") == 'demo')
    # 4. правка памяти вручную (чужой код) — сбрасывается проверкой при запуске
    fresh(pg, "()=>{localStorage.setItem('klapp-terms','1');localStorage.setItem('klapp-acc',JSON.stringify({c:%s,k:'s1',i:'X',n:'Взлом',s:'',e:'2099-01-01'}));}" % json.dumps(code(key=OTHER)))
    pg.wait_for_timeout(500)
    chk('поддельная запись в памяти сброшена', pg.evaluate("()=>__klappAcc.mode()") != 'full')
    # 5. уже пользовался до 4.12 → переходный период
    fresh(pg, "()=>{localStorage.setItem('klapp-onb','\"3.9\"');localStorage.setItem('klapp-cab-v1',JSON.stringify({clients:[],nids:[]}));}")
    if pg.is_visible('[data-accterms]'): pg.click('[data-accterms]'); pg.wait_for_timeout(500)
    chk('старый пользователь: переходный период', pg.evaluate("()=>__klappAcc.mode()") == 'grace')
    chk('старому пользователю экран кода не навязывается', not pg.is_visible('#acccode'))
    chk('на главной плашка «Нужен код доступа»', pg.is_visible('.accbn'))
    g = pg.evaluate("()=>localStorage.getItem('klapp-grace')")
    chk('переходный период — 30 дней', D(30) in (g or ''), g)
    pg.evaluate("()=>localStorage.setItem('klapp-grace','\"2000-01-01\"')"); pg.reload(); pg.wait_for_timeout(1400)
    chk('переходный период кончился → пробный режим', pg.evaluate("()=>__klappAcc.mode()") == 'demo')
    # 6. отключение уже введённого кода через стоп-лист
    fresh(pg, "()=>{localStorage.setItem('klapp-terms','1');localStorage.setItem('klapp-acc',JSON.stringify({c:%s,k:'s1',i:'REV001',n:'А',s:'',e:'%s'}));}" % (json.dumps(code(i='REV001')), D(60)))
    chk('код из стоп-листа → пробный режим', pg.evaluate("()=>__klappAcc.mode()") == 'demo')
    # 7. генератор: код из генератора открывает приложение
    import subprocess
    pk = KEY.private_numbers()
    jk = {'kty': 'EC', 'crv': 'P-256', 'kid': 's1', 'x': B(pn.x.to_bytes(32, 'big')), 'y': B(pn.y.to_bytes(32, 'big')), 'd': B(pk.private_value.to_bytes(32, 'big'))}
    kf = os.path.join(os.path.dirname(tmp), 'k.json'); gf = os.path.join(os.path.dirname(tmp), 'gen.html')
    json.dump(jk, open(kf, 'w'))
    subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'make_generator.py'), kf, gf], check=True, capture_output=True)
    g = b.new_page(); g.goto('file://' + gf); g.fill('#n', 'Мария Кузнецова'); g.fill('#s', 'Клиника «Тест»'); g.click('#go'); g.wait_for_timeout(800)
    gm = g.input_value('#msg')
    chk('генератор создал сообщение с кодом', 'KP1.' in gm and 'Мария' in gm, gm[:80])
    fresh(pg); pg.click('[data-accterms]'); pg.wait_for_timeout(500)
    e = enter(pg, gm)
    chk('код из генератора открывает приложение', e == '' and pg.evaluate("()=>__klappAcc.mode()") == 'full', e)
    ac = pg.evaluate("()=>__klappAcc.get()")
    chk('срок по умолчанию — 3 месяца', ac and ac['e'][:7] == (lambda d: f"{d.year + (d.month + 2) // 12}-{(d.month + 2) % 12 + 1:02d}")(TODAY), ac and ac['e'])
    # 8. VIP-код: бессрочный
    g.fill('#n', 'Ольга VIP'); g.select_option('#m', '0'); g.click('#go'); g.wait_for_timeout(800)
    gm = g.input_value('#msg')
    chk('VIP: в сообщении «бессрочно»', 'открыт бессрочно' in gm, gm[:120])
    pg.wait_for_timeout(2000); pg.evaluate("()=>{localStorage.setItem('klapp-onb','\"9.9\"');localStorage.setItem('klapp-stat',JSON.stringify({ok:0}));['onb','fmtm'].forEach(i=>{const o=document.getElementById(i);if(o)o.remove();});}")
    pg.click('[data-tab="catalog"]'); pg.wait_for_timeout(300); pg.click('[data-open="settings"]'); pg.wait_for_timeout(400)
    pg.click('button[data-accgo]'); pg.wait_for_timeout(400)
    e = enter(pg, gm); ac = pg.evaluate("()=>__klappAcc.get()")
    chk('VIP-код принимается, срок 9999-12-31', e == '' and ac and ac['e'] == '9999-12-31', e)
    pg.evaluate("()=>localStorage.setItem('klapp-maxd','\"2090-01-01\"')"); pg.reload(); pg.wait_for_timeout(1400)
    chk('VIP-код работает и через 60 лет', pg.evaluate("()=>__klappAcc.mode()") == 'full')
    pg.click('[data-tab="catalog"]'); pg.wait_for_timeout(300); pg.click('[data-open="settings"]'); pg.wait_for_timeout(400)
    chk('в настройках «действует бессрочно»', 'действует бессрочно' in pg.inner_text('.accst').lower())
    # 9. 4.14: ступень программы в коде — «Мой путь», подпись, аттестация
    fresh(pg); pg.click('[data-accterms]'); pg.wait_for_timeout(500)
    e = enter(pg, code(i='ST2X01', st=2, o=62000))
    pg.wait_for_timeout(500); pg.evaluate("()=>{localStorage.setItem('klapp-onb',JSON.stringify('9.9'));const o=document.getElementById('onb');if(o)o.remove();}")
    chk('код со ступенью принят', e == '' and pg.evaluate("()=>__klappPath.now().n") == 'Специалист', e)
    chk('подпись: «Специалист KLAPP · код №»', 'Специалист KLAPP' in pg.evaluate("()=>__klappAcc.tag()"))
    pg.evaluate("s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}", {'tab': 'academy', 'view': 'academy', 'am': 'path'}); pg.wait_for_timeout(500)
    tx = pg.inner_text('main').replace('\u00a0', ' ').replace('\u202f', ' ')
    chk('«Мой путь»: цель «Профессионал», порог 170 000, без остатка оборота (4.15.5)', 'чтобы стать «профессионал»' in tx.lower() and '170 000 ₽' in tx and '62 000' not in tx and pg.locator('.altbar').count() == 0, tx[:300])
    pg.evaluate("s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}", {'tab': 'academy', 'view': 'academy', 'am': 'tests'}); pg.wait_for_timeout(500)
    chk('плашка статуса в «Обучении» — «Специалист»', 'Специалист' in pg.inner_text('.st'))
    pg.evaluate("s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}", {'tab': 'academy', 'view': 'academy', 'am': 'path'}); pg.wait_for_timeout(500)
    # 4.15.6: подпись в заказе и отчётах менеджеру — имя, салон, ступень, код
    sg = pg.evaluate("()=>__klappAcc.sign()"); ot = pg.evaluate("()=>__klappAcc.order()")
    chk('подпись менеджеру: «…, специалист, код доступа №ST2X01»', sg.endswith(', специалист, код доступа №ST2X01') and sg.startswith('Иванова Анна'), sg)
    chk('заказ: «От: …специалист, код доступа №»', ('От: ' + sg) in ot, ot[-200:])
    pg.locator('[data-pthk]').first.click(); pg.wait_for_timeout(300)
    chk('отметка обучения сохраняется', len(pg.evaluate("()=>__klappPath.done()")) == 1)
    pg.click('[data-qstart="att:3"]'); pg.wait_for_timeout(500)
    chk('аттестация на «Профессионал» — 40 вопросов', pg.evaluate("()=>history.state.view") == 'quiz' and '/ 40' in pg.inner_text('main').replace('из 40', '/ 40') or 'из 40' in pg.inner_text('main'), pg.inner_text('main')[:120])
    fresh(pg, "()=>{localStorage.setItem('klapp-terms','1');localStorage.setItem('klapp-grace','2099-12-31');}")
    chk('без кода — «Новичок», ступень не присвоена', pg.evaluate("()=>{const s=__klappPath.now();return s.n+'|'+s.set}") == 'Новичок|false')
    # генератор: ступень и оборот
    g.select_option('#m', '3'); g.fill('#n', 'Ирина Тест'); g.select_option('#st', '4'); g.click('#go'); g.wait_for_timeout(800)
    gm = g.input_value('#msg')
    chk('генератор: ступень в сообщении', 'Ступень в программе развития KLAPP: Эксперт' in gm, gm[:200])
    fresh(pg); pg.click('[data-accterms]'); pg.wait_for_timeout(500); e = enter(pg, gm)
    chk('код из генератора: Эксперт, без оборота', pg.evaluate("()=>{const a=__klappAcc.get();return a&&a.st+'|'+(a.o===undefined)}") == '4|true' and g.locator('#o').count() == 0, e)
    # 10. 4.15: Тренерская — код тренера, поздравление, ссылка на архив; без тренерского кода раздела нет
    nav = "s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
    chk('обычный код — «Тренерской» нет', pg.evaluate("()=>__klappTrainer.on()") is False)
    fresh(pg); pg.click('[data-accterms]'); pg.wait_for_timeout(500)
    e = enter(pg, code(i='TRN001', st=4, tr=1, ml='https://drive.google.com/file/d/XYZ/view'))
    pg.wait_for_timeout(500); pg.evaluate("()=>{localStorage.setItem('klapp-onb',JSON.stringify('9.9'));const o=document.getElementById('onb');if(o)o.remove();}")
    chk('код тренера принят', e == '' and pg.evaluate("()=>__klappTrainer.on()") is True, e)
    pg.evaluate(nav, {'tab': 'academy', 'view': 'academy', 'am': 'tests'}); pg.wait_for_timeout(900)
    chk('поздравление тренера показано', 'Вы — тренер KLAPP' in (pg.inner_text('.fmtc') if pg.locator('.fmtc').count() else ''))
    pg.click('[data-trngo]'); pg.wait_for_timeout(700)
    tx = pg.inner_text('main')
    chk('Тренерская: миссия, рекомендации, школа, архив', all(w.lower() in tx.lower() for w in ['Миссия тренера', 'Общие рекомендации', 'Школа тренера', 'Скачать архив презентаций для тренера']), tx[:200])
    chk('ссылка на архив — из кода', pg.get_attribute('.trn-dl a', 'href') == 'https://drive.google.com/file/d/XYZ/view')
    chk('сегмент «Тренерская» в Академии', pg.locator('[data-am="trainer"]').count() == 1)
    pg.locator('.trn-l summary').first.click(); pg.locator('[data-trnl="0"]').click(); pg.wait_for_timeout(300)
    chk('урок отмечается', '1 из 10' in pg.inner_text('main').lower())
    chk('подпись «тренер KLAPP»', 'тренер KLAPP' in pg.evaluate("()=>__klappAcc.tag()"))
    pg.evaluate(nav, {'tab': 'academy', 'view': 'academy', 'am': 'tests'}); pg.wait_for_timeout(600)
    chk('поздравление — один раз', pg.locator('.fmtc').count() == 0 or 'Вы — тренер' not in pg.inner_text('.fmtc'))
    # скрытые статусы знаний: 3000 XP → «Мастер KLAPP», праздник один раз
    pg.evaluate("()=>{const q=JSON.parse(localStorage.getItem('klapp-quiz-v1')||JSON.stringify({att:[]}));q.bestc={x1:1600};localStorage.setItem('klapp-quiz-v1',JSON.stringify(q));}")
    pg.reload(); pg.wait_for_timeout(1200); pg.evaluate("()=>{const o=document.getElementById('onb');if(o)o.remove();}")
    pg.evaluate(nav, {'tab': 'academy', 'view': 'academy', 'am': 'honors'}); pg.wait_for_timeout(1500)
    chk('3200 XP — «Мастер» на плашке и праздник', 'МАСТЕР' in pg.inner_text('.st').upper() and pg.locator('.celeb').count() == 1, pg.inner_text('.st'))
    pg.evaluate("()=>document.querySelectorAll('.celeb').forEach(e=>e.remove())")
    pg.evaluate(nav, {'tab': 'academy', 'view': 'academy', 'am': 'path'}); pg.wait_for_timeout(800)
    chk('праздник не повторяется', pg.locator('.celeb').count() == 0)
    pg.evaluate(nav, {'tab': 'academy', 'view': 'academy', 'am': 'honors'}); pg.wait_for_timeout(500)
    pg.click('.st'); pg.wait_for_timeout(500)
    stx = pg.inner_text('.fmtc')
    chk('карта: Мастер получен, следующий — секретный', 'Мастер KLAPP' in stx and 'Секретный статус' in stx and 'Амбассадор' not in stx, stx[-300:])
    # генератор: тренер
    g.fill('#n', 'Тренер Тест'); g.select_option('#role', 't'); g.select_option('#st', '1'); g.click('#go'); g.wait_for_timeout(800)
    gm = g.input_value('#msg')
    chk('генератор: тренерская строка в сообщении', 'Тренерская' in gm, gm[:300])
    fresh(pg); pg.click('[data-accterms]'); pg.wait_for_timeout(500); e = enter(pg, gm)
    chk('код тренера из генератора: tr и ссылка', pg.evaluate("()=>{const a=__klappAcc.get();return a&&a.tr+'|'+a.ml.slice(0,24)}") == '1|https://drive.google.com', e)
    # 4.22: роли — менеджер без программы: «Программа лояльности», «Поделиться» у кабинетного препарата, подпись
    g.fill('#n', 'Менеджер Тест'); g.select_option('#role', 'm'); g.select_option('#st', '0'); g.click('#go'); g.wait_for_timeout(800)
    gm = g.input_value('#msg')
    chk('генератор: роль в сообщении, без строки ступени', 'Роль: менеджер' in gm and 'Ступень в программе' not in gm, gm[:300])
    fresh(pg); pg.click('[data-accterms]'); pg.wait_for_timeout(500); e = enter(pg, gm)
    rv=pg.evaluate("()=>__klappAcc.role()+'|'+__klappAcc.program()+'|'+JSON.stringify(__klappAcc.get())"); chk('код менеджера: r=m, не в программе', rv.startswith('m|false'), str(e)+' '+rv)
    chk('подпись «менеджер KLAPP»', 'менеджер KLAPP' in pg.evaluate("()=>__klappAcc.tag()"))
    # 4.30: менеджер делится кабинетным препаратом — карточка и сторис с подписью «ваш менеджер»
    pg.evaluate("()=>{localStorage.setItem('klapp-pro',JSON.stringify({salon:'Тест',phone:'+7 900 000-00-00',link:'@test'}));}")
    import base64
    for fmt in ('card','story'):
        d=pg.evaluate("async f=>{const id=__klappStory.items('^pro:')[0];const c=await __klappStory.rec(id,{fmt:f,style:'classic',note:''});return c?c.toDataURL('image/jpeg',.7):''}", fmt)
        chk('менеджер: '+fmt+' кабинетного препарата', d.startswith('data:'))
        if d: open('/tmp/mgr_'+fmt+'.jpg','wb').write(base64.b64decode(d.split(',')[1]))
    pg.evaluate(nav, {'tab': 'academy', 'view': 'academy', 'am': 'path'}); pg.wait_for_timeout(700)
    lt=pg.locator('[data-am="path"]').inner_text().strip(); chk('вкладка «Программа лояльности» вместо «Моего пути»', lt == 'Программа лояльности' and 'ступени программы' in pg.inner_text('main').lower(), lt+' | '+pg.inner_text('main')[:200])
    pg.evaluate(nav, {'tab': 'catalog', 'view': 'item', 'id': 'pro:830'}); pg.wait_for_timeout(700)
    chk('менеджер: «Поделиться» у кабинетного препарата', pg.locator('.pbar [data-recsh="pro:830"]').count() == 1)
    pg.evaluate(nav, {'tab': 'home', 'view': 'home'}); pg.wait_for_timeout(600)
    chk('главная: подсказка по роли', pg.locator('.ocard.ro').count() == 1)
    chk('склонение имени', pg.evaluate("()=>__klappName('Анна Смирнова','gen')+'|'+__klappName('Игорь Петров','dat')") == 'Анны Смирновой|Игорю Петрову')
    # 4.93: только техническая статистика, строгий allowlist и никаких идентификаторов
    STB=[]
    pg.route('https://script.google.com/**', lambda r, q: (STB.append(q.post_data or ''), r.fulfill(status=200, body='ok')))
    pg.evaluate("()=>document.querySelectorAll('#onb,#acc,#fmtm,.celeb,.flash').forEach(e=>e.remove())")
    pg.evaluate("()=>localStorage.removeItem('klapp-stat')")
    chk('статистика без согласия выключена', pg.evaluate("()=>__klappStat.on()") is False)
    chk('вопрос о согласии показывается', pg.evaluate("()=>__klappStat.ask()") is True and pg.locator('[data-statok="1"]').count() == 1)
    pg.click('[data-statok="1"]'); pg.wait_for_timeout(800); STB.clear()
    pg.evaluate("()=>{__klappStat.ev('тест','проверка · 90%');__klappStat.ev('заказ','5 поз. · секрет');__klappStat.ev('сбой','Иванова Анна · +7 900');__klappStat.ev('сбой','contacts.pick');__klappStat.ev('обновление',{kind:'ошибка',ver:'4.93',why:'network'});__klappStat.ev('обновление',{kind:'ошибка',ver:'4.93',why:'произвольный текст'});__klappStat.send();}"); pg.wait_for_timeout(1000)
    body = ''.join(STB)
    payloads = [json.loads(x) for x in STB if x]
    chk('технические события ушли', 'contacts.pick' in body and 'ошибка|4.93|network' in body, body[:300])
    chk('рабочие события и произвольный текст отброшены', all(x not in body for x in ['проверка','5 поз.','секрет','Иванова','+7 900','произвольный текст']), body[:300])
    chk('в пакете нет пользователя и метки устройства', payloads and all(set(x)=={'k','v','pl','ev'} for x in payloads) and all(x not in body for x in ['"u"','kpdev','Менеджер Тест','Салон «Тест»']), body[:300])
    chk('все отправленные типы технические', payloads and all(e[1] in {'запуск','сессия','обновление','сбой'} for x in payloads for e in x['ev']))
    chk('текст согласия описывает только технические данные', 'только техническую статистику' in pg.evaluate("()=>__klappStat.txt()") and 'служебная отметка устройства' not in pg.evaluate("()=>__klappStat.txt()"))
    chk('очередь после отправки пуста', pg.evaluate("()=>__klappStat.q().length") == 0)
    pg.evaluate(nav, {'tab': 'settings', 'view': 'settings'}); pg.wait_for_timeout(600)
    pg.click('[data-statset="0"]'); pg.wait_for_timeout(300)
    chk('согласие отзывается в Настройках', pg.evaluate("()=>__klappStat.on()") is False)
    chk('ошибок JS нет', not errs, errs[:3])
    chk('4.39: после ввода кода — предупреждение о передаче кода, кнопка не сразу', len(ACCW) > 0 and all(ACCW), ACCW)
    b.close()
print('ИТОГ: всё чисто' if not bad else f'ИТОГ: ошибок {len(bad)}')
sys.exit(1 if bad else 0)
