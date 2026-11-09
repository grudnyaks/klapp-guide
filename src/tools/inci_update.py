"""Точечная замена состава INCI у препаратов без пересборки всей базы (4.16).

Запуск из папки src:  python3 tools/inci_update.py            — показать, что изменится
                      python3 tools/inci_update.py --write    — записать data3.json

Для каждого артикула из NEW: inci, it (токен -> компонент), gi (глоссарий по составу),
списки items у компонентов. Новые компоненты получают следующий свободный id и роль
по roles.py; компоненты, которые после замены не встречаются нигде, удаляются.
"""
import json, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from inci_fix import toks, canon, ckey
from inci_helpers import tok_gid
from roles import role_of, NOTES
from glossary import G

GI = {g[0]: g for g in G}
# как в build6.py
SYN = {'AQUA/WATER/EAU':'AQUA (WATER)','WATER (AQUA)':'AQUA (WATER)','WATER':'AQUA (WATER)','AQUA':'AQUA (WATER)',
 'FRAGRANCE (PARFUM)':'PARFUM (FRAGRANCE)','FRAGRANCE PARFUM':'PARFUM (FRAGRANCE)','PARFUM':'PARFUM (FRAGRANCE)','FRAGRANCE':'PARFUM (FRAGRANCE)',
 'CI 77891 (TITANIUM DIOXIDE)':'TITANIUM DIOXIDE (CI 77891)','TITANIUM DIOXIDE':'TITANIUM DIOXIDE (CI 77891)','CI 77891':'TITANIUM DIOXIDE (CI 77891)',
 'BETA-CAROTENE':'BETA-CAROTENE (CI 40800)','CI 40800':'BETA-CAROTENE (CI 40800)','ALCOHOL DENAT':'ALCOHOL DENAT.',
 'BIS-PEG 15-METHYL ETHER DIMETHICONE':'BIS-PEG-15 METHYL ETHER DIMETHICONE','POLYGLYCERYL-3 METHYL-GLUCOSE DISTEARATE':'POLYGLYCERYL-3 METHYLGLUCOSE DISTEARATE',
 'SODIUM CARBOXYMETHYL BETA-GLUCAN':'SODIUM CARBOXYMETHYL BETAGLUCAN','HYDROGENATED COCOGLYCERIDES':'HYDROGENATED COCO-GLYCERIDES',
 'GLYCERYL LINOLEANATE':'GLYCERYL LINOLEATE','SEA WATER':'MARIS AQUA (SEA WATER)'}
SYN['CERATONIA SILIQUA (CAROB) GUM'] = 'CERATONIA SILIQUA (LOCUST BEAN) GUM'

ROLE_OVER = {'HYDROLYZED WHEAT GLUTEN': 'protein'}  # как HYDROLYZED SOY PROTEIN

# Составы с упаковок (фото и видео Сергея, 09.11.2026)
NEW = {
 '1840': "AQUA/WATER/EAU, CAPRYLIC/CAPRIC TRIGLYCERIDE, CETEARYL ALCOHOL, STEARETH-2, PROPYLENE GLYCOL, GLYCOLIC ACID, STEARETH-21, SODIUM HYDROXIDE, DECYL OLEATE, CITRIC ACID, PROPANEDIOL, PRUNUS ARMENIACA (APRICOT) KERNEL OIL, PRUNUS AMYGDALUS DULCIS (SWEET ALMOND) OIL, DIMETHICONE, MALIC ACID, TARTARIC ACID, TOCOPHERYL ACETATE, FRAGRANCE (PARFUM), LACTIC ACID, XANTHAN GUM, PEG-40 CASTOR OIL, GLUCONIC ACID, RETINYL PALMITATE, HELIANTHUS ANNUUS (SUNFLOWER) SEED OIL, SALICYLIC ACID, POTASSIUM SORBATE, SODIUM BENZOATE, SODIUM CETEARYL SULFATE, LECITHIN, ASCORBYL PALMITATE, SODIUM HYALURONATE, TOCOPHEROL, HYDROGENATED PALM GLYCERIDES CITRATE, DISODIUM EDTA, CINNAMYL ALCOHOL, CITRAL, EUGENOL, BENZYL SALICYLATE, COUMARIN, GERANIOL, LINALOOL, CITRONELLOL, HEXYL CINNAMAL, LIMONENE, ALPHA-ISOMETHYL IONONE.",
 '958': "AQUA/WATER/EAU, ISOPROPYL PALMITATE, ISOPROPYL STEARATE, DICAPRYLYL ETHER, PROPYLENE GLYCOL, STEARYL ALCOHOL, PEG-30 GLYCERYL STEARATE, GLYCERYL STEARATE, SORBITOL, PARAFFIN, SIMMONDSIA CHINENSIS (JOJOBA) SEED OIL, GLYCERIN, DIMETHICONE, FRAGRANCE (PARFUM), LECITHIN, GLYCERYL CAPRYLATE, ALCOHOL, SODIUM CARBOMER, PALMITOYL MYRISTYL SERINATE, PHENOXYETHANOL, METHYLPARABEN, SERICIN, HYDROLYZED WHEAT GLUTEN, CITRIC ACID, CERATONIA SILIQUA (CAROB) GUM, SODIUM DEXTRAN SULFATE, TOCOPHEROL, ETHYLHEXYLGLYCERIN, SODIUM HYDROXIDE, ETHYLPARABEN, BUTYLPARABEN, PROPYLPARABEN, POTASSIUM SORBATE, EUGENOL, LINALOOL, CITRONELLOL, HEXYL CINNAMAL, ALPHA-ISOMETHYL IONONE.",
 '957': "AQUA/WATER/EAU, PETROLATUM, CAPRYLIC/CAPRIC TRIGLYCERIDE, CETEARYL ALCOHOL, ISOPROPYL MYRISTATE, CETYL PALMITATE, PROPYLENE GLYCOL, GLYCERIN, CETEARETH-20, LANOLIN ALCOHOL, SODIUM CETEARYL SULFATE, FRAGRANCE (PARFUM), TOCOPHERYL ACETATE, GLYCERYL LINOLEATE, RETINYL PALMITATE, HELIANTHUS ANNUUS (SUNFLOWER) SEED OIL, PHENOXYETHANOL, METHYLPARABEN, SERICIN, HYDROLYZED WHEAT GLUTEN, GLYCERYL LINOLENATE, LACTIC ACID, CITRIC ACID, CERATONIA SILIQUA (CAROB) GUM, SODIUM DEXTRAN SULFATE, DISODIUM PHOSPHATE, ETHYLHEXYLGLYCERIN, ETHYLPARABEN, BUTYLPARABEN, PROPYLPARABEN, POTASSIUM SORBATE, CI 16255 (ACID RED 18), EUGENOL, LINALOOL, CITRONELLOL, HEXYL CINNAMAL, ALPHA-ISOMETHYL IONONE.",
}
NEW['1958'] = NEW['958']  # тот же состав, другой объём (домашний формат)


def key(t):
    c0 = canon(t); c0 = SYN.get(c0, c0); c = SYN.get(c0, None) or ckey(c0)
    if c0 in SYN.values(): c = c0
    return c0, c


def run(d, new, log=print):
    comps = d['comps']
    bykey = {}
    for c in comps:
        bykey.setdefault(key(c['n'])[1], c)
    nid = max(int(c['id'][1:]) for c in comps) + 1
    done = set(); emptied = set()
    for L in d['lines']:
        for f in ('pro', 'home'):
            for p in L[f]:
                if p['art'] not in new: continue
                ref = f + ':' + p['art']
                old = {t[1] for t in p.get('it', []) if isinstance(t, list)}
                tl = toks(new[p['art']])
                it = []
                for t in tl:
                    c0, k = key(t)
                    c = bykey.get(k)
                    if not c:
                        g = tok_gid(t); base = bool(g and GI[g][6].get('base'))
                        r = 'active' if g and not base else ROLE_OVER.get(c0) or role_of(k)
                        c = {'id': 'c' + str(nid), 'n': c0, 'r': r, 'g': g,
                             'note': NOTES.get(c0, ''), 'items': []}
                        nid += 1; comps.append(c); bykey[k] = c
                        log(f'  новый компонент {c["id"]} {c0} ({c["r"]}, {g})')
                    if ref not in c['items']:
                        c['items'] = sorted(c['items'] + [ref])
                    it.append([t, c['id']])
                now = {x[1] for x in it}
                for c in comps:
                    if c['id'] in old - now and ref in c['items']:
                        c['items'] = [x for x in c['items'] if x != ref]
                        if not c['items']: emptied.add(c['id'])
                        log(f'  {ref}: убран {c["n"]}')
                for c in comps:
                    if c['id'] in now - old: log(f'  {ref}: добавлен {c["n"]}')
                p['inci'] = new[p['art']]; p['it'] = it
                p['gi'] = sorted(set(g for g in (tok_gid(t) for t in tl) if g))
                done.add(p['art'])
    gone = [c for c in comps if c['id'] in emptied and not c['items']]
    for c in gone: log(f'  компонент больше не встречается — удалён: {c["n"]}')
    d['comps'] = [c for c in comps if c not in gone]
    missing = set(new) - done
    if missing: raise SystemExit('нет препаратов: ' + ', '.join(sorted(missing)))
    return d


if __name__ == '__main__':
    d = json.load(open('data3.json', encoding='utf-8'))
    run(d, NEW)
    if '--write' in sys.argv:
        open('data3.json', 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1))
        print('data3.json записан')
