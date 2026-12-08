"""Проверка базы (без браузера). python3 tools/qa_data.py  (из папки src). Код выхода 1 при ошибках."""
import json,os,re,sys
sys.path.insert(0,'tools')
from glossary import G
d=json.load(open('data3.json'));pf=json.load(open('photo_files.json'))
gl={g['id']:g for g in d['gloss']};gsrc={g[0]:g for g in G};err=[]
for L in d['lines']:
    for f in ('pro','home'):
        for p in L[f]:
            pid=f'{f}:{p["art"]}'
            if not p.get('name') or not p.get('art'): err.append(f'{pid}: нет названия или артикула')
            if pid not in pf: err.append(f'{pid}: нет фото')
            elif not os.path.exists('photos900/'+pf[pid]): err.append(f'{pid}: файл фото не найден')
            for a in p.get('actives') or []:
                for g in a.get('g') or []:
                    if g not in gl: err.append(f'{pid}: актив «{a["n"]}» ссылается на неизвестный «{g}»')
    for k in L['kits']:
        nm=f'набор {L["name"]} «{k.get("sub")}»'
        if not k.get('steps'): err.append(f'{nm}: нет шагов — не будет режима процедуры')
        for i,st in enumerate(k.get('steps') or [],1):
            if not st.get('name') or not st.get('how'): err.append(f'{nm}: шаг {i} без названия или описания')
            its=[]
            for x in st.get('it') or []:
                t=x[0] if isinstance(x,list) else x
                t=re.sub(r'^⟦[^⟧]+⟧\s*','',t)
                its.append(re.sub(r'\s*\([^)]*%\)','',t).upper().strip())
            for a in st.get('actives') or []:
                for g in a.get('g') or []:
                    if g not in gl: err.append(f'{nm}: шаг {i}: неизвестный актив «{g}»')
                    # Если у записи глоссария есть INCI-regex, компонент должен подтверждаться формулой шага.
                    elif gsrc[g][4] and not any(re.search(rx,t) for t in its for rx in gsrc[g][4]):
                        err.append(f'{nm}: шаг {i}: актив «{a["n"]}» ({g}) не подтверждён INCI')
# первая фраза описаний активов не должна начинаться с оборванного оборота после тире
for g in d['gloss']:
    t=g.get('d') or '';m=re.match(r'^.*?[.!?](\s|$)',t);x=m.group(0) if m else t;k=x.find(' — ')
    if 0<k<70 and re.match(r'^[а-яё]+(ого|его|ому|ему)\s',x[k+3:]): err.append(f'глоссарий «{g["n"]}»: после тире косвенный падеж — в тесте получится обрывок')
for L in d['lines']:
    for f in ('pro','home'):
        for p in L[f]:
            for k_ in ('desc','how'):
                if re.search(r'\s[.,;:]',p.get(k_) or ''): err.append(f'{f}:{p["art"]}: пробел перед знаком препинания в «{k_}»')
            org=p.get('org') or {};aroma=org.get('aroma') or '';inci=p.get('inci') or ''
            if re.search(r'·\s*с отдушкой',aroma,re.I):err.append(f'{f}:{p["art"]}: избыточная приписка «с отдушкой» после описания аромата')
            has_parfum=bool(re.search(r'FRAGRANCE|PARFUM',inci,re.I))
            if 'без отдушки' in aroma.lower() and has_parfum:err.append(f'{f}:{p["art"]}: «без отдушки» противоречит Parfum/Fragrance в INCI')
            if re.search(r'с отдушкой',aroma,re.I) and not has_parfum:err.append(f'{f}:{p["art"]}: «с отдушкой» без Parfum/Fragrance в INCI')
            has_water=bool(re.search(r'(^|,\s*)(AQUA|WATER)(/|\s|\(|$)',inci,re.I))
            if 'эмульс' in (org.get('tex') or '').lower() and not has_water:err.append(f'{f}:{p["art"]}: эмульсия указана для безводной формулы')
            if re.search(r',\s*,',inci):err.append(f'{f}:{p["art"]}: двойная запятая в INCI')
            claims=' '.join([p.get('desc',''),p.get('nb','')]+list((p.get('px') or {}).values()))
            uv_filters=r'BENZOPHENONE|DIETHYLAMINO HYDROXYBENZOYL|ETHYLHEXYL METHOXYCINNAMATE|OCTOCRYLENE|AVOBENZONE|BUTYL METHOXYDIBENZOYLMETHANE|BIS-ETHYLHEXYLOXYPHENOL|METHYLENE BIS-BENZOTRIAZOLYL|TITANIUM DIOXIDE|ZINC OXIDE|DIETHYLHEXYL BUTAMIDO TRIAZONE|ETHYLHEXYL SALICYLATE|HOMOSALATE|DROMETRIZOLE|POLYSILICONE-15'
            if re.search(r'(?:UV|УФ)-фильтр',claims,re.I) and not re.search(uv_filters,inci,re.I):err.append(f'{f}:{p["art"]}: заявлен UV-фильтр, которого нет в INCI')
            preservatives=r'PHENOXYETHANOL|SODIUM BENZOATE|POTASSIUM SORBATE|METHYLPARABEN|ETHYLPARABEN|PROPYLPARABEN|BUTYLPARABEN'
            if re.search(r'без [^.:;]*консервант',claims,re.I) and re.search(preservatives,inci,re.I):err.append(f'{f}:{p["art"]}: «без консервантов» противоречит INCI')
            for a in p.get('actives') or []:
                for rus,lat in [('гликолев','GLYCOLIC ACID'),('молочн','LACTIC ACID'),('винн','TARTARIC ACID'),('лимонн','CITRIC ACID'),('яблочн','MALIC ACID'),('миндальн','MANDELIC ACID'),('салицил','SALICYLIC ACID')]:
                    am=re.search(rus+r'[^0-9%]{0,20}(\d+(?:[,.]\d+)?)\s*%',a.get('n','').lower())
                    im=re.search(re.escape(lat)+r'\s*\((\d+(?:[,.]\d+)?)%\)',inci,re.I)
                    if am and im and float(am.group(1).replace(',','.'))!=float(im.group(1).replace(',','.')):err.append(f'{f}:{p["art"]}: концентрация «{a["n"]}» не совпадает с INCI ({im.group(0)})')
# Контроль явных несоответствий, найденных при сверке органолептики с INCI.
org_expected={
    '1514':('aroma','Цитрусовый аромат апельсинового масла'),
    '1205':('tex','Крем-пилинг'),'1214':('tex','Крем-эмульсия с частицами'),
    '1811':('col','оттенок: насыщенно-жёлтый'),'4308':('col',''),
    'C3005':('tex','Маслянистая суспензия с текстурой жидкой пудры в капсулах'),
    '110':('fin','Глянцевая, отполированная кожа с чистыми узкими порами')}
org_by_art={p['art']:p for L in d['lines'] for f in ('pro','home') for p in L[f]}
for art,(key,want) in org_expected.items():
    got=(org_by_art.get(art,{}).get('org') or {}).get(key)
    if got!=want:err.append(f'{art}: органолептика.{key} не соответствует проверенному описанию')
# Контроль активов и утверждений, сверенных с INCI после аудита органолептики.
content_expected={
    '830':('use','При дневном применении после процедуры используйте SPF.','UV-фильтр'),
    'A9100':('f','RejuveNAD 2% (проростки подсолнечника)','кресс-салата'),
    'A9006':('f','глицерин увлажняет','гиалуроновая кислота'),
    '384':('f','Ампульный концентрат без отдушки:','консервантов')}
for art,(key,must,forbidden) in content_expected.items():
    got=(org_by_art.get(art,{}).get('px') or {}).get(key,'')
    if must not in got or forbidden in got:err.append(f'{art}: разбор формулы не соответствует проверенному INCI')
p1844=org_by_art.get('1844',{})
if not any(a.get('n')=='Лимонная 0,3%, яблочная 0,5%' for a in p1844.get('actives',[])):err.append('1844: неверные концентрации лимонной и яблочной кислот')
for art in ('513','1513'):
    a=next((a for a in org_by_art.get(art,{}).get('actives',[]) if a.get('n')=='Сфинголипиды и фосфолипиды'),None)
    if not a or 'ceramides' in (a.get('g') or []):err.append(f'{art}: сфинголипиды ошибочно приравнены к церамидам')
# Контроль наборов после сверки активов и компонентов с INCI.
kits={k['arts'][0].replace('арт.','').split('·')[0].strip():k for L in d['lines'] for k in L['kits']}
cp=kits['516']['steps']
if 'экстрактом бурой водоросли' not in cp[2]['desc'] or 'ламинари' in cp[2]['desc'].lower():err.append('516: Macrocystis ошибочно описан как ламинария')
if 'пантенол' in cp[4]['desc'].lower() or any('пантенол' in a['n'].lower() for a in cp[4]['actives']):err.append('516: в релаксирующем креме остался отсутствующий пантенол')
a=next(a for a in kits['507']['steps'][0]['actives'] if a['n']=='Винная и глюконовая кислоты')
if 'gluconic' not in a['g'] or 'pha' in a['g']:err.append('507: глюконовая кислота связана с глюконолактоном вместо собственной карточки')
for i in (2,4):
    a=next(a for a in kits['307']['steps'][i]['actives'] if 'Ретинол' in a['n'])
    if 'retinol' not in a['g'] or 'retpalm' in a['g']:err.append(f'307: шаг {i+1}: RETINOL ошибочно связан с ретинола пальмитатом')
xit=kits['660']['steps'][0]['it']
if ['ARGANIA SPINOSA SHELL POWDER','c353'] not in xit or any(isinstance(x,list) and x[0]=='ARGANIA SPINOSA EXTRACT' for x in xit):err.append('660: микропилинг должен содержать Argania Spinosa Shell Powder из исходного INCI')
raw660=json.load(open('tools/kit_inci_raw.json'))['660']
if 'Argania Spinosa Shell Powder' not in raw660[1]:err.append('660: исходный INCI микропилинга не подтверждает порошок скорлупы арганы')
# 4.86: аппараты и готовые протоколы — целостность ссылок, фото и обязательных предупреждений.
arts={p['art'] for L in d['lines'] for f in ('pro','home') for p in L[f]}
line_ids={L['id'] for L in d['lines']};devices=d.get('devices') or [];dev_arts={a for x in devices for a in x.get('arts') or []}
if len(devices)!=1 or devices[0].get('id')!='skinshooter':err.append('ожидается отдельная карточка device:skinshooter')
for x in devices:
    if x.get('line') not in line_ids:err.append(f'device:{x.get("id")}: неизвестная линия')
    if f'device:{x.get("id")}' not in pf or not os.path.exists('photos900/'+pf.get(f'device:{x.get("id")}','')):err.append(f'device:{x.get("id")}: нет фото')
    if not x.get('zones') or not x.get('contra') or not x.get('after'):err.append(f'device:{x.get("id")}: нет зон или предупреждений')
menu=d['menu']['items'];ids=[m['id'] for m in menu]
if len(menu)!=20 or len(set(ids))!=20:err.append(f'готовых протоколов {len(menu)}, уникальных id {len(set(ids))}; ожидается 20')
for m in menu:
    if not m.get('d') or not m.get('eff') or not m.get('steps') or not m.get('home'):err.append(f'{m["id"]}: неполный протокол')
    for st in m.get('steps') or []:
        a=st.get('art') or ''
        if a and a not in arts and a not in dev_arts and not (m['id']=='m18' and a=='1170'):err.append(f'{m["id"]}: неизвестный артикул {a}')
    for a in m.get('order') or {}:
        if a not in arts and not (m['id']=='m18' and a=='1170'):err.append(f'{m["id"]}: в заказе неизвестный или непрепаратный артикул {a}')
for mid in ('m19','m20'):
    m=next((x for x in menu if x['id']==mid),None)
    if not m or not m.get('contra') or not m.get('notes'):err.append(f'{mid}: нет противопоказаний и рекомендаций')
m20=next(x for x in menu if x['id']=='m20')
if [s.get('art') for s in m20['steps'][2:7]]!=['Y1003P','204','A9117P','HC105','C3105P']:err.append('m20: нарушен порядок пилинг → тоник → Exo|Gen → SkinShooter → маска')
if m20['steps'][2].get('min')!=10 or m20['steps'][6].get('min')!=20 or m20['steps'][5].get('min'):err.append('m20: неверные таймеры пилинга, маски или аппарата')
print(f'проверено: линий {len(d["lines"])}, наборов {sum(len(L["kits"]) for L in d["lines"])}, активов в глоссарии {len(gl)}, аппаратов {len(devices)}, протоколов {len(menu)}')
for e in err[:40]: print('  ✗',e)
print('ИТОГ:','всё чисто' if not err else f'{len(err)} проблем');sys.exit(1 if err else 0)
