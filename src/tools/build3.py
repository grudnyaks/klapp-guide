import json,re
from glossary import G,CATS
d=json.load(open('data2.json'))
GI={g[0]:g for g in G}
from inci_fix import toks as _t
def toks(inci): return _t(inci)
from inci_fix import canon as _canon
def tok_gid(t):
    T=_canon(t.upper().strip(' .'))
    for g in G:
        for rx in g[4]:
            if re.search(rx,T): return g[0]
    return None
ADD={'ha':('Гиалуроновая кислота','Увлажняет, разглаживает'),'niacinamide':('Ниацинамид','Барьер, тон, меньше воспаления'),
 'vitc':('Витамин C','Антиоксидант, сияние, упругость'),'retpalm':('Ретинола пальмитат','Регулятор керато- и меланогенеза'),
 'retinol':('Ретинол','Обновление, синтез коллагена'),'ceramides':('Церамиды','Восстановление барьера'),'ectoin':('Эктоин','Защита от стресса, резистентность'),
 'carnosine':('Декарбоксикарнозин','Антиоксидант, защита коллагена от гликации'),'pt1':('Пальмитоил трипептид-1','Синтез коллагена и эластина'),
 'pt7':('Пальмитоил тетрапептид-7','Меньше воспаления, выше упругость'),'pt38':('Пальмитоил трипептид-38','Синтез компонентов матрикса'),
 'at9':('Ацетил тетрапептид-9','Улучшает структуру коллагена'),'acmella':('Экстракт акмеллы','Уменьшает мимические морщины'),
 'salicylic':('Салициловая кислота','Кератолитик, очищает поры'),'urea':('Мочевина','Увлажняет, восстанавливает барьер'),
 'bisabolol':('Бисаболол','Снижает раздражение'),'zinc':('Цинк','Себорегуляция')}
added=0
for L in d['lines']:
    for f in ('pro','home'):
        for p in L[f]:
            if 'inci' not in p: continue
            tl=toks(p['inci']); tg=[tok_gid(t) for t in tl]
            p['it']=[[t,g] if g else t for t,g in zip(tl,tg)]
            p['gi']=sorted(set(x for x in tg if x))
            card=set(x for a in p['actives'] for x in a['g'])
            for x in list(card):
                for c in GI[x][6].get('comp',[]): card.add(c)
            # order by INCI position, limit 3
            seen=[];
            for g in tg:
                if g and g in ADD and g not in card and g not in seen: seen.append(g)
            for g in seen[:3]:
                n,t=ADD[g]; p['actives'].append({'n':n,'t':t,'g':[g],'x':1}); added+=1
# официальные списки активов с сайта бренда: снимаем пометку «по INCI»
OFFICIAL={'C2003':{'niacinamide','ha'}}
for L in d['lines']:
    for p in L['home']+L['pro']:
        for act in p['actives']:
            if act.get('x') and set(act['g'])&OFFICIAL.get(p['art'],set()): act.pop('x')
print('added actives',added)
# glossary out
cats=CATS
gl=[]
for g in G:
    gl.append({'id':g[0],'n':g[1],'c':g[2],'d':g[5],'comp':g[6].get('comp',[]),'base':g[6].get('base',0)})
d['gloss']=gl; d['gcats']=cats
# ---- schemes
for s in d['schemes']: s['grp']='task'
def S(title,note,r,x,p=None,grp='type'):
    return {'title':title,'note':note,'grp':grp,'r':[{'t':'','a':a} for a in r],'x':[{'t':'','a':a} for a in x],'p':p or []}
d['schemes']+= [
 S('Нормальная кожа','Задача — сохранить баланс, увлажнённость и профилактировать преждевременное старение.',['C1001','C1005','1706','C6002'],['171','1205','1811']),
 S('Сухая кожа','Задача — восполнить липиды, восстановить барьер и устранить шелушение.',['C1002','C1005','173','1708'],['C6002','1205','1703','1954']),
 S('Комбинированная кожа','Задача — увлажнить сухие зоны и отрегулировать жирность Т-зоны без пересушивания.',['C1001','C1005','C3102','1713'],['C6002','Y1003','C3105','A9004']),
 S('Жирная кожа','Задача — себорегуляция, чистые поры и лёгкое некомедогенное увлажнение.',['C1001','Y1002','C3102','A9103'],['C6002','Y1003','C3103','176']),
 S('Чувствительная кожа','Задача — снизить реактивность, восстановить барьер и вернуть комфорт. Новые средства вводите по одному.',['1202','1206','174','A9101'],['C6002','1191','1703','A9005']),
 S('До 25 лет','Юная кожа: деликатное очищение, лёгкое увлажнение и профилактика высыпаний. Активные антиэйдж-средства не нужны.',['Y1001','C1005','1713','C6002'],['Y1002','Y1003','C3105'],grp='age'),
 S('25–30 лет','Профилактика: увлажнение, антиоксиданты и ровный тон. Первое знакомство с активами — ниацинамид и мягкие кислоты.',['C1001','C1005','C3102','C4001'],['C6002','1205','A9001','1811'],grp='age'),
 S('30+','Первые возрастные изменения, обезвоженность, стресс. Линия Cell Pro Balancing.',['C1001','C1005','C9002','C9001'],['C6002','C9007','A9104','1205'],['HC305'],grp='age'),
 S('40+','Потеря упругости и плотности, признаки усталости. Линия Cell Pro Firming и ретиноиды вечером.',['C1002','C1005','C9004','C9003'],['C6002','C9008','C2007','A9010'],['HC305','HC306'],grp='age'),
 S('50+','Гравитационные изменения, гликация, гормональная перестройка. Линия Cell Pro Lifting.',['C1002','C1005','C9006','C9005'],['C6002','C9009','4308','A9011'],['HC306'],grp='age'),
 S('60+','Зрелая кожа: питание, уплотнение, работа с глубокими морщинами и зоной шеи.',['C1002','C1005','2523','2015'],['C6002','2016','1803','A9006'],['HC310'],grp='age'),
]
arts={p['art'].split(' ')[0] for L in d['lines'] for p in L['home']}
pros={p['art'] for L in d['lines'] for p in L['pro']}
for s in d['schemes']:
    for it in s['r']+s['x']:
        if it['a'] not in arts: print('MISSING',s['title'],it)
    for a in s.get('p',[]):
        if a not in pros: print('MISSING PRO',a)
json.dump(d,open('data3.json','w'),ensure_ascii=False,separators=(',',':'))
import os; print(os.path.getsize('data3.json')//1024,'KB')
# report additions
for L in d['lines']:
    for f in ('pro','home'):
        for p in L[f]:
            x=[a['n'] for a in p['actives'] if a.get('x')]
            if x: print(f,p['art'],p['name'],'+',x)
