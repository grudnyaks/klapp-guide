"""Главная и роли: менеджер, региональный, партнёр, бренд и предпросмотр косметолога.
Прежний текст: 4.12: проверка доступа по коду (условия, код, пробный режим, переходный период, срок, стоп-лист, подделка).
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

def code(i='T3ST01', n='Иванова Анна', s='Салон «Тест»', e=None, k='s1', key=KEY, st=None, o=None, tr=None, ml=None, r=None):
    pl = {'v': 1, 'k': k, 'i': i, 'n': n, 's': s, 'd': TODAY.isoformat(), 'e': e or D(90)}
    if r: pl['r'] = r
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
def enter(pg, text):
    pg.fill('#acccode', text); pg.wait_for_timeout(900)   # код в тексте → проверка сама, без кнопки
    if pg.is_visible('[data-accok]') and not pg.evaluate("()=>(document.getElementById('accerr')||{}).textContent"):
        pg.click('[data-accok]'); pg.wait_for_timeout(700)
    pg.wait_for_timeout(300)
    if pg.locator('#accw').count():   # 4.39: предупреждение «код — только ваш»
        ACCW.append(pg.evaluate("()=>document.querySelector('#accw [data-accw]').disabled"))
        pg.evaluate("()=>{const b=document.querySelector('#accw [data-accw]');b.disabled=false;b.click();}"); pg.wait_for_timeout(800)
    return pg.evaluate("()=>{const e=document.getElementById('accerr');return e?e.textContent:''}")


ORDER = """Заказ KLAPP · 14.11.2026
От: Мария Петрова (Клиника «Эстетика»), код доступа №K0412

1. арт. 1825 — Крем-флюид «Микроретинол» (A Classic, 50 мл) — 2 шт.
2. арт. 2015 — Крем (Immun, 50 мл) — 1 шт.

Итого: 2 позиции, 3 шт.
Комментарий: к пятнице"""
def T_(pg, sel): return pg.inner_text(sel).replace('\u00a0',' ').replace('\u202f',' ').lower()
def show_home(pg):
    # Закрытие окна и переход выполняем одним шагом; MutationObserver не вернёт историю назад.
    pg.evaluate("()=>{document.querySelectorAll('.fmtm,.celeb').forEach(e=>e.remove());history.pushState({tab:'home',view:'home'},'');window.dispatchEvent(new PopStateEvent('popstate',{state:history.state}));}")
    pg.wait_for_selector('.qgrid', timeout=15000)
def login(pg, r, n):
    fresh(pg, "()=>{localStorage.setItem('klapp-stat',JSON.stringify({ok:0}));localStorage.setItem('klapp-featqa','10')}"); pg.click('[data-accterms]'); pg.wait_for_timeout(400)
    e = enter(pg, code(i='MGR' + r.upper(), n=n, r=r)); pg.evaluate("()=>{['onb','acc','fmtm'].forEach(i=>{const e=document.getElementById(i);if(e)e.remove();});}")
    return e

# 4.42: главная для менеджера, регионального и партнёра — без «Нового визита», свои плитки и «Сегодня»
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    for r_, nm, must, base in (('m', 'Ольга Менеджер', ['Принять заказ', 'Мои косметологи', 'Ждут поступления', 'Отчёт за месяц', 'Анонс семинара', 'Сертификат'], 'Мои косметологи'),
                               ('r', 'Роман Регион', ['Анонс семинара', 'Сертификат', 'Мои дистрибьюторы', 'Отчёт за месяц', 'Принять заказ', 'Ждут поступления'], 'Мои дистрибьюторы'),
                               ('p', 'Пётр Партнёр', ['Мой заказ', 'Анонс семинара', 'Мои косметологи', 'Принять заказ', 'Ждут поступления'], 'Мои косметологи')):
        e = login(pg, r_, nm)
        chk(f'{r_}: код принят', pg.evaluate("()=>__klappAcc.role()") == r_, e)
        show_home(pg)
        q = pg.inner_text('.qgrid')
        chk(f'{r_}: плитки {", ".join(must)}', all(m in q for m in must), q[:300])
        chk(f'{r_}: нет «Нового визита» и «Пора напомнить клиентам»', pg.locator('[data-vnew]').count() == 0 and 'Пора напомнить клиентам' not in pg.inner_text('#main'))
        chk(f'{r_}: поиск — {"дистрибьютор" if r_=="r" else "косметолог"}', ('дистрибьютор' if r_ == 'r' else 'косметолог') in pg.inner_text('.hsearch'))
        chk(f'{r_}: «Сегодня» — начните с базы', 'Начните с базы' in pg.inner_text('#main'))
        pg.screenshot(path=f'/tmp/home_{r_}.png', full_page=True)
        pg.evaluate("()=>{history.pushState({tab:'home',view:'settings'},'');window.dispatchEvent(new PopStateEvent('popstate',{state:history.state}));}"); pg.wait_for_timeout(400)
        m_=pg.evaluate("()=>{document.querySelectorAll('details.sgd').forEach(d=>d.open=true);return document.getElementById('main').innerText}")
        if r_=='p': chk('p: настройки — «Мой региональный менеджер» и «Компания»', pg.locator('#mgr-n').count()==1 and 'мой региональный менеджер' in m_.lower() and 'компания' in m_.lower() and 'салон или клиника' not in m_.lower(), m_[:300])
        else: chk(f'{r_}: настройки без «Мой менеджер» и салона', pg.locator('#mgr-n').count()==0 and pg.locator('#pro-salon').count()==0 and 'мои контакты для' in m_.lower(), m_[:300])
        pg.evaluate("()=>{history.pushState({tab:'home',view:'help'},'');window.dispatchEvent(new PopStateEvent('popstate',{state:history.state}));}"); pg.wait_for_timeout(300)
        chk(f'{r_}: свои частые вопросы', ('дистрибьютор' if r_=='r' else 'заказ') in pg.inner_text('#main') and 'Как завести клиента' not in pg.inner_text('#main'))
        show_home(pg)
        if r_=='p':
            chk('p: плитка «Мой заказ» первая, сертификата нет', q.strip().startswith('Мой заказ') and 'Сертификат' not in q and pg.locator('[data-genset="cert"]').count()==0, q[:200])
            pg.click('.qgrid [data-genset="ann"]'); pg.wait_for_timeout(600)
            chk('p: генератор без сертификата', pg.evaluate("()=>history.state.view") == 'gen' and pg.locator('[data-genk="cert"]').count() == 0)
            show_home(pg)
        if r_ in 'rm':
            pg.click('.qgrid [data-genset="cert"]'); pg.wait_for_timeout(600)
            chk(f'{r_}: плитка «Сертификат» открывает генератор на сертификате', pg.evaluate("()=>history.state.view") == 'gen' and pg.locator('[data-genk="cert"][aria-selected="true"]').count() == 1)
            show_home(pg)
        pg.click(f'.qgrid [data-tab="cab"]'); pg.wait_for_function("()=>history.state&&history.state.tab==='cab'&&document.querySelector('#main')", timeout=15000)
        chk(f'{r_}: «{base}» ведёт в кабинет', 'Кабинет' in pg.inner_text('#main'))
        # косметолог / дистрибьютор в базе → в поиске и в «Сегодня»
        show_home(pg)
        pg.evaluate("()=>{const M=__klappMb.get();M.cos.push({id:'x1',n:'Мария Петрова',salon:'Эстетика',city:'Тюмень',phone:'+79001112233',log:[],orders:[]});localStorage.setItem(Object.keys(localStorage).find(k=>k.startsWith('klapp-mb'))||'klapp-mb',JSON.stringify(M));}")
        pg.reload(); pg.wait_for_timeout(1400); pg.evaluate("()=>{['onb','fmtm','accw'].forEach(i=>{const e=document.getElementById(i);if(e)e.remove();});}")
        chk(f'{r_}: «Сегодня» — Мария Петрова (пора связаться)', 'Мария Петрова' in pg.inner_text('#main'))
        pg.evaluate("()=>{const g=[...document.querySelectorAll('.grp')].find(x=>x.textContent.trim()==='Сегодня');if(g)g.scrollIntoView({block:'start'});}"); pg.wait_for_timeout(300); pg.screenshot(path=f'/tmp/home_{r_}_today.png')
        pg.click('.hsearch'); pg.wait_for_timeout(300); pg.fill('#q', 'петров'); pg.wait_for_timeout(600)
        chk(f'{r_}: поиск находит в базе', pg.locator('#main [data-mbc="x1"], [data-mbc="x1"]').count() >= 1, pg.inner_text('body')[:200])
    # 4.42: менеджер — генератор с Москвой
    e = login(pg, 'm', 'Ольга Менеджер')
    pg.click('.qgrid [data-genset="ann"]'); pg.wait_for_timeout(700)
    chk('менеджер: генератор открыт, город — Москва', pg.evaluate("()=>history.state.view") == 'gen' and pg.evaluate("()=>__klappGen.state().city") == 'Москва')
    # 4.42: бренд-менеджер
    # 4.49: «Знакомство» по роли
    pg.evaluate("()=>{const b=document.createElement('button');b.dataset.onb='';b.id='onbt';document.querySelector('#main').appendChild(b);b.click();}"); pg.wait_for_timeout(400)
    chk('менеджер: знакомство своё', 'для менеджера' in T_(pg, '#onb') and 'принять заказ' not in T_(pg, '#onb'), T_(pg,'#onb')[:120])
    pg.click('#onb [data-onbskip]'); pg.wait_for_timeout(200)
    chk('менеджер: финал знакомства — «Открыть кабинет»', pg.locator('#onb [data-onbgo="cab"]').count() == 1 and 'косметологам' in T_(pg, '#onb'))
    pg.click('#onb [data-onbgo="cab"]'); pg.wait_for_timeout(500)
    e = login(pg, 'b', 'Борис Бренд')
    chk('бренд: код принят, роль b', pg.evaluate("()=>__klappAcc.role()") == 'b', e)
    show_home(pg)
    q = pg.inner_text('.qgrid')
    chk('бренд: плитки по порядку', [x.replace('\u00a0',' ').strip() for x in pg.eval_on_selector_all('.qgrid > *', "els=>els.map(e=>e.querySelector('b').textContent)")][:5] == ['Нет в наличии', 'Анонс семинара', 'Смотреть как косметолог', 'Сторис и карточки', 'Академия'], q[:300])
    chk('бренд: нет визитов и клиентов', pg.locator('[data-vnew]').count() == 0 and 'клиент' not in pg.inner_text('.hsearch'))
    pg.screenshot(path='/tmp/home_b.png')
    pg.click('.qgrid [data-open="oos"]'); pg.wait_for_timeout(500)
    chk('бренд: «Нет в наличии» — список', pg.evaluate("()=>history.state.view") == 'oos' and 'Нет в наличии' in pg.inner_text('#main'))
    show_home(pg)
    pg.click('.qgrid [data-genset="ann"]'); pg.wait_for_timeout(600)
    chk('бренд: генератор — только анонс', pg.evaluate("()=>history.state.view") == 'gen' and pg.locator('[data-genk="cert"]').count() == 0)
    pg.click('[data-tab="cab"]'); pg.wait_for_timeout(500)
    chk('бренд: кабинет, «Смотреть как» — себя и один косметолог', 'Кабинет бренд-менеджера' in pg.inner_text('#main') and pg.locator('.vaw [data-viewas]').count() == 2 and pg.locator('.vaw [data-viewst]').count() == 0)
    # 4.49: спецификация препаратов — кнопка и корректная книга Excel
    chk('бренд: кнопка «Спецификация препаратов»', pg.locator('[data-specx]').count() == 1)
    b64 = pg.evaluate("""async()=>{const T=__klappSpec.tables();const b=__klappSpec.book();const E=[],DD=JSON.parse(document.getElementById('data').textContent);
      DD.lines.forEach(L=>(L.kits||[]).forEach(k=>{const arts=(k.arts||[]).map(s=>s.replace(/^арт\.\s*/,'')).filter(Boolean).join('; ');(k.steps||[]).forEach((s,i)=>E.push([arts,L.name,k.sub||k.title||'',i+1,s.name||'',s.dose||'',s.tags||'',s.desc||'',s.how||'']));}));
      const ok=T.S.slice(1).every(r=>r[7]&&r[7].length>=150&&r[8]&&r[8].length>=20&&!/открыва|закрыва|завершает процедур/i.test(r[7]))&&T.S[1][7].startsWith('Комплексный кислотно-энзимный');
      const u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return [btoa(s),T.P.length,T.K.length,T.A.length,T.Ln.length,JSON.stringify(T.P).includes('Цена'),T.S.length,ok,JSON.stringify(T.S.slice(1))===JSON.stringify(E),T.Dev.length,T.M.length,JSON.stringify(T.Dev).includes('SkinShooter FX')&&JSON.stringify(T.Dev).includes('HC105')&&!JSON.stringify(T.Dev).includes('D7031'),JSON.stringify(T.M).includes('Электропорация Clinical Care')&&JSON.stringify(T.M).includes('Exo|Gen · люкс-сияние')];}""")
    import base64 as _b, io as _io, zipfile as _z, re as _r
    _zf = _z.ZipFile(_io.BytesIO(_b.b64decode(b64[0]))); _x1 = _zf.read('xl/worksheets/sheet1.xml').decode(); _x5 = _zf.read('xl/worksheets/sheet5.xml').decode()
    _rows = len(_r.findall(r'<row ', _x1)); _rows5 = len(_r.findall(r'<row ', _x5))
    chk('спецификация: книга открывается, есть все препараты, фильтр, без цен', _zf.testzip() is None and _rows == b64[1] and b64[1] > 140 and b64[2] > 10 and b64[3] > 500 and b64[4] > 20 and '<autoFilter' in _x1 and not b64[5] and 'Артикул' in _x1[:3000], b64[1:])
    chk('спецификация: 55 шагов, отдельные «Описание» и «Как выполнять» совпадают с базой', b64[6] == 56 and _rows5 == 56 and b64[7] and b64[8] and 'Описание' in _x5 and 'Как выполнять' in _x5 and '<autoFilter' in _x5, (b64[6], _rows5, b64[7], b64[8]))
    chk('спецификация: SkinShooter FX с артикулом HC105 и 20 протоколов', b64[9] == 2 and b64[10] == 21 and b64[11] and b64[12], b64[9:])
    pg.evaluate("()=>document.querySelectorAll('details.vaw').forEach(d=>d.open=true)"); pg.click('.vaw [data-viewas="c"]'); pg.wait_for_load_state('load'); pg.wait_for_timeout(1200)
    pg.evaluate("()=>{['onb','fmtm','accw'].forEach(i=>{const e=document.getElementById(i);if(e)e.remove();});}")
    chk('бренд → смотрит как косметолог: «Новый визит» есть, полоса возврата', pg.locator('.qgrid [data-vnew]').count() == 1 and pg.locator('#vabar').count() == 1)
    chk('бренд в режиме просмотра: роль c, реальная — b', pg.evaluate("()=>__klappAcc.role()") == 'c')
    pg.click('#vabar'); pg.wait_for_timeout(400); pg.click('#fmtm [data-viewas="-"]'); pg.wait_for_load_state('load'); pg.wait_for_timeout(1200)
    chk('бренд: вернулся', pg.evaluate("()=>__klappAcc.role()") == 'b' and pg.locator('#vabar').count() == 0)
    for legacy in ('cp','cpr','cr'):
        pg.evaluate("r=>localStorage.setItem('klapp-viewas',JSON.stringify({r,st:3}))", legacy); pg.reload(); pg.wait_for_timeout(1200)
        pg.evaluate("()=>{['onb','fmtm','accw'].forEach(i=>{const e=document.getElementById(i);if(e)e.remove();});}")
        va = pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-viewas'))")
        chk(f'бренд: старый {legacy} нормализован в косметолога', pg.evaluate("()=>__klappAcc.role()") == 'c' and va and va.get('r') == 'c' and 'st' not in va and pg.locator('#vabar').count() == 1 and pg.locator('[data-viewst]').count() == 0, va)
        pg.evaluate("()=>localStorage.removeItem('klapp-viewas')"); pg.reload(); pg.wait_for_timeout(1200)
        chk(f'бренд: возврат после {legacy}', pg.evaluate("()=>__klappAcc.role()") == 'b' and pg.locator('#vabar').count() == 0)
    pg.evaluate("()=>{localStorage.setItem('klapp-viewas',JSON.stringify({r:'m',st:0}));}"); pg.reload(); pg.wait_for_timeout(1200)
    chk('бренд: «смотреть как менеджер» запрещено', pg.evaluate("()=>__klappAcc.role()") == 'b')
    pg.evaluate("()=>{history.pushState({tab:'home',view:'settings'},'');window.dispatchEvent(new PopStateEvent('popstate',{state:history.state}));}"); pg.wait_for_timeout(400)
    chk('бренд: настройки без менеджера и салона', pg.locator('#mgr-n').count()==0 and pg.locator('#pro-salon').count()==0)
    # косметолог — главная прежняя
    e = login(pg, 'c', 'Анна Косметолог')
    chk('косметолог: «Новый визит» на месте', pg.locator('.qgrid [data-vnew]').count() == 1)
    pg.evaluate("()=>{history.pushState({tab:'home',view:'settings'},'');window.dispatchEvent(new PopStateEvent('popstate',{state:history.state}));}"); pg.wait_for_timeout(400)
    chk('косметолог: «Мой менеджер» и салон на месте', pg.locator('#mgr-n').count()==1 and pg.locator('#pro-salon').count()==1)
    # 4.56: «Как пользоваться» по ролям
    HV="()=>{history.pushState({tab:'home',view:'help'},'');window.dispatchEvent(new PopStateEvent('popstate',{state:history.state}));}"
    pg.evaluate(HV); pg.wait_for_timeout(300); h_=pg.inner_text('#main')
    chk('косметолог: в помощи — запись клиенту и «Сегодня»', 'Как записать клиента' in h_ and 'Что показывает «Сегодня»' in h_ and 'Тренерской' not in h_, h_[:300])
    for r_, w_ in (('k', 'глазами другой роли'), ('t', 'Что есть в Тренерской')):
        login(pg, r_, 'Тест Роль'); pg.evaluate(HV); pg.wait_for_timeout(300)
        chk(f'{r_}: в помощи — «{w_}»', w_ in pg.inner_text('#main'))
    chk('ошибок JS нет', not errs, '; '.join(errs)[:400])
    b.close()
print('ИТОГ: всё чисто' if not bad else 'ИТОГ: ' + str(len(bad)) + ' ✗')
sys.exit(1 if bad else 0)
