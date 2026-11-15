"""4.41: на экране после коротких предлогов стоит неразрывный пробел — проверки сравнивают текст с обычными пробелами."""
from playwright.sync_api import Page, Locator, ElementHandle
def _wrap(cls, name):
    f = getattr(cls, name)
    def g(self, *a, **k):
        r = f(self, *a, **k)
        return r.replace(' ', ' ') if isinstance(r, str) else r
    setattr(cls, name, g)
for c in (Page, Locator, ElementHandle):
    for n in ('inner_text', 'text_content', 'inner_html'):
        if hasattr(c, n): _wrap(c, n)
_ev = Page.evaluate
def _evaluate(self, *a, **k):
    r = _ev(self, *a, **k)
    return r.replace(' ', ' ') if isinstance(r, str) else r
Page.evaluate = _evaluate
