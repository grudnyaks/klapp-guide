"""4.15 (на основе shots412): экраны 4.13–4.15 — своя схема, «Мой путь», аттестация, статусы, Тренерская. Ниже — описание 4.12:
 экраны для презентации и туториалов KLAPP Pro. Приложение — копия сборки с ТЕСТОВЫМ ключом кодов доступа
(в снимках действующий доступ «Мария Петрова · Клиника «Эстетика»» без настоящего кода). Было: экраны для презентации 4.11 и туториалов (390×800 @3x, 03.11.2026 11:00 МСК, демо-данные qa_seed + «Мои препараты»).
Запуск после сборки (_out/klapp-guide.html) → /tmp/d411/shots/; рамки — presentation/deck46/mock46.py."""
import base64, datetime, json, os
from playwright.sync_api import sync_playwright
OUT = '/tmp/d415/shots/'; os.makedirs(OUT, exist_ok=True)
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric.utils import decode_dss_signature
_B = lambda b: base64.urlsafe_b64encode(b).rstrip(b'=').decode()
_K = ec.generate_private_key(ec.SECP256R1()); _pn = _K.public_key().public_numbers()
_h = open('/home/claude/klapp-guide/_out/klapp-guide.html', encoding='utf-8').read()
_i0 = _h.index("const ACC_KEYS={s1:{x:'"); _i1 = _h.index('}}', _i0)
_h = _h[:_i0] + "const ACC_KEYS={s1:{x:'%s',y:'%s'}}" % (_B(_pn.x.to_bytes(32, 'big')), _B(_pn.y.to_bytes(32, 'big'))) + _h[_i1 + 2:]
open('/tmp/d415/app.html', 'w', encoding='utf-8').write(_h); APP = 'file:///tmp/d415/app.html'
def mkacc(**kw):
    pl = {'v': 1, 'k': 's1', 'i': 'K7M2QX', 'n': 'Мария Петрова', 's': 'Клиника «Эстетика»', 'd': '2026-11-09', 'e': '2027-02-09'}; pl.update(kw)
    p = _B(json.dumps(pl, ensure_ascii=False, separators=(',', ':')).encode())
    r, s_ = decode_dss_signature(_K.sign(('KP1.' + p).encode(), ec.ECDSA(hashes.SHA256())))
    a = dict(pl); a.update({'c': f'KP1.{p}.{_B(r.to_bytes(32, "big") + s_.to_bytes(32, "big"))}', 't': '2026-11-09'}); a.pop('v')
    return json.dumps(a, ensure_ascii=False)
ACC = mkacc(st=2, o=62000)
SEED = open('/home/claude/klapp-guide/src/tools/qa_seed.js').read()
NAV = "s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
MY = [{"id": "my:a1", "name": "Hydra Boost Serum", "brand": "Bioderma Pro", "art": "HB-30", "qty": 30, "unit": "мл", "use": "both", "min": 15, "cat": "serum", "when": "pm",
       "how": "2–3 капли на очищенную кожу лица и шеи вечером, похлопывающими движениями.", "note": "Заказываю у дистрибьютора, 2 недели доставка"},
      {"id": "my:a2", "name": "Пилинг миндальный 30%", "brand": "Derma Lab", "art": "ML-30", "qty": "", "unit": "мл", "use": "pro", "min": 7, "cat": "", "when": "", "how": "Нанести кистью на сухую кожу, нейтрализовать через 5–7 минут.", "note": ""},
      {"id": "my:a3", "name": "Альгинатная маска «Лифтинг»", "brand": "Mask Lab", "art": "AL-200", "qty": 200, "unit": "г", "use": "pro", "min": 20, "cat": "mask", "when": "", "how": "Развести водой 1:1, нанести шпателем, снять пластом через 20 минут.", "note": ""}]
PROTO = [{"id": "pp1", "name": "Лифтинг-уход с альгинатом", "goal": "Тонус и лифтинг для зрелой кожи, курс 6–8 процедур раз в неделю", "steps": [
    {"type": "item", "step": 1, "id": "pro:113", "min": "3", "note": ""},
    {"type": "my", "step": -1, "id": "my:a2", "min": "7", "note": "Т-зона и щёки, нейтрализация по протоколу"},
    {"type": "custom", "step": 0, "text": "Массаж по Жаке", "min": "15", "note": ""},
    {"type": "my", "step": -1, "id": "my:a3", "min": "20", "note": ""}]}]
EXTRA = f"""(()=>{{localStorage.setItem('klapp-my-v1',{json.dumps(json.dumps(MY, ensure_ascii=False))});
 const P=JSON.parse(localStorage.getItem('klapp-proto-v1')||'[]');{json.dumps(PROTO, ensure_ascii=False)}.forEach(x=>{{if(!P.find(p=>p.id===x.id))P.unshift(x);}});localStorage.setItem('klapp-proto-v1',JSON.stringify(P));
 const C=JSON.parse(localStorage.getItem('klapp-cab-v1'));const c=C.clients[0];if(!c.plans.find(p=>p.item==='my:a1'))c.plans.push({{id:'pmy',item:'my:a1',start:'2026-10-28',dose:.5,fpd:1,packs:1,area:'',status:'active',rebuy:0}});
 localStorage.setItem('klapp-cab-v1',JSON.stringify(C));
 localStorage.setItem('klapp-order-v1',JSON.stringify({{items:[{{id:'home:1715',art:'1715',qty:2}},{{id:'home:1705',art:'1705',qty:1}},{{id:'pro:202',art:'202',qty:1}}],comment:''}}));
 localStorage.setItem('klapp-pro',JSON.stringify({{salon:'Клиника «Эстетика»',phone:'+7 916 123-00-11',link:'@estetika.clinic'}}));
 localStorage.setItem('klapp-mgr',JSON.stringify({{n:'Валерия',ch:'tg',c:'valeria_klapp'}}));}})()"""


def session(p, ui='classic', theme='light', onb=True, w=390, h=800, seed=True, acc=True, grace=False, accv=None, js=''):
    b = p.chromium.launch(args=['--lang=ru-RU'])
    c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=3, has_touch=True, is_mobile=True, locale='ru-RU', timezone_id='Europe/Moscow')
    pg = c.new_page()
    pg.clock.install(time=datetime.datetime(2026, 11, 9, 11, 0, tzinfo=datetime.timezone(datetime.timedelta(hours=3))))
    pg.goto(APP)
    if seed: pg.evaluate(SEED); pg.evaluate(EXTRA)
    flags = "localStorage.setItem('klapp-onb','\"9.9\"');localStorage.setItem('klapp-seen-ver','\"9.9\"');" if onb else "localStorage.removeItem('klapp-onb');localStorage.removeItem('klapp-seen-ver');"
    accjs = (f"localStorage.setItem('klapp-terms','1');localStorage.setItem('klapp-acc',{json.dumps(accv or ACC)});" if acc else '') + \
            ("localStorage.setItem('klapp-terms','1');localStorage.setItem('klapp-acc-init','2026-10-01');localStorage.setItem('klapp-grace','2026-12-09');" if grace else '')
    pg.evaluate(f"""()=>{{{flags}{accjs}localStorage.setItem('klapp-ui','"{ui}"');localStorage.setItem('klapp-theme','"{theme}"');
      localStorage.setItem('klapp-intro-day',new Date().toISOString().slice(0,10));
      localStorage.setItem('klapp-hints',JSON.stringify({{catalog:1,pick:1,order:1,cclient:1,line:1,item:1,cab:1,visit:1,academy:1,tests:1,gloss:1,cards:1,cmp:1,proto:1,myl:1,honors:1,run:1}}));}}""")
    if js: pg.evaluate(js)
    pg.reload(); pg.wait_for_timeout(1400)
    pg.add_style_tag(content='.toast,#toast,.hint{display:none!important}')
    if onb: pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
    return b, pg


def shot(pg, name, state=None, js=None, scroll=None, wait=600, full=False):
    if state is not None: pg.evaluate(NAV, state); pg.wait_for_timeout(wait)
    if js: pg.evaluate(js); pg.wait_for_timeout(500)
    if scroll: pg.evaluate("sel=>{const e=document.querySelector(sel);const m=document.querySelector('#main');if(e)m.scrollTop=e.getBoundingClientRect().top+m.scrollTop-110;}", scroll); pg.wait_for_timeout(400)
    pg.screenshot(path=OUT + name + '.png', full_page=full); print(name)


def save_url(url, name):
    open(OUT + name, 'wb').write(base64.b64decode(url.split(',')[1])); print(name)


