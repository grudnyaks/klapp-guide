"""4.10: «Мои препараты» — сквозной сценарий: добавить, назначить, протокол с таймером, визит, бланки (обезличенные), удаление, копия.
python3 tools/qa_my.py URL seed.js [дизайн]   (код выхода 1 при сбоях)"""
import sys,base64,json
import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import qa_nbsp  # noqa
from playwright.sync_api import sync_playwright
U=sys.argv[1];SEED=open(sys.argv[2]).read();UI=sys.argv[3] if len(sys.argv)>3 else 'classic'
NAV="s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
READY="()=>window.__klappAcc&&window.__klappCabHome&&document.querySelector('#tabs [data-tab]')"
DIAG="""()=>({history:history.state,mode:window.__klappAcc?__klappAcc.mode():'нет __klappAcc',main:(document.querySelector('#main')||{}).innerText||'',tabs:(document.querySelector('#tabs')||{}).innerText||'',cabHome:!!window.__klappCabHome,sheet:!!window.__klappSheet,overlays:[...document.querySelectorAll('.fmtm,.celeb,#onb,#acc')].map(e=>e.id||e.className)})"""
bad=[];ok=[]
def chk(n,c,e=''):
  (ok if c else bad).append(n+('' if c else ' '+str(e)))
def save(url,path): open(path,'wb').write(base64.b64decode(url.split(',')[1]))
with sync_playwright() as p:
  b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);pg=c.new_page();pg.set_default_timeout(8000)
  errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
  pg.goto(U);pg.evaluate(SEED)
  pg.evaluate("u=>{localStorage.setItem('klapp-terms','1');localStorage.setItem('klapp-grace','2099-12-31');localStorage.setItem('klapp-onb','\"9.9\"');localStorage.setItem('klapp-seen-ver','\"9.9\"');localStorage.setItem('klapp-intro-day',new Date().toISOString().slice(0,10));localStorage.setItem('klapp-ui',JSON.stringify(u));localStorage.setItem('klapp-pro',JSON.stringify({salon:'Студия «Лаванда»',phone:'+7 900 000-00-00',link:''}))}",UI);pg.reload();pg.wait_for_function(READY,timeout=15000)
  pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
  # 1. Кабинет → Мои препараты → добавить
  pg.evaluate(NAV,{'tab':'cab','view':'cab'})
  try: pg.wait_for_selector('.cabmore [data-mylist]',state='attached',timeout=15000)
  except Exception:
    print('ДИАГНОСТИКА кабинета:',json.dumps(pg.evaluate(DIAG),ensure_ascii=False));print('ОШИБКИ JS:',errs);raise
  pg.locator('.cabmore').evaluate("d=>d.open=true");pg.locator('[data-mylist]').wait_for(state='visible',timeout=15000)
  pg.locator('[data-mylist]').tap();pg.wait_for_timeout(200)
  chk('список «Мои препараты» открылся','Мои препараты' in pg.inner_text('#main'))
  pg.locator('[data-mynew]').first.tap();pg.wait_for_timeout(200)
  pg.locator('[data-mysave]').tap();pg.wait_for_timeout(200)
  chk('без названия не сохраняет',pg.locator('[data-mysave]').count()==1)
  pg.fill('[data-mf="name"]','Hydra Boost Serum');pg.fill('[data-mf="brand"]','Bioderma Pro');pg.fill('[data-mf="art"]','HB-30');pg.fill('[data-mf="qty"]','30')
  pg.locator('[data-myset="use|both"]').tap();pg.wait_for_timeout(150)
  pg.fill('[data-mf="min"]','15');pg.select_option('[data-mf="cat"]','serum');pg.locator('[data-myset="when|pm"]').tap();pg.wait_for_timeout(150)
  chk('поля не теряются при переключении',pg.input_value('[data-mf="name"]')=='Hydra Boost Serum' and pg.input_value('[data-mf="min"]')=='15')
  pg.fill('[data-mf="how"]','2–3 капли на очищенную кожу лица, шеи и декольте, похлопывающими движениями.')
  pg.fill('[data-mf="note"]','Покупаю у дистрибьютора')
  pg.screenshot(path='/tmp/my_form.png',full_page=True)
  pg.locator('[data-mysave]').tap();pg.wait_for_timeout(300)
  t=pg.inner_text('#main');chk('сохранён и в списке','Hydra Boost Serum' in t and 'Bioderma Pro' in t,t[:200])
  # второй — только кабинет, без объёма
  pg.locator('[data-mynew]').first.tap();pg.wait_for_timeout(200)
  pg.fill('[data-mf="name"]','Peel Pro 30%');pg.fill('[data-mf="brand"]','Other Lab');pg.locator('[data-myset="use|pro"]').tap();pg.wait_for_timeout(100);pg.fill('[data-mf="min"]','7')
  pg.locator('[data-mysave]').tap();pg.wait_for_timeout(300)
  ids=pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-my-v1')).map(m=>m.id)");chk('в хранилище 2 препарата',len(ids)==2,ids)
  # 2. Назначение клиенту c1
  pg.evaluate(NAV,{'tab':'cab','view':'cclient','id':'c1'});pg.wait_for_timeout(200)
  pg.locator('[data-pnew="c1"]').tap();pg.wait_for_timeout(200)
  chk('в выборе — мои препараты (только «дом»)','Hydra Boost Serum' in pg.inner_text('#main') and 'Peel Pro' not in pg.inner_text('#main'))
  pg.fill('#pq2','hydra');pg.wait_for_timeout(150)
  pg.locator('#pres2my [data-pick]').first.tap();pg.wait_for_timeout(200)
  t=pg.inner_text('#main');chk('экран назначения своего препарата','Hydra Boost Serum' in t and 'закончится' in t,t[:300])
  pg.locator('[data-psave]').tap();pg.wait_for_timeout(300)
  t=pg.inner_text('#main');chk('назначение в карте клиента','Hydra Boost Serum' in t)
  chk('у своего нет «В заказ»',pg.evaluate("()=>[...document.querySelectorAll('.plan')].filter(e=>e.innerText.includes('Hydra')).every(e=>!e.querySelector('[data-oq]'))"))
  # «новый препарат» прямо из назначения
  pg.locator('[data-pnew="c1"]').tap();pg.wait_for_timeout(200);pg.locator('[data-mynew="c1"]').tap();pg.wait_for_timeout(200)
  pg.fill('[data-mf="name"]','Night Cream X');pg.locator('[data-mysave]').tap();pg.wait_for_timeout(300)
  t=pg.inner_text('#main');chk('новый из назначения → сразу экран назначения','Night Cream X' in t and ('Объём препарата не указан' in t),t[:300])
  pg.locator('[data-psave]').tap();pg.wait_for_timeout(300)
  t=pg.inner_text('#main');chk('назначение без объёма видно в карте','Night Cream X' in t and 'объём не указан' in t,t[:400])
  # шпаргалка
  r=pg.evaluate("()=>__klappSheet('care','c1')");save(r['url'],f'/tmp/my_care_{UI}.jpg')
  chk('шпаргалка обезличена (текст)','KLAPP' not in r['text'].split('\n')[0] and r['file'].startswith('uhod'),r['text'][:120])
  # 3. Протокол со своим шагом
  pg.evaluate(NAV,{'tab':'cab','view':'proto'});pg.wait_for_timeout(200)
  pg.fill('#pr-name','Комби-уход');pg.locator('[data-padd]').tap();pg.wait_for_timeout(150);pg.locator('[data-padd]').tap();pg.wait_for_timeout(150)
  pg.select_option('[data-pcat="0"]','-1');pg.wait_for_timeout(150)
  opts=pg.evaluate("()=>[...document.querySelector('[data-pprod=\"0\"]').options].map(o=>o.textContent)")
  chk('в шаге «Мой препарат» — кабинетные свои',any('Peel Pro' in o for o in opts) and any('Hydra' in o for o in opts) and not any('Night Cream' in o for o in opts),opts)
  pv=[i for i in ids if i];pg.select_option('[data-pprod="0"]',ids[1]);pg.wait_for_timeout(150)
  chk('время экспозиции подставилось',pg.input_value('[data-pf="min"][data-pj="0"]')=='7')
  pg.select_option('[data-pprod="1"]',index=1);pg.wait_for_timeout(150)
  # новый препарат прямо из обычного шага, без предварительной смены его типа
  pg.locator('[data-padd]').tap();pg.wait_for_timeout(150)
  chk('«Свой препарат» есть в списке обычного шага',pg.locator('[data-pprod="2"] option[value="__new"]').count()==1)
  pg.select_option('[data-pprod="2"]','__new');pg.wait_for_timeout(250)
  pg.fill('[data-mf="name"]','Mask Y');pg.fill('[data-mf="min"]','20');pg.locator('[data-mysave]').tap();pg.wait_for_timeout(300)
  chk('из шага → назад в протокол с выбранным препаратом',pg.locator('#pr-name').count()==1 and pg.input_value('#pr-name')=='Комби-уход' and pg.input_value('[data-pf="min"][data-pj="2"]')=='20',pg.inner_text('#main')[:200])
  pg.locator('[data-psave2]').tap();pg.wait_for_timeout(300)
  t=pg.inner_text('#main');chk('просмотр протокола','Peel Pro 30%' in t and 'мой препарат' in t.lower() and 'Mask Y' in t,t[:300])
  pid=pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-proto-v1')).find(p=>p.name==='Комби-уход').id")
  r=pg.evaluate("id=>__klappSheet('proto',id)",pid);save(r['url'],f'/tmp/my_proto_{UI}.jpg')
  chk('текст протокола обезличен',r['text'].startswith('Авторский протокол:'),r['text'][:80])
  # режим процедуры
  pg.locator('[data-runp]').tap();pg.wait_for_timeout(300)
  t=pg.inner_text('#main');chk('режим процедуры: свой препарат и 7 мин','Peel Pro 30%' in t and '07:00' in t,t[:300])
  pg.go_back();pg.wait_for_timeout(200)
  # 4. Визит: отдельный кабинетный свой
  pg.evaluate(NAV,{'tab':'cab','view':'cvisit','cid':'c1'});pg.wait_for_timeout(200)
  pg.locator('[data-vstep="2"]').first.tap();pg.wait_for_timeout(200)
  pg.fill('#prq','peel');pg.wait_for_timeout(150)
  chk('в визите находится свой кабинетный',pg.locator('[data-procadd^="my:"]').count()>=1)
  pg.locator('[data-procadd^="my:"]').first.tap();pg.wait_for_timeout(150)
  pg.locator('[data-vstep="3"]').first.tap();pg.wait_for_timeout(200)
  pg.fill('#pq','night');pg.wait_for_timeout(150);chk('шаг 3: свой домашний находится','Night Cream X' in pg.inner_text('#pres'))
  pg.locator('[data-vsave="c1"]').first.tap();pg.wait_for_timeout(300)
  vid=pg.evaluate("()=>{const c=JSON.parse(localStorage.getItem('klapp-cab-v1')).clients.find(c=>c.id==='c1');return c.visits.find(v=>(v.proc||[]).some(x=>x.startsWith('my:'))).id}")
  r=pg.evaluate("v=>__klappSheet('visit','c1',v)",vid);save(r['url'],f'/tmp/my_visit_{UI}.jpg')
  chk('итоги визита — обезличенный файл',r['file'].startswith('vizit'))
  # 5. удалить нельзя, пока используется
  pg.evaluate(NAV,{'tab':'cab','view':'myl'});pg.wait_for_timeout(200)
  pg.locator(f'[data-myopen="{ids[1]}"]').tap();pg.wait_for_timeout(200);pg.locator('[data-mydel]').tap();pg.wait_for_timeout(200)
  chk('используемый не удаляется',len(pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-my-v1'))"))==4)
  # 6. нигде в экосистеме: поиск, каталог, избранное
  pg.evaluate(NAV,{'tab':'home','view':'search','q':'Hydra Boost'});pg.wait_for_timeout(300)
  t=pg.inner_text('#main');chk('нет в общем поиске',pg.locator('#main [data-item^="my:"]').count()==0,t[:300])
  # 7. открытие через data-item → форма
  pg.evaluate(NAV,{'tab':'cab','view':'item','id':ids[0]});pg.wait_for_timeout(200)
  chk('data-item своего → форма',pg.locator('[data-mysave]').count()==1)
  # 8. копия: экспорт содержит my, импорт восстанавливает
  data=pg.evaluate("()=>JSON.stringify({app:'klapp-guide',v:2,clients:[],my:JSON.parse(localStorage.getItem('klapp-my-v1'))})")
  pg.evaluate("()=>{localStorage.removeItem('klapp-my-v1')}");pg.reload();pg.wait_for_function(READY,timeout=15000)
  pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
  pg.evaluate(NAV,{'tab':'cab','view':'cclient','id':'c1'});pg.wait_for_timeout(200)
  chk('без препаратов карта не падает',len(errs)==0,errs[:2])
  pg.on('dialog',lambda d:d.accept())
  pg.evaluate(NAV,{'tab':'cab','view':'cab'});pg.wait_for_timeout(200)
  pg.set_input_files('[data-cimport]',files=[{'name':'b.json','mimeType':'application/json','buffer':data.encode()}]);pg.wait_for_timeout(600)
  chk('импорт вернул препараты',len(pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-my-v1')||'[]')"))==4)
  pg.evaluate(NAV,{'tab':'cab','view':'cclient','id':'c1'});pg.wait_for_timeout(200)
  chk('после импорта назначение снова видно','Hydra Boost Serum' in pg.inner_text('#main'))
  pg.screenshot(path=f'/tmp/my_client_{UI}.png',full_page=True)
  chk('ошибок JS нет',len(errs)==0,errs[:3])
  b.close()
print('проверок:',len(ok)+len(bad));[print('✗',x) for x in bad];print('ИТОГ:', 'всё чисто' if not bad else 'ЕСТЬ СБОИ');sys.exit(1 if bad else 0)
