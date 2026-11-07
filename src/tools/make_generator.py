"""Собрать генератор кодов доступа с закрытым ключом.
  python3 tools/make_generator.py КЛЮЧ.json ВЫХОД.html
КЛЮЧ.json — {kty,crv,x,y,d,kid}. Ключ и готовый генератор в репозиторий НЕ кладутся."""
import sys, json
k = json.load(open(sys.argv[1]))
assert k.get('crv') == 'P-256' and k.get('d') and k.get('kid')
t = open(__file__.replace('make_generator.py', 'acc_generator.html'), encoding='utf-8').read()
open(sys.argv[2], 'w', encoding='utf-8').write(t.replace('__JWK__', json.dumps({x: k[x] for x in ('x', 'y', 'd', 'kid')})))
print('генератор:', sys.argv[2])
