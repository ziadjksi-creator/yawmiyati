import json as __j
__V=str(__j.load(open('/home/claude/yawmiyati/version.json'))['n'])
import json,random,sys,re
from playwright.sync_api import sync_playwright
TABS=['today','write','learn','talk','me','work','challenge','mistakes','speak','chat','words','test']
seed=int(sys.argv[1]) if len(sys.argv)>1 else 1
W,H=(360,740) if seed%2 else (412,860)
random.seed(seed)
CHAT='{"choices":[{"message":{"content":"{\\"score\\":7,\\"cefr\\":\\"A2\\",\\"corrected_text\\":\\"I go to work.\\",\\"mistakes\\":[{\\"wrong\\":\\"go\\",\\"correct\\":\\"went\\",\\"type\\":\\"tense\\",\\"explain_ar\\":\\"x\\",\\"explain_en\\":\\"y\\"}],\\"words\\":[{\\"en\\":\\"stock\\",\\"ar\\":\\"مخزون\\",\\"example_en\\":\\"We have stock.\\"}],\\"reply\\":\\"Nice!\\",\\"feedback_ar\\":\\"ممتاز\\"}"}}]}'
rep={'errors':[],'hangs':[],'blocked':[],'clicks':0}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    c=b.new_context(viewport={'width':W,'height':H},has_touch=True,permissions=['microphone'])
    c.add_init_script("localStorage.setItem('yw.seen','"+__V+"')");c.add_init_script('if(!localStorage.getItem(\'yw.track.v1\'))localStorage.setItem(\'yw.track.v1\',\'{"v":2,"intro":"t","goalAsked":"t"}\');')
    c.route('**/text.pollinations.ai/**',lambda r:r.fulfill(status=200,content_type='application/json',body=CHAT))
    c.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
    c.route('**/translate.google.com/**',lambda r:r.abort())
    pg=c.new_page()
    pg.on('pageerror',lambda e:rep['errors'].append('PAGEERR '+str(e)[:160]))
    pg.on('console',lambda m:m.type=='error' and 'Failed to load resource' not in m.text and rep['errors'].append('CONSOLE '+m.text[:160]))
    pg.goto('http://localhost:8123/#today');pg.wait_for_timeout(1500)
    for rnd in range(4):
        t=random.choice(TABS);pg.evaluate(f"show('{t}')");pg.wait_for_timeout(400)
        for step in range(random.randint(6,12)):
            els=pg.query_selector_all('button:visible, [role=button]:visible, .step:visible, .tchip:visible')
            if not els:break
            el=random.choice(els)
            try:
                label=(el.inner_text() or el.get_attribute('title') or '')[:25].replace('\n',' ')
                box=el.bounding_box()
                if not box:continue
                # is it covered?
                cov=pg.evaluate("([x,y,el])=>{const e=document.elementFromPoint(x,y);return e&&!(el.contains(e)||e.contains(el))}",[box['x']+box['width']/2,box['y']+box['height']/2,el]) if False else False
                el.click(timeout=700,no_wait_after=True);rep['clicks']+=1
            except Exception as e:
                msg=str(e)
                if 'intercepts pointer' in msg:rep['blocked'].append(t+':'+label+' :: '+re.sub(r'\s+',' ',msg[msg.find('<div')-0:][:0]+msg.split('intercepts')[0][-160:]))
                continue
            pg.wait_for_timeout(250)
            # type into inputs sometimes
            for inp in pg.query_selector_all('textarea:visible'):
                try:inp.fill('I go to work every day and I am meet my manager.')
                except Exception:pass
            # close modals
            if pg.query_selector('.modal') and random.random()<0.8: pg.keyboard.press('Escape')
            for m in []:
                cb=m.query_selector('button.ghost:last-child')
                try:(cb or m).click(timeout=800)
                except Exception:pass
        # hang check: disabled buttons older than 6s with no .skel
        pg.wait_for_timeout(1500)
        d=pg.evaluate("[...document.querySelectorAll('button[disabled]')].filter(b=>b.offsetParent).map(b=>b.innerText.slice(0,25))")
        if d and not pg.query_selector('.skel'):rep['hangs'].append(t+': '+json.dumps(d,ensure_ascii=False))
    b.close()
rep['errors']=sorted(set(rep['errors']));rep['blocked']=sorted(set(rep['blocked']))[:10]
print(json.dumps(rep,ensure_ascii=False,indent=1))
