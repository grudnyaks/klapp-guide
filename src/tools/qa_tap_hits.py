import json,sys
import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import qa_nbsp  # noqa
from playwright.sync_api import sync_playwright
HIT="""()=>{
 const SEL='button,[data-line],.il[data-c],[data-qstart],[data-fcflip]';
 const bad=[]; const seen=new Set();
 const all=[...document.querySelectorAll('*')].filter(e=>[...e.attributes].some(a=>a.name.startsWith('data-')&&!['data-vc','data-anim','data-pct','data-theme'].includes(a.name)) || e.tagName==='BUTTON');
 for(const e of all){const r=e.getBoundingClientRect(); if(r.width<4||r.height<4) continue; if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth) continue;
  if(getComputedStyle(e).visibility==='hidden') continue;
  const pts=[[.5,.5],[.25,.5],[.75,.5]];
  for(const [fx,fy] of pts){const x=r.left+r.width*fx,y=r.top+r.height*fy; if(x<0||y<0||x>=innerWidth||y>=innerHeight) continue; const t=document.elementFromPoint(x,y); if(!t) continue;
    if(!(e===t||e.contains(t))) continue; // перекрыт другим слоем — не наша проблема
    const h=t.closest(SEL);
    if(h!==e && !(e.contains(h)&&h)){ const ds=[...e.attributes].filter(a=>a.name.startsWith('data-')).map(a=>a.name).join(',');
      const k=e.tagName+'|'+ds+'|'+(h?h.tagName+'.'+h.className:'none'); if(seen.has(k)) break; seen.add(k);
      bad.push({el:e.tagName+'.'+e.className,data:ds,html:e.outerHTML.slice(0,160),hit:h?h.outerHTML.slice(0,120):'NONE',pt:[fx,fy]}); break;}
  }}
 return bad;}"""
CLICKS="""()=>{const out={};document.querySelectorAll('#main button,#main [data-qstart],#main [data-line],#tabs button').forEach(b=>{const ds=[...b.attributes].filter(a=>a.name.startsWith('data-')).map(a=>a.name).sort().join(',');if(!ds||/qa|del|vdel|cdel|pdel|share|send|fmt|export|import|cimport|reset|qnext/.test(ds))return; if(!out[ds]) out[ds]=b;});
 return Object.entries(out).map(([k,b])=>{b.setAttribute('data-crawl',k);return k;});}"""
res={}
with sync_playwright() as p:
    br=p.chromium.launch(); pg=br.new_page(viewport={'width':375,'height':812},is_mobile=True,has_touch=True)
    pg.goto('file:///home/claude/klapp-guide-source/out/klapp-guide.html'); pg.wait_for_timeout(4500)
    pg.on('dialog',lambda d:d.dismiss())
    # seed a client
    pg.click('#tabs [data-tab="cab"]');pg.wait_for_timeout(300);pg.click('[data-cnew]');pg.fill('#f-name','Тест');pg.click('[data-csave]');pg.wait_for_timeout(300)
    pg.evaluate("localStorage.setItem('klapp-ui','\"glass\"')")
    visited=set(); frontier=[[]]
    def replay(path):
        pg.goto('file:///home/claude/klapp-guide-source/out/klapp-guide.html'); pg.wait_for_timeout(700)
        pg.evaluate("(()=>{const t=document.createElement('div');t.className='toast';t.id='toast';t.textContent='проверка тоста';document.body.appendChild(t);})()")
        for k in path:
            pg.evaluate(CLICKS); el=pg.query_selector(f'[data-crawl="{k}"]')
            if not el: return False
            try: el.click(timeout=1500)
            except Exception: return False
            pg.wait_for_timeout(250)
        return True
    pages=0
    def replay2(path):
        r=replay(path)
        return r
    while frontier and pages<70:
        path=frontier.pop(0)
        if not replay(path): continue
        sig=pg.evaluate("document.querySelector('#top')?.innerText+'|'+(history.state?JSON.stringify(history.state):'')")[:200]
        if sig in visited: continue
        visited.add(sig); pages+=1
        pg.evaluate("(()=>{const b=document.querySelector('[data-fav]');})()")
        # scroll through page and hit-test
        H=pg.evaluate("document.querySelector('#main').scrollHeight")
        for y in range(0,min(H,9000),600):
            pg.evaluate(f"document.querySelector('#main').scrollTo(0,{y})"); pg.wait_for_timeout(60)
            pg.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)")
            for b in pg.evaluate(HIT):
                key=b['data']+'|'+b['el'][:40]
                res.setdefault(key,dict(b,path=' > '.join(path)))
        pg.evaluate("document.querySelector('#main').scrollTo(0,0)")
        if len(path)<3:
            for k in pg.evaluate(CLICKS): frontier.append(path+[k])
    print('pages',pages)
    json.dump(res,open('hit.json','w'),ensure_ascii=False,indent=1)
    for k,v in res.items(): print(k,'\n   ',v['html'][:150],'\n   HIT:',v['hit'][:100],'\n   PATH:',v['path'])
    br.close()
