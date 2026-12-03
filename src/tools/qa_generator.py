"""Генератор кодов: обычный/региональный косметолог, подпись, журнал и восстановление.
Используется только одноразовый тестовый ключ; настоящий генератор и сеть не нужны.
Запуск: python3 tools/qa_generator.py
"""
import base64,json,os,tempfile
from pathlib import Path
from cryptography.hazmat.primitives.asymmetric import ec
from playwright.sync_api import sync_playwright

bad=[]
def chk(name,cond,evidence=''):
    print(('✓ ' if cond else '✗ ')+name+('' if cond else '  '+str(evidence)))
    if not cond:bad.append(name)
def b64u(n):
    return base64.urlsafe_b64encode(n.to_bytes(32,'big')).rstrip(b'=').decode()
def payload(code):
    s=code.split('.')[1]
    return json.loads(base64.urlsafe_b64decode(s+'='*(-len(s)%4)))

key=ec.generate_private_key(ec.SECP256R1())
pub=key.public_key().public_numbers()
jwk={'kty':'EC','crv':'P-256','x':b64u(pub.x),'y':b64u(pub.y),'d':b64u(key.private_numbers().private_value),'kid':'qa-generator','ext':True}
root=Path(__file__).resolve().parent
html=(root/'acc_generator.html').read_text().replace('__JWK__',json.dumps(jwk,separators=(',',':')),1)
f=tempfile.NamedTemporaryFile('w',suffix='.html',delete=False)
f.write(html);f.close()
try:
  with sync_playwright() as p:
    browser=p.chromium.launch();pg=browser.new_page()
    pg.route('http*://**',lambda r:r.abort())
    pg.on('dialog',lambda d:d.accept())
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("""window.__copied=[];try{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>window.__copied.push(t)}});}catch(e){}""")
    pg.goto(Path(f.name).as_uri());pg.wait_for_timeout(300)
    roles=pg.locator('#role option').all_text_contents()
    chk('в ролях есть обычный косметолог и косметолог из регионов',roles[:2]==['Косметолог','Косметолог — регионы'],roles)
    chk('отдельного переключателя программы больше нет',pg.locator('#rg').count()==0)
    pg.select_option('#st','1');pg.select_option('#role','cr')
    novice=pg.eval_on_selector('#st option[value="1"]','o=>({disabled:o.disabled,hidden:o.hidden})')
    chk('у регионов «Новичок» скрыт и заменён на «Специалиста»',novice['disabled'] and novice['hidden'] and pg.input_value('#st')=='2',novice)
    pg.fill('#n','Анна Регион');pg.fill('#s','Салон «Тест»');pg.select_option('#m','0');pg.select_option('#st','3');pg.click('#go');pg.wait_for_timeout(700)
    msg=pg.input_value('#msg')
    chk('региональный код создан и самопроверен','создан и проверен' in pg.inner_text('#chk') and 'KP1.' in msg,pg.inner_text('#chk'))
    code=msg[msg.index('KP1.'):].split()[0];pl=payload(code)
    chk('регион — rg=1, а роль остаётся обычным косметологом',pl.get('rg')==1 and 'r' not in pl and pl.get('st')==3 and pl.get('n')=='Анна Регион',pl)
    chk('сообщение не называет пользователя «региональным косметологом»','региональный косметолог' not in msg.lower() and 'Роль:' not in msg and 'региональная программа KLAPP' in msg,msg[-400:])
    hist=pg.evaluate("()=>st('kp-hist')")
    chk('журнал сохраняет rg, обычную роль и сам код',len(hist)==1 and hist[0]['rg']==1 and hist[0]['r']=='c' and hist[0]['code']==code,hist)
    tsv=pg.evaluate('()=>LAST.tsv').split('\t')
    chk('строка для таблицы сохраняет ступень и данные',tsv[0]==pl['i'] and tsv[1]=='Анна Регион' and tsv[7]=='Профессионал',tsv)
    pg.reload();pg.wait_for_timeout(300)
    chk('журнал остаётся после перезапуска',pg.locator('#hist tr').count()==1 and 'регион' in pg.inner_text('#hist').lower(),pg.inner_text('#hist'))
    pg.evaluate("()=>document.querySelector('#rmsg').closest('details').open=true")
    pg.fill('#rmsg',msg);pg.click('#rgo');pg.wait_for_timeout(200)
    chk('восстановление узнаёт региональный код без дубля',pl['i'] in pg.inner_text('#rout') and 'региональный косметолог' not in pg.inner_text('#rout').lower() and pg.evaluate("()=>st('kp-hist').length")==1,pg.inner_text('#rout'))
    pg.click('[data-hm="0"]');pg.wait_for_timeout(150)
    copied=pg.evaluate('()=>window.__copied')
    chk('повторное копирование сохраняет код и региональную программу',bool(copied) and code in copied[-1] and 'региональная программа KLAPP' in copied[-1],copied[-1][-350:] if copied else '')
    pg.click('[data-h="0"]');pg.wait_for_timeout(150)
    copied=pg.evaluate('()=>window.__copied')
    chk('строка журнала повторно копируется в TSV',bool(copied) and copied[-1].split('\t')[0]==pl['i'] and copied[-1].split('\t')[7]=='Профессионал')
    n0=pg.evaluate("()=>st('kp-hist').length")
    pg.evaluate("""async()=>{const H=st('kp-hist');await jLoad(new File([JSON.stringify({kind:'klapp-codes',hist:H})],'journal.json',{type:'application/json'}));}""")
    chk('загрузка журнала не создаёт дубликаты',pg.evaluate("()=>st('kp-hist').length")==n0)

    # Региональный косметолог вне программы.
    pg.fill('#n','Без Ступени');pg.select_option('#role','cr');pg.select_option('#st','0');pg.click('#go');pg.wait_for_timeout(600)
    msg0=pg.input_value('#msg');code0=msg0[msg0.index('KP1.'):].split()[0];pl0=payload(code0)
    chk('региональный косметолог вне программы получает rg=1 и st=0',pl0.get('rg')==1 and pl0.get('st')==0 and 'r' not in pl0,pl0)

    # Обычный косметолог: «Новичок» снова доступен, региональный признак не протекает.
    pg.select_option('#role','c')
    chk('у обычного косметолога «Новичок» снова доступен',pg.eval_on_selector('#st option[value="1"]','o=>!o.disabled&&!o.hidden'))
    pg.fill('#n','Анна Москва');pg.select_option('#st','1');pg.click('#go');pg.wait_for_timeout(600)
    msg1=pg.input_value('#msg');code1=msg1[msg1.index('KP1.'):].split()[0];pl1=payload(code1)
    chk('обычный код не содержит rg и новой роли','rg' not in pl1 and 'r' not in pl1 and pl1.get('st')==1 and 'региональная программа' not in msg1,pl1)

    # Другая роль не наследует региональный признак.
    pg.select_option('#role','m');pg.select_option('#st','0');pg.fill('#n','Мария Менеджер');pg.click('#go');pg.wait_for_timeout(600)
    msg2=pg.input_value('#msg');code2=msg2[msg2.index('KP1.'):].split()[0];pl2=payload(code2)
    chk('менеджер сохраняет свою роль без rg',pl2.get('r')=='m' and 'rg' not in pl2,pl2)
    chk('ошибок JS нет',not errs,errs[:3])
    browser.close()
finally:
  os.unlink(f.name)
print('ИТОГ: всё чисто' if not bad else f'ИТОГ: {len(bad)} ✗')
raise SystemExit(1 if bad else 0)
