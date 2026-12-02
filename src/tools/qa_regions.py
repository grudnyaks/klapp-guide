"""Региональная программа косметолога: подписанный rg=1, st=2…4, аттестации, подписи и защита от подмены.
Запуск: python3 tools/qa_regions.py file:///…/klapp-guide.html [папка для снимков]
Ключи одноразовые; внешняя сеть и реальная отправка заблокированы."""
import sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'qa_mgr.py')).read()
exec(src[:src.index('with sync_playwright() as p:')])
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
        pg.click('[data-stinfo]');pg.wait_for_timeout(300)
        ladder=txt(pg,'#fmtm')
        chk(f'region st={st}: карта развития содержит ровно три ступени',pg.locator('#fmtm .st-ladder .st-step').count()==3 and 'Новичок' not in ladder and 'Три ступени' in ladder,ladder[:350])
        if len(sys.argv)>2 and st==2:
            os.makedirs(sys.argv[2],exist_ok=True);pg.screenshot(path=os.path.join(sys.argv[2],'regional-path.png'),full_page=True)
        clean(pg)
        pg.click('[data-tab="catalog"]');pg.wait_for_timeout(250);pg.click('[data-open="settings"]');pg.wait_for_timeout(350)
        settings=txt(pg,'.accst')
        chk(f'region st={st}: настройки показывают регион и {name}','регион' in settings.lower() and f'Ступень «{name}»' in settings,settings)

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
    chk('ошибок JS нет',not errs,errs[:3])
    b.close()
print('ИТОГ: всё чисто' if not bad else f'ИТОГ: {len(bad)} ✗')
sys.exit(1 if bad else 0)
