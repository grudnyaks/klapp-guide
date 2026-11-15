"""4.11: бланк согласия (PDF, 1 страница, данные клиента), резервная копия (что входит, что восстанавливается),
единый поиск (заказ = главная, морфология), отчёт наград по рангам.
python3 tools/qa_411.py URL seed.js   (код выхода 1 при сбоях)"""
import sys,json,io
import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import qa_nbsp  # noqa
from playwright.sync_api import sync_playwright
U=sys.argv[1];SEED=open(sys.argv[2]).read()
NAV="s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
bad=[];ok=[]
def chk(n,c,e=''):
  (ok if c else bad).append(n+('' if c else ' '+str(e)[:300]))
with sync_playwright() as p:
  b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,accept_downloads=True);pg=c.new_page();pg.set_default_timeout(8000)
  errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
  pg.goto(U);pg.evaluate(SEED)
  pg.evaluate("()=>{localStorage.setItem('klapp-terms','1');localStorage.setItem('klapp-grace','2099-12-31');localStorage.setItem('klapp-onb','\"9.9\"');localStorage.setItem('klapp-seen-ver','\"9.9\"');localStorage.setItem('klapp-intro-day',new Date().toISOString().slice(0,10));localStorage.setItem('klapp-pro',JSON.stringify({salon:'Салон «Пример»',phone:'+7 900 000-00-00',link:''}));const k=JSON.parse(localStorage.getItem('klapp-cab-v1'));k.clients.find(x=>x.id==='c1').consent=false;localStorage.setItem('klapp-cab-v1',JSON.stringify(k));}");pg.reload();pg.wait_for_timeout(1000)
  pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
  # 1. Согласие
  pages=pg.evaluate("()=>__klappConsent('c1').length");chk('бланк согласия — одна страница A4',pages==1,pages)
  pg.evaluate(NAV,{'tab':'cab','view':'cclient','id':'c1'});pg.wait_for_timeout(250)
  has=pg.locator('.cons1 [data-pdform="c1"]').count();chk('в карте без согласия есть кнопка бланка',has==1)
  pg.locator('[data-cconsent="c1"]').check();pg.wait_for_timeout(400)
  chk('согласие ставится одной галочкой',pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-cab-v1')||'{}').clients.find(c=>c.id==='c1').consent===true") if pg.evaluate("()=>!!localStorage.getItem('klapp-cab-v1')") else pg.locator('.cons1.on').count()==1)
  pg.locator('[data-cconsent="c1"]').uncheck();pg.wait_for_timeout(400)
  with pg.expect_download() as dl: pg.locator('.cons1 [data-pdform="c1"]').tap()
  data=open(dl.value.path(),'rb').read();chk('скачивается PDF',data[:5]==b'%PDF-' and b'%%EOF' in data[-10:],data[:20])
  try:
    from pypdf import PdfReader
    r=PdfReader(io.BytesIO(data));chk('PDF читается, A4',len(r.pages)==1 and abs(float(r.pages[0].mediabox.height)-842)<1)
  except ImportError: pass
  pg.evaluate(NAV,{'tab':'cab','view':'cclient','id':'c2'});pg.wait_for_timeout(250)
  chk('с согласием — галочка отмечена, есть ссылка на бланк',pg.locator('.cons1.on').count()==1 and pg.locator('[data-pdform="c2"]').count()==1)
  # 2. Резервная копия
  pg.evaluate("()=>{const q=JSON.parse(localStorage.getItem('klapp-quiz-v1')||'{}');q.gm={best:4321,plays:7,seen:1};q.secret={gold:Date.now()};localStorage.setItem('klapp-quiz-v1',JSON.stringify(q));localStorage.setItem('klapp-fs','1.1');localStorage.setItem('klapp-theme','\"dark\"');}");pg.reload();pg.wait_for_timeout(900)
  pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
  pg.evaluate(NAV,{'tab':'cab','view':'cab'});pg.wait_for_timeout(250)
  with pg.expect_download() as dl: pg.locator('[data-cexport]').first.tap()
  bk=json.loads(open(dl.value.path(),encoding='utf-8').read())
  chk('в копии клиенты, протоколы, тесты',len(bk.get('clients',[]))>=3 and 'protocols' in bk and 'tests' in bk)
  chk('в копии рекорд игры и секретные награды',bk['tests'].get('gm',{}).get('best')==4321 and 'gold' in bk['tests'].get('secret',{}))
  chk('в копии настройки вида',bk.get('prefs',{}).get('theme')=='dark' and abs(bk['prefs'].get('fs',0)-1.1)<1e-6,bk.get('prefs'))
  chk('в копии отметки о согласии',any(x.get('consent') for x in bk['clients']))
  # восстановление на «чистом телефоне»
  path=dl.value.path()
  pg.evaluate("()=>{localStorage.clear();}");pg.reload();pg.wait_for_timeout(900)
  pg.evaluate("()=>{localStorage.setItem('klapp-terms','1');localStorage.setItem('klapp-grace','2099-12-31');localStorage.setItem('klapp-onb','\"9.9\"');localStorage.setItem('klapp-seen-ver','\"9.9\"');localStorage.setItem('klapp-intro-day',new Date().toISOString().slice(0,10));}");pg.reload();pg.wait_for_timeout(900)
  pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();window.confirm=()=>true;}")
  pg.evaluate(NAV,{'tab':'cab','view':'cab'});pg.wait_for_timeout(250)
  pg.set_input_files('[data-cimport]',path);pg.wait_for_timeout(700)
  st=pg.evaluate("()=>({q:JSON.parse(localStorage.getItem('klapp-quiz-v1')||'{}'),cab:JSON.parse(localStorage.getItem('klapp-cab-v1')||'{}'),th:localStorage.getItem('klapp-theme'),fs:localStorage.getItem('klapp-fs')})")
  chk('восстановлены клиенты',len(st['cab'].get('clients',[]))>=3)
  chk('восстановлен рекорд игры',(st['q'].get('gm') or {}).get('best')==4321,st['q'].get('gm'))
  chk('восстановлены секретные награды','gold' in (st['q'].get('secret') or {}))
  chk('восстановлены настройки вида',st['th']=='"dark"' and st['fs'] in ('1.1',),(st['th'],st['fs']))
  # 3. Поиск
  r=pg.evaluate("()=>{const S=__klappSearch,cnt=h=>{const d=document.createElement('div');d.innerHTML=h;return d.querySelectorAll('[data-item],.orow').length;};return {o:cnt(S.order('сыворотка')),h:cnt(S.home('сыворотка')),o2:cnt(S.order('сыворотки')),lay:cnt(S.order('csdjhjnrf')),art:S.find('2016').length,k:S.find('307')}}")
  chk('в заказе находится столько же, сколько на главной',r['o']==r['h'] and r['o']>12,r)
  chk('морфология: «сыворотки» = «сыворотка»',r['o2']==r['o'],r)
  chk('неверная раскладка в заказе',r['lay']==r['o'],r)
  chk('поиск по артикулу набора',r['k']==['kit:307'],r)
  # 4. Отчёт наград
  t=pg.evaluate("()=>__klappHonors([{id:1,scope:'line:aclassic',pct:100,date:0,correct:1,total:1,wrong:[],sec:1},{id:2,scope:'line:cpure',pct:96,date:0,correct:1,total:1,wrong:[],sec:1},{id:3,scope:'line:immun',pct:80,date:0,correct:1,total:1,wrong:[],sec:1}])")
  chk('отчёт наград сгруппирован по рангу','Медаль · золото × 2' in t and 'A Classic (100%), C Pure (96%)' in t,t)
  # 5. Альтернатива
  pg.evaluate(NAV,{'tab':'catalog','view':'item','id':'home:176'});pg.wait_for_timeout(300)
  chk('кнопка «Альтернатива» в карточке',pg.locator('[data-alt="home:176"]').count()==1)
  pg.locator('[data-alt="home:176"]').tap();pg.wait_for_timeout(300)
  n=pg.locator('#fmtm .altrow').count();chk('окно замен: 1–3 варианта',1<=n<=3,n)
  r=pg.locator('#fmtm .altrow').first;tgt=r.get_attribute('data-altid')
  r.tap();pg.wait_for_timeout(300)
  chk('первое нажатие раскрывает подробности (действие и состав в %)',pg.locator('#fmtm .altd:not([hidden]) .altbar').count()==2 and pg.locator('#fmtm').count()==1)
  r.tap();pg.wait_for_timeout(600)
  chk('второе нажатие — переход на замену',pg.evaluate("()=>history.state&&history.state.id")==tgt and pg.locator('#fmtm').count()==0,pg.evaluate("()=>history.state"))
  pg.go_back();pg.wait_for_timeout(500)
  chk('«назад» возвращает к исходному препарату',pg.evaluate("()=>history.state&&history.state.id")=='home:176',pg.evaluate("()=>history.state"))
  A=pg.evaluate("()=>__klappAlt()")
  wrong=[(x['art'],a['art']) for x in A for a in x['alt'] if (x['f']=='home' and a['f']!='home') or (x['f']=='kit' and a['f']!='kit') or (x['f']=='pro' and a['f']=='home' and not a['home'])]
  chk('правила замен: дом→дом, набор→набор, кабинет→кабинет',not wrong,wrong[:5])
  chk('не больше трёх замен',all(len(x['alt'])<=3 for x in A))
  # 4.11.2: у кабинетного препарата первой идёт домашняя версия того же средства (если она есть)
  SAME={'802':'1802','809':'1809','830':'1811','812':'1810','382':'1312','204':'1206','718':'1703','709':'1708','954':'1954','958':'1958','171':'171','C1001P':'C1001','Y1003P':'Y1003'}
  bad=[(x['art'],[a['art'] for a in x['alt']]) for x in A if x['f']=='pro' and x['art'] in SAME and not any(a['man'] for a in x['alt']) and not (x['alt'] and x['alt'][0]['art']==SAME[x['art']] and x['alt'][0]['same'])]
  chk('кабинет: первой — домашняя версия того же средства',not bad,bad[:5])
  man=[x['art'] for x in A if any(a['man'] for a in x['alt'])]
  chk('ручные замены из таблицы подхватились (≥80)',len(man)>=80,len(man))
  dup=[x['art'] for x in A if len({(a['line'],a['name'].split('(')[0].strip().lower()) for a in x['alt']})<len(x['alt'])]
  chk('одно средство не повторяется в заменах дважды',not dup,dup[:5])
  # 6. Схемы
  n=pg.evaluate("()=>0")
  pg.evaluate(NAV,{'tab':'pick','view':'pick','mode':'schemes','sg':'age'});pg.wait_for_timeout(300)
  chk('схема для подростков на месте','Подростковая кожа' in pg.inner_text('#main'))
  pg.locator('details.scheme').first.locator('summary').tap();pg.wait_for_timeout(200)
  pg.locator('details.scheme[open] .schx').first.tap();pg.wait_for_timeout(300)
  chk('замена в схеме: есть варианты',pg.locator('#fmtm [data-schpick]').count()>=1)
  pg.locator('#fmtm [data-schpick]').first.tap();pg.wait_for_timeout(600)
  chk('после замены схема раскрыта и помечена',pg.locator('details.scheme[open] .schr').count()>=1 and pg.locator('#fmtm').count()==0)
  before=pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-order-v1')||'{\"items\":[]}').items.length")
  pg.locator('details.scheme[open] [data-schoa]').tap();pg.wait_for_timeout(300)
  after=pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-order-v1')).items.length")
  chk('схема добавляется в заказ',after>before,(before,after))
  pg.locator('details.scheme[open] [data-schsh]').tap();pg.wait_for_timeout(300)
  chk('4.37: перед отправкой — рекомендации клиенту и подпись',pg.locator('#fmtm [data-rfa]').count()>=3 and pg.locator('#fmtm #rfnote').count()==1)
  pg.locator('#fmtm [data-rfgo]').tap();pg.wait_for_timeout(300)
  chk('схема отправляется клиенту (выбор формата)',pg.locator('#fmtm [data-fmt="png"]').count()==1)
  pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}");pg.wait_for_timeout(300)
  pg.locator('details.scheme[open] [data-schreset]').tap();pg.wait_for_timeout(300)
  chk('«Вернуть как было»',pg.locator('details.scheme[open] .schr').count()==0)
  sch=pg.evaluate("()=>window.__klappSchemes&&__klappSchemes()")
  chk('во всех схемах средства есть в базе',sch==[],sch)
  chk('ошибок JS нет',not errs,errs)
  b.close()
for x in ok: print('✓',x)
for x in bad: print('✗',x)
print('проверок:',len(ok)+len(bad))
print('ИТОГ: всё чисто' if not bad else 'ИТОГ: сбоев %d'%len(bad))
sys.exit(1 if bad else 0)
