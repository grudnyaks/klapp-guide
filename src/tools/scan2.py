import asyncio,json,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 360
JS='''(()=>{document.querySelectorAll('details').forEach(d=>d.open=true);const VW=document.documentElement.clientWidth;const bad=[];
document.querySelectorAll('#main *').forEach(el=>{const r=el.getBoundingClientRect(); if(!r.width)return; if(el.closest('.filters,.rail,.anch,.hscroll'))return;
 if(r.right>VW+0.5) bad.push((el.className||el.tagName)+': '+(el.textContent||'').trim().slice(0,60)+' →'+Math.round(r.right));});
return bad.slice(0,4);})()'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':W,'height':740})
        await pg.goto('file:///mnt/user-data/outputs/klapp-guide.html'); await pg.wait_for_timeout(4600)
        items=await pg.evaluate("(()=>{const D=JSON.parse(document.getElementById('data').textContent);const o=[];D.lines.forEach(L=>{L.pro.forEach(p=>o.push('pro:'+p.art));L.home.forEach(p=>o.push('home:'+p.art));L.kits.forEach(k=>o.push('kit:'+k.arts[0].replace('арт. ','').split(' ')[0]));});return o;})()")
        out={}
        for it in items:
            await pg.evaluate("history.pushState({tab:'lines',view:'item',id:'%s'},'');dispatchEvent(new PopStateEvent('popstate',{state:{tab:'lines',view:'item',id:'%s'}}))"%(it,it))
            await pg.wait_for_timeout(10); r=await pg.evaluate(JS)
            if r: out[it]=r
        print(len(out)); print(json.dumps(dict(list(out.items())[:8]),ensure_ascii=False,indent=0)[:3000])
        await b.close()
asyncio.run(main())
