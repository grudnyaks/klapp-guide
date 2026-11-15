#!/usr/bin/env python3
# 4.11: проверка тестов — среди «неверных» вариантов нет того, что реально есть в средстве; варианты одной грамматической формы
import sys,json
import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import qa_nbsp  # noqa
from playwright.sync_api import sync_playwright
JS=r"""()=>{const {GL,ALLP,KITS,present,actText,clash,vform,QQ,PNAME,norm,GENERIC}=window.__klappQT;const bad=[],cnt={};const gByN={};GL.forEach(x=>gByN[x.n]=x);
 const run=(fn,x,chk)=>{for(let i=0;i<6;i++){const q=QQ(fn,x);if(!q)continue;cnt[fn]=(cnt[fn]||0)+1;const r=chk(q);if(r)bad.push(fn+' | '+q.q+' | '+r);}};
 ALLP.forEach(p=>{const pr=present(p),txt=actText(p);
  run('active',p,q=>q.opts.filter((o,i)=>i!==q.c&&gByN[o]&&clash(gByN[o],pr,txt)).join('; '));
  run('actfn',p,q=>{const f=vform(q.opts[q.c]);const m=q.opts.filter(o=>vform(o)!==f);return m.length?'форма: '+m.join('; '):'';});
  run('effect',p,q=>{const f=vform(q.opts[q.c]);const own=new Set((p.effects||[]).map(norm));const m=q.opts.filter((o,i)=>vform(o)!==f||(i!==q.c&&own.has(norm(o))));return m.length?m.join('; '):'';});
  run('ideal',p,q=>q.opts.filter((o,i)=>i!==q.c&&GENERIC.test(norm(o))).join('; '));});
 KITS.forEach(k=>{const pr=present(k),txt=actText(k);
  run('kitActive',k,q=>q.opts.filter((o,i)=>i!==q.c&&gByN[o]&&clash(gByN[o],pr,txt)).join('; '));
  run('kitEffect',k,q=>{const f=vform(q.opts[q.c]);const m=q.opts.filter(o=>vform(o)!==f);return m.length?m.join('; '):'';});
  run('kitIdeal',k,()=>'');});
 GL.forEach(g=>{run('hasActive',g,q=>{const P={};ALLP.forEach(x=>P[PNAME(x)]=x);return q.opts.filter((o,i)=>i!==q.c&&P[o]&&clash(g,present(P[o]),actText(P[o]))).join('; ');});});
 return {cnt,bad};}"""
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();u=sys.argv[1]; pg.goto(u if u.startswith('file://') else 'file://'+u);pg.wait_for_timeout(1500)
  r=pg.evaluate(JS);b.close()
print('вопросов проверено:',sum(r['cnt'].values()),r['cnt'])
for x in r['bad'][:40]: print('✗',x)
print('ИТОГ: всё чисто' if not r['bad'] else 'ИТОГ: ошибок %d'%len(r['bad']))
sys.exit(1 if r['bad'] else 0)
