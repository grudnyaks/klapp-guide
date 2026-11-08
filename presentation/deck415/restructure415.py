"""KLAPP Pro 4.15.6: из полной презентации команде (65 слайдов, edit415.py) — две:
  • команде — 43 слайда, разделы по порядку, «удивление» по нарастающей: знать → вести клиента → продавать →
    программа развития и секреты → контент и обучение → дизайн и качество → бизнес;
  • руководству — 18 слайдов: проблема → решение → ценность → управляемость → модель → экономика → готовность → пилот.
Магазины приложений — только как возможное развитие: модель работает и распространяется без них.
Вход: /tmp/d415/deck/team.pptx → /tmp/d415/deck/team_short.pptx, /tmp/d415/deck/lead.pptx"""
import copy, glob, shutil, subprocess, sys, uuid
from pptx import Presentation
from lxml import etree

SK = glob.glob('/root/.claude/skills/synced/*/pptx/scripts')[0]
SRC = '/tmp/d415/deck/team.pptx'
P14 = 'http://schemas.microsoft.com/office/powerpoint/2010/main'


def by(s, name, k=0): return [sh for sh in s.shapes if sh.name == name][k]
def set_par(sh, i, txt):
    p = sh.text_frame.paragraphs[i]; p.runs[0].text = txt
    for r in p.runs[1:]: r.text = ''
def notes(s, txt): s.notes_slide.notes_text_frame.text = txt
def texts(s, name, vals):
    for k, v in enumerate(vals):
        if v is not None: set_par(by(s, name, k), 0, v)


def common_edits(P):
    S = lambda n: P.slides[n - 1]
    notes(S(5), 'Главный момент. Пауза, достаньте телефон: «А, погодите… вот же оно». Мечта со слайда выше — не идея, а работающее приложение версии 4.15. Дайте залу пару секунд посмотреть на экраны — и переходите к тому, что оно умеет.')
    texts(S(11), 'Text 0', [None, 'Для косметолога', 'Знать ассортимент, вести клиента и удивлять его — от поиска до своей схемы ухода'])
    texts(S(31), 'Text 0', [None, 'Для продаж и менеджера', 'Заказ в одно касание, повторные покупки и код доступа как инструмент менеджера'])
    texts(S(38), 'Text 0', [None, 'Для маркетинга и обучения', 'Программа развития в телефоне, азарт и секреты, контент без программиста, единый стандарт тренеров'])
    notes(S(38), 'Блок для маркетинга и обучения. Идём по нарастающей: программа развития прямо в приложении, ежедневная привычка, секреты, затем — как маркетинг управляет контентом сам и как приложение выравнивает обучение по всей стране.')
    texts(S(54), 'Text 0', [None, 'Для бизнеса', 'Ценность, модель распространения, готовность и пилот'])
    s = S(61)
    set_par(by(s, 'Text 4'), 0, 'рублей в год: 300 подписчиков × 590 ₽ × 12 месяцев — оплата через менеджера, без посредников')
    set_par(by(s, 'Text 6'), 0, '0')
    set_par(by(s, 'Text 7'), 0, 'магазинов приложений нужно: установка по ссылке, обновления по сети, доступ — по коду')
    set_par(by(s, 'Text 11'), 0, 'Цифры — пример для разговора, не прогноз. Магазины приложений (RuStore, App Store) — возможное развитие, а не условие: модель уже работает без них.')
    notes(s, 'Пример, а не прогноз. Если 300 косметологов оформят подписку по 590 рублей, это около 2,1 миллиона в год. Посредников нет: приложение ставится по ссылке, обновляется по сети, доступ открывает код от менеджера — магазины приложений для этого не нужны. Серверов тоже нет: данные клиентов хранятся на телефоне косметолога, компания не становится оператором этих персональных данных. Настоящие цифры даст пилот.')
    s = S(62)
    ph = [sh for sh in s.placeholders if sh.has_text_frame and sh.text_frame.text.strip() and sh.placeholder_format.type != 13]
    set_par(ph[0], 0, 'РАСПРОСТРАНЕНИЕ'); set_par(ph[1], 0, 'Что нужно, чтобы распространять')
    for nm, a, b in [('Text 4', 'Без магазинов', 'ссылка от менеджера — Android и iPhone'), ('Text 7', 'Магазины — по желанию', 'RuStore и App Store — возможное развитие позже'),
                     ('Text 13', 'Коды доступа', 'готовы: со ступенью программы и доступом тренера')]:
        set_par(by(s, nm), 0, a); set_par(by(s, nm), 1, b)
    notes(s, 'Что нужно сделать. Модель уже готова к распространению: установка по ссылке, обновления по сети, доступ по коду — без магазинов приложений. Магазины — возможное развитие, если руководство захочет. Нужны: права на приложение и согласие владельца марки, решение о цене, пилот и ответственный за продукт.')
    notes(S(63), 'Это не идея, а работающий продукт версии 4.15. Подчеркните: работает без интернета и без магазинов приложений, данные клиентов защищены, заказ в одно касание, новичок разберётся сам.')


def select(P, order, sections):
    lst = P.slides._sldIdLst; ids = list(lst)
    keep = [ids[n - 1] for n in order]
    for e in ids:
        if e not in keep: P.part.drop_rel(e.get('{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id')); lst.remove(e)
    for e in keep: lst.remove(e)
    for e in keep: lst.append(e)
    # разделы
    ext = P.part._element.find('.//{%s}sectionLst' % P14)
    if ext is not None:
        for c in list(ext): ext.remove(c)
        pos = {n: k for k, n in enumerate(order)}
        for name, first in sections:
            sec = etree.SubElement(ext, '{%s}section' % P14, name=name, id='{%s}' % uuid.uuid4())
            sl = etree.SubElement(sec, '{%s}sldIdLst' % P14)
            nxt = [f for _, f in sections if pos[f] > pos[first]]
            end = min([pos[f] for f in nxt], default=len(order))
            for n in order[pos[first]:end]: etree.SubElement(sl, '{%s}sldId' % P14, id=ids[n - 1].get('id'))


def build(order, sections, out, cover_kick=None):
    P = Presentation(SRC); common_edits(P)
    select(P, order, sections)
    tmp = out + '.tmp.pptx'; P.save(tmp)
    d = out + '.dir'; shutil.rmtree(d, ignore_errors=True)
    subprocess.run(['unzip', '-q', tmp, '-d', d], check=True)
    subprocess.run([sys.executable, SK + '/clean.py', d], check=True, capture_output=True)
    subprocess.run(f'cd {d} && rm -f {out} && zip -qXrD {out} .', shell=True, check=True)
    shutil.rmtree(d); import os; os.remove(tmp)
    print(out, len(order), 'слайдов')


TEAM = [2, 3, 4, 5, 9, 10,
        11, 12, 14, 25, 15, 17, 19, 26, 27, 24, 22, 28,
        31, 32, 33, 37,
        38, 30, 39, 40, 44, 41, 42, 46, 50, 51,
        52, 56,
        54, 57, 59, 60, 61, 62, 63, 64, 65]
build(TEAM, [('Открытие', 2), ('Для косметолога', 11), ('Для продаж и менеджера', 31), ('Для маркетинга и обучения', 38), ('Дизайн и качество', 52), ('Для бизнеса', 54)],
      '/tmp/d415/deck/team_short.pptx')
LEAD = [2, 3, 5, 9, 10, 57, 33, 37, 40, 51, 59, 56, 60, 61, 62, 63, 64, 65]
build(LEAD, [('Проблема и решение', 2), ('Ценность', 57), ('Модель и запуск', 60)], '/tmp/d415/deck/lead.pptx')
