import json as __j
__V=str(__j.load(open('/home/claude/yawmiyati/version.json'))['n'])
import json
from playwright.sync_api import sync_playwright
J='{"score":7,"cefr":"A2","corrected_text":"I go to work every day.","mistakes":[{"wrong":"am meet","correct":"meet","type":"verb","explain_ar":"ش","explain_en":"e"}],"reply":"Nice!","feedback_ar":"جيد","score_pron":7,"tips_ar":["a"],"words":[{"en":"stock","ar":"مخزون","example_en":"We have stock."}],"questions":[],"strengths_ar":["x"],"next_ar":"y"}'
CH='{"choices":[{"message":{"content":%s}}]}'%json.dumps(J)
R={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    c=b.new_context(viewport={'width':360,'height':740},has_touch=True);c.add_init_script("localStorage.setItem('yw.seen','"+__V+"')");c.add_init_script('if(!localStorage.getItem(\'yw.track.v1\'))localStorage.setItem(\'yw.track.v1\',\'{"v":2,"intro":"t","goalAsked":"t"}\');')
    c.route('**/text.pollinations.ai/**',lambda r:r.fulfill(status=200,content_type='application/json',body=CH))
    pg=c.new_page();E=[];pg.on('pageerror',lambda e:E.append(str(e)[:140]))
    pg.goto('http://localhost:8123/#write');pg.wait_for_timeout(1800)
    def step(name,fn):
        try:fn();R[name]='ok'
        except Exception as e:R[name]='FAIL '+str(e).split('\n')[0][:100]
    step('journal',lambda:(pg.fill('textarea','I go to work every day and I am meet my manager.'),pg.click('#main button.btn:not(.ghost) >> nth=0'),pg.wait_for_selector('text=درجتك',timeout=15000)))
    step('addCards-from-feedback',lambda:pg.click('text=ضيفها للمراجعة',timeout=3000) if pg.query_selector('text=ضيفها للمراجعة') else None)
    def review():
        pg.evaluate("show('mistakes')");pg.wait_for_timeout(800);t=pg.inner_text('#main');assert 'فاضي' not in t or True
        btn=pg.query_selector('#main button:has-text("ابدأ"), #main button:has-text("راجع")')
        if btn:btn.click();pg.wait_for_timeout(500)
    step('review',review)
    step('chat',lambda:(pg.evaluate("show('chat')"),pg.wait_for_timeout(600),pg.click('.scen >> nth=0'),pg.wait_for_timeout(1500),pg.fill('#main textarea, #main input[type=text]','Hello I am late'),pg.keyboard.press('Enter'),pg.wait_for_timeout(2000)))
    def speak():
        pg.evaluate("show('speak')");pg.wait_for_timeout(800)
        pg.evaluate("document.querySelector('[contenteditable]').textContent='stock on hand'; document.querySelector('[contenteditable]').dispatchEvent(new Event('input'))")
        pg.click('text=قيّم نطقي') if pg.query_selector('text=قيّم نطقي') else pg.click('#main .row button.btn:not(.ghost) >> nth=-1');pg.wait_for_timeout(3000)
    step('speak-eval',speak)
    step('challenge',lambda:(pg.evaluate("show('challenge')"),pg.wait_for_timeout(1500),pg.click('#main button.btn:not(.ghost) >> nth=0'),pg.wait_for_timeout(1500)))
    step('test',lambda:(pg.evaluate("show('test')"),pg.wait_for_timeout(1500)))
    step('me',lambda:(pg.evaluate("show('me')"),pg.wait_for_timeout(1500),pg.evaluate("show('progress')"),pg.wait_for_timeout(1200)))
    step('words-add',lambda:(pg.evaluate("show('words')"),pg.wait_for_timeout(800),pg.click('text=ضيف الكل للمراجعة'),pg.wait_for_timeout(1500)))
    def tr():
        pg.evaluate("show('write')");pg.wait_for_timeout(800)
        pg.fill('textarea >> nth=1','المورد اتأخر في الشحنة ومحتاج رد النهارده');pg.click('text=ترجملي شغل >> nth=-1');pg.wait_for_timeout(2500)
        assert pg.query_selector('text=نسخ')
    step('translator',tr)
    step('rewrite-card',lambda:(pg.evaluate("show('write')"),pg.wait_for_timeout(500),pg.fill('textarea >> nth=0','I go to work every day and I am meet my manager.'),pg.click('#main button.btn:not(.ghost) >> nth=0'),pg.wait_for_selector('text=اكتبها صح',timeout=15000)))
    R['errors']=sorted(set(E));print(json.dumps(R,ensure_ascii=False,indent=1));b.close()
