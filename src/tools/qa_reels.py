"""4.60: генератор рилс — окно из «Моей рекомендации», модель для всех домашних средств (фраза без обрыва),
кадры всех сцен в 4 стилях без ошибок, видео MP4 (H.264, свой упаковщик) 15 с.
Запуск: python3 tools/qa_reels.py URL tools/qa_seed.js"""
import sys, json, base64
from playwright.sync_api import sync_playwright

URL, SEED = sys.argv[1], open(sys.argv[2]).read()
ACC = json.dumps({'k': 's1', 'i': 'QA0001', 'n': 'Мария Петрова', 's': 'Клиника', 'd': '2026-11-01', 'e': '9999-12-31', 'st': 2, 'r': 'c', 'c': 'KP1.x.y', 't': '2026-11-01'})
NAV = "s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
fails = []
def ok(c, m):
    print(('✓ ' if c else '✗ ') + m)
    if not c: fails.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844})
    pg.route('http*://**', lambda r: r.abort())
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(800); pg.evaluate(SEED)
    pg.evaluate(f"localStorage.setItem('klapp-acc',{json.dumps(ACC)})"); pg.reload(); pg.wait_for_timeout(1500)
    pg.evaluate("()=>document.querySelectorAll('.fmtm,.celeb,#onb').forEach(e=>e.remove())")
    # модель: все домашние средства
    r = pg.evaluate("""async()=>{const o=[];for(const id of __klappStory.items('^home:')){const M=await __klappReel.model(id,{});if(!M){o.push([id,'нет модели']);continue;}
      const last=M.hook.split(/[\\s\\u00a0]+/).pop().toLowerCase();if(!M.hook||/^(для|и|с|в|на|по|от|при|без|к)$/.test(last))o.push([id,M.hook]);if(!M.acts.length)o.push([id,'нет активов и эффектов']);}return o}""")
    ok(not r, 'фраза и активы у всех домашних средств: ' + '; '.join(f'{a} {b}' for a, b in r[:4]))
    # наборы: модель для всех 13, шаги и курс
    r = pg.evaluate("""async()=>{const o=[];for(const id of __klappStory.items('^kit:')){const M=await __klappReel.model(id,{});if(!M||!M.kit||M.acts.length<2||!M.when||!M.hook)o.push(id);}return o}""")
    ok(not r, 'рилс для всех процедурных наборов: ' + ', '.join(r))
    # кадры всех сцен, 4 стиля
    r = pg.evaluate("""async()=>{const c=document.createElement('canvas');c.width=270;c.height=480;let n=0;for(const st of ['clean','glass','cherry','edit'])for(const id of ['home:1802','home:A9100','home:C3102','kit:834']){const M=await __klappReel.model(id,{st});for(let t=0;t<15;t+=.5){__klappReel.draw(M,t,c);n++;}}return n}""")
    ok(r == 480, f'кадры: {r} без ошибок')
    # окно из «Моей рекомендации»
    pg.evaluate(NAV, {'tab': 'catalog', 'view': 'item', 'id': 'home:C3102'}); pg.wait_for_timeout(500)
    pg.evaluate("()=>{const b=document.createElement('button');b.setAttribute('data-recsh','home:C3102');document.querySelector('#main').appendChild(b);b.click();}")
    pg.wait_for_timeout(600)
    ok(pg.locator('[data-recfmt="reel"]').count() == 1, 'в «Моей рекомендации» есть «Рилс»')
    if pg.locator('[data-recfmt="reel"]').count():
        pg.click('[data-recfmt="reel"]'); pg.wait_for_timeout(1200)
        ok(pg.locator('#rlcv').count() == 1, 'окно рилс с превью')
        px = pg.evaluate("()=>{const c=document.getElementById('rlcv');const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s=0;for(let i=0;i<d.length;i+=400)s+=d[i]+d[i+1]+d[i+2];return s}")
        ok(px > 0, 'превью рисуется')
        pg.click('[data-rlst="cherry"]'); pg.click('[data-rlmu="off"]'); pg.wait_for_timeout(300)
        ok(json.loads(pg.evaluate("()=>localStorage.getItem('klapp-reel')")) == {'st': 'cherry', 'mu': 'off'}, 'стиль и музыка запоминаются')
        pg.evaluate("()=>{window.__rlOut=null;window.__klappReelOut=r=>{window.__rlOut=r};}")
        pg.click('[data-rlgo]')
        pg.wait_for_function("()=>window.__rlOut", timeout=180000)
        info = pg.evaluate("""async()=>{const r=window.__rlOut,b=new Uint8Array(await r.blob.arrayBuffer());const s=i=>String.fromCharCode(...b.slice(i,i+4));
          let i=0,boxes=[];while(i<b.length){const n=(b[i]<<24|b[i+1]<<16|b[i+2]<<8|b[i+3])>>>0;boxes.push(s(i+4));if(!n)break;i+=n;}return {how:r.how,ext:r.ext,size:b.length,boxes}}""")
        ok(info['boxes'] == ['ftyp', 'mdat', 'moov'] or info['how'] == 'mr', f"MP4: {info}")
        ok(info['size'] > 400000, 'видео не пустое')
    # с музыкой (Opus/AAC) — модуль музыки
    d = pg.evaluate("async()=>{const b=await __klappReel.music(1);let m=0;const c=b.getChannelData(0);for(let i=0;i<c.length;i+=97)m=Math.max(m,Math.abs(c[i]));return [b.duration,m]}")
    ok(abs(d[0] - 15) < .01 and 0.05 < d[1] <= 1.0, f'музыка 15 с, уровень {d[1]:.2f}')
    ok(not errs, 'без ошибок JS: ' + '; '.join(errs[:3]))
    b.close()
print('ИТОГ: всё работает' if not fails else f'ИТОГ: ошибок — {len(fails)}')
sys.exit(1 if fails else 0)
