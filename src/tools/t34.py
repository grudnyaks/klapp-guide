import asyncio,json
from playwright.async_api import async_playwright
U='file:///mnt/user-data/outputs/klapp-guide.html'
async def nav(pg,st,w=200):
    await pg.evaluate("s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}))}",st); await pg.wait_for_timeout(w)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':390,'height':844}); pg=await ctx.new_page()
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto(U); await pg.wait_for_timeout(4800)
        await pg.evaluate("document.querySelector('.qday').scrollIntoView({block:'center'})"); await pg.screenshot(path='/tmp/v1.png')
        await pg.click('.qdo >> nth=1'); await pg.wait_for_timeout(150); await pg.evaluate("document.querySelector('.qday').scrollIntoView({block:'center'})"); await pg.screenshot(path='/tmp/v2.png')
        await pg.click('[data-season]'); await pg.wait_for_timeout(150); await pg.screenshot(path='/tmp/v3.png')
        await nav(pg,{'tab':'home','view':'academy','am':'cards'}); await pg.screenshot(path='/tmp/v4.png')
        await pg.click('[data-fcflip]'); await pg.wait_for_timeout(600); await pg.screenshot(path='/tmp/v5.png')
        await pg.click('[data-fcans="1"]'); await pg.wait_for_timeout(150)
        await nav(pg,{'tab':'catalog','view':'line','id':'cpure'}); 
        for it in ['pro:C3001P']: pass
        await nav(pg,{'tab':'home','view':'academy','am':'coll'}); await pg.screenshot(path='/tmp/v6.png')
        # run mode kit
        await nav(pg,{'tab':'pick','view':'item','id':'kit:834'}); await pg.click('[data-runk]'); await pg.wait_for_timeout(200); await pg.screenshot(path='/tmp/v7.png')
        await pg.click('[data-rgo="1"]'); await pg.wait_for_timeout(150)
        has=await pg.query_selector('[data-rtimer]')
        if has: await pg.click('[data-rtimer]'); await pg.wait_for_timeout(2200)
        await pg.screenshot(path='/tmp/v8.png')
        await pg.click('[data-back]'); await pg.wait_for_timeout(150)
        # error sheet
        await nav(pg,{'tab':'catalog','view':'item','id':'home:C9006'}); await pg.click('[data-errgo]'); await pg.click('[data-errp="Органолептика"]'); await pg.fill('#errt','Оттенок другой'); await pg.screenshot(path='/tmp/v9.png'); await pg.click('[data-fmt="x"]')
        # font
        await nav(pg,{'tab':'home','view':'home'}); await pg.click('[data-fs="1.25"]'); await pg.wait_for_timeout(150); await pg.evaluate("document.getElementById('main').scrollTop=0"); await pg.screenshot(path='/tmp/v10.png'); await pg.click('[data-fs="1"]')
        print('ERR',errs)
        # advent with mocked date
        p2=await ctx.new_page(); e2=[]; p2.on('pageerror',lambda e:e2.append(str(e)))
        await p2.add_init_script("""const _D=Date;const T=new _D(_D.UTC(2026,11,24,9));Date=class extends _D{constructor(...a){super(...(a.length?a:[T.getTime()]))}static now(){return T.getTime()}};
          localStorage.setItem('klapp-advent-2026',JSON.stringify({done:Object.fromEntries(Array.from({length:23},(_,i)=>[i+1,{a:0,ok:true}]))}));localStorage.setItem('klapp-intro-day','2026-12-24');""")
        await p2.goto(U); await p2.wait_for_timeout(900); await p2.screenshot(path='/tmp/v11.png')
        await p2.click('[data-advent]'); await p2.wait_for_timeout(150); await p2.screenshot(path='/tmp/v12.png')
        await p2.click('[data-advd="24"]'); await p2.wait_for_timeout(150); await p2.click('.qdo >> nth=0'); await p2.wait_for_timeout(3600); await p2.screenshot(path='/tmp/v13.png')
        print('ERR2',e2); await b.close()
asyncio.run(main())
