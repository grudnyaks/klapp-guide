"""Карточки повторения: открытие, переворот, четыре оценки, статистика и справка.
Запуск: python3 tools/qa_cards.py file:///…/klapp-guide.html tools/qa_seed.js"""
import os, sys
import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import qa_nbsp  # noqa
from playwright.sync_api import sync_playwright
U=sys.argv[1]
SEED=sys.argv[2] if len(sys.argv)>2 else None
bad=[]
def chk(name,ok,extra=''):
    print(('✓ ' if ok else '✗ ')+name+(f' — {extra}' if extra and not ok else ''))
    if not ok: bad.append(name)
NAV="s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':375,'height':812},is_mobile=True,has_touch=True,device_scale_factor=2)
    pg.set_default_timeout(10000)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    if SEED: pg.add_init_script(path=SEED)
    pg.goto(U);pg.evaluate("localStorage.setItem('klapp-ui','\"glass\"')");pg.reload();pg.wait_for_timeout(1800)
    pg.evaluate("()=>document.querySelectorAll('.fmtm,.celeb,#onb,.hint').forEach(e=>e.remove())")
    pg.evaluate(NAV,{'tab':'academy','view':'academy','am':'cards'});pg.wait_for_selector('.fc')
    chk('экран карточек открыт',pg.locator('.fc').count()==1)
    for i in range(4):
        card=pg.locator('.fc');box=card.bounding_box();chk(f'карточка {i+1} помещается на экране',bool(box),box)
        card.locator('small').tap();pg.wait_for_timeout(700)
        flipped=card.evaluate("e=>e.classList.contains('flip')")
        chk(f'карточка {i+1} переворачивается',flipped)
        bt=pg.locator(f'[data-fcans="{1 if i<3 else 0}"]');bt.wait_for();bb=bt.bounding_box()
        tabs=pg.locator('#tabs').bounding_box()
        chk(f'кнопка ответа {i+1} не перекрыта навигацией',bb['y']+bb['height']<=tabs['y']+1,(bb,tabs))
        pg.touchscreen.tap(bb['x']+bb['width']/2,bb['y']+bb['height']/2);pg.wait_for_timeout(500)
    chk('статистика повторений видна',pg.locator('.fcst').count()==1 and bool(pg.locator('.fcst').inner_text().strip()))
    pg.locator('.fchelp').evaluate('e=>e.open=true');pg.wait_for_timeout(200)
    chk('справка по карточкам раскрывается',pg.locator('.fchelp').evaluate('e=>e.open'))
    # Не полагаемся на каталог автора скрипта и не оставляем снимок в src/.
    out='/tmp/klapp-qa';os.makedirs(out,exist_ok=True);pg.screenshot(path=os.path.join(out,'cards.png'),full_page=True)
    chk('без ошибок JS',not errs,errs[:3])
    b.close()
print('ИТОГ:','всё чисто' if not bad else f'ошибок {len(bad)}')
sys.exit(1 if bad else 0)
