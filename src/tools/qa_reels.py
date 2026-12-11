"""4.60: генератор рилс — окно из «Моей рекомендации», модель для всех домашних средств (фраза без обрыва),
кадры всех сцен в 4 стилях без ошибок, видео MP4 (H.264, свой упаковщик) 15 с.
Запуск: python3 tools/qa_reels.py URL tools/qa_seed.js"""
import sys, json, base64, os
from pathlib import Path
from playwright.sync_api import sync_playwright

URL, SEED = sys.argv[1], open(sys.argv[2]).read()
OUT = Path(os.environ.get('KLAPP_REEL_QA_OUT', '')) if os.environ.get('KLAPP_REEL_QA_OUT') else None
if OUT: OUT.mkdir(parents=True, exist_ok=True)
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
    # Подарочные наборы: собственные полные сцены вместо пустых «активов» и применения.
    r = pg.evaluate("""async()=>{const bad=[],c=document.createElement('canvas');c.width=270;c.height=480;const x=c.getContext('2d'),orig=x.fillText.bind(x);let seen=[];
      x.fillText=function(t,...a){seen.push(String(t));return orig(t,...a)};
      for(const id of __klappStory.items('^gift:'))for(const st of ['clean','glass','cherry','edit']){const M=await __klappReel.model(id,{st});
        if(!M||!M.kit||M.acts.length!==3||M.acts.some(a=>!a.n)||!M.how||!M.when||!M.hook||M.R.line!==M.R.shortLine){bad.push({id,st,why:'model'});continue;}
        for(const t of [1,3.8,5.2,6.4,7.8,9.4,11.4,13.8]){seen=[];__klappReel.draw(M,t,c);const txt=seen.filter(s=>s.trim());
          if(txt.length<5||txt.some(s=>s.includes('Лимитированная коллекция')))bad.push({id,st,t,n:txt.length,txt});}}
      return bad.slice(0,12);}""")
    ok(not r, 'все 16 подарочных наборов: 4 стиля, содержательный текст в каждой сцене: ' + json.dumps(r, ensure_ascii=False))
    # 4.89: кадры всех сцен, 4 стиля + фактические шрифты, регистр и трекинг на canvas
    r = pg.evaluate("""async()=>{const c=document.createElement('canvas');c.width=270;c.height=480;let n=0,seen=[];
      const orig=CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText=function(t,...a){seen.push({font:this.font,text:String(t),spacing:this.letterSpacing||'0px'});return orig.call(this,t,...a)};
      try{for(const st of ['clean','glass','cherry','edit'])for(const id of ['home:1802','home:A9100','home:C3102','kit:834']){const M=await __klappReel.model(id,{st});for(let t=0;t<15;t+=.5){__klappReel.draw(M,t,c);n++;}}}finally{CanvasRenderingContext2D.prototype.fillText=orig}
      const faces=[...document.fonts].map(f=>({family:f.family.replace(/[\"']/g,''),weight:String(f.weight),style:f.style,status:f.status}));
      const need=[['Jost','300'],['Jost','500'],['Jost','600'],['Roboto Mono','300'],['Roboto Mono','400']];
      const missing=need.filter(([f,w])=>!faces.some(x=>x.family===f&&x.weight===w&&x.style==='normal'&&x.status==='loaded'));
      const badFont=seen.filter(s=>(!/Jost|Roboto Mono/.test(s.font)||/italic/i.test(s.font))).slice(0,8);
      const badTrack=seen.filter(s=>{if(!/Roboto Mono/.test(s.font))return false;const m=s.font.match(/(\\d+(?:\\.\\d+)?)px/),sp=parseFloat(s.spacing)||0;return !m||Math.abs(sp+.05*parseFloat(m[1]))>.11;}).slice(0,8);
      const texts=seen.map(s=>s.text);
      return {n,seen:seen.length,missing,badFont,badTrack,lora:faces.filter(f=>/Lora/i.test(f.family)),
        caseOk:['Skin care science','Как применять','KLAPP · made in Germany'].every(t=>texts.includes(t)),
        forcedCaps:['SKIN CARE SCIENCE','КАК ПРИМЕНЯТЬ','KLAPP · MADE IN GERMANY'].filter(t=>texts.includes(t))}}""")
    ok(r['n'] == 480, f"кадры: {r['n']} без ошибок")
    ok(not r['missing'], 'фирменные начертания реально загружены: ' + json.dumps(r['missing'], ensure_ascii=False))
    ok(not r['lora'] and not r['badFont'], 'рилс без Lora, курсива и чужих шрифтов: ' + json.dumps(r['badFont'], ensure_ascii=False))
    ok(not r['badTrack'], 'Roboto Mono с фирменным трекингом −0,05 em: ' + json.dumps(r['badTrack'], ensure_ascii=False))
    ok(r['caseOk'] and not r['forcedCaps'], 'Roboto Mono без принудительного верхнего регистра')
    # окно из «Моей рекомендации»
    pg.evaluate(NAV, {'tab': 'catalog', 'view': 'item', 'id': 'home:C3102'}); pg.wait_for_timeout(500)
    pg.evaluate("()=>{const b=document.createElement('button');b.setAttribute('data-recsh','home:C3102');document.querySelector('#main').appendChild(b);b.click();}")
    pg.wait_for_timeout(600)
    ok(pg.locator('[data-recfmt="reel"]').count() == 1, 'в «Моей рекомендации» есть «Рилс»')
    if pg.locator('[data-recfmt="reel"]').count():
        pg.click('[data-recfmt="reel"]'); pg.wait_for_timeout(1200)
        ok(pg.locator('#rlcv').count() == 1, 'окно рилс с превью')
        for st in ['clean', 'glass', 'edit', 'cherry']:
            pg.click(f'[data-rlst="{st}"]'); pg.wait_for_timeout(450)
            px = pg.evaluate("()=>{const c=document.getElementById('rlcv');const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s=0;for(let i=0;i<d.length;i+=400)s+=d[i]+d[i+1]+d[i+2];return s}")
            ok(px > 0, f'превью рисуется: {st}')
            if OUT: pg.locator('#rlcv').screenshot(path=str(OUT / f'preview-{st}.png'))
        pg.click('[data-rlmu="off"]'); pg.wait_for_timeout(300)
        ok(json.loads(pg.evaluate("()=>localStorage.getItem('klapp-reel')")) == {'st': 'cherry', 'mu': 'off'}, 'стиль и музыка запоминаются')
        pg.evaluate("()=>{window.__rlOut=null;window.__klappReelOut=r=>{window.__rlOut=r};}")
        pg.click('[data-rlgo]')
        pg.wait_for_function("()=>window.__rlOut", timeout=180000)
        pg.evaluate("()=>{window.__rlUiOut=window.__rlOut}")
        # Каждый стиль экспортируем в настоящий MP4. С KLAPP_REEL_QA_OUT файлы сохраняются для покадровой визуальной приёмки.
        for st in ['clean', 'glass', 'cherry', 'edit']:
            if st != 'cherry':
                pg.evaluate("""async(st)=>{window.__rlOut=await __klappReel.make('home:C3102',{st,mu:'off',force:'wc'})}""", st)
            else:
                pg.evaluate("()=>{window.__rlOut=window.__rlUiOut}")
            info = pg.evaluate("""async(save)=>{const r=window.__rlOut,b=new Uint8Array(await r.blob.arrayBuffer());const s=i=>String.fromCharCode(...b.slice(i,i+4));
              let i=0,boxes=[];while(i<b.length){const n=(b[i]<<24|b[i+1]<<16|b[i+2]<<8|b[i+3])>>>0;boxes.push(s(i+4));if(!n)break;i+=n;}
              const out={how:r.how,ext:r.ext,size:b.length,boxes};if(save)out.b64=await new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(String(f.result).split(',')[1]);f.onerror=no;f.readAsDataURL(r.blob)});return out}""", bool(OUT))
            b64 = info.pop('b64', None)
            ok(info['boxes'] == ['ftyp', 'mdat', 'moov'] or info['how'] == 'mr', f"MP4 {st}: {info}")
            ok(info['size'] > 400000, f'видео не пустое: {st}')
            if OUT and b64: (OUT / f'reel-{st}.mp4').write_bytes(base64.b64decode(b64))
    # с музыкой (Opus/AAC) — модуль музыки
    d = pg.evaluate("async()=>{const b=await __klappReel.music(1);let m=0;const c=b.getChannelData(0);for(let i=0;i<c.length;i+=97)m=Math.max(m,Math.abs(c[i]));return [b.duration,m]}")
    ok(abs(d[0] - 15) < .01 and 0.05 < d[1] <= 1.0, f'музыка 15 с, уровень {d[1]:.2f}')
    ok(not errs, 'без ошибок JS: ' + '; '.join(errs[:3]))
    b.close()
print('ИТОГ: всё работает' if not fails else f'ИТОГ: ошибок — {len(fails)}')
sys.exit(1 if fails else 0)
