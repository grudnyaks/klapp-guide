"""Автопроверка сборки: 6 сочетаний тем × ключевые экраны.
Ищет ошибки JS, горизонтальное переполнение и невидимые слои, перехватывающие касания.
Запуск: python3 tools/qa_themes.py [путь к out/klapp-guide.html] [seed.js]"""
import sys,json
import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import qa_nbsp  # noqa
from playwright.sync_api import sync_playwright
import os
U='file://'+os.path.abspath(sys.argv[1] if len(sys.argv)>1 else 'out/klapp-guide.html')
SEED=open(sys.argv[2]).read() if len(sys.argv)>2 else ''
NAV="s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
VIEWS=[{'tab':'home','view':'home'},{'tab':'catalog','view':'catalog'},{'tab':'catalog','view':'catalog','cs':'act'},{'tab':'catalog','view':'line','id':'immun'},
 {'tab':'catalog','view':'item','id':'home:1715'},{'tab':'catalog','view':'item','id':'kit:710'},{'tab':'pick','view':'pick'},{'tab':'cab','view':'cab'},
 {'tab':'cab','view':'cclient','id':'c1'},{'tab':'cab','view':'cvisit','cid':'c1','vid':'v1'},{'tab':'cab','view':'order'},{'tab':'academy','view':'academy'},
 {'tab':'academy','view':'academy','am':'cards'},{'tab':'academy','view':'academy','am':'honors'},{'tab':'academy','view':'academy','am':'edu'},
 {'tab':'home','view':'glow'},{'tab':'catalog','view':'limited'},{'tab':'catalog','view':'item','id':'gift:4112'},
 {'tab':'home','view':'glow','set':'4112'},{'view':'settings'},{'view':'help'},{'view':'search','q':'купероз'},{'view':'search'},{'view':'search','q':'лимитированная'}]
CHK="""()=>{const W=innerWidth,m=document.querySelector('#main');const r={over:Math.max(document.documentElement.scrollWidth,m.scrollWidth)-W};
 r.ghost=[...document.querySelectorAll('body *')].filter(e=>{const s=getComputedStyle(e);return (s.position==='fixed')&&s.pointerEvents!=='none'&&parseFloat(s.opacity)<0.05&&e.getBoundingClientRect().width>20}).map(e=>e.className||e.id).slice(0,3);return r;}"""
bad=0
with sync_playwright() as p:
    b=p.chromium.launch()
    for ui in ['classic','glass','aurora','cloud','frost','cherry']:
        for th in ['light','dark']:
            c=b.new_context(viewport={'width':360,'height':780},is_mobile=True,has_touch=True); pg=c.new_page(); errs=[]
            pg.on('pageerror',lambda e:errs.append(str(e)[:120]))
            pg.goto(U)
            if SEED: pg.evaluate(SEED)
            pg.evaluate(f"localStorage.setItem('klapp-intro-day',new Date().toISOString().slice(0,10));localStorage.setItem('klapp-terms','1');localStorage.setItem('klapp-grace','2099-12-31');localStorage.setItem('klapp-onb','\"9.9\"');localStorage.setItem('klapp-seen-ver','\"9.9\"');localStorage.setItem('klapp-ui',JSON.stringify('{ui}'));localStorage.setItem('klapp-theme',JSON.stringify('{th}'))")
            pg.reload(); pg.wait_for_timeout(1200)
            probs=[]
            for v in VIEWS:
                pg.evaluate(NAV,v); pg.wait_for_timeout(250); r=pg.evaluate(CHK)
                if r['over']>1 or r['ghost']: probs.append((v.get('view'),v.get('am') or v.get('id') or v.get('set') or '',r))
            n=len(probs)+len(errs); bad+=n
            print(f'{ui:8} {th:5}', 'OK' if not n else 'ПРОБЛЕМЫ', probs[:3], errs[:2])
            c.close()
    b.close()
print('ИТОГ:', 'всё чисто' if not bad else f'{bad} проблем'); sys.exit(1 if bad else 0)
