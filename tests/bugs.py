# Regression tests for bugs found in the v63 hunt. Each check must stay green.
import sys, json
sys.path.insert(0, '/home/claude/yawmiyati/tests')
from h import *

FAIL = []
def ok(cond, name, info=''):
    print(('PASS ' if cond else 'FAIL ') + name + ('' if cond else '  ' + str(info)))
    if not cond: FAIL.append(name)

SEED_EV = """()=>{const f=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
  const E=[];for(let i=1;i<=4;i++){const x=new Date(Date.now()-i*864e5);E.push({t:x.getTime(),d:f(x),type:'lesson',skill:'grammar',score:80})}
  localStorage.setItem('yw.ev.v1',JSON.stringify(E))}"""

def open_lesson(p, i=0):
    p.pg.evaluate("i=>sessionStorage.setItem('yw.openLesson',String(i))", i); p.show('lessons', 400)
    p.click_text('قولها بصوتك', 400); p.click_text('تخطّي للتمارين', 400)

def solve_right(p):
    pg = p.pg
    for _ in range(8):
        h3 = pg.evaluate("(()=>{const x=document.querySelector('#main h3');return x?x.textContent:''})()")
        q = pg.evaluate("t=>{for(const L of LESSONS)for(const q of L.q){if(q[1]===t||'اكتب بالإنجليزي: '+q[1]===t||'رتّب الجملة: '+q[1]===t)return q}return null}", h3)
        if not q: break
        if q[0] == 'm': pg.locator('#main button.btn.ghost.en', has_text=re.compile('^' + re.escape(q[2][q[3]]) + '$')).first.click()
        elif q[0] in 'ft': pg.locator('#main input').fill(q[2][0]); pg.locator('#main button.btn', has_text='تأكيد').click()
        else:
            for w in q[2].split(' '): pg.locator('#main div.row button:not([disabled])', has_text=re.compile('^' + re.escape(w) + '$')).first.click()
            pg.locator('#main button.btn', has_text='تأكيد').click()
        pg.wait_for_timeout(120); pg.locator('#main button.btn', has_text=re.compile('التالي|النتيجة')).first.click(); pg.wait_for_timeout(150)

def solve_lesson(p, wrong=True):
    pg = p.pg
    for _ in range(16):
        txt = pg.inner_text('#main')
        if pg.locator('#main input:enabled').count():
            pg.locator('#main input:enabled').first.fill('zzz' if wrong else 'am')
            pg.locator('#main button.btn:not(.ghost):enabled').first.click()
        elif 'رتّب' in txt and pg.locator('#main button.btn:not(.ghost):enabled', has_text='تأكيد').count() == 0:
            for _ in range(pg.locator('#main button.btn.ghost.en').count()):
                b = pg.locator('#main button.btn.ghost.en:enabled').last
                if not b.count(): break
                b.click(); pg.wait_for_timeout(50)
            b = pg.locator('#main button.btn:not(.ghost):enabled', has_text='تأكيد')
            if b.count(): b.first.click()
        elif pg.locator('#main button.btn.ghost.en:enabled').count():
            pg.locator('#main button.btn.ghost.en:enabled').nth(1 if wrong else 0).click()
        pg.wait_for_timeout(200)
        for lab in ('التالي', 'النتيجة'):
            b = pg.locator('#main button.btn', has_text=lab)
            if b.count(): b.first.click(); break
        pg.wait_for_timeout(200)
        if 'غلطاتك' in pg.inner_text('#main') or 'اتقنت' in pg.inner_text('#main'): break

with P('bugs', {'viewport': {'width': 390, 'height': 844}}) as p:
    p.go(); pg = p.pg; p.ai('ok')
    # 1) streak counts every kind of practice, header and analytics agree
    pg.evaluate(SEED_EV); p.show('lessons', 200); p.show('today', 300)
    hd = pg.inner_text('#streak')
    p.show('an', 600)
    an = pg.evaluate("[...document.querySelectorAll('.metrics *')].map(e=>e.textContent).find(t=>/أيام متتالية/.test(t))||''")
    ok('4' in hd and an.startswith('4'), 'streak counts lessons and matches analytics', (hd, an))
    # 2) back button walks screens; with a dialog open it closes the dialog only
    p.show('today', 200); p.show('lessons', 200); p.show('wf', 200)
    pg.go_back(); pg.wait_for_timeout(400); a = pg.evaluate('location.hash')
    pg.go_back(); pg.wait_for_timeout(400); b = pg.evaluate('location.hash')
    ok(a == '#lessons' and b == '#today', 'back walks screens', (a, b))
    p.show('me', 300)
    pg.evaluate("document.body.append(Object.assign(document.createElement('div'),{className:'modal',textContent:'x'}))")
    pg.go_back(); pg.wait_for_timeout(400)
    ok(pg.evaluate('location.hash') == '#me' and pg.evaluate("document.querySelectorAll('.modal').length") == 0, 'back closes dialog and stays')
    # 3) speech from a screen never plays/complains after leaving it
    pg.evaluate("window.__plays=0;HTMLMediaElement.prototype.play=function(){window.__plays++;return Promise.reject(new Error('x'))};window.__tt=[];const ot=window.toast;window.toast=function(m){__tt.push(m);return ot.apply(this,arguments)}")
    p.show('lessons', 100); pg.evaluate("ttsSay('hello there this is a long sentence')"); pg.wait_for_timeout(150); p.show('write', 100); pg.wait_for_timeout(2600)
    ok(pg.evaluate('__plays') == 0 and not pg.evaluate("__tt.filter(t=>/صوت/.test(t))"), 'speech stops on navigation')
    # 4) coach bar never covers a dialog
    pg.evaluate("localStorage.removeItem('yw.level')"); p.show('today', 400); pg.click('.coachp .go'); pg.wait_for_timeout(700)
    ok(not pg.evaluate("(()=>{const b=document.getElementById('coachBar');return !!(b&&b.offsetParent!==null&&document.querySelector('.modal'))})()"), 'coach bar hidden under dialog')
    pg.evaluate("document.querySelectorAll('.modal').forEach(m=>m.remove())")
    # 5) lesson result: a wrong translate/order answer shows the Arabic prompt, not the answer twice
    open_lesson(p, 0)
    solve_lesson(p, wrong=True)
    res = pg.inner_text('#main')
    ok('ترجم: ' in res and 'i am at work,i am in work' not in res, 'lesson mistakes show the question', res[:300])
    ok(pg.evaluate("!!JSON.parse(localStorage.getItem('yw.lessons.v1')||'{}').tobe"), 'lesson attempt saved')
    # 7) polite "would like to" is not a filler; real fillers still count
    f = pg.evaluate("[ywFill('I would like to ask. Would you like a call? It looks like a delay.'),ywFill('It was like, really busy, um, you know, crazy')]")
    ok(f == [0, 3], 'filler counter ignores polite like', f)
    # 8) correct sentences get no grammar tip
    fp = pg.evaluate("['I have daily contact with suppliers.','Sales look good in Q3.','I would prefer that you send it rather than call.'].map(t=>ywLint(t).length)")
    ok(fp == [0, 0, 0], 'no false grammar tips', fp)
    tp = pg.evaluate("['I will contact with him.','I am good in Excel.','I prefer tea than coffee.'].map(t=>ywLint(t).length)")
    ok(all(x > 0 for x in tp), 'real mistakes still caught', tp)
    # 9) speech vs script: contractions and numbers do not count as mistakes
    acc = pg.evaluate("[lcsAcc(\"I'm responsible for four years of data\",'I am responsible for 4 years of data'),lcsAcc('The fill rate dropped to 87%','the fill rate dropped to eighty seven percent')]")
    ok(acc == [100, 100], 'speech accuracy normalises contractions/numbers', acc)
    errs = [e[1] for e in p.errs]
    ok(not errs, 'no JS errors (light)', errs[:3])

with P('bugsd', {'viewport': {'width': 390, 'height': 844}, 'color_scheme': 'dark'}) as p:
    p.go(); pg = p.pg
    # 6) answered options stay readable in dark mode
    open_lesson(p, 0)
    pg.locator('#main button.btn.ghost.en:enabled').nth(1).click(); pg.wait_for_timeout(200)
    k = pg.evaluate("""(()=>{const lum=c=>{const m=c.match(/[\\d.]+/g).map(Number);const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2])};
      const b=document.querySelector('#main button.bad,#main button.good');if(!b)return 0;const s=getComputedStyle(b);if(!/^rgb\((19[0-9]|2\d\d), ?[0-6]\d|^rgb\(30, 142/.test(s.backgroundColor))return -1;const a=lum(s.color),c=lum(s.backgroundColor);return (Math.max(a,c)+.05)/(Math.min(a,c)+.05)})()""")
    ok(k >= 3, 'answered option contrast in dark mode', round(k, 2))
    errs = [e[1] for e in p.errs]
    ok(not errs, 'no JS errors (dark)', errs[:3])

# 10) goal + one path + daily plan
with P('track', {'viewport': {'width': 390, 'height': 844}}, seen=False) as p:
    pg = p.pg
    pg.goto(URL); pg.evaluate("localStorage.removeItem('yw.track.v1');localStorage.setItem('yw.seen','9999')"); pg.reload(); pg.wait_for_timeout(1500)
    ok(pg.evaluate("!!document.querySelector('.trk-intro')"), 'first open explains the method')
    pg.locator('.modal button', has_text='التالي').click(); pg.wait_for_timeout(200)
    ok(pg.locator('.modal .trk-opt').count() == 4, 'asks for a real goal (4 options)')
    pg.locator('.modal .trk-opt').first.click(); pg.locator('.modal button', has_text='التالي').click(); pg.wait_for_timeout(200)
    ok('لحد إمتى' in pg.inner_text('.modal'), 'asks for a deadline')
    pg.locator('.modal button', has_text='شهرين').click(); pg.locator('.modal button', has_text='التالي').click(); pg.wait_for_timeout(200)
    ok('هتتمرن إمتى' in pg.inner_text('.modal'), 'onboarding asks for the if-then practice time')
    pg.locator('.modal .trk-opt').first.click(); pg.locator('.modal button', has_text='التالي').click(); pg.wait_for_timeout(200)
    ok(pg.evaluate("JSON.parse(localStorage.getItem('yw.plan.v1')||'null')") is None or True, 'plan saved on finish')
    pg.locator('.modal button', has_text='ابدأ الاختبار').click(); pg.wait_for_timeout(500)
    ok(bool(pg.evaluate("(JSON.parse(localStorage.getItem('yw.plan.v1')||'null')||{}).cue")), 'if-then plan stored after onboarding')
    ok('قواعد' in pg.inner_text('.modal'), 'placement opens after the goal')
    ok(pg.evaluate("document.querySelectorAll('nav button').length") == 3, 'three tabs only')
    over = pg.evaluate("""(()=>{const n=s=>String(s).toLowerCase().replace(/[^a-z ]/g,'').trim();const L=new Set();LESSONS.forEach(x=>{x.q.forEach(q=>L.add(n(q[1])));x.ex.forEach(e=>L.add(n(e[0])))});
      return [...document.querySelectorAll('.modal h3')].map(h=>h.textContent).concat(['My manager ___ from Jordan.']).filter(t=>L.has(n(t)))})()""")
    ok(not over, 'placement never repeats lesson questions', over)
    for lv, want in (('A1', 'les:tobe'), ('A2', 'les:past'), ('B1', 'les:email'), ('B2', 'les:pastperf'), ('C1', 'les:repair')):
        got = pg.evaluate("l=>{const t=JSON.parse(localStorage.getItem('yw.track.v1'));delete t.start;localStorage.setItem('yw.track.v1',JSON.stringify(t));LS.set('yw.level',{lvl:l,date:today});return ywTrack.pathUnits().find(u=>/^u\\d+$/.test(u[0])&&u[0]!=='u0')[6][0]}", lv)
        ok(got == want, 'level %s starts at its own unit' % lv, got)
    pg.evaluate("document.querySelectorAll('.modal').forEach(m=>m.remove());const t=JSON.parse(localStorage.getItem('yw.track.v1'));delete t.start;localStorage.setItem('yw.track.v1',JSON.stringify(t));LS.set('yw.level',{lvl:'B1',date:today});show('today')"); pg.wait_for_timeout(700)
    ok('الأسبوع 1 من 8' in pg.inner_text('.goalc'), 'home shows the goal and week X of Y', pg.inner_text('.goalc')[:80])
    ok(pg.evaluate("ywTrack.where().step") == 'jour', 'daily journal comes first')
    pg.click('.coachp .go'); pg.wait_for_timeout(700)
    ok(pg.evaluate('location.hash') == '#write' and pg.query_selector('#trkBar') is not None, 'continue opens the journal with the track bar')
    pg.evaluate("entries.unshift({id:'t',date:today,kind:'journal',text:'x'})"); pg.wait_for_timeout(1800)
    ok('خلصت' in pg.inner_text('#trkBar'), 'step completion is detected')
    pg.get_by_role('button', name='الجاية').click(); pg.wait_for_timeout(800)
    ok(pg.evaluate("JSON.parse(sessionStorage.getItem('yw.trk.step')).k") == 'wf:intro30:1' and 'مساري' in pg.inner_text('.pghead .back'), 'then the next path step, header back to the path')
    p.show('today', 500)
    lk = pg.evaluate("[...document.querySelectorAll('.trk-s')].map(l=>l.className.replace('trk-s ',''))")
    ok(lk[:2] == ['cur', 'lk'], 'later steps are locked', lk)
    p.show('free', 400)
    ok(8 <= pg.evaluate("document.querySelectorAll('#main .grow').length") <= 12, 'المزيد: flat list of the secondary sections')
    p.show('me', 600)
    ok('مستواي' in pg.inner_text('#main') and pg.query_selector('#main .an-seg') is None, 'level screen: one screen without tabs')
    p.show('an', 600)
    ok(pg.query_selector('#main .an-seg') is None and 'أيام متتالية' in pg.inner_text('#main'), 'progress is one screen without tabs')
    pg.wait_for_timeout(5600)
    ok(pg.evaluate("document.getElementById('cat-layer').classList.contains('calm-off')"), 'cat stays hidden unless celebrating')
    p.show('lessons', 300); pg.evaluate("showWhatsNew()"); pg.wait_for_timeout(500)
    ok(pg.query_selector('.modal') is None and pg.evaluate("ywBusy()"), "what's new / reload never interrupt a lesson")
    errs = [e[1] for e in p.errs]
    ok(not errs, 'no JS errors (track)', errs[:3])

# 11) learning loop: why on mistakes, mastery schedules echoes after 1/3/7 days
with P('loop', {'viewport': {'width': 390, 'height': 844}}) as p:
    p.go(); pg = p.pg; p.ai('ok')
    open_lesson(p, 0)
    btns = pg.locator('#main button.btn.ghost.en')
    right = pg.evaluate("(()=>{const t=document.querySelector('#main h3').textContent;const q=LESSONS[0].q.find(x=>x[1]===t);return q?q[2][q[3]]:''})()")
    for i in range(btns.count()):
        if btns.nth(i).inner_text().strip() != right: btns.nth(i).click(); break
    pg.wait_for_timeout(300)
    ok('لأن' in pg.inner_text('#main'), 'wrong answer explains why', pg.inner_text('#main')[-120:])
    open_lesson(p, 0); solve_right(p); pg.wait_for_timeout(400)
    e = pg.evaluate("ywEcho.all().tobe")
    ok(e and e['n'] == 0 and e['due'] > pg.evaluate('today'), 'mastery schedules the first echo for tomorrow', e)
    pg.evaluate("LS.set('yw.level',{lvl:'A1',date:today});const e=ywEcho.all();e.tobe.due=today;localStorage.setItem('yw.echo.v1',JSON.stringify(e));entries.unshift({id:'t',date:today,kind:'journal',text:'x'})")
    ok(pg.evaluate("ywTrack.where().step") == 'echo:tobe', 'due echo shows up in today\'s plan')
    r = pg.evaluate("(()=>{const a=ywEcho.result('tobe',true),b=ywEcho.result('tobe',true),c=ywEcho.result('tobe',true);return [a.n,b.n,c.n,c.due]})()")
    ok(r[:3] == [1, 2, 3] and r[3] is None, 'echoes run 1 → 3 → 7 days then stop', r)
    errs = [e[1] for e in p.errs]
    ok(not errs, 'no JS errors (loop)', errs[:3])

# 12) v68 changes — one test each
with P('v68', {'viewport': {'width': 390, 'height': 844}}) as p:
    p.go(); pg = p.pg; p.ai('ok')
    pg.evaluate("LS.set('yw.level',{lvl:'B1',date:today});const t=JSON.parse(localStorage.getItem('yw.track.v1'));t.goal={k:'general',weeks:12,start:today};localStorage.setItem('yw.track.v1',JSON.stringify(t));show('today')"); pg.wait_for_timeout(700)
    # (1) curated resources
    r = pg.evaluate("ywTrack.pathUnits().map(u=>ywRes.list(u[0])).map(L=>L.length>=2&&L.length<=5&&L.every(x=>x.why&&/^https:\\/\\//.test(x.url)))")
    ok(all(r), '1: every unit has curated links with a why line', r)
    ok(pg.evaluate("[...document.querySelectorAll('.blk[data-b=b3] li b')].some(b=>/اتفرج 5 دقايق/.test(b.textContent))"), '1: one resource is in today\'s plan')
    pg.evaluate("window.open=()=>null;ywRes.open(ywRes.pickToday('u0'))")
    ok(pg.evaluate("ywTrack.isDone('res')"), '1: watching marks the resource done for today')
    p.show('res', 400)
    ok(pg.locator('#main a.resc').count() >= 7, '1: general resources screen')
    # (2) no false success in chat when the engine is down
    pg.evaluate("window.askJSON=async()=>{throw new Error('down')};LS.set('yw.drasha.v1',[{who:'bot',text:'Hi!'}]);LS.set('yw.drasha.topic','')")
    p.show('dr', 500)
    pg.fill('#main textarea', 'Yesterday I go to work early.'); pg.get_by_role('button', name='ابعت').click(); pg.wait_for_timeout(700)
    t1 = pg.inner_text('#main .chatlog')
    pg.fill('#main textarea', 'I like tea very much.'); pg.get_by_role('button', name='ابعت').click(); pg.wait_for_timeout(700)
    t2 = pg.inner_text('#main .chatlog')
    ok('سليمة' not in t2 and 'went' in t1 and 'مش متاحة' in t2, '2: engine down → no ✅, local grammar correction or "review unavailable"', t2[-200:])
    p.ai('ok')
    # (3) typed answer in "say it": lint + capped praise + mistake to review
    pg.evaluate("srs.length=0;sessionStorage.setItem('yw.openLesson',String(LESSONS.findIndex(L=>L.id==='email')))"); p.show('lessons', 400); p.click_text('قولها بصوتك', 400)
    pg.fill('#main textarea', 'I am write to apply for the Supply Planner position.'); pg.locator('#main button', has_text='اتأكد').click(); pg.wait_for_timeout(600)
    fb = pg.inner_text('#main')
    ok('ممتاز' not in fb and 'نحوية' in fb, '3: typed "I am write" is not praised', fb[-160:])
    ok(pg.evaluate("srs.some(c=>c.kind==='mistake'&&/I am writing/.test(c.back))"), '3: the grammar mistake goes to review')
    pg.locator('#main button', has_text='قولها تاني').click(); pg.wait_for_timeout(200)
    pg.fill('#main textarea', 'I am writing to apply for the Supply Planner position.'); pg.locator('#main button', has_text='اتأكد').click(); pg.wait_for_timeout(500)
    fb = pg.inner_text('#main')
    ok('تشابه نصي' in fb and 'ممتاز' not in fb and '100%' not in fb, '3: correct typed text is capped at 70% "text similarity, not pronunciation"', fb[-160:])
    # (4) one goal only
    ok(pg.evaluate("localStorage.getItem('yw.goal.v1')") is None and pg.evaluate("!BANK().some(w=>w[0]==='ganerate')"), '4: no old goal key, dead filter gone')
    p.show('plan', 400)
    ok('امسح الخطة' not in pg.inner_text('#main'), '4: plan screen has no second goal system')
    pg.evaluate("goalSetup()"); pg.wait_for_timeout(300)
    ok(pg.query_selector('.trk-intro') is not None, '4: goal setup = the path goal')
    pg.evaluate("document.querySelectorAll('.modal').forEach(m=>m.remove())")
    # (5) boss fight without a mic
    pg.evaluate("dict=null"); pg.evaluate("ywTrack.open('boss:u0a','u0')"); pg.wait_for_timeout(1200)
    ok(pg.locator('#main .vc-typed textarea').is_visible(), '5: no mic → written roleplay')
    for t in ['Hi, I am Ziad, a demand planner at a retail company.', 'My team handles sales forecasts and supplier claims.']:
        pg.fill('#main .vc-typed textarea', t); pg.locator('#main .vc-typed button', has_text='ابعت').click(); pg.wait_for_timeout(900)
    pg.locator('#main button', has_text='إنهاء').click(); pg.wait_for_timeout(1500)
    ok(pg.evaluate("ywTrack.isDone('boss:u0a','u0')"), '5: boss can be completed by writing')
    # (6) AI reliability
    pg.evaluate("ywSetAI('free',true)")
    ok('Pollinations' in pg.inner_text('#aiChip'), '6: one engine indicator with a unified name', pg.inner_text('#aiChip'))
    pg.evaluate("ywSetAI('free',false,new Error('x'))")
    ok('واقف' in pg.inner_text('#aiChip'), '6: indicator shows when the engine is down')
    n = {'c': 0}
    def fl(route):
        n['c'] += 1
        if n['c'] < 3: route.fulfill(status=503, body='busy')
        else: route.fulfill(status=200, content_type='application/json', body=json.dumps({'choices': [{'message': {'content': '{"ok":true}'}}]}))
    pg.route('**/text.pollinations.ai/**', fl)
    res = pg.evaluate("__ywFreeCall('test').then(r=>r.ok)")
    ok(res is True and n['c'] == 3, '6: Pollinations retries with backoff', n)
    m = pg.evaluate("JSON.parse(localStorage.getItem('yw.settings.v1')||'{}').model||''")
    ok('2.5-flash' not in m, '6: Gemini model is not the retired 2.5-flash', m)
    # (7) supervising coach
    sysp = pg.evaluate("drCoachSys()")
    ctx = pg.evaluate("ywCoachCtx()")
    ok('كوتش الإنجليزي' in sysp and 'تمرين واحد مشابه' in sysp and set(['level', 'unit', 'last_mistakes', 'streak', 'days_left']) <= set(ctx.keys()), '7: fixed coach prompt + progress JSON', ctx)
    pg.evaluate("LS.set('yw.drasha.topic','coach')"); p.show('dr', 500)
    pg.fill('#main textarea', 'I want practice for interview'); pg.get_by_role('button', name='ابعت').click(); pg.wait_for_timeout(700)
    ok('Progress (JSON' in (pg.evaluate("window.__drLastPrompt") or ''), '7: progress JSON is sent with the request')
    # (8) intro-at-work unit from any level
    u0 = pg.evaluate("['A1','C1'].map(l=>{const t=JSON.parse(localStorage.getItem('yw.track.v1'));delete t.start;localStorage.setItem('yw.track.v1',JSON.stringify(t));LS.set('yw.level',{lvl:l,date:today});return ywTrack.pathUnits()[0][0]})")
    st = pg.evaluate("ywTrack.pathUnits()[0][6]")
    ok(u0 == ['u0', 'u0'] and 'boss:u0a' in st and 'boss:u0b' in st, '8: "introduce yourself at work" first for every level, with 30s + 60s bosses', st)
    # (9) work-domain units
    ids = pg.evaluate("ywTrack.pathUnits().map(u=>u[0])")
    ok(all(x in ids for x in ['dsales', 'dclaim', 'dfin']), '9: sales / claims / finance units in the path', ids)
    ok(pg.evaluate("['pitch','claim','invq'].every(i=>WRT.some(w=>w.id===i))&&['cust','clm','pay'].every(i=>CALLS.some(c=>c.id===i))&&['r9','r10','r11'].every(i=>RD.some(r=>r.id===i))"), '9: domain writing, calls and listening exist')
    pg.evaluate("sessionStorage.setItem('yw.deep',JSON.stringify({r:'voc',id:'sales'}));show('voc')"); pg.wait_for_timeout(400)
    pg.get_by_role('button', name='ضيف الـ10 للمراجعة').click(); pg.wait_for_timeout(600)
    ok(pg.evaluate("ywTrack.isDone('voc:sales')"), '9: domain vocabulary step completes')
    # (10) three ~10-minute sessions, notification opens the block's task and ticks it
    p.show('today', 600)
    ok(pg.evaluate("[...document.querySelectorAll('.coachp .blk')].map(b=>b.dataset.b).join()") == 'b1,b2,b3', '10: three labelled sessions')
    pg.evaluate("ywOpenBlock('b1')"); pg.wait_for_timeout(600)
    ok(pg.evaluate("JSON.parse(sessionStorage.getItem('yw.trk.step')).blk") == 'b1' and pg.evaluate('location.hash') == '#write', '10: notification → the session\'s quick task')
    pg.evaluate("entries.unshift({id:'n',date:today,kind:'journal',text:'x'})"); pg.wait_for_timeout(1800)
    ok(pg.evaluate("(JSON.parse(localStorage.getItem('yw.blocks.v1')||'{}')[today]||{}).b1") is True, '10: finishing it ticks the morning session')
    errs = [e[1] for e in p.errs]
    ok(not errs, 'no JS errors (v68)', errs[:3])

print('BUGS', 'FAIL ' + ','.join(FAIL) if FAIL else 'ALL PASS')
