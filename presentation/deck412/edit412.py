"""KLAPP Pro: презентация команде 4.11 → 4.12 (python-pptx).
Вход: /tmp/d411/deck/team.pptx (готовая 4.11). Экраны — /tmp/d412/mock/ (shots412.py, shots_dev412.py → mock46.py / mock_dev.py).
Шаги: дубли слайда 27 («Закон и экспертиза» → «Доступ по коду») и 45 («Дизайн» → «На любом устройстве»), правки, удаление
слайда «Первые отзывы», сквозная нумерация. Выход: /tmp/d412/deck/edit.pptx → deck46/fonts46.py → team.pptx."""
import glob, re, subprocess, sys
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import MSO_ANCHOR
from PIL import Image

SK = glob.glob('/root/.claude/skills/synced/*/pptx/scripts')[0]
D = '/tmp/d412/deck/'; M = '/tmp/d412/mock/'
subprocess.run([sys.executable, SK + '/add_slide.py', '/tmp/d411/deck/team.pptx', 'slide27.xml', '--after', 'slide27.xml', '-o', D + 'b1.pptx'], check=True)
subprocess.run([sys.executable, SK + '/add_slide.py', D + 'b1.pptx', 'slide45.xml', '--after', 'slide45.xml', '-o', D + 'b2.pptx'], check=True)
P = Presentation(D + 'b2.pptx')
RED = RGBColor(0xFF, 0x44, 0x38); WH = RGBColor(0xFF, 0xFF, 0xFF); GRY = RGBColor(0xB5, 0xB5, 0xB0)


def texts(s): return [sh.text_frame.text.strip() for sh in s.shapes if sh.has_text_frame]
def slides_with(t): return [s for s in P.slides if any(x == t or x.startswith(t) for x in texts(s))]
def by(s, name): return [sh for sh in s.shapes if sh.name == name][0]
def set_par(sh, i, txt):
    p = sh.text_frame.paragraphs[i]; p.runs[0].text = txt
    for r in p.runs[1:]: r.text = ''
def two(s, name, a, b=None):
    sh = by(s, name); set_par(sh, 0, a)
    if b is not None: set_par(sh, 1, b)
def set_ph(s, idx, txt):
    for ph in s.placeholders:
        if ph.placeholder_format.idx == idx: set_par(ph, 0, txt)
def notes(s, txt): s.notes_slide.notes_text_frame.text = txt
def swap_pic(s, name, new):
    old = by(s, name); im = Image.open(M + new + '.png'); h = old.height; w = int(h * im.width / im.height); cx = old.left + old.width // 2
    pic = s.shapes.add_picture(M + new + '.png', cx - w // 2, old.top, w, h); pic.name = 'Экран ' + new
    pic._element.nvPicPr.cNvPr.set('descr', 'Экран приложения KLAPP Pro')
    old._element.addprevious(pic._element); old._element.getparent().remove(old._element)


# ===== «Альтернатива»: новые правила и подробности =====
alt = slides_with('НОВОЕ В 4.11 · АЛЬТЕРНАТИВА')[0]
set_ph(alt, 101, 'НОВОЕ В 4.11–4.12 · АЛЬТЕРНАТИВА')
for (a, b), nm in zip([('«⇆ Альтернатива»', 'в каждой карточке препарата и набора'), ('Сначала домашняя версия', 'у кабинетного — то же средство для дома'),
                       ('По действию и составу', 'сходство в процентах, общие задачи и активы'), ('Под контролем', 'свой список замен — в Google-таблице')],
                      ['Text 3', 'Text 5', 'Text 7', 'Text 9']): two(alt, nm, a, b)
swap_pic(alt, 'Экран t_alt', 'an_alt_det'); swap_pic(alt, 'Экран t_soon', 't_alt')
notes(alt, 'Частый вопрос менеджеру: «этого нет — чем заменить?». Теперь ответ в самой карточке: кнопка «Альтернатива» показывает до трёх '
           'замен. У кабинетного препарата первой идёт его домашняя версия, дальше — средства, похожие и по действию, и по составу. Нажмите на '
           'замену — приложение покажет сходство в процентах, общие задачи и активы; второе нажатие откроет препарат. Технолог может задать '
           'свой список в Google-таблице. В центре — тот же экран на Android-флагмане.')

# ===== новый слайд «Доступ по коду» (дубль «Закона и экспертизы») =====
acc = slides_with('НОВОЕ В 4.11 · ЗАКОН И ЭКСПЕРТИЗА')[1]
set_ph(acc, 101, 'НОВОЕ В 4.12 · ДОСТУП ПО КОДУ'); set_ph(acc, 102, 'Приложение — только для партнёров KLAPP')
for (a, b), nm in zip([('Персональный код', 'от менеджера: на 3 месяца или бессрочный VIP'), ('Пробный режим', 'без кода — только просмотр каталога'),
                       ('Имя на документах', 'владелец кода — на бланках и в заказах'), ('Отключение', 'стоп-лист в Google-таблице, без программиста')],
                      ['Text 3', 'Text 5', 'Text 7', 'Text 9']): two(acc, nm, a, b)
swap_pic(acc, 'Экран t_consent_card', 'a_code'); swap_pic(acc, 'Экран t_comp', 'a_demo_lock'); swap_pic(acc, 'Экран t_backup', 'a_set_acc')
notes(acc, 'С версии 4.12 приложение называется KLAPP Pro и открывается персональным кодом. Код выдаёт менеджер: на 3 месяца или бессрочный VIP. '
           'Подделать код нельзя — он подписан ключом, который есть только у администратора. Без кода работает пробный режим: каталог можно '
           'смотреть, а кабинет, подбор, заказ и тесты закрыты. Имя владельца кода стоит на бланках и в заказах, поэтому передать код незаметно '
           'не получится, а отключить его можно строкой в Google-таблице. Тем, кто уже пользуется приложением, дан месяц на получение кода.')

# ===== новый слайд «На любом устройстве» (дубль «Дизайна») =====
dev = slides_with('ДИЗАЙН')[1]
set_ph(dev, 101, 'УСТРОЙСТВА'); set_ph(dev, 102, 'Телефон или планшет — iPhone и Android')
set_par(by(dev, 'Text 2'), 0, 'Одно приложение на всех экранах: флагманы Android и iPhone, планшеты в книжной и альбомной ориентации, а на компьютере — в браузере.')
for sh in [x for x in dev.shapes if x.shape_type == 13]: sh._element.getparent().remove(sh._element)
row = ['an_home', 'tb_home', 'tbl_item']; H0, GAP, X0, X1, Y0 = 4.65, 0.35, 0.6, 12.7, 2.2
ws = [H0 * Image.open(M + n + '.png').width / Image.open(M + n + '.png').height for n in row]
k = min(1, (X1 - X0 - GAP * (len(row) - 1)) / sum(ws)); h = H0 * k; x = X0 + (X1 - X0 - sum(ws) * k - GAP * (len(row) - 1)) / 2
for n, w in zip(row, ws):
    pic = dev.shapes.add_picture(M + n + '.png', Inches(x), Inches(Y0 + (H0 - h)), Inches(w * k), Inches(h)); pic.name = 'Экран ' + n
    pic._element.nvPicPr.cNvPr.set('descr', 'Экран приложения KLAPP Pro'); x += w * k + GAP
notes(dev, 'Приложение не только для iPhone: слева — Android-флагман, в центре — планшет в книжной ориентации, справа — карточка препарата '
           'на планшете в альбомной. Удобно на ресепшене и на тележке во время процедуры. На компьютере открывается в браузере.')

# ===== «Дизайн»: без «Бирюзы», новые экраны =====
des = slides_with('ДИЗАЙН')[0]
set_par(by(des, 'Text 2'), 0, 'Светлая и тёмная тема и четыре дизайна: «Классика», «Стекло», «Аврора» и «Облако» в цвете года Pantone 2026. Плюс своя гамма — эксперимент.')
for old, new in [('Экран home', 't_home'), ('Экран home_glass', 'd_home_cloud'), ('Экран home_aurora_dark', 'd_home_aurora_dark'), ('Экран look39', 't_set_look')]: swap_pic(des, old, new)
notes(des, 'Приложение выглядит как продукт премиального бренда: светлая и тёмная тема и четыре дизайна — от строгой «Классики» до «Облака» '
           'в цвете года Pantone 2026. А можно выбрать свою гамму.')

# ===== главные экраны со старым названием → новые снимки =====
MAP = {'Экран home_glass': 'g_home', 'Экран home_aurora_dark': 'd_home_aurora_dark', 'Экран h39': 't_home', 'Экран home': 't_home', 'Экран set39': 'a_set_acc',
       'Экран client': 'an_client', 'Экран order_glass': 'an_order'}
for s in P.slides:
    if s in (des, dev): continue
    for sh in list(s.shapes):
        if sh.shape_type == 13 and sh.name in MAP:
            if sh.name in ('Экран client', 'Экран order_glass') and not any('Вот же оно' in t for t in texts(s)): continue
            swap_pic(s, sh.name, MAP[sh.name])

# ===== история: строка 4.12 =====
hist = slides_with('Версия 4: из приложения — в платформу')[0]
v411 = [sh for sh in hist.shapes if sh.has_text_frame and sh.text_frame.text.strip() == '4.11']
set_par(v411[-1], 0, '4.12')
ex = [sh for sh in hist.shapes if sh.has_text_frame and sh.text_frame.text.strip().startswith('Экспертиза')][0]
set_par(ex, 0, 'KLAPP Pro и доступ по коду'); set_par(ex, 1, 'новое имя, код от менеджера, пробный режим, замены с подробностями')
set_par([sh for sh in hist.shapes if sh.has_text_frame and sh.text_frame.text.strip().startswith('Альтернатива и закон')][0], 1,
        'замены, схемы в заказ, согласие 152-ФЗ, составы по базе ЕС')
notes(hist, 'Четвёртая версия — про то, как продукт живёт. Выпуск одной кнопкой и обновление по сети, Кабинет на каждый день, база в Google-таблице, '
            'секретная игра и новые дизайны, статус специалиста. В 4.10 — препараты других брендов. 4.11 — альтернативы, схемы ухода в заказ, '
            'бланк согласия по 152-ФЗ и составы по базе ЕС. 4.12 — новое имя KLAPP Pro и доступ по персональному коду.')

# ===== «Что нужно компании»: коды уже есть =====
run = slides_with('Что нужно компании, чтобы продавать')[0]
two(run, 'Text 13', 'Коды доступа', 'готовы в 4.12: выдаёт администратор')
nt = run.notes_slide.notes_text_frame.text.replace('коды доступа (это моя часть, версия 5.0)', 'коды доступа (уже готовы в 4.12)')
notes(run, nt)

# ===== удалить «Первые отзывы» =====
fb = slides_with('ПЕРВЫЕ ОТЗЫВЫ')[0]
ids = P.slides._sldIdLst
for sid in list(ids):
    if P.slides.part.related_part(sid.rId) is fb.part:
        P.part.drop_rel(sid.rId); ids.remove(sid)

# ===== имя, версия, сквозные номера =====
REP = [('KLAPP Гид 4.11', 'KLAPP Pro 4.12'), ('KLAPP Гид', 'KLAPP Pro'), ('Версия 4.11', 'Версия 4.12')]
def fix(tf):
    for p in tf.paragraphs:
        for r in p.runs:
            for a, b in REP:
                if a in r.text: r.text = r.text.replace(a, b)
for i, s in enumerate(P.slides, 1):
    for sh in s.shapes:
        if sh.has_text_frame: fix(sh.text_frame)
        c = sh._element.find('.//{http://schemas.openxmlformats.org/drawingml/2006/main}blip')
        nv = sh._element.xpath('.//p:cNvPr')
        if nv and 'KLAPP Гид' in (nv[0].get('descr') or ''): nv[0].set('descr', nv[0].get('descr').replace('KLAPP Гид', 'KLAPP Pro'))
    if s.has_notes_slide:
        tf = s.notes_slide.notes_text_frame; t = tf.text
        t2 = t.replace('KLAPP Гид', 'KLAPP Pro').replace('версии 4.11', 'версии 4.12')
        if t2 != t: tf.text = t2
for lay in P.slide_layouts:
    for sh in lay.shapes:
        if sh.has_text_frame: fix(sh.text_frame)
P.core_properties.title = 'KLAPP Pro — презентация команде'
for s in P.slides:
    for e in s._element.iter():
        if e.get('b') == '1': e.set('b', '0')
print('слайдов:', len(P.slides))
P.save(D + 'edit.pptx')
