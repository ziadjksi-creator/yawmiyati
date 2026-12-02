# Shared harness for the 20 personas
import json, time, re
from playwright.sync_api import sync_playwright
URL='http://localhost:8123/'
V=str(json.load(open('/home/claude/yawmiyati/version.json'))['n'])
CHROME='/usr/bin/google-chrome'
ARGS=['--no-sandbox','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']

AI_MOCK = r"""(mode)=>{
  window.__aiCalls=0;
  if(mode==='none'){sample=null;return}
  sample={};
  const delay=mode==='slow'?9000:mode==='flaky'?0:150;
  const pick=(p)=>{
    if(/Roleplay|live voice call|hiring manager|You are on a live/.test(p))return{reply:'Interesting. Can you give me a concrete example from your work?',fix:{corrected:'',note_ar:''}};
    if(/friendly English-speaking friend|warm, curious/.test(p))return{reply:'Nice! What did you do after that?',reply_ar:'حلو! عملت إيه بعدها؟',fix:{ok:false,corrected:'I followed up with the supplier.',note_ar:'استخدم follow up'}};
    if(/interview prep pack/.test(p))return{role:'Master Data Specialist',company:'Acme',summary_ar:'عايزين حد دقيق في البيانات.',skills:['SAP','Excel','Master data'],gaps_ar:['مفيش SAP — ركّز على سرعة التعلم'],questions:[{q:'Tell me about yourself.',tip_ar:'ابدأ بتعريف',model:'I am a product data specialist with four years of experience managing large retail catalogues in Arabic and English.'},{q:'How do you ensure data accuracy?',tip_ar:'مثال',model:'I validate every barcode and use Excel checks to remove duplicates before upload.'}],vocab:[{en:'master data',ar:'البيانات الرئيسية'},{en:'onboard',ar:'يضيف صنف جديد'}],star:[{prompt:'Improved a process',hint_ar:'رقم'}],ask_them:['What does success look like?']};
    if(/IELTS/.test(p))return{fluency:6,lexical:6,grammar:5,pronunciation_note_ar:'',overall_cefr:'B1',good:'كلامك واضح',fixes:['طوّل الإجابة']};
    if(/business-English writing coach/.test(p))return{score:3,good:'هيكل كويس',fixes:['زوّد تحية'],grammar:[{wrong:'send to me',correct:'send me'}],better:'Hi Sara, could you please send me the report today? Thanks.'};
    if(/Score this short work email/.test(p))return{score:62};
    if(/Translate the English word/.test(p))return{ar:'معنى'};
    if(/comprehension questions/.test(p))return{lv:'B2',title:'Pasted',qs:[{q:'What is it about?',o:['Work','Food','Sport'],a:0}]};
    if(/froze in a real work situation/.test(p))return{title:'ليه الفيل ريت نزل',q:'Why did the fill rate drop?',text:'The fill rate dropped because our biggest supplier delivered only half of the order. We moved surplus stock and I follow up daily.'};
    if(/Rewrite each script/.test(p))return{scripts:{}};
    if(/follow-up/.test(p)||/ONE short/.test(p))return{q:'What was the hardest part?',ok:true};
    if(/Clear relevant answer|clear, relevant answer/.test(p))return{ok:true,tip_ar:'تمام'};
    if(/Evaluate this spoken answer/.test(p))return{fluent:true,good:'كويس',fixes:[],grammar:[]};
    if(/B1 speaking task/.test(p))return{score:3,coherence:2,good:'ok',fixes:['اربط أكتر'],better:'better'};
    if(/Coach an Egyptian/.test(p))return{score:3,good:'كويس',fixes:['طوّل'],grammar:[],better:'Better answer.'};
    if(/most useful vocabulary/.test(p))return{words:[{en:'shipment',ar:'شحنة',ex:'The shipment is late.'}],sents:[{en:'Please confirm the date.',ar:'أكد الموعد'}]};
    return{score:3,good:'كويس',fixes:['تمام'],grammar:[],better:'OK.',reply:'OK.',ok:true};
  };
  window.askJSON=async(p)=>{window.__aiCalls++;if(mode==='flaky'&&window.__aiCalls%2===1)throw new Error('network');await new Promise(r=>setTimeout(r,delay));return pick(String(p))};
}"""

FAKE_DICT = r"""(utts)=>{window.__dstart=0;window.__dstop=0;let cbF=()=>{},cbP=()=>{},n=0;
  dict={onPartial(f){cbP=f},onFinal(f){cbF=f},onState(f){},start(){window.__dstart++;const t=utts[n++%utts.length];setTimeout(()=>cbP({text:t.slice(0,10)}),200);setTimeout(()=>cbF({text:t}),500);return Promise.resolve()},stop(){window.__dstop++;return Promise.resolve()}}}"""

AUDIT = r"""()=>{const out=[],vw=innerWidth;const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!='hidden'&&s.display!='none'};
  if(document.documentElement.scrollWidth>vw+2)out.push('scroll-x '+document.documentElement.scrollWidth+'>'+vw);
  document.querySelectorAll('#main button,#main a,#main [role=button]').forEach(e=>{if(!vis(e))return;const r=e.getBoundingClientRect();if(r.right>vw+3||r.left<-3)out.push('offscreen: '+(e.textContent||'').trim().slice(0,24))});
  let c=0;document.querySelectorAll('#main *').forEach(e=>{if(!vis(e)||e.children.length||!e.textContent.trim())return;if(e.scrollWidth>e.clientWidth+4&&getComputedStyle(e).overflow==='hidden'&&c++<3)out.push('clipped: '+e.textContent.trim().slice(0,24))});
  return out}"""

TRK='if(!localStorage.getItem(\'yw.track.v1\'))localStorage.setItem(\'yw.track.v1\',\'{"v":2,"intro":"t","goalAsked":"t"}\');'
class P:
    def __init__(self, name, ctx_opts=None, fresh=False, init='', seen=True, classic=True):
        self.name=name; self.ctx_opts=ctx_opts or {'viewport':{'width':390,'height':844}}; self.fresh=fresh; self.init=init; self.seen=seen; self.classic=classic
        self.errs=[]; self.notes=[]; self.metrics={}; self.problems=[]; self.good=[]
    def __enter__(self):
        self.pw=sync_playwright().start(); self.b=self.pw.chromium.launch(executable_path=CHROME,args=ARGS)
        self.c=self.b.new_context(**self.ctx_opts)
        init=("" if not self.seen else "localStorage.setItem('yw.seen','%s');"%V+TRK)+"localStorage.setItem('yw.cat.on','0');"+("localStorage.setItem('yw.home.classic','1');" if self.classic else "")+self.init
        self.c.add_init_script(init)
        self.pg=self.c.new_page()
        self.pg.on('pageerror',lambda e:self.errs.append(('js',str(e)[:160])))
        self.pg.on('console',lambda m:self.errs.append(('console',m.text[:160])) if m.type=='error' and 'fonts.g' not in m.text and 'Failed to load resource' not in m.text else None)
        return self
    def __exit__(self,*a):
        try:self.b.close();self.pw.stop()
        except Exception:pass
    def go(self,wait=2200):
        t=time.time();self.pg.goto(URL);self.pg.wait_for_timeout(wait);self.metrics['load_ms']=int((time.time()-t)*1000)
    def ai(self,mode='ok'):self.pg.evaluate(AI_MOCK,mode)
    def dict(self,utts):self.pg.evaluate(FAKE_DICT,utts)
    def show(self,r,w=700):self.pg.evaluate("r=>show(r)",r);self.pg.wait_for_timeout(w)
    def main(self):return self.pg.inner_text('#main')
    def click_text(self,txt,w=500,exact=False):
        txt=re.sub(r'[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200d]','',txt).strip()
        loc=self.pg.get_by_role('button',name=txt,exact=exact)
        if loc.count()==0: loc=self.pg.get_by_text(txt,exact=exact)
        loc.first.click();self.pg.wait_for_timeout(w)
    def has(self,txt):return txt in self.main()
    def audit(self):return self.pg.evaluate(AUDIT)
    def timed(self,fn):
        t=time.time();fn();return int((time.time()-t)*1000)
    def result(self):
        js=[e for e in self.errs if e[0]=='js']
        return {'name':self.name,'problems':self.problems,'good':self.good,'notes':self.notes,'metrics':self.metrics,'js_errors':list(dict.fromkeys([e[1] for e in js]))[:5],'console':list(dict.fromkeys([e[1] for e in self.errs if e[0]=='console']))[:4]}

def save(res,path):
    try: allr=json.load(open(path))
    except Exception: allr={}
    allr[res['name']]=res; json.dump(allr,open(path,'w'),ensure_ascii=False,indent=1)
