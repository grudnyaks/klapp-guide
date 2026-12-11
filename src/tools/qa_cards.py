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
    # Все карточки, включая самые длинные: обе стороны сами задают высоту, текст не выходит за рамку.
    pg.set_viewport_size({'width':320,'height':740})
    audit=pg.evaluate("""()=>{const fc=document.querySelector('.fc'),bad=[],oldHTML=fc.innerHTML,oldClass=fc.className;let total=0,maxH=0;
      for(const c of __klappCards()){total++;fc.classList.remove('flip');fc.innerHTML='';
        const inn=document.createElement('div');inn.className='fcin';fc.appendChild(inn);
        const front=document.createElement('div');front.className='fcf';front.innerHTML='<span class="fk">Вопрос</span><p></p><small>Нажмите, чтобы увидеть ответ</small>';front.querySelector('p').textContent=c.f;
        const back=document.createElement('div');back.className='fcb';back.innerHTML='<span class="fk">Ответ</span><p></p><button class="fm">Подробнее →</button>';back.querySelector('p').textContent=c.b;inn.append(front,back);
        const p=back.querySelector('p'),fm=back.querySelector('.fm'),r=back.getBoundingClientRect(),pr=p.getBoundingClientRect(),mr=fm.getBoundingClientRect();maxH=Math.max(maxH,r.height);
        if(back.scrollHeight>back.clientHeight+1||pr.bottom>mr.top-8||mr.bottom>r.bottom-12||p.scrollWidth>p.clientWidth+1)bad.push({id:c.id,h:r.height,sh:back.scrollHeight,ch:back.clientHeight,pBottom:pr.bottom,linkTop:mr.top});
      }fc.innerHTML=oldHTML;fc.className=oldClass;return {total,bad:bad.slice(0,12),badN:bad.length,maxH};}""")
    chk(f"все {audit['total']} карточек: текст внутри рамки на 320 px",audit['badN']==0,audit)
    ha=pg.evaluate("()=>__klappCards().find(c=>c.id==='g:ha')")
    chk('ответ о гиалуроновой кислоте сокращён',bool(ha) and len(ha['b'])<=190 and 'многоуровневого увлажнения' not in ha['b'],ha)
    pg.set_viewport_size({'width':375,'height':812})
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
    for _ in range(30):
        if pg.locator('.fc').count()==0: break
        pg.locator('.fc small').tap();pg.wait_for_timeout(550)
        pg.locator('[data-fcans="1"]').tap();pg.wait_for_timeout(350)
    done=pg.locator('.fcdone').inner_text()
    chk('после очереди объяснено продолжение обучения','На сегодня всё' in done and 'до 10' in done and '7, 14 и 30 дней' in done and 'автоматически' in done,done)
    pg.evaluate("()=>localStorage.removeItem('klapp-daily')");pg.reload();pg.wait_for_timeout(1800)
    pg.evaluate("()=>document.querySelectorAll('.fmtm,.celeb,#onb,.hint').forEach(e=>e.remove())")
    pg.evaluate(NAV,{'tab':'academy','view':'academy','am':'tests'});pg.wait_for_selector('.qday')
    chk('вопрос дня стоит над всеми тестами',pg.evaluate("()=>{const q=document.querySelector('.qdwrap'),t=document.querySelector('.qfold');return !!(q&&t&&(q.compareDocumentPosition(t)&Node.DOCUMENT_POSITION_FOLLOWING));}"))
    pg.locator('[data-qd="0"]').click();pg.wait_for_selector('.qdmini')
    chk('после ответа тонкая плашка «Вопрос дня отвечен»','вопрос дня отвечен' in pg.locator('.qdmini').inner_text().lower(),pg.locator('.qdmini').inner_text())
    chk('отвеченный вопрос остаётся над тестами',pg.evaluate("()=>{const q=document.querySelector('.qdwrap'),t=document.querySelector('.qfold');return !!(q&&t&&(q.compareDocumentPosition(t)&Node.DOCUMENT_POSITION_FOLLOWING));}"))
    saved=pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-daily')||'{}').days")
    chk('ответ сохранён в локальном хранилище',bool(saved) and pg.evaluate('()=>{const d=new Date(),p=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate());}') in saved)
    pg.evaluate(NAV,{'tab':'academy','view':'academy','am':'cards'});pg.wait_for_timeout(200);pg.evaluate(NAV,{'tab':'academy','view':'academy','am':'tests'});pg.wait_for_selector('.qdmini')
    chk('плашка остаётся после повторного входа в тесты','вопрос дня отвечен' in pg.locator('.qdmini').inner_text().lower())
    pg.locator('.qdmini').click();pg.wait_for_timeout(200)
    chk('плашка разворачивает отвеченный вопрос',pg.locator('.qday:not(.qdmini) .qdr').count()==1)
    # Не полагаемся на каталог автора скрипта и не оставляем снимок в src/.
    out='/tmp/klapp-qa';os.makedirs(out,exist_ok=True);pg.screenshot(path=os.path.join(out,'cards.png'),full_page=True)
    chk('без ошибок JS',not errs,errs[:3])
    b.close()
print('ИТОГ:','всё чисто' if not bad else f'ошибок {len(bad)}')
sys.exit(1 if bad else 0)
