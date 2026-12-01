/* يومياتي — تنظيم المعلومات: رئيسية حوالين المدرب، صفحات أقسام منظمة بدل التبويبات الكتير، وهيدر لكل صفحة */
(function(){
const G=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const safe=f=>{try{return f()}catch(e){return null}};
const due=()=>safe(()=>srs.filter(c=>c.due<=Date.now()).length)||0;
const wkCount=k=>safe(()=>(G(k,[])||[]).filter(x=>x.d&&(Date.parse(today)-Date.parse(x.d))<7*864e5).length)||0;
/* كل شاشة: أيقونة، اسم، وصف بكلام بسيط، وحالة حيّة */
const META={
 plan:['🎯','خطتي','هدفك الزمني وحصتك اليومية',()=>{const s=safe(()=>goalStats());return s?{t:s.pct+'%',c:s.status==='behind'?'hot':'ok'}:{t:'حدّد هدفك',c:'hot'}}],
 diag:['🩺','التشخيص الشامل','8 أجزاء بأسلوب Versant — كل أسبوعين',()=>{const L=G('yw.diag.v1',[]);if(window.ywDiag&&ywDiag.due())return{t:L.length?'مستحق':'ابدأ',c:'hot'};const l=L[L.length-1];return l?{t:l.cefr+' • '+l.overall,c:'ok'}:null}],
 lessons:['📘','الدروس','35 درس من الأساسيات لحد C1',()=>{const n=safe(()=>LESSONS.filter((_,i)=>lessonDone(i)).length)||0;return{t:n+'/'+(safe(()=>LESSONS.length)||35)}}],
 rd:['📰','قراءة وسمع حقيقي','نصوص شغل بسرعة طبيعية ولهجات',()=>{const n=new Set((G('yw.read.v1',[])||[]).map(x=>x.id)).size;return n?{t:n+' نص'}:null}],
 words:['🔤','الكلمات','كلمات جديدة من بنك الشغل',()=>{const n=safe(()=>srs.filter(c=>c.kind==='vocab'&&(c.reps||0)>=1).length)||0;return n?{t:n+' كلمة'}:null}],
 mistakes:['🧠','المراجعة','غلطاتك وكلماتك في ميعادها',()=>{const d=due();return d?{t:d+' مستحقة',c:d>=5?'hot':''}:{t:'مفيش مستحق',c:'ok'}}],
 work:['🧩','مسار الشغل','وحدات أسئلة تفاعلية عن الشغل',null],
 games:['🎮','ألعاب الحروف','wordle وhangman بكلمات شغلك',null],
 test:['⏱️','اختبار 10 دقايق','اختبار سريع بتقييم',null],
 challenge:['🏆','تحدي 90 يوم','درس صغير كل يوم',null],
 wf:['🎙️','عن نفسي وشغلي','تعريفك وشرح شغلك بسلّم 5 مراحل',()=>{const W=G('yw.wf.v1',null);if(!W||!W.profile)return{t:'جهّزه',c:'hot'};const ids=Object.keys(W.scripts||{}),p=Math.round(ids.reduce((a,id)=>a+((W.prog||{})[id]||{}).stage||0,0)/(ids.length*5||1)*100);const dd=window.wfDue?wfDue().length:0;return dd?{t:'كمين '+dd,c:'hot'}:{t:p+'%',c:'ok'}}],
 job:['🎯','تحضير وظيفة','الصق إعلان ← أسئلة وإجابات ومقابلة',()=>{const n=(G('yw.job.v1',[])||[]).length;return n?{t:n+' وظيفة'}:null}],
 iv:['💼','المقابلات','أسئلة مقابلات بتقييم وسمع بلهجات',()=>{const n=wkCount('yw.iv.v1');return n?{t:n+' الأسبوع ده'}:null}],
 wr:['✍️','كتابة شغل','إيميلات وتقارير وCV بتقييم',()=>{const n=(G('yw.wr.v1',[])||[]).length;return n?{t:n+' تمرين'}:null}],
 vc:['📞','مكالمة صوتية','كلام حر بصوتك — بيرد ويسمعك تاني',()=>{const n=safe(()=>(G('yw.call.v1',[])||[]).filter(x=>String(x.id||'').startsWith('vc')&&(Date.parse(today)-Date.parse(x.d))<7*864e5).length)||0;return n?{t:n+' الأسبوع ده'}:null}],
 dr:['🗨️','دردشة بالكتابة','أي موضوع وبيصحّح كل جملة',null],
 call:['🌫️','تدريب حر','مدير مستعجل، مورد، تفاوض، كلام غامض',()=>{const n=wkCount('yw.call.v1');return n?{t:n+' الأسبوع ده'}:null}],
 chat:['💬','محادثة مواقف','مواقف يومية جاهزة',null],
 write:['📓','يومياتي','اكتب يومك بالإنجليزي وبيتصحّح',()=>{const n=safe(()=>entries.length)||0;return n?{t:n+' يومية'}:null}],
 speak:['🗣️','النطق','أصوات العرب، النبر، وتقييم النطق',()=>{const w=window.ywPronWeak&&ywPronWeak();return w?{t:w.p.t+' '+w.a+'%',c:w.a<70?'hot':''}:null}]};
const HUBS={
 learn:{t:'تعلّم',p:'القواعد والكلمات والسمع — مترتبة من الأساسي للمتقدم.',secs:[['مسارك',['plan','diag','lessons']],['الكلمات والمراجعة',['mistakes','words','work','games']],['قراءة وسمع',['rd']],['اختبارات',['test','challenge']]]},
 free:{t:'تمرين حر',p:'كل الأدوات بره المسار — لما تحب تركّز على حاجة معينة. المسار في «مساري» هو الأساس.',secs:[['اتكلم عن نفسك وشغلك',['wf','job','iv','vc']],['محادثة وكتابة',['dr','call','chat','wr','write']],['قواعد وكلمات',['lessons','mistakes','words','plan','work','games']],['سمع ونطق',['rd','speak']],['قياس',['diag','test','challenge']]]},
 talk:{t:'اتكلم',p:'هدفك الأساسي: تتكلم عن نفسك وشغلك بطلاقة.',secs:[['شغلك والمقابلات',['wf','job','iv','wr']],['محادثة',['vc','dr','call','chat']],['النطق',['speak']]]}};
function row(id){const M=META[id];if(!M)return '';const st=M[3]?safe(M[3]):null;
  return h('button',{class:'grow',on:{click:()=>show(id)}},h('span',{class:'gi',text:M[0]}),h('span',{class:'gt'},h('b',{text:M[1]}),h('span',{text:M[2]})),st?h('span',{class:'gs '+(st.c||''),text:st.t}):'',h('span',{class:'chev',text:'‹'}))}
function hub(m,g){const H=HUBS[g];if(!H)return false;const subs=SUBS[g]||[],ids=new Set(subs.map(x=>x[0]));
  const used=new Set();const secs=H.secs.map(([t,list])=>{const L=list.filter(id=>ids.has(id));L.forEach(id=>used.add(id));return L.length?h('section',{class:'hub-sec'},h('h3',{text:t}),h('div',{class:'glist'},...L.map(row))):''});
  const rest=subs.map(x=>x[0]).filter(id=>!used.has(id));
  m.append(h('div',{class:'hub-intro'},h('h2',{text:H.t}),h('p',{text:H.p})),...secs,rest.length?h('section',{class:'hub-sec'},h('h3',{text:'تاني'}),h('div',{class:'glist'},...rest.map(row))):'');return true}
const _vg=window.viewGroup;
window.viewGroup=function(m,g,sub){
  if(!sub&&HUBS[g]){killCharts&&killCharts();return hub(m,g)}
  const subs=SUBS[g];if(!subs)return _vg(m,g,sub);const it=subs.find(x=>x[0]===sub)||subs[0];const M=META[it[0]]||[,it[1].replace(/^\S+\s/,''),''];
  const body=h('div');m.append(h('div',{class:'pghead'},(()=>{const inT=!!sessionStorage.getItem('yw.trk.step');return h('button',{class:'back',on:{click:()=>{if(inT)sessionStorage.removeItem('yw.trk.step');show(inT?'today':window.__trackOn?'free':g)}}},'› '+(inT?'مساري':window.__trackOn?'تمرين حر':HUBS[g]?HUBS[g].t:'رجوع'))})(),h('div',{},h('h2',{text:M[1]||it[1]}))),body);
  try{it[2](body)}catch(e){body.append(h('div',{class:'err',text:'حصلت مشكلة في الشاشة دي: '+e.message}))}};

/* ===== الرئيسية ===== */
window.viewHome=function(m){
  const root=h('div');m.append(root);
  const hr=new Date().getHours(),greet=hr<5?'لسه صاحي؟':hr<12?'صباح الخير':hr<17?'نهارك سعيد':'مساء الخير';
  let dateTxt='';try{dateTxt=new Date().toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})}catch(e){}
  const A=window.ywAnalytics;
  root.append(h('div',{class:'hm-top'},h('div',{},h('h2',{text:greet}),h('div',{class:'d',text:dateTxt}))));
  /* لوحة المدرب */
  if(window.ywCoach){const st=G('yw.coach.v1',null),cur=st&&st.date===today?st:null,S=cur&&!cur.finished?cur:ywCoach.build();
    if(cur&&cur.finished){root.append(h('div',{class:'coachp'},h('h3',{text:'جلسة النهارده'}),h('div',{class:'big',text:'✅ خلّصتها في '+(cur.realMin||cur.mins)+' دقيقة'}),h('p',{style:'margin:0 0 12px;color:rgba(255,255,255,.75)',text:'التكرار بكرة أهم من جلسة زيادة النهارده. ولو عندك وقت:'}),h('button',{class:'go',on:{click:()=>ywCoach.start(true)}},'جلسة إضافية')))}
    else{const i0=cur&&cur.start?cur.i:-1;root.append(h('div',{class:'coachp'},h('h3',{text:'جلسة المدرب النهارده'}),h('div',{class:'big',text:S.mins+' دقيقة • '+S.blocks.length+' خطوات'}),
      h('ol',{},...S.blocks.map((b,k)=>h('li',{class:k<i0?'dn':k===Math.max(0,i0)?'cur':'',role:'button',tabindex:'0',style:'cursor:pointer',title:'ابدأ من هنا',on:{click:()=>ywCoach.startAt(k),keydown:e=>{if(e.key==='Enter')ywCoach.startAt(k)}}},h('div',{},h('b',{text:b.t}),h('span',{text:b.d||''}))))),
      h('button',{class:'go',on:{click:()=>ywCoach.start(false)}},i0>0?'كمّل من الخطوة '+(i0+1):'ابدأ الجلسة')))}}
  /* مؤشرات */
  const wk=A?(()=>{const M=A.minutesByDay();let s=0;for(let i=0;i<7;i++){const x=new Date(Date.now()-i*864e5);x.setMinutes(x.getMinutes()-x.getTimezoneOffset());s+=M[x.toISOString().slice(0,10)]||0}return s})():0;
  const words=safe(()=>srs.filter(c=>c.kind==='vocab'&&(c.reps||0)>=1).length)||0,dg=(G('yw.diag.v1',[])||[]).slice(-1)[0],lvl=dg?dg.cefr:((safe(()=>myLevel())||{}).lvl||'—');
  const met=(v,l,go)=>h('button',{on:{click:()=>show(go)}},h('b',{text:String(v)}),h('span',{text:l}));
  root.append(h('div',{class:'metrics'},met(wk,'دقيقة الأسبوع ده','an'),met(due(),'مراجعة مستحقة','mistakes'),met(words,'كلمة اتعلمتها','words'),met(lvl,dg?'مستواك (تشخيص)':'مستواك','diag')));
  /* ملاحظات المدرب */
  const ins=(window.ywInsights?safe(()=>ywInsights(true)):null)||[];
  if(ins.length){root.append(h('div',{class:'sec-t'},h('h3',{text:'المدرب لاحظ'}),h('button',{on:{click:()=>show('an')}},'كل التحليلات')),h('div',{class:'card',style:'padding:4px 16px'},...ins.slice(0,3).map(x=>h('div',{class:'note'},h('span',{class:'ni',text:x.ic}),h('p',{text:x.t}),x.go&&x.go!=='notif'?h('button',{class:'lk',on:{click:()=>{if(x.les){try{const i=LESSONS.findIndex(L=>L.id===x.les);if(i>=0)sessionStorage.setItem('yw.openLesson',String(i))}catch(e){}}show(x.go)}}},x.gl||'افتح'):''))))}
  /* الهدف */
  const gs=safe(()=>goalStats());
  root.append(h('div',{class:'sec-t'},h('h3',{text:'هدفك'}),h('button',{on:{click:()=>show('plan')}},gs?'التفاصيل':'حدّده')),
    gs?h('div',{class:'card',style:'padding:14px 16px'},h('div',{class:'row',style:'justify-content:space-between;font-size:14px'},h('b',{text:gs.T.n+' في '+gs.g.days+' يوم'}),h('span',{class:'mute',text:'يوم '+gs.day+' • باقي '+gs.left})),h('div',{class:'bar'},h('i',{style:'width:'+gs.pct+'%'})),h('div',{style:'font-size:13px;color:'+(gs.status==='behind'?'var(--accent)':'var(--mute)'),text:gs.status==='behind'?'متأخر '+Math.abs(gs.gap)+'% عن الخطة — جلسة المدرب بتعوّض':gs.status==='ahead'?'سابق الخطة بـ '+gs.gap+'%':'ماشي على الخطة ✓'}))
      :h('button',{class:'card',style:'display:block;width:100%;text-align:start;cursor:pointer;padding:14px 16px',on:{click:()=>show('plan')}},h('b',{text:'حدّد مستوى ومدة'}),h('div',{class:'mute',style:'font-size:13px',text:'مثلًا: مستوى شغل كويس في 6 شهور — والتطبيق يحسب حصتك كل يوم'})));
  /* اختصارات */
  const Q=[['wf','🎙️','عن نفسي وشغلي'],['vc','📞','مكالمة صوتية'],['job','🎯','تحضير وظيفة'],['dr','🗨️','دردشة']];
  root.append(h('div',{class:'sec-t'},h('h3',{text:'اختصارات'})),h('div',{class:'qgrid'},...Q.map(([g,i,t])=>h('button',{on:{click:()=>show(g)}},h('span',{class:'gi',text:i}),h('b',{text:t})))));
  try{if(G('yw.wf.v1',null)?.profile)root.append(h('button',{class:'card',style:'display:flex;gap:10px;align-items:center;width:100%;text-align:start;cursor:pointer;padding:12px 16px;border-style:dashed',on:{click:()=>{localStorage.setItem('yw.wf.go',JSON.stringify('freeze'));show('wf')}}},h('span',{style:'font-size:20px',text:'🧊'}),h('div',{},h('b',{text:'اتزنقت في مكالمة أو مقابلة؟'}),h('div',{class:'mute',style:'font-size:13px',text:'احكيها وهتتحول لسكربت تتدرب عليه'}))))}catch(e){}
  /* الباقي: الخطة اليدوية والأدوات القديمة */
  const dt=h('details',{class:'card',style:'padding:12px 16px;margin-top:6px'},h('summary',{style:'cursor:pointer;font-weight:700',text:'الخطة اليدوية وأدوات تانية'}));let loaded=false;
  dt.addEventListener('toggle',()=>{if(!dt.open||loaded)return;loaded=true;const box=h('div',{style:'margin-top:10px'});dt.append(box);try{viewToday(box)}catch(e){}const clean=()=>box.querySelectorAll('.hero2,.cta,.cta.done').forEach(e=>{if(e.closest('details')===dt)e.remove()});setTimeout(clean,300);setTimeout(clean,1200)});
  root.append(dt)};
})();


/* ردود الذكاء الاصطناعي ساعات بترجع حقل نص بدل قايمة أو العكس — نوحّدها قبل ما أي شاشة تستخدمها */
(function(){const _a=window.askJSON;if(typeof _a!=='function')return;const ARR=['fixes','grammar','questions','vocab','star','ask_them','gaps_ar','skills','words','sents','qs','mistakes','items','tips','examples'];const STR=['reply','reply_ar','better','good','q','text','title','summary_ar','role','company','note_ar','corrected','model'];
  const norm=o=>{if(!o||typeof o!=='object'||Array.isArray(o))return o;ARR.forEach(k=>{if(k in o){const v=o[k];o[k]=Array.isArray(v)?v.filter(x=>x!=null):(v==null||v===''?[]:[v])}});STR.forEach(k=>{if(k in o&&o[k]!=null&&typeof o[k]==='object'&&!Array.isArray(o[k])&&k!=='fix')o[k]=JSON.stringify(o[k]);else if(k in o&&o[k]!=null&&typeof o[k]!=='string'&&typeof o[k]!=='object')o[k]=String(o[k])});if(o.fix&&typeof o.fix!=='object')o.fix={corrected:String(o.fix)};if(Array.isArray(o.questions))o.questions=o.questions.map(q=>typeof q==='string'?{q}:q).filter(q=>q&&q.q);if(Array.isArray(o.vocab))o.vocab=o.vocab.filter(v=>v&&typeof v==='object');if(Array.isArray(o.grammar))o.grammar=o.grammar.filter(g=>g&&typeof g==='object');if(Array.isArray(o.fixes))o.fixes=o.fixes.map(String);return o};
  window.askJSON=async function(){const r=await _a.apply(this,arguments);try{return norm(r)}catch(e){return r}}})();
/* تنظيف عند التنقل: وقف المايك والصوت عشان شاشة متكملش تسمع وإنت في شاشة تانية */
(function(){const _s=window.show;if(typeof _s!=='function')return;window.show=function(){try{if(typeof dict!=='undefined'&&dict)dict.stop().catch(()=>{})}catch(e){}try{if(window.ttsStop)ttsStop();else window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}const r=_s.apply(this,arguments);try{const el=document.getElementById('streak');if(el&&window.ywStreak){const n=ywStreak();if(el.dataset.n!==String(n)){el.textContent='🔥 '+n+' يوم';el.dataset.n=n}}}catch(e){}return r}})();
/* لو التطبيق فضل مفتوح لبعد نص الليل، "النهارده" لازم يتحدث */
document.addEventListener('visibilitychange',()=>{try{if(!document.hidden&&typeof dstr==='function'&&dstr()!==today)location.reload()}catch(e){}});
try{setTimeout(()=>{const t=(location.hash||'#today').slice(1)||'today';if(document.getElementById('main'))show(t)},0)}catch(e){}
