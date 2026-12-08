"""«Код доверия»: реальный профиль консультации, визит, контакты, статистика и сертификат.
Запуск: python3 tools/qa_school_profile.py file:///…/klapp-guide.html
Только вымышленные данные; внешняя сеть заблокирована."""
import sys, json, base64, datetime, tempfile, re
from pathlib import Path
from playwright.sync_api import sync_playwright
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric.utils import decode_dss_signature

U=sys.argv[1];SRC=U[7:] if U.startswith('file://') else U
B=lambda b:base64.urlsafe_b64encode(b).rstrip(b'=').decode()
KEY=ec.generate_private_key(ec.SECP256R1());TODAY=datetime.date.today()
def code(r,n):
    pl={'v':1,'k':'s1','i':'SCH'+r.upper(),'n':n,'s':'Вымышленный салон QA','d':TODAY.isoformat(),'e':(TODAY+datetime.timedelta(days=90)).isoformat(),'r':r}
    p=B(json.dumps(pl,ensure_ascii=False,separators=(',',':')).encode());rr,ss=decode_dss_signature(KEY.sign(('KP1.'+p).encode(),ec.ECDSA(hashes.SHA256())))
    return f'KP1.{p}.{B(rr.to_bytes(32,"big")+ss.to_bytes(32,"big"))}'
h=open(SRC,encoding='utf-8').read();a="const ACC_KEYS={s1:{x:'";i=h.index(a);j=h.index('}}',i);pn=KEY.public_key().public_numbers()
h=h[:i]+"const ACC_KEYS={s1:{x:'%s',y:'%s'}}"%(B(pn.x.to_bytes(32,'big')),B(pn.y.to_bytes(32,'big')))+h[j+2:]
tmp=Path(tempfile.mkdtemp())/'school-profile.html';tmp.write_text(h);T='file://'+str(tmp)
out=Path(SRC).parent.parent/'_out';out.mkdir(exist_ok=True)
bad=[]
def chk(name,ok,extra=''):
    print(('✓ ' if ok else '✗ ')+name+(f' — {extra}' if extra and not ok else ''))
    if not ok:bad.append(name)
def route(pg,view,tab='academy',**kw):
    st={'tab':tab,'view':view,'_d':5};st.update(kw)
    pg.evaluate("s=>{history.pushState(s,'');window.dispatchEvent(new PopStateEvent('popstate',{state:s}));}",st);pg.wait_for_timeout(350)
def school(pg):route(pg,'academy',am='school',_d=1)
def txt(pg,sel='#main'):return pg.inner_text(sel).replace('\u00a0',' ').replace('\u202f',' ')
def cab(pg):return json.loads(pg.evaluate("()=>localStorage.getItem('klapp-cab-v1')"))
def skl(pg):return json.loads(pg.evaluate("()=>localStorage.getItem('klapp-skl')"))
def login(pg,r,n,pre=''):
    pg.goto(T);pg.evaluate('()=>localStorage.clear()')
    pg.evaluate("()=>{localStorage.setItem('klapp-stat',JSON.stringify({ok:0}));localStorage.setItem('klapp-onb',JSON.stringify('4.101'));localStorage.setItem('klapp-seen-ver',JSON.stringify('4.101'));}")
    if pre:pg.evaluate(pre)
    pg.evaluate("x=>{localStorage.setItem('klapp-terms',JSON.stringify('1'));localStorage.setItem('klapp-acc',JSON.stringify({c:x.c}));localStorage.setItem('klapp-trainer',JSON.stringify({done:{},hi:x.hi}));}",{'c':code(r,n),'hi':'SCH'+r.upper()})
    pg.reload();pg.wait_for_timeout(1400)
    pg.evaluate("()=>['onb','acc','fmtm','accw'].forEach(id=>{const e=document.getElementById(id);if(e)e.remove();})")
def open_profile(pg):
    school(pg);pg.click('[data-sklp-profile]');pg.wait_for_timeout(250)
def save_visit(pg,decision,follow,summary):
    pg.click(f'[data-sklpvset="decision|{decision}"]');pg.click(f'[data-sklpvset="clarity|yes"]');pg.click(f'[data-sklpvset="follow|{follow}"]')
    pg.fill('[data-sklpv="summary"]',summary)
    if follow=='yes':
        pg.fill('[data-sklpv="followDate"]',TODAY.isoformat());pg.fill('[data-sklpv="channel"]','одно сообщение после визита')
    pg.click('[data-vsave]');pg.wait_for_timeout(500)

client={'id':'qa-profile-client','name':'Алина Вымышленная','phone':'+79990000000','ptype':'res','goal':'старая цель не меняется','visits':[{'id':'qa-old-visit','date':TODAY.isoformat(),'hc':'y'}],'plans':[],'log':[]}
pre="()=>{localStorage.setItem('klapp-cab-v1',JSON.stringify("+json.dumps({'clients':[client],'nids':[]},ensure_ascii=False)+"));localStorage.setItem('klapp-skl',JSON.stringify({done:{},open:{},ev:{},dlg:{},calc:{n:40,p:15,g:40,c:4500,m:30}}));}"
with sync_playwright() as p:
    browser=p.chromium.launch();context=browser.new_context(viewport={'width':390,'height':844},accept_downloads=True)
    context.route(re.compile(r'^https?://'),lambda route:route.abort())
    pg=context.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    login(pg,'k','Куратор QA',pre);open_profile(pg)
    chk('настройка профиля доступна куратору',pg.locator('.sklp-main').count()==1 and 'Профиль выключен' in txt(pg))
    before=pg.evaluate("()=>localStorage.getItem('klapp-cab-v1')")
    pg.click('[data-sklp-demo]');chk('демонстрация использует вымышленного клиента','Алина' in txt(pg) and 'Было / Станет' in txt(pg))
    pg.screenshot(path=str(out/'trust-profile-demo.png'),full_page=True)
    pg.click('[data-sklp-enable-demo]');pg.wait_for_timeout(300)
    chk('демонстрация не меняет кабинет',pg.evaluate("()=>localStorage.getItem('klapp-cab-v1')")==before)
    chk('включение из демонстрации обратимо',skl(pg)['consult']['enabled'] is True)

    route(pg,'cclient',tab='cab',id=client['id']);chk('пустой профиль виден в карте клиента',pg.locator('.sklp-client.empty').count()==1)
    pg.click('[data-sklp-client]');pg.fill('[data-sklpc="goal"]','Хочу понять, что действительно нужно, без длинного списка')
    pg.fill('[data-sklpc="context"]','Ранее был сложный уход, хочу сначала сравнить варианты')
    pg.fill('[data-sklpc="preference"]','Короткое объяснение и не больше двух шагов')
    pg.click('[data-sklpcset="detail|short"]');pg.click('[data-sklpcset="contact|yes"]');pg.fill('[data-sklpc="channel"]','одно сообщение после визита')
    chk('сегменты не стирают введённый текст',pg.input_value('[data-sklpc="goal"]').startswith('Хочу понять'))
    pg.fill('[data-sklpc="budget"]','Сначала без новых покупок');pg.click('[data-sklp-save-client]');pg.wait_for_timeout(400)
    saved=cab(pg)['clients'][0]
    chk('c.consult сохраняется аддитивно',saved['consult']['detail']=='short' and saved['consult']['contact']=='yes' and saved['ptype']=='res' and saved['goal']=='старая цель не меняется')
    chk('заполненная сводка отображается в карте','Что учесть в разговоре' in txt(pg) and 'без длинного списка' in txt(pg))
    pg.wait_for_timeout(2400);pg.screenshot(path=str(out/'trust-profile-client.png'),full_page=True)

    open_profile(pg);pg.click('[data-sklp-toggle]');pg.wait_for_timeout(250);route(pg,'cclient',tab='cab',id=client['id'])
    chk('отключение скрывает профиль, но не удаляет данные',pg.locator('.sklp-client').count()==0 and cab(pg)['clients'][0]['consult']['goal'].startswith('Хочу понять'))
    open_profile(pg);pg.click('[data-sklp-toggle]');pg.wait_for_timeout(250)

    route(pg,'cvisit',tab='cab',cid=client['id']);pg.click('[data-vstep="3"]');pg.wait_for_timeout(250)
    chk('блок профиля появляется на третьем шаге визита',pg.locator('.sklp-visit').count()==1)
    chk('повестка предзаполнена из согласованной цели',pg.input_value('[data-sklpv="agenda"]').startswith('Хочу понять'))
    pg.fill('[data-sklpv="words"]','Хочу спокойно сравнить варианты');pg.fill('[data-sklpv="summary"]','Черновик должен пережить перезапуск')
    pg.click('[data-sklpvset="decision|pause"]');pg.click('[data-sklpvset="clarity|yes"]');pg.click('[data-sklpvset="follow|yes"]')
    pg.fill('[data-sklpv="followDate"]',TODAY.isoformat());pg.fill('[data-sklpv="channel"]','одно сообщение после визита')
    draft=json.loads(pg.evaluate("()=>localStorage.getItem('klapp-visit-draft-v1')"))
    chk('v.consult входит в сохранённый черновик',draft['data']['consult']['decision']=='pause' and draft['data']['consult']['clarity']=='yes')
    pg.reload();pg.wait_for_timeout(1200);pg.evaluate("()=>['onb','acc','fmtm'].forEach(id=>{const e=document.getElementById(id);if(e)e.remove();})")
    route(pg,'cvisit',tab='cab',cid=client['id']);pg.wait_for_timeout(300)
    chk('черновик профиля восстанавливается после reload',pg.input_value('[data-sklpv="summary"]')=='Черновик должен пережить перезапуск' and pg.get_attribute('[data-sklpvset="decision|pause"]','aria-pressed')=='true')
    pg.click('[data-vsave]');pg.wait_for_timeout(500);visits=cab(pg)['clients'][0]['visits'];v1=next(v for v in visits if v['id']!='qa-old-visit')
    chk('итог визита сохраняется без подмены покупки',v1['consult']['decision']=='pause' and v1['consult']['follow']=='yes' and v1['hc']=='')

    route(pg,'cvisit',tab='cab',cid=client['id']);pg.click('[data-vstep="3"]');save_visit(pg,'nochange','no','Пока ничего не менять; сообщения не нужны')
    visits=cab(pg)['clients'][0]['visits'];v2=max(visits,key=lambda v:v['id'] if v['id'] not in ('qa-old-visit',v1['id']) else '')
    chk('отказ от изменений и контакта — сохранённый нормальный итог',v2['consult']['decision']=='nochange' and v2['consult']['follow']=='no')

    route(pg,'cab',tab='cab');chk('в кабинете виден только наступивший согласованный контакт',pg.locator('.sklp-followrow').count()==1 and 'Подготовить текст' in txt(pg))
    sent=[];pg.on('request',lambda r:sent.append(r.url) if r.url.startswith(('https://wa.me','https://t.me')) else None)
    pg.click('[data-crmmsg]');pg.wait_for_timeout(250)
    chk('контакт открывает редактируемое превью без автоматической отправки',pg.locator('#crmtxt').count()==1 and 'согласовали' in pg.input_value('#crmtxt').lower() and not sent)
    chk('превью не создаёт отметку отправки',not cab(pg)['clients'][0].get('log'))
    pg.screenshot(path=str(out/'trust-profile-contact.png'),full_page=True);pg.click('[data-sheetx]')

    route(pg,'sklpstats');body=txt(pg)
    chk('качественная статистика показывает цели, ясность и решения','целей записано словами клиента' in body and 'ясность подтверждена' in body and 'Пауза / подумать' in body)
    chk('статистика учитывает оба решения и отказ от контакта',pg.locator('.sklp-statgrid>div').count()==6 and 'отказов от контакта учтено' in body)
    chk('статистика не строит рейтинг доверия','рейтинг клиента' in body and 'не используется как замена доверия' in body)
    pg.wait_for_timeout(2400);pg.screenshot(path=str(out/'trust-profile-stats.png'),full_page=True)

    # Контекст рекомендации виден, но состав и инструкция не назначаются автоматически.
    route(pg,'cplan',tab='cab',cid=client['id']);pg.fill('#pq2','крем');pg.wait_for_timeout(250)
    pg.locator('#pres2 [data-pick],#pres2my [data-pick]').first.click();pg.wait_for_timeout(350)
    chk('рекомендация показывает согласованный контекст',pg.locator('.sklp-reccontext').count()==1 and 'Контекст не меняет состав' in txt(pg))
    chk('подпись редактируема и содержит задачу клиента',pg.input_value('#p-label').startswith('Согласованная задача: Хочу понять'))
    chk('контекст сам не сохраняет назначение',len(cab(pg)['clients'][0]['plans'])==0)

    # Явный запрет в карте клиента скрывает обычные кнопки и блокирует даже прямой вызов consult.
    route(pg,'sklpclient',tab='cab',id=client['id']);pg.click('[data-sklpcset="contact|no"]');pg.click('[data-sklp-save-client]');pg.wait_for_timeout(350)
    chk('запрет контакта скрывает обычные кнопки связи',pg.locator('.sklp-nocontact').count()>=1 and pg.locator('.crmct').count()==0)
    route(pg,'cab',tab='cab');chk('запрет в карте отменяет ранее согласованный пункт списка',pg.locator('.sklp-followrow').count()==0)
    pg.evaluate("vid=>{const b=document.createElement('button');b.id='qa-direct-consult';b.textContent='QA';b.dataset.crmmsg='qa-profile-client|consult|'+vid;document.body.appendChild(b);}",v1['id'])
    pg.click('#qa-direct-consult');pg.wait_for_timeout(200)
    chk('прямой несогласованный контакт заблокирован',pg.locator('#crmtxt').count()==0 and 'не согласовывал' in pg.locator('#toast').inner_text())

    # Сертификат: оба результата, стабильный номер, версия, ошибочная и верная локальная проверка.
    pg.evaluate("()=>{__klappSklStudio.active().forEach(id=>__klappSkl.state().done[id]='"+TODAY.isoformat()+"');Object.assign(__klappSkl.state().exam,{passed:true,best:100,passedAt:'"+TODAY.isoformat()+"'});__klappSklStudio.save();}")
    school(pg);pg.click('[data-sklscert]');pg.wait_for_timeout(300)
    cert=skl(pg)['consult']['cert'];chk('сертификат получает стабильный проверяемый номер',re.fullmatch(r'KD-\d{4}-[A-Z0-9]{14}',cert['no']) is not None and cert['no'] in txt(pg))
    chk('сертификат содержит версию программы',cert['program']=='2.1-local' and '2.1-local' in txt(pg))
    pg.fill('[data-sklpverify]','KD-2099-ERROR');pg.click('[data-sklp-cert-verify]');chk('неверный номер честно не проходит проверку',pg.locator('.sklp-verify.no').count()==1)
    pg.fill('[data-sklpverify]',cert['no'].lower());pg.click('[data-sklp-cert-verify]');chk('верный номер проверяется без учёта регистра',pg.locator('.sklp-verify.ok').count()==1)
    chk('ограничение локальной проверки показано явно','Внешнего реестра сертификатов нет' in txt(pg))
    chk('canvas содержит сертификат с номером',pg.evaluate("()=>__klappSklStudio.canvas().length")>10000)
    (out/'trust-profile-certificate-canvas.png').write_bytes(base64.b64decode(pg.evaluate("()=>__klappSklStudio.canvas()").split(',')[1]))
    pg.reload();pg.wait_for_timeout(1200);pg.evaluate("()=>['onb','acc','fmtm'].forEach(id=>{const e=document.getElementById(id);if(e)e.remove();})")
    chk('номер сертификата стабилен после reload',skl(pg)['consult']['cert']['no']==cert['no'])
    school(pg);pg.click('[data-sklscert]');pg.wait_for_timeout(2400)
    pg.screenshot(path=str(out/'trust-profile-certificate.png'),full_page=True)

    # Полная копия возвращает школьный сертификат и профиль клиента.
    school(pg)
    with pg.expect_download() as di:pg.evaluate("()=>__klappSklStudio.exportBackup()")
    export=json.loads(Path(di.value.path()).read_text())
    chk('резервная копия содержит настройку и сертификат',export['school']['consult']['enabled'] is True and export['school']['consult']['cert']['no']==cert['no'])
    chk('резервная копия содержит c.consult и v.consult',export['clients'][0]['consult']['contact']=='no' and any(v.get('consult',{}).get('decision')=='pause' for v in export['clients'][0]['visits']))
    pg.evaluate("()=>{delete __klappSkl.state().consult.cert;__klappSkl.state().consult.enabled=false;__klappSklStudio.save();}")
    pg.once('dialog',lambda d:d.accept());pg.evaluate("o=>__klappSklStudio.importBackup(o)",export);pg.wait_for_timeout(800)
    chk('восстановление возвращает сертификат и включение',skl(pg)['consult']['enabled'] is True and skl(pg)['consult']['cert']['no']==cert['no'])
    chk('восстановление не меняет старые поля кабинета',cab(pg)['clients'][0]['ptype']=='res' and cab(pg)['clients'][0]['visits'][0]['hc']=='y')

    # Мобильные экраны и роли.
    for w,dark in ((320,False),(390,True)):
        pg.set_viewport_size({'width':w,'height':844});pg.evaluate("d=>{localStorage.setItem('klapp-theme',JSON.stringify(d?'dark':'light'));window.__klappApplyLook(d?'dark':'light','classic');}",dark)
        open_profile(pg);chk(f'профиль mobile {w}: без overflow',pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"))
        small=pg.evaluate("()=>Array.from(document.querySelectorAll('.sklp-main button')).filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect().height).filter(h=>h<43.5)")
        chk(f'профиль mobile {w}: цели не меньше 44 px',not small,str(small))
        pg.click('[data-sklp-demo]');chk(f'демонстрация mobile {w}: без overflow',pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"))
        if dark:pg.screenshot(path=str(out/'trust-profile-mobile-dark.png'),full_page=True)
        else:pg.screenshot(path=str(out/'trust-profile-mobile-light.png'),full_page=True)
    login(pg,'c','Косметолог QA',pre)
    for view in ('sklpprofile','sklpdemo','sklpstats'):
        route(pg,view);chk(f'не-куратор: {view} пуст',not txt(pg).strip())
    route(pg,'sklpclient',tab='cab',id=client['id']);chk('не-куратор: редактор профиля пуст',not txt(pg).strip())
    chk('ошибок JS нет',not errs,str(errs[:8]))
    browser.close()
print('ИТОГ:', 'всё чисто' if not bad else 'ошибки: '+', '.join(bad))
if bad:sys.exit(1)
