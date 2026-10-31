"""Рендер карточек «Моя рекомендация» на вычитку: python3 tools/rec_render.py OUTDIR [ids...]"""
import json,sys,os,base64,asyncio
from playwright.async_api import async_playwright
OUT=sys.argv[1];ONLY=sys.argv[2:]
d=json.load(open('data3.json'));pf=json.load(open('photo_files.json'))
SIGN={'name':'Анна Смирнова','salon':'Студия эстетики «Лицо»','phone':'+7 916 123-45-67','link':'@anna.cosmo'}
items=[]
for L in d['lines']:
    for f in ['home']:
        for p in L[f]:
            items.append(dict(id=f+':'+p['art'],kind=f,line=L['name'],name=p['name'],vol=p.get('vol',''),art=p['art'],when=p.get('when',''),desc=p.get('desc',''),how=p.get('how',''),nb=p.get('nb',''),effects=p.get('effects') or [],actives=[{'n':a['n'],'t':a.get('t','')} for a in p.get('actives') or []],lid=L['id']))
    for k in L['kits']:
        art=(k['arts'][0] if k['arts'] else '').replace('арт.','').strip().split(' ')[0]
        items.append(dict(id='kit:'+art,kind='kit',line=L['name'],name=k['title'],sub=k.get('sub',''),art=art,kit=dict(time=k.get('time',''),course=k.get('course',''),freq=k.get('freq',''),intro=k.get('intro',''),bullets=k.get('bullets') or [],ideal=k.get('ideal') or []),lid=L['id']))
PR=d['promo'];PIM=json.load(open('imgs.json'))['promo']
for st in PR['sets']:
    items.append(dict(id='gift:'+st['art'],kind='glow',line=PR['name'],coll=PR['title'],name=st['name'],lab=st.get('lab',''),box=st.get('box',''),art=st['art'],desc=st.get('desc',''),
        items=[{'t':i['t'],'v':i.get('v','')} for i in st.get('items') or []],how=st.get('use',''),arg=st.get('arg',''),lid='__glow',src=PIM.get(st['art'],'')))
if ONLY: items=[i for i in items if i['id'] in ONLY]
LIDS=[L['id'] for L in d['lines']]+['__glow'];LNAME={**{L['id']:L['name'] for L in d['lines']},'__glow':'Let it glow · коллекция'}
def ff(fam,w,f): return f"@font-face{{font-family:'{fam}';font-weight:{w};src:url('file://{os.getcwd()}/fonts/{f}')}}"
css=''.join(ff('Jost',w,f'jost/jost-{s}-{w}-normal.woff2') for w in (300,400,500,600) for s in ('latin','cyrillic'))
css+="@font-face{font-family:'Great Vibes';font-weight:400;src:url('"+json.load(open('imgs.json'))['promo']['font_gv']+"')}"
css+=''.join(ff('Roboto Mono',400,f'roboto-mono/{f}') for f in os.listdir('fonts/roboto-mono') if '400' in f)
html=f"<html><head><style>{css}</style></head><body><span style=\"font:300 10px Jost\">аA</span><span style=\"font:400 10px Jost\">аA</span><span style=\"font:500 10px Jost\">аA</span><span style=\"font:600 10px Jost\">аA</span><span style=\"font:400 10px 'Roboto Mono'\">аA</span><span style=\"font:400 10px 'Great Vibes'\">Lg</span><script>{open('app/js/11-recommend-card.js',encoding='utf-8').read()}</script></body></html>"
open('/tmp/rec.html','w').write(html)
async def main():
    os.makedirs(OUT,exist_ok=True)
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page()
        await pg.goto('file:///tmp/rec.html');await pg.evaluate("document.fonts.ready");await pg.wait_for_timeout(500)
        for n,it in enumerate(items):
            img=pf.get(it['id']);src=it.get('src') or ('data:image/webp;base64,'+base64.b64encode(open('photos900/'+img,'rb').read()).decode() if img else '')
            ln0=LNAME[it['lid']]
            fn0=f"{OUT}/{LIDS.index(it['lid'])+1:02d} {ln0.replace('|','')}/{ {'home':'дом','pro':'кабинет','kit':'набор','glow':'подарочный набор'}[it['kind']]} {it['art'].replace('/','-').replace(' ','')} {it['name'].replace('/','-')[:40]}.jpg"
            if os.path.exists(fn0): continue
            R={k:v for k,v in it.items() if k!='src'};R['sign']=SIGN
            data=await pg.evaluate("""async ([R,src])=>{if(src){const im=new Image();im.src=src;await im.decode();R.img=im;}const c=await drawRec(R);return [c.toDataURL('image/jpeg',0.9),c.height];}""",[R,src])
            fn=fn0;os.makedirs(os.path.dirname(fn),exist_ok=True)
            open(fn,'wb').write(base64.b64decode(data[0].split(',')[1]))
            if data[1]>1350: print('выше 1350:',it['id'],data[1])
        base=[i for i in items if i['id']=='home:1514']
        if base:
            os.makedirs(OUT+'/00 Варианты оформления',exist_ok=True)
            img=pf['home:1514'];src='data:image/webp;base64,'+base64.b64encode(open('photos900/'+img,'rb').read()).decode()
            for nm,extra in [('1 с подписью (как во всех карточках)',{'sign':SIGN}),('2 без контактов косметолога',{'sign':{}}),
                             ('3 для клиента + комментарий косметолога',{'sign':SIGN,'forName':'Марии','note':'Утром и вечером в течение месяца. Через 4 недели — контрольный визит, обсудим результат.'})]:
                R=dict(base[0]);R.update(extra)
                data=await pg.evaluate("""async ([R,src])=>{const im=new Image();im.src=src;await im.decode();R.img=im;const c=await drawRec(R);return c.toDataURL('image/jpeg',0.9);}""",[R,src])
                open(f"{OUT}/00 Варианты оформления/{nm}.jpg",'wb').write(base64.b64decode(data.split(',')[1]))
        await b.close()
    print('готово',len(items))
asyncio.run(main())
