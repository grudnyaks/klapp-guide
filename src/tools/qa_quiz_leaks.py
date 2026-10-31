import json,re,collections
qs=json.load(open('qs.json'))
STOP=set('какой какая какие какую который препарат препарата процедура процедуре процедуры линия линии клиента клиенту входит состав составе комплекса играет эффект задачу решает идеален подходит работает ключевой актив активе верно домашнего ухода подойдёт кожи'.split())
def stems(t):
    w=re.findall(r'[a-zа-яё0-9]+',t.lower())
    return {x[:5] for x in w if len(x)>=4 and x not in STOP}
cnt=collections.Counter(); ex=collections.defaultdict(list)
for q in qs:
    qs_=stems(q['q']); c=q['o'][q['c']]
    cs=stems(c)&qs_
    ds=[stems(o)&qs_ for i,o in enumerate(q['o']) if i!=q['c']]
    if cs and not any(ds):
        cnt[q['t']]+=1; ex[q['t']].append((q['q'],c,cs))
tot=collections.Counter(q['t'] for q in qs)
for t in tot: print(t,tot[t],cnt[t])
for t in ex:
    print('=====',t)
    for e in ex[t][:12]: print(' ',e)
