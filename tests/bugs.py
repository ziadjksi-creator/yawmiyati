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

def solve_lesson(p, wrong=True):
    pg = p.pg
    p.click_text('ابدأ التمارين', 400)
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
    p.show('lessons', 400); pg.locator('#main button.grow').first.click(); pg.wait_for_timeout(400)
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
    p.show('lessons', 400); pg.locator('#main button.grow').first.click(); pg.wait_for_timeout(400)
    p.click_text('ابدأ التمارين', 400)
    pg.locator('#main button.btn.ghost.en:enabled').nth(1).click(); pg.wait_for_timeout(200)
    k = pg.evaluate("""(()=>{const lum=c=>{const m=c.match(/[\\d.]+/g).map(Number);const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2])};
      const b=document.querySelector('#main button.bad,#main button.good');if(!b)return 0;const s=getComputedStyle(b);if(!/^rgb\((19[0-9]|2\d\d), ?[0-6]\d|^rgb\(30, 142/.test(s.backgroundColor))return -1;const a=lum(s.color),c=lum(s.backgroundColor);return (Math.max(a,c)+.05)/(Math.min(a,c)+.05)})()""")
    ok(k >= 3, 'answered option contrast in dark mode', round(k, 2))
    errs = [e[1] for e in p.errs]
    ok(not errs, 'no JS errors (dark)', errs[:3])

# 10) guided track: explain first, start by level, one step at a time
with P('track', {'viewport': {'width': 390, 'height': 844}}, seen=False) as p:
    pg = p.pg
    pg.goto(URL); pg.evaluate("localStorage.removeItem('yw.track.v1')"); pg.reload(); pg.wait_for_timeout(1500)
    ok(pg.evaluate("!!document.querySelector('.trk-intro')"), 'first open explains the track')
    ok(pg.evaluate("document.querySelectorAll('nav button').length") == 3, 'three tabs only')
    pg.evaluate("document.querySelectorAll('.modal').forEach(m=>m.remove());LS.set('yw.level',{lvl:'B1',date:today});show('today')"); pg.wait_for_timeout(600)
    w = pg.evaluate("(()=>{const w=ywTrack.where();return [w.ui,w.step]})()")
    ok(w == [7, 'les:email'], 'B1 starts at the first B1 unit', w)
    lk = pg.evaluate("[...document.querySelectorAll('.coachp li')].map(l=>l.className)")
    ok(lk[:2] == ['cur', 'lk'], 'later steps are locked', lk)
    pg.click('.coachp .go'); pg.wait_for_timeout(700)
    ok(pg.evaluate('location.hash') == '#lessons' and pg.query_selector('#trkBar') is not None, 'continue opens the step with the track bar')
    ok('مساري' in pg.inner_text('.pghead .back'), 'step header goes back to the track')
    pg.evaluate("const s=JSON.parse(localStorage.getItem('yw.lessons.v1')||'{}');s.email={best:6,runs:1,last:today};LS.set('yw.lessons.v1',s)"); pg.wait_for_timeout(1800)
    ok('خلصت' in pg.inner_text('#trkBar'), 'step completion is detected')
    pg.get_by_role('button', name='الخطوة الجاية').click(); pg.wait_for_timeout(700)
    ok(pg.evaluate("JSON.parse(sessionStorage.getItem('yw.trk.step')).k") == 'les:gerund', 'next step opens in order')
    pg.evaluate("LS.set('yw.wr.v1',[{d:today,id:'delay',s:4}]);const s=JSON.parse(localStorage.getItem('yw.lessons.v1'));s.gerund={best:5,runs:1,last:today};LS.set('yw.lessons.v1',s)"); pg.wait_for_timeout(1800)
    pg.get_by_role('button', name='الخطوة الجاية').click(); pg.wait_for_timeout(1000)
    ok(pg.evaluate('location.hash') == '#rd' and 'مكالمة شكوى عميل' in pg.inner_text('#main'), 'deep link opens the exact reading passage')
    errs = [e[1] for e in p.errs]
    ok(not errs, 'no JS errors (track)', errs[:3])

print('BUGS', 'FAIL ' + ','.join(FAIL) if FAIL else 'ALL PASS')
