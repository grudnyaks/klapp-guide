"""Большая презентация команде 4.19: за основу — 4.15 (44 слайда), плюс сохранившиеся слайды 4.12, плюс новое 4.16–4.19.
Порядок — по нарастающей. Без нумерации слайдов. python3 big.py → out/KLAPP_Pro_4_19_prezentaciya_komande_polnaya.pptx"""
import os, re, shutil, subprocess, zipfile
exec(open('/home/claude/pres/tut_fix.py').read().split("O = '/home")[0])   # rd, wr, rep, swap_pic, set_par, notes_of, set_note, SK, IMG

B, O = 'u_big', 'u412'
for d, src in ((B, 'kom.pptx'), (O, 'k412.pptx')):
    shutil.rmtree(d, ignore_errors=True); zipfile.ZipFile(src).extractall(d)

CT = f'{B}/[Content_Types].xml'; PR = f'{B}/ppt/_rels/presentation.xml.rels'; PX = f'{B}/ppt/presentation.xml'


def nslides(d): return max(int(m) for m in re.findall(r'slide(\d+)\.xml$', '\n'.join(os.listdir(f'{d}/ppt/slides')), re.M))
def nnotes(d): return max(int(m) for m in re.findall(r'notesSlide(\d+)\.xml$', '\n'.join(os.listdir(f'{d}/ppt/notesSlides')), re.M))


def import_slide(n):
    """Слайд n из 4.12 → новый слайд в 4.15 (те же макеты). Возвращает имя файла."""
    k = nslides(B) + 1; new = f'slide{k}.xml'
    shutil.copy(f'{O}/ppt/slides/slide{n}.xml', f'{B}/ppt/slides/{new}')
    r = rd(f'{O}/ppt/slides/_rels/slide{n}.xml.rels')
    def media(m):
        t = m.group(1); nm = 'o412_' + os.path.basename(t)
        shutil.copy(f'{O}/ppt/media/{os.path.basename(t)}', f'{B}/ppt/media/{nm}')
        return f'Target="../media/{nm}"'
    r = re.sub(r'Target="\.\./media/([^"]+)"', media, r)
    nm = re.search(r'Target="\.\./notesSlides/(notesSlide\d+\.xml)"', r)
    if nm:
        j = nnotes(B) + 1; nn = f'notesSlide{j}.xml'
        shutil.copy(f'{O}/ppt/notesSlides/{nm.group(1)}', f'{B}/ppt/notesSlides/{nn}')
        nr = rd(f'{O}/ppt/notesSlides/_rels/{nm.group(1)}.rels')
        nr = re.sub(r'Target="\.\./slides/slide\d+\.xml"', f'Target="../slides/{new}"', nr)
        wr(f'{B}/ppt/notesSlides/_rels/{nn}.rels', nr)
        r = r.replace(f'../notesSlides/{nm.group(1)}', f'../notesSlides/{nn}')
        wr(CT, rd(CT).replace('</Types>', f'<Override PartName="/ppt/notesSlides/{nn}" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml"/></Types>'))
    wr(f'{B}/ppt/slides/_rels/{new}.rels', r)
    wr(CT, rd(CT).replace('</Types>', f'<Override PartName="/ppt/slides/{new}" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/></Types>'))
    pr = rd(PR); rid = 'rId' + str(max(int(i) for i in re.findall(r'Id="rId(\d+)"', pr)) + 1)
    wr(PR, pr.replace('</Relationships>', f'<Relationship Id="{rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/{new}"/></Relationships>'))
    px = rd(PX); sid = max(int(i) for i in re.findall(r'<p:sldId id="(\d+)"', px)) + 1
    wr(PX, px.replace('</p:sldIdLst>', f'<p:sldId id="{sid}" r:id="{rid}"/></p:sldIdLst>'))
    return new


def dup(src):
    o = subprocess.run(['python3', f'{SK}/add_slide.py', B, src], capture_output=True, text=True)
    new = re.search(r'Created ppt/slides/(slide\d+\.xml)', o.stdout).group(1)
    r = rd(f'{B}/ppt/slides/_rels/{new}.rels')
    if 'notesSlide' not in r:   # заметки — копия заметок исходного слайда (текст заменим)
        sn = notes_of(B, src); j = nnotes(B) + 1; nn = f'notesSlide{j}.xml'
        shutil.copy(sn, f'{B}/ppt/notesSlides/{nn}')
        nr = rd(f'{B}/ppt/notesSlides/_rels/{os.path.basename(sn)}.rels')
        wr(f'{B}/ppt/notesSlides/_rels/{nn}.rels', re.sub(r'Target="\.\./slides/slide\d+\.xml"', f'Target="../slides/{new}"', nr))
        rid = 'rId' + str(max(int(i) for i in re.findall(r'Id="rId(\d+)"', r)) + 1)
        wr(f'{B}/ppt/slides/_rels/{new}.rels', r.replace('</Relationships>', f'<Relationship Id="{rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesSlide" Target="../notesSlides/{nn}"/></Relationships>'))
        wr(CT, rd(CT).replace('</Types>', f'<Override PartName="/ppt/notesSlides/{nn}" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml"/></Types>'))
    return new


S = lambda n: f'slide{n}.xml'
OLD = {n: import_slide(n) for n in (6, 7, 8, 13, 16, 18, 20, 21, 23, 28, 32, 33, 34, 41, 43, 44, 45, 47, 49)}
N_INCI, N_PX, N_KIT = dup('slide19.xml'), dup('slide9.xml'), dup('slide9.xml')
P = lambda f: f'{B}/ppt/slides/{f}'
T = lambda f, a, b: rep(P(f), f'<a:t>{a}</a:t>', f'<a:t>{b}</a:t>')

# ---------- новые слайды 4.16–4.19 ----------
f = N_INCI
T(f, 'НОВОЕ В 4.11 · ЗАКОН И ЭКСПЕРТИЗА', 'НОВОЕ В 4.16 · ИНГРЕДИЕНТЫ ПОДРОБНЕЕ')
T(f, 'Согласие по 152-ФЗ и составы по базе ЕС', 'Рассказ о каждом из 656 компонентов состава')
T(f, 'Бланк согласия', 'Что это и как работает'); set_par(P(f), 'PDF на лист A4 с данными ', 'объяснение для косметолога, а не для химика')
T(f, 'Полная резервная копия', 'Активы — подробно'); T(f, 'клиенты, схемы, награды, настройки', 'кому подходит, с чем сочетать, на что обратить внимание')
T(f, 'Состав INCI подробнее', 'Технические — коротко'); T(f, '654 компонента: функции и ограничения ЕС', 'зачем консервант или эмульгатор в формуле')
T(f, 'Точные тесты', 'И база ЕС CosIng'); T(f, '~6 000 вопросов проверяются автоматически', 'функции и ограничения — с источником')
swap_pic(B, f, 'Экран t_consent_card', IMG + 'n_inci.png'); swap_pic(B, f, 'Экран t_comp', IMG + 'n_comp.png'); swap_pic(B, f, 'Экран t_backup', IMG + 'n_comp2.png')
set_note(B, f, 'Новое в 4.16. Клиент спрашивает: «А что это за феноксиэтанол?» Раньше был только официальный список функций. Теперь у каждого из 656 компонентов — рассказ для косметолога: у активов подробно — что делает, кому подходит, с чем сочетать; у технических коротко — зачем он в формуле. Ниже по-прежнему данные базы ЕС с источником. Покажите ниацинамид и феноксиэтанол — разница в подаче сразу видна.')

f = N_PX
T(f, 'БАЗА ЗНАНИЙ', 'НОВОЕ В 4.17–4.19 · ДЛЯ ПРОФИ')
T(f, 'Любой ответ о препарате — за 10 секунд', 'Разбор технолога — в каждой из 145 карточек')
T(f, 'Умный поиск', 'Разбор формулы'); T(f, 'по названию, артикулу, активу или состоянию кожи — прощает опечатки и раскладку', 'что в составе и почему это работает — как на семинаре')
T(f, 'Карточка препарата', 'Место в уходе и сочетания'); T(f, 'показания, активы, органолептика, применение', 'с чем назначать, что дальше, в какие схемы входит')
T(f, 'Состав INCI', 'По составу — обратите внимание'); set_par(P(f), '659 компонентов: роль, функции, ', 'отдушка, аллергены, ретиноиды, кислоты — находит само')
T(f, 'Сравнение и заказ', 'Как сказать клиенту'); set_par(P(f), '2–3 препарата рядом; «В заказ» ', 'готовая фраза — кнопка «Скопировать»')
swap_pic(B, f, 'Экран search', IMG + 'n_px.png'); swap_pic(B, f, 'Экран item_1715', IMG + 'n_px2.png'); swap_pic(B, f, 'Экран item_1715_b', IMG + 'n_px3.png')
set_note(B, f, 'Главное новое последних версий. В каждой карточке препарата — блок «Для профи»: разбор формулы так, как его делает технолог на семинаре; место в уходе и сочетания; что учесть по составу — приложение само находит отдушку и аллергены, масла орехов, пшеницу, ретиноиды, кислоты, спирт в начале состава; и готовая фраза для клиента, которую можно скопировать. Покажите на сыворотке Niacinamide — любимом препарате автора.')

f = N_KIT
T(f, 'БАЗА ЗНАНИЙ', 'НОВОЕ В 4.18 · ДЛЯ ПРОФИ В НАБОРАХ')
T(f, 'Любой ответ о препарате — за 10 секунд', 'Каждый из 13 наборов — с логикой протокола')
T(f, 'Умный поиск', 'Логика протокола'); T(f, 'по названию, артикулу, активу или состоянию кожи — прощает опечатки и раскладку', 'зачем каждый шаг и как шаги работают вместе')
T(f, 'Карточка препарата', 'Курс и продолжение дома'); T(f, 'показания, активы, органолептика, применение', 'сколько процедур, с каким интервалом и какой уход дальше')
T(f, 'Состав INCI', 'По составу — по шагам'); set_par(P(f), '659 компонентов: роль, функции, ', 'кислоты, отдушки, аллергены — с номером шага')
T(f, 'Сравнение и заказ', 'Как сказать клиенту'); set_par(P(f), '2–3 препарата рядом; «В заказ» ', 'одна фраза о результате процедуры')
swap_pic(B, f, 'Экран search', IMG + 'n_kit1.png'); swap_pic(B, f, 'Экран item_1715', IMG + 'n_kit2.png'); swap_pic(B, f, 'Экран item_1715_b', IMG + 'n_kit3.png')
set_note(B, f, 'И то же — во всех 13 процедурных наборах. Логика протокола: почему шаги идут именно так. Курс и продолжение дома: сколько процедур и какой уход назначить после. Что учесть по составу — с номерами шагов: на каком шаге кислоты, где отдушка. И фраза для клиента. Для тренеров это готовая методичка по каждому набору.')

# хвосты разбитых абзацев
def blank(f, *runs):
    x = rd(P(f))
    for r_ in runs: x = x.replace(f'<a:t>{r_}</a:t>', '<a:t></a:t>')
    wr(P(f), x)
blank(N_INCI, 'клиента', 'и косметолога')
for f_ in (N_PX, N_KIT): blank(f_, 'ограничения', ' ЕС', 'прямо', 'из', ' карточки')
# 4.12: знакомство и «Что нового» — новые экраны
f = OLD[8]
for a, b in (('Экран onb0', 'o_onb0'), ('Экран onb2', 'o_onb1'), ('Экран onb4', 'o_onb4'), ('Экран whatsnew39', 'o_whatsnew')): swap_pic(B, f, a, IMG + b + '.png')
T(f, 'Знакомство за 4 экрана', 'Знакомство за 5 экранов')
swap_pic(B, OLD[49], 'Экран whatsnew39', IMG + 'o_whatsnew.png')

# ---------- история версии 4 (из 4.12) → до 4.19 ----------
f = OLD[7]
for a, b in (('4.8', '4.8–4.10'), ('Статус специалиста', 'Статус и свои препараты'), ('от жемчуга до чёрного золота, Амбассадор — 5 000 XP', 'награды за знания, другие бренды в протоколах'),
             ('4.9–4.10', '4.11–4.12'), ('Мои препараты', 'Альтернатива и доступ'), ('другие бренды в протоколах; заряды для игры за учёбу', 'замены, 152-ФЗ, KLAPP Pro по личному коду'),
             ('4.11', '4.13–4.15'), ('Альтернатива и закон', 'Программа развития'), ('замены, схемы в заказ, согласие 152-ФЗ, составы по базе ЕС', 'своя схема, «Мой путь», аттестация, Тренерская'),
             ('4.12', '4.16–4.19'), ('KLAPP Pro и доступ по коду', 'Экспертиза в каждой карточке'), ('новое имя, код от менеджера, пробный режим, замены с подробностями', '«Для профи» в 158 карточках, рассказ о 656 компонентах')):
    T(f, a, b)
set_note(B, f, 'Четвёртая версия — про то, как продукт живёт. Выпуск одной кнопкой и обновление по сети, Кабинет на каждый день, база в Google-таблице, секретная игра и новые дизайны. Дальше — статус и свои препараты, альтернативы и доступ по коду, программа развития KLAPP с аттестацией и Тренерской. И последние версии 4.16–4.19 — экспертиза: разбор технолога в каждой карточке и рассказ о каждом компоненте состава. Не зачитывайте строки — покажите масштаб.')
T(OLD[28], 'от менеджера: на 3 месяца или бессрочный VIP', 'от менеджера: на срок и со ступенью программы')

# ---------- правки слайдов 4.15 ----------
T(S(41), '20–30 косметологов через менеджеров', '10–20 косметологов через менеджеров'); T(S(7), '215', '214'); T(S(7), '659', '656')
set_par(P(S(9)), '659 компонентов: роль, функции, ', '656 компонентов: рассказ для косметолога и база ЕС'); blank(S(9), 'ограничения', ' ЕС')
T(S(19), '654 компонента: функции и ограничения ЕС', '656 компонентов: рассказ и база ЕС')
T(S(31), 'описания, применение, активы, наборы, семинары', 'описания, активы, наборы, семинары, «Для профи», компоненты INCI')
T(S(8), 'Знать ассортимент, вести клиента и удивлять его — от поиска до своей схемы ухода', 'Знать ассортимент, вести клиента и удивлять его — от поиска до разбора технолога')

# ---------- по всей презентации ----------
allx = [f'{B}/ppt/slides/{x}' for x in os.listdir(f'{B}/ppt/slides') if x.endswith('.xml')]
alln = [f'{B}/ppt/notesSlides/{x}' for x in os.listdir(f'{B}/ppt/notesSlides') if x.endswith('.xml')]
lays = [f'{B}/ppt/slideLayouts/{x}' for x in os.listdir(f'{B}/ppt/slideLayouts') if x.endswith('.xml')] + [f'{B}/ppt/slideMasters/slideMaster1.xml']
NEW = {P(N_INCI), P(N_PX), P(N_KIT)}
for p in allx + alln + lays:
    s = rd(p)
    s = s.replace('4.15', '4.19').replace('KLAPP Гид', 'KLAPP Pro').replace('KLAPP ГИД', 'KLAPP Pro')
    s = re.sub(r'(<a:t>[^<]*?)\b659 компонент', r'\g<1>656 компонент', s)
    s = re.sub(r'(<a:t>[^<]*?)\b654 компонент', r'\g<1>656 компонент', s)
    if p in allx and p not in NEW:   # «НОВОЕ В 4.x» у старых слайдов — снять
        s = re.sub(r'<a:t>(?:НОВОЕ В [\d.–]+ · )([^<]*)</a:t>', r'<a:t>\1</a:t>', s)
        s = re.sub(r'<a:t>([^<]*?) · НОВОЕ В [\d.–]+</a:t>', r'<a:t>\1</a:t>', s)
    if p in alln:
        s = re.sub(r'<a:t>Новое в (?:версии )?[\d.–]+\. ', '<a:t>', s)
        s = re.sub(r'<a:t>Новое в (?:версии )?[\d.–]+ — ', '<a:t>', s)
    # без нумерации слайдов
    s = re.sub(r'<p:sp>(?:(?!</p:sp>).)*?<p:ph type="sldNum"[^>]*/>.*?</p:sp>', '', s, flags=re.S)
    wr(p, s)
p = P(OLD[18])
if 'ПОВТОРНЫЙ ВИЗИТ · НОВОЕ ' in rd(p): set_par(p, 'ПОВТОРНЫЙ ВИЗИТ · НОВОЕ ', 'ПОВТОРНЫЙ ВИЗИТ')

# ---------- порядок: по нарастающей ----------
ORDER = [S(1), S(2), S(3), S(4), S(5), OLD[6], OLD[7], S(6), S(7), OLD[8],
         S(8), S(9), OLD[13], S(10), S(11), S(12), OLD[16], S(13), OLD[18], S(14), S(15), S(16), S(17), OLD[20], OLD[21], S(18), OLD[23], S(19), N_INCI, N_PX, N_KIT,
         S(20), S(21), S(22), OLD[32], OLD[33], OLD[34], OLD[28], S(23),
         S(24), S(28), OLD[45], OLD[43], OLD[44], OLD[41], S(31), S(25), S(26), S(27), S(32), S(33), S(29), S(30),
         S(34), OLD[47], OLD[49], S(35),
         S(36), S(37), S(38), S(39), S(40), S(41), S(42), S(43), S(44)]
assert len(ORDER) == len(set(ORDER))
rels = dict((t, i) for i, t in re.findall(r'Id="(rId\d+)"[^>]*Target="slides/([^"]+)"', rd(PR)))
px = rd(PX); ids = dict(re.findall(r'<p:sldId id="(\d+)" r:id="(rId\d+)"/>', px)); byr = {v: k for k, v in ids.items()}
lst = ''.join(f'<p:sldId id="{byr[rels[f]]}" r:id="{rels[f]}"/>' for f in ORDER)
px = re.sub(r'<p:sldIdLst>.*?</p:sldIdLst>', f'<p:sldIdLst>{lst}</p:sldIdLst>', px, flags=re.S)
cuts = [S(8), S(20), S(24), S(34), S(36)]
groups, cur = [], []
for f_ in ORDER:
    if f_ in cuts: groups.append(cur); cur = []
    cur.append(f_)
groups.append(cur)
secs = re.findall(r'<p14:section [^>]*>.*?</p14:section>', px, re.S)
assert len(secs) == len(groups), (len(secs), len(groups))
for sec, g in zip(secs, groups):
    ns = re.sub(r'<p14:sldIdLst>.*?</p14:sldIdLst>', '<p14:sldIdLst>' + ''.join(f'<p14:sldId id="{byr[rels[x]]}"/>' for x in g) + '</p14:sldIdLst>', sec, flags=re.S)
    px = px.replace(sec, ns)
wr(PX, px)
print('слайдов:', len(ORDER))
pack(B, '/home/claude/pres/out/KLAPP_Pro_4_19_prezentaciya_komande_polnaya.pptx')
