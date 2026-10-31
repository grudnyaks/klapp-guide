"""Конфликты имён стилей между модулями (как .hint в 3.11: поиск и подсказки).
Ищет один и тот же простой класс (.name{…}, без контекста), у которого в РАЗНЫХ модулях заданы
разные значения свойств раскладки (display/position/flex-direction/flex-wrap/grid…).
python3 tools/qa_css.py   (из папки src). Код выхода 1 — есть конфликт.
Если пересечение задумано (переопределение), добавьте класс в ALLOW с причиной."""
import re,os,sys,collections
ALLOW={}  # '.класс': 'почему это не конфликт'
KEYS=('display','position','flex-direction','flex-wrap','grid-template-columns','float')
order=[l.strip() for l in open('app/order.txt',encoding='utf-8') if l.strip() and not l.startswith('#') and l.strip().endswith('.css')]
defs=collections.defaultdict(list)
for f in order:
    css=re.sub(r'/\*.*?\*/','',open('app/'+f,encoding='utf-8').read(),flags=re.S)
    css=re.sub(r'@media[^{]*\{','',css)  # содержимое @media считаем как обычные правила
    for sel,body in re.findall(r'([^{}]+)\{([^{}]*)\}',css):
        props={k.strip():v.strip() for k,v in re.findall(r'([a-z-]+)\s*:\s*([^;]+)',body)}
        lay={k:props[k] for k in KEYS if k in props}
        if not lay: continue
        for one in sel.split(','):
            one=one.strip()
            if re.fullmatch(r'\.[a-zA-Z][\w-]*',one): defs[one].append((f,lay))
bad=[]
for cls,L in defs.items():
    if cls in ALLOW: continue
    files={f for f,_ in L}
    if len(files)<2: continue
    for k in KEYS:
        vals={(f,lay[k]) for f,lay in L if k in lay}
        if len({v for _,v in vals})>1 and len({f for f,_ in vals})>1:
            bad.append((cls,k,sorted(vals)));break
print(f'модулей стилей: {len(order)}, простых классов с раскладкой: {len(defs)}')
for cls,k,v in bad: print(f'  ✗ {cls}: {k} — '+'; '.join(f'{f.split("/")[-1]}: {x}' for f,x in v))
print('ИТОГ:','всё чисто' if not bad else f'{len(bad)} конфликтов');sys.exit(1 if bad else 0)
