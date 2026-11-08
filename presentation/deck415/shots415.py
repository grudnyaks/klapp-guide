"""4.15: экраны для презентации команде, туториала косметолога и туториала тренера → /tmp/d415/shots/.
Запуск после сборки (_out/klapp-guide.html): python3 deck415/shots415.py; рамки — deck46/mock46.py и deck412/mock_dev.py.
Код в снимках — тестовый ключ (как в 4.12): Мария Петрова, ступень «Специалист», оборот 62 000 ₽; тренер — ступень «Эксперт» + tr."""
import json, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from shots415_base import *  # session, shot, mkacc, NAV, OUT

MYSCH = [{'id': 'm1', 'title': 'Анна — жирная кожа, зима', 'note': 'Вводите средства по одному, раз в неделю.', 'grp': 'my',
          'r': [{'a': '1715', 't': ''}, {'a': '1705', 't': ''}, {'a': '2505', 't': ''}], 'x': [{'a': '1712', 't': ''}]}]
JS_MYS = f"localStorage.setItem('klapp-mysch',{json.dumps(json.dumps(MYSCH, ensure_ascii=False))});"
# опыт ~3200 XP + отмеченный «Мастер» (праздник уже показан) — для плашки со знаком статуса знаний
JS_XP = "(()=>{const k='klapp-quiz-v1';const q=JSON.parse(localStorage.getItem(k)||'{\"att\":[]}');q.bestc=Object.assign({},q.bestc,{xp1:1500});q.secret=Object.assign({},q.secret,{master:'2026-11-08T10:00:00Z'});localStorage.setItem(k,JSON.stringify(q));})();"
JS_PTH = "localStorage.setItem('klapp-path',JSON.stringify({done:{'edu:Базовый семинар III ступени «Домашний уход»':'02.11.2026','c:Регистрация на klapprussia.ru':'01.10.2026','c:Вступление в чат @klappcosmeticsrussia':'01.10.2026'}}));"
TRN = mkacc(st=4, o=260000, tr=1, ml='https://drive.google.com/file/d/xxx/view')
CLR = "()=>document.querySelectorAll('.fmtm,.celeb,#onb').forEach(e=>e.remove())"

with sync_playwright() as p:
    # ===== Своя схема (4.13) =====
    b, pg = session(p, js=JS_MYS)
    pg.evaluate(NAV, {'tab': 'pick', 'view': 'pick', 'mode': 'schemes', 'sg': 'my'}); pg.wait_for_timeout(500)
    pg.locator('details.scheme summary').first.click(); pg.wait_for_timeout(300)
    shot(pg, 's_my_list')
    shot(pg, 's_my_edit', {'tab': 'pick', 'view': 'mysch', 'id': 'm1'})
    pg.locator('[data-mysadd="r"]').click(); pg.wait_for_selector('#mysq'); pg.fill('#mysq', 'сыворотка'); pg.wait_for_timeout(500); shot(pg, 's_my_pick')
    pg.evaluate(CLR)
    pg.evaluate(NAV, {'tab': 'pick', 'view': 'pick', 'mode': 'schemes', 'sg': 'task'}); pg.wait_for_timeout(400)
    pg.locator('details.scheme summary').first.click(); pg.wait_for_timeout(300)
    shot(pg, 's_copy', scroll='details.scheme[open] [data-myscopy]')
    b.close()

    # ===== Мой путь, ступень, аттестация (4.14) =====
    b, pg = session(p, js=JS_PTH)
    shot(pg, 'p_path', {'tab': 'academy', 'view': 'academy', 'am': 'path'})
    shot(pg, 'p_path2', scroll='.pthb')
    shot(pg, 'p_path3', js="()=>{const m=document.querySelector('#main');m.scrollTop=m.scrollHeight}")
    pg.evaluate(NAV, {'tab': 'academy', 'view': 'academy', 'am': 'path'}); pg.wait_for_timeout(400)
    pg.locator('.st').first.click(); pg.wait_for_timeout(500); shot(pg, 'p_ladder')
    pg.evaluate(CLR)
    pg.evaluate(NAV, {'tab': 'academy', 'view': 'academy', 'am': 'path'}); pg.wait_for_timeout(400)
    pg.locator('[data-qstart="att:3"]').click(); pg.wait_for_timeout(700); shot(pg, 'p_att_q')
    # прогнать аттестацию: ответы по порядку (часть верных)
    for k in range(40):
        a = pg.locator('[data-qa]')
        if not a.count(): break
        a.nth(k % 2).click(); pg.wait_for_timeout(120)
        nx = pg.locator('[data-qnext]')
        if nx.count(): nx.first.click(); pg.wait_for_timeout(120)
    pg.wait_for_timeout(1500)
    # для наглядности — сданная аттестация: 35 из 40 (88%)
    aid = pg.evaluate("""()=>{const k='klapp-quiz-v1';const q=JSON.parse(localStorage.getItem(k));const a=q.att.find(x=>x.scope==='att:3');
      a.correct=35;a.pct=88;a.wrong=a.wrong.slice(0,5);q.bestc=Object.assign({},q.bestc,{'att:3':35});localStorage.setItem(k,JSON.stringify(q));return a.id;}""")
    pg.reload(); pg.wait_for_timeout(1400); pg.evaluate(CLR)
    shot(pg, 'p_att_res', {'tab': 'tests', 'view': 'qres', 'id': aid}, wait=1200)
    shot(pg, 'p_path_after', {'tab': 'academy', 'view': 'academy', 'am': 'path'}, scroll='[data-pthsend]')
    shot(pg, 'p_honors', {'tab': 'academy', 'view': 'academy', 'am': 'honors'})
    b.close()
    # без кода — «Новичок, ступень не присвоена»
    b, pg = session(p, accv=mkacc())
    shot(pg, 'p_path_new', {'tab': 'academy', 'view': 'academy', 'am': 'path'})
    b.close()
    # статус знаний: праздник «Мастер» и знак на плашке (только для презентации команде)
    b, pg = session(p, ui='glass', js=JS_XP.replace("master:'2026-11-08T10:00:00Z'", "x:0"))
    pg.evaluate(NAV, {'tab': 'academy', 'view': 'academy', 'am': 'honors'}); pg.wait_for_timeout(6500); shot(pg, 'p_master_cel')
    pg.evaluate(CLR); pg.wait_for_timeout(300); shot(pg, 'p_master_plate')
    pg.evaluate(NAV, {'tab': 'academy', 'view': 'academy', 'am': 'path'}); pg.wait_for_timeout(400)
    pg.locator('.st').first.click(); pg.wait_for_timeout(500); shot(pg, 'p_ladder_x', js="()=>{const c=document.querySelector('.fmtc');if(c)c.scrollTop=c.scrollHeight}")
    b.close()

    # ===== Тренерская (4.15) =====
    b, pg = session(p, ui='glass', accv=TRN, js="localStorage.removeItem('klapp-trainer');")
    pg.evaluate(NAV, {'tab': 'academy', 'view': 'academy', 'am': 'tests'}); pg.wait_for_timeout(1200); shot(pg, 'tr_hi')
    pg.evaluate(CLR)
    shot(pg, 'tr_main', {'tab': 'academy', 'view': 'academy', 'am': 'trainer'})
    shot(pg, 'tr_tips', scroll='.trn-tip')
    pg.locator('.trn-tip summary').nth(1).click(); pg.wait_for_timeout(300); shot(pg, 'tr_tips_open', scroll='.trn-tip')
    pg.locator('.trn-l summary').nth(0).click(); pg.wait_for_timeout(300); pg.locator('[data-trnl="0"]').click(); pg.wait_for_timeout(500)
    pg.locator('.trn-l summary').nth(2).click(); pg.wait_for_timeout(300); shot(pg, 'tr_lesson', scroll='.trn-l.on')
    shot(pg, 'tr_exp', scroll='.trn-l[open] .trn-x')
    shot(pg, 'tr_settings', {'tab': 'home', 'view': 'settings'}, scroll='.accst')
    b.close()
    b, pg = session(p, ui='classic', accv=TRN, js="localStorage.setItem('klapp-trainer',JSON.stringify({done:{},hi:'K7M2QX'}));")
    shot(pg, 'tr_main_classic', {'tab': 'academy', 'view': 'academy', 'am': 'trainer'})
    b.close()

    # ===== Генератор кодов (тестовый ключ, без секретов) =====
    g = open('/home/claude/klapp-guide/src/tools/acc_generator.html', encoding='utf-8').read().replace('const JWK=__JWK__;', "const JWK={kid:'s1',x:'x',y:'y',d:'d'};")
    open('/tmp/d415/gen.html', 'w', encoding='utf-8').write(g)
    bb = p.chromium.launch(); gp = bb.new_page(viewport={'width': 900, 'height': 1000}, device_scale_factor=2)
    gp.goto('file:///tmp/d415/gen.html'); gp.wait_for_timeout(500)
    gp.fill('#n', 'Ирина Смирнова'); gp.fill('#s', 'Студия «Лицо»'); gp.select_option('#st', '3'); gp.fill('#o', '120000'); gp.check('#tr')
    gp.screenshot(path=OUT + 'gen_form.png', clip={'x': 0, 'y': 0, 'width': 900, 'height': 640}); print('gen_form')
    bb.close()
print('готово')
