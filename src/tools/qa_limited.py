"""Постоянная лимитированная коллекция: каталог после акции, 16 карточек, ссылки и стили отправки.
Запуск: python3 tools/qa_limited.py URL tools/qa_seed.js"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import qa_nbsp  # noqa
from playwright.sync_api import sync_playwright

U = sys.argv[1]
SEED = open(sys.argv[2], encoding='utf-8').read() if len(sys.argv) > 2 else ''
NAV = "s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
bad = []

def chk(name, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + name + ('' if ok else ' — ' + str(extra)))
    if not ok:
        bad.append(name)

def samples(pg, art, style):
    return pg.evaluate("""async([id,style])=>{
      const c=await __klappStory.rec(id,{fmt:'card',style,note:'Проверка стиля'});if(!c)return null;
      const x=c.getContext('2d'),pts=[[8,8],[c.width>>1,8],[8,c.height>>1],[c.width>>1,c.height>>1],[c.width-9,c.height-9]];
      return {w:c.width,h:c.height,p:pts.map(([a,b])=>Array.from(x.getImageData(a,b,1,1).data))};
    }""", ['gift:' + art, style])

with sync_playwright() as p:
    browser = p.chromium.launch()
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    pg = ctx.new_page()
    pg.set_default_timeout(12000)
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(U)
    if SEED:
        pg.evaluate(SEED)
    pg.evaluate("()=>{localStorage.setItem('klapp-terms','1');localStorage.setItem('klapp-grace','2099-12-31');localStorage.setItem('klapp-onb','\"9.9\"');localStorage.setItem('klapp-seen-ver','\"9.9\"');localStorage.setItem('klapp-intro-day',new Date().toISOString().slice(0,10));localStorage.setItem('klapp-card','\"classic\"');localStorage.setItem('klapp-hints',JSON.stringify({catalog:1,item:1}))}")
    pg.reload()
    pg.wait_for_timeout(1400)
    pg.evaluate("()=>document.querySelectorAll('.fmtm,.celeb,#onb,.hint').forEach(e=>e.remove())")

    expired = pg.evaluate("()=>__klappLimited.expired()")
    chk('после акции сезонный баннер скрыт', expired['off'] and expired['banner'])
    chk('после акции каталог сохраняет свёрнутую коллекцию', 'data-limited' in expired['catalog'] and 'data-item="gift:1349"' not in expired['catalog'])
    chk('после акции поиск и заказ сохраняют набор', all('gift:1349' in expired[k] or '1349' in expired[k] for k in ('search', 'order')), expired.keys())

    pg.evaluate(NAV, {'tab': 'catalog', 'view': 'catalog'})
    pg.wait_for_timeout(300)
    chk('после алфавита есть свёрнутая «Лимитированная коллекция»', pg.locator('.limited-letter [data-limited] .nm').inner_text() == 'Лимитированная коллекция')
    chk('каталог не раскрывает наборы до перехода', pg.locator('#main [data-item^="gift:"]').count() == 0)
    chk('у коллекции нет теста', pg.locator('.limited-letter [data-qstart]').count() == 0)
    pg.locator('.limited-letter [data-limited]').click();pg.wait_for_timeout(250)
    chk('внутри коллекции все 16 наборов', pg.locator('#main [data-item^="gift:"]').count() == 16)
    chk('индикатор показывает 0 из 16', 'Просмотрено 0 из 16' in pg.locator('.lseen').inner_text())
    chk('на экране коллекции нет теста', pg.locator('.lhead [data-qstart]').count() == 0)
    pg.evaluate(NAV, {'tab': 'catalog', 'view': 'catalog'});pg.wait_for_timeout(200)
    chk('раздел находится после последней буквы', pg.evaluate("()=>{const a=[...document.querySelectorAll('.alpha .letter')].pop(),b=document.querySelector('.limited-letter');return !!(a&&b&&(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING));}"))
    over = pg.evaluate("()=>Math.max(document.documentElement.scrollWidth,document.querySelector('#main').scrollWidth)-innerWidth")
    chk('каталог без горизонтального переполнения', over <= 1, over)
    out = '/tmp/klapp-qa'
    os.makedirs(out, exist_ok=True)
    pg.locator('.limited-letter').scroll_into_view_if_needed()
    pg.wait_for_timeout(150)
    pg.screenshot(path=os.path.join(out, 'limited-catalog.png'))

    ids = pg.evaluate("()=>__klappLimited.ids()")
    for seen_n, gid in enumerate(ids, 1):
        pg.evaluate(NAV, {'tab': 'catalog', 'view': 'item', 'id': gid})
        pg.wait_for_timeout(90)
        model = pg.evaluate("id=>Object.assign(__klappLimited.model(id),{refs:__klappLimited.refs()})", gid)
        chk(gid + ': обычная товарная карточка', pg.locator('.phead h1').inner_text() == model['name'] and pg.locator('.glowpg').count() == 0 and not pg.evaluate("document.documentElement.classList.contains('glowmode')"))
        chk(gid + ': описание, состав, эффекты и для кого', all(pg.locator(s).count() == 1 for s in ('#a-top', '#a-set', '#a-eff', '#a-ideal')) and pg.locator('#a-set>li').count() == 0 and pg.locator('#a-set .comp>li').count() == model['items'] and pg.locator('#a-ideal li').count() == model['ideal'] and bool(model['arg']))
        chk(gid + ': перекрёстные ссылки ведут к существующим записям', all(model['refs']))
        chk(gid + ': заказ, избранное и отправка доступны', pg.locator('.pbar [data-oq]').count() >= 1 and pg.locator('[data-fav]').count() == 1 and pg.locator('.pbar [data-recsh]').count() == 1)
        chk(gid + ': нет широких сезонных разделов', all(x not in pg.locator('#main').inner_text() for x in ('Добавьте к покупке', 'Как предложить клиенту', 'Подбор подарка', 'Связка с кабинетом')))
        over = pg.evaluate("()=>Math.max(document.documentElement.scrollWidth,document.querySelector('#main').scrollWidth)-innerWidth")
        chk(gid + ': карточка без горизонтального переполнения', over <= 1, over)
        chk(gid + ': просмотр сохранён в прогрессе', pg.evaluate('()=>__klappLimited.progress().n') == seen_n)

    pg.evaluate(NAV, {'tab': 'catalog', 'view': 'catalog'});pg.wait_for_timeout(200)
    chk('после всех просмотров рамка заполнена', pg.locator('.limited-letter [data-limited]').evaluate("e=>e.classList.contains('lpf')&&getComputedStyle(e).getPropertyValue('--p').trim()==='1.000'"))
    pg.reload();pg.wait_for_timeout(1200);pg.evaluate(NAV, {'tab': 'catalog', 'view': 'catalog'});pg.wait_for_timeout(200)
    chk('полный прогресс сохраняется после перезагрузки', pg.locator('.limited-letter [data-limited]').evaluate("e=>e.classList.contains('lpf')") and pg.evaluate('()=>__klappLimited.progress().n') == 16)
    pg.evaluate(NAV, {'tab': 'catalog', 'view': 'limited'});pg.wait_for_timeout(200)
    chk('все наборы отмечены просмотренными', pg.locator('#main [data-item^="gift:"].seen').count() == 16 and 'Все карточки коллекции просмотрены' in pg.locator('.lseen').inner_text())

    pg.evaluate(NAV, {'tab': 'catalog', 'view': 'item', 'id': 'gift:1349'})
    pg.wait_for_timeout(200)
    pg.locator('#a-set [data-item="home:4306"]').click()
    pg.wait_for_timeout(250)
    chk('переход из состава открывает карточку препарата', pg.evaluate("history.state.id") == 'home:4306' and pg.locator('.phead h1').count() == 1)

    old_dates = pg.evaluate("()=>__klappLimited.dates('2000-01-01','2000-01-02')")
    pg.evaluate(NAV, {'tab': 'home', 'view': 'home'})
    pg.wait_for_timeout(200)
    chk('после акции на главной нет сезонного блока', pg.locator('.glowban').count() == 0)
    pg.evaluate(NAV, {'tab': 'home', 'view': 'search', 'q': '1349'})
    pg.wait_for_timeout(250)
    chk('после акции поиск открывает постоянную карточку', pg.locator('#main [data-item="gift:1349"]').count() == 1)
    pg.locator('#main [data-item="gift:1349"]').click()
    pg.wait_for_timeout(200)
    chk('карточка из поиска открылась без новогодней темы', pg.evaluate("history.state.id") == 'gift:1349' and pg.locator('.glowpg').count() == 0)
    pg.evaluate("d=>__klappLimited.dates(d[0],d[1])", old_dates)

    model = pg.evaluate("()=>__klappStory.data('gift:1349')")
    chk('отправка использует обычную модель рекомендации', model['kind'] == 'home' and model['limited'] and model['line'] == 'Лимитированная коллекция' and 'coll' not in model and 'box' not in model and len(model['items']) == 2 and len(model['effects']) == 1 and len(model['ideal']) == 3, model)
    poster = pg.evaluate("""async()=>{const bad=[],cuts=window.__stCut=[],orig=CanvasRenderingContext2D.prototype.fillText;let seen=[];
      CanvasRenderingContext2D.prototype.fillText=function(t,...a){seen.push(String(t));return orig.call(this,t,...a)};
      try{for(const id of __klappLimited.ids()){seen=[];const R=__klappStory.data(id),c=await __klappStory.story(id,{style:'poster'}),words=R.shortLine.toUpperCase().split(/\\s+/);
        if(!words.every(w=>seen.includes(w))||seen.some(t=>t.includes('ЛИМИТИРОВАННАЯ'))||c.width<1080||c.height*9!==c.width*16)bad.push({id,words,w:c.width,h:c.height,seen:seen.slice(0,15)});}}finally{CanvasRenderingContext2D.prototype.fillText=orig}
      return {bad,cuts};}""")
    chk('Постер всех 16 наборов использует короткое название линии без переполнения', not poster['bad'] and not poster['cuts'], poster)
    imgs = {st: samples(pg, '1349', st) for st in ('classic', 'cream', 'night')}
    chk('все три выбранных стиля реально рисуются', all(v and v['w'] >= 1080 and v['h'] >= 1350 for v in imgs.values()), imgs)
    chk('Классика, Крем и Ночь дают разное оформление', len({str(v['p']) for v in imgs.values()}) == 3)

    old_ui = pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-ui')||'\"classic\"')")
    def reload_ui(ui):
        pg.evaluate("u=>localStorage.setItem('klapp-ui',JSON.stringify(u))", ui)
        pg.reload()
        pg.wait_for_timeout(1200)
    reload_ui('classic')
    plain = samples(pg, '1349', 'classic')
    reload_ui('glass')
    themed = samples(pg, '1349', 'classic')
    chk('классическая рекомендация учитывает тему приложения', plain['p'] != themed['p'])
    night_themed = samples(pg, '1349', 'night')
    reload_ui('classic')
    night_plain = samples(pg, '1349', 'night')
    chk('явно выбранный стиль имеет приоритет над темой приложения', night_themed['p'] == night_plain['p'])
    reload_ui(old_ui)

    pg.evaluate(NAV, {'tab': 'catalog', 'view': 'item', 'id': 'gift:1349'})
    pg.wait_for_timeout(200)
    pg.locator('.pbar [data-recsh]').click()
    pg.wait_for_selector('#recpv img')
    chk('перед отправкой доступны три стиля', pg.locator('#fmtm [data-recst]').count() == 3)
    pg.locator('#fmtm [data-recst="night"]').click()
    pg.wait_for_timeout(900)
    chk('выбор стиля обновляет превью и сохраняется', pg.evaluate("__klappStory.style()") == 'night' and pg.locator('#fmtm [data-recst="night"]').get_attribute('aria-pressed') == 'true' and pg.locator('#recpv img').count() == 1)
    pg.locator('#fmtm .fmtc').screenshot(path=os.path.join(out, 'limited-share.png'))
    pg.evaluate("()=>document.querySelectorAll('.fmtm').forEach(e=>e.remove())")
    pg.evaluate(NAV, {'tab': 'catalog', 'view': 'item', 'id': 'gift:1349'})
    pg.wait_for_timeout(250)
    pg.screenshot(path=os.path.join(out, 'limited-card.png'), full_page=True)
    pg.locator('#a-set').scroll_into_view_if_needed()
    pg.wait_for_timeout(150)
    pg.screenshot(path=os.path.join(out, 'limited-composition.png'))
    chk('без ошибок JavaScript', not errs, errs[:3])
    browser.close()

print('ИТОГ:', 'всё чисто' if not bad else 'ошибок: %d' % len(bad))
sys.exit(1 if bad else 0)
