"""Региональная программа косметолога: подписанный rg=1, st=2…4, аттестации, подписи и защита от подмены.
Запуск: python3 tools/qa_regions.py file:///…/klapp-guide.html [папка для снимков]
Ключи одноразовые; внешняя сеть и реальная отправка заблокированы."""
import sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'qa_mgr.py')).read()
exec(src[:src.index('with sync_playwright() as p:')])
# Production остаётся со скрытой лояльностью; региональную механику проверяем
# только во временной QA-копии, не меняя исходный артефакт.
assert 'const LOYALTY_UI=false;' in h, 'production-сборка должна скрывать программу лояльности'
h = h.replace('const LOYALTY_UI=false;', 'const LOYALTY_UI=true;', 1)
open(tmp, 'w', encoding='utf-8').write(h)
from playwright.sync_api import sync_playwright

NAV="s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
def signed(i,st,rg=1,r='c'):
    pl={'v':1,'k':'s1','i':i,'n':'Анна Регион','s':'Салон «Тест»','d':TODAY.isoformat(),'e':D(90),'r':r,'st':st}
    if rg:pl['rg']=1
    p=B(json.dumps(pl,ensure_ascii=False,separators=(',',':')).encode())
    rr,ss=decode_dss_signature(KEY.sign(('KP1.'+p).encode(),ec.ECDSA(hashes.SHA256())))
    return f'KP1.{p}.{B(rr.to_bytes(32,"big")+ss.to_bytes(32,"big"))}'
def clean(pg):
    pg.evaluate("()=>document.querySelectorAll('#onb,#acc,#accw,.fmtm,.celeb').forEach(e=>e.remove())")
def login_code(pg,text,pre=''):
    fresh(pg,"()=>{localStorage.setItem('klapp-stat',JSON.stringify({ok:0}));"+pre+"}")
    pg.click('[data-accterms]');pg.wait_for_timeout(350)
    e=enter(pg,text);pg.wait_for_timeout(350);clean(pg)
    return e
def nav(pg,am):
    pg.evaluate(NAV,{'tab':'academy','view':'academy','am':am});pg.wait_for_timeout(400);clean(pg)
def txt(pg,sel='main'):
    return pg.inner_text(sel).replace('\xa0',' ').replace('\u202f',' ')

with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844})
    pg.route('http*://**',lambda r:r.abort())
    pg.add_init_script("window.__shared=[];Object.defineProperty(navigator,'share',{configurable:true,value:async o=>window.__shared.push({text:o.text||'',title:o.title||''})});")
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))

    e=login_code(pg,code(i='OLDST2',n='Анна Москва',r='c',st=2))
    old=pg.evaluate("()=>({acc:__klappAcc.get(),now:__klappPath.now(),active:__klappPath.activeSteps().map(x=>x.n),all:__klappPath.steps.length,reg:__klappPath.regional()})")
    chk('старый код без rg: прежние четыре ступени',e=='' and old['acc'].get('rg',0)==0 and old['active']==['Новичок','Специалист','Профессионал','Эксперт'] and old['all']==4 and not old['reg'],old)
    chk('старый код: ступень «Специалист» не изменилась',old['now']['n']=='Специалист' and old['now']['i']==1 and old['now']['set'],old['now'])
    pg.evaluate("()=>{const a=JSON.parse(localStorage.getItem('klapp-acc'));a.rg=1;a.st=4;a.n='Подмена';localStorage.setItem('klapp-acc',JSON.stringify(a));}")
    pg.reload();pg.wait_for_timeout(1400);clean(pg)
    restored=pg.evaluate("()=>({acc:__klappAcc.get(),active:__klappPath.activeSteps().length,reg:__klappPath.regional(),now:__klappPath.now().n})")
    chk('подмена localStorage.rg и st после перезапуска не действует',restored['acc']['rg']==0 and restored['acc']['st']==2 and restored['acc']['n']=='Анна Москва' and restored['active']==4 and not restored['reg'] and restored['now']=='Специалист',restored)

    cases={
      2:('Специалист',0,'Профессионал','170 000 ₽','att:3','5% промобонус',90000),
      3:('Профессионал',1,'Эксперт','240 000 ₽','att:4','5% скидка на заказ',170000),
      4:('Эксперт',2,'','','','10% скидка эксперта на заказы',240000)}
    for st,(name,index,next_name,next_turn,att,priv,turn) in cases.items():
        e=login_code(pg,signed('REGST'+str(st),st))
        if st==2:
            att_data={'id':'att-reg','scope':'att:3','title':'Аттестация','date':TODAY.isoformat(),'total':40,'correct':36,'pct':90,'sec':400,'wrong':[],'qs':[],'disp':{}}
            pg.evaluate("q=>localStorage.setItem('klapp-quiz-v1',JSON.stringify(q))",{'name':'Анна Регион','att':[att_data],'secret':{},'seen':{}})
            pg.reload();pg.wait_for_timeout(1400);clean(pg)
        state=pg.evaluate("()=>({acc:__klappAcc.get(),now:__klappPath.now(),steps:__klappPath.activeSteps(),reg:__klappPath.regional(),tag:__klappAcc.tag(),sign:__klappAcc.sign(),order:__klappAcc.order()})")
        chk(f'region st={st}: принят подписанный rg=1',e=='' and state['acc']['rg']==1 and state['acc']['st']==st and state['reg'],e)
        chk(f'region st={st}: {name}, правильный индекс и три ступени',state['now']['n']==name and state['now']['i']==index and state['now']['set'] and [x['n'] for x in state['steps']]==['Специалист','Профессионал','Эксперт'],state['now'])
        chk(f'region st={st}: оборот и привилегия из регионального PDF',state['now']['turn']==turn and priv in state['now']['bon'],{'turn':state['now']['turn'],'bon':state['now']['bon']})
        chk(f'region st={st}: подпись, ярлык и заказ используют {name}',name+' KLAPP' in state['tag'] and name.lower() in state['sign'].lower() and ('От: '+state['sign']) in state['order'],state['tag']+' '+state['sign'])

        nav(pg,'path');screen=txt(pg)
        chk(f'region st={st}: «Мой путь» без «Новичка», с датой и НДС','Региональная программа KLAPP' in screen and '1 апреля 2026' in screen and 'с НДС' in screen and 'Новичок' not in screen,screen[:400])
        if next_name:
            chk(f'region st={st}: следующая ступень {next_name}, {next_turn}, {att}',f'Чтобы стать «{next_name}»'.lower() in screen.lower() and next_turn in screen and pg.locator(f'[data-qstart="{att}"]').count()==1,screen[:500])
        else:
            chk('region st=4: высшая ступень и ежеквартальное подтверждение','высшая ступень' in screen.lower() and '240 000 ₽ с НДС' in screen and pg.locator('[data-qstart]').count()==0,screen[:500])
        if st==2:
            chk('отчёт менеджеру доступен после аттестации att:3',pg.locator('[data-pthsend]').count()==1)
            pg.click('[data-pthsend]');pg.wait_for_timeout(300)
            shared=pg.evaluate('()=>window.__shared')
            report=shared[-1]['text'] if shared else ''
            chk('отчёт: региональная программа, Специалист и цель Профессионал','Отчёт по региональной программе KLAPP' in report and 'Текущая ступень: Специалист' in report and 'Цель: Профессионал' in report and 'Аттестация на «Профессионал»: 90%' in report,report)
        nav(pg,'tests');pg.click('[data-stinfo]');pg.wait_for_timeout(300)
        ladder=txt(pg,'#fmtm')
        chk(f'region st={st}: карта развития содержит ровно три ступени',pg.locator('#fmtm .st-ladder .st-step').count()==3 and 'Новичок' not in ladder and 'Три ступени' in ladder,ladder[:350])
        if len(sys.argv)>2 and st==2:
            os.makedirs(sys.argv[2],exist_ok=True);pg.screenshot(path=os.path.join(sys.argv[2],'regional-path.png'),full_page=True)
        clean(pg)
        pg.click('[data-tab="catalog"]');pg.wait_for_timeout(250);pg.click('[data-open="settings"]');pg.wait_for_timeout(350)
        settings=txt(pg,'.accst')
        chk(f'region st={st}: настройки показывают регион и {name}','регион' in settings.lower() and f'Ступень «{name}»' in settings,settings)
        chk(f'region st={st}: нет названия доступа «региональный косметолог»','региональный косметолог' not in settings.lower() and 'региональный косметолог' not in state['tag'].lower(),settings+' '+state['tag'])

    e=login_code(pg,signed('REGNONE',0))
    nav(pg,'path')
    chk('региональный код «не участвует»: программа лояльности показывает три карточки',pg.locator('main .lyst').count()==3 and 'Новичок' not in txt(pg) and 'с НДС' in txt(pg),txt(pg)[:400])

    e=login_code(pg,signed('REGST1',1))
    state=pg.evaluate("()=>({now:__klappPath.now(),steps:__klappPath.activeSteps().map(x=>x.n),tag:__klappAcc.tag()})")
    chk('region st=1: московский «Новичок» не появляется, ступень не присвоена',state['now']['n']=='Специалист' and not state['now']['set'] and state['steps']==['Специалист','Профессионал','Эксперт'] and 'Специалист KLAPP' not in state['tag'],state)
    nav(pg,'path');chk('region st=1: интерфейс начинает путь со «Специалиста»','Новичок' not in txt(pg) and 'со «Специалиста»' in txt(pg),txt(pg)[:350])

    e=login_code(pg,signed('PARTNRG',2,rg=1,r='p'))
    state=pg.evaluate("()=>({role:__klappAcc.role(),reg:__klappPath.regional(),steps:__klappPath.activeSteps().length})")
    chk('rg=1 у партнёра не меняет его роль и общий набор ступеней',state=={'role':'p','reg':False,'steps':4},state)

    # 4.85: себя + четыре явных варианта косметолога; предпросмотр не меняет подписанный код.
    for viewer,role_name in [('k','куратор'),('b','бренд-менеджер')]:
        e=login_code(pg,code(i='VIEW'+viewer.upper(),n='Тест '+role_name,r=viewer))
        real_code=pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-acc')).c")
        pg.click('[data-tab="cab"]');pg.wait_for_timeout(400);clean(pg)
        labels=pg.locator('.vaw [data-viewas]').all_text_contents()
        expected_count=10 if viewer=='k' else 5
        chk(f'{role_name}: себя и четыре варианта косметолога',e=='' and len(labels)==expected_count and all(x in labels for x in ['Косметолог','Косметолог · регионы','Косметолог · общая программа','Косметолог · региональная программа']),labels)
        chk(f'{role_name}: ступени появляются только после выбора программы',pg.locator('.vaw [data-viewst]').count()==0)

        # Обычный косметолог вне программы: Москва/общий набор, четыре карточки.
        pg.evaluate("()=>document.querySelectorAll('details.vaw').forEach(d=>d.open=true)")
        pg.click('.vaw [data-viewas="c"]');pg.wait_for_timeout(1400);clean(pg)
        state=pg.evaluate("()=>({role:__klappAcc.role(),acc:__klappAcc.get(),reg:__klappPath.regional(),steps:__klappPath.activeSteps().map(x=>x.n),view:JSON.parse(localStorage.getItem('klapp-viewas'))})")
        chk(f'{role_name}: обычный косметолог вне программы',state['role']=='c' and state['acc']['st']==0 and state['acc']['rg']==0 and state['acc']['np']==1 and not state['reg'] and len(state['steps'])==4 and state['view']['r']=='c',state)
        nav(pg,'path');chk(f'{role_name}: кабинет обычного косметолога показывает общую программу',pg.locator('main .lyst').count()==4 and 'Новичок' in txt(pg),txt(pg)[:300])

        # Региональный косметолог вне программы: три карточки, без московского «Новичка».
        pg.click('[data-tab="cab"]');pg.wait_for_timeout(400);clean(pg);pg.evaluate("()=>document.querySelectorAll('details.vaw').forEach(d=>d.open=true)")
        pg.click('.vaw [data-viewas="cr"]');pg.wait_for_timeout(1400);clean(pg)
        saved=pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-acc'))")
        state=pg.evaluate("()=>({role:__klappAcc.role(),acc:__klappAcc.get(),reg:__klappPath.regional(),steps:__klappPath.activeSteps().map(x=>x.n),view:JSON.parse(localStorage.getItem('klapp-viewas'))})")
        chk(f'{role_name}: косметолог из региона вне программы, настоящий код прежний',saved['r']==viewer and saved['c']==real_code and state['role']=='c' and state['acc']['st']==0 and state['acc']['rg']==1 and state['acc']['np']==1 and state['reg'] and state['view']['r']=='cr',state)
        nav(pg,'path');chk(f'{role_name}: региональный кабинет вне программы — три ступени',pg.locator('main .lyst').count()==3 and 'Новичок' not in txt(pg) and 'с НДС' in txt(pg),txt(pg)[:350])

        # Общая программа: I–IV, выбранная ступень сохраняется после перезапуска.
        pg.click('[data-tab="cab"]');pg.wait_for_timeout(400);clean(pg);pg.evaluate("()=>document.querySelectorAll('details.vaw').forEach(d=>d.open=true)")
        pg.click('.vaw [data-viewas="cp"]');pg.wait_for_timeout(1400);clean(pg)
        pg.click('[data-tab="cab"]');pg.wait_for_timeout(400);clean(pg)
        state=pg.evaluate("()=>({acc:__klappAcc.get(),reg:__klappPath.regional(),steps:__klappPath.activeSteps().map(x=>x.n),view:JSON.parse(localStorage.getItem('klapp-viewas'))})")
        chk(f'{role_name}: общая программа — четыре ступени',not state['reg'] and state['acc']['rg']==0 and state['acc']['st']==2 and state['acc']['np']==0 and state['steps']==['Новичок','Специалист','Профессионал','Эксперт'] and state['view']['r']=='cp' and pg.locator('.vaw [data-viewst]').count()==4,state)
        for st,name in [(1,'Новичок'),(2,'Специалист'),(3,'Профессионал'),(4,'Эксперт')]:
            pg.click('#vabar');pg.wait_for_timeout(250);pg.click(f'#fmtm [data-viewst="{st}"]');pg.wait_for_timeout(1400);clean(pg)
            nav(pg,'path');now=pg.evaluate("()=>__klappPath.now()")
            chk(f'{role_name}: общая ступень {name} после перезапуска',not now['reg'] and now['n']==name and now['set'],now)

        # Региональная программа: II–IV и нейтральный служебный ярлык предпросмотра.
        pg.click('[data-tab="cab"]');pg.wait_for_timeout(400);clean(pg);pg.evaluate("()=>document.querySelectorAll('details.vaw').forEach(d=>d.open=true)")
        pg.click('.vaw [data-viewas="cpr"]');pg.wait_for_timeout(1400);clean(pg)
        pg.click('[data-tab="cab"]');pg.wait_for_timeout(400);clean(pg)
        saved_role=pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-acc')).r")
        state=pg.evaluate("()=>({role:__klappAcc.role(),acc:__klappAcc.get(),reg:__klappPath.regional(),steps:__klappPath.activeSteps().map(x=>x.n),view:JSON.parse(localStorage.getItem('klapp-viewas'))})")
        chk(f'{role_name}: региональная программа имеет три ступени',saved_role==viewer and state['role']=='c' and state['acc']['rg']==1 and state['reg'] and state['steps']==['Специалист','Профессионал','Эксперт'] and state['view']['r']=='cpr' and pg.locator('.vaw [data-viewst]').count()==3,state)
        for st,name in [(2,'Специалист'),(3,'Профессионал'),(4,'Эксперт')]:
            if st!=2:
                pg.click('#vabar');pg.wait_for_timeout(250);pg.click(f'#fmtm [data-viewst="{st}"]');pg.wait_for_timeout(1400);clean(pg)
            nav(pg,'path');screen=txt(pg);now=pg.evaluate("()=>__klappPath.now()")
            chk(f'{role_name}: региональная ступень {name} после перезапуска',now['reg'] and now['n']==name and now['set'] and 'Региональная программа KLAPP' in screen and 'Новичок' not in screen,now)
        pg.click('#vabar');pg.wait_for_timeout(250)
        chk(f'{role_name}: ярлык и меню обозначают регион','Регион · IV' in pg.inner_text('#vabar') and 'региональная' in (pg.get_attribute('#vabar','aria-label') or '') and pg.locator('#fmtm [data-viewst]').count()==3)
        if len(sys.argv)>2:
            os.makedirs(sys.argv[2],exist_ok=True);pg.screenshot(path=os.path.join(sys.argv[2],viewer+'-regional-selector.png'),full_page=True)
        pg.click('#fmtm [data-viewas="-"]');pg.wait_for_timeout(1400);clean(pg)
        returned=pg.evaluate("()=>({saved:JSON.parse(localStorage.getItem('klapp-acc')),role:__klappAcc.role(),view:localStorage.getItem('klapp-viewas')})")
        chk(f'{role_name}: возврат к себе без смены кода и прав',returned['saved']['r']==viewer and returned['saved']['c']==real_code and returned['role']==viewer and returned['view'] is None and pg.locator('#vabar').count()==0,returned)

    # Запись предпросмотра 4.84 (cp + rg=1) остаётся совместимой и становится cpr.
    e=login_code(pg,code(i='LEGACYVIEW',n='Старый предпросмотр',r='k'))
    pg.evaluate("()=>localStorage.setItem('klapp-viewas',JSON.stringify({r:'cp',st:4,rg:1}))");pg.reload();pg.wait_for_timeout(1400);clean(pg)
    legacy=pg.evaluate("()=>({role:__klappAcc.role(),acc:__klappAcc.get(),now:__klappPath.now(),view:JSON.parse(localStorage.getItem('klapp-viewas'))})")
    chk('старая запись cp+rg=1 открывает региональную программу IV',legacy['role']=='c' and legacy['acc']['rg']==1 and legacy['now']['n']=='Эксперт' and legacy['now']['set'] and legacy['view']['r']=='cp' and 'Регион · IV' in pg.inner_text('#vabar'),legacy)

    chk('ошибок JS нет',not errs,errs[:3])
    b.close()
print('ИТОГ: всё чисто' if not bad else f'ИТОГ: {len(bad)} ✗')
sys.exit(1 if bad else 0)
