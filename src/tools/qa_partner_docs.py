"""Партнёр: две тренерские карточки семинаров в кабинете; другие роли без нового блока.
Запуск: python3 tools/qa_partner_docs.py file:///…/klapp-guide.html [папка для снимка]
Внешние ссылки и системная отправка не уходят в сеть."""
import sys, os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'qa_mgr.py')).read()
exec(src[:src.index('with sync_playwright() as p:')])
from playwright.sync_api import sync_playwright

EXPECTED=[
 ('Регламент организации семинара на территории партнёра','https://drive.google.com/file/d/1MaL2qA2FYk0rjAteEKRSd8gkTKPKKO2_/view?usp=sharing'),
 ('Семинары на территории партнёра 2026–2027','https://drive.google.com/file/d/1rRHO8iD8zJP4dwT3fJ06hVxm6kL6A-9u/view?usp=sharing')]
NAV="s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
def clean(pg):
    pg.evaluate("()=>document.querySelectorAll('#onb,#acc,#accw,.fmtm,.celeb').forEach(e=>e.remove())")

with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844})
    opened=[]
    def block(r):
        if r.url.startswith('https://drive.google.com/'):opened.append(r.url)
        r.abort()
    pg.context.route('http*://**',block)
    pg.add_init_script("""window.__shared=[];Object.defineProperty(navigator,'share',{configurable:true,value:async o=>{window.__shared.push({title:o.title||'',text:o.text||''})}});""")
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    e=login(pg,'p','Павел Партнёр');clean(pg)
    chk('код партнёра принят',pg.evaluate("()=>__klappAcc.role()")=='p',e)
    pg.click('[data-tab="cab"]');pg.wait_for_timeout(500);clean(pg)
    chk('в кабинете партнёра ровно две карточки',pg.locator('#main .trn-doc').count()==2,pg.locator('#main .trn-doc').count())
    names=[x.replace('\xa0',' ') for x in pg.locator('#main .trn-doc>b').all_inner_texts()]
    hrefs=pg.locator('#main .trn-doc a').evaluate_all('(a)=>a.map(x=>x.href)')
    chk('названия и ссылки совпадают с тренерскими',names==[x[0] for x in EXPECTED] and hrefs==[x[1] for x in EXPECTED],str(names)+str(hrefs))
    chk('у каждой карточки есть «Открыть» и «Отправить»',pg.locator('#main .trn-doc a:text-is("Открыть")').count()==2 and pg.locator('#main .trn-doc [data-trndoc]').count()==2)
    pg.click('[data-tab="cab"]');pg.wait_for_timeout(350);clean(pg)
    chk('повторный показ кабинета не дублирует карточки',pg.locator('#main .trn-doc').count()==2)
    chk('карточки не создают горизонтальную прокрутку',pg.evaluate('()=>document.documentElement.scrollWidth<=innerWidth'))
    if len(sys.argv)>2:
        os.makedirs(sys.argv[2],exist_ok=True);pg.screenshot(path=os.path.join(sys.argv[2],'partner-docs.png'),full_page=True)

    for i,(name,url) in enumerate(EXPECTED):
        pg.locator(f'#main [data-trndoc="{i}"]').click();pg.wait_for_timeout(200)
        shared=pg.evaluate('()=>window.__shared')
        chk(f'«Отправить» {i+1}: название и верная ссылка',len(shared)==i+1 and shared[-1]['title']==name and shared[-1]['text']==name+'\n'+url,shared[-1] if shared else 'пусто')
    with pg.context.expect_page() as pi:
        pg.locator('#main .trn-doc a').first.click()
    popup=pi.value;popup_url=popup.url
    chk('«Открыть» создаёт новую вкладку по верной ссылке',bool(popup) and hrefs[0]==EXPECTED[0][1],hrefs[0])
    popup.close()

    for role in ['m','t','k','r','b','c']:
        e=login(pg,role,'Тест '+role);clean(pg)
        pg.click('[data-tab="cab"]');pg.wait_for_timeout(400);clean(pg)
        chk(f'роль {role}: нового блока в кабинете нет',pg.locator('#main .trn-doc').count()==0,pg.locator('#main .trn-doc').count())
        if role=='t':
            pg.evaluate(NAV,{'tab':'academy','view':'academy','am':'trainer'});pg.wait_for_timeout(400);clean(pg)
            chk('тренер: прежние две карточки в «Тренерской» сохранены',pg.locator('#main .trn-doc').count()==2)
    chk('ошибок JS нет',not errs,errs[:3])
    b.close()
print('ИТОГ: всё чисто' if not bad else f'ИТОГ: {len(bad)} ✗')
sys.exit(1 if bad else 0)
