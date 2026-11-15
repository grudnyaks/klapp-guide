"""Имитация телефона для обновления кода по сети (4.2): мост Capacitor (Filesystem, WebView) подменён.
Запуск: собрать три версии (встроенная 4.2 в /tmp/ota/bundle, сайт с нормальной 4.2.1 в /tmp/ota/site_ok, со сломанной 4.2.2 в /tmp/ota/site_bad — см. HANDOFF),
поднять python3 -m http.server 8801 в /tmp/ota, затем python3 tools/qa_ota_emulator.py. 15 сценариев: установка, подпись, переключение, подтверждение, подделка, откат, новый APK."""
import json,os,base64,shutil,sys
import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import qa_nbsp  # noqa
from playwright.sync_api import sync_playwright
ROOT='/tmp/ota';BASE='http://localhost:8801';SITE={'dir':'site_ok'}
DATA=ROOT+'/data';shutil.rmtree(DATA,ignore_errors=True);os.makedirs(DATA)
nav=[]  # куда «перезагрузить» WebView
MOCK="""(()=>{window.androidBridge={};const np=(plugin,method,options)=>fetch('/__native',{method:'POST',body:JSON.stringify({plugin,method,options})}).then(r=>r.json()).then(j=>{if(j.err)throw new Error(j.err);return j.res;});
 window.Capacitor={nativePromise:np,registerPlugin:n=>new Proxy({},{get:(t,m)=>m==='addListener'?(()=>Promise.resolve({remove(){}})):(o=>np(n,m,o))})};})();"""
def native(route):
    r=json.loads(route.request.post_data);p,m,o=r['plugin'],r['method'],r.get('options') or {}
    res=None;err=None
    try:
        if p=='Filesystem':
            fp=os.path.join(DATA,o.get('path',''))
            if m=='writeFile':
                os.makedirs(os.path.dirname(fp),exist_ok=True)
                open(fp,'wb').write(o['data'].encode() if o.get('encoding') else base64.b64decode(o['data']));res={'uri':'file://'+fp}
            elif m=='getUri': res={'uri':'file://'+fp}
            elif m=='readdir': res={'files':[{'name':x} for x in sorted(os.listdir(fp))]}
            elif m=='rmdir': shutil.rmtree(fp)
            else: res={}
        elif p=='WebView':
            if m=='setServerBasePath': nav.append(BASE+o['path'].replace(ROOT,'')+'/index.html')
            elif m=='setServerAssetPath': nav.append(BASE+'/bundle/index.html')
            res={}
        else: res={}
    except Exception as e: err=str(e)
    route.fulfill(status=200,content_type='application/json',body=json.dumps({'res':res,'err':err}))
def site(route):
    rel=route.request.url.split('app.gru-pro.ru/',1)[1].split('?')[0];fp=os.path.join(ROOT,SITE['dir'],rel)
    if os.path.isfile(fp): route.fulfill(path=fp)
    else: route.fulfill(status=404,body='')
results=[]
def ok(name,cond,extra=''):results.append((name,bool(cond)));print(('  ✓ ' if cond else '  ✗ ')+name+(' — '+str(extra) if extra else ''))
with sync_playwright() as pw:
    b=pw.chromium.launch();ctx=b.new_context(viewport={'width':390,'height':844});ctx.add_init_script(MOCK)
    ctx.route('**/__native',native);ctx.route('https://app.gru-pro.ru/**',site)
    def boot(page,url=BASE+'/bundle/index.html'):
        page.goto(url);page.wait_for_timeout(1500)
        for _ in range(4):
            if nav: u=nav.pop(0);page.goto(u);page.wait_for_timeout(1800)
        return page.evaluate("()=>({ver:(document.querySelector('.verline')||{}).textContent||'',ota:window.__OTA,state:JSON.parse(localStorage.getItem('klapp-ota')||'null'),url:location.pathname})")
    def ver(page):
        page.evaluate("()=>{history.pushState({view:'settings'},'');dispatchEvent(new PopStateEvent('popstate',{state:{view:'settings'}}))}");page.wait_for_timeout(300)
        return page.evaluate("()=>(document.querySelector('.verline')||{}).textContent||''")
    def errs_of(page):
        e=[];page.on('pageerror',lambda x:e.append(str(x)[:120]));return e
    print('1) Первый запуск APK 4.2, на сайте 4.2.1: скачивание и проверка подписи')
    pg=ctx.new_page();E=errs_of(pg);pg.goto(BASE+'/bundle/index.html');pg.wait_for_timeout(1200)
    pg.evaluate("()=>{localStorage.setItem('klapp-terms','1');localStorage.setItem('klapp-grace','2099-12-31');localStorage.setItem('klapp-onb','\"9.9\"');localStorage.setItem('klapp-seen-ver','\"9.9\"')}")
    pg.evaluate("()=>{}");pg.reload();pg.wait_for_timeout(1500)
    print('     версия:',ver(pg))
    pg.evaluate("()=>{document.querySelector('[data-ccheck]')&&document.querySelector('[data-ccheck]').click()}");pg.wait_for_timeout(6000)
    st=pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-ota')||'null')")
    ok('обновление 4.2.1 скачано и записано',st and st.get('ver')=='4.2.1' and st.get('state')=='ready',st and {k:st[k] for k in ('ver','state')})
    ok('файлы на «телефоне»',os.path.exists(DATA+'/ota/4.2.1/index.html') and len(os.listdir(DATA+'/ota/4.2.1/content/ph'))==152,f"фото: {len(os.listdir(DATA+'/ota/4.2.1/content/ph')) if os.path.exists(DATA+'/ota/4.2.1/content/ph') else 0}")
    ok('плашка «Обновление загружено»',pg.locator('#nvb').count()==1,pg.inner_text('#nvb').split('\n')[0] if pg.locator('#nvb').count() else '')
    print('2) Нажать «Перезапустить» → встроенная переключается на 4.2.1 и подтверждает запуск')
    pg.click('.nvbgo');pg.wait_for_timeout(800)
    for _ in range(3):
        if nav: pg.goto(nav.pop(0));pg.wait_for_timeout(1800)
    v=ver(pg);st=pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-ota')||'null')")
    ok('работает 4.2.1 из папки обновления',pg.evaluate('location.pathname').startswith('/data/ota/4.2.1') and '4.2.1' in v,v)
    ok('запуск подтверждён (state=good)',st.get('state')=='good',st.get('state'))
    ok('фото загружаются из папки обновления',pg.evaluate("""async()=>{const r=await fetch('content/ph/'+Object.values(window.__KC.phh)[0]+'.webp');return r.ok}"""))
    ok('без ошибок JS',not E,E[:1])
    pg.close()
    print('3) «Холодный» перезапуск: снова сразу 4.2.1')
    pg=ctx.new_page();E=errs_of(pg);pg.goto(BASE+'/bundle/index.html');pg.wait_for_timeout(800)
    for _ in range(3):
        if nav: pg.goto(nav.pop(0));pg.wait_for_timeout(1800)
    ok('после перезапуска — 4.2.1',ver(pg).find('4.2.1')>0,ver(pg));pg.close()
    print('4) Подделка: файл на сайте изменён после подписи')
    shutil.copytree(ROOT+'/site_bad',ROOT+'/site_fake',dirs_exist_ok=True)
    f=ROOT+'/site_fake/code/index-4.2.2.html';s=open(f,encoding='utf-8').read().replace('Проверить обновления','Проверить обновления!');open(f,'w',encoding='utf-8').write(s)
    m=json.load(open(ROOT+'/site_fake/code/manifest.json'));import hashlib;m['sha256']=hashlib.sha256(s.encode()).hexdigest();json.dump(m,open(ROOT+'/site_fake/code/manifest.json','w'))
    SITE['dir']='site_fake';pg=ctx.new_page();pg.goto(BASE+'/bundle/index.html');pg.wait_for_timeout(800)
    for _ in range(3):
        if nav: pg.goto(nav.pop(0));pg.wait_for_timeout(1800)
    ver(pg);pg.evaluate("()=>{const b=document.querySelector('[data-ccheck]');b&&b.click()}");pg.wait_for_timeout(5000)
    st=pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-ota')||'null')")
    ok('поддельный файл отвергнут (подпись не сошлась)',st.get('ver')=='4.2.1' and not os.path.exists(DATA+'/ota/4.2.2'),pg.evaluate("()=>(document.querySelector('.toast')||{}).textContent||''"))
    pg.close()
    print('5) Сломанная, но правильно подписанная 4.2.2 → откат')
    SITE['dir']='site_bad';pg=ctx.new_page();E=errs_of(pg);pg.goto(BASE+'/bundle/index.html');pg.wait_for_timeout(800)
    for _ in range(3):
        if nav: pg.goto(nav.pop(0));pg.wait_for_timeout(1800)
    ver(pg);pg.evaluate("()=>{const b=document.querySelector('[data-ccheck]');b&&b.click()}");pg.wait_for_timeout(6000)
    ok('4.2.2 скачана',os.path.exists(DATA+'/ota/4.2.2/index.html'))
    ok('папка работающей 4.2.1 не удалена',os.path.exists(DATA+'/ota/4.2.1/index.html'))
    pg.click('.nvbgo') if pg.locator('.nvbgo').count() else None;pg.wait_for_timeout(800)
    for _ in range(5):
        if nav: pg.goto(nav.pop(0));pg.wait_for_timeout(2200)
    st=pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-ota')||'null')");v=ver(pg)
    ok('сломанная 4.2.2 помечена «bad»',st.get('ver')=='4.2.2' and st.get('state')=='bad',st.get('state'))
    ok('приложение работает на встроенной 4.2',pg.evaluate('location.pathname').startswith('/bundle') and 'версия 4.2' in v and '4.2.2' not in v,v)
    pg.close()
    pg=ctx.new_page();pg.goto(BASE+'/bundle/index.html');pg.wait_for_timeout(800)
    for _ in range(3):
        if nav: pg.goto(nav.pop(0));pg.wait_for_timeout(1800)
    ok('после перезапуска на плохую не переключается',pg.evaluate('location.pathname').startswith('/bundle'),pg.evaluate('location.pathname'));pg.close()
    print('6) Новый APK 4.3 (встроенная новее скачанной) → работает встроенная')
    pg=ctx.new_page();pg.goto(BASE+'/bundle/index.html');pg.evaluate("()=>localStorage.setItem('klapp-ota',JSON.stringify({ver:'4.2.1',dir:'/tmp/ota/data/ota/4.2.1',state:'good'}))");pg.close()
    s=open(ROOT+'/bundle/index.html',encoding='utf-8').read();open(ROOT+'/bundle/index43.html','w',encoding='utf-8').write(s.replace("var BV='4.2'","var BV='4.3'"))
    pg=ctx.new_page();pg.goto(BASE+'/bundle/index43.html');pg.wait_for_timeout(1200)
    ok('скачанная 4.2.1 не запускается поверх APK 4.3',not nav and pg.evaluate('location.pathname').endswith('index43.html'),nav[:1]);nav.clear();pg.close()
    b.close()
print('ИТОГ:',sum(c for _,c in results),'из',len(results));sys.exit(0 if all(c for _,c in results) else 1)
