import json,re
d=json.load(open('data3.json'))
# ---- PRODEW 600 parts
P=[('PCA натрия','SODIUM PCA','главный гумектант НУФ'),('PCA (пирролидонкарбоновая кислота)','PCA','компонент НУФ, удерживает влагу'),('Лактат натрия','SODIUM LACTATE','компонент НУФ, мягкий увлажнитель (есть не во всех формулах)'),
   ('Серин','SERINE','одна из самых распространённых аминокислот НУФ'),('Аланин','ALANINE','увлажнение, поддержка барьера'),('Глицин','GLYCINE','компонент коллагена, увлажнение'),
   ('Глутаминовая кислота','GLUTAMIC ACID','предшественник PCA в коже'),('Треонин','THREONINE','участвует в синтезе белков кожи'),('Аргинин','ARGININE','увлажнение, поддержка микроциркуляции'),
   ('Пролин','PROLINE','необходим для синтеза коллагена'),('Лизин','LYSINE HCL','участвует в синтезе коллагена')]
for g in d['gloss']:
    if g['id']=='prodew':
        g['parts']=[{'n':a,'i':b,'t':c} for a,b,c in P]
        g['pnote']='Состав раскрыт по INCI шести препаратов KLAPP с PRODEW 600® (A9001, C1005, Y1002, C4001, C4003 и др.): этот набор компонентов повторяется в каждом из них.'
# ---- consumption meta for home products
def meta(p):
    n=p['name'].lower(); v=p['vol']; w=p['when']
    m=re.match(r'(\d+)\s*[×x]\s*([\d,]+)\s*мл',v)
    unit='мл'; qty=None; cat='other'; dose=None
    if m:
        cnt=int(m.group(1)); per=float(m.group(2).replace(',','.'))
        if per<=2: unit='амп.'; qty=cnt; cat='amp'; dose=1
        else: qty=cnt*per
    else:
        m2=re.match(r'([\d,]+)\s*(мл|г|шт)',v)
        if m2:
            qty=float(m2.group(1).replace(',','.')); unit={'мл':'мл','г':'г','шт':'шт.'}[m2.group(2)]
    if cat!='amp':
        if 'капсул' in n: cat,dose,unit='caps',1,'шт.'
        elif 'тканев' in n: cat,dose,unit='sheet',1,'шт.'
        elif re.search(r'век|вокруг глаз|свежий взгляд',n): cat,dose='eye',0.2
        elif 'энзимн' in n: cat,dose='enz',4
        elif 'пилинг' in n: cat,dose='peel',1
        elif 'маск' in n and 'ночн' in n: cat,dose='mask',1
        elif 'маск' in n: cat,dose='mask',4
        elif re.search(r'сыворотк|бустер|эмульси|флюид|концентрат|эликсир',n): cat,dose='serum',0.5
        elif re.search(r'spf|солнцезащит',n) and 'спрей' not in n: cat,dose='spf',1
        elif 'кушон' in n: cat,dose='cushion',0.3
        elif 'тела' in n or 'загар' in n or 'спрей' in n: cat,dose='body',4
        elif re.search(r'тоник',n): cat,dose='toner',1
        elif re.search(r'очища|пенка|молочко|гель|лосьон',n) and 'сыворотка-гель' not in n: cat,dose='clean',1
        elif 'тела' in n or 'загар' in n or 'спрей' in n: cat,dose='body',4
        elif re.search(r'крем|баттер|желе|комплекс',n): cat,dose='cream',0.5
    fpd={'Утро · вечер':2,'Утро':1,'Вечер':1,'Ежедневно':1,'1–2 раза в неделю':1.5/7,'1 раз в неделю':1/7,'Курс 5 дней':1,'По необходимости':1/7,'После солнца':1,'Перед солнцем':1}.get(w,1)
    if cat=='amp': fpd=1
    if p['art']=='1844': fpd=1/7  # сыворотка ASA Peel: периодически, как пилинг 1 раз в неделю
    return {'cat':cat,'qty':qty,'unit':unit,'dose':dose,'fpd':round(fpd,4)}
miss=[]
for L in d['lines']:
    for p in L['home']:
        p['cm']=meta(p)
        if p['cm']['cat']=='other' or p['cm']['qty'] is None: miss.append((p['art'],p['name'],p['cm']))
print('unclassified:',miss)
# ---- symptoms -> recommendations (home arts)
S=[('dry','Сухость',['1708','1954','C1002','1191','173','1312']),
 ('dehyd','Обезвоженность',['C4001','C4003','1713','171','A9001','2530','2505']),
 ('flaky','Шелушение, неровный рельеф',['1205','1214','Y1003','1844','1840','C1005']),
 ('oily','Жирный блеск, расширенные поры',['C3102','C3103','A9103','A9004','Y1002','1113']),
 ('comed','Комедоны',['Y1002','Y1003','1113','1844','A9009']),
 ('acne','Воспаления (акне)',['1113','1114','1115','176','A9009','A9103']),
 ('postacne','Постакне',['C3102','C3103','1844','A9008','176']),
 ('rosacea','Покраснение, купероз',['1715','1705','A9007','174','1202']),
 ('sens','Чувствительность, реактивность',['174','A9101','1202','1206','1191','1190','1312']),
 ('atopic','Атопичная кожа',['1312','A9101','1708','1202']),
 ('pigm','Пигментация',['A9008','C3103','1512','C3005','1844','C6002']),
 ('dull','Тусклый тон, серость',['A9102','1513','1512','C3005','A9003','Y1003','A9104']),
 ('tired','Усталость, стресс',['A9104','2505','1703','1713','A9005']),
 ('mimic','Мимические морщины',['A9010','175','2018','2015','4308']),
 ('deep','Глубокие морщины',['2015','2018','4306','4308','C2002','A9011']),
 ('firm','Снижение упругости и плотности',['C9003','C9004','2523','2564','C2001','A9006','1958']),
 ('ptosis','Птоз, нечёткий овал',['C9005','C9006','C9009','1958','2523']),
 ('photo','Фотостарение',['C2001','C2002','C2003','1802','1806','1825','C6002']),
 ('eyes','Отёки и тёмные круги',['5102','1810','C9007','1509']),
 ('eyewr','Морщины вокруг глаз',['2016','C9007','1810','1509','5102']),
 ('neck','Шея и декольте',['1803','C9008'])]
arts={p['art'].split(' ')[0] for L in d['lines'] for p in L['home']}
for s in S:
    for a in s[2]:
        if a not in arts: print('MISSING',s[0],a)
d['symptoms']=[{'id':a,'n':b,'r':c} for a,b,c in S]
json.dump(d,open('data3.json','w'),ensure_ascii=False,separators=(',',':'))
from collections import Counter
print(Counter(p['cm']['cat'] for L in d['lines'] for p in L['home']))
for L in d['lines']:
    for p in L['home']:
        c=p['cm']
        print(p['art'],p['name'][:30],c['cat'],c['qty'],c['unit'],c['dose'],c['fpd'], round(c['qty']/(c['dose']*c['fpd'])) if c['qty'] and c['dose'] else '-')
