"""KLAPP Гид: презентация 4.4 → 4.6 (python-pptx). Вход: /tmp/deck46/KLAPP_Gid_v4_4_prezentaciya.pptx,
экраны в рамках — /tmp/deck46/mock/ (shots46.py → mock46.py). Выход: /tmp/deck46/KLAPP_Gid_v4_6_prezentaciya.pptx (50 слайдов)."""
import copy, io
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from PIL import Image

D = '/tmp/deck46/'
P = Presentation(D + 'KLAPP_Gid_v4_4_prezentaciya.pptx')
RED = RGBColor(0xFF, 0x44, 0x38); INK = RGBColor(0x11, 0x11, 0x11); WH = RGBColor(0xFF, 0xFF, 0xFF)
MUT = RGBColor(0x6B, 0x6B, 0x66); GRY = RGBColor(0xB5, 0xB5, 0xB0); GOLD = RGBColor(0xF2, 0xC1, 0x4E)
L = {l.name: l for l in P.slide_layouts}
S = list(P.slides)
snum = [sh for sh in S[6].shapes if sh.name.startswith('Slide Number')][0]._element


def tb(s, x, y, w, h, runs, anchor='t', align=None):
    t = s.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h)); tf = t.text_frame; tf.word_wrap = True
    for m in ('margin_left', 'margin_right', 'margin_top', 'margin_bottom'): setattr(tf, m, 0)
    tf.vertical_anchor = {'t': MSO_ANCHOR.TOP, 'm': MSO_ANCHOR.MIDDLE, 'b': MSO_ANCHOR.BOTTOM}[anchor]
    for i, para in enumerate(runs):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        if align == 'c': p.alignment = PP_ALIGN.CENTER
        for txt, sz, col, font in para:
            r = p.add_run(); r.text = txt; f = r.font; f.size = Pt(sz); f.color.rgb = col; f.name = font or 'Jost'; f.bold = False
            if font == 'Roboto Mono': r._r.get_or_add_rPr().set('spc', str(int(-0.045 * sz * 100)))
    return t


def sq(s, x, y, c=RED):
    r = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(x), Inches(y), Inches(0.11), Inches(0.11))
    r.fill.solid(); r.fill.fore_color.rgb = c; r.line.fill.background(); r.shadow.inherit = False


def pic(s, src, x, y, h, name):
    im = Image.open(src) if isinstance(src, str) else src
    w = h * im.width / im.height
    if not isinstance(src, str):
        b = io.BytesIO(); im.save(b, 'PNG'); b.seek(0); src = b
    p = s.shapes.add_picture(src, Inches(x), Inches(y), Inches(w), Inches(h)); p.name = name; return p


def find(txt):
    for s in P.slides:
        for sh in s.shapes:
            if sh.has_text_frame and sh.text_frame.text.strip() == txt: return s


def set_par(sh, i, txt):
    p = sh.text_frame.paragraphs[i]; p.runs[0].text = txt
    for r in p.runs[1:]: r.text = ''


# ================= новый слайд: секретная игра (после «Секретные награды») =================
g = P.slides.add_slide(L['DARK'])
for ph in g.placeholders:
    idx = ph.placeholder_format.idx
    txt = 'СЕКРЕТНАЯ ИГРА · НОВОЕ В 4.6' if idx == 101 else 'Путь к Exo|Gen: 15 линий KLAPP в одной игре' if idx == 102 else None
    if txt is None: continue
    ph.text_frame.text = txt; r = ph.text_frame.paragraphs[0].runs[0]; f = r.font; f.bold = False
    if idx == 101: f.name = 'Roboto Mono'; f.size = Pt(12); f.color.rgb = RED; r._r.get_or_add_rPr().set('spc', str(int(-0.045 * 12 * 100)))
    else: f.size = Pt(32); f.color.rgb = WH; f.name = 'Jost'
g.shapes._spTree.append(copy.deepcopy(snum))
g.notes_slide.notes_text_frame.text = (
    'Новое в 4.6 — ещё один секрет, на этот раз игра. Где вход — не говорите: найти его — часть удовольствия. '
    'Механика знакома всем по играм с ягодами и фруктами: препараты падают в стакан, два одинаковых сливаются в следующий. '
    'Только вместо ягод — пятнадцать линий KLAPP, от Clean & Active до Exo|Gen. Каждая новая ступень показывает линию и препарат: '
    'косметолог играет и запоминает ассортимент. Кто дойдёт до Exo|Gen, получает третью секретную награду — Золотого Герхарда. '
    'И это повод поговорить о приложении: «А ты уже нашла игру?»')
items = [('Вход спрятан', 'найти его — часть удовольствия'),
         ('Два одинаковых — следующий', 'препараты падают в стакан и сливаются, как ягоды в известных играх'),
         ('15 ступеней — 15 линий', 'от Clean & Active до Exo|Gen; каждая новая ступень — линия и препарат'),
         ('Золотой Герхард', 'третья секретная награда — за первый Exo|Gen')]
for i, (a, b) in enumerate(items):
    y = 1.95 + i * 0.82; sq(g, 0.6, y + 0.09)
    tb(g, 0.88, y, 3.97, 0.78, [[(a, 15, WH, 'Jost')], [(b, 13, GRY, 'Jost')]])
cardsrc = [sh for sh in S[32].shapes if sh.name == 'Карточка'][0]._element          # тёмная карточка со слайда «Секретные награды»
g.shapes._spTree.append(copy.deepcopy(cardsrc)); c = g.shapes[-1]
c.left, c.top, c.width, c.height = Inches(0.6), Inches(5.45), Inches(4.25), Inches(1.2)
tb(g, 0.85, 5.6, 3.85, 0.95, [[('Повод для разговора. ', 13, WH, 'Jost'), ('«А ты уже нашла игру?» — косметологи сами рассказывают о приложении друг другу', 13, GRY, 'Jost')]], anchor='m')
# золотое свечение за праздничным экраном — из красного свечения слайда 33
glow = Image.open(io.BytesIO([sh for sh in S[32].shapes if sh.name == 'Image 1'][0].image.blob)).convert('RGBA')
r_, g_, b_, a_ = glow.split(); lum = Image.merge('RGB', (r_, g_, b_)).convert('L')
gold = Image.merge('RGBA', (lum.point(lambda v: min(255, int(v * 1.0 + 40))), lum.point(lambda v: int(v * .76)), lum.point(lambda v: int(v * .25)), a_))
pic(g, gold, 9.0, 1.2, 4.8, 'Свечение золото')
pic(g, D + 'mock/gm_chain.png', 7.92, 2.45, 4.4, 'Экран цепочка')
pic(g, D + 'mock/gm_play.png', 5.29, 1.7, 5.3, 'Экран игра')
pic(g, D + 'mock/gm_gold.png', 10.09, 1.7, 5.3, 'Экран Золотой Герхард')

lst = P.slides._sldIdLst; ids = list(lst); new_id = ids[-1]
lst.remove(new_id); lst.insert(33, new_id)                                           # 34-м слайдом

# ================= «Версия 4»: строка 4.6 =================
h2 = find('Версия 4: из приложения — в платформу')
boxes = [sh for sh in h2.shapes if sh.shape_type == 17 and sh.left < Inches(7.5)]
for k, sh in enumerate(boxes): sh.top = Inches(1.95 + (k // 2) * 0.8)
for k, txt in ((0, '4.6'), (1, None)):
    e = copy.deepcopy(boxes[8 + k]._element); h2.shapes._spTree.append(e); sh = h2.shapes[-1]; sh.top = Inches(1.95 + 5 * 0.8)
    if txt: set_par(sh, 0, txt)
    else: set_par(sh, 0, 'Секрет для любопытных'); set_par(sh, 1, 'игра «Путь к Exo|Gen» и награда «Золотой Герхард»')
tf = h2.notes_slide.notes_text_frame; tf.text = tf.text.rstrip() + ' И 4.6 — маленький секрет для самых любопытных: о нём в блоке маркетинга.'

# ================= «Следующий шаг»: продукт готов к запуску =================
st = find('Предлагаем пилот на один месяц')
for sh in st.shapes:
    if not sh.has_text_frame: continue
    t = sh.text_frame.text
    if t == 'Предлагаем пилот на один месяц': set_par(sh, 0, 'Продукт готов — запускаем с пилота на один месяц')
    elif t.startswith('Запуск'): set_par(sh, 1, 'всем клиентам-косметологам: Android и iPhone — по ссылке от менеджера')
    elif t.startswith('1 · запуск пилота'):
        p = sh.text_frame.paragraphs[0]; full = ''.join(r.text for r in p.runs)
        for r in p.runs:
            if 'публикация в магазинах приложений' in r.text: r.text = r.text.replace('публикация в магазинах приложений', 'запуск для всех клиентов по итогам пилота')
        assert 'запуск для всех клиентов' in ''.join(r.text for r in p.runs), full
st.notes_slide.notes_text_frame.text = ('Конкретная просьба. Продукт готов к запуску — магазины приложений для этого не нужны: Android и iPhone '
                                        'ставятся по ссылке от менеджера. Три решения. Цифры в пилоте — предложение, их можно поменять. '
                                        'Главное — назначить ответственных и дату старта.')

# ================= версия на слайдах, в подвалах и заметках =================
REP = [('Версия 4.4', 'Версия 4.6'), ('KLAPP Гид 4.4', 'KLAPP Гид 4.6')]
def fix(tf):
    for p in tf.paragraphs:
        for r in p.runs:
            for a, b in REP:
                if a in r.text: r.text = r.text.replace(a, b)
for s in P.slides:
    for sh in s.shapes:
        if sh.has_text_frame: fix(sh.text_frame)
for lay in P.slide_layouts:
    for sh in lay.shapes:
        if sh.has_text_frame: fix(sh.text_frame)
for s, a, b in ((find('Вот же оно.'), 'версии 4.4', 'версии 4.6'), (find('Работает уже сейчас'), 'версии 4.4', 'версии 4.6')):
    tf = s.notes_slide.notes_text_frame; tf.text = tf.text.replace(a, b)
fin = list(P.slides)[-1]; tf = fin.notes_slide.notes_text_frame
tf.text = tf.text.replace('шпаргалка и заказ — 5 минут.', 'шпаргалка и заказ — около 9 минут, в конце — секрет.')

for s in P.slides:
    for e in s._element.iter():
        if e.get('b') == '1': e.set('b', '0')
print('слайдов:', len(P.slides))
P.save(D + 'KLAPP_Gid_v4_6_prezentaciya.pptx')
