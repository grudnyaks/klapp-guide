#!/usr/bin/env python3
"""База KLAPP Pro ⇄ таблица (Google-таблица / xlsx).

  python3 tools/sheet_base.py export OUT.xlsx           выгрузить текущую базу в таблицу
  python3 tools/sheet_base.py import IN.xlsx            показать, что изменится (ничего не пишет)
  python3 tools/sheet_base.py import IN.xlsx --write    записать data3.json и edu.json
  python3 tools/sheet_base.py import URL --write        то же, таблица по ссылке (выгрузка xlsx из Google)

Запуск из папки src. Код выхода 1 — ошибки в таблице (база не меняется).

Принцип: в таблице только тексты, которые правит человек. У каждой строки ключ
(ID линии; формат + артикул препарата; артикул набора; номер шага; ID тренера).
Всё вычисляемое (INCI и его разбор, связи с глоссарием, органолептика, нормы
расхода, составы шагов) берётся из текущей базы по ключу и в таблицу не выходит.
Этап 1: препараты, наборы и шаги можно править, но не добавлять/удалять
(для нового препарата нужен состав — это через конвейер). Активы, семинары,
направления и тренеров можно добавлять, удалять и переставлять свободно.
"""
import json, re, sys, os, io, copy, urllib.request

DATA, EDU = 'data3.json', 'edu.json'
FMT_RU = {'pro': 'Кабинет', 'home': 'Дом'}
FMT_KEY = {v.lower(): k for k, v in FMT_RU.items()}
YES = {'да', 'yes', '1', 'true', '+', 'x', 'х'}

# ---------- описание листов ----------
# (заголовок, ключ в JSON, тип) ; типы: s — строка (всегда есть), so — строка (ключ только если заполнено),
# i — целое, l — список строк по строке в ячейке, key — ключ строки (менять нельзя)
LINES = [('ID линии', 'id', 'key'), ('Порядок', 'order', 'i'), ('Название', 'name', 's'), ('Полное название', 'full', 's'),
         ('Группа', 'group', 's'), ('Задача', 'task', 's'), ('Специализация', 'spec', 's'), ('Слоган', 'tagline', 's'),
         ('Скоро в продаже', 'soon', 'so')]
PRODS = [('ID линии', None, 'key'), ('Формат', None, 'key'), ('Артикул', 'art', 'key'),
         ('Шаг №', 'step', 'i'), ('Шаг', 'stepName', 's'), ('Когда', 'when', 's'),
         ('Название', 'name', 's'), ('Название (англ.)', 'en', 'so'), ('Объём', 'vol', 's'), ('pH', 'ph', 's'),
         ('Описание', 'desc', 's'), ('Применение', 'how', 's'), ('Важно', 'nb', 's'), ('Эффекты', 'effects', 'l'),
         ('Идеально для', 'ideal', 's'),
         # 4.11: статус и органолептика (необязательные столбцы: если их нет в таблице — значения в базе не меняются)
         ('Статус', 'status', 'st'), ('Текстура', 'org.tex', 'o'), ('Цвет', 'org.col', 'o'), ('Аромат', 'org.aroma', 'o'),
         ('Ощущения', 'org.feel', 'o'), ('Финиш', 'org.fin', 'o'),
         # 4.11: ручной список замен для кнопки «Альтернатива» (артикулы через запятую; пусто — приложение подбирает само)
         ('Альтернативы (арт.)', 'alt', 'al')]
OPTIONAL = {'Статус', 'Текстура', 'Цвет', 'Аромат', 'Ощущения', 'Финиш', 'Альтернативы (арт.)', 'Ступень', 'Тренер'}
ALLARTS = set()
ST_RU = {'soon': 'Скоро в архив', 'arch': 'Архив'}
ST_KEY = {v.lower(): k for k, v in ST_RU.items()}
PRO_ONLY, HOME_ONLY = {'step', 'stepName', 'ideal'}, {'when'}
ACTS = [('Где', None, 'key'), ('Артикул', None, 'key'), ('Шаг №', None, 'key'),
        ('Актив', 'n', 's'), ('Действие', 't', 'so'), ('Глоссарий', 'g', 'g'), ('Второстепенный', 'x', 'b')]
KITS = [('ID линии', None, 'key'), ('Артикул', None, 'key'), ('Название', 'title', 's'), ('Подзаголовок', 'sub', 's'),
        ('Метки', 'tags', 's'), ('Артикулы и упаковки', 'arts', 'l'), ('Время', 'time', 's'), ('Курс', 'course', 's'),
        ('Частота', 'freq', 's'), ('Состав набора', 'composition', 'l'), ('Вступление', 'intro', 's'),
        ('Преимущества', 'bullets', 'l'), ('Особенность', 'feature', 's'), ('Идеально для', 'ideal', 'l'),
        ('Статус', 'status', 'st'), ('Альтернативы (арт.)', 'alt', 'al')]
STEPS = [('Набор (артикул)', None, 'key'), ('Шаг №', None, 'key'), ('Название', 'name', 's'), ('Дозировка', 'dose', 's'),
         ('Метки', 'tags', 's'), ('Описание', 'desc', 's'), ('Как выполнять', 'how', 's')]
SEMS = [('Направление №', 'd', 'i'), ('Название', 't', 's'), ('Кратко', 's', 's'), ('Для кого', 'who', 'l'),
        ('Формат', 'fmt', 's'), ('Программа', 'prog', 'p'), ('Практика', 'prac', 'l'), ('Метка', 'b', 'so'),
        ('Тренер (ID)', 'tr', 'so')]
DIRS = [('№', None, 'n'), ('Название', 'n', 's'), ('Описание', 'd', 's'), ('Для кого', 'who', 's')]
TRS = [('ID', 'id', 'key'), ('Имя', 'n', 's'), ('Роль', 'r', 's'), ('Стаж', 'y', 's'), ('Любимый препарат', 'fav', 's'),
       ('Девиз', 'm', 's'), ('О тренере', 'd', 's'), ('Темы', 'topics', 's')]

# 4.11: необязательные листы — энциклопедия, схемы ухода, состояния кожи (если листа нет — эти данные не меняются)
GLS = [('ID', 'id', 'key'), ('Название', 'n', 's'), ('Описание', 'd', 's')]
SCH = [('Группа', 'grp', 'sg'), ('Название', 'title', 's'), ('Пояснение', 'note', 'so'),
       ('Рутина (арт.)', 'r', 'arts'), ('Расширение (арт.)', 'x', 'arts'), ('В кабинете (арт.)', 'p', 'arts')]
SYMS = [('ID', 'id', 'key'), ('Название', 'n', 's'), ('Рекомендации (арт.)', 'r', 'arts')]
SG_RU = {'task': 'По задаче', 'type': 'По типу кожи', 'age': 'По возрасту'}
SG_KEY = {v.lower(): k for k, v in SG_RU.items()}
# 4.12: журнал кодов доступа. Хранится в access.json (в приложение НЕ попадает — там имена),
# в базу приложения уходят только номера отключённых кодов (data3.json → revoked).
ACCS = [('Номер кода', 'i', 's'), ('Имя', 'n', 's'), ('Салон', 's', 's'), ('Выдан', 'd', 's'),
        ('Действует до', 'e', 's'), ('Отключён', 'off', 's'), ('Комментарий', 'note', 's'), ('Ступень', 'st', 's'), ('Тренер', 'tr', 's')]
ACCESS = 'access.json'
NOTES = []       # 4.20: предупреждения, которые не останавливают импорт
ACC_NEW = None   # прочитанный из таблицы журнал (do_import записывает его в access.json)
# 4.20: блок «Для профи» (px) и рассказы о компонентах INCI (comps.more)
PXS = [('Ключ', 'key', 'key'), ('Название', 'n', 'key'), ('Разбор формулы', 'f', 's'), ('Место в уходе', 'use', 's'),
       ('Как сказать клиенту', 'say', 's')]
CMS = [('Компонент INCI', 'n', 'key'), ('Рассказ', 'more', 's')]
PX_FMT = {'home': 'Дом', 'pro': 'Кабинет'}
# 4.23: наличие на складе центрального офиса (по прайсу, раз в неделю)
STOCKS = [('Артикул', 'art', 'key'), ('Название', 'n', 'key'), ('Где', 'w', 'key'), ('Статус', 'st', 's'), ('Актуально на', 'date', 's')]
STK_RU = {'': 'в наличии', 'o': 'нет в наличии', 's': 'скоро в продаже'}
STK_IN = {v: k for k, v in STK_RU.items()}
# 4.28: предложения на главной — по датам и для части пользователей
OFFS = [('Заголовок', 't', 's'), ('Текст', 'x', 's'), ('Кнопка', 'b', 's'), ('Ссылка или артикул', 'u', 's'), ('С', 'from', 's'), ('По', 'to', 's'), ('Кому', 'who', 's')]
OFF_WHO = {'все': 'all', 'без кода': 'demo', 'косметологи': 'c', 'менеджеры': 'm', 'тренеры': 't', 'партнёры': 'p', 'партнеры': 'p', 'кураторы': 'k', 'региональные менеджеры': 'r',
           'в программе': 'prog', 'не в программе': 'noprog', 'ступень 1': 's1', 'ступень 2': 's2', 'ступень 3': 's3', 'ступень 4': 's4'}
OFF_RU = {'all': 'все', 'demo': 'без кода', 'c': 'косметологи', 'm': 'менеджеры', 't': 'тренеры', 'p': 'партнёры', 'k': 'кураторы', 'r': 'региональные менеджеры',
          'prog': 'в программе', 'noprog': 'не в программе', 's1': 'ступень 1', 's2': 'ступень 2', 's3': 'ступень 3', 's4': 'ступень 4'}
OPT_SHEETS = ['Энциклопедия', 'Схемы ухода', 'Состояния кожи', 'Доступы', 'Для профи', 'Компоненты INCI', 'Наличие', 'Предложения']
SHEETS = ['Как заполнять', 'Линии', 'Препараты', 'Активы', 'Наборы', 'Шаги процедур', 'Семинары', 'Направления',
          'Тренеры', 'Глоссарий (справка)']

HELP = [
    'KLAPP Pro — база препаратов. Правки отсюда попадают в приложение после кнопки «База из таблицы» на GitHub.',
    '',
    'ГЛАВНОЕ',
    '• Серые столбцы — ключи (ID линии, формат, артикул, номер шага). Их не меняйте: по ним приложение находит препарат.',
    '• Списки (Эффекты, Для кого, Состав набора и т. п.) — по одному пункту на строку внутри ячейки. Новая строка в ячейке: Ctrl+Enter (на Mac — Cmd+Enter).',
    '• Программа семинара — по строке на тему: «Тема — описание» (через длинное тире с пробелами).',
    '• Порядок строк = порядок в приложении. Строки можно переставлять внутри линии.',
    '• «Статус» препарата или набора: пусто — в продаже; «Скоро в архив» — плашка на фото и в списках; «Архив» — убирается из каталога, поиска, тестов и подбора (у клиентов, в визитах и заказах остаётся). Так выводят позиции из ассортимента.',
    '• Органолептика (Текстура, Цвет, Аромат, Ощущения, Финиш) правится прямо здесь. Не добавляйте шаблонную пометку «· с отдушкой» к готовому описанию аромата.',
    '• «Альтернативы (арт.)» — до трёх артикулов через запятую: их покажет кнопка «Альтернатива» в карточке. Пусто — приложение подберёт замену само (по задачам и активам).',
    '• Пустая ячейка = пусто в приложении. Для «Название (англ.)», «Скоро в продаже», «Метка», «Тренер», «Действие» — поле просто не показывается.',
    '',
    'ЧТО МОЖНО',
    '• Править любые тексты препаратов, наборов, шагов процедур, линий.',
    '• Добавлять, удалять и переставлять активы препаратов (лист «Активы»), семинары, направления, тренеров.',
    '• Глоссарий в листе «Активы» — ID из листа «Глоссарий (справка)», через запятую; так актив связывается со статьёй глоссария.',
    '',
    '• Энциклопедия: править названия и тексты статей (ID не менять).',
    '• Схемы ухода: менять, добавлять, удалять и переставлять схемы. Артикулы — по одному на строку; «Группа» — «По задаче», «По типу кожи» или «По возрасту».',
    '• Доступы: журнал кодов (столбец «Ступень» — ступень программы развития, с которой выдан код; «Тренер» — «да», если код открывает Тренерскую). Строку для нового кода вставляет генератор кодов (кнопка «Строка для таблицы»). Чтобы отключить код — «да» в столбце «Отключён» и запуск выпуска: при следующем открытии приложения код перестанет работать. Лист видят все, у кого есть ссылка на таблицу.',
    '• Наличие: что есть на складе центрального офиса. Раз в неделю по свежему прайсу: в «Актуально на» (строка 2) — дата прайса, в «Статус» — «в наличии», «нет в наличии» или «скоро в продаже» (список в ячейке; пусто = нет в наличии). Артикул, название и «Где» не менять. В приложении у отсутствующих «В заказ» заменяется на «Замена», цены не показываются.',
    '• Предложения: плашки на главной. «С» и «По» — даты вида 01.12.2026 (пусто — без ограничения). «Кому» — через запятую: все, без кода, косметологи, менеджеры, тренеры, партнёры, кураторы, региональные менеджеры, в программе, не в программе, ступень 1–4 (пусто — все). «Ссылка или артикул» — адрес сайта (https://…) или артикул препарата/набора. Показываются до двух плашек; пользователь может скрыть плашку крестиком.',
    '• Для профи: тексты блока «Для профи» в карточках препаратов и наборов. Ключ: home:арт. — домашний уход, pro:арт. — кабинет, kit:арт. — набор (ключ и название не менять). Пустые все три текста — блок в карточке не показывается. Строки не добавлять: новый ключ будет ошибкой.',
    '• Компоненты INCI: «Рассказ» — текст под кнопкой «Подробнее» у компонента состава (абзацы через пустую строку). Название компонента не менять. Пустой рассказ — кнопка показывает только ссылку на базу ЕС.',
    '• Состояния кожи (подбор по жалобе): менять название и список рекомендованных артикулов домашнего ухода — порядок важен, первые показываются выше.',
    '',
    'ЧЕГО ПОКА НЕЛЬЗЯ (будет ошибка, база не изменится)',
    '• Добавлять и удалять препараты, наборы и шаги процедур, переносить препарат в другую линию — нужен состав INCI, это делается отдельно.',
    '• Менять составы INCI и глоссарий — они в базе и здесь не показываются.',
    '',
    'ЕСЛИ ОШИБКА',
    'Проверка напишет лист, строку и что не так. Пока ошибка не исправлена, у пользователей остаётся прежняя база — ничего не сломается.',
]


# ---------- общие ----------
def load():
    return json.load(open(DATA, encoding='utf-8')), json.load(open(EDU, encoding='utf-8'))


def kit_art(k):
    m = re.match(r'арт\.\s*(\S+)', (k.get('arts') or [''])[0])
    return m.group(1) if m else k['title']


def prog_cell(prog):
    return '\n'.join(a + ' — ' + b for a, b in prog)


def getk(obj, k):
    if k.startswith('org.'):
        return (obj.get('org') or {}).get(k[4:], '')
    return obj.get(k)


def to_cell(v, t):
    if t == 'arts':
        return '\n'.join((x['a'] if isinstance(x, dict) else x) for x in (v or []))
    if t == 'sg':
        return SG_RU.get(v or '', v or '')
    if t == 'al':
        return ', '.join(v or [])
    if t == 'st':
        return ST_RU.get(v or '', '')
    if t == 'o':
        return v or ''
    if t in ('s', 'so', 'key'):
        return v if v is not None else ''
    if t == 'i':
        return v
    if t == 'l':
        return '\n'.join(v or [])
    if t == 'g':
        return ', '.join(v or [])
    if t == 'b':
        return 'да' if v else ''
    if t == 'p':
        return prog_cell(v or [])
    raise ValueError(t)


# ---------- выгрузка ----------
def stock_list(d):
    """4.23: все артикулы каталога для листа «Наличие»: [артикул, название, где]."""
    out, seen = [], set()
    for L in d['lines']:
        for f, w in (('pro', 'Кабинет'), ('home', 'Дом')):
            for p in L[f]:
                for a in re.split(r'\s*/\s*', str(p['art'])):
                    if a and a not in seen:
                        seen.add(a); out.append([a, f'{L["name"]} · {p["name"]}', w])
        for k in L['kits']:
            for v in k.get('arts') or []:
                a = re.sub(r'^арт\.\s*', '', v).split('·')[0].strip()
                if a and a not in seen:
                    seen.add(a); out.append([a, f'{L["name"]} · набор «{k.get("sub") or k.get("title")}»', 'Набор'])
    return out


def export(out):
    from openpyxl import Workbook
    from openpyxl.styles import Font, PatternFill, Alignment
    from openpyxl.utils import get_column_letter
    d, e = load()
    wb = Workbook()
    wb.remove(wb.active)
    KEYF = PatternFill('solid', fgColor='E6E6E3')
    OFF = PatternFill('solid', fgColor='F4F4F2')
    HEAD = PatternFill('solid', fgColor='FF4438')

    def sheet(name, cols, rows, widths=None, off=None):
        ws = wb.create_sheet(name)
        ws.append([c[0] for c in cols])
        for i, c in enumerate(cols, 1):
            h = ws.cell(1, i)
            h.font = Font(bold=True, color='FFFFFF')
            h.fill = HEAD
            h.alignment = Alignment(wrap_text=True, vertical='top')
        for r in rows:
            ws.append(r)
        for ri in range(2, ws.max_row + 1):
            for ci, c in enumerate(cols, 1):
                cell = ws.cell(ri, ci)
                cell.number_format = '@' if c[2] != 'i' else '0'
                cell.alignment = Alignment(wrap_text=True, vertical='top')
                if c[2] == 'key':
                    cell.fill = KEYF
                if off and off(ri - 2, c):
                    cell.fill = OFF
        for i, c in enumerate(cols, 1):
            w = (widths or {}).get(c[0]) or (12 if c[2] in ('key', 'i', 'b') else 30)
            ws.column_dimensions[get_column_letter(i)].width = w
        ws.freeze_panes = 'A2' if cols[0][2] != 'key' else ('C2' if len([c for c in cols if c[2] == 'key']) > 1 else 'B2')
        ws.auto_filter.ref = ws.dimensions
        return ws

    ws = wb.create_sheet('Как заполнять')
    for line in HELP:
        ws.append([line])
    ws.column_dimensions['A'].width = 140
    for r in ws.iter_rows():
        r[0].alignment = Alignment(wrap_text=True)
        if r[0].value and r[0].value.isupper():
            r[0].font = Font(bold=True)

    sheet('Линии', LINES, [[to_cell(L.get(k), t) for _, k, t in LINES] for L in d['lines']],
          {'Слоган': 50, 'Скоро в продаже': 40})

    rows, kinds = [], []
    for L in d['lines']:
        for f in ('pro', 'home'):
            for p in L[f]:
                r = []
                for h, k, t in PRODS:
                    if h == 'ID линии': r.append(L['id'])
                    elif h == 'Формат': r.append(FMT_RU[f])
                    elif (f == 'pro' and k in HOME_ONLY) or (f == 'home' and k in PRO_ONLY): r.append(None)
                    else: r.append(to_cell(getk(p, k) if k.startswith('org.') else p.get(k, '' if t != 'i' else None), t))
                rows.append(r); kinds.append(f)
    sheet('Препараты', PRODS, rows, {'Название': 32, 'Описание': 60, 'Применение': 50, 'Важно': 40, 'Эффекты': 34,
                                    'Идеально для': 40, 'Шаг': 16, 'Когда': 12, 'Статус': 16, 'Текстура': 30, 'Цвет': 26,
                                    'Аромат': 40, 'Ощущения': 34, 'Финиш': 26},
          off=lambda i, c: (kinds[i] == 'pro' and c[1] in HOME_ONLY) or (kinds[i] == 'home' and c[1] in PRO_ONLY))

    rows = []
    for L in d['lines']:
        for f in ('pro', 'home'):
            for p in L[f]:
                for a in p['actives']:
                    rows.append([FMT_RU[f], p['art'], None] + [to_cell(a.get(k), t) for _, k, t in ACTS[3:]])
        for k in L['kits']:
            for si, s in enumerate(k['steps'], 1):
                for a in s['actives']:
                    rows.append(['Набор', kit_art(k), si] + [to_cell(a.get(kk), t) for _, kk, t in ACTS[3:]])
    sheet('Активы', ACTS, rows, {'Где': 10, 'Актив': 40, 'Действие': 55, 'Глоссарий': 28, 'Второстепенный': 14})

    sheet('Наборы', KITS, [[L['id'], kit_art(k)] + [to_cell(k.get(kk), t) for _, kk, t in KITS[2:]]
                           for L in d['lines'] for k in L['kits']],
          {'Вступление': 45, 'Преимущества': 45, 'Идеально для': 45, 'Состав набора': 36})
    sheet('Шаги процедур', STEPS, [[kit_art(k), si] + [to_cell(s.get(kk), t) for _, kk, t in STEPS[2:]]
                                   for L in d['lines'] for k in L['kits'] for si, s in enumerate(k['steps'], 1)],
          {'Описание': 70, 'Как выполнять': 80, 'Метки': 40})
    sheet('Семинары', SEMS, [[to_cell(s.get(k), t) for _, k, t in SEMS] for s in e['sem']],
          {'Название': 40, 'Программа': 70, 'Для кого': 45, 'Практика': 45, 'Кратко': 40})
    sheet('Направления', DIRS, [[i] + [to_cell(x.get(k), t) for _, k, t in DIRS[1:]] for i, x in enumerate(e['dirs'], 1)],
          {'Описание': 70, 'Для кого': 45})
    sheet('Тренеры', TRS, [[to_cell(x.get(k), t) for _, k, t in TRS] for x in e['tr']], {'О тренере': 80, 'Роль': 50})
    sheet('Энциклопедия', GLS, [[g['id'], g['n'], g.get('d', '')] for g in d['gloss']], {'Название': 36, 'Описание': 90})
    sheet('Схемы ухода', SCH, [[to_cell(sc.get(k), t) for _, k, t in SCH] for sc in d.get('schemes', [])],
          {'Название': 34, 'Пояснение': 70, 'Рутина (арт.)': 16, 'Расширение (арт.)': 16, 'В кабинете (арт.)': 16, 'Группа': 16})
    sheet('Состояния кожи', SYMS, [[x['id'], x['n'], to_cell(x.get('r'), 'arts')] for x in d.get('symptoms', [])],
          {'Название': 34, 'Рекомендации (арт.)': 22})
    pxr = []
    for L in d['lines']:
        for f in ('home', 'pro'):
            for p in L[f]:
                x = p.get('px') or {}
                pxr.append([f'{f}:{p["art"]}', f'{PX_FMT[f]} · {p["name"]} {L["name"]}', x.get('f', ''), x.get('use', ''), x.get('say', '')])
        for k in L['kits']:
            x = k.get('px') or {}
            pxr.append([f'kit:{kit_art(k)}', f'Набор · {k["title"]}', x.get('f', ''), x.get('use', ''), x.get('say', '')])
    sheet('Для профи', PXS, pxr, {'Ключ': 13, 'Название': 34, 'Разбор формулы': 70, 'Место в уходе': 60, 'Как сказать клиенту': 45})
    sheet('Компоненты INCI', CMS, [[c['n'], c.get('more', '')] for c in d.get('comps', [])], {'Компонент INCI': 40, 'Рассказ': 110})
    stk = d.get('stock') or {}
    sd = stk.get('d', '')
    srows = []
    for r in stock_list(d):
        srows.append([r[0], r[1], r[2], STK_RU[(stk.get('s') or {}).get(r[0], '')], ''])
    if srows and sd:
        srows[0][4] = sd[8:10] + '.' + sd[5:7] + '.' + sd[:4]
    ws_st = sheet('Наличие', STOCKS, srows, {'Артикул': 12, 'Название': 52, 'Где': 10, 'Статус': 18, 'Актуально на': 16})
    from openpyxl.worksheet.datavalidation import DataValidation
    dv = DataValidation(type='list', formula1='"в наличии,нет в наличии,скоро в продаже"', allow_blank=True)
    ws_st.add_data_validation(dv)
    dv.add(f'D2:D{max(2, len(srows) + 1)}')
    dd = lambda v: (v[8:10] + '.' + v[5:7] + '.' + v[:4]) if v else ''
    sheet('Предложения', OFFS, [[o.get('t', ''), o.get('x', ''), o.get('b', ''), o.get('u', ''), dd(o.get('from', '')), dd(o.get('to', '')), ', '.join(OFF_RU.get(w, w) for w in o.get('who', []))] for o in d.get('offers', [])],
          {'Заголовок': 34, 'Текст': 60, 'Кнопка': 18, 'Ссылка или артикул': 30, 'С': 12, 'По': 12, 'Кому': 30})
    acc = json.load(open(ACCESS, encoding='utf-8')) if os.path.exists(ACCESS) else []
    sheet('Доступы', ACCS, [[x.get(k, '') for _, k, _ in ACCS] for x in acc],
          {'Номер кода': 14, 'Имя': 28, 'Салон': 28, 'Выдан': 13, 'Действует до': 14, 'Отключён': 11, 'Комментарий': 40, 'Ступень': 14, 'Тренер': 10})
    gl = sheet('Глоссарий (справка)', [('ID', None, 'key'), ('Название', None, 's')],
               [[g['id'], g['n']] for g in d['gloss']], {'Название': 50})
    gl.sheet_properties.tabColor = '999999'
    wb.save(out)
    print('выгружено:', out)


# ---------- загрузка ----------
class Err(Exception):
    pass


def norm_str(v):
    if v is None:
        return ''
    if isinstance(v, float) and v.is_integer():
        v = int(v)
    s = str(v).replace('\r\n', '\n').replace('\r', '\n').replace(' ', ' ')
    return '\n'.join(re.sub(r'[ \t]+', ' ', x).strip() for x in s.split('\n')).strip()


def norm_int(v, where):
    s = norm_str(v)
    if s == '':
        return None
    try:
        f = float(s.replace(',', '.'))
    except ValueError:
        raise Err(f'{where}: нужно число, а там «{s}»')
    if not f.is_integer():
        raise Err(f'{where}: нужно целое число, а там «{s}»')
    return int(f)


def read_book(src):
    from openpyxl import load_workbook
    if re.match(r'https?://', src):
        url = src
        m = re.search(r'/spreadsheets/d/([\w-]+)', src)
        if m and 'export' not in src:
            url = f'https://docs.google.com/spreadsheets/d/{m.group(1)}/export?format=xlsx'
        raw = urllib.request.urlopen(url, timeout=60).read()
        if raw[:2] != b'PK':
            raise Err('по ссылке пришла не таблица. Проверьте доступ: «Все, у кого есть ссылка» → «Читатель».')
        wb = load_workbook(io.BytesIO(raw), data_only=True)
    else:
        wb = load_workbook(src, data_only=True)
    out = {}
    for name in SHEETS[1:-1]:
        if name not in wb.sheetnames:
            raise Err(f'нет листа «{name}»')
        ws = wb[name]
        rows = list(ws.iter_rows(values_only=True))
        head = [norm_str(h) for h in rows[0]]
        recs = []
        for i, r in enumerate(rows[1:], 2):
            if all(norm_str(v) == '' for v in r):
                continue
            recs.append((i, {h: (r[j] if j < len(r) else None) for j, h in enumerate(head) if h}))
        out[name] = (head, recs)
    for name in OPT_SHEETS:
        if name not in wb.sheetnames:
            continue
        ws = wb[name]
        rows = list(ws.iter_rows(values_only=True))
        if not rows:
            continue
        head = [norm_str(h) for h in rows[0]]
        recs = []
        for i, r in enumerate(rows[1:], 2):
            if all(norm_str(v) == '' for v in r):
                continue
            recs.append((i, {h: (r[j] if j < len(r) else None) for j, h in enumerate(head) if h}))
        out[name] = (head, recs)
    return out


def cols_check(book, name, cols, errs):
    head = book[name][0]
    miss = [c[0] for c in cols if c[0] not in head and c[0] not in OPTIONAL]
    if miss:
        errs.append(f'«{name}»: нет столбцов {", ".join("«"+m+"»" for m in miss)} (переименованы или удалены)')
        return False
    return True


def cell_val(rec, h, k, t, where, errs, gloss=None):
    v = rec.get(h)
    try:
        if t == 'arts':
            return [x.strip() for x in re.split(r'[,;\n]', norm_str(v)) if x.strip()]
        if t == 'sg':
            s = norm_str(v).lower()
            if s not in SG_KEY:
                errs.append(f'{where}, «{h}»: нужно «По задаче», «По типу кожи» или «По возрасту», а там «{norm_str(v)}»')
                return None
            return SG_KEY[s]
        if t == 'al':
            arts = [x.strip() for x in re.split(r'[,;\n]', norm_str(v)) if x.strip()]
            bad = [x for x in arts if ALLARTS and x not in ALLARTS]
            if bad:
                errs.append(f'{where}, «{h}»: нет таких артикулов: {", ".join(bad)}')
            if len(arts) > 3:
                errs.append(f'{where}, «{h}»: не больше трёх артикулов')
            return [x for x in arts if x not in bad][:3]
        if t == 'st':
            s = norm_str(v).lower()
            if s and s not in ST_KEY:
                errs.append(f'{where}, «{h}»: нужно пусто, «Скоро в архив» или «Архив», а там «{norm_str(v)}»')
                return None
            return ST_KEY.get(s, '')
        if t == 'o':
            return norm_str(v)
        if t in ('s', 'so', 'key'):
            return norm_str(v)
        if t == 'i':
            return norm_int(v, where + f', «{h}»')
        if t == 'l':
            return [x for x in norm_str(v).split('\n') if x]
        if t == 'b':
            return 1 if norm_str(v).lower() in YES else None
        if t == 'g':
            ids = [x.strip() for x in re.split(r'[,;\n]', norm_str(v)) if x.strip()]
            bad = [x for x in ids if gloss is not None and x not in gloss]
            if bad:
                errs.append(f'{where}, «{h}»: нет в глоссарии: {", ".join(bad)} (см. лист «Глоссарий (справка)»)')
            return ids
        if t == 'p':
            out = []
            for x in [x for x in norm_str(v).split('\n') if x]:
                m = re.split(r'\s+[—–-]\s+', x, maxsplit=1)
                if len(m) != 2:
                    errs.append(f'{where}, «{h}»: строка «{x[:50]}» — нужно «Тема — описание»')
                    continue
                out.append([m[0], m[1]])
            return out
    except Err as ex:
        errs.append(str(ex))
        return None
    raise ValueError(t)


def put(obj, k, t, v):
    """Записать значение по правилам типа (so — убрать ключ, если пусто)."""
    if t == 'o':
        o = obj.setdefault('org', {})
        o[k[4:]] = v or ''
        return
    if t == 'st':
        if v in ('', None): obj.pop(k, None)
        else: obj[k] = v
        return
    if t == 'al':
        if not v: obj.pop(k, None)
        else: obj[k] = v
        return
    if t == 'so' or t == 'b':
        if v in ('', None):
            obj.pop(k, None)
        else:
            obj[k] = v
    elif t == 'i' and v is None:
        obj.pop(k, None)
    else:
        obj[k] = v


def apply(book, d0, e0):
    d, e = copy.deepcopy(d0), copy.deepcopy(e0)
    errs = []
    NOTES.clear()
    gloss = {g['id'] for g in d['gloss']}
    ALLARTS.clear()
    for L in d['lines']:
        for fm in ('pro', 'home'):
            ALLARTS.update(str(p['art']) for p in L[fm])
        ALLARTS.update(kit_art(k) for k in L['kits'])
    for name, cols in (('Линии', LINES), ('Препараты', PRODS), ('Активы', ACTS), ('Наборы', KITS),
                       ('Шаги процедур', STEPS), ('Семинары', SEMS), ('Направления', DIRS), ('Тренеры', TRS)):
        cols_check(book, name, cols, errs)
    if errs:
        return None, None, errs

    # --- линии
    LB = {L['id']: L for L in d['lines']}
    seen = []
    for i, r in book['Линии'][1]:
        w = f'«Линии», строка {i}'
        lid = norm_str(r.get('ID линии'))
        if lid not in LB:
            errs.append(f'{w}: неизвестный ID линии «{lid}» (добавлять линии пока нельзя)'); continue
        if lid in seen:
            errs.append(f'{w}: линия «{lid}» повторяется'); continue
        seen.append(lid)
        for h, k, t in LINES[1:]:
            v = cell_val(r, h, k, t, w, errs)
            if t == 'i' and v is None:
                errs.append(f'{w}: пустой «{h}»'); continue
            put(LB[lid], k, t, v)
    for lid in LB:
        if lid not in seen:
            errs.append(f'«Линии»: пропала линия «{lid}» (удалять линии нельзя)')
    if not errs:
        d['lines'] = [LB[x] for x in seen]

    # --- препараты
    PB = {(L['id'], f, p['art']): p for L in d['lines'] for f in ('pro', 'home') for p in L[f]}
    byart = {(f, p['art']): L['id'] for (L_id, f, a), p in PB.items() for L in [LB[L_id]]}
    neworder = {(L['id'], f): [] for L in d['lines'] for f in ('pro', 'home')}
    seenp = set()
    for i, r in book['Препараты'][1]:
        w = f'«Препараты», строка {i}'
        lid, fr, art = norm_str(r.get('ID линии')), norm_str(r.get('Формат')).lower(), norm_str(r.get('Артикул'))
        f = FMT_KEY.get(fr)
        if not f:
            errs.append(f'{w}: «Формат» должен быть «Кабинет» или «Дом», а там «{r.get("Формат")}»'); continue
        key = (lid, f, art)
        if key not in PB:
            if (f, art) in byart:
                errs.append(f'{w}: {FMT_RU[f].lower()} {art} — в линии «{byart[(f, art)]}», а указана «{lid}» (переносить нельзя)')
            else:
                errs.append(f'{w}: нет препарата «{FMT_RU[f]} {art}» в базе (добавлять препараты пока нельзя)')
            continue
        if key in seenp:
            errs.append(f'{w}: {FMT_RU[f].lower()} {art} повторяется'); continue
        seenp.add(key)
        p = PB[key]
        wp = f'{w} ({art})'
        for h, k, t in PRODS[3:]:
            if h in OPTIONAL and h not in book['Препараты'][0]:
                continue   # столбца нет в старой таблице — оставляем как в базе
            if t == 'o' and not p.get('org') and not norm_str(r.get(h)):
                continue
            v = cell_val(r, h, k, t, wp, errs)
            if (f == 'pro' and k in HOME_ONLY) or (f == 'home' and k in PRO_ONLY):
                if v not in ('', None, []):
                    errs.append(f'{wp}: «{h}» заполняется только для {"домашнего ухода" if k in HOME_ONLY else "кабинетных"}')
                continue
            if t == 'i' and v is None:
                errs.append(f'{wp}: пустой «{h}»'); continue
            put(p, k, t, v)
        if not p.get('name'):
            errs.append(f'{wp}: пустое «Название»')
        neworder[(lid, f)].append(p)
    for key, p in PB.items():
        if key not in seenp:
            errs.append(f'«Препараты»: пропал {FMT_RU[key[1]].lower()} {key[2]} «{p["name"]}» (удалять препараты пока нельзя)')

    # --- наборы и шаги
    KB = {}
    for L in d['lines']:
        for k in L['kits']:
            KB[kit_art(k)] = (L['id'], k)
    kitorder = {L['id']: [] for L in d['lines']}
    seenk = set()
    for i, r in book['Наборы'][1]:
        w = f'«Наборы», строка {i}'
        lid, ka = norm_str(r.get('ID линии')), norm_str(r.get('Артикул'))
        if ka not in KB:
            errs.append(f'{w}: нет набора «{ka}» в базе (добавлять наборы пока нельзя)'); continue
        if KB[ka][0] != lid:
            errs.append(f'{w}: набор {ka} — в линии «{KB[ka][0]}», а указана «{lid}»'); continue
        if ka in seenk:
            errs.append(f'{w}: набор {ka} повторяется'); continue
        seenk.add(ka)
        k = KB[ka][1]
        for h, kk, t in KITS[2:]:
            if h in OPTIONAL and h not in book['Наборы'][0]:
                continue
            put(k, kk, t, cell_val(r, h, kk, t, f'{w} ({ka})', errs))
        if kit_art(k) != ka:
            errs.append(f'{w}: первая строка «Артикулы и упаковки» должна начинаться с «арт. {ka}»')
        kitorder[lid].append(k)
    for ka in KB:
        if ka not in seenk:
            errs.append(f'«Наборы»: пропал набор {ka} (удалять наборы пока нельзя)')
    seens = set()
    for i, r in book['Шаги процедур'][1]:
        w = f'«Шаги процедур», строка {i}'
        ka = norm_str(r.get('Набор (артикул)'))
        try:
            n = norm_int(r.get('Шаг №'), w + ', «Шаг №»')
        except Err as ex:
            errs.append(str(ex)); continue
        if ka not in KB or not n or n > len(KB[ka][1]['steps']):
            errs.append(f'{w}: нет шага {n} у набора «{ka}» (добавлять шаги пока нельзя)'); continue
        if (ka, n) in seens:
            errs.append(f'{w}: шаг {n} набора {ka} повторяется'); continue
        seens.add((ka, n))
        s = KB[ka][1]['steps'][n - 1]
        for h, kk, t in STEPS[2:]:
            put(s, kk, t, cell_val(r, h, kk, t, f'{w} ({ka}, шаг {n})', errs))
    for ka, (_, k) in KB.items():
        for n in range(1, len(k['steps']) + 1):
            if (ka, n) not in seens:
                errs.append(f'«Шаги процедур»: пропал шаг {n} набора {ka}')

    # --- активы (свободно): собираем заново по владельцам
    acts = {}
    for i, r in book['Активы'][1]:
        w = f'«Активы», строка {i}'
        where, art = norm_str(r.get('Где')).lower(), norm_str(r.get('Артикул'))
        if where == 'набор':
            try:
                n = norm_int(r.get('Шаг №'), w + ', «Шаг №»')
            except Err as ex:
                errs.append(str(ex)); continue
            if art not in KB or not n or n > len(KB[art][1]['steps']):
                errs.append(f'{w}: нет шага {n} у набора «{art}»'); continue
            owner = ('kit', art, n)
        elif where in FMT_KEY:
            f = FMT_KEY[where]
            if (f, art) not in byart:
                errs.append(f'{w}: нет препарата «{FMT_RU[f]} {art}»'); continue
            owner = (f, art)
        else:
            errs.append(f'{w}: «Где» — «Кабинет», «Дом» или «Набор», а там «{r.get("Где")}»'); continue
        a = {}
        for h, k, t in ACTS[3:]:
            v = cell_val(r, h, k, t, w, errs, gloss)
            if k == 'g':
                a[k] = v
            else:
                put(a, k, t, v)
        if not a.get('n'):
            errs.append(f'{w}: пустое «Актив»'); continue
        acts.setdefault(owner, []).append(a)

    def new_acts(owner, old):
        new = acts.get(owner, [])
        # порядок ключей как в базе: n, t, g, x
        new = [{k: a[k] for k in ('n', 't', 'g', 'x') if k in a} for a in new]
        return new

    if not errs:
        for L in d['lines']:
            for f in ('pro', 'home'):
                L[f] = neworder[(L['id'], f)]
                for p in L[f]:
                    old_g = {x for a in p['actives'] for x in a.get('g', [])}
                    p['actives'] = new_acts((f, p['art']), p['actives'])
                    added = {x for a in p['actives'] for x in a.get('g', [])} - old_g
                    if added:
                        p['gi'] = sorted(set(p['gi']) | added)
            L['kits'] = kitorder[L['id']]
            for k in L['kits']:
                for n, s in enumerate(k['steps'], 1):
                    s['actives'] = [{kk: a[kk] for kk in ('n', 'g') if kk in a} | ({'t': a['t']} if 't' in a else {})
                                    for a in acts.get(('kit', kit_art(k), n), [])]

    # --- семинары, направления, тренеры (свободно)
    dirs = []
    for i, r in book['Направления'][1]:
        w = f'«Направления», строка {i}'
        x = {}
        for h, k, t in DIRS[1:]:
            put(x, k, t, cell_val(r, h, k, t, w, errs))
        dirs.append(x)
    trs, trids = [], set()
    for i, r in book['Тренеры'][1]:
        w = f'«Тренеры», строка {i}'
        x = {}
        for h, k, t in TRS:
            put(x, k, t, cell_val(r, h, k, t, w, errs))
        if not x.get('id'):
            errs.append(f'{w}: пустой «ID»'); continue
        if x['id'] in trids:
            errs.append(f'{w}: ID «{x["id"]}» повторяется'); continue
        trids.add(x['id'])
        old = next((t for t in e['tr'] if t['id'] == x['id']), None)
        if old:  # прочие поля тренера (если появятся) — из базы
            x = {**{k: v for k, v in old.items()}, **x}
        trs.append(x)
    sems = []
    for i, r in book['Семинары'][1]:
        w = f'«Семинары», строка {i}'
        x = {}
        for h, k, t in SEMS:
            put(x, k, t, cell_val(r, h, k, t, w, errs))
        if not x.get('t'):
            errs.append(f'{w}: пустое «Название»'); continue
        if x.get('d') is None or not (1 <= x['d'] <= len(dirs)):
            errs.append(f'{w}: «Направление №» — от 1 до {len(dirs)} (лист «Направления»)')
        if x.get('tr') and x['tr'] not in trids:
            errs.append(f'{w}: нет тренера «{x["tr"]}» (лист «Тренеры», столбец ID)')
        sems.append(x)
    e['dirs'], e['tr'], e['sem'] = dirs, trs, sems

    # --- 4.11: необязательные листы
    homeA = {str(p['art']).split(' ')[0] for L in d['lines'] for p in L['home']}
    proA = {str(p['art']) for L in d['lines'] for p in L['pro']}
    hname = {str(p['art']).split(' ')[0]: f"{p['name']} {L['name']}" for L in d['lines'] for p in L['home']}
    for sc in d.get('schemes', []):   # подписи, как в базе (для неизменённых артикулов)
        for it in sc.get('r', []) + sc.get('x', []):
            if it['t']: hname[it['a']] = it['t']
    if 'Энциклопедия' in book and cols_check(book, 'Энциклопедия', GLS, errs):
        G = {g['id']: g for g in d['gloss']}
        seen = set()
        for i, r in book['Энциклопедия'][1]:
            w = f'«Энциклопедия», строка {i}'
            gid = norm_str(r.get('ID'))
            if gid not in G:
                errs.append(f'{w}: нет статьи «{gid}» (добавлять статьи пока нельзя)'); continue
            seen.add(gid)
            n, dd = norm_str(r.get('Название')), norm_str(r.get('Описание'))
            if not n:
                errs.append(f'{w}: пустое «Название»'); continue
            G[gid]['n'] = n
            if dd: G[gid]['d'] = dd
            else: errs.append(f'{w}: пустое «Описание»')
        for gid in G:
            if gid not in seen:
                errs.append(f'«Энциклопедия»: пропала статья «{gid}» (удалять статьи пока нельзя)')
    if 'Схемы ухода' in book and cols_check(book, 'Схемы ухода', SCH, errs):
        out = []
        for i, r in book['Схемы ухода'][1]:
            w = f'«Схемы ухода», строка {i}'
            x = {}
            for h, k, t in SCH:
                v = cell_val(r, h, k, t, w, errs)
                if t == 'arts':
                    okset = proA if k == 'p' else homeA
                    bad = [a for a in (v or []) if a not in okset]
                    if bad:
                        errs.append(f'{w}, «{h}»: нет таких артикулов {"кабинета" if k == "p" else "домашнего ухода"}: {", ".join(bad)}')
                    v = [a for a in (v or []) if a in okset]
                    if k != 'p':
                        own = {it['a']: it['t'] for sc in d.get('schemes', []) if sc['title'] == norm_str(r.get('Название')) for it in sc.get('r', []) + sc.get('x', [])}
                        v = [{'t': own.get(a, hname[a]), 'a': a} for a in v]
                put(x, k, 'so' if t != 'arts' else 's', v)
            if not x.get('title'):
                errs.append(f'{w}: пустое «Название»'); continue
            if not x.get('r'):
                errs.append(f'{w}: пустая «Рутина (арт.)»'); continue
            old = next((sc for sc in d.get('schemes', []) if sc['title'] == x['title']), {})
            if not x.get('p'):
                if 'p' in old: x['p'] = []
                else: x.pop('p', None)
            x.setdefault('x', [])
            out.append(x)
        if not out:
            errs.append('«Схемы ухода»: лист пуст')
        else:
            d['schemes'] = out
    if 'Состояния кожи' in book and cols_check(book, 'Состояния кожи', SYMS, errs):
        S = {x['id']: x for x in d.get('symptoms', [])}
        for i, r in book['Состояния кожи'][1]:
            w = f'«Состояния кожи», строка {i}'
            sid = norm_str(r.get('ID'))
            if sid not in S:
                errs.append(f'{w}: нет состояния «{sid}» (добавлять состояния пока нельзя)'); continue
            n = norm_str(r.get('Название'))
            arts = cell_val(r, 'Рекомендации (арт.)', 'r', 'arts', w, errs) or []
            bad = [a for a in arts if a not in homeA]
            if bad:
                errs.append(f'{w}: нет таких артикулов домашнего ухода: {", ".join(bad)}')
            if n: S[sid]['n'] = n
            S[sid]['r'] = [a for a in arts if a in homeA]
    if 'Для профи' in book and cols_check(book, 'Для профи', PXS, errs):
        T = {}
        for L in d['lines']:
            for f in ('home', 'pro'):
                for p in L[f]: T[f'{f}:{p["art"]}'] = p
            for k in L['kits']: T[f'kit:{kit_art(k)}'] = k
        seen = set()
        for i, r in book['Для профи'][1]:
            w = f'«Для профи», строка {i}'
            key = norm_str(r.get('Ключ'))
            if key not in T:
                NOTES.append(f'{w}: нет препарата или набора «{key}» — строка пропущена (удалите её или верните ключ)'); continue
            if key in seen:
                errs.append(f'{w}: ключ «{key}» повторяется'); continue
            seen.add(key)
            x = {k: norm_str(r.get(h)) for h, k, t in PXS[2:]}
            if not any(x.values()):
                T[key].pop('px', None); continue
            miss = [h for h, k, t in PXS[2:] if not x[k]]
            if miss:
                errs.append(f'{w}: пусто {", ".join("«"+m+"»" for m in miss)} (заполните все три текста или очистите все)'); continue
            T[key]['px'] = x
    if 'Компоненты INCI' in book and cols_check(book, 'Компоненты INCI', CMS, errs):
        C = {c['n']: c for c in d.get('comps', [])}
        for i, r in book['Компоненты INCI'][1]:
            w = f'«Компоненты INCI», строка {i}'
            n = norm_str(r.get('Компонент INCI'))
            if n not in C:
                NOTES.append(f'{w}: компонента «{n}» нет в составах — строка пропущена (состав обновили или название изменено)'); continue
            m = norm_str(r.get('Рассказ'))
            m = re.sub(r'\n{3,}', '\n\n', m)
            if m: C[n]['more'] = m
            else: C[n].pop('more', None)
    if 'Наличие' in book and cols_check(book, 'Наличие', STOCKS, errs):
        known = {r[0] for r in stock_list(d)}
        sm, sdate = {}, ''
        for i, r in book['Наличие'][1]:
            w = f'«Наличие», строка {i}'
            dv = r.get('Актуально на')
            if dv not in (None, '') and not sdate:
                if hasattr(dv, 'strftime'): sdate = dv.strftime('%Y-%m-%d')
                else:
                    m = re.match(r'^\s*(\d{1,2})\.(\d{1,2})\.(\d{4})\s*$', str(dv))
                    if m: sdate = f'{m.group(3)}-{int(m.group(2)):02d}-{int(m.group(1)):02d}'
                    else: errs.append(f'{w}, «Актуально на»: нужна дата вида 10.11.2026, а там «{dv}»'); continue
            a = norm_str(r.get('Артикул'))
            if not a: continue
            if a not in known:
                NOTES.append(f'{w}: артикула {a} нет в каталоге приложения — строка пропущена'); continue
            st = norm_str(r.get('Статус')).lower()
            if st == '': st = 'нет в наличии'   # по умолчанию — нет в наличии
            if st not in STK_IN:
                errs.append(f'{w}, «Статус»: нужно «в наличии», «нет в наличии» или «скоро в продаже», а там «{r.get("Статус")}»'); continue
            if STK_IN[st]: sm[a] = STK_IN[st]
        if not sdate: NOTES.append('«Наличие»: не заполнена дата «Актуально на» — в приложении будет без даты')
        d['stock'] = {'d': sdate, 's': dict(sorted(sm.items()))}
    if 'Предложения' in book and cols_check(book, 'Предложения', OFFS, errs):
        def pdate(v, w, col):
            if v in (None, ''): return ''
            if hasattr(v, 'strftime'): return v.strftime('%Y-%m-%d')
            m = re.match(r'^\s*(\d{1,2})\.(\d{1,2})\.(\d{4})\s*$', str(v))
            if m:
                try:
                    import datetime as _dt; return _dt.date(int(m.group(3)), int(m.group(2)), int(m.group(1))).isoformat()
                except ValueError: pass
            errs.append(f'{w}, «{col}»: нужна дата вида 01.12.2026, а там «{v}»'); return None
        offs = []
        for i, r_ in book['Предложения'][1]:
            w = f'«Предложения», строка {i}'
            t = norm_str(r_.get('Заголовок'))
            if not t: continue
            f_, t_ = pdate(r_.get('С'), w, 'С'), pdate(r_.get('По'), w, 'По')
            if f_ is None or t_ is None: continue
            who = []
            for x in [x.strip().lower() for x in re.split(r'[,;\n]', norm_str(r_.get('Кому'))) if x.strip()]:
                if x in OFF_WHO: who.append(OFF_WHO[x])
                else: errs.append(f'{w}, «Кому»: не понимаю «{x}» — можно: {", ".join(sorted(set(OFF_RU.values())))}')
            o = {'t': t, 'x': norm_str(r_.get('Текст')), 'b': norm_str(r_.get('Кнопка')), 'u': norm_str(r_.get('Ссылка или артикул')), 'from': f_, 'to': t_, 'who': who or ['all']}
            offs.append({k: v for k, v in o.items() if v not in ('', [])})
        d['offers'] = offs
    global ACC_NEW
    ACC_NEW = None
    if 'Доступы' in book and cols_check(book, 'Доступы', ACCS, errs):
        out, seen = [], set()
        for i, r in book['Доступы'][1]:
            w = f'«Доступы», строка {i}'
            x = {k: acc_cell(r.get(h)) for h, k, _ in ACCS}
            if not x['i']:
                errs.append(f'{w}: пустой «Номер кода»'); continue
            if x['i'] in seen:
                errs.append(f'{w}: номер кода {x["i"]} повторяется'); continue
            seen.add(x['i'])
            if x['off'].lower() not in ('', 'да', 'нет'):
                errs.append(f'{w}, «Отключён»: нужно «да» или пусто, а там «{x["off"]}»'); continue
            x['off'] = 'да' if x['off'].lower() == 'да' else ''
            if x.get('st') and x['st'] not in ('Новичок', 'Специалист', 'Профессионал', 'Эксперт'):
                errs.append(f'{w}, «Ступень»: нужно «Новичок», «Специалист», «Профессионал», «Эксперт» или пусто, а там «{x["st"]}»'); continue
            if not x.get('st'): x.pop('st', None)
            if x.get('tr', '').lower() not in ('', 'да', 'нет'):
                errs.append(f'{w}, «Тренер»: нужно «да» или пусто, а там «{x["tr"]}»'); continue
            if x.get('tr', '').lower() == 'да': x['tr'] = 'да'
            else: x.pop('tr', None)
            out.append(x)
        ACC_NEW = out
        rev = sorted(x['i'] for x in out if x['off'])
        if rev: d['revoked'] = rev
        else: d.pop('revoked', None)
    return d, e, errs


def acc_cell(v):
    import datetime as _dt
    if isinstance(v, (_dt.datetime, _dt.date)):
        return v.strftime('%d.%m.%Y')
    return norm_str(v)


# ---------- отчёт об изменениях ----------
def diff_report(d0, e0, d, e):
    out = []
    s0, s1 = d0.get('stock') or {}, d.get('stock') or {}
    if s0 != s1:
        a0, a1 = s0.get('s') or {}, s1.get('s') or {}
        out.append(f'Наличие: на {s1.get("d", "—")} нет в наличии {sum(1 for v in a1.values() if v == "o")}, скоро в продаже {sum(1 for v in a1.values() if v == "s")}'
                   + (f'; появились: {", ".join(sorted(set(a0) - set(a1)))}' if set(a0) - set(a1) else '')
                   + (f'; пропали: {", ".join(sorted(set(a1) - set(a0)))}' if set(a1) - set(a0) else ''))
    if (d0.get('offers') or []) != (d.get('offers') or []):
        out.append(f'Предложения на главной: {len(d.get("offers") or [])} (' + '; '.join(o['t'] for o in (d.get('offers') or [])[:5]) + ')')
    def P(L): return {(f, p['art']): p for x in L for f in ('pro', 'home') for p in x[f]}
    names = {k: h for cols in (LINES, PRODS, KITS, STEPS, ACTS) for h, k, t in cols if k}
    if [L['id'] for L in d0['lines']] != [L['id'] for L in d['lines']]:
        out.append('Линии: изменён порядок строк')
    L0 = {L['id']: L for L in d0['lines']}
    for L in d['lines']:
        ch = [names[k] for _, k, _ in LINES[1:] if L0[L['id']].get(k) != L.get(k)]
        if ch: out.append(f'Линия {L["name"]}: {", ".join(ch)}')
        for f in ('pro', 'home'):
            if [p['art'] for p in L0[L['id']][f]] != [p['art'] for p in L[f]]:
                out.append(f'Линия {L["name"]}: изменён порядок ({FMT_RU[f].lower()})')
    p0, p1 = P(d0['lines']), P(d['lines'])
    for key, p in p1.items():
        q = p0[key]
        ch = [names[k] for _, k, _ in PRODS[3:] if getk(q, k) != getk(p, k)]
        if q['actives'] != p['actives']: ch.append('активы')
        if ch: out.append(f'{FMT_RU[key[0]]} {key[1]} «{p["name"]}»: {", ".join(ch)}')
    k0 = {kit_art(k): k for L in d0['lines'] for k in L['kits']}
    for L in d['lines']:
        for k in L['kits']:
            q = k0[kit_art(k)]
            ch = [names[kk] for _, kk, _ in KITS[2:] if q.get(kk) != k.get(kk)]
            for n, (a, b) in enumerate(zip(q['steps'], k['steps']), 1):
                if a != b: ch.append(f'шаг {n}')
            if ch: out.append(f'Набор {kit_art(k)} «{k["title"]}»: {", ".join(ch)}')
    for key, lbl, nk in (('sem', 'Семинар', 't'), ('dirs', 'Направление', 'n'), ('tr', 'Тренер', 'n')):
        a, b = e0[key], e[key]
        if a == b:
            continue
        ta, tb = [x.get(nk) for x in a], [x.get(nk) for x in b]
        for x in b:
            if x.get(nk) not in ta: out.append(f'{lbl} добавлен: «{x.get(nk)}»')
        for x in a:
            if x.get(nk) not in tb: out.append(f'{lbl} удалён: «{x.get(nk)}»')
        A = {x.get(nk): x for x in a}
        for x in b:
            if x.get(nk) in A and A[x.get(nk)] != x: out.append(f'{lbl} изменён: «{x.get(nk)}»')
        common = [t for t in tb if t in ta]
        if common != [t for t in ta if t in tb]:
            out.append(f'{lbl}ы: изменён порядок')
    G0 = {g['id']: g for g in d0['gloss']}
    for g in d['gloss']:
        q = G0.get(g['id'])
        if q and (q['n'] != g['n'] or q.get('d') != g.get('d')): out.append(f'Энциклопедия: «{g["n"]}»')
    if d0.get('schemes') != d.get('schemes'):
        t0 = [x['title'] for x in d0.get('schemes', [])]; t1 = [x['title'] for x in d.get('schemes', [])]
        for t in t1:
            if t not in t0: out.append(f'Схема добавлена: «{t}»')
        for t in t0:
            if t not in t1: out.append(f'Схема удалена: «{t}»')
        A = {x['title']: x for x in d0.get('schemes', [])}
        for x in d.get('schemes', []):
            if x['title'] in A and A[x['title']] != x: out.append(f'Схема изменена: «{x["title"]}»')
        if [t for t in t1 if t in t0] != [t for t in t0 if t in t1]: out.append('Схемы: изменён порядок')
    r0, r1 = set(d0.get('revoked', [])), set(d.get('revoked', []))
    if r1 - r0: out.append('Коды отключены: ' + ', '.join(sorted(r1 - r0)))
    if r0 - r1: out.append('Коды снова включены: ' + ', '.join(sorted(r0 - r1)))
    if ACC_NEW is not None:
        a0 = json.load(open(ACCESS, encoding='utf-8')) if os.path.exists(ACCESS) else []
        if a0 != ACC_NEW:
            A = {x['i']: x for x in a0}
            add = [x['i'] for x in ACC_NEW if x['i'] not in A]
            chg = [x['i'] for x in ACC_NEW if x['i'] in A and A[x['i']] != x]
            gone = [i for i in A if i not in {x['i'] for x in ACC_NEW}]
            out.append('Журнал доступов: ' + ', '.join(t for t in (f'новых строк {len(add)}' if add else '', f'изменено {len(chg)}' if chg else '', f'удалено {len(gone)}' if gone else '', 'порядок строк' if not (add or chg or gone) else '') if t))
    X0 = {}
    for L in d0['lines']:
        for f in ('home', 'pro'):
            for p in L[f]: X0[f'{f}:{p["art"]}'] = p.get('px')
        for k in L['kits']: X0[f'kit:{kit_art(k)}'] = k.get('px')
    for L in d['lines']:
        for f in ('home', 'pro'):
            for p in L[f]:
                if X0.get(f'{f}:{p["art"]}') != p.get('px'): out.append(f'Для профи: {FMT_RU[f].lower()} {p["art"]} «{p["name"]}»')
        for k in L['kits']:
            if X0.get(f'kit:{kit_art(k)}') != k.get('px'): out.append(f'Для профи: набор {kit_art(k)} «{k["title"]}»')
    M0 = {c['n']: c.get('more') for c in d0.get('comps', [])}
    cm = [c['n'] for c in d.get('comps', []) if M0.get(c['n']) != c.get('more')]
    if cm: out.append(f'Компоненты INCI: изменены рассказы ({len(cm)}): ' + ', '.join(cm[:8]) + (' …' if len(cm) > 8 else ''))
    S0 = {x['id']: x for x in d0.get('symptoms', [])}
    for x in d.get('symptoms', []):
        if S0.get(x['id']) != x: out.append(f'Состояние кожи: «{x["n"]}»')
    return out


def write_json(path, obj, like_d3):
    if like_d3:
        s = json.dumps(obj, ensure_ascii=False, indent=1)
    else:
        s = json.dumps(obj, ensure_ascii=False, indent=1)
    open(path, 'w', encoding='utf-8').write(s)


def do_import(src, write):
    d0, e0 = load()
    try:
        book = read_book(src)
    except Err as ex:
        print('ОШИБКА:', ex); return 1
    d, e, errs = apply(book, d0, e0)
    if errs:
        print(f'ОШИБКИ В ТАБЛИЦЕ ({len(errs)}). База не изменена.')
        for x in errs[:60]:
            print(' •', x)
        if len(errs) > 60:
            print(f' … и ещё {len(errs) - 60}')
        return 1
    for x in NOTES:
        print('ВНИМАНИЕ:', x)
    rep = diff_report(d0, e0, d, e)
    if not rep:
        print('Изменений нет: таблица совпадает с базой.')
        return 0
    print(f'ИЗМЕНЕНИЯ ({len(rep)}):')
    for x in rep:
        print(' •', x)
    if write:
        if d != d0: write_json(DATA, d, True)
        if e != e0: write_json(EDU, e, False)
        a0 = json.load(open(ACCESS, encoding='utf-8')) if os.path.exists(ACCESS) else []
        wa = ACC_NEW is not None and ACC_NEW != a0
        if wa: write_json(ACCESS, ACC_NEW, False)
        print('записано:', ', '.join([f for f, a, b in ((DATA, d, d0), (EDU, e, e0)) if a != b] + ([ACCESS] if wa else [])))
    else:
        print('(проверка; чтобы записать — добавьте --write)')
    return 0


if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) >= 2 and a[0] == 'export':
        export(a[1])
    elif len(a) >= 2 and a[0] == 'import':
        sys.exit(do_import(a[1], '--write' in a))
    else:
        print(__doc__); sys.exit(2)
