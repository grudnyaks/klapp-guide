"""4.11: «назад» и окна: препарат→препарат не копит шаги, вкладка с чистого листа, назад/крестик/свайп закрывают окно. python3 tools/qa_nav.py URL"""
import sys
import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import qa_nbsp  # noqa
from playwright.sync_api import sync_playwright
U=sys.argv[1];SEED=open('tools/qa_seed.js').read()
bad=[]
def chk(n,c,e=''):
  print(('✓ ' if c else '✗ ')+n+('' if c else '  '+str(e)));(None if c else bad.append(n))
with sync_playwright() as p:
  b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':800},has_touch=True,is_mobile=True);pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.goto(U);pg.evaluate(SEED);pg.evaluate("()=>{localStorage.setItem('klapp-terms','1');localStorage.setItem('klapp-grace','2099-12-31');localStorage.setItem('klapp-onb','\"9.9\"');localStorage.setItem('klapp-seen-ver','\"9.9\"');localStorage.setItem('klapp-intro-day',new Date().toISOString().slice(0,10))}");pg.reload();pg.wait_for_timeout(1000)
  pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}");pg.wait_for_timeout(300)
  V=lambda:pg.evaluate("()=>({v:history.state.view,id:history.state.id||'',d:history.state._d,len:history.length,ov:!!document.querySelector('.fmtm')})")
  back=lambda:(pg.go_back(),pg.wait_for_timeout(350))
  T=lambda t:(pg.locator(f'#tabs [data-tab="{t}"]').click(),pg.wait_for_timeout(350))
  T('catalog');pg.locator('[data-line="immun"]').first.click();pg.wait_for_timeout(300)
  pg.locator('#main [data-item]').first.click();pg.wait_for_timeout(300);s1=V()
  pg.evaluate("()=>{const b=[...document.querySelectorAll('#main [data-item]')].find(x=>x.dataset.item!==history.state.id);b.click()}");pg.wait_for_timeout(300);s2=V()
  chk('препарат→препарат не копит шаг',s2['v']=='item' and s2['id']!=s1['id'] and s2['d']==s1['d'],(s1,s2))
  back();chk('назад с препарата → линия',V()['v']=='line',V())
  back();chk('назад → корень каталога',V()['v'] in ('catalog','lines'),V())
  back();chk('назад → Главная',V()['v']=='home',V())
  # глубоко → другая вкладка → назад = Главная
  T('cab');pg.locator('[data-cl="c1"]').first.click();pg.wait_for_timeout(300)
  T('academy');chk('вкладка открылась с чистого листа (_d=1)',V()['v']=='academy' and V()['d']==1,V())
  back();chk('назад из корня вкладки → Главная',V()['v']=='home',V())
  # окно: назад закрывает только окно
  T('cab');pg.locator('[data-cl="c1"]').first.click();pg.wait_for_timeout(300)
  pg.locator('[data-cli2="c1"]').first.click();pg.wait_for_timeout(400)
  chk('окно открыто, у окна есть крестик',V()['ov'] and pg.locator('.fmtm .ovx').count()==1)
  pg.evaluate("()=>{document.querySelector('main').scrollTop=0}");
  back();s=V();chk('назад закрыл окно, страница та же',not s['ov'] and s['v']=='cclient',s)
  back();chk('следующее назад — к кабинету',V()['v']=='cab',V())
  pg.locator('[data-cl="c1"]').first.click();pg.wait_for_timeout(300)
  pg.locator('[data-cli2="c1"]').first.click();pg.wait_for_timeout(400);h0=pg.evaluate("history.length")
  pg.locator('.fmtm .ovx').click();pg.wait_for_timeout(400);s=V()
  chk('крестик закрыл окно, лишней записи нет',not s['ov'] and s['v']=='cclient',s)
  back();chk('после крестика назад — к кабинету',V()['v']=='cab',V())
  pg.locator('[data-cl="c1"]').first.click();pg.wait_for_timeout(300);pg.locator('[data-cli2="c1"]').first.click();pg.wait_for_timeout(400)
  pg.locator('.fmtm').dispatch_event('touchstart',{'touches':[{'identifier':1,'clientX':200,'clientY':500}],'changedTouches':[{'identifier':1,'clientX':200,'clientY':500}]}) if False else None
  pg.evaluate("""()=>{const m=document.querySelector('.fmtm');const T=(x,y)=>new Touch({identifier:1,target:m,clientX:x,clientY:y});
     m.dispatchEvent(new TouchEvent('touchstart',{touches:[T(200,500)],changedTouches:[T(200,500)],bubbles:true}));
     m.dispatchEvent(new TouchEvent('touchend',{touches:[],changedTouches:[T(205,640)],bubbles:true}));}""");pg.wait_for_timeout(400)
  chk('свайп вниз закрыл окно',not V()['ov'] and V()['v']=='cclient',V())
  chk('фон не листается под окном (класс ovl снят)',not pg.evaluate("document.body.classList.contains('ovl')"))
  # 4.85: «Что нового» — постоянные рамки, свежие записи и защита от повторов заголовков.
  W=lambda frm=None:pg.evaluate("from=>__klappWhatsNew(from).map(x=>x[0])",frm)
  norm=lambda t:__import__('re').sub(r'[^a-zа-яё0-9]+',' ',t.lower()).strip()
  pg.evaluate("localStorage.setItem('klapp-featqa','9')")
  titles=W()
  chk('«Что нового»: постоянные первый и последний пункты',titles[0]=='Исправления и доработки' and titles[-1]=='Ещё больше заботы о вас',titles)
  dup=[]
  for stage in ('9','2'):
    pg.evaluate("s=>localStorage.setItem('klapp-featqa',s)",stage)
    for frm in (None,'4.78','4.77','4.74','4.0'):
      ts=W(frm);dup.extend((stage,frm,t) for t in ts if [norm(x) for x in ts].count(norm(t))>1)
  chk('«Что нового»: нет повторов на разных ступенях и после разных версий',not dup,dup[:5])
  pg.evaluate("localStorage.setItem('klapp-featqa','9')")
  latest103=['Экономика кабинета — в одном месте']
  latest104=['Экономика кабинета — всей команде']
  latest105=['Экономика кабинета — проще']
  latest106=['Экономика домашнего ухода — прежний расчёт']
  latest107=['Обучение и лимитированная коллекция']
  # Не более четырёх содержательных пунктов: 4.107, 4.106, 4.105 и 4.104.
  expected=['Исправления и доработки',*latest107,*latest106,*latest105,*latest104,'Ещё больше заботы о вас']
  allnew=W('4.89')
  chk('после 4.89 показываются свежие доработки кабинета и календаря',allnew==expected,allnew)
  pg.evaluate("localStorage.setItem('klapp-featqa','2')")
  fresh=W('4.89')
  chk('после 4.89 на ступени 2 доступны все общие новости',fresh==expected,fresh)
  latest=W('4.91')
  chk('при обновлении с 4.91 показываются свежие новости до 4.107',latest==expected,latest)
  after92=W('4.92')
  chk('при обновлении с 4.92 показываются новые возможности кабинета',after92==expected,after92)
  after93=W('4.93')
  chk('при обновлении с 4.93 показываются свежие новости до 4.107',after93==expected,after93)
  after94=W('4.94')
  chk('при обновлении с 4.94 показываются четыре свежие новости',after94==expected,after94)
  after95=W('4.95')
  chk('при обновлении с 4.95 показываются улучшения кабинета',after95==expected,after95)
  after96=W('4.96')
  chk('при обновлении с 4.96 показываются четыре свежие новости',after96==expected,after96)
  after97=W('4.97')
  chk('при обновлении с 4.97 показываются новости до 4.107',after97==expected,after97)
  after98=W('4.98')
  chk('при обновлении с 4.98 показываются новости до 4.107',after98==expected,after98)
  after99=W('4.99')
  chk('при обновлении с 4.99 показываются свежие доработки кабинета',after99==expected,after99)
  after100=W('4.100')
  chk('при обновлении с 4.100 показываются четыре свежие новости',after100==expected,after100)
  after101=W('4.101')
  chk('при обновлении с 4.101 показываются новости 4.107–4.104',after101==expected,after101)
  from102=expected
  after102=W('4.102')
  chk('при обновлении с 4.102 показываются новости 4.107–4.104',after102==from102,after102)
  from103=expected
  after103=W('4.103')
  chk('при обновлении с 4.103 показываются новости 4.107–4.104',after103==from103,after103)
  from104=['Исправления и доработки',*latest107,*latest106,*latest105,'Ещё больше заботы о вас']
  after104=W('4.104')
  chk('при обновлении с 4.104 показываются новости 4.107–4.105',after104==from104,after104)
  from105=['Исправления и доработки',*latest107,*latest106,'Ещё больше заботы о вас']
  after105=W('4.105')
  chk('при обновлении с 4.105 показываются новости 4.107 и 4.106',after105==from105,after105)
  only107=['Исправления и доработки',*latest107,'Ещё больше заботы о вас']
  after106=W('4.106')
  chk('при обновлении с 4.106 показывается только новость 4.107',after106==only107,after106)
  current=W()
  chk('в текущих новостях видны обучение, коллекция и свежие доработки кабинета',current==expected,current)
  chk('закрытые карточки и награды не попадают в новости на ступени 2','Тесты и награды' not in current,current)
  chk('закрытая игра не попадает в новости на ступени 2','Адвент-календарь щедрее' not in current,current)
  pg.evaluate("()=>{const s={tab:'home',view:'settings'};history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}");pg.wait_for_timeout(300)
  pg.locator('details.sgd[data-sg="help"] summary').click();pg.locator('[data-wnew]').click();pg.wait_for_timeout(250)
  shown=[x.replace('\xa0',' ') for x in pg.locator('.fmtm .wnl b').all_inner_texts()]
  chk('окно «Что нового» показывает тот же список без дублей',shown==current,(shown,current))
  pg.locator('.fmtm [data-sheetx]').click();pg.evaluate("localStorage.setItem('klapp-seen-ver','\"4.89\"')");pg.reload();pg.wait_for_timeout(1200)
  auto=[x.replace('\xa0',' ') for x in pg.locator('.fmtm .wnl b').all_inner_texts()]
  chk('при обновлении с 4.89 окно открывается автоматически с доступными новостями до 4.107',auto==fresh,auto)
  chk('ошибок JS нет',not errs,errs[:2])
  b.close()
print('ИТОГ:', 'всё чисто' if not bad else 'СБОИ: '+str(len(bad)));sys.exit(1 if bad else 0)
