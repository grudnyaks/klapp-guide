import json,sys
import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import qa_nbsp  # noqa
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page()
    pg.goto('file:///home/claude/klapp-guide-source/out/klapp-guide.html'); pg.wait_for_timeout(1500)
    scopes=['global','cat:home','cat:pro','cat:kit']+[]
    lines=['line:'+L['id'] for L in json.load(open('klapp-guide-source/data3.json'))['lines']]
    allq={}
    for sc in scopes+lines:
        for _ in range(int(sys.argv[1]) if len(sys.argv)>1 else 15):
            for q in pg.evaluate(f"window.__klappBuildQuiz('{sc}',{50 if sc=='global' else 30})"):
                allq[(q['q'],q['o'][q['c']])]=q
    json.dump(list(allq.values()),open('qs.json','w'),ensure_ascii=False)
    print(len(allq))
    b.close()
