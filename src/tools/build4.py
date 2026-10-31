import json,re
from inci_helpers import toks,tok_gid
d=json.load(open('data3.json')); segs=json.load(open('kit_inci_raw.json'))
NAMES={('507',1):'Концентрат с чёрной икрой',('710',1):'Концентрат с коллагеном',('307',0):'Интенсивно очищающая маска',('225',2):'Пробуждающий концентрат'}
from inci_fix import fix_text
def clean(s):
    s=fix_text(s.replace('Aaqua','Aqua').replace('Dimethiconeб','Dimethicone,'))
    return s if s.endswith('.') else s+'.'
def _old_clean(s):
    s=s.replace('Aaqua','Aqua').replace('Dimethiconeб','Dimethicone,').replace(',,',',').replace('Aqua/Water/Eau.','Aqua/Water/Eau,')
    s=re.sub(r',(?=\S)',', ',s); s=re.sub(r'(?<=[a-z])(?=Aqua)',' ',s)
    s=re.sub(r'\s+',' ',s).strip().rstrip(',').strip()
    s=s.upper()
    if not s.endswith('.'): s+='.'
    return s
cnt=0
for L in d['lines']:
    for k in L['kits']:
        a=k['arts'][0].replace('арт.','').split('·')[0].strip()
        key=[x for x in segs if x.split('/')[0] in (a,a+'P') or a in x.split('/')][0]
        bl=[clean(b) for b in segs[key]]
        if a=='660': bl=[bl[1],bl[0]]+bl[2:]
        for i,s in enumerate(k['steps']):
            if (a,i) in NAMES and not s['name'].strip(): s['name']=NAMES[(a,i)]
        def pack(inci):
            tl=toks(inci); tg=[tok_gid(t) for t in tl]
            return [[t,g] if g else t for t,g in zip(tl,tg)], [x for x in tg if x]
        gi=set(); cis=[]
        for b in bl:
            it,g=pack(b); cis.append(it); gi|=set(g); cnt+=1
        if k['steps']:
            for s,it in zip(k['steps'],cis): s['it']=it
        else:
            k['cit']=cis
        k['gi']=sorted(gi)
json.dump(d,open('data3.json','w'),ensure_ascii=False,separators=(',',':'))
print('kit INCI blocks',cnt)
for L in d['lines']:
    for k in L['kits']:
        if k['arts'][0].startswith('арт. 834'): print(k['steps'][1]['it'][:8])
