"""Редактирование итогов визита: сохранение, перезапуск, текст/PNG/PDF, копия, повторное сохранение и сброс.
Запуск: python3 tools/qa_visit_edit.py file:///…/klapp-guide.html tools/qa_seed.js [папка для картинок]
Внешняя сеть заблокирована; отправка перехватывается внутри браузера."""
import sys, json, base64
from pathlib import Path
from playwright.sync_api import sync_playwright

URL, SEED = sys.argv[1], Path(sys.argv[2]).read_text()
OUT = Path(sys.argv[3]) if len(sys.argv) > 3 else None
if OUT: OUT.mkdir(parents=True, exist_ok=True)
ACC = json.dumps({'k':'s1','i':'QA0001','n':'Мария Петрова','s':'Клиника','d':'2026-11-01','e':'9999-12-31','st':2,'r':'c','c':'KP1.x.y','t':'2026-11-01'})
NAV = "s=>{history.pushState(s,'');dispatchEvent(new PopStateEvent('popstate',{state:s}));}"
fails = []
def ok(cond, name, extra=''):
    print(('✓ ' if cond else '✗ ') + name + ((' — '+str(extra)) if not cond and extra else ''))
    if not cond: fails.append(name)

def open_visit(pg, vid='v1'):
    pg.evaluate(NAV, {'tab':'cab','view':'cclient','id':'c1'})
    pg.wait_for_timeout(350)
    pg.click(f'[data-vshare="c1|{vid}"]')
    pg.wait_for_timeout(450)

def stored_visit(pg, vid='v1'):
    return pg.evaluate("vid=>{const c=JSON.parse(localStorage.getItem('klapp-cab-v1')).clients.find(x=>x.id==='c1');return c.visits.find(x=>x.id===vid)}", vid)

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width':390,'height':844})
    pg.route('http*://**', lambda r: r.abort())
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(800); pg.evaluate(SEED)
    pg.evaluate(f"localStorage.setItem('klapp-acc',{json.dumps(ACC)});localStorage.setItem('klapp-fs','1.25')")
    pg.evaluate("()=>{const q=JSON.parse(localStorage.getItem('klapp-quiz-v1'));q.gm={best:17,plays:4,seen:1,mute:true,vibrate:false};localStorage.setItem('klapp-quiz-v1',JSON.stringify(q));}")
    pg.reload(); pg.wait_for_timeout(1400)
    pg.evaluate("()=>document.querySelectorAll('.fmtm,.celeb,#onb').forEach(e=>e.remove())")
    pg.add_init_script("""window.__shared=[];
      Object.defineProperty(navigator,'share',{configurable:true,value:async o=>{const z={text:o.text||'',title:o.title||'',files:[]};
        for(const f of o.files||[]){const a=new Uint8Array(await f.arrayBuffer());let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode(...a.subarray(i,i+32768));z.files.push({name:f.name,type:f.type,data:btoa(s)});}
        window.__shared.push(z);}});
      Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});
      const td=HTMLCanvasElement.prototype.toDataURL;HTMLCanvasElement.prototype.toDataURL=function(type,q){const s=td.call(this,type,q);if(type==='image/png')window.__lastPng=s.split(',')[1];if(type==='image/jpeg'&&q===0.94)window.__lastPdfJpg=s.split(',')[1];return s;};""")

    pg.evaluate(NAV, {'tab':'cab','view':'cclient','id':'c1'}); pg.wait_for_timeout(300)
    pg.locator('[data-vask="c1"]').click(); pg.locator('[data-vrepeat="c1"]').click(); pg.wait_for_timeout(300)
    pg.fill('#v-note','Сохранить заметку быстрого визита')
    pg.locator('[data-vqedit="2"]').click(); pg.wait_for_timeout(350)
    ok('Процедура' in pg.locator('.wiz .on').inner_text() and pg.locator('#prq').count()==1, 'повторный визит: верхняя кнопка открывает именно процедуру')
    ok(pg.input_value('#v-note')=='Сохранить заметку быстрого визита' and 'Морской коллаген' in pg.inner_text('#procs') and pg.locator('[data-vq="o:Массаж лица|d"]').count()==1, 'при переходе сохраняются заметка, набор и выполненные действия')
    ok(not errs, 'переход к процедуре происходит без ошибок JS', errs[:3])

    open_visit(pg)
    auto = pg.evaluate("async()=>await __klappSheet('visit','c1','v1')")
    ok('итоги визита' in auto['text'].lower() and len(auto['text'])>100, 'автоматический итог строится')
    ok(auto['text'].startswith('Анна, итоги визита') and 'Анна Смирнова' not in auto['text'], 'автоматический итог сразу содержит только имя, без фамилии')
    ok(pg.locator('[data-rfpart]').count()==2 and pg.locator('[data-rfpart="fam"]').count()==0 and pg.locator('[data-visedit]').count()==1, 'автоматический режим: нужные части, без переключателя фамилии')
    pg.click('[data-visedit]'); pg.wait_for_timeout(250)
    ok(pg.input_value('#visit-edit')==auto['text'], 'редактор открывает автоматический текст')
    ok(pg.evaluate("()=>{const r=document.querySelector('.fmtc').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&document.documentElement.scrollWidth<=innerWidth}"), 'редактор помещается на узком экране с крупным шрифтом')
    pg.click('[data-vissave]'); pg.wait_for_timeout(450)
    unchanged=pg.evaluate("async()=>await __klappSheet('visit','c1','v1')")
    ok(unchanged['url']==auto['url'], 'автоматический и сохранённый без правок вариант имеют одинаковое оформление')
    pg.click('[data-visedit]'); pg.wait_for_timeout(200)
    if OUT: pg.screenshot(path=str(OUT/'visit-editor.png'))

    pg.fill('#visit-edit','   '); pg.click('[data-vissave]'); pg.wait_for_timeout(200)
    ok(stored_visit(pg).get('result')==auto['text'] and pg.locator('#visit-edit').count()==1, 'пустой итог не заменяет сохранённый текст')
    custom='Итоги визита:\n• Кожа спокойная, покраснение уменьшилось.\n\nДомашний уход:\n• Утром — очищение и крем.\n• Вечером — только назначенные средства.\n\nСледующий визит: через 21 день.\nПРОВЕРОЧНАЯ РЕДАКЦИЯ 482.'
    pg.fill('#visit-edit',custom); pg.click('[data-vissave]'); pg.wait_for_timeout(500)
    v=stored_visit(pg)
    ok(v.get('result')==custom and bool(v.get('resultAt')), 'правка и время сохранены в карте клиента')
    ok(pg.locator('[data-rfpart]').count()==0 and 'сохранённая редакция' in pg.inner_text('#fmtm').lower(), 'после правки переключатели частей заменены пояснением')
    if OUT: pg.screenshot(path=str(OUT/'visit-edited-send.png'))

    pg.reload(); pg.wait_for_timeout(1400)
    pg.evaluate("()=>document.querySelectorAll('.fmtm,.celeb,#onb').forEach(e=>e.remove())")
    open_visit(pg)
    edited=pg.evaluate("async()=>await __klappSheet('visit','c1','v1')")
    ok(edited['text']==custom, 'после перезапуска используется сохранённый текст')
    ok(edited['url']!=auto['url'], 'изображение изменилось после редактирования')
    ok(pg.locator('[data-visedit]').inner_text()=='Изменить сохранённый текст', 'повторное открытие видит сохранённую редакцию')
    if OUT:
        (OUT/'visit-auto.jpg').write_bytes(base64.b64decode(auto['url'].split(',')[1]))
        (OUT/'visit-edited.jpg').write_bytes(base64.b64decode(edited['url'].split(',')[1]))

    pg.click('[data-fmt="txt"]'); pg.wait_for_timeout(350)
    shares=pg.evaluate('()=>window.__shared')
    ok(len(shares)==1 and shares[-1]['text']==custom, '«Текстом» отправляет сохранённую редакцию')

    open_visit(pg); pg.click('[data-fmt="png"]'); pg.wait_for_timeout(600)
    expected=pg.evaluate("()=>window.__lastPng")
    shares=pg.evaluate('()=>window.__shared')
    got=shares[-1]['files'][0] if shares and shares[-1]['files'] else {}
    ok(got.get('name','').endswith('.png') and got.get('data')==expected, 'PNG побайтово совпадает с сохранённой редакцией')

    open_visit(pg); pg.click('[data-fmt="pdf"]'); pg.wait_for_timeout(700)
    expected_jpg=pg.evaluate("()=>window.__lastPdfJpg")
    shares=pg.evaluate('()=>window.__shared')
    got=shares[-1]['files'][0] if shares and shares[-1]['files'] else {}
    pdf=base64.b64decode(got.get('data',''))
    ok(got.get('name','').endswith('.pdf') and pdf.startswith(b'%PDF-1.4') and base64.b64decode(expected_jpg or '') in pdf, 'PDF собран из изображения сохранённой редакции')

    pg.evaluate(NAV,{'tab':'cab','view':'cab'}); pg.wait_for_timeout(350)
    with pg.expect_download() as dl:
        pg.locator('[data-cexport]').first.click()
    download=dl.value
    backup_path=download.path()
    backup=json.loads(Path(backup_path).read_text())
    bv=next(x for c in backup['clients'] if c['id']=='c1' for x in c['visits'] if x['id']=='v1')
    ok(bv.get('result')==custom and bv.get('resultAt')==v.get('resultAt'), 'резервная копия содержит правку и время сохранения')

    pg.evaluate(NAV,{'tab':'cab','view':'cvisit','cid':'c1','vid':'v1'}); pg.wait_for_timeout(400)
    pg.click('[data-vstep="2"]'); pg.wait_for_timeout(250)
    drug_sel='[data-vq="o:Массаж лица|d"]'
    ok(pg.locator(drug_sel).count()==1, 'в строке выполненного есть поле названия препарата')
    pg.fill(drug_sel,'Массажное масло KLAPP')
    pg.fill('[data-vq="o:Массаж лица|n"]','5')
    pg.select_option('[data-vq="o:Массаж лица|u"]','мл')
    ok(pg.evaluate("()=>{const R=document.querySelector('[data-vq=\"o:Массаж лица|d\"]').getBoundingClientRect(),N=document.querySelector('[data-vq=\"o:Массаж лица|n\"]').getBoundingClientRect();return R.top<N.top&&R.left>=0&&R.right<=innerWidth+1&&document.documentElement.scrollWidth<=innerWidth}"), 'название находится перед количеством и не вызывает горизонтальную прокрутку')
    if OUT: pg.screenshot(path=str(OUT/'visit-drug-name.png'),full_page=True)
    pg.click('[data-vstep="3"]'); pg.wait_for_timeout(250)
    pg.click('.wnav [data-vsave]'); pg.wait_for_timeout(550)
    sv=stored_visit(pg)
    ok(sv.get('result')==custom, 'повторное сохранение визита не теряет редакцию')
    ok(sv.get('q',{}).get('o:Массаж лица',{}).get('d')=='Массажное масло KLAPP' and sv.get('q',{}).get('o:Массаж лица',{}).get('n')=='5', 'название и количество препарата сохранены в визите')
    pg.evaluate(NAV,{'tab':'cab','view':'cvisit','cid':'c1','vid':'v1'}); pg.wait_for_timeout(350); pg.click('[data-vstep="2"]'); pg.wait_for_timeout(200)
    ok(pg.input_value(drug_sel)=='Массажное масло KLAPP' and pg.input_value('[data-vq="o:Массаж лица|n"]')=='5', 'название и количество восстанавливаются при повторном открытии')

    open_visit(pg); pg.click('[data-visedit]'); pg.wait_for_timeout(200)
    ok(pg.input_value('#visit-edit')==custom, 'редактор повторно открывает сохранённый текст')
    pg.click('[data-visreset]'); pg.wait_for_timeout(500)
    v=stored_visit(pg)
    ok('result' not in v and 'resultAt' not in v, 'возврат автоматического текста удаляет сохранённую редакцию')
    restored=pg.evaluate("async()=>await __klappSheet('visit','c1','v1')")
    # После повторного сохранения vAutoNext мог изменить автоматический итог; проверяем содержательно, не побайтово с устаревшим снимком.
    auto_restored=restored['text']!=custom and 'ПРОВЕРОЧНАЯ РЕДАКЦИЯ 482' not in restored['text'] and 'Анна, итоги визита' in restored['text'] and 'Выполнено:' in restored['text']
    ok(auto_restored and restored['url']!=edited['url'], 'текст и изображение полностью вернулись к автоматическому варианту',f"auto={auto_restored} image_changed={restored['url']!=edited['url']}")
    txt=restored['text'];di=txt.find('Массажное масло KLAPP');qi=txt.find('5 мл',di)
    ok(di>=0 and qi>di, 'в итогах клиенту название препарата стоит перед количеством и единицами')
    ok(pg.locator('[data-rfpart]').count()>=2 and pg.locator('[data-rfpart="fam"]').count()==0, 'после сброса доступны части без устаревшей фамилии',pg.locator('#fmtm').inner_text()[:500])

    ok(backup['tests']['gm']=={'best':17,'plays':4,'seen':1,'mute':True,'vibrate':False}, 'резервная копия содержит настройки звука и вибрации игры')
    pg.evaluate("()=>{const q=JSON.parse(localStorage.getItem('klapp-quiz-v1'));q.gm={best:0,plays:0,seen:0,mute:false,vibrate:true};localStorage.setItem('klapp-quiz-v1',JSON.stringify(q));}")
    pg.reload(); pg.wait_for_timeout(1200)
    pg.evaluate(NAV,{'tab':'home','view':'settings'}); pg.wait_for_timeout(350)
    pg.once('dialog',lambda d:d.accept())
    pg.set_input_files('[data-cimport]',str(backup_path)); pg.wait_for_timeout(700)
    restored_gm=pg.evaluate("()=>JSON.parse(localStorage.getItem('klapp-quiz-v1')).gm")
    ok(restored_gm.get('best')==17 and restored_gm.get('mute') is True and restored_gm.get('vibrate') is False, 'импорт восстанавливает рекорд, звук и отдельную вибрацию',restored_gm)
    ok(not errs,'без ошибок JS',errs[:3])
    b.close()
print('ИТОГ: всё работает' if not fails else f'ИТОГ: ошибок — {len(fails)}')
sys.exit(1 if fails else 0)
