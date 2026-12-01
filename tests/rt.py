import json as __j
__V=str(__j.load(open('/home/claude/yawmiyati/version.json'))['n'])
from playwright.sync_api import sync_playwright
import json
R=['today','learn','talk','plan','diag','lessons','rd','words','mistakes','work','games','test','challenge','wf','job','iv','wr','vc','dr','call','chat','speak','write','me','an','history','progress']
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    # 1) wrappers + nav stop
    c=b.new_context(viewport={'width':390,'height':844});c.add_init_script("localStorage.setItem('yw.seen','"+__V+"')");c.add_init_script('if(!localStorage.getItem(\'yw.track.v1\'))localStorage.setItem(\'yw.track.v1\',\'{"v":2,"intro":"t","goalAsked":"t"}\');')
    pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
    pg.goto('http://localhost:8123/');pg.wait_for_timeout(2000)
    pg.evaluate("""()=>{window.__stops=0;window.__starts=0;dict={onPartial(){},onFinal(){},onState(){},start(){window.__starts++;return Promise.resolve()},stop(){window.__stops++;return Promise.resolve()}}}""")
    pg.evaluate("sm2({kind:'vocab',reps:0},4)");pg.evaluate("LS.set('yw.wr.v1',[{d:today,id:'req',s:4}])")
    ev=pg.evaluate("JSON.parse(localStorage.getItem('yw.ev.v1')||'[]').map(e=>e.type+':'+e.skill+':'+e.score)")
    print('events:',ev)
    pg.evaluate("show('learn')");print('stops after nav:',pg.evaluate("window.__stops"))
    print('nav on for an:',(pg.evaluate("show('an');document.querySelector('nav button.on')?.dataset.t")))
    print('errs1',errs)
    c.close()
    # 2) poisoned storage robustness
    for poison in ['"garbage"','123','{}','[]','null','{"x":1}']:
        c=b.new_context(viewport={'width':390,'height':844})
        keys=['yw.call.v1','yw.wr.v1','yw.iv.v1','yw.lsn.v1','yw.read.v1','yw.lessons.v1','yw.wf.v1','yw.goal.v1','yw.diag.v1','yw.job.v1','yw.coach.v1','yw.adapt','yw.time.v1','yw.ev.v1','yw.pron.v1','yw.place.v1','yw.drasha.v1','yw.level','yw.vc.ctx','yw.path.v1']
        init="localStorage.setItem('yw.seen','"+__V+"');"+'if(!localStorage.getItem(\'yw.track.v1\'))localStorage.setItem(\'yw.track.v1\',\'{"v":2,"intro":"t","goalAsked":"t"}\');'+''.join(f"localStorage.setItem('{k}',{json.dumps(poison)});" for k in keys)
        c.add_init_script(init)
        pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:140]))
        pg.goto('http://localhost:8123/');pg.wait_for_timeout(1800)
        bad=[]
        for r in R:
            try:
                pg.evaluate("r=>show(r)",r);pg.wait_for_timeout(250)
                t=pg.inner_text('#main')
                if len(t.strip())<20 or 'حصلت مشكلة' in t or 'التحليلات:' in t: bad.append(r)
            except Exception as e: bad.append(r+':'+str(e)[:60])
        print('poison',poison,'bad routes:',bad,'errs:',list(dict.fromkeys(errs))[:4])
        c.close()
