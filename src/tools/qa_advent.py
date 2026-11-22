"""4.75: адвент — +10 опыта за окошко, подарок в игру (бонус без зарядов).
Запуск: python3 tools/qa_advent.py URL tools/qa_seed.js"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'qa_mgr.py')).read()
_a = sys.argv[:]; exec(_src[:_src.index('with sync_playwright() as p:')]); sys.argv = _a
SEED = open(sys.argv[2]).read()
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 390, 'height': 844}); pg = ctx.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    login(pg, 'c', 'Анна'); pg.evaluate(SEED)
    y = pg.evaluate("()=>new Date().getFullYear()")
    pg.evaluate("y=>localStorage.setItem('klapp-advent-'+y,JSON.stringify({done:{1:{a:0,ok:true},2:{a:1,ok:false}}}))", y)
    pg.reload(); pg.wait_for_timeout(1300); pg.evaluate("()=>document.querySelectorAll('.fmtm,.celeb,#onb').forEach(e=>e.remove())")
    pg.evaluate("()=>__klappGame.passLines()"); pg.evaluate("()=>__klappGame.open()"); pg.wait_for_timeout(1800)
    pg.locator('[data-gmplay]').click(); pg.wait_for_timeout(300)
    pg.evaluate("()=>{const t=__klappGame.raw();}")
    sp0 = pg.evaluate("()=>__klappGame.charges().spent")
    chk('подарков = открытых окошек (2)', pg.evaluate("()=>__klappGame.gifts()") == 2)
    pg.evaluate("()=>__klappGame.boost('shake')"); pg.wait_for_timeout(300)
    chk('подарок адвента оплачивает бонус без зарядов', pg.evaluate("()=>__klappGame.charges().spent") == sp0)
    pg.evaluate("()=>__klappGame.boost('shake')"); pg.wait_for_timeout(300)
    pg.evaluate("()=>__klappGame.boost('shake')"); pg.wait_for_timeout(300)
    chk('после двух бонусов подарков не осталось', pg.evaluate("()=>__klappGame.gifts()") == 0)
    chk('без ошибок JS', not errs, errs)
    b.close()
print('ИТОГ:', 'всё чисто' if not bad else 'ошибок: %d' % len(bad)); sys.exit(1 if bad else 0)
