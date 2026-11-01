"""KLAPP Гид: презентация 3.11 → 4.4 (python-pptx). Запуск из /tmp/deck."""
import copy
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from PIL import Image

SRC = '/tmp/mat/KLAPP_Gid_v3_11_prezentaciya.pptx'
ICONS = '/tmp/mat/presentation-tools/icons/'
P = Presentation(SRC)
RED = RGBColor(0xFF, 0x44, 0x38); INK = RGBColor(0x11, 0x11, 0x11); WH = RGBColor(0xFF, 0xFF, 0xFF)
MUT = RGBColor(0x6B, 0x6B, 0x66); GRY = RGBColor(0xB5, 0xB5, 0xB0)
L = {l.name: l for l in P.slide_layouts}
orig = list(P.slides)
snum = [sh for sh in orig[15].shapes if sh.name.startswith('Slide Number')][0]._element
CARD = [sh for sh in orig[24].shapes if sh.name == 'Карточка'][0]._element   # белая карточка с тенью


def tb(s, x, y, w, h, runs, anchor='t', align=None):
    t = s.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h)); tf = t.text_frame; tf.word_wrap = True
    for m in ('margin_left', 'margin_right', 'margin_top', 'margin_bottom'): setattr(tf, m, 0)
    from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
    tf.vertical_anchor = {'t': MSO_ANCHOR.TOP, 'm': MSO_ANCHOR.MIDDLE, 'b': MSO_ANCHOR.BOTTOM}[anchor]
    first = True
    for para in runs:
        p = tf.paragraphs[0] if first else tf.add_paragraph(); first = False
        if align == 'c': p.alignment = PP_ALIGN.CENTER
        for txt, sz, col, font in para:
            r = p.add_run(); r.text = txt; f = r.font; f.size = Pt(sz); f.color.rgb = col; f.name = font or 'Jost'; f.bold = False
            if font == 'Roboto Mono':
                r._r.get_or_add_rPr().set('spc', str(int(-0.045 * sz * 100)))
    return t


def sq(s, x, y, c=RED):
    r = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(x), Inches(y), Inches(0.11), Inches(0.11))
    r.fill.solid(); r.fill.fore_color.rgb = c; r.line.fill.background(); r.shadow.inherit = False


def bullets(s, x, y, w, items, dark=False, step=0.86):
    for i, (a, b) in enumerate(items):
        yy = y + i * step; sq(s, x, yy + 0.09)
        tb(s, x + 0.28, yy, w - 0.28, step - 0.05, [[(a, 15, WH if dark else INK, 'Jost')], [(b, 13, GRY if dark else MUT, 'Jost')]])


def pic(s, path, x, y, h=None, w=None, name='Изображение'):
    a, b = Image.open(path).size
    if h is not None: w = h * a / b
    else: h = w * b / a
    p = s.shapes.add_picture(path, Inches(x), Inches(y), Inches(w), Inches(h)); p.name = name; return p


def card(s, x, y, w, h, fill=None, shadow=True):
    if shadow:
        e = copy.deepcopy(CARD); s.shapes._spTree.append(e)
        sh = s.shapes[-1]
        sh.left, sh.top, sh.width, sh.height = Inches(x), Inches(y), Inches(w), Inches(h)
        if fill is not None:
            sh.fill.solid(); sh.fill.fore_color.rgb = fill; sh.line.color.rgb = fill
        return sh
    r = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
    r.adjustments[0] = 0.06; r.fill.solid(); r.fill.fore_color.rgb = fill; r.line.fill.background(); r.shadow.inherit = False
    r.name = 'Карточка'
    return r


def icon(s, name, x, y, d=0.62, bg=RED):
    c = s.shapes.add_shape(MSO_SHAPE.OVAL, Inches(x), Inches(y), Inches(d), Inches(d))
    c.fill.solid(); c.fill.fore_color.rgb = bg; c.line.fill.background(); c.shadow.inherit = False; c.name = 'Иконка ' + name
    k = d * 0.46
    pic(s, ICONS + name + '_w.png', x + (d - k) / 2, y + (d - k) / 2, h=k, name='Иконка')


def num(s, n, x, y, d=0.42):
    r = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(d), Inches(d))
    r.adjustments[0] = 0.18; r.fill.solid(); r.fill.fore_color.rgb = RED; r.line.fill.background(); r.shadow.inherit = False
    tb(s, x, y, d, d, [[(str(n), 15, WH, 'Roboto Mono')]], anchor='m', align='c')


def new(layout, kick, title, notes, dark=False):
    s = P.slides.add_slide(L[layout])
    for ph in s.placeholders:
        idx = ph.placeholder_format.idx
        txt = kick if idx == 101 else title if idx == 102 else None
        if txt is None: continue
        ph.text_frame.text = txt
        r = ph.text_frame.paragraphs[0].runs[0]; f = r.font; f.bold = False
        if idx == 101:
            f.name = 'Roboto Mono'; f.size = Pt(12); f.color.rgb = RED; r._r.get_or_add_rPr().set('spc', str(int(-0.045 * 12 * 100)))
        else:
            f.size = Pt(32); f.color.rgb = WH if dark else INK; f.name = 'Jost'
    s.shapes._spTree.append(copy.deepcopy(snum))
    s.notes_slide.notes_text_frame.text = notes
    return s


# ================= ИСТОРИЯ 1: 3.x =================
h1 = new('LIGHT', 'ИСТОРИЯ ПРОЕКТА · ВЕРСИИ 3', 'Как рос продукт: от справочника к рабочему месту',
         'Коротко о пути. Всё началось с личной инициативы: хотелось, чтобы у косметолога всё по KLAPP было в одном месте, в кармане. '
         'Сначала это был справочник: каталог, составы, карта клиента, тесты. Дальше каждая версия добавляла то, о чём просили на практике: '
         'база стала обновляться по сети, появилась сезонная коллекция, Академия, заказ менеджеру в одно касание и фирменные карточки клиенту. '
         'Не зачитывайте все карточки — покажите рукой, как продукт шёл от знаний к ежедневной работе и продажам.')
items = [('до 3.5', 'Основа', 'каталог 145 препаратов, составы INCI, карта клиента, тесты и награды'),
         ('3.5', 'Обучение и стиль', 'семинары и тренеры студии, дизайн «Стекло» и «Аврора»'),
         ('3.6', 'База по сети', 'новинки и правки — без переустановки приложения'),
         ('3.7', 'Let it glow', 'сезонная коллекция с подбором подарка'),
         ('3.8', 'Академия и знакомство', 'пятая вкладка, настройки, подсказки новичку'),
         ('3.9', 'Заказ в одно касание', 'подбор от состояния кожи, напоминание о копии'),
         ('3.10', 'MAX и надёжность', 'три мессенджера менеджера, самовосстановление фото'),
         ('3.11', 'Моя рекомендация', 'фирменные карточки клиенту, прогресс изучения')]
W, G = 2.83, 0.27
for i, (v, a, b) in enumerate(items):
    x = 0.6 + (i % 4) * (W + G); y = 1.95 + (i // 4) * 2.45
    card(h1, x, y, W, 2.2, fill=RGBColor(0xF3, 0xF3, 0xF1), shadow=False)
    tb(h1, x + 0.3, y + 0.28, W - 0.6, 0.45, [[(v, 22, RED, 'Roboto Mono')]])
    tb(h1, x + 0.3, y + 0.9, W - 0.6, 1.2, [[(a, 15, INK, 'Jost')], [(b, 12.5, MUT, 'Jost')]])

# ================= ИСТОРИЯ 2: 4.x =================
h2 = new('DARK', 'ИСТОРИЯ ПРОЕКТА · ВЕРСИЯ 4', 'Версия 4: из приложения — в платформу',
         'Четвёртая версия — про то, как продукт живёт и развивается. Выпуск теперь идёт одной кнопкой: сборка для Android, сайт для iPhone '
         'и около трёхсот автопроверок. С 4.2 приложение обновляется по сети само — на настоящем телефоне новая версия пришла за 10 секунд, '
         'с цифровой подписью и автооткатом. 4.3 — Кабинет на каждый день: курс процедур и «Пора пригласить». 4.4 — база в Google-таблице: '
         'тексты, наборы и семинары может править маркетинг, без программиста.', dark=True)
rows = [('4.0', 'Выпуск одной кнопкой', 'сборка Android, сайт для iPhone и проверки — автоматически'),
        ('4.1', 'Порядок под капотом', 'код разложен по модулям: развивать быстрее и безопаснее'),
        ('4.2', 'Обновление по сети', 'новые функции приходят сами — с цифровой подписью и автооткатом'),
        ('4.3', 'Кабинет на каждый день', 'курс процедур, «Пора пригласить», повторный визит за минуту'),
        ('4.4', 'База в Google-таблице', 'тексты, наборы и семинары правит маркетинг — без программиста')]
for i, (v, a, b) in enumerate(rows):
    y = 1.95 + i * 0.95
    tb(h2, 0.6, y, 0.9, 0.5, [[(v, 20, RED, 'Roboto Mono')]])
    tb(h2, 1.6, y, 5.9, 0.9, [[(a, 15, WH, 'Jost')], [(b, 13, GRY, 'Jost')]])
stats = [('10 с', 'новая версия пришла на Android по сети — проверено на телефоне'),
         ('≈300', 'автопроверок перед каждым выпуском: экраны, нажатия, наборы, тесты, темы'),
         ('0', 'переустановок для косметолога: база и новые функции приходят сами')]
for i, (a, b) in enumerate(stats):
    y = 1.95 + i * 1.6
    card(h2, 8.0, y, 4.73, 1.42, fill=RGBColor(0x1F, 0x1F, 0x1F), shadow=False)
    tb(h2, 8.3, y + 0.25, 1.6, 0.9, [[(a, 34, RED if i == 0 else WH, 'Roboto Mono')]], anchor='m')
    tb(h2, 9.95, y + 0.25, 2.55, 0.92, [[(b, 12.5, GRY, 'Jost')]], anchor='m')

# ================= ПОВТОРНЫЙ ВИЗИТ (для косметолога) =================
q = new('SOFT', 'ПОВТОРНЫЙ ВИЗИТ · НОВОЕ В 4.3', 'Постоянный клиент — визит за минуту',
        'Новое в 4.3. Карта клиента теперь начинается со сводки: когда был последний визит, на какой процедуре курса клиент, когда закончится '
        'домашнее средство, и красной плашкой — аллергии и противопоказания. Для постоянного клиента есть кнопка «Повторить прошлый визит»: '
        'набор, протокол, состояние кожи и status localis уже заполнены, косметолог меняет только то, что изменилось, и сохраняет. '
        'Диагностика и заметка — каждый раз заново.')
tb(q, 0.6, 1.95, 5.0, 1.0, [[('Карта открывается сводкой: всё важное о клиенте — на одном экране, без прокрутки истории.', 16, INK, 'Jost')]])
bullets(q, 0.6, 3.15, 5.0, [('Сводка карты', 'последний визит, курс, ближайшее назначение'),
                            ('Аллергии и противопоказания', 'всегда на виду — красной плашкой'),
                            ('«Повторить прошлый визит»', 'набор, протокол и состояние кожи уже заполнены'),
                            ('Меняется только новое', 'диагностика и заметка — заново, сохранение в одно касание')])
pic(q, 'mock/client44.png', 6.25, 1.55, h=5.55, name='Экран client44')
pic(q, 'mock/quick44.png', 9.35, 1.55, h=5.55, name='Экран quick44')

# ================= КУРС ДО КОНЦА (продажи) =================
k = new('LIGHT', 'ПОРА ПРИГЛАСИТЬ · НОВОЕ В 4.3', 'Курс процедур доводится до конца',
        'Новое в 4.3 и очень важное для продаж. Курс процедурного набора — это три–пять процедур, то есть три–пять проданных наборов. '
        'Главная потеря — когда клиент приходит один раз и пропадает. Приложение знает курс каждого набора из протокола бренда, считает, '
        'когда пора на следующую процедуру, и в первый день этого окна в 10 утра напоминает косметологу. Текст приглашения уже готов — '
        'с подписью и контактами косметолога, отправка в один тап. Каждый доведённый до конца курс — это повторные заказы наборов у менеджера.')
pic(k, 'mock/cab44.png', 0.45, 1.5, h=5.6, name='Экран cab44')
tb(k, 3.55, 1.95, 4.4, 1.2, [[('Курс из 3–5 процедур — это 3–5 наборов. Приложение не даёт курсу оборваться после первой процедуры.', 16, INK, 'Jost')]])
bullets(k, 3.55, 3.3, 4.55, [('Знает курс набора', 'число процедур и интервал — по протоколу'),
                            ('Считает окно', 'когда пора на следующую процедуру'),
                            ('Уведомление в 10:00', 'в первый день окна — помнить не нужно'),
                            ('Готовое приглашение', 'с подписью и контактами косметолога')], step=0.84)
bub = card(k, 8.35, 2.1, 4.38, 2.75, fill=RGBColor(0xDC, 0xF8, 0xC6))
tb(k, 8.6, 2.3, 3.9, 0.3, [[('Анна Смирнова · клиент', 12, MUT, 'Roboto Mono')]])
tb(k, 8.6, 2.75, 3.9, 2.8, [[('Анна, здравствуйте! Подходит время 2-й процедуры курса Immun «Морской коллаген»: лучше всего до 31 октября, '
                              'чтобы сохранить результат. Когда вам удобно прийти?', 13.5, INK, 'Jost')],
                            [('', 8, INK, 'Jost')],
                            [('Ваш косметолог: Мария Петрова · +7 916 884-46-35', 12, MUT, 'Jost')]])
tb(k, 8.35, 5.1, 4.38, 0.6, [[('Текст собирается сам — косметолог только нажимает «Отправить»', 13, MUT, 'Jost')]])

# ================= МЕНЕДЖЕР: каждая встреча =================
m = new('SOFT', 'ДЛЯ МЕНЕДЖЕРА', 'Приложение работает в каждой встрече с клиентом',
        'Это слайд для отдела продаж: как менеджер использует приложение сам. На встрече в салоне — показать новинку прямо в карточке с составом, '
        'подобрать уход и наборы под задачи клиентов салона, принять заказ готовым списком. Между встречами — поводы для звонка и сезонная коллекция. '
        'А «Пора напомнить» и «Пора пригласить» каждый день работают у косметолога и превращаются в повторные заказы у менеджера.')
cards6 = [('FiSearch', 'Показать новинку', 'карточка, активы и состав — прямо на встрече, без каталогов'),
          ('FiTarget', 'Подобрать под салон', 'состояние кожи — уход домой и наборы тех же линий'),
          ('FiSend', 'Принять заказ', 'список с артикулами, объёмом и количеством — в мессенджер'),
          ('FiRepeat', 'Вернуть повторный заказ', '«Пора напомнить» и «Пора пригласить» работают у косметолога каждый день'),
          ('FiGift', 'Продать сезон', 'подбор подарков Let it glow и заказ наборов с артикулами'),
          ('FiBell', 'Найти повод для звонка', 'новинка в базе, семинар студии, новая награда косметолога')]
W, G = 3.85, 0.29
for i, (ic, a, b) in enumerate(cards6):
    x = 0.6 + (i % 3) * (W + G); y = 1.95 + (i // 3) * 2.4
    card(m, x, y, W, 2.15)
    icon(m, ic, x + 0.32, y + 0.32)
    tb(m, x + 0.32, y + 1.1, W - 0.64, 1.0, [[(a, 15, INK, 'Jost')], [(b, 13, MUT, 'Jost')]])

# ================= КОНТЕНТ ИЗ ТАБЛИЦЫ (маркетинг) =================
t = new('LIGHT', 'КОНТЕНТ · НОВОЕ В 4.4', 'Контент меняет маркетинг — без программиста',
        'Новое в 4.4. Вся текстовая база приложения — препараты, активы, наборы и шаги процедур, семинары и тренеры — теперь живёт в обычной '
        'Google-таблице. Маркетинг или технолог правит текст, нажимает одну кнопку — и приложение само проверяет таблицу. Если есть ошибка, '
        'она объясняется по-человечески: какой лист, какая строка, что не так, — а у всех пользователей остаётся прежняя база. Если всё чисто, '
        'изменения уходят всем косметологам по сети. Составы INCI и связи с глоссарием в таблицу не выходят — их нельзя сломать случайно.')
X0, Y0, TW, TH = 0.6, 1.95, 6.35, 4.55
frame = card(t, X0, Y0, TW, TH, fill=WH)
cols = [('Артикул', 0.95), ('Название', 1.95), ('Описание', TW - 0.95 - 1.95)]
rowsT = [('830', 'Эффект-маска для лица', 'Идеальное решение в программах…'),
         ('1802', 'Крем (ночной)', 'Классический питательный крем…'),
         ('1514', 'Очищающая пенка', 'Мягкая пенка с витамином C…'),
         ('C4003', 'Бустер', 'Активный бустер с многоуровневым…'),
         ('1715', 'Антикуперозная сыворотка', 'Лёгкая гелеобразная сыворотка…'),
         ('A9007', 'Антикуперозный концентрат', 'Целевой концентрат с…')]
RH = 0.5
hdr = t.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(X0 + 0.2), Inches(Y0 + 0.25), Inches(TW - 0.4), Inches(RH))
hdr.fill.solid(); hdr.fill.fore_color.rgb = RED; hdr.line.fill.background(); hdr.shadow.inherit = False
x = X0 + 0.2
for (cn, cw) in cols:
    cw2 = cw - (0.4 / 3)
    tb(t, x + 0.1, Y0 + 0.25, cw2 - 0.15, RH, [[(cn, 12, WH, 'Jost')]], anchor='m'); x += cw2
for ri, r in enumerate(rowsT):
    y = Y0 + 0.25 + RH * (ri + 1)
    ln = t.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(X0 + 0.2), Inches(y + RH - 0.01), Inches(TW - 0.4), Inches(0.012))
    ln.fill.solid(); ln.fill.fore_color.rgb = RGBColor(0xE3, 0xE3, 0xE0); ln.line.fill.background(); ln.shadow.inherit = False
    if ri == 2:
        hl = t.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(X0 + 0.2), Inches(y), Inches(TW - 0.4), Inches(RH - 0.01))
        hl.fill.solid(); hl.fill.fore_color.rgb = RGBColor(0xFF, 0xEC, 0xEA); hl.line.fill.background(); hl.shadow.inherit = False
    x = X0 + 0.2
    for ci, (cn, cw) in enumerate(cols):
        cw2 = cw - (0.4 / 3)
        tb(t, x + 0.1, y, cw2 - 0.15, RH, [[(r[ci], 11.5 if ci else 11.5, MUT if ci == 2 else INK, 'Roboto Mono' if ci == 0 else 'Jost')]], anchor='m'); x += cw2
tabs = ['Препараты', 'Наборы', 'Шаги процедур', 'Семинары', 'Тренеры']
x = X0 + 0.2; ty = Y0 + TH - 0.6
for i, tn in enumerate(tabs):
    w = 0.22 + len(tn) * 0.085
    tab = t.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(ty), Inches(w), Inches(0.34))
    tab.adjustments[0] = 0.3; tab.fill.solid(); tab.fill.fore_color.rgb = INK if i == 0 else RGBColor(0xF3, 0xF3, 0xF1)
    tab.line.fill.background(); tab.shadow.inherit = False
    tb(t, x, ty, w, 0.34, [[(tn, 10.5, WH if i == 0 else MUT, 'Jost')]], anchor='m', align='c'); x += w + 0.1
steps = [('Правка в таблице', 'описания, применение, активы, наборы, семинары'),
         ('Одна кнопка', '«База из таблицы» — и проверка запускается сама'),
         ('Автопроверка', 'ошибка — понятное сообщение: лист, строка, что не так'),
         ('У всех косметологов', 'по сети, без новой версии приложения')]
for i, (a, b) in enumerate(steps):
    y = 1.95 + i * 0.98
    num(t, i + 1, 7.4, y)
    tb(t, 8.05, y - 0.02, 4.7, 0.9, [[(a, 15, INK, 'Jost')], [(b, 13, MUT, 'Jost')]])
tb(t, 7.4, 5.95, 5.33, 0.6, [[('Пока ошибка не исправлена, у всех остаётся прежняя база — ничего не сломается.', 13, MUT, 'Jost')]])

# ================= порядок слайдов =================
lst = P.slides._sldIdLst; ids = list(lst)
o = ids[:43]; H1, H2, Q, K, M, T = ids[43:49]
# номера (1-based) в 3.11: 5 «Вот же оно», 15 «Визит», 24 цикл, 25 «Для менеджера», 31 «Обновление по сети»
order = o[:5] + [H1, H2] + o[5:15] + [Q] + o[15:24] + [K] + o[24:25] + [M] + o[25:31] + [T] + o[31:]
for e in ids: lst.remove(e)
for e in order: lst.append(e)

# ================= правки текстов =================
REP = [('КАТАЛОГ · НОВОЕ В 3.11', 'КАТАЛОГ'), ('МОЯ РЕКОМЕНДАЦИЯ · НОВОЕ В 3.11', 'МОЯ РЕКОМЕНДАЦИЯ'),
       ('Версия 3.11', 'Версия 4.4'), ('KLAPP Гид 3.11', 'KLAPP Гид 4.4'),
       ('Готовый заказ с артикулами — и встроенный цикл повторных покупок', 'Готовый заказ, цикл повторных покупок и курс процедур до конца'),
       ('Клиент косметолога забывает докупить уход', 'Клиент забывает докупить уход и бросает курс процедур'),
       ('Напоминание о докупке приходит косметологу само', 'Напоминание о докупке и приглашение на процедуру — косметологу само'),
       ('ведёт клиента по циклу и сам напоминает косметологу, когда пора', 'ведёт клиента по циклу и сам напоминает: докупить уход и прийти на процедуру'),
       ('готовит описание, фото и короткое «что нового»', 'правит тексты в Google-таблице'),
       ('несколько файлов на сайте — без новой версии приложения', 'одна кнопка — проверка и выпуск'),
       ('новинки без переустановки', 'база и новые функции — без переустановки'),
       ('Спецусловия за достижения, новинки и подборки сезона — в тот же день у всех', 'Спецусловия за достижения; новинки и тексты из Google-таблицы — в тот же день у всех'),
       ]
NREP = [('Новое в 3.11. ', ''), ('версии 3.11', 'версии 4.4'), ('С версии 3.11 ', 'Теперь '),
        ('Появилось в версии 3.6. ', 'База обновляется по сети с версии 3.6, а с 4.2 — и само приложение. С 4.4 тексты маркетинг правит в Google-таблице. '),
        ]


def fix_tf(tf, reps):
    n = 0
    for p in tf.paragraphs:
        full = ''.join(r.text for r in p.runs)
        for a, b in reps:
            if a in full and not any(a in r.text for r in p.runs) and p.runs:
                # текст разбит на несколько фрагментов — собрать в первый
                p.runs[0].text = full.replace(a, b)
                for r in p.runs[1:]: r.text = ''
                full = p.runs[0].text; n += 1
            else:
                for r in p.runs:
                    if a in r.text: r.text = r.text.replace(a, b); n += 1
    return n


cnt = 0
for s in P.slides:
    for sh in s.shapes:
        if sh.has_text_frame: cnt += fix_tf(sh.text_frame, REP)
    if s.has_notes_slide: fix_tf(s.notes_slide.notes_text_frame, NREP)
for lay in P.slide_layouts:
    for sh in lay.shapes:
        if sh.has_text_frame: cnt += fix_tf(sh.text_frame, REP)
print('замен в слайдах:', cnt)

# «Качество»: новые цифры
S = list(P.slides)
def find(txt):
    for s in S:
        for sh in s.shapes:
            if sh.has_text_frame and sh.text_frame.text.strip() == txt: return s
qual = find('Быстро и надёжно')
QREP = {'2,5 МБ': '10 с', '×2': '≈300', '120': '2,5 МБ',
        'вместо 7 МБ: приложение стало легче почти втрое': 'новая версия пришла на Android по сети — без переустановки',
        'быстрее первый запуск на слабом телефоне': 'автопроверок перед каждым выпуском: экраны, нажатия, наборы, тесты, темы',
        'автопроверок перед каждой сборкой: 20 экранов × 6 тем оформления': 'приложение вместо 7 МБ: быстрый запуск даже на слабом телефоне',
        'Перед каждой версией приложение само проверяет все экраны во всех темах: ошибки, сдвиги, невидимые слои.':
        'Обновления подписаны: если новая версия не запустилась, телефон сам вернётся на прежнюю. Ошибка в данных не пройдёт в выпуск.'}
for sh in qual.shapes:
    if sh.has_text_frame:
        for p in sh.text_frame.paragraphs:
            full = ''.join(r.text for r in p.runs)
            if full in QREP and p.runs:
                p.runs[0].text = QREP[full]
                for r in p.runs[1:]: r.text = ''
qual.notes_slide.notes_text_frame.text = ('Для руководства важно: это не прототип. Новая версия приходит на телефон по сети за секунды, без переустановки. '
                                          'Перед каждым выпуском — около трёхсот автоматических проверок: экраны во всех темах, нажатия в каталоге, все наборы '
                                          'и режим процедуры, генератор тестов, данные базы. Обновления подписаны цифровой подписью, а если новая версия вдруг '
                                          'не запустится — телефон сам вернётся на прежнюю.')

# заметки к обновлённым слайдам
def note_add(title, t):
    s = find(title)
    tf = s.notes_slide.notes_text_frame; tf.text = tf.text.rstrip() + ' ' + t
note_add('Повторная продажа встроена в работу косметолога', 'С версии 4.3 цикл работает и для процедур: приложение напоминает пригласить клиента на следующую процедуру курса.')
note_add('Меньше переписки — больше заказов', 'Третья строка — новое в 4.3: курс процедурных наборов больше не обрывается на первой процедуре.')
s5 = find('Вот же оно.')
s5.notes_slide.notes_text_frame.text = ('Главный момент. Пауза, достаньте телефон: «А, погодите… вот же оно». Мечта со слайда выше — не идея, '
                                        'а работающее приложение версии 4.4. Дайте залу пару секунд посмотреть на экраны — и коротко расскажите, как оно росло.')
S[0].notes_slide.notes_text_frame.text = ('Сегодня — не справочник, а рабочая платформа: знания, приём клиента, продажи, обучение — и всё это '
                                          'обновляется само. Шутка: «Приложение растёт быстрее, чем мой список задач. А это было непросто». Но давайте начнём издалека.')

# грациозность: без жирного
def unbold(el):
    n = 0
    for e in el.iter():
        if e.get('b') == '1': e.set('b', '0'); n += 1
    return n
for s in P.slides: unbold(s._element)
print('слайдов:', len(P.slides))
P.save('/tmp/deck/KLAPP_Gid_v4_4_prezentaciya.pptx')
