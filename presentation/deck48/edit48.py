"""KLAPP Гид: презентация 4.6 → 4.8 (python-pptx). Вход: /tmp/deck46/KLAPP_Gid_v4_6_prezentaciya.pptx (результат deck46/edit46.py),
экраны в рамках — /tmp/deck48/mock/ (shots48.py → deck46/mock46.py). Выход: /tmp/deck48/KLAPP_Gid_v4_8_prezentaciya.pptx (50 слайдов).
Затем: deck46/fonts46.py (без --light: Jost Regular, «≈» → «~»)."""
import copy
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import MSO_ANCHOR
from PIL import Image

P = Presentation('/tmp/deck46/KLAPP_Gid_v4_6_prezentaciya.pptx'); M = '/tmp/deck48/mock/'
RED = RGBColor(0xFF, 0x44, 0x38); INK = RGBColor(0x11, 0x11, 0x11); WH = RGBColor(0xFF, 0xFF, 0xFF)
MUT = RGBColor(0x6B, 0x6B, 0x66); GRY = RGBColor(0xB5, 0xB5, 0xB0); SOFT = RGBColor(0xF3, 0xF3, 0xF1)
S = list(P.slides)


def find(txt):
    for s in P.slides:
        for sh in s.shapes:
            if sh.has_text_frame and sh.text_frame.text.strip() == txt: return s
    raise KeyError(txt)


def tb(s, x, y, w, h, runs, anchor='t'):
    t = s.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h)); tf = t.text_frame; tf.word_wrap = True
    for m in ('margin_left', 'margin_right', 'margin_top', 'margin_bottom'): setattr(tf, m, 0)
    tf.vertical_anchor = {'t': MSO_ANCHOR.TOP, 'm': MSO_ANCHOR.MIDDLE}[anchor]
    for i, para in enumerate(runs):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        for txt, sz, col, font in para:
            r = p.add_run(); r.text = txt; f = r.font; f.size = Pt(sz); f.color.rgb = col; f.name = font or 'Jost'; f.bold = False
            if font == 'Roboto Mono': r._r.get_or_add_rPr().set('spc', str(int(-0.045 * sz * 100)))
    return t


def set_par(sh, i, txt):
    p = sh.text_frame.paragraphs[i]; p.runs[0].text = txt
    for r in p.runs[1:]: r.text = ''


def set_ph(s, idx, txt):
    for ph in s.placeholders:
        if ph.placeholder_format.idx == idx: set_par(ph, 0, txt)


def swap_pic(s, name, path):
    """Заменить снимок экрана: та же высота и центр, новая картинка."""
    old = [sh for sh in s.shapes if sh.name == name][0]
    im = Image.open(path); h = old.height; w = int(h * im.width / im.height); cx = old.left + old.width // 2
    new = s.shapes.add_picture(path, cx - w // 2, old.top, w, h); new.name = name; new.rotation = old.rotation
    old._element.addprevious(new._element); old._element.getparent().remove(old._element)


def clear(s, keep=lambda sh: False):
    for sh in list(s.shapes):
        if sh.is_placeholder or keep(sh): continue
        sh._element.getparent().remove(sh._element)


# ===== История 1: с версии 1.0 =====
h1 = find('Как рос продукт: от справочника к рабочему месту')
card_proto = [sh for sh in h1.shapes if sh.name == 'Карточка' or sh.shape_type == 1][0]._element
clear(h1)
set_ph(h1, 101, 'ИСТОРИЯ ПРОЕКТА · ВЕРСИИ 1–3'); set_ph(h1, 102, 'Как рос продукт: от каталога к рабочему месту')
items = [('1.0', 'Простой каталог', 'линии и препараты KLAPP — справочник в телефоне'),
         ('до 3.5', 'Основа', '145 препаратов, составы INCI, карта клиента, тесты и награды'),
         ('3.5', 'Обучение и стиль', 'семинары и тренеры студии, дизайн «Стекло» и «Аврора»'),
         ('3.6', 'База по сети', 'новинки и правки — без переустановки приложения'),
         ('3.7', 'Let it glow', 'сезонная коллекция с подбором подарка'),
         ('3.8', 'Академия и знакомство', 'пятая вкладка, настройки, подсказки новичку'),
         ('3.9', 'Заказ в одно касание', 'подбор от состояния кожи, напоминание о копии'),
         ('3.10', 'MAX и надёжность', 'три мессенджера менеджера, самовосстановление фото'),
         ('3.11', 'Моя рекомендация', 'фирменные карточки клиенту, прогресс изучения')]
W, G, H, GY = 3.877, 0.25, 1.45, 0.2
for i, (v, a, b) in enumerate(items):
    x = 0.6 + (i % 3) * (W + G); y = 1.85 + (i // 3) * (H + GY)
    e = copy.deepcopy(card_proto); h1.shapes._spTree.append(e); c = h1.shapes[-1]
    c.left, c.top, c.width, c.height = Inches(x), Inches(y), Inches(W), Inches(H)
    if i == 0: c.fill.solid(); c.fill.fore_color.rgb = RGBColor(0xFF, 0xEC, 0xEA)
    tb(h1, x + 0.28, y + 0.2, 1.4, 0.4, [[(v, 20, RED, 'Roboto Mono')]])
    tb(h1, x + 0.28, y + 0.66, W - 0.56, 0.72, [[(a, 15, INK, 'Jost')], [(b, 12.5, MUT, 'Jost')]])
tf = h1.notes_slide.notes_text_frame
tf.text = ('Коротко о пути. Версия 1.0 была простым каталогом препаратов — справочником в телефоне. Дальше каждая версия добавляла то, '
           'о чём просили на практике: составы, карта клиента, тесты, база по сети, сезонная коллекция, Академия, заказ менеджеру в одно касание '
           'и фирменные карточки клиенту. Не зачитывайте карточки — проведите рукой путь от каталога к ежедневной работе и продажам.')

# ===== История 2: 4.0 → 4.8 =====
h2 = find('Версия 4: из приложения — в платформу')
clear(h2, keep=lambda sh: sh.left >= Inches(7.5))
rows = [('4.0', 'Выпуск одной кнопкой', 'сборка Android, сайт для iPhone и проверки — автоматически'),
        ('4.1', 'Порядок под капотом', 'код по модулям: развивать быстрее и безопаснее'),
        ('4.2', 'Обновление по сети', 'новые функции приходят сами — с подписью и автооткатом'),
        ('4.3', 'Кабинет на каждый день', 'курс процедур, «Пора пригласить», повторный визит'),
        ('4.4', 'База в Google-таблице', 'тексты правит маркетинг — без программиста'),
        ('4.6', 'Секрет для любопытных', 'игра «Путь к Exo|Gen» и «Золотой Герхард»'),
        ('4.7', 'Новые дизайны', '«Облако» — цвет года Pantone 2026, «Бирюза», своя гамма'),
        ('4.8', 'Статус специалиста', 'от жемчуга до чёрного золота, Амбассадор — 5 000 XP')]
for i, (v, a, b) in enumerate(rows):
    y = 1.9 + i * 0.6
    tb(h2, 0.6, y, 0.9, 0.5, [[(v, 18, RED, 'Roboto Mono')]])
    tb(h2, 1.6, y, 5.9, 0.58, [[(a, 14, WH, 'Jost')], [(b, 12, GRY, 'Jost')]])
tf = h2.notes_slide.notes_text_frame
tf.text = ('Четвёртая версия — про то, как продукт живёт и развивается. Выпуск идёт одной кнопкой: сборка для Android, сайт для iPhone и около '
           'трёхсот автопроверок. С 4.2 приложение обновляется по сети само — на настоящем телефоне новая версия пришла за 10 секунд. '
           '4.3 — Кабинет на каждый день, 4.4 — база в Google-таблице. 4.6 — секрет для самых любопытных, 4.7 — новые дизайны, '
           'включая «Облако» в цвете года Pantone 2026, 4.8 — статус специалиста стал ценнее: до Амбассадора 5 000 опыта.')

# ===== Достижения: новые пороги и экран с плашкой статуса =====
ach = find('Достижения — готовая валюта лояльности')
TH = {'200': '400', '600': '1200', '1500': '3000', '3000': '5000'}
for sh in ach.shapes:
    if sh.has_text_frame:
        t = sh.text_frame.text.strip()
        if t in TH: set_par(sh, 0, TH[t])
        elif t == '5 уровней специалиста': set_par(sh, 0, '5 статусов специалиста · до 5 000 XP')
swap_pic(ach, 'Экран honors', M + 'honors48.png')
swap_pic(ach, 'Изображение img_honors', '/tmp/deck48/shots/honors_card.png')   # доска почёта по правилам 4.8
tf = ach.notes_slide.notes_text_frame
tf.text = tf.text.rstrip() + (' С версии 4.8 статус специалиста — на экране «Награды», и с ростом меняется его материал — от жемчуга до чёрного золота. '
                              'Амбассадору нужно 5 000 опыта, а за каждый тест засчитывается только лучший результат.')

# ===== Академия: коллекция с новой плашкой =====
swap_pic(find('Студия KLAPP — в кармане у каждого косметолога'), 'Экран coll', M + 'coll48.png')

# ===== Дизайн: пять дизайнов и своя гамма =====
dz = find('Выглядит как флагманский смартфон')
for sh in dz.shapes:
    if sh.has_text_frame and sh.text_frame.text.startswith('Светлая и тёмная тема'):
        set_par(sh, 0, 'Светлая и тёмная тема и пять дизайнов: «Классика», «Стекло», «Аврора», «Облако» в цвете года Pantone 2026 и «Бирюза». Плюс своя гамма — эксперимент.')
        sh.width = Inches(12.1)
swap_pic(dz, 'Экран home_glass', M + 'home_cloud.png')
swap_pic(dz, 'Экран home_aurora_dark', M + 'home_teal_dark.png')
swap_pic(dz, 'Экран look39', M + 'look48.png')
dz.notes_slide.notes_text_frame.text = ('Приложение выглядит как продукт премиального бренда: светлая и тёмная тема и пять дизайнов — от строгой «Классики» '
                                        'до «Облака» в цвете года Pantone 2026 и «Бирюзы». А можно выбрать и свою гамму.')

# ===== версия на слайдах, в подвалах и заметках =====
REP = [('Версия 4.6', 'Версия 4.8'), ('KLAPP Гид 4.6', 'KLAPP Гид 4.8')]
def fix(tf):
    for p in tf.paragraphs:
        for r in p.runs:
            for a, b in REP:
                if a in r.text: r.text = r.text.replace(a, b)
for s in P.slides:
    for sh in s.shapes:
        if sh.has_text_frame: fix(sh.text_frame)
    if s.has_notes_slide:
        tf = s.notes_slide.notes_text_frame
        if 'версии 4.6' in tf.text: tf.text = tf.text.replace('версии 4.6', 'версии 4.8')
for lay in P.slide_layouts:
    for sh in lay.shapes:
        if sh.has_text_frame: fix(sh.text_frame)
for s in P.slides:
    for e in s._element.iter():
        if e.get('b') == '1': e.set('b', '0')
print('слайдов:', len(P.slides))
P.save('/tmp/deck48/KLAPP_Gid_v4_8_prezentaciya.pptx')
