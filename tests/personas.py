import sys, json, time, traceback
sys.path.insert(0,'/home/claude/yawmiyati/tests')
from h import *
OUT='/tmp/yw_personas.json'

def step(p,label,fn):
    try: return fn()
    except Exception as e:
        p.notes.append('STEP FAIL '+label+': '+str(e).split('\n')[0][:140]); return None

# 1 أحمد — مبتدئ أول مرة من غير AI
def p01():
    with P('01 أحمد — مبتدئ أول مرة، من غير AI',fresh=True,seen=False) as p:
        p.go(2600); pg=p.pg
        p.metrics['first_modal']=pg.inner_text('.modal')[:80] if pg.query_selector('.modal') else None
        pg.evaluate("document.querySelectorAll('.modal').forEach(m=>m.remove())"); p.ai('none')
        p.show('today',900); home=p.main()
        jargon=[w for w in ['CEFR','Versant','FSRS','IELTS','STAR','shadowing','B2','C1'] if w in home]
        p.metrics['jargon_on_home']=jargon
        p.metrics['home_chars']=len(home)
        step(p,'start coach',lambda:pg.click('.coachp .go')); pg.wait_for_timeout(700)
        p.metrics['placement_opened']=bool(pg.query_selector('.modal'))
        def place():
            for k in range(18):
                b=pg.get_by_role('button',name='مش عارف')
                if b.count()==0: break
                b.first.click(); pg.wait_for_timeout(80)
            pg.wait_for_timeout(400); p.metrics['placement_result']=pg.inner_text('.modal')[:160] if pg.query_selector('.modal') else None
            pg.get_by_role('button',name='تمام').first.click(); pg.wait_for_timeout(500)
        step(p,'placement',place)
        p.metrics['coachbar_after_placement']=pg.inner_text('#coachBar')[:90] if pg.query_selector('#coachBar') else None
        step(p,'next block',lambda:pg.click('#coachBar .btn')); pg.wait_for_timeout(800)
        p.metrics['route_after_next']=pg.evaluate('location.hash')
        p.metrics['lesson_screen']=p.main()[:160]
        p.save=1; save(p.result(),OUT)

# 2 منى — تحضير مقابلات (AI شغال)
def p02():
    with P('02 منى — HR، بتحضّر مقابلة لوظيفة معينة') as p:
        p.go(); p.ai('ok'); pg=p.pg
        p.show('job'); step(p,'new',lambda:p.click_text('➕ وظيفة جديدة'))
        pg.fill('#main textarea',"Master Data Specialist\nWe need a specialist to maintain product master data in SAP, ensure accuracy across Arabic and English descriptions, onboard new SKUs with suppliers, monitor data quality KPIs and build Excel and Power BI reports. 3+ years experience required.")
        t=p.timed(lambda:(p.click_text('حلّل وجهّزني',1500)))
        p.metrics['pack_ms']=t; txt=p.main(); p.metrics['pack_sections']=[s for s in ['فجوات','الأسئلة المتوقعة','كلمات الوظيفة','STAR','أسئلة تسألها'] if s in txt]
        step(p,'to ladder',lambda:p.click_text('🪜 ضيف الأسئلة لسلّم الطلاقة',800))
        p.metrics['ladder_without_profile']=p.main()[:120]
        p.show('job'); step(p,'open pack',lambda:pg.locator('#main button.card').first.click()); pg.wait_for_timeout(500)
        p.dict(["I am a product data specialist with four years of experience.","I check every barcode and remove duplicates before upload."])
        step(p,'mock',lambda:p.click_text('🎙️ مقابلة صوتية بالدور',1000))
        p.metrics['mock_autostart']='مقابلة:' in p.main()
        pg.wait_for_timeout(16000); p.metrics['mock_turns']=p.main().count('🔊')
        step(p,'end',lambda:p.click_text('🏁 إنهاء وتقييم',2500))
        p.metrics['mock_eval']=p.main()[:220]
        save(p.result(),OUT)

# 3 كريم — مستخدم تقيل 60 يوم بيانات
SEED_HEAVY=r"""async()=>{const D=864e5,now=Date.now(),ds=t=>{const x=new Date(t);x.setMinutes(x.getMinutes()-x.getTimezoneOffset());return x.toISOString().slice(0,10)};
 const T={};const R=['lessons','dr','wf','rd','mistakes','iv','wr','plan','vc','speak'];for(let i=0;i<60;i++){const d=ds(now-i*D);T[d]={};R.forEach(r=>{if(Math.random()<.6)T[d][r]=Math.round(60+Math.random()*700)})}localStorage.setItem('yw.time.v1',JSON.stringify(T));
 const E=[];const S=['grammar','vocab','speaking','writing','listening','interview','worktalk','reading'];for(let i=0;i<1500;i++){const t=now-Math.random()*60*D,s=S[i%8];E.push({t,d:ds(t),type:s==='vocab'?'review':'x',skill:s,score:s==='vocab'?(Math.random()<.8?100:0):Math.round(45+Math.random()*45)})}localStorage.setItem('yw.ev.v1',JSON.stringify(E));
 for(let i=0;i<400;i++){await db.collection('srs').doc('h'+i).set({kind:i%5?'vocab':'mistake',front:i%5?'word'+i:'I go yesterday '+i,back:i%5?'كلمة':'I went yesterday',ef:2.5,interval:i%20,reps:3,lapses:i%7?0:1,due:now+(i%3?D:-D),createdAt:now-(400-i)*D*0.15})}
 localStorage.setItem('yw.goal.v1',JSON.stringify({lvl:'B2',days:180,mins:30,start:ds(now-60*D),baseWords:0}));
 localStorage.setItem('yw.diag.v1',JSON.stringify([{d:ds(now-45*D),overall:48,versant:49,cefr:'B1',sk:{speaking:45,listening:50,grammar:55,writing:42}},{d:ds(now-30*D),overall:55,versant:53,cefr:'B1',sk:{speaking:52,listening:58,grammar:60,writing:50}},{d:ds(now-15*D),overall:61,versant:57,cefr:'B2',sk:{speaking:58,listening:63,grammar:66,writing:57}}]));}"""
def p03():
    with P('03 كريم — مستخدم تقيل عنده 60 يوم بيانات') as p:
        p.go(); pg=p.pg; pg.evaluate(SEED_HEAVY); pg.wait_for_timeout(2500); pg.reload(); pg.wait_for_timeout(2500)
        p.metrics['home_ms']=p.timed(lambda:p.show('today',50)); pg.wait_for_timeout(500)
        p.metrics['an_ms']=p.timed(lambda:p.show('an',50)); pg.wait_for_timeout(600)
        txt=p.main(); p.metrics['an_sections']=pg.evaluate("[...document.querySelectorAll('.an-seg button')].map(b=>b.textContent)")
        p.metrics['summary']=pg.inner_text('.an-sum')[:300] if pg.query_selector('.an-sum') else None
        p.metrics['charts']=pg.evaluate("document.querySelectorAll('#main svg.vz').length")
        for k in ['sk','tm','er']:
            pg.evaluate("k=>document.querySelector('.an-seg button[data-k=\"'+k+'\"]')?.click()",k); pg.wait_for_timeout(300)
            p.metrics['charts_'+k]=pg.evaluate("[...document.querySelectorAll('#main .card')].filter(c=>c.style.display!=='none').map(c=>(c.querySelector('h3')||{}).textContent).filter(Boolean)")
        ins=pg.evaluate("ywInsights(false).map(x=>x.t)"); p.metrics['insights']=ins
        p.metrics['ev_size_kb']=pg.evaluate("Math.round((localStorage.getItem('yw.ev.v1')||'').length/1024)")
        p.metrics['ls_total_kb']=pg.evaluate("Math.round(Object.keys(localStorage).reduce((a,k)=>a+(localStorage.getItem(k)||'').length,0)/1024)")
        p.metrics['coach_blocks']=pg.evaluate("ywCoach.build().blocks.map(b=>b.t)")
        save(p.result(),OUT)

# 4 سارة — بتكتب بس
def p04():
    with P('04 سارة — بتحب تكتب بس (يوميات + إيميلات)') as p:
        p.go(); p.ai('ok'); pg=p.pg
        p.show('write',900); p.metrics['write_screen']=p.main()[:200]
        p.show('wr'); tasks=pg.evaluate("[...document.querySelectorAll('#main button.btn.ghost')].map(b=>b.textContent)"); p.metrics['wr_tasks']=len(tasks)
        for t,txt in [('طلب تقرير','hi sara please send to me the report and revise the file. thanks'),('ملخص تقرير أسبوعي','This week fill rate was 84% due to one supplier. However we moved stock from warehouse. Next week I will follow up daily with them and check the numbers again carefully.'),('فقرة رأي','AI is good.')]:
            p.show('wr',400); step(p,t,lambda:p.click_text(t,300)); pg.fill('#main textarea',txt); step(p,'eval '+t,lambda:p.click_text('قيّم كتابتي',900))
            p.metrics['wr_'+t]=p.main()[:220].replace('\n',' | ')
        p.pg.evaluate("sample=null"); p.show('wr',400); step(p,'offline',lambda:p.click_text('رفض طلب بلباقة',300)); pg.fill('#main textarea','Dear Khaled, unfortunately we cannot increase the quantity. Instead we offer another product. Best regards'); step(p,'eval off',lambda:p.click_text('قيّم كتابتي',900))
        p.metrics['wr_offline']=p.main()[:220].replace('\n',' | ')
        save(p.result(),OUT)

# 5 يوسف — سمع
def p05():
    with P('05 يوسف — عايز يفهم الناس اللي بتتكلم بسرعة') as p:
        p.go(); p.ai('none'); pg=p.pg
        p.show('rd'); step(p,'open r8',lambda:p.click_text('مدير بلهجة سريعة',400))
        step(p,'speed',lambda:pg.get_by_role('button',name='سريع 1.3×').first.click())
        p.metrics['speed_saved']=pg.evaluate("localStorage.getItem('yw.rd.rate')")
        step(p,'gist',lambda:pg.locator('#main button.en').first.click()); pg.wait_for_timeout(1200)
        step(p,'to read',lambda:p.click_text('اقرا والمس الكلمات')); pg.wait_for_timeout(300)
        unknown=0;known=0
        for i in [3,7,12,18,25,31,40]:
            step(p,'tap',lambda:pg.locator('.en.box span').nth(i).click()); pg.wait_for_timeout(300)
            t=pg.inner_text('#main .mist') if pg.query_selector('#main .mist') else ''
            if 'محتاج AI' in t: unknown+=1
            else: known+=1
        p.metrics['tap_known']=known; p.metrics['tap_needs_ai']=unknown
        p.show('rd'); step(p,'open r1',lambda:p.click_text('اجتماع متابعة الموردين',400))
        p.metrics['speed_persist_other_text']=pg.evaluate("[...document.querySelectorAll('#main .pill')].find(b=>b.style.background.includes('brand'))?.textContent||'?'")
        save(p.result(),OUT)

# 6 نور — ليل + وضع اضغط وكلّم
def p06():
    with P('06 نور — بالليل، دارك مود، بيكلّم بالزرار',{'viewport':{'width':390,'height':844},'color_scheme':'dark'}) as p:
        p.go(); p.ai('ok'); pg=p.pg; p.dict(['I am working late on the weekly report tonight.'])
        p.show('vc'); step(p,'call',lambda:p.click_text('دردشة حرة',600))
        step(p,'ptt',lambda:p.click_text('وضع: تلقائي'))
        pg.wait_for_timeout(7000)
        p.metrics['ptt_visible']=pg.is_visible("text=دوس وكلّم")
        step(p,'talk',lambda:p.click_text('🎤 دوس وكلّم',900)); step(p,'send',lambda:p.click_text('⏹️ خلّصت — ابعت',6000))
        p.metrics['turns']=pg.evaluate("document.querySelectorAll('.chatlog .cb').length")
        p.metrics['ptt_persist']=pg.evaluate("localStorage.getItem('yw.vc.ptt')")
        contrast=pg.evaluate(r"""()=>{const lum=c=>{const m=c.match(/[\d.]+/g).map(Number);const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2])};const bg=e=>{while(e){const c=getComputedStyle(e).backgroundColor;const m=c.match(/[\d.]+/g);if(m&&(m.length<4||+m[3]>.9))return c;e=e.parentElement}return 'rgb(13,19,32)'};const bad=[];document.querySelectorAll('#main *').forEach(e=>{if(e.children.length||!e.textContent.trim())return;const r=e.getBoundingClientRect();if(!r.width)return;const a=lum(getComputedStyle(e).color),b=lum(bg(e));const k=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);if(k<3)bad.push(k.toFixed(1)+' '+e.textContent.trim().slice(0,20))});return bad.slice(0,6)}""")
        p.metrics['low_contrast_vc']=contrast
        p.show('an',900); p.metrics['low_contrast_an_count']=len(pg.evaluate(r"""()=>{const out=[];document.querySelectorAll('#main h3,#main p,#main span,#main b').forEach(e=>{const s=getComputedStyle(e);if(s.color==='rgb(0, 0, 0)')out.push(e.textContent.slice(0,20))});return out}"""))
        save(p.result(),OUT)

# 7 عمر — أوفلاين في القطر
def p07():
    with P('07 عمر — أوفلاين في المترو') as p:
        p.go(3000); pg=p.pg; p.c.set_offline(True); pg.evaluate("()=>{sample={};window.askJSON=async()=>{throw new Error('offline')}}")
        res={}
        for r in ['today','learn','talk','lessons','rd','mistakes','wf','an','diag']:
            step(p,r,lambda:p.show(r,500)); res[r]=len(p.main().strip())>30
        p.metrics['screens_ok_offline']=res
        p.show('dr',900); pg.fill('#main textarea','Hello I am on the train now'); step(p,'send',lambda:p.click_text('ابعت',3000))
        p.metrics['chat_offline_reply']=pg.inner_text('.chatlog')[-200:].replace('\n',' | ')
        p.show('job'); step(p,'new',lambda:p.click_text('➕ وظيفة جديدة')); pg.fill('#main textarea','Data analyst role needs Excel SQL reporting supplier KPIs stakeholder management communication teamwork forecasting inventory logistics procurement analysis skills experience years')
        step(p,'analyze',lambda:p.click_text('حلّل وجهّزني',2500)); p.metrics['job_offline']=p.main()[:160].replace('\n',' | ')
        try: pg.reload(timeout=8000); pg.wait_for_timeout(1500); p.metrics['reload_offline_works']=len(p.main())>50
        except Exception as e: p.metrics['reload_offline_works']='ERR '+str(e)[:60]
        save(p.result(),OUT)

# 8 ليلى — خط كبير
def p08():
    with P('08 ليلى — نظرها ضعيف، خط كبير 150%') as p:
        p.go(); pg=p.pg; pg.add_style_tag(content='html{font-size:150% !important} body{font-size:150% !important}')
        out={}
        for r in ['today','learn','talk','an','lessons','wf','vc']:
            p.show(r,500); out[r]=p.audit()
        p.metrics['layout_issues']={k:v for k,v in out.items() if v}
        p.show('today',500); p.metrics['metrics_strip_overflow']=pg.evaluate("[...document.querySelectorAll('.metrics button')].filter(b=>b.scrollWidth>b.clientWidth+2).map(b=>b.innerText.replace(/\\n/g,' '))")
        save(p.result(),OUT)

# 9 حسن — كيبورد بس
def p09():
    with P('09 حسن — بيستخدم الكيبورد بس',{'viewport':{'width':1280,'height':800}}) as p:
        p.go(); pg=p.pg; p.show('today',600)
        seq=[]
        for i in range(30):
            pg.keyboard.press('Tab'); pg.wait_for_timeout(40)
            seq.append(pg.evaluate("(()=>{const e=document.activeElement;if(!e||e===document.body)return 'BODY';const s=getComputedStyle(e);const ring=(s.outlineStyle!='none'&&parseFloat(s.outlineWidth)>0)||s.boxShadow!='none';return (ring?'✓':'✗')+' '+e.tagName+':'+(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,22)})()"))
        p.metrics['tab_seq']=seq[:30]
        p.metrics['no_ring']=[s for s in seq if s.startswith('✗')][:8]
        reach_li=any('حدّد مستواك' in s or 'درس' in s for s in seq); p.metrics['coach_steps_reachable']=reach_li
        icon_btns=pg.evaluate("[...document.querySelectorAll('button')].filter(b=>{const t=b.textContent.trim();return t.length<=2&&!b.getAttribute('aria-label')&&!b.title}).map(b=>b.outerHTML.slice(0,60))")
        p.metrics['icon_buttons_no_label']=icon_btns[:6]
        save(p.result(),OUT)

# 10 دينا — نت بطيء والذكاء بطيء
def p10():
    with P('10 دينا — نت ضعيف، الذكاء الاصطناعي بطيء') as p:
        p.go(); p.ai('slow'); pg=p.pg
        p.show('dr',900); pg.fill('#main textarea','Today I had a long meeting with suppliers')
        step(p,'send1',lambda:p.click_text('ابعت',200)); step(p,'send2',lambda:p.click_text('ابعت',200))
        pg.fill('#main textarea','second message while waiting'); step(p,'send3',lambda:p.click_text('ابعت',300))
        p.metrics['while_waiting']=pg.inner_text('.chatlog')[-160:].replace('\n',' | ')
        p.metrics['send_disabled_while_waiting']=pg.evaluate("[...document.querySelectorAll('#main button')].find(b=>b.textContent.trim()==='ابعت')?.disabled")
        pg.wait_for_timeout(10000); p.metrics['ai_calls']=pg.evaluate('window.__aiCalls'); p.metrics['user_msgs']=pg.evaluate("document.querySelectorAll('.chatlog .cb.you').length")
        p.show('wr'); step(p,'task',lambda:p.click_text('طلب تقرير',300)); pg.fill('#main textarea','Hi Sara could you please send the report today? Thanks')
        step(p,'eval',lambda:p.click_text('قيّم كتابتي',600)); p.metrics['wr_loading_text']=p.main()[:80]
        save(p.result(),OUT)

# 11 طارق — بيانات من نسخة قديمة
OLD=r"""localStorage.setItem('yw.level',JSON.stringify('B1'));localStorage.setItem('yw.lessons.v1',JSON.stringify({tobe:{best:6,runs:2},art:5}));localStorage.setItem('yw.call.v1',JSON.stringify([{d:'2026-10-01',s:3},'bad',null]));localStorage.setItem('yw.goal.v1',JSON.stringify({lvl:'B1',days:'90'}));"""
def p11():
    with P('11 طارق — جاي من نسخة قديمة جدًا',init=OLD) as p:
        p.go(); pg=p.pg
        p.metrics['guard_fixed']=pg.evaluate('window.__ywGuardFixed')
        pg.evaluate("""async()=>{for(let i=0;i<12;i++)await db.collection('srs').doc('old'+i).set({kind:'vocab',front:'oldword'+i,back:'قديم',ef:2.3,interval:6,reps:3,lapses:1,due:Date.now()-864e5,createdAt:Date.now()-90*864e5})}"""); pg.wait_for_timeout(1500); pg.reload(); pg.wait_for_timeout(2200)
        ok={}
        for r in ['today','lessons','plan','mistakes','an','iv','call']:
            step(p,r,lambda:p.show(r,500)); ok[r]=len(p.main().strip())>30 and 'حصلت مشكلة' not in p.main()
        p.metrics['screens_ok']=ok
        card=pg.evaluate("srs.find(c=>c.front==='oldword0')"); nxt=pg.evaluate("JSON.stringify(sm2(srs.find(c=>c.front==='oldword0'),4))")
        p.metrics['fsrs_on_old_card']=nxt
        save(p.result(),OUT)

# 12 هبة — نطق
def p12():
    with P('12 هبة — مشكلتها النطق (p/b و th)') as p:
        p.go(); pg=p.pg; p.ai('none'); p.show('speak',700)
        for snd in ['p / b','th /θ/ (think)']:
            p.show('speak',500); step(p,snd,lambda:pg.locator('#main button.btn.ghost',has_text=snd).first.click()); pg.wait_for_timeout(300)
            for i in range(6):
                step(p,'ear',lambda:pg.locator('#main .row button.en').nth(1).click()); pg.wait_for_timeout(850)
            step(p,'go say',lambda:p.click_text('يلا',400))
            for i in range(3):
                step(p,'rec',lambda:p.click_text('🎙️ سجّل واسمع نفسك',3000)); step(p,'self',lambda:p.click_text('❌ مختلف',500))
        p.metrics['pron_store']=pg.evaluate("Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem('yw.pron.v1')||'{}')).map(([k,v])=>[k,v.ok+'/'+v.n]))")
        p.metrics['weak']=pg.evaluate("(ywPronWeak()||{}).a")
        p.metrics['coach_has_pron']=pg.evaluate("ywCoach.build().blocks.some(b=>b.go==='speak')")
        p.show('speak',500); p.metrics['menu_shows_weak']='أضعف صوت' in p.main()
        save(p.result(),OUT)

# 13 باسم — جلسة المدرب كاملة
def p13():
    with P('13 باسم — بيعمل جلسة المدرب كل يوم من أولها لآخرها') as p:
        p.go(); pg=p.pg; p.ai('ok')
        pg.evaluate("localStorage.setItem('yw.level',JSON.stringify({lvl:'B1',date:'2026-11-01'}))")
        pg.evaluate("""async()=>{for(let i=0;i<8;i++)await db.collection('srs').doc('d'+i).set({kind:'vocab',front:'w'+i,back:'x',ef:2.5,interval:1,reps:1,lapses:0,due:Date.now()-1000,createdAt:Date.now()-5*864e5})}"""); pg.wait_for_timeout(1500); pg.reload(); pg.wait_for_timeout(2200)
        p.show('today',700); blocks=pg.evaluate("[...document.querySelectorAll('.coachp li b')].map(b=>b.textContent)"); p.metrics['blocks']=blocks
        step(p,'start',lambda:pg.click('.coachp .go')); pg.wait_for_timeout(700)
        visits=[]; overlap=[]
        for i in range(10):
            if not pg.query_selector('#coachBar'): break
            visits.append(pg.evaluate('location.hash')+' | '+pg.inner_text('#coachBar').split('\n')[0][:50])
            ov=pg.evaluate("(()=>{const bar=document.getElementById('coachBar').getBoundingClientRect();const hit=[...document.querySelectorAll('#main .btn,#main button.grow,#main .go')].filter(b=>{const r=b.getBoundingClientRect();return r.bottom>bar.top&&r.top<bar.bottom&&r.width>0}).map(b=>b.textContent.trim().slice(0,20));return hit})()")
            if ov: overlap.append(ov)
            pg.click('#coachBar .btn'); pg.wait_for_timeout(700)
        p.metrics['visits']=visits; p.metrics['bar_covers_buttons']=overlap[:3]
        p.metrics['finish_modal']=pg.inner_text('.modal')[:160] if pg.query_selector('.modal') else None
        pg.evaluate("document.querySelectorAll('.modal').forEach(m=>m.remove())"); p.show('today',600)
        p.metrics['home_after']=pg.inner_text('.coachp')[:120] if pg.query_selector('.coachp') else None
        save(p.result(),OUT)

# 14 رنا — التشخيص مرتين
def run_diag(p,good):
    pg=p.pg; p.show('diag',500); step(p,'start',lambda:p.click_text('▶ ابدأ التشخيص',400))
    for k in range(45):
        t=p.main()
        if 'نتيجتك' in t: break
        if 'رتّب الجملة' in t and pg.query_selector('#main .pill.en'):
            n=len(pg.query_selector_all('#main .pill.en'))
            if good:
                words=pg.evaluate("[...document.querySelectorAll('#main .pill.en')].map(b=>b.textContent)")
                # cannot know order; click as-is
            for i in range(n): pg.locator('#main .pill.en').nth(i).click()
            pg.get_by_role('button',name='التالي ←').click(); pg.wait_for_timeout(250); continue
        if 'فهم مسموع' in t:
            if pg.query_selector("text=شغّل المقطع"): pg.get_by_role('button',name='شغّل المقطع').click(); pg.wait_for_timeout(200)
            pg.locator('#main .gq button').nth(0 if good else 2).click(); pg.wait_for_timeout(250); continue
        if 'كتابة قصيرة' in t:
            pg.fill('#main textarea','Dear manager, sorry for the delay. The report is late because the supplier data was incomplete, so I could not finish the analysis. I will send it tomorrow morning before ten. Thank you for your patience.' if good else 'sorry late'); pg.get_by_role('button',name='إنهاء التشخيص ✓').click(); pg.wait_for_timeout(900); continue
        if 'اقرا بصوت' in t or 'كرّر' in t:
            target=pg.evaluate("document.querySelector('#main .en.box')?.textContent||''")
            pg.fill('#main textarea',(target or 'I usually check the stock levels') if good else 'i check stock')
        elif 'أسئلة سريعة' in t: pg.fill('#main textarea','eleven supplier dozen decrease wednesday catalog seven late' if good else 'no')
        elif 'كلام حر' in t: pg.fill('#main textarea','I work as a product data specialist. First I check new products, then I classify them because accuracy is important. However, suppliers are sometimes late, so I follow up with them and update the report. As a result, the team trusts our data.' if good else 'I work data')
        elif pg.query_selector('#main input'): pg.fill('#main input','the deadline for the order is next friday' if good else 'dead')
        pg.get_by_role('button',name='التالي ←').first.click(); pg.wait_for_timeout(300)
    return pg.inner_text('.hero2')[:120] if pg.query_selector('.hero2') else p.main()[:120]
def p14():
    with P('14 رنا — عملت التشخيص مرة وحش ومرة كويس') as p:
        p.go(); p.ai('none')
        p.metrics['bad_run']=run_diag(p,False).replace('\n',' | ')
        p.metrics['good_run']=run_diag(p,True).replace('\n',' | ')
        p.metrics['level_after']=p.pg.evaluate("localStorage.getItem('yw.level')")
        p.metrics['history']=p.pg.evaluate("JSON.parse(localStorage.getItem('yw.diag.v1')||'[]').map(x=>x.overall+'/'+x.cefr)")
        save(p.result(),OUT)

# 15 وليد — سلّم الطلاقة + الكمين
def p15():
    with P('15 وليد — ماشي في سلّم "عن شغلي" للآخر') as p:
        p.go(); pg=p.pg; p.ai('ok'); p.show('wf',600)
        pg.fill('input[placeholder="Ziad"]','Waleed'); pg.fill('input[placeholder="3"]','5'); step(p,'build',lambda:p.click_text('ابني سكربتاتي',600))
        step(p,'open',lambda:p.click_text('تعريف 30 ثانية',400)); step(p,'s1',lambda:p.click_text('فهمته ✓',300))
        txt=pg.evaluate("JSON.parse(localStorage.getItem('yw.wf.v1')).scripts.intro30.text")
        for st in range(4):
            if not pg.query_selector("text=المرحلة الجاية ←"): break
            pg.get_by_role('button',name='المرحلة الجاية ←').click(); pg.wait_for_timeout(300)
            if pg.query_selector('#main textarea'):
                pg.fill('#main textarea',txt); pg.get_by_role('button',name='خلّصت ✓').click(); pg.wait_for_timeout(1200)
            if st==3:
                for i in range(3):
                    if pg.query_selector('#main textarea'): pg.fill('#main textarea','I enjoy it because clean data helps the whole team make better decisions every single day at work.'); pg.get_by_role('button',name='خلّصت ✓').click(); pg.wait_for_timeout(900)
        p.metrics['after_ladder']=p.main()[:160].replace('\n',' | ')
        p.metrics['prog']=pg.evaluate("JSON.stringify(JSON.parse(localStorage.getItem('yw.wf.v1')).prog.intro30)")
        pg.evaluate("(()=>{const D=JSON.parse(localStorage.getItem('yw.wf.v1'));if(D.prog.intro30){D.prog.intro30.due=today;D.prog.intro30.stage=5;D.prog.intro30.iv=D.prog.intro30.iv||3}localStorage.setItem('yw.wf.v1',JSON.stringify(D))})()")
        p.show('today',700); p.metrics['home_shows_ambush']='كمين' in p.main()
        p.show('wf',600); p.metrics['wf_ambush_card']='كمين مفاجئ' in p.main()
        save(p.result(),OUT)

# 16 سلمى — مستوى عالي ودروس متقدمة
def p16():
    with P('16 سلمى — مستواها عالي وعايزة C1 على طول') as p:
        p.go(); pg=p.pg; p.ai('none')
        pg.evaluate("openPlacement()"); pg.wait_for_timeout(300)
        pg.evaluate("[...document.querySelectorAll('.modal button')].find(b=>b.textContent==='ابدأ').click()"); pg.wait_for_timeout(200)
        for k in range(24):
            pg.evaluate("""(()=>{const m=document.querySelector('.modal');const t=m.innerText;const q=ywPlaceCore.BANK.find(x=>x.opts.every(o=>t.includes(o)));const b=q&&[...m.querySelectorAll('button.btn.ghost')].find(b=>b.textContent===q.opts[q.a]);if(b)b.click();return 1})()"""); pg.wait_for_timeout(80)
        pg.evaluate("(()=>{const b=[...document.querySelectorAll('.modal button')].find(b=>b.textContent==='تخطّي');if(b)b.click();return 1})()")
        pg.wait_for_timeout(300); p.metrics['placement']=pg.inner_text('.modal')[:140].replace('\n',' | ') if pg.query_selector('.modal') else None
        pg.evaluate("document.querySelectorAll('.modal').forEach(m=>m.remove())")
        p.metrics['known_lessons']=pg.evaluate("[...pathKnown()].length"); p.metrics['next_lesson']=pg.evaluate("LESSONS[pathNextLesson()]?.id")
        p.metrics['c1_open']=pg.evaluate("lessonOpen(LESSONS.findIndex(L=>L.id==='hedging'))")
        # translation normalization
        res=pg.evaluate("""()=>{const i=LESSONS.findIndex(L=>L.id==='hedging');const q=LESSONS[i].q.find(x=>x[0]==='t');const tries=["I'm afraid we won't be able to deliver tomorrow.","Im afraid we wont be able to deliver tomorrow","I am afraid we will not be able to deliver tomorrow!"];return tries.map(t=>q[2].includes(_norm(t)))}""")
        p.metrics['t_answers_accepted']=res
        save(p.result(),OUT)

# 17 مصطفى — ألعاب
def p17():
    with P('17 مصطفى — بيحب الألعاب والتحديات') as p:
        p.go(); pg=p.pg; p.ai('none')
        xp0=pg.evaluate("Number(localStorage.getItem('yw.pxp')||0)")
        p.show('games',700); p.metrics['games_screen']=p.main()[:200].replace('\n',' | ')
        btns=pg.evaluate("[...document.querySelectorAll('#main button')].map(b=>b.textContent.trim()).filter(t=>t.length<30).slice(0,12)"); p.metrics['games_buttons']=btns
        for i in range(12):
            b=pg.locator('#main button').nth(min(i,max(0,pg.locator('#main button').count()-1)))
            step(p,'click',lambda:b.click()); pg.wait_for_timeout(150)
        p.show('challenge',600); p.metrics['challenge']=p.main()[:200].replace('\n',' | ')
        p.metrics['xp_change']=pg.evaluate("Number(localStorage.getItem('yw.pxp')||0)")-xp0
        save(p.result(),OUT)

# 18 إيمان — تابلت لاندسكيب
def p18():
    with P('18 إيمان — تابلت بالعرض',{'viewport':{'width':1180,'height':820},'has_touch':True}) as p:
        p.go(); pg=p.pg; out={}
        for r in ['today','learn','talk','an','rd','vc']:
            p.show(r,500); out[r]={'issues':p.audit(),'main_w':pg.evaluate("Math.round(document.getElementById('main').getBoundingClientRect().width)")}
        p.metrics['screens']=out
        pg.evaluate("ywCoach.start(false)"); pg.wait_for_timeout(600)
        p.metrics['coachbar_w']=pg.evaluate("Math.round(document.getElementById('coachBar')?.getBoundingClientRect().width||0)")
        save(p.result(),OUT)

# 19 زياد — صاحب التطبيق
def p19():
    with P('19 زياد — بيانات منتجات، عايز يقدّم على شركة دولية') as p:
        p.go(); pg=p.pg; p.ai('ok')
        p.show('wf',600); pg.fill('input[placeholder="Ziad"]','Ziad'); pg.fill('input[placeholder="3"]','4'); step(p,'build',lambda:p.click_text('ابني سكربتاتي',600))
        p.metrics['scripts']=pg.evaluate("Object.values(JSON.parse(localStorage.getItem('yw.wf.v1')).scripts).map(s=>s.t)")
        p.show('today',700); step(p,'freeze',lambda:p.click_text('اتزنقت في مكالمة أو مقابلة؟',700))
        if pg.query_selector('#main textarea'):
            pg.locator('#main textarea').nth(0).fill('المدير سألني ليه الفيل ريت نزل وتنحت'); pg.locator('#main textarea').nth(1).fill('المورد الكبير اتأخر ونقلنا مخزون')
            step(p,'build script',lambda:p.click_text('ابنِ السكربت',1200))
        p.metrics['freeze_result']=p.main()[:140].replace('\n',' | ')
        lint=pg.evaluate("['Please revise the file before the meeting','The stock finished in three branches','I will make a follow-up with the supplier','I am working here since 4 years','Send to me the barcode list','We need to catch the deadline'].map(s=>[s,ywLint(s).map(x=>x.good)])")
        p.metrics['lint_domain']=lint
        missed=pg.evaluate("['I want to open a ticket with IT','Kindly do the needful','Please find the attached file','I will revert back to you','Can you give me the stock of Riyadh','I have a doubt about the invoice'].map(s=>[s,ywLint(s).length])")
        p.metrics['lint_missed_indianisms']=missed
        save(p.result(),OUT)

# 20 خالد — مستعجل بيدوس كتير
def p20():
    with P('20 خالد — مستعجل، بيتنقل بسرعة وبيدوس مرتين') as p:
        p.go(); pg=p.pg; p.ai('ok'); p.dict(['quick test sentence for the call'])
        import random; random.seed(7); R=['today','learn','talk','lessons','vc','dr','an','wf','rd','diag','job','speak','mistakes','plan','write','me']
        p.show('vc',400); step(p,'call',lambda:p.click_text('دردشة حرة',300))
        for i in range(60):
            r=random.choice(R); pg.evaluate("r=>show(r)",r); pg.wait_for_timeout(random.choice([30,60,120]))
        pg.wait_for_timeout(1500)
        p.metrics['dict_start_stop']=pg.evaluate("[window.__dstart,window.__dstop]")
        p.metrics['coachbars']=pg.evaluate("document.querySelectorAll('#coachBar').length")
        p.show('today',500)
        p.metrics['blocking_overlay']=pg.evaluate("(()=>{const b=document.querySelector('.coachp .go');if(!b)return 'no button';b.scrollIntoView();const r=b.getBoundingClientRect();const e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e===b||b.contains(e)?'clear':(e.id||e.className||e.tagName)+' :: '+(e.textContent||'').slice(0,40)})()")
        for i in range(3): pg.evaluate("document.querySelector('.coachp .go')?.click()"); pg.wait_for_timeout(60)
        pg.wait_for_timeout(600); p.metrics['after_triple_click']=[pg.evaluate("document.querySelectorAll('#coachBar').length"),pg.evaluate("document.querySelectorAll('.modal').length"),pg.evaluate('location.hash')]
        pg.go_back(); pg.wait_for_timeout(500); pg.go_forward(); pg.wait_for_timeout(500)
        p.metrics['back_forward_ok']=len(p.main())>30
        p.metrics['listening_after_leave']=pg.evaluate("document.querySelector('.vc-st')?'vc-st still in DOM':'clean'")
        save(p.result(),OUT)

ALL=[p01,p02,p03,p04,p05,p06,p07,p08,p09,p10,p11,p12,p13,p14,p15,p16,p17,p18,p19,p20]
if __name__=='__main__':
    idx=[int(x) for x in sys.argv[1:]] or range(1,21)
    for i in idx:
        t=time.time()
        try: ALL[i-1]()
        except Exception as e: save({'name':'%02d CRASH'%i,'problems':[],'good':[],'notes':['HARNESS CRASH '+str(e)[:200]],'metrics':{},'js_errors':[],'console':[]},OUT)
        print('done',i,int(time.time()-t),'s',flush=True)
