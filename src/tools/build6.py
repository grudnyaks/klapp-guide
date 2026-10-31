import json,re,collections
from glossary import G
from inci_fix import canon,ckey
from roles import role_of,ROLES,NOTES
GI={g[0]:g for g in G}
d=json.load(open('data3.json'))
def gid_of(t):
    T=t.upper()
    for g in G:
        for rx in g[4]:
            if re.search(rx,T): return g[0]
    return None
SYN={'AQUA/WATER/EAU':'AQUA (WATER)','WATER (AQUA)':'AQUA (WATER)','WATER':'AQUA (WATER)','AQUA':'AQUA (WATER)',
 'FRAGRANCE (PARFUM)':'PARFUM (FRAGRANCE)','FRAGRANCE PARFUM':'PARFUM (FRAGRANCE)','PARFUM':'PARFUM (FRAGRANCE)','FRAGRANCE':'PARFUM (FRAGRANCE)',
 'CI 77891 (TITANIUM DIOXIDE)':'TITANIUM DIOXIDE (CI 77891)','TITANIUM DIOXIDE':'TITANIUM DIOXIDE (CI 77891)','CI 77891':'TITANIUM DIOXIDE (CI 77891)',
 'BETA-CAROTENE':'BETA-CAROTENE (CI 40800)','CI 40800':'BETA-CAROTENE (CI 40800)','ALCOHOL DENAT':'ALCOHOL DENAT.',
 'BIS-PEG 15-METHYL ETHER DIMETHICONE':'BIS-PEG-15 METHYL ETHER DIMETHICONE','POLYGLYCERYL-3 METHYL-GLUCOSE DISTEARATE':'POLYGLYCERYL-3 METHYLGLUCOSE DISTEARATE',
 'SODIUM CARBOXYMETHYL BETA-GLUCAN':'SODIUM CARBOXYMETHYL BETAGLUCAN','HYDROGENATED COCOGLYCERIDES':'HYDROGENATED COCO-GLYCERIDES',
 'GLYCERYL LINOLEANATE':'GLYCERYL LINOLEATE','SEA WATER':'MARIS AQUA (SEA WATER)'}
comps={}; order=[]
def cid(t):
    c0=canon(t); c0=SYN.get(c0,c0); c=SYN.get(c0,None) or ckey(c0)
    if c0 in SYN.values(): c=c0
    if c in comps and len(c0)>len(comps[c]['n']) and c0 not in SYN.values(): comps[c]['n']=c0
    if c not in comps:
        g=gid_of(c); base=bool(g and GI[g][6].get('base'))
        r=role_of(c)
        if g and not base: role='active'
        else: role=r
        comps[c]={'id':'c'+str(len(comps)),'n':c0,'r':role,'g':g,'items':set()}
    return comps[c]
def pack(lst,item):
    out=[]
    for t in lst:
        txt=t if isinstance(t,str) else t[0]
        c=cid(txt); c['items'].add(item)
        out.append([txt,c['id']])
    return out
for L in d['lines']:
    for f in ('pro','home'):
        for p in L[f]:
            if 'it' in p: p['it']=pack(p['it'],f+':'+p['art'])
    for k in L['kits']:
        kid='kit:'+k['arts'][0].replace('арт.','').split('·')[0].strip().split(' ')[0]
        for st in k['steps']:
            if 'it' in st: st['it']=pack(st['it'],kid)
        if 'cit' in k: k['cit']=[pack(x,kid) for x in k['cit']]
oth=[c['n'] for c in comps.values() if c['r']=='other']
print('components',len(comps),collections.Counter(c['r'] for c in comps.values()))
print('OTHER:',oth)
used=set()
for L in d['lines']:
    for f in ('pro','home'):
        for p in L[f]:
            for x in p['actives']: used.update(x['g'])
    for k in L['kits']:
        for st in k['steps']:
            for x in st['actives']: used.update(x.get('g',[]))
used.update(c['g'] for c in comps.values() if c['g'])
for g0 in d['gloss']: used.update(g0.get('comp',[]))
d['gloss']=[g0 for g0 in d['gloss'] if g0['id'] in used]
print('gloss',len(d['gloss']))
d['comps']=[{'id':c['id'],'n':c['n'],'r':c['r'],'g':c['g'],'note':NOTES.get(c['n'],''),'items':sorted(c['items'])} for c in comps.values()]
d['roles']={k:{'n':v[0],'d':v[1]} for k,v in ROLES.items()}
d['roles']['active']={'n':'Активный ингредиент','d':'Компонент, который отвечает за основной эффект препарата. Подробнее — в статье глоссария.'}
json.dump(d,open('data3.json','w'),ensure_ascii=False,separators=(',',':'))
