/* يومياتي — 🧪 يوم التجربة (14 يوم) + تقرير مشكلة. كله محلي؛ بيتصدّر مع النسخة الاحتياطية (yw.trial.v1). */
(function(){
const G=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const P=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const TK='yw.trial.v1',ds=t=>{const x=new Date(t);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const Q=[['feel','النهارده كان استخدام التطبيق:',['مريح','عادي','متعب']],['stuck','حاجة وقفت أو اتعلقت؟',['لأ','آه']],['level','المحتوى كان:',['سهل','مناسب','صعب']],['again','هتفتحه بكرة من نفسك؟',['آه','ممكن','لأ']]];
const st=()=>{const t=G(TK,{});return{start:t.start||'',days:t.days&&typeof t.days==='object'?t.days:{}}};
function save(ans,note){const t=st();const d=ds(Date.now());if(!t.start)t.start=d;t.days[d]={a:ans,n:String(note||'').slice(0,200),t:Date.now()};
  const keys=Object.keys(t.days).sort();while(keys.length>60)delete t.days[keys.shift()];P(TK,t)}
/* مقياس احتفاظ شخصي: آخر 14 يوم من ywAnalytics (من غير ما نكرر حسابه) */
function retention(){
  let M={};try{M=ywAnalytics.minutesByDay()||{}}catch(e){}
  const days=[];for(let i=13;i>=0;i--){const d=ds(Date.now()-i*864e5);days.push([d,M[d]||0])}
  const act=days.filter(x=>x[1]>=3);let best=0,run=0;days.forEach(x=>{if(x[1]>=3){run++;best=Math.max(best,run)}else run=0});
  const avg=act.length?Math.round(act.reduce((a,b)=>a+b[1],0)/act.length):0;
  return{used:act.length,of:14,longest:best,avg}}
/* تقرير مشكلة: نسخة، جهاز، حالة الموسيقى/الـAI/المايك، آخر 20 خطأ. مفيش مفاتيح ولا نصوص مستخدم. */
async function issueText(){
  let v='?';try{const j=await (await fetch('version.json?t='+Date.now(),{cache:'no-store'})).json();v=j.n+' ('+j.v+')'}catch(e){}
  const nat=!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
  let mu='n/a';try{const s=ywMusic.state();mu='on='+s.on+' started='+s.started+' level='+Math.round(s.level*100)/100+' holds='+s.holds.join('+')}catch(e){}
  let ai='n/a';try{const A=ywAI;ai=(A.name||A.engine||'—')+' ok='+A.ok+(A.err?' err='+A.err:'')}catch(e){}
  let mic='n/a';try{mic=(typeof dict!=='undefined'&&dict)?'STT متاح':'STT مش متاح';if(navigator.permissions&&!nat){const p=await navigator.permissions.query({name:'microphone'});mic+=' / إذن: '+p.state}}catch(e){}
  const tts=(window.speechSynthesis?'speechSynthesis: '+(speechSynthesis.getVoices().length)+' صوت':'مفيش speechSynthesis');
  const errs=G('yw.errlog.v1',[]).slice(-20).map(e=>new Date(e.t).toISOString().slice(5,16)+' '+e.m+(e.s?' @'+e.s:''));
  return['تقرير مشكلة — يومياتي','النسخة: '+v,'المنصة: '+(nat?'APK':'متصفح')+' | نت: '+(navigator.onLine?'تمام':'مقطوع'),'الجهاز: '+navigator.userAgent.slice(0,140)+' | الشاشة: '+screen.width+'x'+screen.height+' @'+(window.devicePixelRatio||1),
    'الموسيقى: '+mu,'الـAI: '+ai,'المايك: '+mic,'الصوت: '+tts,'آخر '+errs.length+' أخطاء JS:'].concat(errs.length?errs:['(مفيش)']).join('\n')}
window.ywReportIssue=async function(){
  const txt=await issueText(),ta=h('textarea',{readonly:'readonly',style:'width:100%;min-height:200px;direction:ltr;font-size:12px;padding:8px;border-radius:12px;border:1px solid var(--line)'});ta.value=txt;
  const m=h('div',{class:'modal',role:'dialog'}),c=h('div',{class:'card',style:'max-height:90vh;overflow:auto'});
  c.append(h('h2',{text:'🐞 تقرير مشكلة'}),h('p',{class:'mute',text:'ده كل اللي هيتبعت: معلومات تقنية بس، من غير مفاتيح ولا نصوصك. اتأكد منه وابعته.'}),ta,
    h('div',{class:'row',style:'margin-top:8px'},h('button',{class:'btn',on:{click:async()=>{try{await navigator.clipboard.writeText(txt);toast('اتنسخ ✅')}catch(e){ta.select();toast('انسخه بإيدك')}}}},'📋 انسخ'),
      navigator.share?h('button',{class:'btn ghost',on:{click:()=>navigator.share({text:txt}).catch(()=>{})}},'↗️ شارك'):'',h('button',{class:'btn ghost',on:{click:()=>m.remove()}},'إغلاق')));
  m.append(c);m.addEventListener('click',e=>{if(e.target===m)m.remove()});document.body.append(m);return txt};
window.ywTrial={retention,issueText,save,state:st,QUESTIONS:Q,DAYS:14};
window.viewTrial=function(m){
  const root=h('div',{class:'trk'});m.append(root);
  const t=st(),d=ds(Date.now()),logged=Object.keys(t.days).sort(),dayN=t.start?Math.min(14,Math.floor((Date.parse(d)-Date.parse(t.start))/864e5)+1):1,cur=t.days[d],R=retention();
  const ans={};if(cur&&cur.a)Object.assign(ans,cur.a);
  const note=h('input',{class:'en',style:'width:100%;padding:10px;border-radius:12px;border:1px solid var(--line);direction:rtl',placeholder:'أي حاجة تانية؟ (اختياري)',maxlength:'200',value:cur?cur.n||'':''});
  const rows=Q.map(([k,q,opts])=>{const row=h('div',{class:'row',style:'flex-wrap:wrap;gap:6px'});
    opts.forEach((o,i)=>row.append(h('button',{class:'btn ghost'+(ans[k]===i?' sel':''),on:{click:function(){ans[k]=i;[...row.children].forEach((b,j)=>b.classList.toggle('sel',j===i))}}},o)));
    return h('div',{style:'margin:10px 0'},h('b',{text:q}),row)});
  root.append(h('div',{class:'hub-intro'},h('h2',{text:'🧪 يوم التجربة'}),h('p',{text:'14 يوم، 4 أسئلة سريعة كل يوم. الإجابات على جهازك بس وبتتصدّر مع النسخة الاحتياطية.'})),
    h('div',{class:'card'},h('b',{text:'اليوم '+dayN+' من 14'}),h('div',{class:'mute',text:'متسجّل: '+logged.length+' يوم'}),...rows,note,
      h('div',{class:'row',style:'margin-top:10px'},h('button',{class:'btn',on:{click:()=>{if(Object.keys(ans).length<Q.length){toast('جاوب على الأسئلة الأربعة');return}save(ans,note.value);toast('اتسجّل ✅');m.replaceChildren();viewTrial(m)}}},cur?'حدّث إجابة النهارده':'سجّل النهارده'))),
    h('div',{class:'card'},h('h3',{text:'📈 احتفاظك الشخصي (آخر 14 يوم)'}),
      h('div',{class:'row',style:'flex-wrap:wrap;gap:6px'},h('span',{class:'pill',text:'أيام استخدمت: '+R.used+' / '+R.of}),h('span',{class:'pill',text:'أطول سلسلة: '+R.longest+' يوم'}),h('span',{class:'pill',text:'متوسط الدقايق في اليوم النشط: '+R.avg})),
      h('p',{class:'mute',style:'font-size:12px',text:'اليوم النشط = 3 دقايق فأكتر (نفس تعريف الأيام المتتالية). الأرقام من نفس بيانات التحليلات.'})),
    h('div',{class:'card'},h('h3',{text:'🐞 حاجة مش شغالة؟'}),h('button',{class:'btn',on:{click:()=>ywReportIssue()}},'تقرير مشكلة')));
};
try{SUBS.learn.push(['trial','🧪 يوم التجربة',m=>viewTrial(m)]);ROUTE.trial=['learn','trial']}catch(e){}
})();
