"""Генератор кодов: роли, подпись, журнал, восстановление и старые записи.
Используется только одноразовый тестовый ключ; настоящий генератор и сеть не нужны.
Запуск: python3 tools/qa_generator.py
"""
import base64, json, os, re, tempfile
from pathlib import Path
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric.utils import decode_dss_signature
from playwright.sync_api import sync_playwright

bad = []
def chk(name, cond, evidence=''):
    print(('✓ ' if cond else '✗ ') + name + ('' if cond else '  ' + str(evidence)))
    if not cond:
        bad.append(name)

def b64u(n):
    return base64.urlsafe_b64encode(n.to_bytes(32, 'big')).rstrip(b'=').decode()

def B(raw):
    return base64.urlsafe_b64encode(raw).rstrip(b'=').decode()

def payload(code):
    s = code.split('.')[1]
    return json.loads(base64.urlsafe_b64decode(s + '=' * (-len(s) % 4)))

def from_msg(msg):
    m = re.search(r'KP1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+', msg)
    assert m, msg[-500:]
    return m.group(0)

key = ec.generate_private_key(ec.SECP256R1())
pub = key.public_key().public_numbers()
jwk = {
    'kty': 'EC', 'crv': 'P-256',
    'x': b64u(pub.x), 'y': b64u(pub.y),
    'd': b64u(key.private_numbers().private_value),
    'kid': 'qa-generator', 'ext': True,
}

def signed_old(i, **extra):
    pl = {
        'v': 1, 'k': 'qa-generator', 'i': i,
        'n': 'Анна Старый', 's': 'Салон «Архив»',
        'd': '2026-01-10', 'e': '2099-01-01',
    }
    pl.update(extra)
    p = B(json.dumps(pl, ensure_ascii=False, separators=(',', ':')).encode())
    r, s = decode_dss_signature(key.sign(('KP1.' + p).encode(), ec.ECDSA(hashes.SHA256())))
    return 'KP1.' + p + '.' + B(r.to_bytes(32, 'big') + s.to_bytes(32, 'big'))

root = Path(__file__).resolve().parent
html = (root / 'acc_generator.html').read_text().replace(
    '__JWK__', json.dumps(jwk, separators=(',', ':')), 1
)
f = tempfile.NamedTemporaryFile('w', suffix='.html', delete=False)
f.write(html)
f.close()

try:
    with sync_playwright() as p:
        browser = p.chromium.launch()
        pg = browser.new_page(viewport={'width': 360, 'height': 800})
        external = []
        pg.on('request', lambda r: external.append(r.url) if r.url.startswith(('http:', 'https:')) else None)
        pg.route('http*://**', lambda r: r.abort())
        pg.on('dialog', lambda d: d.accept())
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.add_init_script("""
          window.__copied=[];
          try{Object.defineProperty(navigator,'clipboard',{configurable:true,
            value:{writeText:async t=>window.__copied.push(t)}});}catch(e){}
        """)
        pg.goto(Path(f.name).as_uri())
        pg.wait_for_timeout(300)

        expected_roles = ['c', 'm', 't', 'p', 'k', 'r', 'b']
        roles = pg.eval_on_selector_all('#role option', 'els=>els.map(e=>e.value)')
        chk('остались семь ролей и один вариант косметолога', roles == expected_roles, roles)
        chk('переключатели программы, региона и роль cr удалены',
            pg.locator('#st,#rg,#role option[value="cr"]').count() == 0)
        chk('узкий экран без горизонтальной прокрутки',
            pg.evaluate('()=>document.documentElement.scrollWidth<=innerWidth'),
            pg.evaluate('()=>[document.documentElement.scrollWidth,innerWidth]'))
        pg.screenshot(path='/tmp/qa_generator_mobile.png', full_page=True)

        # Новый обычный косметолог.
        pg.fill('#n', 'Анна Тест')
        pg.fill('#s', 'Салон «Тест»')
        pg.select_option('#m', '0')
        pg.click('#go')
        pg.wait_for_timeout(700)
        msg = pg.input_value('#msg')
        chk('код создан и самопроверен',
            'создан и проверен' in pg.inner_text('#chk') and 'KP1.' in msg,
            pg.inner_text('#chk'))
        code = from_msg(msg)
        pl = payload(code)
        chk('новый код косметолога без r, rg, st и np',
            all(k not in pl for k in ('r', 'rg', 'st', 'np')) and pl.get('n') == 'Анна Тест', pl)
        chk('сообщение без ступени и региональной программы',
            all(x not in msg.lower() for x in ('ступень', 'региональная программа', 'программа развития')), msg[:400])
        hist = pg.evaluate("()=>st('kp-hist')")
        chk('журнал нового кода без прежних полей',
            len(hist) == 1 and hist[0]['r'] == 'c' and hist[0]['code'] == code
            and all(k not in hist[0] for k in ('rg', 'st', 'np')), hist)
        tsv = pg.evaluate('()=>LAST.tsv').split('\t')
        chk('TSV: прежнее число столбцов, столбец ступени пуст',
            len(tsv) == 10 and tsv[0] == pl['i'] and tsv[1] == 'Анна Тест' and tsv[7] == '', tsv)
        chk('карта подписки по-прежнему создаётся',
            pg.is_visible('#cardw') and pg.eval_on_selector('#card', 'c=>c.width===1200&&c.height===756'))

        pg.reload()
        pg.wait_for_timeout(300)
        chk('журнал остаётся после перезапуска и показывает роль',
            pg.locator('#hist tr').count() == 1 and 'Косметолог' in pg.inner_text('#hist')
            and 'Ступень' not in pg.inner_text('body'), pg.inner_text('#hist'))

        # Восстановление и повторное копирование нового кода.
        pg.evaluate("()=>document.querySelector('#rmsg').closest('details').open=true")
        pg.fill('#rmsg', msg)
        pg.click('#rgo')
        pg.wait_for_timeout(200)
        chk('восстановление узнаёт код без дубля',
            pl['i'] in pg.inner_text('#rout') and pg.evaluate("()=>st('kp-hist').length") == 1,
            pg.inner_text('#rout'))
        pg.click('[data-hm="0"]')
        pg.wait_for_timeout(150)
        copied = pg.evaluate('()=>window.__copied')
        chk('повторное сообщение сохраняет код и остаётся очищенным',
            bool(copied) and code in copied[-1]
            and all(x not in copied[-1].lower() for x in ('ступень', 'региональная программа')),
            copied[-1][-350:] if copied else '')
        pg.click('[data-h="0"]')
        pg.wait_for_timeout(150)
        copied = pg.evaluate('()=>window.__copied')
        chk('строка журнала повторно копируется с пустым столбцом ступени',
            bool(copied) and len(copied[-1].split('\t')) == 10
            and copied[-1].split('\t')[0] == pl['i'] and copied[-1].split('\t')[7] == '')

        # Сохранение и повторная загрузка журнала.
        with pg.expect_download() as download_info:
            pg.click('#jsave')
        journal_file = download_info.value.path()
        saved = json.loads(Path(journal_file).read_text())
        chk('журнал сохраняется в файл', saved.get('kind') == 'klapp-codes' and len(saved.get('hist', [])) == 1)
        pg.evaluate("""async()=>{const H=st('kp-hist');await jLoad(new File([
          JSON.stringify({kind:'klapp-codes',hist:H})],'journal.json',{type:'application/json'}));}""")
        chk('загрузка журнала не создаёт дубликаты', pg.evaluate("()=>st('kp-hist').length") == 1)

        # Реальный подписанный код прежнего формата.
        old_code = signed_old('OLDST2', st=2, rg=1, np=1, o=62000)
        old_msg = ('Здравствуйте, Анна!\nСтупень в программе развития KLAPP: Специалист.\n'
                   + old_code + '\n\nВ коде включена региональная программа KLAPP.')
        pg.fill('#rmsg', old_msg)
        pg.click('#rgo')
        pg.wait_for_timeout(250)
        old_entries = pg.evaluate("()=>st('kp-hist').filter(x=>x.i==='OLDST2')")
        chk('старый st/rg/np/o-код восстанавливается как обычный косметолог',
            len(old_entries) == 1 and old_entries[0]['r'] == 'c'
            and all(k not in old_entries[0] for k in ('st', 'rg', 'np', 'o')), old_entries)
        pg.fill('#rmsg', old_msg)
        pg.click('#rgo')
        pg.wait_for_timeout(150)
        chk('повторное восстановление старого кода не создаёт дубль',
            pg.evaluate("()=>st('kp-hist').filter(x=>x.i==='OLDST2').length") == 1)

        # Импорт прежней записи журнала и очистка её сообщения.
        legacy_code = signed_old('OLDJRN1', st=4, rg=1, np=1)
        legacy = {
            'i': 'OLDJRN1', 'n': 'Ирина Архив', 's': 'Старый журнал',
            'd': '2026-01-11', 'e': '2099-01-01', 'st': 4, 'rg': 1, 'np': 1,
            'tr': 0, 'r': 'c', 'code': legacy_code,
        }
        pg.evaluate("""async x=>{await jLoad(new File([JSON.stringify({kind:'klapp-codes',hist:[x]})],
          'old-journal.json',{type:'application/json'}));}""", legacy)
        chk('старая запись журнала импортируется',
            pg.evaluate("()=>st('kp-hist').some(x=>x.i==='OLDJRN1')"))
        legacy_tpl = ('Здравствуйте, {имя}!\nВаш доступ открыт {срок}.\n'
                      'Ступень в программе развития KLAPP: {ступень}.\n{код}')
        pg.evaluate("t=>st('kp-tpl',t)", legacy_tpl)
        pg.reload()
        pg.wait_for_timeout(300)
        idx = pg.evaluate("()=>st('kp-hist').findIndex(x=>x.i==='OLDJRN1')")
        pg.click(f'[data-hm="{idx}"]')
        pg.wait_for_timeout(150)
        copied = pg.evaluate('()=>window.__copied')
        chk('повторное сообщение старой записи очищено от прежнего шаблона',
            bool(copied) and legacy_code in copied[-1]
            and all(x not in copied[-1].lower() for x in ('ступень', 'региональная программа', '{ступень}')),
            copied[-1] if copied else '')
        chk('старая запись показана по роли, без ступени и региона',
            'Ирина Архив' in pg.inner_text('#hist') and 'Эксперт' not in pg.inner_text('#hist')
            and 'регион' not in pg.inner_text('#hist').lower(), pg.inner_text('#hist'))

        # Другая роль не наследует прежние признаки.
        pg.evaluate("()=>localStorage.removeItem('kp-tpl')")
        pg.reload()
        pg.wait_for_timeout(300)
        pg.select_option('#role', 'm')
        pg.fill('#n', 'Мария Менеджер')
        pg.select_option('#m', '3')
        pg.click('#go')
        pg.wait_for_timeout(650)
        msg2 = pg.input_value('#msg')
        code2 = from_msg(msg2)
        pl2 = payload(code2)
        chk('менеджер сохраняет r=m без старых полей',
            pl2.get('r') == 'm' and all(k not in pl2 for k in ('rg', 'st', 'np')), pl2)
        chk('сообщение менеджера содержит роль, но не ступень',
            'Роль: менеджер' in msg2 and 'Ступень' not in msg2, msg2[:300])

        with pg.expect_download() as download_info:
            pg.click('#csv')
        csv_text = Path(download_info.value.path()).read_text(encoding='utf-8-sig')
        chk('CSV содержит роль вместо ступени',
            csv_text.splitlines()[0] == 'Номер кода;Имя;Салон;Выдан;Действует до;Роль;Тренер'
            and 'Менеджер' in csv_text and 'Ступень' not in csv_text, csv_text.splitlines()[:2])

        pg.set_viewport_size({'width': 1280, 'height': 900})
        pg.wait_for_timeout(150)
        chk('десктопная компоновка без горизонтальной прокрутки',
            pg.evaluate('()=>document.documentElement.scrollWidth<=innerWidth'))
        pg.screenshot(path='/tmp/qa_generator_desktop.png', full_page=True)
        chk('внешней сети нет', not external, external[:3])
        chk('ошибок JS нет', not errs, errs[:3])
        browser.close()
finally:
    os.unlink(f.name)

print('ИТОГ: всё чисто' if not bad else f'ИТОГ: {len(bad)} ✗')
raise SystemExit(1 if bad else 0)
