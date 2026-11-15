"""4.11: проверка на внедрение кода (XSS) через поля клиента, своих препаратов, протоколов и поиск"""
import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import qa_nbsp  # noqa
from playwright.sync_api import sync_playwright
import os,json
import sys
U=sys.argv[1] if sys.argv[1].startswith('file://') else 'file://'+sys.argv[1]
NAV="s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
X='<img src=x onerror="window.__xss=(window.__xss||[]).concat(location.hash||1)">"\'&'
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page()
  pg.goto(U)
  pg.evaluate("""X=>{localStorage.setItem('klapp-terms','1');localStorage.setItem('klapp-grace','2099-12-31');localStorage.setItem('klapp-onb','"9.9"');localStorage.setItem('klapp-seen-ver','"9.9"');localStorage.setItem('klapp-intro-day',new Date().toISOString().slice(0,10));
   localStorage.setItem('klapp-cab-v1',JSON.stringify({clients:[{id:'z1',name:X},{id:X,name:'b',skin:X,plans:[{id:X,item:X}],visits:[]},{id:'z2',name:X,phone:X,note:X,year:'1990',skin:X,plans:[],visits:[]}],nids:{}}));
   localStorage.setItem('klapp-my-v1',JSON.stringify([{id:'my:1',name:X,brand:X,art:X,note:X,use:'both'}]));
   localStorage.setItem('klapp-pro',JSON.stringify({salon:X,phone:X,link:X}));localStorage.setItem('klapp-mgr',JSON.stringify({n:X,ch:'tg',c:X}));
   localStorage.setItem('klapp-quiz-v1',JSON.stringify({name:X,att:[]}));localStorage.setItem('klapp-proto-v1',JSON.stringify([{id:X,name:X,goal:X,steps:[]}]));}""",X)
  pg.reload();pg.wait_for_timeout(1200)
  bad=[]
  if pg.evaluate("()=>window.__xss||0"): bad.append('загрузка')
  for s in [{'tab':'cab','view':'cab'},{'tab':'cab','view':'cclient','id':'z1'},{'tab':'cab','view':'myl'},{'tab':'cab','view':'myp','id':'my:1'},{'tab':'cab','view':'order'},{'tab':'home','view':'settings'},{'tab':'home','view':'search','q':X},{'tab':'cab','view':'csearch','q':X},{'tab':'cab','view':'tests'},{'tab':'cab','view':'honors'},{'tab':'cab','view':'proto'}]:
    pg.evaluate("()=>window.__xss=0");pg.evaluate(NAV,s);pg.wait_for_timeout(300)
    if pg.evaluate("()=>window.__xss||0"): bad.append(s['view'])
  b.close()
print('✗ выполнен чужой код в:',', '.join(bad)) if bad else print('✓ вставка кода в имя клиента, препарат, протокол и поиск не исполняется')
print('ИТОГ: всё чисто' if not bad else 'ИТОГ: уязвимость')
sys.exit(1 if bad else 0)
