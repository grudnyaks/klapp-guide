"""Туториалы 4.15 → 4.19: версия, слайд «Для профи», новый «Подробнее» у компонентов INCI, тренерский слайд «Карточка и состав».
python3 tut_fix.py  (распакованные u_tut, u_tutt, u_tutr → out/*.pptx)"""
import os, re, shutil, subprocess, zipfile
from PIL import Image

SK = '/root/.claude/skills/synced/989ffd1f-33d6-4aea-af22-ea1e5f40ff24_1b675244-a2a0-4b6e-9d7b-8a06ace69467/pptx/scripts'
IMG = '/home/claude/pres/mock/'


def rd(p): return open(p, encoding='utf-8').read()
def wr(p, s): open(p, 'w', encoding='utf-8').write(s)


def rep(path, a, b, cnt=1):
    s = rd(path)
    n = s.count(a)
    assert n >= 1, (path, a)
    s = s.replace(a, b) if cnt == 0 else s.replace(a, b, cnt)
    wr(path, s)


def swap_pic(d, slide, picname, img):
    """Заменить картинку с именем picname на img (пропорции — по новой картинке, центр и высота прежние)."""
    sp = f'{d}/ppt/slides/{slide}'; rp = f'{d}/ppt/slides/_rels/{slide}.rels'
    x, r = rd(sp), rd(rp)
    media = f'k419_{os.path.basename(img)}'
    shutil.copy(img, f'{d}/ppt/media/{media}')
    ids = [int(i) for i in re.findall(r'Id="rId(\d+)"', r)]
    rid = f'rId{max(ids) + 1}'
    r = r.replace('</Relationships>', f'<Relationship Id="{rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/{media}"/></Relationships>')
    pics = re.findall(r'<p:pic>.*?</p:pic>', x, re.S)
    p = next(p for p in pics if f'name="{picname}"' in p)
    q = re.sub(r'r:embed="rId\d+"', f'r:embed="{rid}"', p)
    m = re.search(r'<a:off x="(\d+)" y="(\d+)"/>(\s*)<a:ext cx="(\d+)" cy="(\d+)"/>', q)
    ox, oy, sp_, cx, cy = int(m.group(1)), int(m.group(2)), m.group(3), int(m.group(4)), int(m.group(5))
    iw, ih = Image.open(img).size
    ncx = round(cy * iw / ih); nox = ox + (cx - ncx) // 2
    q = q.replace(m.group(0), f'<a:off x="{nox}" y="{oy}"/>{sp_}<a:ext cx="{ncx}" cy="{cy}"/>')
    q = q.replace(f'name="{picname}"', f'name="{picname} 4.19"')
    wr(sp, x.replace(p, q)); wr(rp, r)


def set_par(path, old_first_run, new_text):
    """Абзац, начинающийся с run old_first_run: первый run → new_text, остальные runs абзаца — пустые."""
    s = rd(path)
    i = s.index(f'<a:t>{old_first_run}</a:t>')
    a = s.rindex('<a:p>', 0, i) if '<a:p>' in s[:i] else s.rindex('<a:p ', 0, i)
    b = s.index('</a:p>', i)
    par = s[a:b]
    runs = re.findall(r'<a:t>[^<]*</a:t>', par)
    np_ = par.replace(runs[0], f'<a:t>{new_text}</a:t>', 1)
    for t in runs[1:]:
        np_ = np_.replace(t, '<a:t></a:t>', 1)
    wr(path, s[:a] + np_ + s[b:])


def notes_of(d, slide):
    r = rd(f'{d}/ppt/slides/_rels/{slide}.rels')
    m = re.search(r'Target="\.\./notesSlides/([^"]+)"', r)
    return f'{d}/ppt/notesSlides/{m.group(1)}' if m else None


def set_note(d, slide, text):
    np_ = notes_of(d, slide)
    s = rd(np_)
    ts = re.findall(r'<a:t>[^<]*</a:t>', s)
    s = s.replace(ts[0], f'<a:t>{text}</a:t>', 1)
    wr(np_, s)


def version(d, label):
    for f in ('ppt/slides/slide1.xml', 'ppt/notesSlides/notesSlide1.xml', 'ppt/slideLayouts/slideLayout2.xml'):
        p = f'{d}/{f}'
        if os.path.exists(p) and '4.15' in rd(p):
            wr(p, rd(p).replace('4.15', '4.19'))


def user(d, out):
    version(d, 'инструкция')
    # Содержание и разделитель части 02
    for f in os.listdir(f'{d}/ppt/slides'):
        p = f'{d}/ppt/slides/{f}'
        if f.endswith('.xml') and 'Поиск, каталог, карточка, состав, замены и сравнение' in rd(p):
            rep(p, 'Поиск, каталог, карточка, состав, замены и сравнение', 'Поиск, каталог, карточка, «Для профи», состав и замены', 0)
    # Новый слайд «Для профи» после 12-го
    o = subprocess.run(['python3', f'{SK}/add_slide.py', d, 'slide12.xml', '--after', 'slide12.xml'], capture_output=True, text=True)
    print(o.stdout.strip(), o.stderr.strip()[:300])
    new = re.search(r'(slide\d+\.xml)', o.stdout.split('from')[0]).group(1)
    p = f'{d}/ppt/slides/{new}'
    rep(p, '<a:t>КАРТОЧКА ПРЕПАРАТА</a:t>', '<a:t>ДЛЯ ПРОФИ · НОВОЕ</a:t>')
    rep(p, '<a:t>Любой ответ о препарате — за 10 секунд</a:t>', '<a:t>Разбор технолога — в каждой карточке</a:t>')
    rep(p, '<a:t>Описание, применение, ощущения</a:t>', '<a:t>Разбор формулы</a:t>')
    rep(p, '<a:t>Показания, активы, текстура, аромат, как наносить.</a:t>', '<a:t>Как устроена формула, место в уходе и сочетания.</a:t>')
    rep(p, '<a:t>Нижняя панель</a:t>', '<a:t>По составу — обратите внимание</a:t>')
    rep(p, '<a:t>«В заказ», «Сравнить», «Клиенту», «Поделиться».</a:t>', '<a:t>Отдушка и аллергены, ретиноиды, кислоты, масла орехов.</a:t>')
    rep(p, '<a:t>Пометки</a:t>', '<a:t>Как сказать клиенту</a:t>')
    rep(p, '<a:t>«Скоро в архив» — позиция уходит из ассортимента.</a:t>', '<a:t>Готовая фраза — кнопка «Скопировать».</a:t>')
    swap_pic(d, new, 'Экран an_item', IMG + 'n_px.png')
    swap_pic(d, new, 'Экран t_item_act', IMG + 'n_px2.png')
    if notes_of(d, new):
        set_note(d, new, 'Блок «Для профи» есть во всех 145 препаратах и 13 наборах: прокрутите карточку вниз. Фразу для клиента можно скопировать и отправить в мессенджер.')
    # Состав: новый «Подробнее»
    p = f'{d}/ppt/slides/slide13.xml'
    first = 'Функции и ограничения по официальной базе ЕС CosIng, ' if '<a:t>Функции и ограничения по официальной базе ЕС CosIng, </a:t>' in rd(p) else 'Функции и ограничения по официальной базе ЕС CosIng, со ссылкой.'
    set_par(p, first, 'Рассказ для косметолога: что это, как работает, кому подходит. Ниже — база ЕС CosIng.')
    swap_pic(d, 'slide13.xml', 'Экран t_comp', IMG + 'n_comp.png')
    set_note(d, 'slide13.xml', 'Удобно, когда клиент спрашивает «что это за компонент?»: у каждого из 656 компонентов — рассказ для косметолога и данные базы ЕС с источником.')
    # Сценарий 5
    p = f'{d}/ppt/slides/slide49.xml'
    rep(p, '<a:t>Объяснение и «Подробнее» — база ЕС CosIng со ссылкой.</a:t>', '<a:t>«Подробнее» — рассказ о компоненте и база ЕС CosIng.</a:t>')
    rep(p, '<a:t>«Поделиться» — фирменная рекомендация.</a:t>', '<a:t>«Как сказать клиенту» в «Для профи» или «Поделиться».</a:t>')
    swap_pic(d, 'slide49.xml', 'Экран t_comp', IMG + 'n_comp.png')
    pack(d, out)


def trainer(d, out):
    version(d, 'для тренера')
    p = f'{d}/ppt/slides/slide12.xml'
    rep(p, '<a:t>Показания, активы, ощущения, применение — без бумажных каталогов.</a:t>', '<a:t>Показания, активы, применение и «Для профи»: разбор формулы и фраза для клиента.</a:t>')
    rep(p, '<a:t>Нажмите на компонент — роль, функции и ограничения по базе ЕС CosIng.</a:t>', '<a:t>Компонент → «Подробнее»: рассказ для косметолога и данные базы ЕС CosIng.</a:t>')
    swap_pic(d, 'slide12.xml', 'Экран an_item', IMG + 'n_px.png')
    set_note(d, 'slide12.xml', 'Хорошее упражнение: «найдите в составе ниацинамид и скажите, зачем он здесь», а потом сверьтесь с «Для профи» и «Подробнее» у компонента.')
    pack(d, out)


def pack(d, out):
    subprocess.run(['python3', f'{SK}/clean.py', d], capture_output=True)
    if os.path.exists(out): os.remove(out)
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        ct = f'{d}/[Content_Types].xml'
        z.write(ct, '[Content_Types].xml')
        for root, _, files in os.walk(d):
            for f in files:
                full = os.path.join(root, f); arc = os.path.relpath(full, d)
                if arc != '[Content_Types].xml': z.write(full, arc)
    print('ok', out)


O = '/home/claude/pres/out/'
user('u_tut', O + 'KLAPP_Pro_4_19_tutorial_16x9.pptx')
user('u_tutt', O + 'KLAPP_Pro_4_19_tutorial_telefon.pptx')
trainer('u_tutr', O + 'KLAPP_Pro_4_19_tutorial_trenera_16x9.pptx')
