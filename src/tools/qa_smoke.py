"""Дымовая проверка: все основные экраны открываются без ошибок JS, процедура набора, тест, «Моя рекомендация».
python3 tools/qa_smoke.py URL [seed.js]   (код выхода 1 при сбоях)"""
import sys
from playwright.sync_api import sync_playwright
U=sys.argv[1];SEED=open(sys.argv[2]).read() if len(sys.argv)>2 else ''
NAV="s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
V=[{'tab':'home','view':'home'},{'tab':'home','view':'search'},{'tab':'home','view':'search','q':'купероз'},{'tab':'home','view':'glow'},
   {'tab':'catalog','view':'catalog'},{'tab':'catalog','view':'catalog','cs':'act'},{'tab':'catalog','view':'catalog','cs':'inci'},
   {'tab':'pick','view':'pick'},{'tab':'cab','view':'cab'},{'tab':'cab','view':'order'},
   {'tab':'academy','view':'academy','am':'tests'},{'tab':'academy','view':'academy','am':'cards'},{'tab':'academy','view':'academy','am':'coll'},
   {'view':'settings'},{'view':'help'},
   {'tab':'cab','view':'cclient','id':'c1'},{'tab':'cab','view':'cquick','cid':'c1'}]
bad=[]
def chk(name,cond,extra=''):
    if not cond: bad.append(f'{name} {extra}'.strip())
with sync_playwright() as p:
  b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);pg=c.new_page();pg.set_default_timeout(8000)
  errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
  pg.goto(U)
  if SEED: pg.evaluate(SEED)
  pg.evaluate("()=>{localStorage.setItem('klapp-onb','\"9.9\"');localStorage.setItem('klapp-seen-ver','\"9.9\"');localStorage.setItem('klapp-intro-day',new Date().toISOString().slice(0,10))}");pg.reload();pg.wait_for_timeout(1000)
  pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
  for s in V:
    e0=len(errs);pg.evaluate(NAV,s);pg.wait_for_timeout(200)
    L=pg.evaluate("()=>document.querySelector('#main').innerText.trim().length")
    chk(f'экран {s}',L>40 and len(errs)==e0,f'текст {L} симв., ошибки {errs[e0:][:1]}')
  # все наборы: есть «Процедура», процедура открывается
  kits=pg.evaluate("()=>{return 0}")
  pg.evaluate(NAV,{'tab':'catalog','view':'catalog'});pg.wait_for_timeout(200)
  lines=pg.evaluate("()=>[...document.querySelectorAll('[data-line]')].map(e=>e.dataset.line)")
  nk=0
  for lid in lines:
    pg.evaluate(NAV,{'tab':'catalog','view':'line','id':lid,'seg':'kit'});pg.wait_for_timeout(80)
    if pg.evaluate("()=>document.querySelector('#main .seg.stk [aria-selected=\"true\"]')?.dataset.seg")!='kit': continue
    ids=pg.evaluate("()=>[...document.querySelectorAll('#main .prow')].map(e=>e.dataset.item)")
    for kid in ids:
      nk+=1;pg.evaluate(NAV,{'tab':'catalog','view':'item','id':kid});pg.wait_for_timeout(120)
      has=pg.locator('#main [data-runk]').count()>0;chk(f'набор {kid}: кнопка «Процедура»',has)
      if has:
        e0=len(errs);pg.locator('#main [data-runk]').first.tap();pg.wait_for_timeout(200)
        chk(f'набор {kid}: режим процедуры',pg.locator('.rn').count()==1 and len(errs)==e0)
  chk('наборы найдены',nk>0,str(nk))
  # тест: генератор вопросов по всем областям
  for sc in ['global','cat:home','cat:pro','cat:kit']+['line:'+l for l in lines]:
    try:
      qs=pg.evaluate(f"window.__klappBuildQuiz('{sc}',20)")
      chk(f'тест {sc}',len(qs)>=3 and all(q.get('q') and len(q.get('o',[]))==4 and all(o and o.strip() for o in q['o']) for q in qs),f'вопросов {len(qs)}')
    except Exception as e: chk(f'тест {sc}',False,str(e)[:120])
  # «Моя рекомендация»: превью собирается
  pg.evaluate(NAV,{'tab':'catalog','view':'item','id':'home:1514'});pg.wait_for_timeout(200)
  if pg.locator('[data-recsh]').count():
    e0=len(errs);pg.locator('[data-recsh]').first.tap();pg.wait_for_timeout(2500)
    chk('«Моя рекомендация»: превью',pg.locator('#recpv img').count()==1 and len(errs)==e0,str(errs[e0:][:1]))
  else: chk('«Моя рекомендация»: кнопка',False)
  print(f'экранов: {len(V)}, наборов: {nk}, ошибок JS: {len(errs)}')
  for x in bad[:20]: print('  ✗',x)
  print('ИТОГ:','всё чисто' if not bad else f'{len(bad)} проблем');b.close()
  sys.exit(1 if bad else 0)
