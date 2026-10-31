import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':390,'height':844})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto('file:///mnt/user-data/outputs/klapp-guide.html'); await pg.wait_for_timeout(4800)
        await pg.screenshot(path='/tmp/x01.png')
        await pg.click('[data-tab="catalog"]'); await pg.screenshot(path='/tmp/x02.png')
        await pg.click('[data-cs="act"]'); await pg.screenshot(path='/tmp/x03.png')
        await pg.click('[data-cs="lines"]'); await pg.click('[data-line="niacinamide"]'); await pg.click('[data-seg="home"]'); await pg.click('[data-item="home:C3102"]'); await pg.wait_for_timeout(200); await pg.screenshot(path='/tmp/x04.png')
        await pg.click('[data-anch="a-inci"]'); await pg.wait_for_timeout(700); await pg.screenshot(path='/tmp/x05.png')
        # search
        await pg.click('[data-tab="home"]'); await pg.click('.hsearch'); 
        for q in ['ybfwbyfvbl','niacinamide','ниацинамед','купероз']:
            await pg.fill('#q',q); await pg.wait_for_timeout(250)
            n=await pg.evaluate("document.querySelectorAll('#res .prow,#res .row').length"); first=await pg.evaluate("(document.querySelector('#res .grp')||{}).textContent||document.querySelector('#res').textContent.slice(0,80)")
            print(q,n,first)
        await pg.fill('#q','купероз'); await pg.wait_for_timeout(250); await pg.screenshot(path='/tmp/x06.png')
        # academy
        await pg.click('[data-tab="home"]'); await pg.click('[data-am2="tests"]'); await pg.screenshot(path='/tmp/x07.png')
        await pg.click('[data-am="edu"]'); await pg.screenshot(path='/tmp/x08.png')
        # cabinet wizard
        await pg.click('[data-tab="home"]'); await pg.click('[data-vnew]'); await pg.screenshot(path='/tmp/x09.png')
        await pg.click('[data-cnew]'); await pg.fill('#f-name','Ольга Тест'); await pg.click('[data-csave]'); await pg.wait_for_timeout(200)
        await pg.click('[data-vnew]'); await pg.click('[data-sym="rosacea"]'); await pg.click('[data-sym="sens"]'); await pg.screenshot(path='/tmp/x10.png')
        await pg.click('[data-vstep="2"]'); await pg.fill('#v-note','Хорошо перенесла'); await pg.click('[data-vstep="3"]'); await pg.wait_for_timeout(200)
        a=await pg.query_selector_all('#recs [data-assign]'); await a[0].click(); await a[1].click(); await pg.screenshot(path='/tmp/x11.png')
        await pg.click('[data-vsave]:not([data-vsend])'); await pg.wait_for_timeout(300); await pg.screenshot(path='/tmp/x12.png')
        # assign from card
        await pg.click('[data-tab="catalog"]'); await pg.click('[data-line="immun"]'); await pg.click('[data-seg="home"]'); await pg.click('[data-item="home:1715"]'); await pg.click('[data-asgo]'); await pg.wait_for_timeout(150); await pg.screenshot(path='/tmp/x13.png')
        await pg.click('[data-asg] >> nth=0'); await pg.wait_for_timeout(200)
        # undo delete client
        await pg.click('[data-tab="cab"]'); await pg.click('[data-cl]'); await pg.click('[data-cdel]'); await pg.wait_for_timeout(200); await pg.screenshot(path='/tmp/x14.png')
        await pg.click('[data-undo]'); await pg.wait_for_timeout(200)
        n=await pg.evaluate("JSON.parse(localStorage.getItem('klapp-cab-v1')).clients.length"); print('clients after undo',n)
        await pg.click('[data-tab="home"]'); await pg.wait_for_timeout(200); await pg.screenshot(path='/tmp/x15.png')
        print('ERR',errs); await b.close()
asyncio.run(main())
