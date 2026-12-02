from playwright.sync_api import sync_playwright
import re,json
bn=re.search(r'name="build" content="(\d+)"',open('/home/claude/yawmiyati/index.html',encoding='utf-8').read()).group(1)
errs=[];log=[]
def step(n,f):
    try: f();log.append(n+': ok')
    except Exception as e: log.append(n+': FAIL '+str(e)[:120])
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    c=br.new_context(viewport={'width':360,'height':740},has_touch=True)
    c.add_init_script(f"localStorage.setItem('yw.seen','{bn}')");c.add_init_script('if(!localStorage.getItem(\'yw.track.v1\'))localStorage.setItem(\'yw.track.v1\',\'{"v":2,"intro":"t","goalAsked":"t"}\');')
    pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('https://text.pollinations.ai/**',lambda r:r.fulfill(status=500,body='x'))
    pg.goto('http://localhost:8123/index.html');pg.wait_for_timeout(2500)
    pg.screenshot(path='/tmp/ps_0.png',full_page=True)
    def placement():
        pg.evaluate('openPlacement()');pg.wait_for_timeout(400)
        pg.locator('.modal button',has_text='ابدأ').first.click();pg.wait_for_timeout(200)
        for k in range(24):
            pg.evaluate("(()=>{const b=[...document.querySelectorAll('.modal button.btn.ghost')].find(b=>!/مش عارف|فيه غلط|✕/.test(b.textContent)&&b.style.display==='block');if(b)b.click();return 1})()");pg.wait_for_timeout(60)
        for k in range(2):
            b=pg.locator('.modal button',has_text='تخطّي')
            if b.count():b.first.click();pg.wait_for_timeout(150)
        pg.wait_for_timeout(300);pg.screenshot(path='/tmp/ps_place.png')
        pg.get_by_role('button',name='تمام').click(timeout=3000)
    step('placement',placement)
    def goal():
        pg.evaluate("document.querySelectorAll('.modal').forEach(m=>m.remove());ywGoalSetup()");pg.wait_for_timeout(300)
        pg.locator('.modal .trk-opt').first.click();pg.locator('.modal button',has_text='التالي').click();pg.wait_for_timeout(150)
        pg.locator('.modal button',has_text='التالي').click();pg.wait_for_timeout(150)
        pg.locator('.modal button',has_text='التالي').click();pg.wait_for_timeout(150)
        pg.locator('.modal button',has_text=re.compile('يلا نبدأ|ابدأ الاختبار')).click();pg.wait_for_timeout(500)
        pg.evaluate("document.querySelectorAll('.modal').forEach(m=>m.remove())")
    step('goal',goal)
    def lesson():
        pg.evaluate("sessionStorage.setItem('yw.openLesson','0');show('lessons')");pg.wait_for_timeout(400)
        pg.get_by_role('button',name='قولها بصوتك').click();pg.wait_for_timeout(200)
        pg.get_by_role('button',name='تخطّي للتمارين').click();pg.wait_for_timeout(200)
        Q=pg.evaluate("LESSONS[0].q")
        for q in Q:
            t=q[0]
            if t=='m': pg.get_by_role('button',name=q[2][q[3]],exact=True).first.click()
            elif t in 'ft': pg.locator('input').fill(q[2][0]);pg.get_by_text('تأكيد').click()
            else:
                for w in q[2].split(' '): pg.locator('div.row button:not([disabled])',has_text=re.compile('^'+re.escape(w)+'$')).first.click()
                pg.get_by_text('تأكيد').click()
            pg.wait_for_timeout(100);pg.locator('button',has_text=re.compile('التالي|النتيجة')).click();pg.wait_for_timeout(100)
        pg.screenshot(path='/tmp/ps_lres.png')
    step('lesson1',lesson)
    def words():
        pg.evaluate("show('plan')");pg.wait_for_timeout(400)
        pg.get_by_text('كلمة جديدة').first.click();pg.wait_for_timeout(400)
        for k in range(5):
            pg.get_by_text('إظهار المعنى').click();pg.wait_for_timeout(100);pg.get_by_text('✓ خدتها').click();pg.wait_for_timeout(300)
        pg.screenshot(path='/tmp/ps_words.png')
    step('words',words)
    def review():
        pg.evaluate("show('mistakes')");pg.wait_for_timeout(600);pg.screenshot(path='/tmp/ps_review.png')
    step('review',review)
    def games():
        pg.evaluate("show('games')");pg.wait_for_timeout(400)
    step('games',games)
    def today():
        pg.evaluate("show('today')");pg.wait_for_timeout(1200);pg.screenshot(path='/tmp/ps_today.png',full_page=True)
    step('today',today)
    def me():
        pg.evaluate("show('me')");pg.wait_for_timeout(900);pg.screenshot(path='/tmp/ps_me.png',full_page=True)
    step('me',me)
    def notif():
        pg.evaluate("openNotifSettings()");pg.wait_for_timeout(600);pg.screenshot(path='/tmp/ps_notif.png')
    step('notif',notif)
    print('\n'.join(log),errs)
    br.close()
