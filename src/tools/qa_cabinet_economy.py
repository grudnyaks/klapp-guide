"""Исходный калькулятор домашнего ухода: формула, все роли, сохранение и мобильная вёрстка.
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

def start(p,width,original=None):
    b=p.chromium.launch()
    pg=b.new_page(viewport={'width':width,'height':1000})
    pg.set_default_timeout(15000)
    errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('http*://**',lambda r:r.abort())
    pg.goto(URL,wait_until='domcontentloaded')
    pg.evaluate(SEED)
    pg.evaluate("""original=>{
      localStorage.setItem('klapp-acc',JSON.stringify(%s));
      localStorage.setItem('klapp-stat',JSON.stringify({ok:0}));localStorage.setItem('klapp-terms','1');
      localStorage.setItem('klapp-grace','2099-12-31');localStorage.setItem('klapp-onb','"9.9"');localStorage.setItem('klapp-seen-ver','"9.9"');
      localStorage.setItem('klapp-cab-economy-v1',JSON.stringify({clients:99,set:9990,share:88,lift:77,days:22}));
      localStorage.setItem('klapp-cab-economy-v2',JSON.stringify({procs:99,set:9990,care:8888,now:77,next:66}));
      localStorage.removeItem('klapp-cab-economy-open');localStorage.removeItem('klapp-skl');
      if(original)localStorage.setItem('klapp-skl',JSON.stringify(original));
    }"""%json.dumps(account('c')),original)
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
    loc=pg.locator(f'[data-sklcalc="{key}"]')
    loc.focus()
    loc.evaluate("(e,v)=>{e.focus();e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));}",value)
    pg.wait_for_timeout(100)

def num(pg,selector):
    return pg.locator(selector).inner_text().replace('\xa0','').replace(' ','').replace('+','').replace('−','').replace('₽','').strip()

def one_line(pg,selector):
    box=pg.locator(selector).evaluate("e=>({h:e.getBoundingClientRect().height,lh:parseFloat(getComputedStyle(e).lineHeight)})")
    return box['h']<=box['lh']*1.25

with sync_playwright() as p:
    b,pg,errs=start(p,390)
    nav(pg,{'tab':'cab','view':'cab'})
    pg.wait_for_selector('#cabecon')
    ok(pg.locator('#cabecon').count()==1,'на экране клиентов ровно один калькулятор')
    ok(pg.evaluate("()=>document.getElementById('main').lastElementChild?.id")=='cabecon','калькулятор — последний элемент экрана клиентов')
    ok(not pg.locator('#cabecon').evaluate('e=>e.open'),'плашка первоначально свёрнута')
    calc=pg.evaluate("()=>__klappCabEcon.calc(__klappCabEcon.defaults())")
    expected={'now':27000,'goal':72000,'incomeNow':8100,'incomeGoal':21600,'diffYear':162000,'k':10}
    ok(calc==expected,'исходная формула с процентом дохода даёт эталонный результат',calc)
    negative=pg.evaluate("()=>__klappCabEcon.calc({...__klappCabEcon.defaults(),g:0})")
    ok(negative['incomeGoal']==0 and negative['diffYear']==0 and negative['k']==0,'цель ниже текущей доли не даёт отрицательной годовой разницы',negative)
    pg.click('#cabecon > summary');pg.wait_for_timeout(150)
    ok(pg.locator('#cabecon').evaluate('e=>e.open'),'нажатие на плашку раскрывает калькулятор')
    ok(pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-cab-economy-open'))") is True,'раскрытие сохраняется')
    defaults={'n':'40','p':'15','g':'40','c':'4500','m':'30'}
    fields=pg.locator('[data-sklcalc]')
    ok(fields.count()==5 and fields.evaluate_all("es=>es.every(e=>e.type==='range')"),'восстановлены все пять исходных ползунков')
    ok(all(pg.input_value(f'[data-sklcalc="{k}"]')==v for k,v in defaults.items()),'несовместимые значения v1/v2 не подставляются в исходные параметры')
    labels=[x.replace('\xa0',' ') for x in pg.locator('.cabecon .skl-f>span').all_inner_texts()]
    ok(labels==['Клиентов в месяц','Сейчас покупают уход, %','Цель, %','Средний чек домашнего ухода, ₽','Ваш доход с продажи, %'],'подписи полей соответствуют первоначальной версии',labels)
    ok(num(pg,'#ce-income-now')=='8100' and num(pg,'#ce-turnover-now')=='27000','доход и оборот сейчас соответствуют исходному расчёту')
    ok(num(pg,'#ce-income-goal')=='21600' and num(pg,'#ce-turnover-goal')=='72000','доход и оборот с целью соответствуют исходному расчёту')
    ok(num(pg,'#ce-diff-year')=='162000' and num(pg,'#ce-clients')=='10','годовая разница и дополнительные клиенты соответствуют исходному расчёту')
    ok(pg.locator('[data-cabecon-help]').count()==1 and pg.locator('.cabecon-more,.cabecon-migrate').count()==0,'добавлена инструкция без подробного расчёта и миграции отклонённой версии')
    pg.locator('[data-cabecon-help]').click();pg.wait_for_selector('#fmtm .fmtc')
    help_text=pg.locator('#fmtm .fmtc').inner_text().replace('\xa0',' ')
    ok('Как работает калькулятор' in help_text and 'при продаже за 5 000 ₽ ваш доход составляет 1 500 ₽ — это 30%' in help_text,'инструкция объясняет процент дохода с продажи на понятном примере')
    ok('8 100 ₽ вашего дохода в месяц' in help_text and '21 600 ₽ в месяц' in help_text and '162 000 ₽ за год' in help_text,'инструкция содержит контрольный пример исходной формулы')
    ok(pg.locator('#fmtm .fmtc').get_attribute('aria-label')=='Как работает калькулятор экономики домашнего ухода','всплывающая инструкция имеет доступное название')
    pg.locator('#fmtm .fmtc').screenshot(path='/tmp/cabecon-help.png')
    pg.locator('#fmtm [data-sheetx]').click();pg.wait_for_selector('#fmtm',state='detached')
    ok(pg.locator('#fmtm').count()==0,'инструкция закрывается кнопкой «Понятно»')

    for key,value in {'n':100,'p':20,'g':50,'c':3000}.items():set_value(pg,key,value)
    pg.evaluate("()=>{const x=JSON.parse(localStorage.getItem('klapp-skl'));x.done={qa:true};localStorage.setItem('klapp-skl',JSON.stringify(x));}")
    set_value(pg,'m',25)
    ok(pg.evaluate("()=>document.activeElement?.dataset.sklcalc")=='m','пересчёт не отнимает фокус у ползунка')
    saved=pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-skl'))")
    ok(saved['calc']=={'n':100,'p':20,'g':50,'c':3000,'m':25} and saved['done']=={'qa':True},'значения сохраняются в исходном klapp-skl без удаления других данных',saved)
    ok(num(pg,'#ce-income-now')=='15000' and num(pg,'#ce-turnover-now')=='60000','изменение всех параметров пересчитывает текущий доход и оборот')
    ok(num(pg,'#ce-income-goal')=='37500' and num(pg,'#ce-turnover-goal')=='150000','изменение всех параметров пересчитывает целевой доход и оборот')
    ok(num(pg,'#ce-diff-year')=='270000' and num(pg,'#ce-clients')=='30','изменение всех параметров пересчитывает годовую разницу и клиентов')
    ok(pg.inner_text('#sklv-m').replace('\xa0',' ')=='25%' and pg.inner_text('#sklv-c').replace('\xa0',' ')=='3 000 ₽','подписи значений обновляются с правильными единицами')
    ok(one_line(pg,'#ce-diff-year') and one_line(pg,'#ce-income-goal'),'денежные суммы не переносятся посередине числа')
    pg.locator('#cabecon').screenshot(path='/tmp/cabecon-390.png')
    pg.reload();pg.wait_for_function("()=>window.__klappCabEcon")
    nav(pg,{'tab':'cab','view':'cab'});pg.wait_for_selector('#cabecon')
    ok(pg.input_value('[data-sklcalc="m"]')=='25' and pg.input_value('[data-sklcalc="n"]')=='100','значения восстанавливаются после перезагрузки')
    ok(pg.locator('#cabecon').evaluate('e=>e.open'),'раскрытое состояние восстанавливается после перезагрузки')
    pg.click('#cabecon > summary');pg.wait_for_timeout(100)
    nav(pg,{'tab':'cab','view':'cab','cv':'cal'})
    pg.wait_for_selector('#cabecon')
    ok(pg.locator('#cabecon').count()==1,'на экране календаря ровно один калькулятор')
    ok(pg.evaluate("()=>document.getElementById('main').lastElementChild?.id")=='cabecon','калькулятор — последний элемент экрана календаря')
    ok(pg.locator('.calwk').count()==1 or pg.locator('.calmo').count()==1,'календарь остаётся на экране')
    ok(not pg.locator('#cabecon').evaluate('e=>e.open'),'свёрнутое состояние общее для обеих вкладок')
    pg.click('#cabecon > summary');set_value(pg,'g',55)
    nav(pg,{'tab':'cab','view':'cab','cv':''})
    ok(pg.input_value('[data-sklcalc="g"]')=='55','значения общие для клиентов и календаря')

    role_names={'c':'косметолог','m':'менеджер','p':'партнёр','r':'региональный менеджер','b':'бренд-менеджер','t':'тренер','k':'куратор'}
    role_titles={'c':'Кабинет косметолога','m':'Кабинет менеджера','p':'Кабинет партнёра','r':'Кабинет регионального менеджера','b':'Кабинет бренд-менеджера','t':'Кабинет косметолога','k':'Кабинет косметолога'}
    for role,name in role_names.items():
        set_role(pg,role)
        pg.wait_for_selector('#cabecon')
        ok(pg.evaluate("()=>__klappAcc.role()")==role and role_titles[role].lower() in pg.inner_text('#main').lower(),f'{name}: открыт собственный ролевой кабинет')
        ok(pg.locator('#cabecon').count()==1,f'{name}: ровно один калькулятор')
        ok(pg.evaluate("()=>document.getElementById('main').lastElementChild?.id")=='cabecon',f'{name}: калькулятор — последний элемент кабинета')
        ok(pg.input_value('[data-sklcalc="g"]')=='55',f'{name}: сохранённые значения общие с другими ролями')
        bounds=pg.evaluate("""()=>{const r=document.getElementById('cabecon').getBoundingClientRect();return {left:r.left,right:r.right,width:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth};}""")
        ok(bounds['left']>=0 and bounds['right']<=bounds['width']+1 and bounds['overflow']<=1,f'{name}: мобильная вёрстка без горизонтального переполнения',bounds)
        pg.locator('#cabecon').screenshot(path=f'/tmp/cabecon-role-{role}.png')

    set_role(pg,'k','m')
    pg.wait_for_selector('#cabecon')
    ok(pg.evaluate("()=>__klappAcc.role()")=='m' and pg.locator('#vabar').count()==1,'куратор: включено представление менеджера')
    ok(pg.locator('#cabecon').count()==1 and pg.evaluate("()=>document.getElementById('main').lastElementChild?.id")=='cabecon','куратор: калькулятор остаётся одним последним блоком после переключения представления')
    ok(pg.input_value('[data-sklcalc="g"]')=='55','куратор: переключение представления сохраняет параметры')

    pg.evaluate("""()=>{localStorage.removeItem('klapp-acc');localStorage.removeItem('klapp-viewas');localStorage.removeItem('klapp-grace');}""")
    pg.reload(wait_until='domcontentloaded');pg.wait_for_function("()=>window.__klappCabEcon&&window.__klappAcc")
    nav(pg,{'tab':'cab','view':'cab'})
    ok(pg.evaluate("()=>__klappAcc.mode()")=='demo' and pg.locator('#cabecon').count()==0,'демо: кабинет остаётся закрытым, права не расширены')
    ok(not errs,'без ошибок JS во всех ролевых кабинетах',errs)
    b.close()

    original={'done':{'preserved':1},'calc':{'n':55,'p':25,'g':55,'c':6000,'m':35}}
    b,pg,errs=start(p,390,original)
    nav(pg,{'tab':'cab','view':'cab'});pg.click('#cabecon > summary')
    restored=pg.evaluate("()=>__klappCabEcon.load()")
    ok(restored==original['calc'],'сохранённые значения первоначального калькулятора подхватываются',restored)
    ok(num(pg,'#ce-income-now')=='28875' and num(pg,'#ce-diff-year')=='415800','восстановленные значения используются в исходной формуле')
    set_value(pg,'m',40)
    root=pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-skl'))")
    ok(root['done']=={'preserved':1} and root['calc']['m']==40,'обновление дохода с продажи сохраняет остальные исходные данные')
    ok(not errs,'без ошибок JS при восстановлении исходных значений',errs)
    b.close()

    for width in (320,360,390):
        b,pg,errs=start(p,width)
        pg.set_viewport_size({'width':width,'height':2200})
        nav(pg,{'tab':'cab','view':'cab'})
        pg.click('#cabecon > summary');pg.wait_for_timeout(100)
        layout=pg.evaluate("""()=>{const e=document.getElementById('cabecon'),r=e.getBoundingClientRect();return {left:r.left,right:r.right,w:innerWidth,scroll:e.scrollWidth,client:e.clientWidth,overflow:document.documentElement.scrollWidth-innerWidth};}""")
        ok(layout['left']>=0 and layout['right']<=width+1 and layout['scroll']<=layout['client']+1 and layout['overflow']<=1,f'плашка помещается при {width}px',layout)
        ok(pg.locator('[data-sklcalc]').count()==5,f'пять ползунков доступны при {width}px')
        ok(one_line(pg,'#ce-diff-year') and one_line(pg,'#ce-income-now') and one_line(pg,'#ce-income-goal'),f'денежные суммы не переносятся при {width}px')
        if width in (320,390):pg.locator('#cabecon').screenshot(path=f'/tmp/cabecon-{width}.png')
        ok(not errs,f'без ошибок JS при {width}px',errs)
        b.close()

print('ИТОГ: '+('всё чисто' if not fails else 'ошибки: '+'; '.join(fails)))
sys.exit(1 if fails else 0)
