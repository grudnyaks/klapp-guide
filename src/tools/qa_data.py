"""Проверка базы (без браузера). python3 tools/qa_data.py  (из папки src). Код выхода 1 при ошибках."""
import json,os,re,sys
d=json.load(open('data3.json'));pf=json.load(open('photo_files.json'))
gl={g['id']:g for g in d['gloss']};err=[]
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
            for a in st.get('actives') or []:
                for g in a.get('g') or []:
                    if g not in gl: err.append(f'{nm}: шаг {i}: неизвестный актив «{g}»')
# первая фраза описаний активов не должна начинаться с оборванного оборота после тире
for g in d['gloss']:
    t=g.get('d') or '';m=re.match(r'^.*?[.!?](\s|$)',t);x=m.group(0) if m else t;k=x.find(' — ')
    if 0<k<70 and re.match(r'^[а-яё]+(ого|его|ому|ему)\s',x[k+3:]): err.append(f'глоссарий «{g["n"]}»: после тире косвенный падеж — в тесте получится обрывок')
for L in d['lines']:
    for f in ('pro','home'):
        for p in L[f]:
            for k_ in ('desc','how'):
                if re.search(r'\s[.,;:]',p.get(k_) or ''): err.append(f'{f}:{p["art"]}: пробел перед знаком препинания в «{k_}»')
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
if [s.get('art') for s in m20['steps'][2:7]]!=['Y1003P','204','A9117P','D7031','C3105P']:err.append('m20: нарушен порядок пилинг → тоник → Exo|Gen → SkinShooter → маска')
if m20['steps'][2].get('min')!=10 or m20['steps'][6].get('min')!=20 or m20['steps'][5].get('min'):err.append('m20: неверные таймеры пилинга, маски или аппарата')
print(f'проверено: линий {len(d["lines"])}, наборов {sum(len(L["kits"]) for L in d["lines"])}, активов в глоссарии {len(gl)}, аппаратов {len(devices)}, протоколов {len(menu)}')
for e in err[:40]: print('  ✗',e)
print('ИТОГ:','всё чисто' if not err else f'{len(err)} проблем');sys.exit(1 if err else 0)
