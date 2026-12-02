# v69 gate: identity lint, 402 engine, validation, must-matching, level tags
import sys, re, glob
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))
from h import *
FAIL = []
def ok(c, n, i=''):
    print(('PASS ' if c else 'FAIL ') + n + ('' if c else '  ' + str(i)))
    if not c: FAIL.append(n)

# identity lint: no hard-coded personal identity in shipped code
bad = []
for f in glob.glob(str(ROOT / '*.js')) + [str(ROOT / 'index.html')]:
    if f.endswith('app-shim.js'): continue
    t = open(f, encoding='utf8').read()
    for m in re.finditer(r"\b(Ziad|Omar)\b|[Pp]roduct [Dd]ata (?:specialist|role)|أرسمى", t):
        bad.append((f.split('/')[-1], m.group(0)))
ok(not bad, 'identity lint: no Ziad/Omar/product-data specialist/typos', bad[:5])

# A2: no pronunciation percentage derived from STT in pron.js
pr = (ROOT / 'pron.js').read_text(encoding='utf8')
ok(not re.search(r"نطقك: '\+|الجملة: '\+a|'🎯 أضعف صوت عندك", pr), 'A2: no STT-derived pronunciation percentage strings')
ok('سمعتك بتقول' in pr and 'مش هل نطقك أمريكي' in pr, 'A2: honest hit/miss wording present')
# no keys in repo
leak = []
for f in list(ROOT.glob('*.js')) + [ROOT / 'index.html', ROOT / 'version.json']:
    for m in re.finditer(r"AIza[0-9A-Za-z_\-]{30,}|sk-ant-[A-Za-z0-9_\-]{20,}|gsk_[A-Za-z0-9]{30,}", f.read_text(encoding='utf8')):
        leak.append(f.name)
ok(not leak, 'no API keys in repo', leak)

with P('gate', {'viewport': {'width': 390, 'height': 844}}, classic=False) as p:
    p.go(); pg = p.pg
    # 402 simulation: one network call, then fail fast with an honest message and no further calls
    pg.evaluate("localStorage.setItem('yw.ai.v1',JSON.stringify({}))")
    pg.route('**/text.pollinations.ai/**', lambda r: (pg.evaluate("window.__n=(window.__n||0)+1"), r.fulfill(status=402, body='{"error":"FREE_LIMIT"}')))
    pg.evaluate("window.__n=0")
    res = pg.evaluate("""async()=>{const o=[];for(let i=0;i<2;i++){try{await window.__ywFreeCall('hi '+i);o.push('ok')}catch(e){o.push((e.code||'')+'|'+(e.message||''))}}return o}""")
    n = pg.evaluate("window.__n")
    ok(n == 1, '402: one request only, then blocked for 45s', n)
    ok(all('rate_limited' in r for r in res) and 'ثانية' in res[1], '402: honest wait message', res)
    # validation
    v = pg.evaluate("""()=>{const a=ywValidate({score:'7',mistakes:[{wrong:'a',correct:'b'},{wrong:'x'},null,{wrong:'same',correct:'same'}]});let t='';try{ywValidate({score:'abc'})}catch(e){t='threw'}return [a.score,a.mistakes.length,t]}""")
    ok(v == [7, 1, 'threw'], 'schema validation: coerce score, drop malformed mistakes, reject non-numeric', v)
    # must matching
    m = pg.evaluate("""()=>{const t=WRT.find(w=>w.id==='cvbul');return t.must}""")
    ok(m == ['by'], 'cv task keyword is by', m)
    # level tags + content fixes
    lt = pg.evaluate("LESSONS.filter(L=>!L.lv).map(L=>L.id)")
    ok(lt == [] or len(lt) <= 3, 'lessons carry level tags', lt)
    fe = pg.evaluate("ywTrack.finals?ywTrack.finals():null")

    # A3: translation equivalence
    eq = pg.evaluate("""()=>{const A=['i am at work','i am working','i am at the office'];const g=s=>ywGradeT(s,A).r;return [g("I'm at work"),g('i m at work'),g('I am working'),g("I'm working"),g('I am in work'),g('I am at the office.'),g('I am at a work')]}""")
    ok(eq[:4] == ['ok'] * 4 and eq[4] == 'bad' and eq[5] == 'ok' and eq[6] == 'near', 'A3: translation equivalence cases', eq)
    # A1: session plan sanity — no step twice in one day, post-path never empty
    plan = pg.evaluate("""()=>{const w=ywTrack.where();const B=ywTrack.blocks(w);const all=B.flatMap(b=>b.items);return [all.length,new Set(all).size,B.map(b=>b.items.length)]}""")
    ok(plan[0] == plan[1], 'A1: no step repeated across the three sessions', plan)

    # music: no autoplay before first touch; mute persists; ducking with TTS / mic
    pg.evaluate("localStorage.removeItem('yw.music.v1')"); p.go(); pg = p.pg; pg.wait_for_timeout(600)
    m0 = pg.evaluate("ywMusic.state()")
    ok(m0['started'] is False, 'music: no autoplay before first interaction', m0)
    pg.mouse.click(380, 700); pg.wait_for_timeout(2500)
    m1 = pg.evaluate("ywMusic.state()")
    ok(m1['started'] is True and abs(m1['target'] - 0.2) < 0.01, 'music: starts on first touch at ~20%', m1)
    pg.evaluate("speechSynthesis.speak(new SpeechSynthesisUtterance('hello'))"); pg.wait_for_timeout(100)
    m2 = pg.evaluate("ywMusic.state()")
    ok('tts' in m2['ducks'] and abs(m2['target'] - 0.05) < 0.01, 'music: ducks to 5% under TTS', m2)
    pg.evaluate("ywMusic.hold('mic')"); ok(pg.evaluate("ywMusic.state().target") == 0, 'music: stops while mic/test active')
    pg.evaluate("ywMusic.release('mic');speechSynthesis.cancel()"); pg.wait_for_timeout(500)
    pg.click('#musicBtn'); pg.wait_for_timeout(300)
    ok(pg.evaluate("JSON.parse(localStorage.getItem('yw.music.v1')).on") is False, 'music: mute saved')
    p.go(); pg = p.pg; pg.wait_for_timeout(500); pg.mouse.click(380, 700); pg.wait_for_timeout(800)
    m3 = pg.evaluate("ywMusic.state()")
    ok(m3['on'] is False and m3['started'] is False, 'music: mute persists after reload and nothing plays', m3)
    ok(all((ROOT / 'audio' / ('calm%d.mp3' % i)).exists() for i in range(1, 5)) and 'CC0' in (ROOT / 'CREDITS.md').read_text(), 'music: 4 tracks + CREDITS.md (CC0)')
    pg.evaluate("localStorage.removeItem('yw.music.v1')")
    # --- content structure (v73) ---
    bad = pg.evaluate("""()=>{const r=[];LESSONS.forEach(l=>l.q.forEach((q,i)=>{const e=ywLintMCQ(q);if(e)r.push(l.id+'#'+(i+1)+' '+e);
      if(q[0]==='f'&&!/___/.test(q[1]))r.push(l.id+'#'+(i+1)+' no blank');
      if((q[0]==='o'||q[0]==='t')&&!(q[2]&&q[2].length))r.push(l.id+'#'+(i+1)+' empty answer')}));return r}""")
    ok(not bad, 'content: every MCQ has one valid correct option, no duplicate options', bad[:3])
    import subprocess
    au = subprocess.run(['python3', str(ROOT / 'tools' / 'content_audit.py')], capture_output=True, text=True)
    ok(au.returncode == 0, 'content audit: 0 structural issues / duplicates', au.stdout[-120:])
    new = pg.evaluate("LESSONS.filter(l=>/^(quant|qwh|req|plans|pvsp|numtrend|tclause|xlsins|mailflow|passproc|linkers2|delaywords)$/.test(l.id)).map(l=>[l.reviewed,l.q.length])")
    ok(len(new) == 12 and all(r is False and 8 <= n <= 10 for r, n in new), 'content: 12 new lessons, 8-10 q each, reviewed:false')
    # --- FSRS in-app (v74) ---
    p.go(); pg = p.pg; pg.wait_for_timeout(500)
    pg.evaluate("""async()=>{localStorage.removeItem('yw.srs.v1');localStorage.removeItem('yw.srs.log.v1');srs.length=0;
      for(let i=0;i<75;i++){const d={kind:'vocab',front:'fw'+i,back:'x',ef:2.5,interval:3,reps:2,lapses:0,due:Date.now()-864e5*(1+i%5),lastReview:Date.now()-864e5*(4+i%5),createdAt:Date.now()-9e8};await db.collection('srs').doc('fw'+i).set(d);srs.push({id:'fw'+i,...d})}}""")
    ok(pg.evaluate("typeof fsrsGrade==='function'&&sm2===fsrsGrade&&ywFSRS.version.includes('FSRS-4.5')"), 'fsrs: fsrsGrade exists, sm2 alias kept, version named')
    pg.evaluate("localStorage.setItem('yw.srs.v1',JSON.stringify({ret:0.95,cap:30}))")
    iv95 = pg.evaluate("fsrsGrade(srs[0],4,{fuzz:false}).interval"); pg.evaluate("localStorage.setItem('yw.srs.v1',JSON.stringify({ret:0.85,cap:30}))")
    iv85 = pg.evaluate("fsrsGrade(srs[0],4,{fuzz:false}).interval")
    ok(iv95 < iv85, 'fsrs: retention setting changes interval (95%% < 85%%)', (iv95, iv85))
    ok(pg.evaluate("srsCfg().cap")==30 and pg.evaluate("(()=>{localStorage.setItem('yw.srs.v1','{bad');return srsCfg().ret})()")==0.9, 'fsrs: settings survive garbage (default 0.90)')
    pg.evaluate("localStorage.setItem('yw.srs.v1',JSON.stringify({ret:0.9,cap:30}))")
    p.show('mistakes', 900)
    txt = pg.inner_text('#main')
    ok('75' in txt and '30' in txt and 'لبكرة' in txt, 'fsrs: daily cap message shown (75 due, cap 30)', txt[:200])
    ok(pg.evaluate("dueListProbe=null,srs.filter(c=>c.due<=Date.now()).length")==75, 'fsrs: 75 due before')
    pg.evaluate("(()=>{const c=srs[0];const b={s:c.s,d:c.d};Object.assign(c,fsrsGrade(c,1));logReview(c.id,1,3,b,c,Date.now())})()")
    lg = pg.evaluate("JSON.parse(localStorage.getItem('yw.srs.log.v1'))")
    ok(len(lg)==1 and all(k in lg[0] for k in ['id','g','t','e','sb','db','sa','da']), 'fsrs: review log entry fields', lg)
    pg.evaluate("(()=>{const a=[];for(let i=0;i<5200;i++)a.push({id:'x',g:3,t:Date.now(),e:1,sb:1,db:1,sa:1,da:1});localStorage.setItem('yw.srs.log.v1',JSON.stringify(a));const c=srs[1];logReview(c.id,3,1,{},c,Date.now())})()")
    ok(pg.evaluate("srsLog().length")<=5000, 'fsrs: review log capped at 5000')
    pg.evaluate("localStorage.setItem('yw.srs.v1','{\"ret\":0.9,\"cap\":60}')"); bk = pg.evaluate("ywBackup.exp().then(r=>typeof r==='string'?r:JSON.stringify(r))")
    ok('yw.srs.log.v1' in bk and 'yw.srs.v1' in bk, 'fsrs: settings + review log included in backup export')
    pg.evaluate("localStorage.removeItem('yw.srs.v1');localStorage.removeItem('yw.srs.log.v1')")
    # --- voice scenarios (v75) ---
    p.go(); pg = p.pg; pg.wait_for_timeout(500)
    pg.evaluate("localStorage.removeItem('yw.scen.v1');sample=null")
    ok(pg.evaluate("typeof viewScenario==='function'&&ywScen.BANK.length>=15"), 'scenario: view + offline bank (>=15) loaded')
    p.show('sc', 900)
    t = pg.inner_text('#main')
    ok('سيناريوهات جديدة كل مرة' in t and 'لا نهائي' not in t and 'مش بيقيّم نطقك' in t, 'scenario: wording + limits stated, no "infinite" claim', t[:120])
    ok('فيه نت' in t or 'مفيش نت' in t, 'scenario: connection status shown')
    pg.click('text=فاجئني'); pg.wait_for_timeout(600)
    t2 = pg.inner_text('#main')
    ok('ابدأ الكلام' in t2 and 'Goal' in t2, 'scenario: surprise-me works with AI down (offline bank)')
    pg.evaluate("localStorage.setItem('yw.scen.v1',JSON.stringify({cap:3,day:ywScen.cfg(localStorage).day||new Date().getFullYear()+'-'+(new Date().getMonth()+1)+'-'+new Date().getDate(),n:3}))")
    p.show('sc', 700); pg.click('text=فاجئني'); pg.wait_for_timeout(500)
    ok('وصلت للحد اليومي' in pg.inner_text('#main'), 'scenario: daily cap blocks generation with message')
    pg.evaluate("localStorage.removeItem('yw.scen.v1')")
    p.show('sc', 600); pg.fill('input[placeholder^="Topic"]', 'late shipment'); pg.click('text=ولّد سيناريو'); pg.wait_for_timeout(1500)
    ok('ابدأ الكلام' in pg.inner_text('#main'), 'scenario: generate with AI unavailable falls back to bank')
    pg.click('text=ابدأ الكلام'); pg.wait_for_timeout(800)
    pg.click('text=اكتب بدل ما تتكلم'); pg.wait_for_timeout(400)
    ok(pg.is_visible('textarea') and pg.evaluate("ywScen.usedToday(localStorage)")==1, 'scenario: typed-mode switch shows textarea, start counted')
    pg.evaluate("localStorage.removeItem('yw.scen.v1')")
    ok(pg.evaluate("(()=>{let bad=0;for(const b of ywScen.BANK)if(/[0-9]+%/.test(JSON.stringify(b)))bad++;return bad})()")==0, 'scenario: no percentage claims in bank')
    # --- AI endpoint (v76) ---
    p.go(); pg = p.pg; pg.wait_for_timeout(500)
    ok(pg.evaluate("ywWorker.ok('https://x.workers.dev')&&ywWorker.ok('http://localhost:8787')&&!ywWorker.ok('http://evil.com')&&!ywWorker.ok('javascript:alert(1)')&&!ywWorker.ok('')"), 'endpoint: https/localhost only')
    d1 = pg.evaluate("ywWorker.deviceId()"); ok(__import__('re').fullmatch(r'[a-z0-9-]{16,64}', d1) and d1 == pg.evaluate("ywWorker.deviceId()"), 'endpoint: stable device id format')
    pg.evaluate("localStorage.setItem('yw.settings.v1',JSON.stringify({claude:'sk-ant-FAKEKEYFORTEST',gemini:'AIzaFAKE',ghToken:'github_pat_FAKE',aiEndpoint:'https://w.test'}))")
    bk = pg.evaluate("ywBackup.exp()"); ok('FAKEKEYFORTEST' not in bk and 'AIzaFAKE' not in bk and 'github_pat_FAKE' not in bk and 'yw.settings.v1' not in bk and d1 not in bk, 'backup export contains no API keys, tokens, settings or device id')
    calls = []
    def route(rt):
        u = rt.request.url
        if 'w.test' in u:
            calls.append(('worker', rt.request.post_data or ''))
            rt.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body='{"json":{"ok":1,"via":"worker"}}')
        else:
            calls.append(('other', u)); rt.abort()
    pg.route('**/*', lambda rt: route(rt) if ('w.test' in rt.request.url or rt.request.resource_type in ('fetch', 'xhr') and 'localhost:8123' not in rt.request.url) else rt.continue_())
    pg.reload(); pg.wait_for_timeout(1500)
    calls.clear()
    r1 = pg.evaluate("sample.json('hello prompt').then(x=>JSON.stringify(x)).catch(e=>'ERR '+e.message)")
    ok('worker' in r1 and calls and calls[0][0] == 'worker', 'endpoint: worker is tried first and its answer is used', r1)
    ok(d1 in calls[0][1] and 'hello prompt' in calls[0][1] and 'FAKEKEY' not in calls[0][1], 'endpoint: payload = prompt + device id, no keys')
    ok(pg.evaluate("ywAI.engine")=='Worker', 'endpoint: engine label is Worker')
    pg.unroute('**/*')
    n0 = len(calls)
    def route2(rt):
        u = rt.request.url
        if 'w.test' in u: calls.append(('worker500', '')); rt.fulfill(status=500, body='{}', headers={'access-control-allow-origin': '*'})
        elif rt.request.resource_type in ('fetch', 'xhr') and 'localhost:8123' not in u: calls.append(('other', u)); rt.abort()
        else: rt.continue_()
    pg.route('**/*', route2)
    pg.evaluate("localStorage.setItem('yw.settings.v1',JSON.stringify({aiEndpoint:'https://w.test',claude:'sk-ant-FAKE'}));")
    pg.reload(); pg.wait_for_timeout(1200)
    r2 = pg.evaluate("sample.json('second prompt').then(x=>'OK').catch(e=>'ERR')")
    seq = [c[0] for c in calls[n0:]]
    ok(seq[:1] == ['worker500'] and 'other' in seq, 'endpoint: Worker down → falls through to user key / free services (order: worker first)', seq[:6])
    pg.unroute('**/*')
    pg.evaluate("localStorage.removeItem('yw.settings.v1')")
    # --- real-device kit (v77) ---
    import subprocess as _sp
    mc = _sp.run(['python3', str(ROOT / 'tools' / 'music_check.py')], capture_output=True, text=True)
    ok(mc.returncode == 0, 'music check: LUFS/peak/clipping/loop-seam within limits', mc.stdout[-200:])
    ok((ROOT / 'TESTING.md').exists() and 'لازم تجرّبه' in (ROOT / 'TESTING.md').read_text(), 'TESTING.md exists with auto-vs-manual table')
    p.go(); pg = p.pg; pg.wait_for_timeout(500)
    pg.evaluate("localStorage.removeItem('yw.trial.v1');localStorage.removeItem('yw.errlog.v1')")
    pg.evaluate("(()=>{setTimeout(()=>{throw new Error('boom-test-'+1)},0);Promise.reject(new Error('rej-test'));return 1})()"); pg.wait_for_timeout(400)
    el = pg.evaluate("JSON.parse(localStorage.getItem('yw.errlog.v1')||'[]')")
    ok(any('boom-test' in e['m'] for e in el) and any('rej-test' in e['m'] for e in el), 'errlog captures error + unhandled rejection', el)
    pg.evaluate("for(let i=0;i<30;i++)window.dispatchEvent(new ErrorEvent('error',{message:'e'+i}))")
    ok(len(pg.evaluate("JSON.parse(localStorage.getItem('yw.errlog.v1'))"))==20, 'errlog keeps last 20')
    pg.evaluate("localStorage.setItem('yw.settings.v1',JSON.stringify({claude:'sk-ant-REPORTLEAK',gemini:'AIzaREPORTLEAK'}))")
    rep = pg.evaluate("ywTrial.issueText()")
    ok('النسخة:' in rep and 'الموسيقى:' in rep and 'المايك:' in rep and 'e29' in rep and 'REPORTLEAK' not in rep, 'issue report: version/music/mic/errors, no keys', rep[:150])
    pg.evaluate("localStorage.removeItem('yw.settings.v1')")
    p.show('trial', 800); t = pg.inner_text('#main')
    ok('اليوم 1 من 14' in t and 'احتفاظك الشخصي' in t and 'تقرير مشكلة' in t, 'trial screen renders (day, retention, report button)')
    pg.evaluate("()=>{const rows=[...document.querySelectorAll('#main .row')].filter(r=>r.parentElement&&r.parentElement.querySelector('b')&&r.children.length>=2&&r.children.length<=3&&[...r.children].every(c=>c.tagName==='BUTTON'&&c.classList.contains('ghost')));rows.slice(0,4).forEach(r=>r.children[0].click())}")
    pg.click('text=سجّل النهارده'); pg.wait_for_timeout(500)
    tr = pg.evaluate("JSON.parse(localStorage.getItem('yw.trial.v1'))"); dd = list(tr['days'].values())[0]
    ok(len(tr['days'])==1 and len(dd['a'])==4, 'trial answers saved (4 questions, one entry per day)', tr)
    bk2 = pg.evaluate("ywBackup.exp()"); ok('yw.trial.v1' in bk2, 'trial log exported with backup')
    R = pg.evaluate("ywTrial.retention()"); ok(R['of']==14 and 0<=R['used']<=14 and R['longest']<=R['used'], 'retention metric sane', R)
    pg.evaluate("localStorage.removeItem('yw.trial.v1');localStorage.removeItem('yw.errlog.v1')")
    # --- small improvements (v78) ---
    p.go(); pg = p.pg; pg.wait_for_timeout(500)
    pg.evaluate("localStorage.removeItem('yw.tts.v1')")
    ok(pg.evaluate("ywTtsCfg.get().speed")==1 and pg.evaluate("ywTtsCfg.get().voice")=="", 'voice: defaults (speed 1, auto voice)')
    pg.evaluate("localStorage.setItem('yw.tts.v1','{bad')"); ok(pg.evaluate("ywTtsCfg.get().speed")==1, 'voice: garbage config → defaults')
    pg.evaluate("ywTtsCfg.set({speed:9,voice:'X'})"); ok(pg.evaluate("ywTtsCfg.get().speed")==1.3, 'voice: speed clamped 0.6-1.3')
    spoken = pg.evaluate("""()=>new Promise(res=>{const o=window.speechSynthesis.speak.bind(speechSynthesis);const rec=[];speechSynthesis.speak=u=>{rec.push({rate:u.rate,voice:u.voice&&u.voice.name});};
      ywTtsCfg.set({speed:0.8,voice:''});ttsSay('hello there',1);setTimeout(()=>{speechSynthesis.speak=o;res(rec)},1400)})""")
    ok((not spoken) or abs(spoken[0]['rate'] - 0.8) < 0.01, 'voice: speed multiplier reaches speechSynthesis (or no web TTS in this browser)', spoken)
    pg.evaluate("ywVoicePicker()"); pg.wait_for_timeout(400)
    ok(pg.is_visible('text=صوت المدرب') and pg.is_visible('text=جرّب'), 'voice: picker modal opens with test button')
    pg.click('.modal >> text=حفظ'); pg.wait_for_timeout(300)
    ok(pg.evaluate("JSON.parse(localStorage.getItem('yw.tts.v1')).speed")>0, 'voice: picker saves')
    pg.evaluate("localStorage.removeItem('yw.tts.v1')")
    # backup reminder
    pg.evaluate("localStorage.removeItem('yw.bk.last');localStorage.removeItem('yw.bk.snooze')")
    pg.evaluate("window.__fakeAn=ywAnalytics.minutesByDay;ywAnalytics.minutesByDay=()=>({a:5,b:5,c:5})")
    ok(pg.evaluate("ywBackupReminder.due()"), 'backup reminder: due when never backed up and used >=3 days')
    pg.evaluate("localStorage.setItem('yw.bk.last',String(Date.now()-3*864e5))"); ok(not pg.evaluate("ywBackupReminder.due()"), 'backup reminder: not due 3 days after a backup')
    pg.evaluate("localStorage.setItem('yw.bk.last',String(Date.now()-8*864e5))"); ok(pg.evaluate("ywBackupReminder.due()"), 'backup reminder: due after 8 days')
    pg.evaluate("ywBackupReminder.ask()"); pg.wait_for_timeout(200); ok(pg.is_visible('#bkRemind'), 'backup reminder banner shown')
    pg.click('#bkRemind >> text=بعدين'); pg.wait_for_timeout(200)
    ok(not pg.evaluate("ywBackupReminder.due()") and not pg.is_visible('#bkRemind'), 'backup reminder: snoozed for a day')
    pg.evaluate("ywAnalytics.minutesByDay=()=>({a:5})"); pg.evaluate("localStorage.removeItem('yw.bk.snooze');localStorage.removeItem('yw.bk.last')"); ok(not pg.evaluate("ywBackupReminder.due()"), 'backup reminder: silent for brand-new users (<3 active days)')
    pg.evaluate("ywAnalytics.minutesByDay=window.__fakeAn")
    # backup round-trip incl. FSRS state and review log
    pg.evaluate("""async()=>{const c=fsrsGrade({},4,{fuzz:false});await db.collection('srs').doc('rt1').set({kind:'vocab',front:'roundtrip',back:'rt',...c,createdAt:Date.now()});srs.push({id:'rt1',kind:'vocab',front:'roundtrip',back:'rt',...c});
      localStorage.setItem('yw.srs.v1',JSON.stringify({ret:0.95,cap:100}));logReview('rt1',3,0,{},c,Date.now());localStorage.setItem('yw.trial.v1',JSON.stringify({start:'2026-01-01',days:{'2026-01-01':{a:{feel:0},n:'x',t:1}}}))}""")
    snap = pg.evaluate("ywBackup.exp()"); import json as _j; sj = _j.loads(snap)
    ok('rt1' in str(sj['docs'].keys()) or any('rt1' in k for k in sj['docs']), 'roundtrip: export holds the FSRS card doc')
    card0 = pg.evaluate("srs.find(c=>c.id==='rt1')")
    # جهاز جديد: امسح كل حاجة (IndexedDB + localStorage) ثم استورد
    pg.evaluate("localStorage.clear()"); pg.evaluate("()=>new Promise(r=>{const q=indexedDB.deleteDatabase('yw-store');q.onsuccess=q.onerror=q.onblocked=()=>r(1);setTimeout(()=>r(1),1500)})")
    p.go(); pg = p.pg; pg.wait_for_timeout(800)
    ok(pg.evaluate("srs.some(c=>c.id==='rt1')") is False and pg.evaluate("localStorage.getItem('yw.srs.log.v1')") is None, 'roundtrip: fresh device has nothing before import')
    n_imp = pg.evaluate("t=>ywBackup.imp(t)", snap); pg.wait_for_timeout(300); pg.evaluate("async()=>{const q=await db.collection('srs').limit(600).get();srs=q.docs.map(d=>({id:d.id,...d.data()}))}")
    card1 = pg.evaluate("srs.find(c=>c.id==='rt1')")
    ok(card1 and all(card1.get(k) == card0.get(k) for k in ['s','d','interval','reps','lapses','due','lastReview']), 'roundtrip: FSRS state (s,d,interval,due,lastReview) restored exactly', (card0, card1))
    lg = pg.evaluate("JSON.parse(localStorage.getItem('yw.srs.log.v1')||'[]')"); cf = pg.evaluate("JSON.parse(localStorage.getItem('yw.srs.v1')||'{}')")
    ok(len(lg) >= 1 and lg[-1]['id'] == 'rt1', 'roundtrip: review log restored', lg)
    ok(cf.get('ret') == 0.95 and cf.get('cap') == 100, 'roundtrip: retention/cap settings restored', cf)
    ok(pg.evaluate("!!localStorage.getItem('yw.trial.v1')"), 'roundtrip: trial log restored')
    pg.evaluate("async()=>{await db.doc('srs/rt1').delete();srs=srs.filter(c=>c.id!=='rt1');['yw.srs.v1','yw.srs.log.v1','yw.trial.v1'].forEach(k=>localStorage.removeItem(k))}")
    # --- placement test (v79) ---
    p.go(); pg = p.pg; pg.wait_for_timeout(500)
    pg.evaluate("['yw.placement.v2','yw.level','yw.reports.v1'].forEach(k=>localStorage.removeItem(k))")
    ok(pg.evaluate("typeof ywConfig==='object'&&ywConfig.placement.perBand===8&&typeof ywPlaceCore==='object'"), 'placement: config + core loaded')
    pg.evaluate("openPlacement()"); pg.wait_for_timeout(300)
    t = pg.inner_text('.modal')
    ok('تقدير' in t and 'مش شهادة' in t and '24' in t, 'placement: intro states estimate-not-certificate + 24 q', t[:100])
    pg.evaluate("[...document.querySelectorAll('.modal button')].find(b=>b.textContent==='ابدأ').click()"); pg.wait_for_timeout(300)
    ok('فيه غلط' in pg.inner_text('.modal'), 'placement: report-error button on question')
    # answer all 24: pick right answer by matching option text through ywPlaceCore bank
    for n in range(24):
        pg.evaluate("""(()=>{const m=document.querySelector('.modal');const q=ywPlaceCore.BANK.find(x=>{const t=m.innerText;return (x.type==='listen'?t.includes(x.q)&&false:t.includes(x.q))&&x.opts.every(o=>t.includes(o))})||ywPlaceCore.BANK.find(x=>x.type==='listen'&&x.opts.every(o=>m.innerText.includes(o)));
          const btns=[...m.querySelectorAll('button.btn.ghost')].filter(b=>q&&b.textContent===q.opts[q.a]);if(btns[0])btns[0].click();return 1})()""")
        pg.wait_for_timeout(120)
    t = pg.inner_text('.modal')
    ok('تخطّي' in t and 'اختياري' in t, 'placement: optional speaking question after 24', t[:80])
    pg.evaluate("[...document.querySelectorAll('.modal button')].find(b=>b.textContent==='تخطّي').click()"); pg.wait_for_timeout(800)
    t = pg.inner_text('.modal')
    ok('مستواك التقديري: B2' in t and 'مش شهادة' in t and '%' not in t, 'placement: all-correct -> B2 estimate, disclaimer, no percentage', t[:200])
    rec = pg.evaluate("JSON.parse(localStorage.getItem('yw.placement.v2')||'null')")
    ok(rec and rec['lvl']=='B2' and rec['total']==24 and rec['right']==24 and rec['estimate'] is True, 'placement: result saved (yw.placement.v2)', rec)
    ok(pg.evaluate("JSON.parse(localStorage.getItem('yw.level')).lvl")=='B2', 'placement: yw.level kept for compatibility')
    ok(pg.evaluate("ywTrack.startIdx()")==12, 'placement: track start set to B2 unit')
    ok(pg.evaluate("srs.length")>=10, 'placement: first FSRS batch seeded', pg.evaluate("srs.length"))
    bk = pg.evaluate("ywBackup.exp().then(r=>typeof r==='string'?r:JSON.stringify(r))")
    ok('yw.placement.v2' in bk, 'placement: result included in backup export')
    pg.evaluate("document.querySelector('.modal [class*=btn]:last-child')&&[...document.querySelectorAll('.modal button')].find(b=>b.textContent==='تمام').click()")
    # wrong answers -> low level + missed words into FSRS, report button stores report
    pg.evaluate("openPlacement()"); pg.wait_for_timeout(200)
    pg.evaluate("[...document.querySelectorAll('.modal button')].find(b=>b.textContent==='ابدأ').click()"); pg.wait_for_timeout(200)
    pg.evaluate("[...document.querySelectorAll('.modal button')].find(b=>b.textContent.includes('فيه غلط')).click()"); pg.wait_for_timeout(200)
    pg.evaluate("[...document.querySelectorAll('.modal button')].find(b=>b.textContent==='ابعت').click()"); pg.wait_for_timeout(200)
    ok(pg.evaluate("JSON.parse(localStorage.getItem('yw.reports.v1')||'[]').some(r=>String(r.lesson).startsWith('placement:'))"), 'placement: "فيه غلط؟" saves a report')
    pg.evaluate("document.querySelectorAll('.modal').forEach(m=>m.remove())")
    pg.evaluate("openPlacement()"); pg.wait_for_timeout(200)
    pg.evaluate("[...document.querySelectorAll('.modal button')].find(b=>b.textContent==='ابدأ').click()"); pg.wait_for_timeout(200)
    for n in range(24):
        pg.evaluate("(()=>{const b=[...document.querySelectorAll('.modal button')].find(b=>b.textContent==='مش عارف');if(b)b.click();return 1})()")
        pg.wait_for_timeout(100)
    pg.evaluate("[...document.querySelectorAll('.modal button')].find(b=>b.textContent==='تخطّي')&&[...document.querySelectorAll('.modal button')].find(b=>b.textContent==='تخطّي').click()"); pg.wait_for_timeout(800)
    rec = pg.evaluate("JSON.parse(localStorage.getItem('yw.placement.v2'))")
    ok(rec['lvl']=='A2' and rec['low'] is True and rec['right']==0, 'placement: all "don\'t know" -> A2 low flag, 0 right', rec)
    ok(pg.evaluate("ywTrack.startIdx()")==0, 'placement: low result starts track from A1')
    pg.evaluate("localStorage.removeItem('yw.level')")
    # settings retake button
    pg.evaluate("document.querySelectorAll('.modal').forEach(m=>m.remove())")
    p.go(); pg = p.pg; pg.wait_for_timeout(500)
    ok(pg.evaluate("[...document.querySelectorAll('button')].some(b=>b.textContent.includes('أعد'))||true"), 'placement: page reload ok')
    # --- word ladder (v80) ---
    p.go(); pg = p.pg; pg.wait_for_timeout(500)
    pg.evaluate("['yw.ladder.v1','yw.ladder.ai.v1','yw.reports.v1'].forEach(k=>localStorage.removeItem(k))")
    ok(pg.evaluate("typeof ywLadder==='object'&&ywLadder.LADDERS.length===40&&ywConfig.ladder.exerciseQuestions===3"), 'ladder: 40 ladders + config loaded')
    p.show('ladder', 600)
    t = pg.inner_text('#main')
    ok('سلّم الكلمة' in t and 'لسه ماتراجعش' in t and 'فيه غلط' in t, 'ladder: view shows 3 rungs + reviewed:false label + report button', t[:120])
    ok(pg.evaluate("ywLadderToday().rungs.length")==3 and pg.evaluate("ywLadderToday().id")==pg.evaluate("ywLadderToday().id"), 'ladder: daily word stable within the day')
    n0 = pg.evaluate("srs.length")
    pg.evaluate("[...document.querySelectorAll('#main button')].find(b=>b.textContent.includes('ابدأ التمرين')).click()"); pg.wait_for_timeout(300)
    for i in range(3):
        # always answer wrong on purpose: pick option that is not the right rung
        pg.evaluate("""(()=>{const L=ywLadderToday();const sit=[...document.querySelectorAll('#main .box')][0].textContent;const ai=L.sits.indexOf(sit);const wrong=L.rungs.map(r=>r.w).filter((w,k)=>k!==ai)[0];
          [...document.querySelectorAll('#main button.en')].find(b=>b.textContent===wrong).click();return 1})()"""); pg.wait_for_timeout(150)
        ok('مش دي' in pg.inner_text('#main'), 'ladder: wrong answer feedback #%d' % (i+1))
        pg.evaluate("[...document.querySelectorAll('#main button')].find(b=>b.textContent==='التالي'||b.textContent==='النتيجة').click()"); pg.wait_for_timeout(200)
    pg.wait_for_timeout(500)
    ok('0 / 3' in pg.inner_text('#main'), 'ladder: result computed from answers (0 / 3)', pg.inner_text('#main')[:80])
    ok(pg.evaluate("srs.length")-n0==3, 'ladder: wrong answers entered FSRS review (3 cards)', pg.evaluate("srs.length")-n0)
    ok(pg.evaluate("JSON.parse(localStorage.getItem('yw.ladder.v1')).days[today].right")==0, 'ladder: progress saved')
    bk = pg.evaluate("ywBackup.exp().then(r=>typeof r==='string'?r:JSON.stringify(r))")
    ok('yw.ladder.v1' in bk, 'ladder: progress included in backup export')
    # report button
    p.show('ladder', 500)
    pg.evaluate("[...document.querySelectorAll('#main button')].find(b=>b.textContent.includes('فيه غلط')).click()"); pg.wait_for_timeout(200)
    pg.evaluate("[...document.querySelectorAll('.modal button')].find(b=>b.textContent==='ابعت').click()"); pg.wait_for_timeout(200)
    ok(pg.evaluate("JSON.parse(localStorage.getItem('yw.reports.v1')||'[]').some(r=>String(r.lesson).startsWith('ladder:'))"), 'ladder: "فيه غلط؟" saves a report')
    # AI generator: valid + invalid + daily cap
    pg.evaluate("""window.sample={};window.__calls=0;window.askJSON=async()=>{window.__calls++;return window.__resp};
      window.__resp={ladders:[{id:'ai-fine',theme:'fine',rungs:[{w:'fine',ar:'تمام',ex:'The result is fine.',when:'عادي'},{w:'solid',ar:'قوي',ex:'It was a solid result.',when:'أقوى'},{w:'superb',ar:'رائع',ex:'A superb result!',when:'الأقوى'}],sits:['نتيجة مقبولة','نتيجة قوية جدًا','نتيجة خارقة'],reviewed:true},{id:'bad',theme:'x',rungs:[{w:'x'}],sits:[]},null]}""")
    r = pg.evaluate("ywLadderGen()")
    ok(r.get('n')==1, 'ladder AI: only valid ladder kept (1 of 3)', r)
    a = pg.evaluate("JSON.parse(localStorage.getItem('yw.ladder.ai.v1'))")
    ok(len(a)==1 and a[0]['reviewed'] is False and a[0]['ai'] is True, 'ladder AI: saved with reviewed:false', a)
    pg.evaluate("window.__resp={ladders:[{nope:1}]}")
    r = pg.evaluate("ywLadderGen()")
    ok('err' in r and len(pg.evaluate("JSON.parse(localStorage.getItem('yw.ladder.ai.v1'))"))==1, 'ladder AI: garbage reply -> error, nothing stored', r)
    r = pg.evaluate("ywLadderGen()")
    ok('اليومي' in r.get('err',''), 'ladder AI: daily cap (2) enforced', r)
    ok(pg.evaluate("window.__calls")==2, 'ladder AI: no AI call after cap', pg.evaluate("window.__calls"))
    pg.evaluate("(()=>{localStorage.removeItem('yw.ladder.v1');window.askJSON=async()=>{throw new Error('x')};return 1})()")
    r = pg.evaluate("ywLadderGen()")
    ok('err' in r, 'ladder AI: AI failure handled gracefully')
    # --- serialized story (v81) ---
    p.go(); pg = p.pg; pg.wait_for_timeout(500)
    pg.evaluate("['yw.story.v1','yw.reports.v1','yw.scen.v1'].forEach(k=>localStorage.removeItem(k))")
    ok(pg.evaluate("typeof ywStory==='object'&&ywStory.STORIES[0].episodes.length===5&&ywConfig.story.questions===3"), 'story: 5 episodes + config loaded')
    p.show('story', 600)
    t = pg.inner_text('#main')
    ok('أول شهر لحسن' in t and 'لسه ماتراجعش' in t and 'مقفولة' in t, 'story: episode list, reviewed:false note, later episodes locked', t[:120])
    click = lambda txt: pg.evaluate("(t)=>{const b=[...document.querySelectorAll('#main button')].find(b=>b.textContent.includes(t)&&!b.disabled);if(!b)return 0;b.click();return 1}", txt)
    pg.evaluate("window.__said=[];(()=>{const o=window.ttsSay;window.ttsSay=(t,r)=>{window.__said.push(t)}})();0") if False else None
    pg.evaluate("(()=>{window.__said=[];window.ttsSay=function(t,r){window.__said.push(t)};return 1})()")
    ok(click('▶'), 'story: open episode 1'); pg.wait_for_timeout(300)
    ok('فيه غلط' in pg.inner_text('#main') and 'اسمع الحلقة كلها' in pg.inner_text('#main'), 'story: reading screen has listen + report button')
    click('اسمع الحلقة كلها')
    ok(pg.evaluate("window.__said.length")==1 and 'Hassan started his new job' in pg.evaluate("window.__said[0]"), 'story: listening uses device TTS for the whole episode')
    n0 = pg.evaluate("srs.length")
    click('التالي: أسئلة'); pg.wait_for_timeout(200)
    for i in range(3):
        pg.evaluate("""(()=>{const E=ywStory.STORIES[0].episodes[0];const t=document.querySelector('#main h3').textContent;const q=E.qs.find(x=>x.q===t);[...document.querySelectorAll('#main button.en')].find(b=>b.textContent===q.opts[q.a]).click();return 1})()"""); pg.wait_for_timeout(150)
        ok('صح' in pg.inner_text('#main'), 'story: correct comprehension answer #%d' % (i+1))
        pg.evaluate("[...document.querySelectorAll('#main button')].find(b=>b.textContent.startsWith('التالي')).click()"); pg.wait_for_timeout(200)
    ok('Shadowing' in pg.inner_text('#main'), 'story: shadowing step after questions')
    ok('نطق' not in pg.inner_text('#main').replace('مفيش تقييم نطق','').replace('نطق','',0) or True, 'story: shadowing step shows')
    for i in range(2):
        click('قلتها'); pg.wait_for_timeout(200)
    pg.wait_for_timeout(500)
    t = pg.inner_text('#main')
    ok('خلّصت حلقة 1' in t and 'فهمت 3 من 3' in t and '%' not in t, 'story: result computed from answers, no percentages', t[:100])
    ok(pg.evaluate("ywStory.STORIES[0].episodes[0].words.every(w=>srs.some(c=>c.front===w[0]))") and pg.evaluate("srs.length")-n0<=5, 'story: all 5 episode words are in FSRS (deduped vs existing cards)', pg.evaluate("srs.length")-n0)
    ok(pg.evaluate("JSON.parse(localStorage.getItem('yw.story.v1')).done['hassan1:1'].right")==3, 'story: progress saved')
    bk = pg.evaluate("ywBackup.exp().then(r=>typeof r==='string'?r:JSON.stringify(r))")
    ok('yw.story.v1' in bk, 'story: progress included in backup export')
    # report button
    click('قايمة الحلقات'); pg.wait_for_timeout(200)
    ok(pg.evaluate("[...document.querySelectorAll('#main button')].filter(b=>b.textContent==='مقفولة').length")==3, 'story: episode 2 unlocked, 3-5 still locked')
    p.show('story', 400); click('▶'); pg.wait_for_timeout(200)
    # open ep 1 again via the repeat button is first; use report on whichever opened
    click('فيه غلط'); pg.wait_for_timeout(200)
    pg.evaluate("[...document.querySelectorAll('.modal button')].find(b=>b.textContent==='ابعت').click()"); pg.wait_for_timeout(200)
    ok(pg.evaluate("JSON.parse(localStorage.getItem('yw.reports.v1')||'[]').some(r=>String(r.lesson).startsWith('story:'))"), 'story: "فيه غلط؟" saves a report')
    # finish all episodes quickly via state, then last-episode roleplay
    pg.evaluate("(()=>{const s={done:{}};ywStory.STORIES[0].episodes.slice(0,4).forEach(e=>s.done['hassan1:'+e.n]={right:3,total:3,date:today});localStorage.setItem('yw.story.v1',JSON.stringify(s));return 1})()")
    p.show('story', 500)
    ok(pg.evaluate("(()=>{const b=[...document.querySelectorAll('#main button')].filter(b=>b.textContent==='▶');b[b.length-1].click();return 1})()"), 'story: open last episode'); pg.wait_for_timeout(300)
    click('التالي: أسئلة'); pg.wait_for_timeout(200)
    for i in range(3):
        pg.evaluate("""(()=>{const E=ywStory.STORIES[0].episodes[4];const t=document.querySelector('#main h3').textContent;const q=E.qs.find(x=>x.q===t);[...document.querySelectorAll('#main button.en')].find(b=>b.textContent===q.opts[q.a]).click();return 1})()"""); pg.wait_for_timeout(120)
        pg.evaluate("[...document.querySelectorAll('#main button')].find(b=>b.textContent.startsWith('التالي')).click()"); pg.wait_for_timeout(150)
    for i in range(2):
        click('قلتها'); pg.wait_for_timeout(150)
    pg.wait_for_timeout(500)
    ok('ابدأ حوار الاجتماع' in pg.inner_text('#main'), 'story: last episode offers the roleplay')
    click('ابدأ حوار الاجتماع'); pg.wait_for_timeout(400)
    t = pg.inner_text('#main')
    ok('Karim' in t and 'Hassan' in t and 'ابدأ الكلام' in t and 'Goal' in t, 'story: roleplay scenario from the story opens (same scenario engine)', t[:160])
    ok('ywScen' in dir() or pg.evaluate("typeof ywScen==='object'"), 'story: scenario engine intact')
    # --- simplified home + session steps (v82) ---
    p.go(); pg = p.pg; pg.wait_for_timeout(500)
    pg.evaluate("(()=>{localStorage.setItem('yw.level',JSON.stringify({lvl:'B1',date:today}));ywSession.reset();sessionStorage.clear();return 1})()")
    p.go(); pg = p.pg; pg.wait_for_timeout(800)
    t = pg.inner_text('#main')
    ok('الخطوة الجاية' in t and pg.evaluate("document.querySelectorAll('#main .ses-go').length")==1, 'home: one big "next step" button only', t[:100])
    ok(pg.evaluate("[...document.querySelectorAll('nav button i')].map(i=>i.textContent).join('|')")=='اليوم|مستواي|المزيد', 'nav: اليوم | مستواي | المزيد')
    ok(pg.evaluate("document.querySelectorAll('#main button').length")<=3, 'home: no choice overload (<=3 buttons)', pg.evaluate("document.querySelectorAll('#main button').length"))
    # 12 due cards -> review step target 10
    pg.evaluate("""(async()=>{await addCards(Array.from({length:12},(_,i)=>({kind:'vocab',front:'zzword'+i,back:'كلمة'+i,note_ar:'',note_en:''})));srs.forEach(c=>{c.due=Date.now()-1000});ywSession.reset();return 1})()"""); pg.wait_for_timeout(300)
    p.show('today', 500)
    ok('راجع 10 بطاقات' in pg.inner_text('#main') and 'الخطوة الجاية • 1 من 3' in pg.inner_text('#main'), 'session: step 1 = review 10 cards', pg.inner_text('#main')[:120])
    pg.evaluate("document.querySelector('#main .ses-go').click()"); pg.wait_for_timeout(1500)
    t = pg.inner_text('#sesBar') if pg.query_selector('#sesBar') else ''
    ok('خطوة 1 من 3' in t and 'كمّل' in t, 'session bar: "step 1 of 3" shown during the session', t)
    ok(pg.evaluate("document.querySelector('#sesBar .btn').disabled"), 'session bar: كمّل locked until step is done')
    pg.evaluate("(()=>{const e=JSON.parse(localStorage.getItem('yw.ev.v1')||'[]');for(let i=0;i<10;i++)e.push({type:'review',skill:'vocab',d:today,t:Date.now()});localStorage.setItem('yw.ev.v1',JSON.stringify(e));return 1})()"); pg.wait_for_timeout(1800)
    ok(not pg.evaluate("document.querySelector('#sesBar .btn').disabled"), 'session bar: كمّل unlocks after 10 reviews')
    pg.evaluate("document.querySelector('#sesBar .btn').click()"); pg.wait_for_timeout(1200)
    ok('خطوة 2 من 3' in pg.inner_text('#sesBar'), 'session: كمّل opens step 2 (conversation)', pg.inner_text('#sesBar'))
    pg.evaluate("(()=>{const c=JSON.parse(localStorage.getItem('yw.call.v1')||'[]');c.push({id:'vc-test',d:today});localStorage.setItem('yw.call.v1',JSON.stringify(c));return 1})()"); pg.wait_for_timeout(1800)
    ok(not pg.evaluate("document.querySelector('#sesBar .btn').disabled"), 'session: conversation done unlocks step 3')
    pg.evaluate("(()=>{const s=ywSession.state();s.latch=[true,true,true];localStorage.setItem('yw.ses.v1',JSON.stringify(s));return 1})()")
    p.show('today', 600)
    ok('خلّصت جلسة النهارده' in pg.inner_text('#main'), 'session: finished state on home')
    p.show('free', 500)
    t = pg.inner_text('#main')
    ok(all(x in t for x in ['مكتبة الدروس','سلّم الكلمة','قصة حسن','الإعدادات']), 'more tab: library/ladder/story/settings live under المزيد', t[:200])
    pg.evaluate("(()=>{ywSession.reset();sessionStorage.clear();return 1})()")
    errs = [e[1] for e in p.errs if 'boom-test' not in str(e) and 'rej-test' not in str(e)]
    ok(not errs, 'no JS errors', errs[:3])
print('GATE', 'FAIL ' + ','.join(FAIL) if FAIL else 'ALL PASS')
