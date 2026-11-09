"""ВНИМАНИЕ (4.20): рассказы теперь правятся в Google-таблице, лист «Компоненты INCI». comp_more/*.json — архив;
запуск с записью перезапишет правки из таблицы.

«Подробнее» о компонентах INCI для косметолога (4.16).

Тексты лежат в tools/comp_more/*.json: {"INCI-название компонента": "абзац\n\nабзац"}.
Запуск из папки src:  python3 tools/comp_more_apply.py [--write]
Ставит поле `more` компонентам data3.json по точному названию; печатает охват и
названия, которых нет в базе (опечатка или компонент удалён).
"""
import json, glob, os, sys, re

here = os.path.dirname(__file__)
T = {}
for f in sorted(glob.glob(os.path.join(here, 'comp_more', '*.json'))):
    for k, v in json.load(open(f, encoding='utf-8')).items():
        if k in T: raise SystemExit(f'повтор: {k} ({f})')
        T[k] = v.strip()

d = json.load(open('data3.json', encoding='utf-8'))
names = {c['n'] for c in d['comps']}
bad = [k for k in T if k not in names]
if bad: raise SystemExit('нет в базе: ' + '; '.join(bad))
errs = []
for k, v in T.items():
    if re.search(r'\s[,.;:!?]', v) or '  ' in v: errs.append(k + ': пробел перед знаком или двойной пробел')
    if len(v) < 60: errs.append(k + ': слишком коротко')
if errs: raise SystemExit('\n'.join(errs))
n = 0
for c in d['comps']:
    if c['n'] in T:
        if c.get('more') != T[c['n']]: c['more'] = T[c['n']]; n += 1
print(f'текстов {len(T)} из {len(d["comps"])} компонентов, изменено {n}')
if '--write' in sys.argv:
    open('data3.json', 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1))
    print('data3.json записан')
