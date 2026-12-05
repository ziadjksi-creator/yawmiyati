/* يومياتي — الشاشة الرئيسية البسيطة: زرار واحد "الخطوة الجاية" + شريط خطوات الجلسة (مراجعة ← محادثة ← تطبيق) + تبويب "المزيد" */
(function(){
const G=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const P=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const safe=f=>{try{return f()}catch(e){return null}};
const C=()=>window.ywConfig.session,SK='yw.ses.v1',core=()=>window.ywSessionCore;
const day=()=>typeof today!=='undefined'?today:new Date().toISOString().slice(0,10);
const dueN=()=>safe(()=>srs.filter(c=>c.due<=Date.now()).length)||0;
const revToday=()=>safe(()=>(G('yw.ev.v1',[])||[]).filter(e=>e&&e.type==='review'&&e.d===day()).length)||0;
const chatToday=()=>!!(safe(()=>window.ywSara&&ywSara.doneToday())||(G('yw.call.v1',[])||[]).some(x=>x&&x.d===day()&&String(x.id||'').startsWith('vc')));
const oldHome=window.viewHome;
/* ---------- حالة اليوم ---------- */
try{const _r=window.reload;if(typeof _r==='function')window.reload=async function(){try{return await _r.apply(this,arguments)}finally{window.__srsLoaded=true}}}catch(e){}
const loaded=()=>{try{return window.__srsLoaded===true||srs.length>0||(!!db&&performance.now()>6000)}catch(e){return false}};
function state(){let s=G(SK,null);
  if(!s||s.date!==day()){const w=safe(()=>ywTrack.where())||{};
    s={date:day(),dueAtStart:dueN(),dueSet:loaded(),latch:[false,false,false],pkey:w.pstep||null,pu:w.unit?w.unit[0]:null,place:!!w.place};P(SK,s)}
  let ch=false;
  if(!s.dueSet&&loaded()){s.dueAtStart=dueN();s.dueSet=true;ch=true}
  if(s.place||(!s.pkey&&!s.pdone)){const w=safe(()=>ywTrack.where())||{};if(!w.place){s.place=false;s.pkey=w.pstep||null;s.pu=w.unit?w.unit[0]:null;s.pdone=!w.pstep;ch=true}}
  if(ch)P(SK,s);return s}
function live(s){return{reviewsToday:revToday(),chatDone:chatToday(),practiceDone:s.place?false:(s.pkey?!!safe(()=>ywTrack.isDone(s.pkey,s.pu)):true)}}
function evalNow(){const s=state(),ev=core().evaluate(Object.assign({},s,{dueAtStart:s.dueSet?s.dueAtStart:C().reviewTarget}),live(s),C());
  if(ev.latch.some((x,i)=>x!==s.latch[i])){s.latch=ev.latch;P(SK,s)}return{s,ev}}
window.ywSession={open:i=>openStep(i),evaluate:evalNow,state,reset:()=>{try{localStorage.removeItem(SK)}catch(e){}}};
const practiceName=s=>s.pkey?(safe(()=>ywTrack.meta(s.pkey).t)||'درس النهارده'):'درس النهارده';
function openStep(i){const {s}=evalNow();try{sessionStorage.setItem('yw.ses.on','1')}catch(e){}
  if(i===0)return show('mistakes');
  if(i===1)return show(window.ywSara?'sara':'vc');
  if(s.pkey)return ywTrack.open(s.pkey,s.pu);show('lessons')}
function nextLabel(ev,s){const st=ev.steps[ev.idx];if(!st)return'';
  if(st.id==='review')return'راجع '+ev.need+' بطاقات';if(st.id==='chat')return'محادثة 10 دقايق مع Sara';return practiceName(s)}
/* ---------- الرئيسية ---------- */
window.viewHome=function(m){
  if(localStorage.getItem('yw.home.classic')==='1'&&typeof oldHome==='function')return oldHome(m); // مفتاح اختبار/مطوّر: الرئيسية القديمة (خريطة المسار)
  const root=h('div',{class:'ses-home'});m.append(root);
  if(typeof oldHome==='function'){try{oldHome(document.createElement('div'))}catch(e){}} // بيحافظ على أسئلة أول مرة (الهدف/المقدمة)
  const hr=new Date().getHours(),greet=hr<5?'لسه صاحي؟':hr<12?'صباح الخير':hr<17?'نهارك سعيد':'مساء الخير';
  const {s,ev}=evalNow(),noLvl=!safe(()=>ywTrack.startIdx()!=null&&true)||s.place;
  const lvlMissing=safe(()=>ywTrack.where().place);
  root.append(h('h2',{class:'ses-greet',text:greet}));
  if(lvlMissing){root.append(h('div',{class:'ses-card'},h('p',{class:'ses-p',text:'قبل ما نبدأ: اختبار مستوى قصير (5–8 دقايق) عشان الجلسة تتظبط عليك.'}),
    h('button',{class:'ses-go',on:{click:()=>openPlacement()}},'▶ ابدأ اختبار المستوى')));return}
  const strip=h('div',{class:'ses-strip'},...ev.steps.map((st,i)=>h('div',{class:'ses-st'+(st.done?' dn':i===ev.idx?' cur':'')},h('b',{text:st.done?'✓':st.i}),h('span',{text:st.t}))));
  if(ev.finished){root.append(h('div',{class:'ses-card'},strip,h('div',{class:'ses-big',text:'✅ خلّصت جلسة النهارده'}),h('p',{class:'ses-p',text:'ارجع بكرة. لو عايز تزوّد، من «المزيد».'}),
    h('button',{class:'ses-go ghost',on:{click:()=>show('free')}},'المزيد')));return}
  root.append(h('div',{class:'ses-card'},strip,h('div',{class:'ses-lbl',text:'الخطوة الجاية • '+(ev.idx+1)+' من 3'}),
    h('button',{class:'ses-go',on:{click:()=>openStep(ev.idx)}},'▶ '+(ev.steps[ev.idx].t)+': '+nextLabel(ev,s)),
    h('p',{class:'ses-p',text:'كل خطوة حوالي '+C().stepMinutes+' دقايق. مش محتاج تختار حاجة.'})))};
/* ---------- شريط الخطوات فوق في كل جلسة ---------- */
function bar(){let el=document.getElementById('sesBar');
  const on=sessionStorage.getItem('yw.ses.on')==='1',r=(location.hash||'#today').slice(1)||'today';
  if(!on||r==='today'||r==='free'||r==='me'||document.querySelector('.modal')&&false){if(el)el.remove();document.body.classList.remove('ses-on');return}
  const {s,ev}=evalNow();document.body.classList.add('ses-on');
  if(!el){el=h('div',{id:'sesBar'});document.body.append(el)}
  const cur=ev.steps[ev.idx],canNext=!ev.finished&&ev.idx>=0&&false;
  const hint=ev.finished?'✅ خلّصت الجلسة':core().hint(ev,{practice:practiceName(s)});
  /* الزرار "كمّل": بيفتح الخطوة الجاية بعد ما الحالية تخلص */
  const prevDone=ev.steps.findIndex(x=>!x.done);
  const sig=JSON.stringify([ev.idx,ev.finished,ev.reviewsToday,r]);if(el.dataset.sig===sig)return;el.dataset.sig=sig;
  const stepDoneHere=sessionStorage.getItem('yw.ses.at'); // رقم الخطوة اللي اتفتحت آخر مرة
  const at=stepDoneHere==null?ev.idx:+stepDoneHere,atDone=ev.steps[at]&&ev.steps[at].done;
  el.replaceChildren(h('div',{class:'sb-in'},
    h('div',{class:'sb-top'},h('b',{text:ev.finished?'الجلسة خلصت':'خطوة '+Math.min(at+1,3)+' من 3 • '+ev.steps[Math.min(at,2)].t}),
      h('button',{class:'iconbtn',title:'ارجع للرئيسية',on:{click:()=>{sessionStorage.removeItem('yw.ses.on');show('today')}}},'🏠')),
    h('div',{class:'sb-dots'},...ev.steps.map((st,i)=>h('i',{class:st.done?'d':i===at?'c':''}))),
    h('div',{class:'sb-row'},h('span',{class:'sb-h',text:atDone||ev.finished?'✅ الخطوة خلصت':hint}),
      (()=>{const b=h('button',{class:'btn',on:{click:()=>{if(ev.finished){sessionStorage.removeItem('yw.ses.on');sessionStorage.removeItem('yw.ses.at');return show('today')}
        const n=evalNow().ev;if(!n.steps[at].done)return toast('خلّص الخطوة دي الأول');sessionStorage.setItem('yw.ses.at',String(n.idx));openStep(n.idx)}}},'كمّل');if(!(atDone||ev.finished))b.disabled=true;return b})())))}
const _show=window.show;
window.show=function(t){const r=_show.apply(this,arguments);try{if(t==='today'&&sessionStorage.getItem('yw.ses.on')==='1'&&evalNow().ev.finished)sessionStorage.removeItem('yw.ses.on')}catch(e){}setTimeout(bar,50);return r};
const _open=openStep;openStep=function(i){try{sessionStorage.setItem('yw.ses.at',String(i))}catch(e){}return _open(i)};
setInterval(()=>{if(!document.hidden)bar()},1200);
/* ---------- المزيد ---------- */
const MORE=[['🗺','خريطة المسار والهدف','وحداتك وهدفك الزمني','trackmap'],['📘','مكتبة الدروس','كل الدروس بالترتيب','lessons'],['📓','دفتر يومياتي','اكتب فقرة والمدرس يصحح','diary'],
 ['👩‍🏫','Sara','محادثة صوتية 10 دقايق','sara'],['🪜','سلّم الكلمة','كلمة كل يوم على 3 درجات','ladder'],['📚','قصة حسن','حلقات قصيرة بصوت أمريكي','story'],
 ['🎭','سيناريوهات','موقف شغل جديد تتكلم فيه','sc'],['🧠','مراجعة حرة','كل البطاقات المستحقة','mistakes'],['📊','تحليلات مفصّلة','أرقام وتقارير الأسبوع','an'],['⚙️','الإعدادات','الذكاء الاصطناعي والصوت والنسخة الاحتياطية','__settings']];
window.viewMore=function(m){
  m.append(h('div',{class:'ses-head'},h('h2',{text:'المزيد'}),h('p',{class:'mute',text:'الجلسة اليومية في «اليوم». هنا الباقي لو عايزه.'})),
    h('div',{class:'glist'},...MORE.filter(x=>x[3]==='__settings'||x[3]==='trackmap'||x[3]==='an'||(typeof ROUTE!=='undefined'&&ROUTE[x[3]])).map(([i,t,d,r])=>h('button',{class:'grow',on:{click:()=>{if(r==='__settings'){const b=document.getElementById('setBtn');if(b)b.click();else toast('الإعدادات من ⚙️ فوق');return}show(r)}}},h('span',{class:'gi',text:i}),h('span',{class:'gt'},h('b',{text:t}),h('span',{text:d})),h('span',{class:'chev',text:'‹'})))))};
const _vg=window.viewGroup;
window.viewGroup=function(m,g,sub){if(g==='free'&&!sub)return viewMore(m);return _vg(m,g,sub)};
try{SUBS.learn.push(['trackmap','🗺 خريطة المسار',m=>{if(typeof oldHome==='function')oldHome(m)}]);ROUTE.trackmap=['learn','trackmap']}catch(e){}
/* "مستواي": بتتوصّل في level.js (viewLevel). لحد ما يتحمّل بيرجّع للتحليلات القديمة */
const _vm=window.viewMe;
window.viewMe=function(m,sub){if((location.hash||'').slice(1)==='me'&&typeof window.viewLevel==='function')return viewLevel(m);return _vm(m,sub)};
/* ---------- CSS ---------- */
const st=document.createElement('style');st.textContent=`
.ses-home{max-width:520px;margin:0 auto;padding:6px 4px 90px}.ses-greet{margin:6px 4px 14px;font-size:22px}
.ses-card{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:18px;box-shadow:var(--shadow)}
.ses-strip{display:flex;gap:8px;margin-bottom:16px}.ses-st{flex:1;text-align:center;padding:10px 4px;border-radius:14px;background:var(--bg2);color:var(--mute);font-size:13px}
.ses-st b{display:block;font-size:20px;font-weight:400}.ses-st.cur{background:var(--brand-soft);color:var(--brand);font-weight:700;outline:2px solid var(--brand)}.ses-st.dn{background:var(--ok2);color:var(--ok)}
.ses-lbl{color:var(--mute);font-size:14px;margin:4px 2px 8px}.ses-big{font-size:22px;font-weight:700;text-align:center;margin:10px 0}.ses-p{color:var(--mute);font-size:13px;text-align:center;margin:10px 0 0}
.ses-go{display:block;width:100%;padding:22px 14px;font:inherit;font-size:20px;font-weight:700;color:#fff;border:0;border-radius:20px;cursor:pointer;background:linear-gradient(135deg,var(--brand),var(--brand-2));box-shadow:0 12px 24px -12px var(--brand)}
.ses-go.ghost{background:var(--bg2);color:var(--ink);box-shadow:none}
#sesBar{position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));z-index:70;max-width:720px;margin:0 auto;background:var(--card);border:2px solid var(--brand);border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.18);padding:8px 12px}
#sesBar .sb-top,#sesBar .sb-row{display:flex;justify-content:space-between;align-items:center;gap:8px}#sesBar .sb-dots{display:flex;gap:4px;margin:6px 0}
#sesBar .sb-dots i{flex:1;height:5px;border-radius:5px;background:var(--line)}#sesBar .sb-dots i.d{background:var(--brand)}#sesBar .sb-dots i.c{background:color-mix(in srgb,var(--brand) 50%,var(--line))}
#sesBar .sb-h{font-size:13px;color:var(--mute);flex:1}#sesBar .btn{padding:8px 18px}#sesBar .btn[disabled]{opacity:.45}
body.ses-on #trkBar,body.ses-on #coachBar{display:none!important}body.ses-on #main{padding-top:92px}`;document.head.append(st);
})();
