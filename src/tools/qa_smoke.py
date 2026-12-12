"""Дымовая проверка: все основные экраны открываются без ошибок JS, процедура набора, тест, «Моя рекомендация».
python3 tools/qa_smoke.py URL [seed.js]   (код выхода 1 при сбоях)"""
import sys
import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import qa_nbsp  # noqa
from playwright.sync_api import sync_playwright
U=sys.argv[1];SEED=open(sys.argv[2]).read() if len(sys.argv)>2 else ''
NAV="s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
V=[{'tab':'home','view':'home'},{'tab':'home','view':'search'},{'tab':'home','view':'search','q':'купероз'},{'tab':'home','view':'glow'},
   {'tab':'catalog','view':'catalog'},{'tab':'catalog','view':'catalog','cs':'act'},{'tab':'catalog','view':'catalog','cs':'inci'},
   {'tab':'pick','view':'pick'},{'tab':'cab','view':'cab'},{'tab':'cab','view':'order'},
   {'tab':'academy','view':'academy','am':'tests'},{'tab':'academy','view':'academy','am':'cards'},{'tab':'academy','view':'academy','am':'coll'},
   {'view':'settings'},{'view':'help'},
   {'tab':'cab','view':'cclient','id':'c1'},{'tab':'cab','view':'cquick','cid':'c1'}]
# фото не вылезает за свою плитку (4.4.1: высокие флаконы в «Недавних» показывали только крышку)
FIT="""async sel=>{const im=[...document.querySelectorAll(sel)];im.forEach(i=>{i.loading='eager'});
  await Promise.all(im.map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r;setTimeout(r,3000)})));
  return im.filter(i=>i.naturalWidth>0).map(i=>{const a=i.getBoundingClientRect(),b=i.parentElement.getBoundingClientRect();
   return (a.width<1||a.height<1||a.left<b.left-1||a.top<b.top-1||a.right>b.right+1||a.bottom>b.bottom+1)?(i.closest('[data-item]')?.dataset.item||i.parentElement.className)+' '+Math.round(a.width)+'×'+Math.round(a.height)+' в '+Math.round(b.width)+'×'+Math.round(b.height):null}).filter(Boolean)}"""
TALL=["home:1514","pro:202","home:1202","pro:C1001P","pro:C1002P","home:C1001","home:C1002","home:Y1001","pro:113","home:1113"]
bad=[]
def chk(name,cond,extra=''):
    if not cond: bad.append(f'{name} {extra}'.strip())
with sync_playwright() as p:
  b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);pg=c.new_page();pg.set_default_timeout(8000)
  errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
  pg.route('http*://**',lambda r:r.abort())
  pg.add_init_script("""window.__vibes=[];Object.defineProperty(navigator,'vibrate',{configurable:true,value:p=>{window.__vibes.push(p);return true;}});""")
  pg.goto(U,wait_until='domcontentloaded',timeout=30000)
  if SEED: pg.evaluate(SEED)
  pg.evaluate("()=>{localStorage.setItem('klapp-terms','1');localStorage.setItem('klapp-grace','2099-12-31');localStorage.setItem('klapp-onb','\"9.9\"');localStorage.setItem('klapp-seen-ver','\"9.9\"');localStorage.setItem('klapp-intro-day',new Date().toISOString().slice(0,10))}");pg.reload();pg.wait_for_timeout(1000)
  pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
  for s in V:
    e0=len(errs);pg.evaluate(NAV,s);pg.wait_for_timeout(200)
    L=pg.evaluate("()=>document.querySelector('#main').innerText.trim().length")
    chk(f'экран {s}',L>40 and len(errs)==e0,f'текст {L} симв., ошибки {errs[e0:][:1]}')
  # «Недавно смотрели»: фото целиком в плитке
  import json as _j
  pg.evaluate("r=>localStorage.setItem('klapp-recent',r)",_j.dumps(TALL));pg.reload();pg.wait_for_timeout(1000)
  pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
  pg.evaluate(NAV,{'tab':'home','view':'home'});pg.wait_for_timeout(300)
  n=pg.locator('.hph img').count();out=pg.evaluate(FIT,'.hph img')
  chk('«Недавно смотрели»: фото в плитке',n>=5 and not out,f'фото {n}; {out[:3]}')
  # все наборы: есть «Процедура», процедура открывается
  kits=pg.evaluate("()=>{return 0}")
  pg.evaluate(NAV,{'tab':'catalog','view':'catalog'});pg.wait_for_timeout(200)
  lines=pg.evaluate("()=>[...document.querySelectorAll('[data-line]')].map(e=>e.dataset.line)")
  nk=0
  for lid in lines:
    pg.evaluate(NAV,{'tab':'catalog','view':'line','id':lid,'seg':'kit'});pg.wait_for_timeout(80)
    if pg.evaluate("()=>document.querySelector('#main .seg.stk [aria-selected=\"true\"]')?.dataset.seg")!='kit': continue
    ids=pg.evaluate("()=>[...document.querySelectorAll('#main .prow')].map(e=>e.dataset.item)")
    for kid in ids:
      nk+=1;pg.evaluate(NAV,{'tab':'catalog','view':'item','id':kid});pg.wait_for_timeout(120)
      has=pg.locator('#main [data-runk]').count()>0;chk(f'набор {kid}: кнопка «Процедура»',has)
      if has:
        e0=len(errs);pg.locator('#main [data-runk]').first.tap();pg.wait_for_timeout(200)
        chk(f'набор {kid}: режим процедуры',pg.locator('.rn').count()==1 and len(errs)==e0)
        out=pg.evaluate(FIT,'.rph img');chk(f'набор {kid}: фото шага в плитке',not out,str(out[:2]))
  chk('наборы найдены',nk>0,str(nk))
  # тест: генератор вопросов по всем областям
  for sc in ['global','cat:home','cat:pro','cat:kit']+['line:'+l for l in lines]:
    try:
      qs=pg.evaluate(f"window.__klappBuildQuiz('{sc}',20)")
      chk(f'тест {sc}',len(qs)>=3 and all(q.get('q') and len(q.get('o',[]))==4 and all(o and o.strip() for o in q['o']) for q in qs),f'вопросов {len(qs)}')
    except Exception as e: chk(f'тест {sc}',False,str(e)[:120])
  # «Моя рекомендация»: превью собирается
  pg.evaluate(NAV,{'tab':'catalog','view':'item','id':'home:1514'});pg.wait_for_timeout(200)
  if pg.locator('[data-recsh]').count():
    e0=len(errs);pg.locator('[data-recsh]').first.tap();pg.wait_for_timeout(2500)
    chk('«Моя рекомендация»: превью',pg.locator('#recpv img').count()==1 and len(errs)==e0,str(errs[e0:][:1]))
  else: chk('«Моя рекомендация»: кнопка',False)
  # 4.6: секретная игра — вход, партия, финал Exo|Gen → «Золотой Герхард», выход «Назад»
  pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
  e0=len(errs);pg.evaluate(NAV,{'tab':'academy','view':'brand'});pg.wait_for_timeout(200)
  chk('игра: портрет с входом',pg.locator('[data-gmh]').count()==1)
  pg.evaluate("()=>__klappGame.open()");pg.wait_for_timeout(2200)
  lk=pg.evaluate("()=>__klappGame.lock()")
  chk('игра: закрыта до тестов по линиям (4.22)',(not lk['open'])==(pg.locator('.gm-lock').count()==1) and pg.locator('[data-gmplay]').count()==(1 if lk['open'] else 0))
  pg.locator('#gm [data-gmx]').first.tap();pg.wait_for_timeout(300)
  pg.evaluate("()=>__klappGame.passLines()");chk('игра: открывается после тестов',pg.evaluate("()=>__klappGame.lock().open"))
  pg.evaluate("()=>__klappGame.open()");pg.wait_for_timeout(2200)
  chk('игра: один объединённый переключатель в меню',pg.locator('.gm-title [data-gmav]').count()==1 and pg.locator('[data-gmvib],[data-gmmute]').count()==0 and pg.evaluate("()=>__klappGame.av().mode")=='both')
  pg.locator('.gm-title [data-gmav]').tap();pg.wait_for_timeout(150)
  saved_av=pg.evaluate("()=>Object.keys(localStorage).some(k=>{try{const g=JSON.parse(localStorage.getItem(k)).gm;return g?.mute===false&&g?.vibrate===false}catch(e){return false}})")
  chk('игра: цикл «звук и вибрация → звук» сохранён',pg.evaluate("()=>__klappGame.av().mode")=='sound' and saved_av)
  pg.locator('[data-gmplay]').tap();pg.wait_for_timeout(300)
  pg.evaluate("()=>{window.__vibes=[];__klappGame.drop(120)}");pg.wait_for_timeout(500)
  chk('игра: в режиме «звук» вибрации нет',pg.evaluate("()=>window.__vibes.length")==0)
  chk('игра: одна кнопка режима в шапке вместо двух',pg.locator('.gm-bar [data-gmav]').count()==1 and pg.locator('.gm-bar [data-gmvib],.gm-bar [data-gmmute]').count()==0)
  pg.locator('.gm-bar [data-gmav]').tap();pg.wait_for_timeout(500);pg.evaluate("()=>{window.__vibes=[];__klappGame.drop(150)}");pg.wait_for_timeout(200)
  av=pg.evaluate("()=>__klappGame.av()")
  chk('игра: режим «вибрация» работает без звука',av['mode']=='vibration' and av['mute'] and av['vibrate'] and pg.evaluate("()=>window.__vibes.length")>0)
  pg.locator('.gm-bar [data-gmav]').tap();pg.wait_for_timeout(150);pg.evaluate("()=>{window.__vibes=[];__klappGame.drop(170)}");pg.wait_for_timeout(200)
  chk('игра: следующий режим — полная тишина',pg.evaluate("()=>__klappGame.av().mode")=='silent' and pg.evaluate("()=>window.__vibes.length")==0)
  pg.locator('.gm-bar [data-gmav]').tap();pg.wait_for_timeout(150)
  chk('игра: цикл возвращается к звуку и вибрации',pg.evaluate("()=>__klappGame.av().mode")=='both' and pg.locator('.gm-bar [data-gmav]').get_attribute('data-mode')=='both')
  for i in range(12): pg.evaluate("i=>__klappGame.drop(30+(i*71)%280)",i);pg.wait_for_timeout(120)
  # спокойная физика (4.6.2): после бросков препараты не подлетают вверх
  up=pg.evaluate("""()=>new Promise(r=>{let m=0,t=0;const f=()=>{const g=__klappGame.raw();if(g)for(const b of g.bodies){if(b.age>.4)m=Math.max(m,(b.py-b.y)*240);}if(++t<120)requestAnimationFrame(f);else r(m);};f();})""")
  chk('игра: без подскоков',up<300,f'макс. скорость вверх {round(up)} px/s')
  pg.evaluate("()=>{__klappGame.put(13,120,300);__klappGame.put(13,120,150);}");pg.wait_for_timeout(1500)
  st=pg.evaluate("()=>__klappGame.state()")
  chk('игра: партия и финал',st and st['seen']==14 and pg.locator('.celeb.cel-au').count()==1 and len(errs)==e0,f'{st} {errs[e0:][:1]}')
  pg.evaluate("()=>document.querySelectorAll('.celeb').forEach(e=>e.remove())")
  pg.go_back();pg.wait_for_timeout(500);chk('игра: «Назад» закрывает',pg.locator('#gm').count()==0)
  # 4.8.3: партия сохраняется при выходе — в меню «Продолжить»
  pg.evaluate("()=>__klappGame.open()");pg.wait_for_timeout(2200)
  chk('игра: сохранённая партия',pg.locator('[data-gmcont]').count()==1)
  # 4.9: заряды и бонусы
  e0=len(errs);pg.locator('[data-gmcont]').tap();pg.wait_for_timeout(300)
  pg.evaluate("()=>{__klappGame.grant(10);for(let i=0;i<6;i++)__klappGame.put(i%3,60+i*40,500);}");pg.wait_for_timeout(300)
  pg.locator('[data-gmzap]').tap();pg.wait_for_timeout(300)
  chk('игра: окно зарядов',pg.locator('.gm-bst [data-gmboost]').count()==2)
  n0=pg.evaluate("()=>__klappGame.raw().bodies.filter(b=>b.lv<8).length")
  pg.locator('[data-gmboost="small"]').tap();pg.wait_for_timeout(300)
  n1=pg.evaluate("()=>__klappGame.raw().bodies.filter(b=>b.lv<8).length")
  chk('игра: «Убрать мелочь»',n0>0 and n1==0 and pg.evaluate("()=>__klappGame.charges().left")==pg.evaluate("()=>__klappGame.charges().earned")+7,f'{n0}->{n1}')
  for i in range(6): pg.evaluate("i=>__klappGame.drop(40+(i*61)%260)",i);pg.wait_for_timeout(150)
  pg.wait_for_timeout(1200);pg.evaluate("()=>__klappGame.boost('shake')");pg.wait_for_timeout(2500)
  st=pg.evaluate("()=>__klappGame.state()")
  chk('игра: «Встряхнуть» — не проигрыш, всё улеглось',not st['ended'] and st['jit']<2,str(st))
  pg.evaluate("()=>__klappGame.end()");pg.wait_for_timeout(500)
  chk('игра: кнопка «Второй шанс»',pg.locator('.gm-end [data-gmboost="revive"]:not([disabled])').count()==1)
  pg.locator('.gm-end [data-gmboost="revive"]').tap();pg.wait_for_timeout(600)
  chk('игра: второй шанс продолжает партию',pg.locator('.gm-end').count()==0 and not pg.evaluate("()=>__klappGame.state().ended") and len(errs)==e0,str(errs[e0:][:1]))
  pg.screenshot(path='/tmp/gm49.png')
  # 4.9.1: шапка игры не наезжает при крупном шрифте телефона (имитация «Размер шрифта» ×1,3) и длинном счёте
  pg.evaluate("()=>{const st=document.createElement('style');st.id='qz13';st.textContent='.gm-bar small{font-size:14.3px!important}.gm-bar b{font-size:26px!important}.gm-zp{font-size:20px!important}';document.head.appendChild(st);const g=__klappGame.raw();g.score=3741274;document.getElementById('gm-s').textContent=g.score;document.getElementById('gm-b').textContent=1274000;__klappGame.fit();}")
  ov=pg.evaluate("()=>{const R=[...document.querySelectorAll('.gm-bar>*')].map(e=>e.getBoundingClientRect());let bad=0;for(let i=1;i<R.length;i++)if(R[i].left<R[i-1].right-1)bad++;const bar=document.querySelector('.gm-bar').getBoundingClientRect();return bad+(R[R.length-1].right>bar.right+1?1:0);}")
  pg.screenshot(path='/tmp/gm491.png',clip={'x':0,'y':0,'width':pg.viewport_size['width'],'height':120})
  pg.evaluate("()=>document.getElementById('qz13').remove()")
  chk('игра: шапка без наложений при крупном шрифте',ov==0,str(ov))
  pg.evaluate("()=>{const st=document.createElement('style');st.id='qz13';st.textContent='.gm-bar small{font-size:14.3px!important}.gm-bar b{font-size:26px!important}.gm-zp{font-size:20px!important}';document.head.appendChild(st);document.getElementById('gm-s').textContent=431;document.getElementById('gm-b').textContent=12740;__klappGame.fit();}")
  rc=pg.evaluate("()=>{const r=document.querySelector('.gm-rc');return [r.scrollWidth,r.clientWidth]}")
  pg.screenshot(path='/tmp/gm492.png',clip={'x':0,'y':0,'width':pg.viewport_size['width'],'height':120})
  pg.evaluate("()=>document.getElementById('qz13').remove()")
  chk('игра: рекорд виден целиком',rc[0]<=rc[1]+1,str(rc))
  pg.locator('[data-gmzap]').tap();pg.wait_for_timeout(300);pg.screenshot(path='/tmp/gm49b.png');pg.locator('[data-gmshx]').tap()
  pg.go_back();pg.wait_for_timeout(400)
  pg.evaluate(NAV,{'tab':'academy','view':'honors'});pg.wait_for_timeout(200)
  chk('игра: награда на доске почёта',pg.locator('.awt.sec.gold').count()==1 and len(errs)==e0,str(errs[e0:][:1]))
  # 4.10: карточки и вопросы тестов — без оборванных предложений, лишних кавычек и скобок
  import re as _re
  cards=pg.evaluate("()=>__klappCards()");qs=pg.evaluate("()=>__klappQs()")
  def _bad(t):return t.count('(')!=t.count(')') or t.count('«')!=t.count('»') or '««' in t or '»»' in t or bool(_re.search(r'(?:^|[\s(])(?:т|ч|е|д|п|др|напр|см|ок)\.$',t))
  bc=[c['f']+' | '+c['b'] for c in cards if _bad(c['f']) or _bad(c['b']) or c['b'].endswith('…')]
  bq=[q.get('err') or q['q'] for q in qs if 'err' in q or _bad(q['q'])]
  chk('карточки: ответы целиком, кавычки на месте',len(cards)>300 and not bc,f'{len(bc)}: {bc[:2]}')
  chk('тесты: вопросы без ошибок',len(qs)>3000 and not bq,f'{len(bq)}: {bq[:2]}')
  # 4.90: опыт сверху, отдельные страницы «Тесты / Карточки / Награды», доска только в наградах
  pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();document.querySelectorAll('.celeb').forEach(e=>e.remove())}")
  e0=len(errs);pg.evaluate(NAV,{'tab':'academy','view':'academy','am':'tests'});pg.wait_for_timeout(300)
  chk('статус: плашка сверху на «Тестах»',pg.locator('.st-wrap .st').count()==1)
  chk('опыт находится выше переключателя обучения',pg.evaluate("()=>{const a=document.querySelector('.st-wrap'),b=document.querySelector('.learnsw');return !!(a&&b&&(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING));}"))
  chk('основные вкладки: Обучение, Семинары, О бренде',pg.evaluate("()=>[...document.querySelectorAll('.aseg-main [data-am]')].slice(0,3).map(e=>e.dataset.am)")==['tests','edu','brand'])
  chk('переключатель обучения: Тесты, Карточки, Награды',pg.locator('.learnsw [data-am]').all_inner_texts()==['Тесты','Карточки','Награды'])
  chk('прежнее «Обучение» переименовано в «Семинары»',pg.locator('.aseg-main [data-am="edu"]').inner_text()=='Семинары')
  chk('доски почёта нет на странице тестов',pg.locator('.ahons .awboard').count()==0)
  chk('Академия не содержит программы и «Моего пути»',pg.locator('.aseg-main [data-am="path"],[data-pthgo],[data-pthk],[data-loyal]').count()==0 and 'программа лояльности' not in pg.inner_text('#main').lower())
  chk('описание и поле имени убраны с основного экрана тестов',pg.locator('#qz-name').count()==0 and pg.locator('[data-hopen]').count()==0)
  order=pg.evaluate("()=>[...document.querySelectorAll('#main .qhero[data-qstart],#main .qcard[data-qstart]')].map(e=>e.dataset.qstart)")
  chk('порядок: гранд-тест, три больших, затем линии',order[:4]==['global','cat:home','cat:pro','cat:kit'] and all(x.startswith('line:') for x in order[4:]),order[:6])
  pg.evaluate(NAV,{'tab':'academy','view':'academy','am':'honors'});pg.wait_for_timeout(300)
  chk('статус: плашка сохранена на странице «Награды»',pg.locator('.st-wrap .st').count()==1)
  chk('страница honors: доска и коллекция работают',pg.locator('.ahons .awboard').count()==1 and pg.locator('#a-coll').count()==1 and pg.locator('.learnsw [data-am="honors"]').get_attribute('aria-selected')=='true' and pg.locator('.aseg-main [data-am="tests"]').get_attribute('aria-selected')=='true')
  chk('динамическая доска сохраняет золотой материал',pg.locator('.ahons .awb-gold').count()==1)
  pg.locator('[data-stinfo]').tap();pg.wait_for_timeout(400)
  chk('статус: карта ступеней (4)',pg.locator('.st-ladder .st-step').count()==4 and len(errs)==e0,str(errs[e0:][:1]))
  # 4.8.2: окно не выше экрана, начало видно, содержимое прокручивается
  fit=pg.evaluate("()=>{const c=document.querySelector('.fmtc');const r=c.getBoundingClientRect();return {top:r.top,h:r.height,vh:innerHeight,sc:c.scrollHeight>c.clientHeight}}")
  chk('окно «Как растёт статус» в экране',fit['top']>=0 and fit['h']<=fit['vh'],str(fit))
  pg.evaluate("()=>{const m=document.getElementById('fmtm');if(m)m.remove();}")
  pg.evaluate(NAV,{'tab':'academy','view':'academy','am':'tests'});pg.wait_for_timeout(300)
  pg.locator('[data-qstart]').first.tap();pg.wait_for_timeout(400)
  vis=[]
  for k in range(4):
    pg.locator('[data-qa]').first.tap();pg.wait_for_timeout(900)
    vis.append(pg.evaluate("""()=>{const b=document.querySelector('[data-qnext]');if(!b)return false;const r=b.getBoundingClientRect(),t=document.getElementById('tabs');return r.bottom<=Math.min(innerHeight,t.getBoundingClientRect().top)+1;}"""))
    pg.locator('[data-qnext]').tap();pg.wait_for_timeout(300)
  chk('тест: «Следующий вопрос» виден после ответа',all(vis),str(vis))
  print(f'экранов: {len(V)}, наборов: {nk}, ошибок JS: {len(errs)}')
  for x in bad[:20]: print('  ✗',x)
  # 4.23: наличие — у отсутствующего «Нет в наличии · замена», окно замен, в заказ не попадает
  pg.evaluate("()=>document.querySelectorAll('#gm,.fmtm,.sheet').forEach(e=>e.remove())")
  import json as _j;_d=_j.load(open(__import__('os').path.join(__import__('os').path.dirname(__file__),'..','data3.json')));_o=_d['stock']['s'];oos_id=next(('home:'+p_['art'] for L_ in _d['lines'] for p_ in L_['home'] if _o.get(str(p_['art']))=='o' and '/' not in str(p_['art'])),'home:1954')
  pg.evaluate(NAV,{'tab':'catalog','view':'item','id':oos_id});pg.wait_for_timeout(500)
  chk('состав: кнопки «Копировать» и «Отправить»', pg.locator('#a-inci [data-incicp]').count()==1 and pg.locator('#a-inci [data-incish]').count()==1 and 'INCI' in pg.evaluate("r=>__klappInci.text(r)",oos_id))
  chk('наличие: плашка в карточке',pg.locator('.stkp').count()>=1)
  chk('наличие: вместо «В заказ» — «Нет в наличии · замена»',pg.locator('.pbar .stkoff').count()==1)
  n0=pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-order-v1')||'{\"items\":[]}').items.length")
  pg.locator('.pbar .stkoff').tap();pg.wait_for_timeout(400)
  tx=pg.inner_text('body')
  chk('наличие: окно замен',('замена в наличии' in tx.lower()) or ('нет ни препарата, ни замены' in tx.lower()))
  n1=pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-order-v1')||'{\"items\":[]}').items.length")
  chk('наличие: отсутствующее не попало в заказ',n0==n1)
  chk('наличие: цены не показываются','₽' not in pg.inner_text('.pbar') and 'цена' not in tx.lower())
  # 4.25: стили карточек, сторис, скрытые награды и «Вспышка»
  pg.evaluate("()=>document.querySelectorAll('#gm,.fmtm,.sheet,.flash').forEach(e=>e.remove())")
  for stl in ['classic','cream','night']:
    for fmt in ['card','story']:
      wh=pg.evaluate("async([s,f])=>{const c=await __klappStory.rec('home:1811',{fmt:f,style:s,note:'тест'});return c?[c.width,c.height]:null}",[stl,fmt])
      chk(f'карточка {fmt} {stl} рисуется',bool(wh) and (fmt=='card' or abs(wh[1]/wh[0]-1920/1080)<.01),wh)
  for tpl in ['quote','question','fact']:
    pg.evaluate("t=>__klappStory.ask(t)",tpl);pg.wait_for_timeout(500)
    chk(f'сторис «{tpl}»: окно и превью',pg.locator('#recpv img').count()==1)
  pg.locator('[data-recst="night"]').first.tap();pg.wait_for_timeout(300)
  chk('стиль запоминается',pg.evaluate("__klappStory.style()")=='night')
  pg.evaluate("()=>document.querySelectorAll('.fmtm').forEach(e=>e.remove())")
  chk('скрытые награды: 6 штук',len(pg.evaluate("__klappHid.list()"))==6)
  pg.evaluate("__klappHid.flash([{hid:'owl'}])");pg.wait_for_timeout(300)
  chk('«Вспышка» показывается',pg.locator('.flash').count()==1)
  pg.locator('.flash').tap();pg.wait_for_timeout(500)
  chk('«Вспышка» закрывается',pg.locator('.flash').count()==0)
  # 4.26: готовые протоколы и пакетное добавление с учётом наличия
  pg.evaluate("()=>document.querySelectorAll('#fmtm,.flash').forEach(e=>e.remove())")
  chk('готовых протоколов 20',pg.evaluate("__klappMenu.n()")==20)
  chk('у каждого протокола есть домашний уход',all(len(pg.evaluate("id=>__klappMenu.home(id)",i))>=3 for i in pg.evaluate("__klappMenu.ids()")))
  chk('все препараты протоколов в базе (кроме набора 1170)',pg.evaluate("__klappMenu.missing()")==['m18:1170'],pg.evaluate("__klappMenu.missing()"))
  r=pg.evaluate("__klappStock.bulk([{id:'home:1703',art:'1703',qty:1}])");pg.wait_for_timeout(300)
  chk('отсутствующее не добавлено пакетом, окно с заменами',r['miss']==1 and r['n']==0 and pg.locator('#fmtm .stkbk').count()==1)
  chk('отсутствующего нет в заказе',not pg.evaluate("JSON.parse(localStorage.getItem('klapp-order-v1')||'{\"items\":[]}').items.some(x=>x.art==='1703')"))
  pg.evaluate("()=>document.querySelectorAll('#fmtm').forEach(e=>e.remove())")
  # 4.29: кабинет — быстрый клиент, сообщения, «Мой месяц»
  pg.evaluate("()=>document.querySelectorAll('#fmtm,.flash').forEach(e=>e.remove())")
  pg.evaluate(NAV,{'tab':'cab','view':'cab'});pg.wait_for_timeout(600)
  chk('кабинет: «Мой месяц» и быстрый клиент',pg.locator('.crmm').count()==1 and pg.locator('#cqname').count()==1)
  dm=pg.evaluate("()=>{const b=document.querySelector('[data-crmmsg]');return b?b.dataset.crmmsg:''}")
  if dm:
    cid,kind,ref=dm.split('|');tx=pg.evaluate("([c,k,r])=>__klappCrm.texts(c,k,r)",[cid,kind,ref])
    chk('кабинет: три текста сообщения',bool(tx) and all(len(tx[k])>60 for k in ('soft','use','visit')))
  pg.fill('#cqname','Тест Быстрый');pg.locator('[data-cqadd]').tap();pg.wait_for_timeout(600)
  chk('кабинет: клиент по одному имени',pg.locator('h1').first.inner_text().strip()=='Тест Быстрый')
  for x in [x for x in bad if any(k in x for k in ('карточка','сторис','стиль','скрыт','Вспышка','протокол','отсутств','кабинет'))]: print('  ✗',x)
  for x in bad[20:]+([x for x in bad if 'наличие' in x]): print('  ✗',x)
  print('ИТОГ:','всё чисто' if not bad else f'{len(bad)} проблем');b.close()
  sys.exit(1 if bad else 0)
