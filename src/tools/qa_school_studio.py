"""«Код доверия»: аддитивная миграция, маршруты, аттестация, сертификат, backup/rollback и приватность.
Запуск: python3 tools/qa_school_studio.py file:///…/klapp-guide.html
Все клиенты и доступы вымышленные; внешняя сеть не используется."""
import sys, os, json, base64, datetime, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric.utils import decode_dss_signature

U=sys.argv[1]; SRC=U[7:] if U.startswith('file://') else U
B=lambda b:base64.urlsafe_b64encode(b).rstrip(b'=').decode()
KEY=ec.generate_private_key(ec.SECP256R1()); TODAY=datetime.date.today()
def code(r,n):
    pl={'v':1,'k':'s1','i':'SCH'+r.upper(),'n':n,'s':'Вымышленный салон QA','d':TODAY.isoformat(),'e':(TODAY+datetime.timedelta(days=90)).isoformat(),'r':r}
    p=B(json.dumps(pl,ensure_ascii=False,separators=(',',':')).encode()); rr,ss=decode_dss_signature(KEY.sign(('KP1.'+p).encode(),ec.ECDSA(hashes.SHA256())))
    return f'KP1.{p}.{B(rr.to_bytes(32,"big")+ss.to_bytes(32,"big"))}'
h=open(SRC,encoding='utf-8').read(); a="const ACC_KEYS={s1:{x:'"; i=h.index(a); j=h.index('}}',i); pn=KEY.public_key().public_numbers()
h=h[:i]+"const ACC_KEYS={s1:{x:'%s',y:'%s'}}"%(B(pn.x.to_bytes(32,'big')),B(pn.y.to_bytes(32,'big')))+h[j+2:]
tmp=Path(tempfile.mkdtemp())/'school-studio.html';tmp.write_text(h);T='file://'+str(tmp)
bad=[]
def chk(name,ok,extra=''):
    print(('✓ ' if ok else '✗ ')+name+(f' — {extra}' if extra and not ok else ''))
    if not ok:bad.append(name)
def route(pg,view,**kw):
    st={'tab':'academy','view':view,'_d':4};st.update(kw)
    pg.evaluate("s=>{history.pushState(s,'');window.dispatchEvent(new PopStateEvent('popstate',{state:s}));}",st);pg.wait_for_timeout(350)
def school(pg):route(pg,'academy',am='school',_d=1)
def fresh(pg,pre=''):
    pg.goto(T);pg.evaluate('()=>localStorage.clear()');pg.evaluate("()=>{localStorage.setItem('klapp-stat',JSON.stringify({ok:0}));localStorage.setItem('klapp-onb',JSON.stringify('4.101'));localStorage.setItem('klapp-seen-ver',JSON.stringify('4.101'));}")
    if pre:pg.evaluate(pre)
    pg.reload();pg.wait_for_timeout(1400)
def login(pg,r,n,pre=''):
    fresh(pg,pre)
    pg.evaluate("x=>{localStorage.setItem('klapp-terms',JSON.stringify('1'));localStorage.setItem('klapp-stat',JSON.stringify({ok:0}));localStorage.setItem('klapp-acc',JSON.stringify({c:x.c}));localStorage.setItem('klapp-trainer',JSON.stringify({done:{},hi:x.hi}));}",{'c':code(r,n),'hi':'SCH'+r.upper()})
    pg.reload();pg.wait_for_timeout(1400)
    pg.evaluate("()=>['onb','acc','fmtm','accw'].forEach(id=>{const e=document.getElementById(id);if(e)e.remove();})")
def txt(pg,sel='#main'):return pg.inner_text(sel).replace('\u00a0',' ').replace('\u202f',' ')

legacy={'done':{'l11':'2026-12-01'},'open':{'l11':'2026-12-01'},'ev':{'rec':['2026-12-01']},'dlg':{'p1':{'best':2,'first':1}},'calc':{'n':40,'p':15,'g':40,'c':4500,'m':30},'legacySentinel':'keep'}
cab={'clients':[{'id':'qa-client','name':'Реальное Имя QA','ptype':'res','visits':[{'id':'qa-visit','date':TODAY.isoformat(),'hc':'y'}]}],'nids':[]}
pre="()=>{localStorage.setItem('klapp-skl',JSON.stringify("+json.dumps(legacy,ensure_ascii=False)+"));localStorage.setItem('klapp-cab-v1',JSON.stringify("+json.dumps(cab,ensure_ascii=False)+"));}"
out=Path(SRC).parent.parent/'_out';out.mkdir(exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844},accept_downloads=True);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    login(pg,'k','Куратор QA',pre);school(pg)
    chk('куратор: новая школа открыта',pg.locator('.skls-main').count()==1)
    st=pg.evaluate("()=>__klappSklStudio.state()")
    chk('аддитивная миграция сохраняет старые поля',st['done']==legacy['done'] and st['open']==legacy['open'] and st['ev']==legacy['ev'] and st['legacySentinel']=='keep')
    chk('до миграции создан точный исходный снимок',json.loads(pg.evaluate("()=>localStorage.getItem('klapp-skl-v1-backup')"))==legacy)
    chk('стандартный маршрут: 25 прежних уроков',len(pg.evaluate("()=>__klappSklStudio.active()"))==25 and pg.locator('[data-sklm]').count()==6)
    chk('равнозначные пути настройки',pg.locator('[data-sklsstd]').count()==1 and pg.locator('[data-sklsedit]').count()==1)
    pg.screenshot(path=str(out/'trust-standard.png'),full_page=True)
    pg.click('[data-sklsedit]');pg.click('[data-sklspreset="trust360"]');pg.wait_for_timeout(2500)
    chk('360 — собственный пресет, не клиническая модель','не общепризнанная клиническая модель' in txt(pg) and pg.evaluate("()=>__klappSklStudio.state().preset")=='trust360')
    pg.screenshot(path=str(out/'trust-main.png'),full_page=True)
    # Конструктор: 8 уроков каркаса курса + 5 возражений + один отдельный навык.
    pg.click('[data-sklsstd]');pg.wait_for_timeout(200);pg.click('[data-sklsedit]');pg.wait_for_timeout(300)
    chk('три уровня конструктора',pg.locator('[data-sklsfw]').count()==3 and pg.locator('[data-sklsdm]').count()==4 and pg.locator('[data-sklssk]').count()==25)
    pg.click('[data-sklsfw="fw-course"]');pg.locator('.skls-build').nth(1).locator('summary').click();pg.click('[data-sklsdm="dm-objection"]');pg.locator('.skls-build').nth(2).locator('summary').click();pg.click('[data-sklssk="sk-l14"]');pg.wait_for_timeout(2400)
    pg.screenshot(path=str(out/'trust-builder.png'),full_page=True)
    pg.click('[data-sklsave]');pg.wait_for_timeout(350)
    active=pg.evaluate("()=>__klappSklStudio.active()")
    chk('свой микс: состав и dedup',len(active)==14 and 'l41' in active and 'l51' in active and 'l14' in active and 'l11' not in active,str(active))
    chk('прогресс вне маршрута не исчезает',pg.evaluate("()=>!!__klappSkl.state().done.l11"))
    chk('вне маршрута доступна вся библиотека',pg.locator('[data-sklslib]').count()==1)
    # Все уроки маршрута пройдены, но сертификат без аттестации закрыт.
    pg.evaluate("()=>{__klappSklStudio.active().forEach(id=>__klappSkl.state().done[id]='2026-12-08');__klappSklStudio.save();}");school(pg);pg.wait_for_timeout(250)
    cert=pg.evaluate("()=>__klappSklStudio.certificate()")
    chk('обучение не равно аттестации',cert['training'] and not cert['exam'] and not cert['ok'],str(cert))
    pg.click('[data-sklscert]');pg.wait_for_timeout(250)
    chk('сертификат показывает два независимых результата',pg.locator('.skls-certstatus>div').count()==2 and pg.locator('[data-sklcert]').count()==0)
    # Первая попытка — ошибочная, вторая — 100%.
    route(pg,'sklsexam');pg.click('[data-skls-exam-start]')
    chk('аттестация использует только вымышленного клиента','Алина' in txt(pg) and 'вымышленный клиент' in txt(pg) and 'Реальное Имя QA' not in txt(pg))
    pg.wait_for_timeout(2400)
    pg.screenshot(path=str(out/'trust-question.png'),full_page=True)
    answers=[x['answer'] for x in pg.evaluate("()=>__klappSklStudio.examBank()")]
    for i,a in enumerate(answers):
        pg.click(f'[data-sklsanswer="{(a+1)%3}"]');pg.click('[data-sklsnext]');pg.wait_for_timeout(100)
    chk('неуспешная попытка сохранена без прохождения',pg.evaluate("()=>__klappSkl.state().exam.attempts.length")==1 and not pg.evaluate("()=>__klappSkl.state().exam.passed"))
    pg.click('[data-skls-exam-start]')
    for i,a in enumerate(answers):
        pg.click(f'[data-sklsanswer="{a}"]')
        chk(f'сценарий {i+1}: объяснение ответа',pg.locator('.skls-why').count()==1)
        pg.click('[data-sklsnext]');pg.wait_for_timeout(100)
    chk('аттестация пройдена с 100%',pg.evaluate("()=>__klappSkl.state().exam.passed && __klappSkl.state().exam.best===100"))
    pg.screenshot(path=str(out/'trust-exam.png'),full_page=True)
    pg.reload();pg.wait_for_timeout(1200);pg.evaluate("()=>['onb','acc','fmtm'].forEach(id=>{const e=document.getElementById(id);if(e)e.remove();})")
    chk('аттестация и маршрут переживают reload',pg.evaluate("()=>__klappSklStudio.state().exam.best") == 100 and pg.evaluate("()=>__klappSklStudio.state().preset")=='custom')
    school(pg);pg.click('[data-sklscert]');pg.wait_for_timeout(250)
    chk('сертификат доступен только после обоих результатов',pg.locator('[data-sklcert]').count()==1 and pg.evaluate("()=>__klappSklStudio.certificate().ok"))
    chk('canvas сертификата создаётся',pg.evaluate("()=>__klappSklStudio.canvas().length")>10000)
    pg.screenshot(path=str(out/'trust-cert.png'),full_page=True)
    # Rollback меняет только флаг интерфейса.
    school(pg);before=pg.evaluate("()=>JSON.parse(JSON.stringify(__klappSkl.state()))");pg.click('[data-sklslegacy]');pg.wait_for_timeout(250)
    after=pg.evaluate("()=>JSON.parse(JSON.stringify(__klappSkl.state()))")
    chk('rollback возвращает исходный экран',pg.locator('.skls-rollback').count()==1 and pg.locator('.skl-cert').count()==1)
    chk('rollback не очищает данные',all(after.get(k)==v for k,v in before.items() if k!='studio') and after['studio'] is False)
    pg.click('[data-sklsmodern]');pg.wait_for_timeout(250)
    chk('возврат из rollback сохраняет маршрут и аттестацию',pg.locator('.skls-main').count()==1 and pg.evaluate("()=>__klappSklStudio.certificate().ok"))
    # Фактический экспорт и импорт школьного прогресса.
    with pg.expect_download() as di:pg.evaluate("()=>__klappSklStudio.exportBackup()")
    download=di.value;export=json.loads(Path(download.path()).read_text())
    chk('резервная копия содержит школу',export.get('school',{}).get('preset')=='custom' and export['school']['exam']['best']==100)
    pg.evaluate("()=>{delete __klappSkl.state().done.l22;__klappSkl.state().exam.best=0;__klappSkl.state().exam.passed=false;__klappSklStudio.save();}")
    payload=dict(export);payload['school']['done']['l22']='2026-12-08';payload['school']['exam']['best']=100;payload['school']['exam']['passed']=True
    pg.once('dialog',lambda d:d.accept())
    pg.evaluate("o=>__klappSklStudio.importBackup(o)",payload);pg.wait_for_timeout(700)
    chk('восстановление копии возвращает урок и аттестацию',pg.evaluate("()=>!!__klappSkl.state().done.l22 && __klappSkl.state().exam.best===100 && __klappSkl.state().exam.passed"))
    cab_after=json.loads(pg.evaluate("()=>localStorage.getItem('klapp-cab-v1')"))
    chk('c.ptype и v.hc не изменены',cab_after['clients'][0]['ptype']=='res' and cab_after['clients'][0]['visits'][0]['hc']=='y')
    pg.wait_for_timeout(2400)
    # Мобильная светлая/тёмная проверка новых контролов.
    for w,dark in ((320,False),(390,True)):
        pg.set_viewport_size({'width':w,'height':844});pg.evaluate("d=>{localStorage.setItem('klapp-theme',JSON.stringify(d?'dark':'light'));window.__klappApplyLook(d?'dark':'light','classic');}",dark);school(pg);pg.wait_for_timeout(250)
        chk(f'mobile {w} {"dark" if dark else "light"}: без overflow',pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"))
        small=pg.evaluate("()=>Array.from(document.querySelectorAll('.skls-eq .btn,.skls-exam,.skls-comp')).filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect().height).filter(h=>h<43.5)")
        chk(f'mobile {w}: новые цели не меньше 44 px',not small,str(small))
        if dark:pg.screenshot(path=str(out/'trust-mobile-dark.png'),full_page=True)
        else:pg.screenshot(path=str(out/'trust-mobile-light.png'),full_page=True)
    # Не-куратор: ни вкладки, ни новых экранов, ни чужих данных.
    login(pg,'c','Косметолог QA');school(pg)
    chk('не-куратор: раздел скрыт',pg.locator('[data-am="school"]').count()==0 and pg.locator('.skls-main').count()==0)
    route(pg,'sklsexam');chk('не-куратор: прямой маршрут аттестации пуст',pg.locator('.skls-q,.skls-examintro').count()==0 and not txt(pg).strip())
    chk('ошибок JS нет',not errs,str(errs[:5]))
    b.close()
print('ИТОГ:', 'всё чисто' if not bad else 'ошибки: '+', '.join(bad))
if bad:sys.exit(1)
