"""ВНИМАНИЕ (4.20): тексты теперь правятся в Google-таблице, лист «Для профи». Этот файл — архив первого наполнения;
запуск с --write перезапишет правки из таблицы.

Блок «Для профи» в карточке препарата (4.17, пилот: ASA Peel и Niacinamide).

Тексты — tools/pro_more.json: {"home:1840": {"f": разбор формулы, "use": место в уходе, "say": фраза клиенту}}.
Запуск из папки src:  python3 tools/pro_more_apply.py [--write]
Ставит поле `px` препаратам и наборам (ключ kit:<арт.>) data3.json; препаратам, которых нет в файле, поле снимает (так блок откатывается).
"""
import json, os, sys, re

T = json.load(open(os.path.join(os.path.dirname(__file__), 'pro_more.json'), encoding='utf-8'))
d = json.load(open('data3.json', encoding='utf-8'))
seen, n = set(), 0
for L in d['lines']:
    for f in ('pro', 'home'):
        for p in L[f]:
            k = f + ':' + p['art']
            v = T.get(k)
            if v:
                for kk in ('f', 'use', 'say'):
                    t = v.get(kk, '')
                    if re.search(r'\s[,.;:!?]', t) or '  ' in t: raise SystemExit(f'{k}.{kk}: пробел перед знаком')
                if not v.get('f'): raise SystemExit(f'{k}: нет разбора формулы')
                seen.add(k)
                if p.get('px') != v: p['px'] = v; n += 1
            elif 'px' in p:
                del p['px']; n += 1
    for k in L['kits']:
        key = 'kit:' + k['arts'][0].replace('арт.', '').split('·')[0].strip().split(' ')[0]
        v = T.get(key)
        if v:
            seen.add(key)
            if k.get('px') != v: k['px'] = v; n += 1
        elif 'px' in k:
            del k['px']; n += 1
bad = set(T) - seen
if bad: raise SystemExit('нет препаратов: ' + ', '.join(sorted(bad)))
print(f'«Для профи»: {len(seen)} препаратов, изменено {n}')
if '--write' in sys.argv:
    open('data3.json', 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1))
    print('data3.json записан')
