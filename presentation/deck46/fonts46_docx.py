"""Шрифты по брендбуку в docx: Jost → Jost Light (как в приложении), оба шрифта встроены (word/fonts/*.odttf —
обфускация по ECMA-376: первые 32 байта XOR с ключом-GUID). python3 fonts46_docx.py IN.docx OUT.docx [папка_с_TTF]"""
import os, re, sys, uuid, zipfile

src, dst = sys.argv[1], sys.argv[2]
FD = next((a for a in sys.argv[3:] if not a.startswith('--')), os.path.expanduser('~/.fonts'))
EMBED = [('Jost Light', FD + '/Jost-300.ttf', 'swiss', 'variable'), ('Roboto Mono', FD + '/RobotoMono-400.ttf', 'modern', 'fixed')] if '--embed' in sys.argv else []
# --embed: встроить шрифты (odttf по ECMA-376; в LibreOffice этой среды не проверено)


def odttf(path, key):
    d = bytearray(open(path, 'rb').read()); g = bytes.fromhex(key.strip('{}').replace('-', ''))
    for i in range(32): d[i] ^= g[15 - (i % 16)]
    return bytes(d)


keys = ['{' + str(uuid.uuid5(uuid.NAMESPACE_DNS, 'klapp-' + n)).upper() + '}' for n, *_ in EMBED]
zin = zipfile.ZipFile(src); zout = zipfile.ZipFile(dst + '.tmp', 'w', zipfile.ZIP_DEFLATED)
names = zin.namelist()
for it in zin.infolist():
    fn = it.filename; b = zin.read(fn)
    if fn.startswith('word/fonts/klapp'): continue
    if fn in ('word/document.xml', 'word/styles.xml', 'word/numbering.xml', 'word/theme/theme1.xml') or re.match(r'word/(header|footer)\d*\.xml', fn):
        x = b.decode('utf-8')
        if '--light' in sys.argv:
            x = re.sub(r'(w:(?:ascii|hAnsi|cs|eastAsia))="Jost"', r'\1="Jost Light"', x)
            x = x.replace('typeface="Jost"', 'typeface="Jost Light"')
        b = x.encode('utf-8')
    elif fn == 'word/fontTable.xml' and EMBED:
        x = b.decode('utf-8')
        for n, *_ in EMBED: x = re.sub(r'<w:font w:name="%s">.*?</w:font>' % re.escape(n), '', x, flags=re.S)
        add = ''.join(f'<w:font w:name="{n}"><w:charset w:val="CC"/><w:family w:val="{fam}"/><w:pitch w:val="{pit}"/>'
                      f'<w:embedRegular r:id="rIdKF{i}" w:fontKey="{keys[i - 1]}"/></w:font>' for i, (n, _, fam, pit) in enumerate(EMBED, 1))
        x = x.replace('</w:fonts>', add + '</w:fonts>')
        if 'xmlns:r=' not in x.split('>', 2)[1]:
            x = re.sub(r'<w:fonts\b', '<w:fonts xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"', x, count=1)
        b = x.encode('utf-8')
    elif fn == 'word/settings.xml' and EMBED:
        x = b.decode('utf-8')
        if '<w:embedTrueTypeFonts' not in x: x = re.sub(r'(<w:settings\b[^>]*>)', r'\1<w:embedTrueTypeFonts/>', x, count=1)
        b = x.encode('utf-8')
    elif fn == '[Content_Types].xml' and EMBED:
        x = b.decode('utf-8')
        if 'Extension="odttf"' not in x:
            x = x.replace('<Default ', '<Default Extension="odttf" ContentType="application/vnd.openxmlformats-officedocument.obfuscatedFont"/><Default ', 1)
        b = x.encode('utf-8')
    elif fn == 'word/_rels/fontTable.xml.rels' and EMBED: continue
    zout.writestr(it, b)
if EMBED:
    rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    if 'word/_rels/fontTable.xml.rels' in names:
        old = zin.read('word/_rels/fontTable.xml.rels').decode('utf-8')
        rels = re.sub(r'<Relationship Id="rIdKF\d+"[^>]*/>', '', old).replace('</Relationships>', '')
        rels = re.sub(r'(<Relationships\b[^>]*?)\s*/>', r'\1>', rels)   # пустой самозакрытый список
    rels += ''.join(f'<Relationship Id="rIdKF{i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/font" Target="fonts/klapp{i}.odttf"/>'
                    for i in range(1, len(EMBED) + 1)) + '</Relationships>'
    zout.writestr('word/_rels/fontTable.xml.rels', rels)
    for i, (_, p, *_r) in enumerate(EMBED, 1): zout.writestr(f'word/fonts/klapp{i}.odttf', odttf(p, keys[i - 1]))
zout.close(); os.replace(dst + '.tmp', dst); print('встроено:', ', '.join(n for n, *_ in EMBED) or 'нет')
