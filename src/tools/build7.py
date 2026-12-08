import json,re
d=json.load(open('data3.json'))
C={c['id']:c for c in d['comps']}
FAM=[(r'LIMONENE|CITRAL|CITRUS .*OIL|LITSEA',"цитрусовый"),(r'LINALOOL|LINALYL|LAVANDULA',"свежий лавандово-цветочный"),(r'CITRONELLOL|GERANIOL|ROSA |PELARGONIUM|GERANYL',"розовый"),
 (r'HEXYL CINNAMAL|AMYL CINNAMAL|HYDROXYCITRONELLAL|BUTYLPHENYL|CARBOXALDEHYDE|FARNESOL|JASMIN',"цветочный (жасмин, ландыш)"),(r'IONONE',"пудровый фиалковый"),
 (r'COUMARIN|VANILLIN|(?<![A-Z-])ANIS',"сладкий ванильный"),(r'EUGENOL|CINNAMAL$|CINNAMYL|\bCINNAMATE\b',"тёплый пряный"),(r'TETRAMETHYL ACETYL|SCLAREOLIDE|CEDRUS|SANTALUM',"древесно-амбровый"),
 (r'MENTHA|MENTHOL|MENTHYL',"мятный"),(r'TERPINEOL|PINUS .*OIL|EUCALYPTUS',"свежий хвойный")]
COL={'42090':'голубой','19140':'жёлтый','15985':'оранжевый','16035':'красный','77491':'красный','77492':'жёлтый','77499':'чёрный','77288':'зелёный','73360':'розово-красный','16255':'розовый','26100':'красный','60725':'фиолетовый','75810':'зелёный','77007':'синий','14700':'красный','17200':'розовый','47005':'жёлтый','61570':'зелёный','40800':'оранжевый','77891':'белый','75470':'красный'}
def org(p):
    if not p.get('it'): return None
    cs=[C.get(t[1]) for t in p['it']]; cs=[c for c in cs if c]
    names=[c['n'] for c in cs]; top=names[:10]
    n=p['name'].lower(); txt=(p.get('desc','')+' '+' '.join(p.get('effects',[]))).lower()
    oil=sum(1 for c in cs[:12] if c['r'] in ('oil','fatalc','emol') or re.search(r'PETROLATUM|BUTTER|PARAFFIN|LANOLIN',c['n']))
    rich= oil>=4 or any(re.search(r'PETROLATUM|BUTTER|LANOLIN',x) for x in names[:8])
    gel= not rich and any(re.search(r'CARBOMER|XANTHAN|ACRYLOYLDIMETHYL|ACRYLATES/C10',x) for x in names[:14]) and oil<=1
    if re.search(r'лёгк|невесом',txt): rich=False
    if re.search(r'насыщ|плотн|питательн',txt) and oil>=2: rich=True
    T=None
    for rx,t in [(r'капсул','масляная сыворотка в капсулах'),(r'кушон','тональная эмульсия в спонже-кушоне'),(r'спрей','жидкость-спрей'),(r'тканев|патч','тканевая основа, пропитанная сывороткой'),
       (r'пенк|мусс','воздушная пенка'),(r'молочко','мягкое кремовое молочко'),(r'тоник|лосьон','жидкая водная текстура'),(r'масло','масло'),(r'баттер|бальзам','плотный тающий баттер'),
       (r'пилинг|скраб|эксфол','пилинг'),(r'маск','маска'),(r'эмульс|флюид','лёгкая эмульсия'),(r'сыворотк|концентрат|бустер|эликсир','сыворотка'),(r'желе','желе'),(r'гель','гель'),(r'крем','крем')]:
        if re.search(rx,n): T=t;break
    T=T or 'крем'
    if T=='пилинг':
        T='пилинг с отшелушивающими частицами' if any(re.search(r'SHELL POWDER|DIATOM|PUMICE|SILICA|CELLULOSE|JOJOBA ESTERS|ZEA MAYS',x) for x in names) else ('энзимный пилинг-гель' if re.search(r'энзим',n) else ('кремовый пилинг' if rich else 'гелевый пилинг'))
    elif T=='маска':
        if any(re.search(r'ALGIN|DIATOM|CALCIUM SULFATE',x) for x in names[:6]): T='альгинатная маска: порошок + вода, застывает в эластичную плёнку'
        elif any(re.search(r'KAOLIN|BENTONITE|CLAY',x) for x in names[:8]): T='кремовая маска с глиной'
        elif any(re.search(r'POLYVINYL ALCOHOL|PVP',x) for x in names[:6]): T='маска-плёнка'
        else: T='насыщенная крем-маска' if rich else ('гелевая маска' if gel else 'кремовая маска')
    elif T in ('крем','сыворотка','гель','лёгкая эмульсия'):
        if T=='крем': T='насыщенный плотный крем' if rich else ('лёгкий крем-гель' if gel else 'крем средней плотности')
        elif T=='сыворотка': T='масляная сыворотка' if oil>=3 and not any('AQUA' in x for x in names[:2]) else ('гелевая сыворотка' if gel else ('сыворотка-эмульсия' if oil>=2 else 'лёгкая водная сыворотка'))
    # aroma
    fr=any(c['r']=='frag' for c in cs)
    fam=[]
    for rx,w in FAM:
        if any(re.search(rx,x) for x in names) and w not in fam: fam.append(w)
    if fr: A='Отдушка: '+(', '.join(fam[:3]) if fam else 'мягкий ненавязчивый аромат')
    elif fam: A='Аромат компонентов: '+', '.join(fam[:3])
    else: A='Без отдушки — лёгкий собственный запах компонентов'
    # feel
    F=[]
    if any(re.search(r'MENTHOL|MENTHYL|CAMPHOR',x) for x in names): F.append('освежающий холодок')
    if any(re.search(r'BENZYL NICOTINATE',x) for x in names): F.append('лёгкое согревание и прилив крови')
    if any(re.search(r'^ALCOHOL',x) for x in names[:5]): F.append('быстро высыхает, освежает')
    ph=p.get('ph','')
    m=re.match(r'([\d,]+)',ph or '')
    if m and float(m.group(1).replace(',','.'))<4.2: F.append('возможно лёгкое покалывание — это работа кислот')
    if any(c['r']=='silicone' for c in cs[:15]): F.append('шелковистое скольжение')
    if rich: F.append('питательная комфортная плёнка')
    elif gel: F.append('быстро впитывается, без липкости')
    if 'альгинат' in T: F.append('прохлада и ощущение «второй кожи»')
    if 'частиц' in T: F.append('мягкая механическая полировка')
    if not F: F.append('мягко распределяется, комфортно ощущается на коже')
    # finish
    smooth=re.search(r'пенк|молочко|мусс|пилинг|тоник|лосьон|гель для умыв|очища',n) and not re.search(r'крем-маска',n)
    if any(re.search(r'MICA|BOROSILICATE|TIN OXIDE|RUBY|PEARL|SHIMMER',x) for x in names): Fi='сияющий, с мягким светоотражением'
    elif any(re.search(r'KAOLIN|TALC|SILICA|BORON NITRIDE|ZEA MAYS|NYLON',x) for x in names[:18]): Fi='матовый, бархатистый'
    elif 'кушон' in T: Fi='естественный тон, сатиновый'
    elif smooth or 'маска' in T or 'пилинг' in T: Fi='смывается; кожа чистая и мягкая' if smooth else 'после снятия — свежая, гладкая кожа'
    elif rich: Fi='сатиновый, увлажнённый'
    else: Fi='естественный, без блеска'
    cols=[]
    for c in cs:
        mm=re.search(r'CI ?(\d{5})',c['n'])
        if mm and mm.group(1) in COL and COL[mm.group(1)] not in cols: cols.append(COL[mm.group(1)])
    return {'tex':T[0].upper()+T[1:],'aroma':A,'feel':', '.join(F[:3])[0].upper()+', '.join(F[:3])[1:],'fin':Fi[0].upper()+Fi[1:],'col':('оттенок: '+', '.join(cols[:2])) if cols else ''}
n=0
for L in d['lines']:
    for f in ('pro','home'):
        for p in L[f]:
            o=org(p)
            if o: p['org']=o; n+=1
# ароматы линий по данным бренда
for L in d['lines']:
    for f in ('pro','home'):
        for p in L[f]:
            o=p.get('org')
            if not o: continue
            has=o['aroma'].startswith('Отдушка')
            if L['name']=='ASA Peel' and has: o['aroma']='Отдушка: плотный древесный, мшистый'
            if L['name']=='Cashmere' and has and 'прян' not in o['aroma']: o['aroma']=o['aroma'].replace('Отдушка: ','Отдушка: пряный, ')
            if L['name']=='Men' and has and 'свеж' not in o['aroma']: o['aroma']=o['aroma'].replace('Отдушка: ','Отдушка: свежий, ')
json.dump(d,open('data3.json','w'),ensure_ascii=False,separators=(',',':'))
print('org',n)
import random
ps=[p for L in d['lines'] for f in ('pro','home') for p in L[f] if p.get('org')]
for p in random.sample(ps,14): print(p['art'],p['name'],'|',p['org'])

# ---- правки бренда + единая органолептика для разных объёмов
import re as _re
from org_over import O
d=json.load(open('data3.json'))
allp=[(L,f,p) for L in d['lines'] for f in ('pro','home') for p in L[f]]
art0=lambda p:p['art'].split(' ')[0]
groups={}
EXPL={'709':'1708'}
for L,f,p in allp:
    a=art0(p); key=a
    if f=='pro':
        cands=[a[:-1] if a.endswith('P') else None,'1'+a,a,EXPL.get(a)]
        for L2,f2,p2 in allp:
            if f2=='home' and L2 is L and art0(p2) in cands: key=art0(p2);break
    groups.setdefault(key,[]).append(p)
for key,ps in groups.items():
    homes=[p for p in ps if p.get('org')]
    if len(ps)>1 and homes:
        base=dict(homes[-1]['org'])
        for p in ps: p['org']=dict(base)
def apply(o,ov):
    for k in ('tex','aroma','feel','fin'):
        if k in ov: o[k]=ov[k]
    if 'col' in ov: o['col']=('оттенок: '+ov['col']) if ov['col'] else ''
    if 'fin_add' in ov: o['fin']=o['fin'].rstrip('.')+', '+ov['fin_add']
    if 'feel_add' in ov: o['feel']=o['feel'].rstrip('.')+'; '+ov['feel_add']
    if 'aroma_add' in ov: o['aroma']=o['aroma'].rstrip('.')+', '+ov['aroma_add']
    if 'notes' in ov: o['notes']=ov['notes']
for key,ps in groups.items():
    for p in ps:
        ov=O.get(art0(p)) or next((O[art0(q)] for q in ps if art0(q) in O),None)
        if ov and p.get('org'): apply(p['org'],ov)
for L,f,p in allp:
    o=p.get('org')
    if not o: continue
    n=p['name'].lower()
    if _re.search(r'тоник|лосьон',n) and 'смыва' in o['fin'].lower(): o['fin']='Чистая мягкая кожа'
    if o['fin'].lower().startswith('смывается'): o['fin']='Чистая мягкая кожа'
    if L['name']=='A Classic' and o['aroma'].startswith('Отдушка'): o['aroma']=CH5 if False else 'Отдушка: навеяно Chanel № 5 — альдегиды, иланг-иланг, нероли; в сердце роза, жасмин, ирис; в базе сандал и ваниль'
    if L['name']=='Ultimate Skincare' and 'сияни' not in o['fin'].lower(): o['fin']=o['fin'].rstrip('.')+', естественное сияние'
    if art0(p)=='2015': p['desc']=p['desc'].rstrip()+(' Омолаживающий крем от морщин.' if 'от морщин' not in p['desc'] else '')
json.dump(d,open('data3.json','w'),ensure_ascii=False,separators=(',',':'))
print('overrides applied')
for a in ('809','1809','709','1708','C1005','C1005P','830','C4003','204','A9011','2015'):
    for L,f,p in allp:
        if art0(p)==a: print(a,f,p['org'])

# ---- набор Hyaluronic MLP (C4015P/C4016P) выведен из ассортимента
d=json.load(open('data3.json'))
for L in d['lines']:
    L['kits']=[k for k in L['kits'] if not any('C4015P' in a or 'C4016P' in a for a in k['arts'])]
    if not L['kits'] and isinstance(L.get('fmt'),dict): L['fmt']['kit']=False
for c in d.get('comps',[]):
    c['items']=[i for i in c['items'] if not i.startswith('kit:C4015')]
json.dump(d,open('data3.json','w'),ensure_ascii=False,separators=(',',':'))
print('kits',sum(len(L['kits']) for L in d['lines']))
