import json,re,collections
from glossary import G,CATS
def nrm(s):
    s=s.lower().replace('ё','е')
    # cyrillic lookalikes to latin for vitamin letters
    s=re.sub(r'(?<=\s)([асе])(?=\b|,|\s|$)',lambda m:{'а':'a','с':'c','е':'e'}[m.group(1)],s)
    return s
def map_name(n):
    s=nrm(n); out=[]
    for g in G:
        if g[3] and re.search(g[3],s): out.append(g[0])
    # vitamin letters
    if 'витамин' in s:
        letters=set(re.findall(r'\b([ace])\b',s.split('витамин',1)[1].split(',')[0] if False else s))
        for L,gid in (('a','retpalm'),('c','vitc'),('e','vite')):
            if L in letters and gid not in out: out.append(gid)
        for L,gid in (('a','retpalm'),('c','vitc'),('e','vite')):
            if gid in out and L not in letters and not re.search(r'ретинола пальмитат|аскорбин|токоферол',s): out.remove(gid)
    if 'матрикин' in s and 'matrikines' in out:
        out=[x for x in out if x not in('pt1','pt7')] if s.strip()=='матрикины' else [x for x in out if x!='matrikines']
    return out
if __name__=='__main__':
    d=json.load(open('data.json'))
    names=collections.Counter()
    for L in d['lines']:
        for f in ('pro','home'):
            for p in L[f]:
                for a in p['actives']: names[a['n']]+=1
        for k in L['kits']:
            for s in k['steps']:
                for a in s['actives']: names[a]+=1
    for n in sorted(names):
        m=map_name(n); print(('!! ' if not m else '   ')+n,'->',m)
