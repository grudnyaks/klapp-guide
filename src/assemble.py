import base64,json,os,shutil
import os
HERE=os.path.dirname(os.path.abspath(__file__))
F=os.path.join(HERE,'fonts')+'/'
UR={'cyrillic':'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116','latin':'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'}
css=''
for fam,dir_,ws in [('Jost','jost',[300,400,500,600]),('Roboto Mono','roboto-mono',[300,400])]:
    for w in ws:
        for sub in ['cyrillic','latin']:
            fn=f'{F}{dir_}/{dir_}-{sub}-{w}-normal.woff2'
            b=base64.b64encode(open(fn,'rb').read()).decode()
            css+=f"@font-face{{font-family:'{fam}';font-style:normal;font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{b}) format('woff2');unicode-range:{UR[sub]}}}\n"
# 4.60: Lora Italic (SIL OFL) — заголовки рилс; кириллица и латиница одним файлом
_lb=base64.b64encode(open(F+'lora/lora-italic-400.woff','rb').read()).decode()
css+=f"@font-face{{font-family:'Lora';font-style:italic;font-weight:400;font-display:swap;src:url(data:font/woff;base64,{_lb}) format('woff')}}\n"
import re as _re
_gr=os.environ.get('KLAPP_GRADLE','../klapp-guide-android/android/app/build.gradle')
_ver=_re.search(r'versionName "([^"]+)"',open(_gr).read()).group(1) if os.path.exists(_gr) else os.environ.get('KLAPP_VER','3.4')
def _load_app():
    # с 4.1: приложение собирается из частей src/app/ по списку order.txt (порядок важен)
    if os.path.exists('app/order.txt'):
        names=[l.strip() for l in open('app/order.txt',encoding='utf-8') if l.strip() and not l.startswith('#')]
        for n in names:
            if not os.path.exists('app/'+n): raise SystemExit('Нет части приложения: app/'+n)
        return ''.join(open('app/'+n,encoding='utf-8').read() for n in names)
    return open('app.html',encoding='utf-8').read()
tpl=_load_app().replace('/*FONTS*/',css).replace('__VER__',_ver)
PF=json.load(open('photo_files.json'))
# ---------- обновление базы без пересборки (с 3.6) ----------
import hashlib,datetime
CFG=json.load(open('content_config.json',encoding='utf-8')) if os.path.exists('content_config.json') else {}
C_URL=os.environ.get('KLAPP_CONTENT_URL',CFG.get('url',''))
if C_URL and not C_URL.endswith('/'): C_URL+='/'
C_NOTES=os.environ.get('KLAPP_CONTENT_NOTES',CFG.get('notes',''))
C_MINAPP=CFG.get('min_app','3.6')
def content_payload():
    d=json.load(open('data3.json')); d['kitvid']=json.load(open('kit_video.json')); d['edu']=json.load(open('edu.json'))
    _im=json.load(open('imgs.json')); d['img']={'trainers':_im['trainers']}
    if 'promo' in _im: d['img']['promo']=_im['promo']
    if 'gen' in _im: d['img']['gen']=_im['gen']   # 4.32: генератор анонсов и сертификатов
    img_paths(d['img'])
    return d
PHH={k:hashlib.sha256(open('photos900/'+v,'rb').read()).hexdigest()[:16] for k,v in PF.items()}
# 4.28 (этап 8): картинки коллекции и тренеров — отдельными файлами content/img/<хэш>.<расш>, а не base64 в базе
import base64 as _b64, re as _re
_IM=json.load(open('imgs.json')); IMF={}   # 'promo/1349' -> (имя файла, байты)
for _g in ('promo','trainers','gen'):
    for _k,_v in (_IM.get(_g) or {}).items():
        _m=_re.match(r'data:image/(webp|jpeg|png);base64,(.*)$',_v,_re.S)
        if not _m: continue   # шрифт и прочее — остаются внутри
        _bt=_b64.b64decode(_m.group(2)); IMF[_g+'/'+_k]=(hashlib.sha256(_bt).hexdigest()[:16]+'.'+{'jpeg':'jpg'}.get(_m.group(1),_m.group(1)),_bt)
def img_paths(im):
    for gk,(fn,_) in IMF.items():
        g,k=gk.split('/',1)
        if g in im and k in im[g]: im[g][k]='content/img/'+fn
    return im
def img_write(root):
    os.makedirs(root+'/content/img',exist_ok=True)
    for fn,bt in IMF.values(): open(root+'/content/img/'+fn,'wb').write(bt)
CP=content_payload()
CP_TXT=json.dumps(CP,ensure_ascii=False,separators=(',',':'))
_h=hashlib.sha256((CP_TXT+json.dumps(PHH,sort_keys=True)).encode()).hexdigest()
ST=json.load(open('content_state.json')) if os.path.exists('content_state.json') else {}
if ST.get('hash')!=_h:
    now=datetime.datetime.now(); cv=now.strftime('%Y%m%d%H%M')
    # 4.88: CI и локальный компьютер могут быть в разных часовых поясах.
    # Номер базы не должен уменьшаться, иначе старый опубликованный контент будет принят за новый.
    try: cv=str(max(int(cv),int(ST.get('cv',0))+1))
    except (TypeError,ValueError): pass
    ST={'hash':_h,'cv':cv,'date':now.strftime('%Y-%m-%d')}
    json.dump(ST,open('content_state.json','w'),ensure_ascii=False,indent=1)
CV=ST['cv']; CDATE=ST['date']
tpl=tpl.replace('__CONTENT_URL__',C_URL).replace('__CV__',CV).replace('__CDATE__',CDATE).replace('__PHH__',json.dumps(PHH,separators=(',',':')))
def build(mode):
    d=json.load(open('data3.json')); d['img']=json.load(open('imgs.json')); d['kitvid']=json.load(open('kit_video.json')); d['edu']=json.load(open('edu.json'))
    folder='photos520' if mode=='web' else 'photos900'
    if mode=='web': photos={k:'data:image/webp;base64,'+base64.b64encode(open(folder+'/'+v,'rb').read()).decode() for k,v in PF.items()}
    else: photos={k:'content/ph/'+PHH[k]+'.webp' for k in PF}; img_paths(d['img'])  # с 3.9: фото — отдельные файлы (APK и сайт), страница легче; с 4.28 — и картинки коллекции/тренеров
    data=json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('</','<'+chr(92)+'/')
    h=tpl.replace('__DATA__',data).replace('__PHOTOS__',json.dumps(photos,separators=(',',':')))
    for k,v in d['img']['pat'].items(): h=h.replace('__PAT_'+k+'__',v)
    return h
OUT=os.environ.get('KLAPP_OUT','out'); os.makedirs(OUT,exist_ok=True)
h=build('web'); open(os.path.join(OUT,'klapp-guide.html'),'w').write(h); print('web',len(h)//1024,'KB')
A=os.environ.get('KLAPP_WWW','../klapp-guide-android/www')
h2=build('apk')
if os.path.isdir(A):
    open(A+'/index.html','w').write(h2)
    shutil.rmtree(A+'/content',ignore_errors=True); os.makedirs(A+'/content/ph',exist_ok=True)
    for k,v in PF.items(): shutil.copy('photos900/'+v,A+'/content/ph/'+PHH[k]+'.webp')
    img_write(A)
    if os.path.isdir('docs'): shutil.rmtree(A+'/docs',ignore_errors=True); shutil.copytree('docs',A+'/docs')   # 4.72: PDF о бренде
else: open(os.path.join(OUT,'index-apk.html'),'w').write(h2)
shutil.rmtree(A+'/img',ignore_errors=True)
print('apk',len(h2)//1024,'KB')

# ---------- папка для сайта: content/ + полный сайт и только новые файлы ----------
W=os.path.join(OUT,'web'); shutil.rmtree(W,ignore_errors=True); os.makedirs(W+'/content/ph',exist_ok=True)
cfile=f'content-{CV}.json'; cbytes=CP_TXT.encode('utf-8'); open(W+'/content/'+cfile,'wb').write(cbytes)
for k,v in PF.items(): shutil.copy('photos900/'+v,W+'/content/ph/'+PHH[k]+'.webp')
img_write(W)
if os.path.isdir('docs'): shutil.copytree('docs',W+'/docs')
man={'cv':CV,'date':CDATE,'app':C_MINAPP,'file':cfile,'sha':hashlib.sha256(cbytes).hexdigest(),'size':len(cbytes),'notes':C_NOTES,'ph':PHH}
json.dump(man,open(W+'/content/manifest.json','w'),ensure_ascii=False,separators=(',',':'))
open(W+'/index.html','w').write(h2)
P=os.path.join(os.path.dirname(A),'pwa')
if os.path.isdir(P):
    for f in os.listdir(P): shutil.copy(os.path.join(P,f),W)
# только то, чего ещё нет на сайте (по списку web_shipped.txt) — удобно загружать через браузер (≤100 файлов)
SH='web_shipped.txt'; shipped=set(open(SH).read().split()) if os.path.exists(SH) else set()
U=os.path.join(OUT,'web-update'); shutil.rmtree(U,ignore_errors=True)
allf=[]
for root,_,fs in os.walk(W):
    for f in fs: allf.append(os.path.relpath(os.path.join(root,f),W))
always={'index.html','sw.js','content/manifest.json'}
new=[f for f in allf if f in always or f not in shipped]
for f in new:
    os.makedirs(os.path.dirname(os.path.join(U,f)) or U,exist_ok=True); shutil.copy(os.path.join(W,f),os.path.join(U,f))
open(SH,'w').write('\n'.join(sorted(shipped|set(allf))))
print('content',CV,len(cbytes)//1024,'KB · url',C_URL or '(не задан)','· web-update файлов:',len(new))
