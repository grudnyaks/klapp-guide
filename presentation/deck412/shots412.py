"""4.12: экраны для презентации и туториалов KLAPP Pro. Приложение — копия сборки с ТЕСТОВЫМ ключом кодов доступа
(в снимках действующий доступ «Мария Петрова · Клиника «Эстетика»» без настоящего кода). Было: экраны для презентации 4.11 и туториалов (390×800 @3x, 03.11.2026 11:00 МСК, демо-данные qa_seed + «Мои препараты»).
Запуск после сборки (_out/klapp-guide.html) → /tmp/d411/shots/; рамки — presentation/deck46/mock46.py."""
import base64, datetime, json, os
from playwright.sync_api import sync_playwright
OUT = '/tmp/d412/shots/'; os.makedirs(OUT, exist_ok=True)
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric.utils import decode_dss_signature
_B = lambda b: base64.urlsafe_b64encode(b).rstrip(b'=').decode()
_K = ec.generate_private_key(ec.SECP256R1()); _pn = _K.public_key().public_numbers()
_h = open('/home/claude/klapp-guide/_out/klapp-guide.html', encoding='utf-8').read()
_i0 = _h.index("const ACC_KEYS={s1:{x:'"); _i1 = _h.index('}}', _i0)
_h = _h[:_i0] + "const ACC_KEYS={s1:{x:'%s',y:'%s'}}" % (_B(_pn.x.to_bytes(32, 'big')), _B(_pn.y.to_bytes(32, 'big'))) + _h[_i1 + 2:]
open('/tmp/d412/app.html', 'w', encoding='utf-8').write(_h); APP = 'file:///tmp/d412/app.html'
_pl = _B(json.dumps({'v': 1, 'k': 's1', 'i': 'K7M2QX', 'n': 'Мария Петрова', 's': 'Клиника «Эстетика»', 'd': '2026-11-09', 'e': '2027-02-09'}, ensure_ascii=False, separators=(',', ':')).encode())
_r, _s = decode_dss_signature(_K.sign(('KP1.' + _pl).encode(), ec.ECDSA(hashes.SHA256())))
CODE = f'KP1.{_pl}.{_B(_r.to_bytes(32, "big") + _s.to_bytes(32, "big"))}'
ACC = json.dumps({'c': CODE, 'k': 's1', 'i': 'K7M2QX', 'n': 'Мария Петрова', 's': 'Клиника «Эстетика»', 'd': '2026-11-09', 'e': '2027-02-09', 't': '2026-11-09'}, ensure_ascii=False)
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


def session(p, ui='classic', theme='light', onb=True, w=390, h=800, seed=True, acc=True, grace=False):
    b = p.chromium.launch(args=['--lang=ru-RU'])
    c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=3, has_touch=True, is_mobile=True, locale='ru-RU', timezone_id='Europe/Moscow')
    pg = c.new_page()
    pg.clock.install(time=datetime.datetime(2026, 11, 9, 11, 0, tzinfo=datetime.timezone(datetime.timedelta(hours=3))))
    pg.goto(APP)
    if seed: pg.evaluate(SEED); pg.evaluate(EXTRA)
    flags = "localStorage.setItem('klapp-onb','\"9.9\"');localStorage.setItem('klapp-seen-ver','\"9.9\"');" if onb else "localStorage.removeItem('klapp-onb');localStorage.removeItem('klapp-seen-ver');"
    accjs = (f"localStorage.setItem('klapp-terms','1');localStorage.setItem('klapp-acc',{json.dumps(ACC)});" if acc else '') + \
            ("localStorage.setItem('klapp-terms','1');localStorage.setItem('klapp-acc-init','2026-10-01');localStorage.setItem('klapp-grace','2026-12-09');" if grace else '')
    pg.evaluate(f"""()=>{{{flags}{accjs}localStorage.setItem('klapp-ui','"{ui}"');localStorage.setItem('klapp-theme','"{theme}"');
      localStorage.setItem('klapp-intro-day',new Date().toISOString().slice(0,10));
      localStorage.setItem('klapp-hints',JSON.stringify({{catalog:1,pick:1,order:1,cclient:1,line:1,item:1,cab:1,visit:1,academy:1,tests:1,gloss:1,cards:1,cmp:1,proto:1,myl:1,honors:1,run:1}}));}}""")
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


with sync_playwright() as p:
    # первый запуск: знакомство
    b, pg = session(p, onb=False, seed=False)
    pg.wait_for_timeout(600); shot(pg, 't_onb1')
    nx = pg.locator('[data-onbnext]')
    for k in range(2, 6):
        if pg.locator('[data-onbnext]').count(): pg.locator('[data-onbnext]').first.click(); pg.wait_for_timeout(500); shot(pg, f't_onb{k}')
    b.close()

    b, pg = session(p)
    pg.evaluate(NAV, {'tab': 'academy', 'view': 'academy', 'am': 'tests'}); pg.wait_for_timeout(400)
    q = pg.locator('[data-qd]')
    shot(pg, 't_qday')
    if q.count(): q.first.click(); pg.wait_for_timeout(300)
    shot(pg, 't_home', {'tab': 'home', 'view': 'home'})
    shot(pg, 't_home2', js="()=>{document.querySelector('#main').scrollTop=700}")
    shot(pg, 't_search', {'tab': 'home', 'view': 'search', 'q': 'купероз'})
    shot(pg, 't_catalog', {'tab': 'catalog', 'view': 'catalog'})
    shot(pg, 't_line', {'tab': 'catalog', 'view': 'line', 'id': 'immun'})
    shot(pg, 't_item', {'tab': 'catalog', 'view': 'item', 'id': 'home:1715'})
    shot(pg, 't_item_act', {'tab': 'catalog', 'view': 'item', 'id': 'home:1715'}, scroll='#a-act')
    shot(pg, 't_item_inci', {'tab': 'catalog', 'view': 'item', 'id': 'home:1715'}, scroll='#a-inci')
    shot(pg, 't_gloss', {'tab': 'catalog', 'view': 'catalog', 'cs': 'act'})
    shot(pg, 't_gitem', {'tab': 'catalog', 'view': 'gitem', 'id': 'niacinamide'})
    pg.evaluate("()=>localStorage.setItem('klapp-cmp-v1',JSON.stringify(['home:1715','home:2505']))"); pg.reload(); pg.wait_for_timeout(1200)
    pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
    shot(pg, 't_cmp', {'tab': 'catalog', 'view': 'cmp'})
    shot(pg, 't_cmpbar', {'tab': 'catalog', 'view': 'item', 'id': 'home:2505'})
    pg.evaluate("()=>localStorage.setItem('klapp-cmp-v1','[]')"); pg.reload(); pg.wait_for_timeout(1200)
    pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
    shot(pg, 't_pick', {'tab': 'pick', 'view': 'pick'})
    pg.locator('[data-psym="rosacea"]').first.click(); pg.wait_for_timeout(200); pg.locator('[data-psym="sens"]').first.click(); pg.wait_for_timeout(300)
    shot(pg, 't_pick_res', js="()=>{document.querySelector('#main').scrollTop=260}")
    shot(pg, 't_schemes', {'tab': 'pick', 'view': 'pick', 'mode': 'schemes'})
    shot(pg, 't_pick_pro', {'tab': 'pick', 'view': 'pick', 'mode': 'step'})
    shot(pg, 't_kits', {'tab': 'pick', 'view': 'pick', 'mode': 'kits'})
    shot(pg, 't_spec', {'tab': 'pick', 'view': 'pick', 'mode': 'spec'})
    shot(pg, 't_kit', {'tab': 'catalog', 'view': 'item', 'id': 'kit:710'})
    shot(pg, 't_run_kit', {'tab': 'catalog', 'view': 'run', 'src': 'kit', 'id': 'kit:710'})
    shot(pg, 't_cab', {'tab': 'cab', 'view': 'cab'})
    shot(pg, 't_cab_low', js="()=>{const e=[...document.querySelectorAll('.grp')].find(x=>/Мои авторские/.test(x.textContent));if(e){const m=document.querySelector('#main');m.scrollTop=e.getBoundingClientRect().top+m.scrollTop-110}}")
    shot(pg, 't_cedit', {'tab': 'cab', 'view': 'cedit'})
    shot(pg, 't_client', {'tab': 'cab', 'view': 'cclient', 'id': 'c1'})
    shot(pg, 't_client_plans', js="()=>{const e=[...document.querySelectorAll('.grp')].find(x=>/Назначения/.test(x.textContent));if(e){const m=document.querySelector('#main');m.scrollTop=e.getBoundingClientRect().top+m.scrollTop-110}}")
    shot(pg, 't_visit1', {'tab': 'cab', 'view': 'cvisit', 'cid': 'c1'})
    pg.locator('[data-sym="rosacea"]').first.click(); pg.locator('[data-sym="sens"]').first.click(); pg.wait_for_timeout(200)
    shot(pg, 't_visit1b')
    pg.locator('[data-vstep="2"]').first.click(); pg.wait_for_timeout(400); shot(pg, 't_visit2')
    pg.locator('[data-vstep="3"]').first.click(); pg.wait_for_timeout(400); shot(pg, 't_visit3')
    pid = pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-cab-v1')).clients[0].plans[0].id")
    shot(pg, 't_plan', {'tab': 'cab', 'view': 'cplan', 'cid': 'c1', 'pid': pid})
    shot(pg, 't_plan_pick', {'tab': 'cab', 'view': 'cplan', 'cid': 'c1'})
    shot(pg, 't_quick', {'tab': 'cab', 'view': 'cquick', 'cid': 'c1'})
    shot(pg, 't_myl', {'tab': 'cab', 'view': 'myl'})
    shot(pg, 't_myp', {'tab': 'cab', 'view': 'myp', 'id': 'my:a1'})
    shot(pg, 't_myp2', js="()=>{document.querySelector('#main').scrollTop=640}")
    shot(pg, 't_proto_edit', {'tab': 'cab', 'view': 'proto', 'id': 'pp1'})
    shot(pg, 't_protov', {'tab': 'cab', 'view': 'protov', 'id': 'pp1'})
    shot(pg, 't_run_proto', {'tab': 'cab', 'view': 'run', 'src': 'proto', 'id': 'pp1'})
    pg.evaluate(NAV, {'tab': 'cab', 'view': 'run', 'src': 'proto', 'id': 'pp1'}); pg.wait_for_timeout(300)
    nb = pg.locator('[data-rgo="1"]')
    if nb.count(): nb.first.click(); pg.wait_for_timeout(400); shot(pg, 't_run_proto2')
    shot(pg, 't_order', {'tab': 'cab', 'view': 'order'})
    shot(pg, 't_settings', {'tab': 'home', 'view': 'settings'})
    shot(pg, 't_set_mgr', {'tab': 'home', 'view': 'settings'}, js="()=>{const e=[...document.querySelectorAll('.grp,h2,.lkh')].find(x=>/Мой менеджер/.test(x.textContent));if(e){const m=document.querySelector('#main');m.scrollTop=e.getBoundingClientRect().top+m.scrollTop-110}}")
    shot(pg, 't_set_pro', js="()=>{const e=[...document.querySelectorAll('.grp,h2,.lkh')].find(x=>/Мои контакты/.test(x.textContent));if(e){const m=document.querySelector('#main');m.scrollTop=e.getBoundingClientRect().top+m.scrollTop-110}}")
    shot(pg, 't_set_look', js="()=>{const e=document.querySelector('.lkh');if(e){const m=document.querySelector('#main');m.scrollTop=e.getBoundingClientRect().top+m.scrollTop-110}}")
    shot(pg, 't_help', {'tab': 'home', 'view': 'help'})
    shot(pg, 't_tests', {'tab': 'academy', 'view': 'academy', 'am': 'tests'})
    pg.evaluate(NAV, {'tab': 'academy', 'view': 'academy', 'am': 'tests'}); pg.wait_for_timeout(300)
    pg.locator('[data-qstart="line:immun"]').first.click(); pg.wait_for_timeout(700); shot(pg, 't_quiz')
    o = pg.locator('[data-qa]')
    if o.count(): o.first.click(); pg.wait_for_timeout(500); shot(pg, 't_quiz_ans')
    shot(pg, 't_cards', {'tab': 'academy', 'view': 'academy', 'am': 'cards'})
    pg.locator('[data-fcflip]').first.click(); pg.wait_for_timeout(700); shot(pg, 't_cards_flip')
    shot(pg, 't_coll', {'tab': 'academy', 'view': 'academy', 'am': 'honors'}, scroll='#a-coll')
    shot(pg, 't_honors', {'tab': 'academy', 'view': 'academy', 'am': 'honors'})
    pg.locator('[data-stinfo]').first.click(); pg.wait_for_timeout(500); shot(pg, 't_status')
    pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
    shot(pg, 't_glow', {'tab': 'home', 'view': 'glow'})
    shot(pg, 't_brand', {'tab': 'academy', 'view': 'academy', 'am': 'brand'})
    # «Моя рекомендация»: окно и картинка
    pg.evaluate(NAV, {'tab': 'catalog', 'view': 'item', 'id': 'home:1715'}); pg.wait_for_timeout(400)
    pg.locator('[data-recsh]').first.click(); pg.wait_for_timeout(2600); shot(pg, 't_rec_modal')
    src = pg.locator('#fmtm img').first.get_attribute('src')
    if src and src.startswith('data:'): save_url(src, 'img_rec.png')
    pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
    # бланки: классика
    r = pg.evaluate("()=>__klappSheet('care','c1')"); save_url(r['url'], 'img_care_neutral_classic.jpg')
    r = pg.evaluate("()=>__klappSheet('proto','pp1')"); save_url(r['url'], 'img_proto_neutral.jpg')
    # окно отправки шпаргалки
    pg.evaluate(NAV, {'tab': 'cab', 'view': 'cclient', 'id': 'c1'}); pg.wait_for_timeout(400)
    pg.locator('[data-share="c1"]').first.click(); pg.wait_for_timeout(800); shot(pg, 't_share_modal')
    pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
    # ===== 4.11 =====
    shot(pg, 't_alt_item', {'tab': 'catalog', 'view': 'item', 'id': 'home:176'})
    pg.locator('[data-alt="home:176"]').first.click(); pg.wait_for_timeout(600); shot(pg, 't_alt')
    pg.locator('#fmtm .altrow').first.click(); pg.wait_for_timeout(500); shot(pg, 't_alt_det')
    pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
    shot(pg, 't_kit_alt', {'tab': 'catalog', 'view': 'item', 'id': 'kit:710'})
    pg.locator('[data-alt="kit:710"]').first.click(); pg.wait_for_timeout(600); shot(pg, 't_alt_kit')
    pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
    shot(pg, 't_soon', {'tab': 'catalog', 'view': 'item', 'id': 'home:1113'})
    shot(pg, 't_ult_pro', {'tab': 'catalog', 'view': 'item', 'id': 'pro:171'})
    pg.evaluate(NAV, {'tab': 'pick', 'view': 'pick', 'mode': 'schemes', 'sg': 'age'}); pg.wait_for_timeout(400)
    pg.locator('details.scheme summary').first.click(); pg.wait_for_timeout(300)
    shot(pg, 't_sch_open', js="()=>{const e=document.querySelector('details.scheme[open]');const m=document.querySelector('#main');m.scrollTop=e.getBoundingClientRect().top+m.scrollTop-110}")
    shot(pg, 't_sch_btns', js="()=>{const e=document.querySelector('details.scheme[open] .schbtns');const m=document.querySelector('#main');m.scrollTop=e.getBoundingClientRect().top+m.scrollTop-520}")
    pg.locator('details.scheme[open] .schx').first.click(); pg.wait_for_timeout(500); shot(pg, 't_sch_rep')
    pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}"); pg.wait_for_timeout(400)
    pg.locator('details.scheme[open] [data-schsh]').first.click(); pg.wait_for_timeout(900); shot(pg, 't_sch_share')
    pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
    cid = pg.evaluate("()=>{const d=JSON.parse(document.getElementById('data').textContent);return d.comps.find(c=>c.n==='PHENOXYETHANOL').id}")
    pg.evaluate(NAV, {'tab': 'catalog', 'view': 'comp', 'id': cid}); pg.wait_for_timeout(400)
    pg.locator('.cosd summary').first.click(); pg.wait_for_timeout(300); shot(pg, 't_comp', js="()=>{document.querySelector('#main').scrollTop=160}")
    pg.evaluate(NAV, {'tab': 'cab', 'view': 'order'}); pg.wait_for_timeout(400)
    if pg.locator('#oq').count(): pg.fill('#oq', 'сыворотки'); pg.wait_for_timeout(400)
    shot(pg, 't_order_search', js="()=>{const e=document.querySelector('#oq');const m=document.querySelector('#main');m.scrollTop=e.getBoundingClientRect().top+m.scrollTop-110}")
    pg.evaluate("()=>{const C=JSON.parse(localStorage.getItem('klapp-cab-v1'));C.clients[1].consent=false;localStorage.setItem('klapp-cab-v1',JSON.stringify(C));}"); pg.reload(); pg.wait_for_timeout(1200)
    pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
    c2 = pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-cab-v1')).clients[1].id")
    shot(pg, 't_consent_card', {'tab': 'cab', 'view': 'cclient', 'id': c2}, scroll='.pdbox')
    for i, u in enumerate(pg.evaluate(f"()=>__klappConsent('{c2}')")): save_url(u, f'img_consent{i}.png')
    shot(pg, 't_backup', {'tab': 'cab', 'view': 'cab'}, scroll='[data-cexport]')
    t = pg.evaluate("()=>__klappHonors([{id:1,scope:'line:immun',pct:100,date:0,correct:1,total:1,wrong:[],sec:1},{id:2,scope:'line:cpure',pct:96,date:0,correct:1,total:1,wrong:[],sec:1},{id:3,scope:'line:aclassic',pct:82,date:0,correct:1,total:1,wrong:[],sec:1},{id:4,scope:'cat:home',pct:88,date:0,correct:1,total:1,wrong:[],sec:1}])")
    open(OUT + 'honors_text.txt', 'w').write(t)
    b.close()

    # фирменные бланки в цвете дизайна (без своих препаратов)
    for ui in ['glass', 'aurora']:
        b, pg = session(p, ui=ui)
        pg.evaluate("()=>{const C=JSON.parse(localStorage.getItem('klapp-cab-v1'));C.clients[0].plans=C.clients[0].plans.filter(p=>!p.item.startsWith('my:'));localStorage.setItem('klapp-cab-v1',JSON.stringify(C));}")
        pg.reload(); pg.wait_for_timeout(1200)
        r = pg.evaluate("()=>__klappSheet('care','c1')"); save_url(r['url'], f'img_care_{ui}.jpg')
        if ui == 'glass':
            vid = pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-cab-v1')).clients[0].visits[0].id")
            r = pg.evaluate(f"()=>__klappSheet('visit','c1','{vid}')"); save_url(r['url'], 'img_visit_glass.jpg')
            shot(pg, 'g_home', {'tab': 'home', 'view': 'home'})
        b.close()
    b, pg = session(p, ui='cloud')
    r = pg.evaluate("()=>__klappSheet('care','c1')"); save_url(r['url'], 'img_care_neutral_cloud.jpg'); b.close()

    # игра «Лаборатория Клаппа»
    b, pg = session(p, ui='glass')
    pg.evaluate("()=>__klappGame.open()"); pg.wait_for_timeout(2500); shot(pg, 'g_game_menu')
    pg.locator('[data-gmplay]').first.click(); pg.wait_for_timeout(500)
    pg.evaluate("()=>{__klappGame.grant(12);const g=__klappGame.raw();[[0,60],[1,120],[2,190],[3,260],[4,320],[5,90],[6,210],[7,300],[2,150],[1,40],[8,250],[0,340]].forEach(([lv,x],i)=>__klappGame.put(lv,x,g.H-40-(i%4)*50));}")
    pg.wait_for_timeout(2500); shot(pg, 'g_game_play')
    pg.locator('[data-gmzap]').first.click(); pg.wait_for_timeout(500); shot(pg, 'g_game_boost')
    b.close()
    # ===== 4.12: доступ по коду =====
    b, pg = session(p, ui='aurora', theme='dark'); shot(pg, 'd_home_aurora_dark', {'tab': 'home', 'view': 'home'}); b.close()
    b, pg = session(p, ui='cloud'); shot(pg, 'd_home_cloud', {'tab': 'home', 'view': 'home'}); b.close()
    b, pg = session(p, ui='glass'); shot(pg, 'a_set_acc', {'tab': 'home', 'view': 'settings'}, scroll='.accst'); b.close()
    b, pg = session(p, acc=False, grace=True); shot(pg, 'a_grace', {'tab': 'home', 'view': 'home'}); b.close()
    b, pg = session(p, onb=False, seed=False, acc=False)
    pg.wait_for_timeout(500); shot(pg, 'a_terms')
    pg.locator('[data-accterms]').click(); pg.wait_for_timeout(600); shot(pg, 'a_code')
    pg.locator('[data-acclater]').click(); pg.wait_for_timeout(600); shot(pg, 'a_demo_home')
    pg.evaluate(NAV, {'tab': 'catalog', 'view': 'item', 'id': 'home:1715'}); pg.wait_for_timeout(500)
    pg.locator('[data-oq]').first.click(); pg.wait_for_timeout(500); shot(pg, 'a_demo_lock')
    b.close()
print('готово')
