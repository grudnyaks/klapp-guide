import json,re,pandas as pd
from inci_fix import fix_text,toks as itoks
from glossary import G,CATS
from gmap import map_name
d=json.load(open('data.json'))
# ---- text fixes
FIX=[('кончикамип альцев','кончиками пальцев'),('выполнитьмануальную','выполнить мануальную'),('Выдержать15','Выдержать 15'),('выдержать15','выдержать 15'),
     ('движениямидо полного впитыва Допустимо','движениями до полного впитывания. Допустимо'),('движениямидо','движениями до')]
def fixs(s):
    for a,b in FIX: s=s.replace(a,b)
    s=re.sub(r'(\d)\s*–\s*(\d)',r'\1–\2',s)
    return s
def walk(o):
    if isinstance(o,str): return fixs(o)
    if isinstance(o,list): return [walk(x) for x in o]
    if isinstance(o,dict): return {k:walk(v) for k,v in o.items()}
    return o
d=walk(d)
for L in d['lines']:
    for k in L['kits']:
        for s in k['steps']:
            a=[x for x in s['actives'] if x not in('.','ания.')]
            out=[]
            for x in a:
                if x=='водорослей' and out: out[-1]+=' водорослей'; continue
                if x=='7' and out and out[-1].endswith('-'): out[-1]+='7'; continue
                out.append(x)
            s['actives']=out
# ---- INCI
df=pd.read_pickle('/tmp/klapp.pkl')
SPEC={str(a).strip():str(i).strip() for a,i in zip(df.art,df.inci) if pd.notna(i) and str(i).strip() and str(i).strip()!='nan'}
PG=json.load(open('inci_pg.json'))
EX=json.load(open('inci_extra.json'))
def clean_inci(s):
    s=fix_text(s); parts=itoks(s); s=', '.join(parts)
    return s if s.endswith('.') else s+'.'
def _old_clean_inci(s):
    s=re.sub(r'\s+',' ',s).strip().rstrip(',').strip()
    s=re.sub(r'\.\s+(?=[A-Z])',', ',s)
    parts=[x.strip() for x in re.split(r',(?![^()]*\))(?!\d)',s) if x.strip()]
    s=', '.join(parts)
    if not s.endswith('.'): s+='.'
    return s
src_count={'ex':0,'spec':0,'pg':0,'none':0}; missing=[]
for L in d['lines']:
    for f in ('pro','home'):
        for p in L[f]:
            arts=[x for x in re.split(r'[ /]+',p['art']) if x]
            cands=[('ex',a) for a in arts]
            for a in arts:
                if f=='pro': cands+= [('spec',a),('spec',a[:-1] if a.endswith('P') else a+'P'),('pg',a)]
                else: cands+= [('spec',a),('spec',a+'P'),('pg',a+'P')]
            got=None
            for srcn,a in cands:
                src={'spec':SPEC,'pg':PG,'ex':EX}[srcn]
                if a in src: got=(srcn,src[a]); break
            if got:
                p['inci']=clean_inci(got[1]); src_count[got[0]]+=1
            else:
                src_count['none']+=1; missing.append((L['name'],p['art'],p['name']))
print(src_count); print('NO INCI:',missing)
# ---- исправления карточек по первоисточникам
for L in d['lines']:
    for p in L['pro']:
        if p['art']=='110':
            for x in p['actives']:
                if x['n']=='Витамин E': x['n']='Экстракт фукуса'
        if p['art']=='830' and 'inci' in p: p['inci']=p['inci'].replace('METHYL LACTATE','MENTHYL LACTATE')
        if p['art']=='957':
            p['actives']=[x for x in p['actives'] if x['n']!='Протеин зародышей пшеницы']
            for x in p['actives']:
                if x['n']=='Витамины A и E': x['n']='Витамин A (ретинола пальмитат)'
            p['actives'].append({'n':'Масло семян подсолнечника','t':'Линолевая кислота и витамин E: питает, восстанавливает барьер'})
    for p in L['home']+L['pro']:
        if p['art']=='A9101':
            for x in p['actives']:
                if x['n']=='Масла виноградной косточки, ши': x['n']='Масла шиповника и ши'
        if p['art']=='Y6001':
            for x in p['actives']:
                if x['n']=='Масла рапса и тутового дерева': x['n']='Масла рапса и тунгового дерева'
        if p['art']=='1191':
            for x in p['actives']:
                if x['n']=='Камедь сенегальской акации': x['n']='Камедь акации сейал'
        if L['name']=='Ultimate Skincare' and p in L['home'] and p.get('vol','').startswith('2 ×'): p['vol']='30 мл'
        if p['art']=='Y6001': p['actives']=[x for x in p['actives'] if x['n']!='Минеральный шиммер']
        if p['art']=='1514':
            for x in p['actives']:
                if x['n'].startswith('Гидролаты банана'): x['n']='Гидролаты и экстракты: банан, гранат, смородина, киви'
        if p['art']=='4308':
            new=[]
            for x in p['actives']:
                if x['n'].startswith('Matrixyl'): new.append({'n':'Argireline','t':'Ботулоподобный пептид: уменьшает мимические морщины'})
                elif x['n'].startswith('MVP'): new.append({'n':'Rigin','t':'Матрикин: меньше хронического воспаления, выше упругость'})
                else: new.append(x)
            p['actives']=new
        if p['art'] in ('958','1958'):
            names=[x['n'] for x in p['actives']]
            if 'Сорбитол' not in names: p['actives'].insert(0,{'n':'Сорбитол','t':'Удерживает влагу, смягчает кожу'})
            if 'Витамин E' not in names: p['actives'].append({'n':'Витамин E','t':'Антиоксидант, защищает липиды барьера'})
# ---- map card actives
for L in d['lines']:
    for f in ('pro','home'):
        for p in L[f]:
            for a in p['actives']: a['g']=map_name(a['n'])
    for k in L['kits']:
        for s in k['steps']:
            s['actives']=[{'n':x,'g':map_name(x)} for x in s['actives']]
json.dump(d,open('data2.json','w'),ensure_ascii=False,separators=(',',':'))
