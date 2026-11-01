"""Шрифты по брендбуку в pptx, как в приложении: Jost Light (300) вместо Jost Regular, у Roboto Mono — сжатие −0,045 em,
оба шрифта встроены в файл (ppt/fonts/*.fntdata — Embedded OpenType без сжатия), чтобы презентация выглядела одинаково
на любом компьютере с PowerPoint. Шрифты — из приложения (src/fonts, woff2 → TTF, см. README).
python3 fonts46.py IN.pptx OUT.pptx [папка_с_TTF]"""
import os, re, struct, sys, zipfile
from fontTools.ttLib import TTFont

src, dst = sys.argv[1], sys.argv[2]
FD = next((a for a in sys.argv[3:] if not a.startswith('--')), os.path.expanduser('~/.fonts'))
LIGHT = '--light' in sys.argv
EMBED = [('Jost Light' if LIGHT else 'Jost', FD + ('/Jost-300.ttf' if LIGHT else '/Jost-400.ttf')), ('Roboto Mono', FD + '/RobotoMono-400.ttf')] if '--embed' in sys.argv else []
# --embed: встроить шрифты (EOT по спецификации; в LibreOffice проверить нельзя — не проверено в PowerPoint)


def eot(path):
    """Embedded OpenType 0x00020001, без сжатия и XOR — формат .fntdata, который читает PowerPoint."""
    data = open(path, 'rb').read(); f = TTFont(path); os2 = f['OS/2']; head = f['head']
    nm = lambda i: next((str(r) for r in f['name'].names if r.nameID == i and r.platformID == 3), '')
    def s(t): b = t.encode('utf-16-le'); return struct.pack('<H', len(b)) + b
    names = b''.join(struct.pack('<H', 0) + s(t) for t in (nm(1), nm(2), nm(5), nm(4))) + struct.pack('<HH', 0, 0)
    pan = os2.panose
    hdr = struct.pack('<LLLL', 0, len(data), 0x00020001, 0)
    hdr += bytes([pan.bFamilyType, pan.bSerifStyle, pan.bWeight, pan.bProportion, pan.bContrast, pan.bStrokeVariation,
                  pan.bArmStyle, pan.bLetterForm, pan.bMidline, pan.bXHeight])
    hdr += struct.pack('<BBLHH', 1, 0, os2.usWeightClass, os2.fsType, 0x504C)
    hdr += struct.pack('<LLLL', os2.ulUnicodeRange1, os2.ulUnicodeRange2, os2.ulUnicodeRange3, os2.ulUnicodeRange4)
    hdr += struct.pack('<LL', getattr(os2, 'ulCodePageRange1', 0), getattr(os2, 'ulCodePageRange2', 0))
    hdr += struct.pack('<L', head.checkSumAdjustment) + b'\0' * 16
    out = hdr + names + data
    return struct.pack('<L', len(out)) + out[4:]


def fix_runs(x):
    if LIGHT: x = re.sub(r'typeface="Jost"', 'typeface="Jost Light"', x)   # --light; с 4.8 по умолчанию Jost Regular (Light плохо читается на слайдах)
    # «≈» нет в фирменных шрифтах — без подмены чужим шрифтом
    x = x.replace('>≈300<', '>~300<').replace('≈ 30 дней', 'около 30 дней').replace('около трёхсот', 'около трёхсот')
    # Roboto Mono без сжатия → spc = −0,045 × кегль (в сотых пункта)
    def rpr(m):
        tag = m.group(0)
        if 'typeface="Roboto Mono"' not in tag or ' spc=' in tag.split('>')[0]: return tag
        sz = re.search(r'\bsz="(\d+)"', tag.split('>')[0]); sz = int(sz.group(1)) if sz else 1200
        return re.sub(r'^<a:(rPr|defRPr|endParaRPr)\b', lambda k: f'<a:{k.group(1)} spc="{round(-0.045 * sz)}"', tag, count=1)
    return re.sub(r'<a:(?:rPr|defRPr|endParaRPr)\b[^>]*?(?:/>|>.*?</a:(?:rPr|defRPr|endParaRPr)>)', rpr, x, flags=re.S)


zin = zipfile.ZipFile(src); zout = zipfile.ZipFile(dst + '.tmp', 'w', zipfile.ZIP_DEFLATED)
n_spc = 0
for it in zin.infolist():
    b = zin.read(it.filename)
    fn = it.filename
    if re.match(r'ppt/(slides|slideLayouts|slideMasters|notesSlides|notesMasters|theme)/[^/]+\.xml$', fn) or fn == 'ppt/presentation.xml':
        x = b.decode('utf-8'); before = x.count(' spc='); x = fix_runs(x); n_spc += x.count(' spc=') - before
        if fn == 'ppt/presentation.xml' and EMBED:
            x = re.sub(r'<p:embeddedFontLst>.*?</p:embeddedFontLst>', '', x, flags=re.S)
            lst = '<p:embeddedFontLst>' + ''.join(
                f'<p:embeddedFont><p:font typeface="{t}" pitchFamily="{50 if "Mono" in t else 2}" charset="0"/><p:regular r:id="rIdKF{i}"/></p:embeddedFont>'
                for i, (t, _) in enumerate(EMBED, 1)) + '</p:embeddedFontLst>'
            x = re.sub(r'(<p:notesSz\b[^>]*/>)', r'\1' + lst, x, count=1)
            if 'embedTrueTypeFonts' not in x: x = x.replace('<p:presentation ', '<p:presentation embedTrueTypeFonts="1" ', 1)
        b = x.encode('utf-8')
    elif fn == 'ppt/_rels/presentation.xml.rels' and EMBED:
        x = b.decode('utf-8'); x = re.sub(r'<Relationship Id="rIdKF\d+"[^>]*/>', '', x)
        x = x.replace('</Relationships>', ''.join(
            f'<Relationship Id="rIdKF{i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/font" Target="fonts/klapp{i}.fntdata"/>'
            for i in range(1, len(EMBED) + 1)) + '</Relationships>'); b = x.encode('utf-8')
    elif fn == '[Content_Types].xml' and EMBED:
        x = b.decode('utf-8')
        if 'Extension="fntdata"' not in x:
            x = x.replace('<Default ', '<Default Extension="fntdata" ContentType="application/x-fontdata"/><Default ', 1)
        b = x.encode('utf-8')
    elif fn.startswith('ppt/fonts/klapp'): continue
    zout.writestr(it, b)
for i, (_, p) in enumerate(EMBED, 1): zout.writestr(f'ppt/fonts/klapp{i}.fntdata', eot(p))
zout.close(); os.replace(dst + '.tmp', dst)
print('сжатие добавлено:', n_spc, '· встроено:', ', '.join(t for t, _ in EMBED) or 'нет')
