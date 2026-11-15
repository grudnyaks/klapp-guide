"""4.15.3: наезды текста на текст. Узкий экран (360 px) и крупный шрифт (zoom 1.25 и 1.4 — как «Очень крупный»
и системное увеличение шрифта Android), дизайны classic и glass, все основные экраны.
Ищет пары строк текста из разных элементов, прямоугольники которых пересекаются (> 25% площади меньшей),
и элементы с white-space:nowrap, вылезающие за свой контейнер.
Запуск: python3 tools/qa_overlap.py URL tools/qa_seed.js"""
import sys, json
import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import qa_nbsp  # noqa
from playwright.sync_api import sync_playwright

URL, SEED = sys.argv[1], open(sys.argv[2]).read()
ACC = json.dumps({'k': 's1', 'i': 'QA0001', 'n': 'Мария Петрова', 's': 'Клиника', 'd': '2026-11-01', 'e': '9999-12-31', 'st': 4, 'o': 260000, 'tr': 1, 'ml': 'https://x.y/z', 'c': 'KP1.x.y', 't': '2026-11-01'})
NAV = "s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
VIEWS = [{'tab': 'home', 'view': 'home'}, {'tab': 'catalog', 'view': 'catalog'}, {'tab': 'catalog', 'view': 'item', 'id': '1715'},
         {'tab': 'pick', 'view': 'pick'}, {'tab': 'pick', 'view': 'pick', 'mode': 'schemes'}, {'tab': 'cabinet', 'view': 'cab'}, {'tab': 'cabinet', 'view': 'cclient', 'id': 'c1'}, {'tab': 'catalog', 'view': 'item', 'id': 'kit:834'},
         {'tab': 'home', 'view': 'cmp'}, {'tab': 'home', 'view': 'saved'}, {'tab': 'home', 'view': 'glow'}, {'tab': 'home', 'view': 'help'}, {'tab': 'academy', 'view': 'academy', 'am': 'brand'},
         {'tab': 'academy', 'view': 'academy', 'am': 'tests'}, {'tab': 'academy', 'view': 'academy', 'am': 'path'},
         {'tab': 'academy', 'view': 'academy', 'am': 'honors'}, {'tab': 'academy', 'view': 'academy', 'am': 'cards'},
         {'tab': 'academy', 'view': 'academy', 'am': 'trainer'}, {'tab': 'home', 'view': 'settings'}, {'tab': 'home', 'view': 'order'}]
JS = r"""()=>{
 const vis=e=>{const r=e.getBoundingClientRect();if(r.width<2||r.height<2)return false;const c=getComputedStyle(e);return c.visibility!=='hidden'&&c.opacity!=='0'};
 const lines=[];const W=document.querySelector('#main')||document.body;
 const tw=document.createTreeWalker(W,NodeFilter.SHOW_TEXT);let n;
 while(n=tw.nextNode()){if(!n.textContent.trim())continue;const el=n.parentElement;if(!el||!vis(el))continue;
   if(el.closest('svg,.celeb,[aria-hidden="true"],.sr'))continue;
   const dc=el.closest('details:not([open])');if(dc&&!el.closest('summary'))continue;
   if(el.closest('.pbar,.tabs,.top,.cmpbar,.glow-hero,.ghero'))continue;   // закреплённые панели поверх прокрутки и оформленная обложка коллекции
   const clips=[];for(let c=el;c&&c!==document.body;c=c.parentElement){const cs=getComputedStyle(c);if(cs.overflowX!=='visible'||cs.overflowY!=='visible')clips.push(c.getBoundingClientRect())}
   const rg=document.createRange();rg.selectNodeContents(n);for(const r of rg.getClientRects()){if(r.width<=3||r.height<=3)continue;
     if(clips.some(k=>r.top>=k.bottom-1||r.bottom<=k.top+1||r.left>=k.right-1||r.right<=k.left+1))continue;   // скрыто обрезкой (line-clamp, прокрутка)
     lines.push({el,r,t:n.textContent.trim().slice(0,30)})}}
 const bad=[];
 for(let i=0;i<lines.length;i++)for(let j=i+1;j<lines.length;j++){const a=lines[i],b=lines[j];if(a.el===b.el||a.el.contains(b.el)||b.el.contains(a.el))continue;
   const x=Math.max(0,Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left)),y=Math.max(0,Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top));
   const m=Math.min(a.r.width*a.r.height,b.r.width*b.r.height);if(x*y>0.25*m)bad.push('«'+a.t+'» × «'+b.t+'»');}
 document.querySelectorAll('#main *').forEach(e=>{if(!vis(e))return;const c=getComputedStyle(e);if(c.whiteSpace!=='nowrap'||!e.textContent.trim())return;
   const p=e.parentElement;if(!p)return;const pr=p.getBoundingClientRect(),r=e.getBoundingClientRect();
   if(getComputedStyle(p).overflowX==='visible'&&r.right>pr.right+2&&c.textOverflow!=='ellipsis'&&!p.closest('.seg,.chips,.hscroll,[class*="scroll"]'))bad.push('вылезает: «'+e.textContent.trim().slice(0,30)+'»');});
 document.querySelectorAll('.pbar').forEach(b=>{const r=b.getBoundingClientRect();b.querySelectorAll('button').forEach(x=>{const q=x.getBoundingClientRect();if(q.width>2&&q.right>r.right+1)bad.push('панель: кнопка за краем «'+x.textContent.trim().slice(0,20)+'»')})});
 return [...new Set(bad)].slice(0,12);}"""
probs = 0
with sync_playwright() as p:
    b = p.chromium.launch()
    for ui in ['classic', 'glass']:
        for z, wd in [(1, 320), (1.25, 360), (1.4, 360)]:
            pg = b.new_page(viewport={'width': wd, 'height': 780})
            pg.goto(URL); pg.wait_for_timeout(800)
            pg.evaluate(SEED); pg.evaluate(f"localStorage.setItem('klapp-acc',{json.dumps(ACC)});localStorage.setItem('klapp-ui',JSON.stringify('{ui}'));localStorage.setItem('klapp-fs',JSON.stringify({z}));localStorage.setItem('klapp-trainer',JSON.stringify({{done:{{}},hi:'QA0001'}}));")
            pg.reload(); pg.wait_for_timeout(1200)
            for v in VIEWS:
                pg.evaluate("()=>document.querySelectorAll('.fmtm,.celeb,#onb').forEach(e=>e.remove())")
                pg.evaluate(NAV, v); pg.wait_for_timeout(450)
                pg.evaluate("()=>document.querySelectorAll('.fmtm,.celeb,#onb').forEach(e=>e.remove())")
                r = pg.evaluate(JS)
                if r: probs += 1; print(f'✗ {ui} ×{z} {wd}px {v.get("am") or v["view"]}:', '; '.join(r))
            pg.close()
    b.close()
print('ИТОГ: всё чисто' if not probs else f'ИТОГ: экранов с наездами — {probs}')
sys.exit(1 if probs else 0)
