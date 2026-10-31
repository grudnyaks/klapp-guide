import json,re
from glossary import G,CATS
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
