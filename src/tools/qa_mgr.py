"""Кабинет менеджера/партнёра/куратора: база, заказы, оборот, ожидания и региональный план.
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
def login(pg, r, n):
    fresh(pg, "()=>localStorage.setItem('klapp-stat',JSON.stringify({ok:0}))"); pg.click('[data-accterms]'); pg.wait_for_timeout(400)
    e = enter(pg, code(i='MGR' + r.upper(), n=n, r=r)); pg.evaluate("()=>{['onb','acc','fmtm'].forEach(i=>{const e=document.getElementById(i);if(e)e.remove();});}")
    return e
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    e = login(pg, 'm', 'Ольга Менеджер')
    chk('код менеджера принят', pg.evaluate("()=>__klappAcc.role()") == 'm', e)
    pg.click('[data-tab="cab"]'); pg.wait_for_timeout(500)
    chk('вместо кабинета косметолога — «Кабинет менеджера»', 'Кабинет менеджера' in pg.inner_text('#main') and 'Кабинет косметолога' not in pg.inner_text('#main'))
    pg.evaluate("()=>{const c=document.getElementById('fmtm');if(c)c.remove();}")
    # новый косметолог
    pg.click('[data-mbnew]'); pg.wait_for_timeout(300)
    pg.fill('#mbf-n', 'Мария Петрова'); pg.fill('#mbf-salon', 'Клиника «Эстетика»'); pg.fill('#mbf-city', 'Тюмень'); pg.fill('#mbf-phone', '+7 900 111-22-33'); pg.fill('#mbf-code', 'K0412')
    chk('форма косметолога без выбора прежней ступени', pg.locator('#mbf-st').count() == 0)
    pg.click('[data-mbsave]'); pg.wait_for_timeout(500)
    chk('карточка косметолога открылась', pg.evaluate("()=>history.state.view") == 'mgrc' and 'Мария Петрова' in pg.inner_text('#main'))
    chk('калькулятор: оборот без цели «Специалист»', 'Оборот за квартал' in pg.inner_text('.mbcalc') and 'Специалист' not in pg.inner_text('.mbcalc'), pg.inner_text('.mbcalc')[:200])
    # разбор заказа
    P = pg.evaluate("t=>__klappMb.parse(t)", ORDER)
    chk('разбор: 2 позиции, код и косметолог найден', len(P['items']) == 2 and P['items'][0] == ['1825', 2] and P['from']['code'] == 'K0412' and bool(P['cid']), str(P)[:300])
    pg.evaluate("()=>history.back()"); pg.wait_for_timeout(500)
    pg.click('[data-mbpaste]'); pg.wait_for_timeout(400); pg.fill('#mbp', ORDER); pg.click('[data-mbpgo]'); pg.wait_for_timeout(400)
    chk('форма заказа: позиции показаны', pg.locator('.mbits div').count() == 2)
    pg.fill('#mbo-sum', '80000'); pg.wait_for_timeout(200)
    chk('калькулятор в форме: только оборот 80 000', '80 000' in T_(pg,'#mbo-calc') and '10 000' not in T_(pg,'#mbo-calc') and 'специалист' not in T_(pg,'#mbo-calc'), pg.inner_text('#mbo-calc'))
    pg.click('[data-mbosave]'); pg.wait_for_timeout(500)
    chk('после заказа: оборот 80 000 без расчёта ступени', '80 000' in T_(pg,'.mbcalc') and '10 000' not in T_(pg,'.mbcalc') and 'специалист' not in T_(pg,'.mbcalc'), pg.inner_text('.mbcalc')[:200])
    chk('связь отмечена заказом', 'заказ' in pg.inner_text('#main'))
    # неделя и сегменты
    pg.evaluate("()=>{const M=__klappMb.get();M.cos.push({id:'zz1',n:'Анна Давно',add:'2026-01-10',last:'2026-09-01',log:[],orders:[{id:'o1',d:'2026-06-01',sum:5000},{id:'o2',d:'2026-07-01',sum:5000}]});__klappMb.set(M);}")
    W = pg.evaluate("()=>__klappMb.week()")
    chk('неделя: без программного edge, «давно без связи» сохранено', all(x[1] != 'edge' for x in W) and any(x[0] == 'Анна Давно' for x in W), str(W))
    pg.click('[data-tab="cab"]'); pg.wait_for_timeout(500)
    chk('блок «Неделя менеджера»', 'неделя менеджера' in T_(pg,'#main'))
    chk('у обычного менеджера нет сегмента «Близко к плану»', pg.locator('[data-mbseg="edge"]').count() == 0)
    pg.click('[data-mbseg="sleep"]'); pg.wait_for_timeout(300)
    chk('сегмент «Уснувшие»: только Анна', pg.locator('#mblist .mbrow').count() == 1 and 'Анна Давно' in pg.inner_text('#mblist'))
    pg.click('[data-mbseg="all"]'); pg.wait_for_timeout(300); pg.fill('#mbq', 'эстет'); pg.wait_for_timeout(400)
    chk('поиск по салону', pg.locator('#mblist .mbrow').count() == 1)
    chk('бейдж вкладки = пора связаться', pg.evaluate("()=>{const b=document.querySelector('[data-tab=\"cab\"] .b');return b?b.textContent:''}") in ('1', '2'))
    # ожидания
    oid = pg.evaluate("()=>{const s=__klappStory.items('^(home|kit):');for(const id of s){const p=document;}return null}")
    pg.evaluate("()=>{const a=Object.keys(window.__klappStk?__klappStk:{});}")
    out_id = pg.evaluate("()=>{try{return (window.__klappStock&&__klappStock.out&&__klappStock.out()[0])||null}catch(e){return null}}")
    pg.screenshot(path='/tmp/mb_main.png')
    pg.click('[data-mbc]'); pg.wait_for_timeout(400); pg.screenshot(path='/tmp/mb_card.png'); pg.evaluate("()=>history.back()"); pg.wait_for_timeout(400)
    # ожидания: препарат не в наличии → «Ждут» → выбрать косметолога
    out_id = pg.evaluate("()=>__klappStory.items('^(home|pro|kit):').find(id=>__klappStock.of(id)==='o')")
    chk('есть препарат не в наличии', bool(out_id), str(out_id))
    pg.evaluate("id=>{history.pushState({tab:'catalog',view:'item',id,_d:2},'');window.dispatchEvent(new PopStateEvent('popstate',{state:history.state}));}", out_id); pg.wait_for_timeout(600)
    chk('в карточке плашка менеджера «Ждут»', pg.locator('.mbplate [data-mbwait]').count() == 1)
    pg.click('.mbplate [data-mbwait]'); pg.wait_for_timeout(300); pg.locator('.mbwi').first.click(); pg.wait_for_timeout(300)
    pg.evaluate("()=>{const c=document.getElementById('fmtm');if(c)c.remove();}")
    pg.screenshot(path='/tmp/mb_item.png')
    chk('плашка: ожидают 1', 'ожидают поступления: 1' in T_(pg, '.mbplate'), T_(pg,'.mbplate'))
    pg.click('[data-tab="cab"]'); pg.wait_for_timeout(500)
    chk('в кабинете блок «Ждут поступления»', 'ждут поступления' in T_(pg, '#main'))
    # отчёт
    rep = pg.evaluate("()=>__klappMb.rep()")
    chk('отчёт за месяц: оборот 80 000', '80 000' in rep.replace('\u00a0',' ').replace('\u202f',' '), rep[:200])
    # копия: в резервной копии есть база
    # партнёр
    e = login(pg, 'p', 'Пётр Партнёр'); pg.click('[data-tab="cab"]'); pg.wait_for_timeout(500)
    chk('партнёр: «Кабинет партнёра»', 'Кабинет партнёра' in pg.inner_text('#main'))
    # куратор: предпросмотр ролей без прежних видов косметолога
    e = login(pg, 'k', 'Катя Куратор'); pg.click('[data-tab="cab"]'); pg.wait_for_timeout(500)
    chk('куратор: «Смотреть как» — себя и шесть ролей', pg.locator('.vaw [data-viewas]').count() == 7 and pg.locator('.vaw [data-viewst]').count() == 0 and pg.evaluate("()=>!document.querySelector('details.vaw').open") and 'Кабинет косметолога' in pg.inner_text('#main'))
    for r_, title_ in (('m','Кабинет менеджера'),('p','Кабинет партнёра'),('r','Кабинет регионального менеджера'),('b','Кабинет бренд-менеджера'),('t','Кабинет косметолога'),('c','Кабинет косметолога')):
        pg.evaluate("()=>document.querySelectorAll('details.vaw').forEach(d=>d.open=true)"); pg.click(f'.vaw [data-viewas="{r_}"]'); pg.wait_for_load_state('load'); pg.wait_for_timeout(900)
        pg.evaluate("()=>{['onb','fmtm','accw'].forEach(i=>{const e=document.getElementById(i);if(e)e.remove();});}")
        pg.click('[data-tab="cab"]'); pg.wait_for_timeout(500)
        chk(f'смотреть как {r_}: «{title_}» и полоса', title_.lower() in T_(pg, '#main') and pg.locator('#vabar').count() == 1, T_(pg,'#main')[:120])
    # Старый сохранённый cp со ступенью нормализуется в обычный предпросмотр.
    pg.evaluate("()=>localStorage.setItem('klapp-viewas',JSON.stringify({r:'cp',st:3}))"); pg.reload(); pg.wait_for_timeout(1200)
    pg.evaluate("()=>{['onb','fmtm','accw'].forEach(i=>{const e=document.getElementById(i);if(e)e.remove();});}")
    pg.click('[data-tab="cab"]'); pg.wait_for_timeout(400)
    va = pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-viewas'))")
    chk('старый cp со st=3 становится обычным косметологом', pg.evaluate("()=>__klappAcc.role()") == 'c' and va and va.get('r') == 'c' and 'st' not in va and pg.locator('#vabar').count() == 1 and pg.locator('[data-viewst]').count() == 0, va)
    pg.click('#vabar'); pg.wait_for_timeout(400); pg.click('#fmtm [data-viewas="-"]'); pg.wait_for_load_state('load'); pg.wait_for_timeout(900)
    pg.evaluate("()=>{['onb','fmtm','accw'].forEach(i=>{const e=document.getElementById(i);if(e)e.remove();});}")
    chk('вернулся к куратору: полосы нет', pg.locator('#vabar').count() == 0 and pg.evaluate("()=>localStorage.getItem('klapp-viewas')") is None)
    # 4.32: региональный менеджер — кабинет и генератор
    e = login(pg, 'r', 'Роман Регион'); pg.click('[data-tab="cab"]'); pg.wait_for_timeout(500)
    chk('регион. менеджер: «Кабинет регионального менеджера»', 'кабинет регионального менеджера' in T_(pg, '#main'))
    chk('регион. менеджер: кнопка генератора', pg.locator('[data-genopen]').count() >= 1)
    pg.evaluate("()=>__klappMb.set({set:{days:21},waits:[],cos:[{id:'p1',n:'ООО «Тест»',salon:'Андрей',city:'Омск',plan:100000,net:20,add:'2026-01-01',last:'2026-11-01',log:[],orders:[{id:'o',d:new Date().toISOString().slice(0,10),sum:40000}]}]})")
    pg.click('[data-tab="cab"]'); pg.wait_for_timeout(500)
    if pg.locator('#mbq').count(): pg.fill('#mbq', ''); pg.wait_for_timeout(400)
    if pg.locator('[data-mbseg="all"]').count(): pg.click('[data-mbseg="all"]'); pg.wait_for_timeout(400)
    chk('регион: сводка региона с планом', pg.locator('.mbreg').count() == 1 and '40%' in T_(pg, '.mbreg'), T_(pg,'.mbreg')[:200] if pg.locator('.mbreg').count() else '')
    chk('регион: плашка «план 40%» у партнёра', 'план 40%' in T_(pg, '#mblist'))
    pg.click('[data-mbc="p1"]'); pg.wait_for_timeout(400)
    chk('регион: карточка партнёра — план и факты', 'до плана квартала осталось' in T_(pg, '.mbcalc') and pg.locator('.mbfacts').count() == 1)
    pg.click('[data-mbedit="p1"]'); pg.wait_for_timeout(300)
    chk('регион: форма партнёра с планом', pg.locator('#mbf-plan').count() == 1 and pg.locator('#mbf-st').count() == 0)
    pg.evaluate("()=>{const c=document.getElementById('fmtm');if(c)c.remove();}")
    pg.click('[data-tab="cab"]'); pg.wait_for_timeout(400)
    pg.click('[data-genopen]'); pg.wait_for_timeout(1500)
    chk('генератор: превью анонса', pg.locator('#genpv img').count() == 1)
    pg.click('[data-gent="A6"]'); pg.wait_for_timeout(1200)
    chk('генератор: шаблон 6 — без выбора фото', pg.locator('.genfaces').count() == 0 and pg.locator('#genpv img').count() == 1)
    pg.click('[data-genk="cert"]'); pg.wait_for_timeout(1200)
    chk('генератор: сертификат', pg.locator('#gf-names').count() == 1 and pg.locator('#genpv.gc img').count() == 1)
    n = pg.evaluate("async()=>{const a=await __klappGen.draw('C1',{name:'Анна Иванова',num:1}),b=await __klappGen.draw('C2',{name:'Иван Петров',num:2});const u=__klappGen.pdf([a,b]);return [u.length,String.fromCharCode(...u.slice(0,5)),(new TextDecoder().decode(u)).match(/\/Count (\d+)/)[1]]}")
    chk('генератор: без нумерации шаблонов', pg.locator('.gentp button b').count() == 0)
    blank = pg.evaluate("async()=>{__klappGen.set({names:'',ccity:'',prog:'',city:''});const c=await __klappGen.draw('C1',{name:'',num:1});return c.width>0}")
    chk('пустой сертификат рисуется без подстановок', blank)
    chk('многостраничный PDF: 2 страницы', n[1] == '%PDF-' and n[2] == '2', str(n))
    # тренер — генератор в Тренерской
    e = login(pg, 't', 'Тамара Тренер'); pg.evaluate("()=>{history.pushState({tab:'academy',view:'trainer',_d:1},'');window.dispatchEvent(new PopStateEvent('popstate',{state:history.state}));}"); pg.wait_for_timeout(600)
    chk('тренер: вход в генератор из Тренерской', pg.locator('[data-genopen]').count() >= 1)
    # косметолог — без кабинета менеджера
    e = login(pg, 'c', 'Косметолог Тест'); pg.click('[data-tab="cab"]'); pg.wait_for_timeout(500)
    chk('косметолог: без генератора', pg.evaluate("()=>__klappGen.ok()") == False)
    chk('косметолог: обычный кабинет без переключателя', 'Кабинет косметолога' in pg.inner_text('#main') and pg.locator('.mbsw').count() == 0)
    chk('ошибок JS нет', not errs, str(errs[:3]))
    b.close()
print('ИТОГ:', 'всё чисто' if not bad else 'ошибки: ' + ', '.join(bad))
