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
print(f'проверено: линий {len(d["lines"])}, наборов {sum(len(L["kits"]) for L in d["lines"])}, активов в глоссарии {len(gl)}')
for e in err[:40]: print('  ✗',e)
print('ИТОГ:','всё чисто' if not err else f'{len(err)} проблем');sys.exit(1 if err else 0)
