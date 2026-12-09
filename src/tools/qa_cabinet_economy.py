"""Калькулятор экономики: простая формула, справка, все роли, сохранение и мобильная вёрстка.
Запуск: python3 tools/qa_cabinet_economy.py URL tools/qa_seed.js"""
import sys, json, base64, tempfile, os
from playwright.sync_api import sync_playwright
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric.utils import decode_dss_signature

URL=sys.argv[1]
SEED=open(sys.argv[2]).read()
B64=lambda b:base64.urlsafe_b64encode(b).rstrip(b'=').decode()
KEY=ec.generate_private_key(ec.SECP256R1())
PN=KEY.public_key().public_numbers()

def account(role):
    payload={'v':1,'k':'s1','i':'QA0001','n':'Тестовая роль','s':'QA','d':'2026-11-01','e':'9999-12-31','st':2}
    if role!='c':payload['r']=role
    if role=='t':payload['tr']=1
    p=B64(json.dumps(payload,ensure_ascii=False,separators=(',',':')).encode())
    r,s=decode_dss_signature(KEY.sign(('KP1.'+p).encode(),ec.ECDSA(hashes.SHA256())))
    code=f"KP1.{p}.{B64(r.to_bytes(32,'big')+s.to_bytes(32,'big'))}"
    return {'k':'s1','i':'QA0001','n':'Тестовая роль','s':'QA','d':'2026-11-01','e':'9999-12-31','st':2,'r':role if role!='c' else '','c':code,'t':'2026-11-01'}

# Локальная копия с тестовым открытым ключом: роли проходят штатную проверку подписи.
SRC=URL[len('file://'):] if URL.startswith('file://') else URL
html=open(SRC,encoding='utf-8').read()
a="const ACC_KEYS={s1:{x:'";i0=html.index(a);i1=html.index('}}',i0)
html=html[:i0]+"const ACC_KEYS={s1:{x:'%s',y:'%s'}}"%(B64(PN.x.to_bytes(32,'big')),B64(PN.y.to_bytes(32,'big')))+html[i1+2:]
tmp=os.path.join(tempfile.mkdtemp(),'cabecon.html');open(tmp,'w',encoding='utf-8').write(html)
URL='file://'+tmp
NAV="s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
fails=[]

def ok(cond,name,extra=''):
    print(('✓ ' if cond else '✗ ')+name+('' if cond else ' — '+str(extra)[:400]))
    if not cond:fails.append(name)

def start(p,width):
    b=p.chromium.launch()
    pg=b.new_page(viewport={'width':width,'height':1000})
    pg.set_default_timeout(15000)
    errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('http*://**',lambda r:r.abort())
    pg.goto(URL,wait_until='domcontentloaded')
    pg.evaluate(SEED)
    pg.evaluate(f"""()=>{{localStorage.setItem('klapp-acc',{json.dumps(account('c'))});localStorage.setItem('klapp-stat',JSON.stringify({{ok:0}}));localStorage.setItem('klapp-terms','1');localStorage.setItem('klapp-grace','2099-12-31');localStorage.setItem('klapp-onb','\"9.9\"');localStorage.setItem('klapp-seen-ver','\"9.9\"');localStorage.setItem('klapp-cab-economy-v1',JSON.stringify({{clients:99,set:9990,share:88,lift:77,days:22}}));localStorage.removeItem('klapp-cab-economy-v2');localStorage.removeItem('klapp-cab-economy-open');}}""")
    pg.reload()
    pg.wait_for_function("()=>window.__klappCabEcon&&document.querySelector('#tabs [data-tab]')")
    pg.evaluate("()=>document.querySelectorAll('.fmtm,.celeb,#onb,#acc').forEach(e=>e.remove())")
    return b,pg,errs

def nav(pg,state):
    pg.evaluate(NAV,state)
    pg.wait_for_timeout(250)

def set_role(pg,role,view_as=None):
    pg.evaluate("""({acc,viewAs})=>{
      localStorage.setItem('klapp-acc',JSON.stringify(acc));
      if(viewAs)localStorage.setItem('klapp-viewas',JSON.stringify({r:viewAs,st:0,rg:0}));else localStorage.removeItem('klapp-viewas');
    }""",{'acc':account(role),'viewAs':view_as})
    pg.reload(wait_until='domcontentloaded')
    pg.wait_for_function("()=>window.__klappCabEcon&&window.__klappAcc")
    pg.evaluate("()=>document.querySelectorAll('.fmtm,.celeb,#onb,#acc,#accw').forEach(e=>e.remove())")
    nav(pg,{'tab':'cab','view':'cab'})

def set_value(pg,key,value):
    loc=pg.locator(f'[data-cabecon="{key}"]')
    loc.focus()
    loc.evaluate("(e,v)=>{e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));}",value)
    pg.wait_for_timeout(100)

def num(pg,selector):
    return pg.locator(selector).inner_text().replace('\xa0','').replace(' ','').replace('+','').replace('−','').replace('₽','').strip()

with sync_playwright() as p:
    b,pg,errs=start(p,390)
    nav(pg,{'tab':'cab','view':'cab'})
    pg.wait_for_selector('#cabecon')
    ok(pg.locator('#cabecon').count()==1,'на экране клиентов ровно один калькулятор')
    ok(pg.evaluate("()=>document.getElementById('main').lastElementChild?.id")=='cabecon','калькулятор — последний элемент экрана клиентов')
    ok(not pg.locator('#cabecon').evaluate('e=>e.open'),'плашка первоначально свёрнута')
    calc=pg.evaluate("()=>__klappCabEcon.calc(__klappCabEcon.defaults())")
    expected={'procedures':149400,'careNow':40500,'careNext':108000,'current':189900,'scenario':257400,'currentYear':2278800,'scenarioYear':3088800,'diff':67500,'diffYear':810000}
    ok(calc==expected,'формула «сейчас / другой сценарий» даёт эталонный результат',calc)
    negative=pg.evaluate("()=>__klappCabEcon.calc({...__klappCabEcon.defaults(),next:0})")
    ok(negative['diff']==-40500 and negative['diffYear']==-486000,'сценарий ниже текущего показывает отрицательную разницу',negative)
    pg.click('#cabecon > summary')
    pg.wait_for_timeout(150)
    ok(pg.locator('#cabecon').evaluate('e=>e.open'),'нажатие на плашку раскрывает калькулятор')
    ok(pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-cab-economy-open'))") is True,'раскрытие сохраняется')
    ok(pg.locator('.cabecon-migrate').count()==1 and pg.input_value('[data-cabecon="procs"]')=='60','старые несовместимые параметры не переносятся молча')
    ok(pg.locator('.cabecon-bars').count()==0,'повторяющий числа график удалён')
    pg.locator('[data-cabecon-help]').click()
    pg.wait_for_selector('#fmtm .fmtc')
    help_text=pg.locator('#fmtm .fmtc').inner_text()
    ok('Как работает калькулятор' in help_text and '310 000' in help_text and '360 000' in help_text,'всплывающая справка содержит объяснение и пример')
    pg.locator('#fmtm .fmtc').screenshot(path='/tmp/cabecon-help.png')
    pg.locator('#fmtm [data-sheetx]').click();pg.wait_for_selector('#fmtm',state='detached')
    ok(pg.locator('#fmtm').count()==0,'справка закрывается кнопкой «Понятно»')
    set_value(pg,'procs',100)
    ok(pg.evaluate("()=>document.activeElement?.dataset.cabecon")=='procs','пересчёт не отнимает фокус у числового поля')
    ok(pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-cab-economy-v2')).procs")==100,'значение сохраняется при вводе')
    ok(num(pg,'#ce-diff')=='112500','разница в месяц пересчитывается без полного рендера',num(pg,'#ce-diff'))
    ok(num(pg,'#ce-diff-year')=='1350000','разница в год пересчитывается',num(pg,'#ce-diff-year'))
    year_box=pg.locator('#ce-diff-year').evaluate("e=>({h:e.getBoundingClientRect().height,lh:parseFloat(getComputedStyle(e).lineHeight)})")
    ok(year_box['h']<=year_box['lh']*1.2,'годовая разница не переносится посередине числа',year_box)
    ok(num(pg,'#ce-scenario')=='429000','итог другого сценария пересчитывается',num(pg,'#ce-scenario'))
    pg.locator('.cabecon-more > summary').click()
    ok(num(pg,'#ce-current-year')=='3798000' and num(pg,'#ce-care-next')=='180000','подробный расчёт показывает год и состав ухода')
    pg.locator('#cabecon').screenshot(path='/tmp/cabecon-390.png')
    pg.reload();pg.wait_for_function("()=>window.__klappCabEcon")
    nav(pg,{'tab':'cab','view':'cab'});pg.wait_for_selector('#cabecon')
    ok(pg.input_value('[data-cabecon="procs"]')=='100','значение восстанавливается после перезагрузки')
    ok(pg.locator('#cabecon').evaluate('e=>e.open'),'раскрытое состояние восстанавливается после перезагрузки')
    ok(pg.locator('.cabecon-migrate').count()==0,'после ввода новых значений переходное пояснение больше не показывается')
    pg.click('#cabecon > summary');pg.wait_for_timeout(100)
    nav(pg,{'tab':'cab','view':'cab','cv':'cal'})
    pg.wait_for_selector('#cabecon')
    ok(pg.locator('#cabecon').count()==1,'на экране календаря ровно один калькулятор')
    ok(pg.evaluate("()=>document.getElementById('main').lastElementChild?.id")=='cabecon','калькулятор — последний элемент экрана календаря')
    ok(pg.locator('.calwk').count()==1 or pg.locator('.calmo').count()==1,'календарь остаётся на экране')
    ok(not pg.locator('#cabecon').evaluate('e=>e.open'),'свёрнутое состояние общее для обеих вкладок')
    pg.click('#cabecon > summary');set_value(pg,'next',55)
    nav(pg,{'tab':'cab','view':'cab','cv':''})
    ok(pg.input_value('[data-cabecon="next"]')=='55','значения общие для клиентов и календаря')

    role_names={'c':'косметолог','m':'менеджер','p':'партнёр','r':'региональный менеджер','b':'бренд-менеджер','t':'тренер','k':'куратор'}
    role_titles={'c':'Кабинет косметолога','m':'Кабинет менеджера','p':'Кабинет партнёра','r':'Кабинет регионального менеджера','b':'Кабинет бренд-менеджера','t':'Кабинет косметолога','k':'Кабинет косметолога'}
    for role,name in role_names.items():
        set_role(pg,role)
        pg.wait_for_selector('#cabecon')
        ok(pg.evaluate("()=>__klappAcc.role()")==role and role_titles[role].lower() in pg.inner_text('#main').lower(),f'{name}: открыт собственный ролевой кабинет')
        ok(pg.locator('#cabecon').count()==1,f'{name}: ровно один калькулятор')
        ok(pg.evaluate("()=>document.getElementById('main').lastElementChild?.id")=='cabecon',f'{name}: калькулятор — последний элемент кабинета')
        ok(pg.input_value('[data-cabecon="next"]')=='55',f'{name}: сохранённые значения общие с другими ролями')
        bounds=pg.evaluate("""()=>{const r=document.getElementById('cabecon').getBoundingClientRect();return {left:r.left,right:r.right,width:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth};}""")
        ok(bounds['left']>=0 and bounds['right']<=bounds['width']+1 and bounds['overflow']<=1,f'{name}: мобильная вёрстка без горизонтального переполнения',bounds)
        pg.locator('#cabecon').screenshot(path=f'/tmp/cabecon-role-{role}.png')

    set_role(pg,'k','m')
    pg.wait_for_selector('#cabecon')
    ok(pg.evaluate("()=>__klappAcc.role()")=='m' and pg.locator('#vabar').count()==1,'куратор: включено представление менеджера')
    ok(pg.locator('#cabecon').count()==1 and pg.evaluate("()=>document.getElementById('main').lastElementChild?.id")=='cabecon','куратор: калькулятор остаётся одним последним блоком после переключения представления')
    ok(pg.input_value('[data-cabecon="next"]')=='55','куратор: переключение представления сохраняет параметры')

    pg.evaluate("""()=>{localStorage.removeItem('klapp-acc');localStorage.removeItem('klapp-viewas');localStorage.removeItem('klapp-grace');}""")
    pg.reload(wait_until='domcontentloaded');pg.wait_for_function("()=>window.__klappCabEcon&&window.__klappAcc")
    nav(pg,{'tab':'cab','view':'cab'})
    ok(pg.evaluate("()=>__klappAcc.mode()")=='demo' and pg.locator('#cabecon').count()==0,'демо: кабинет остаётся закрытым, права не расширены')
    ok(not errs,'без ошибок JS во всех ролевых кабинетах',errs)
    b.close()

    for width in (320,360,390):
        b,pg,errs=start(p,width)
        if width==320:pg.set_viewport_size({'width':width,'height':2200})
        nav(pg,{'tab':'cab','view':'cab'})
        pg.click('#cabecon > summary');pg.wait_for_timeout(100)
        layout=pg.evaluate("""()=>{const e=document.getElementById('cabecon'),r=e.getBoundingClientRect(),fields=[...e.querySelectorAll('.cabecon-f')].map(x=>x.getBoundingClientRect());return {left:r.left,right:r.right,w:innerWidth,scroll:e.scrollWidth,client:e.clientWidth,columns:new Set(fields.slice(0,2).map(x=>Math.round(x.left))).size,overflow:document.documentElement.scrollWidth-innerWidth};}""")
        ok(layout['left']>=0 and layout['right']<=width+1 and layout['scroll']<=layout['client']+1,f'плашка помещается при {width}px',layout)
        expected=1 if width<=380 else 2
        ok(layout['columns']==expected,f'сетка полей при {width}px: {expected} кол.',layout)
        if width==320:pg.locator('#cabecon').screenshot(path='/tmp/cabecon-320.png')
        ok(not errs,f'без ошибок JS при {width}px',errs)
        b.close()

print('ИТОГ: '+('всё чисто' if not fails else 'ошибки: '+'; '.join(fails)))
sys.exit(1 if fails else 0)
