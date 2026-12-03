/* يومياتي — حلقة التعلم: اتعلم حتة ← قولها بصوتك ← افهم غلطتك ليه ← ترجعلك بعد يوم و3 و7 + اختبار مستوى واحد (قواعد + سمع + كلام) */
(function(){
const G=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const P=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const addDays=(d,n)=>{const x=new Date(Date.parse(d+'T12:00:00')+n*864e5);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};

/* ---------- «ليه؟» لكل سؤال: نربطه بالسؤال نفسه عشان يشتغل في الدرس والمراجعة والرجعة ---------- */
const WHY=new Map();
try{(window.LESSONS||LESSONS).forEach(L=>L.q.forEach((q,i)=>{const w=(window.LWHY&&LWHY[L.id]||L.why||[])[i];if(w)WHY.set(q,w)}))}catch(e){}
window.ywWhy=q=>WHY.get(q)||'';

/* ---------- صندوق «قولها بصوتك» (مع الكتابة كبديل لو المايك مش متاح) ---------- */
window.ywSayBox=function(box,ph,cb,opts){opts=opts||{};
  const ta=h('textarea',{class:'en',style:'width:100%;min-height:64px;padding:10px;border-radius:12px;border:1px solid var(--line);direction:ltr;font-size:16px',placeholder:ph||'🎤 اتكلم أو اكتب'});
  let lst=false,got='',t0=0,t1=0,tmr=null,spoke=false;
  const hasMic=typeof dict!=='undefined'&&!!dict;let micFail=false;
  const mic=h('button',{class:'btn',on:{click:()=>{if(!hasMic||micFail){micFail=true;paint();ta.focus();return}if(lst){dict.stop().catch(()=>{});return}
    got=ta.value?ta.value+' ':'';t0=Date.now();dict.onPartial(({text})=>{ta.value=got+(text||'')});dict.onFinal(({text})=>{if(text)spoke=true;got+=(text||'')+' ';ta.value=got.trim();t1=Date.now()});
    dict.onState(({state})=>{lst=state==='listening';mic.textContent=lst?'⏹️ وقّف':'🎤 قولها';if(!lst)t1=t1||Date.now()});dict.start().catch(()=>{micFail=true;paint()});
    clearTimeout(tmr);tmr=setTimeout(()=>{if(lst)dict.stop().catch(()=>{})},(opts.limit||20)*1000)}}},'🎤 قولها');
  const ok=h('button',{class:'btn ghost',on:{click:()=>{clearTimeout(tmr);if(lst)dict.stop().catch(()=>{});const v=ta.value.trim();if(!v&&!opts.allowEmpty)return toast('قولها أو اكتبها الأول');cb(v,t0&&t1>t0?(t1-t0)/1000:0,!spoke)}}},opts.okText||'تأكيد');
  const SCR=opts.screen||'say',hold=h('div'),dock=h('div');
  const paint=()=>{try{const cp=ywInput.caps(SCR,{micOk:hasMic&&!micFail});mic.style.display=cp.mic?'':'none';ta.readOnly=!cp.text;ta.style.opacity=cp.text?'1':'.85'}catch(e){}};
  const prepB=h('button',{class:'btn ghost','data-act':'prep',on:{click:async()=>{if(hold.firstChild)return;const pp=ywInput.prepPanel(SCR);hold.replaceChildren(pp.el);await pp.done;hold.replaceChildren();dock.replaceChildren(ywInput.notesDock(SCR))}}},'⏳ محتاج لحظة');
  paint();
  box.append(h('div',{class:'row',style:'justify-content:flex-end;gap:6px;margin-bottom:6px'},prepB,ywInput.bar(SCR,{onChange:paint})),hold,dock,ta,h('div',{class:'row',style:'margin-top:8px;gap:8px'},mic,ok));return ta};
/* مقارنة كلامك بالجملة: النسبة + الكلمات اللي ناقصة */
/* تقييم «قولها بصوتك»: لو مكتوبة = تشابه نصي بس (حد أقصى 70%) + فحص نحوي، وأي غلطة نحوية تروح للمراجعة */
window.ywJudgeSay=function(target,said,typed){const r=ywSayCheck(target,said),L=(window.ywCheck?ywCheck(said):[]),acc=typed?Math.min(70,r.acc):r.acc,good=r.acc>=75&&!L.length;
  if(L.length){try{addCards([{kind:'mistake',front:said,back:ywFixText(said,L),note_ar:L.map(x=>x.ar).join(' • ')}])}catch(e){}}
  const label=L.length?'🟡 فيه غلطة نحوية: '+L[0].ar:typed?(good?'👍 كويس — '+acc+'% (ده تشابه نصي مش نطق — جرّب المايك)':'🟡 '+acc+'% تشابه نصي'):(good?'✅ ممتاز — '+acc+'%':'🟡 '+acc+'%');
  return{acc,miss:r.miss,good,typed:!!typed,lint:L,label,fixed:L.length?ywFixText(said,L):''}};
window.ywSayCheck=function(target,said){const acc=Math.round(lcsAcc(target,said)),T=_iv(target),S=new Set(_iv(said));return{acc,miss:T.filter(w=>!S.has(w)).slice(0,5)}};

/* ---------- الرجعات المتباعدة: بعد يوم ← 3 أيام ← أسبوع ---------- */
const EK='yw.echo.v1',GAPS=[1,3,7];
const E={
  all(){const e=G(EK,{});return e&&typeof e==='object'&&!Array.isArray(e)?e:{}},
  schedule(id){const e=E.all();if(e[id])return;e[id]={n:0,due:addDays(today,GAPS[0])};P(EK,e)},
  due(){const e=E.all();return Object.keys(e).filter(id=>e[id]&&e[id].n<GAPS.length&&e[id].due<=today).sort((a,b)=>e[a].due<e[b].due?-1:1)},
  result(id,pass){const e=E.all(),o=e[id]||{n:0};if(pass){o.n=(o.n||0)+1;o.due=o.n<GAPS.length?addDays(today,GAPS[o.n]):null}else{o.n=0;o.due=addDays(today,1)}o.last=today;e[id]=o;P(EK,e);return o},
  next(id){const o=E.all()[id];return o?o:null}};
window.ywEcho=E;

/* ---------- اختبار المستوى الواحد: قواعد تكيفية + سمع + كلام ---------- */
const PQ=[
 ['A1','My manager ___ from Jordan.',['is','are','am','be'],0,'tobe'],
 ['A1','We have three new ___ this month.',['supplier','suppliers','supplieres','a supplier'],1,'plural'],
 ['A1','___ she work on Saturdays?',['Does','Do','Is','Are'],0,'pres'],
 ['A2','Last week we ___ a big order.',['get','got','getting','gets'],1,'past'],
 ['A2','Is there ___ coffee in the kitchen?',['any','a','many','an'],0,'there'],
 ['A2','This laptop is ___ than my old one.',['fast','faster','fastest','more fast'],1,'comp'],
 ['B1','If the shipment ___ late, I will call the supplier.',['arrives','will arrive','would arrive','arrived'],0,'cond'],
 ['B1','She has been our manager ___ three years.',['for','since','from','during'],0,'perfect'],
 ['B1','All new products ___ every Monday.',['check','are checked','is checking','checks'],1,'passive'],
 ['B1','He told me that he ___ busy.',['is being','was','were','be'],1,'reported'],
 ['B2','If we ___ the error earlier, we wouldn\'t have lost the client.',['had noticed','noticed','have noticed','would notice'],0,'cond3'],
 ['B2','___ the high prices, sales stayed strong.',['Although','Despite','However','Even'],1,'contrast'],
 ['B2','I\'m used to ___ long reports.',['write','writing','wrote','be written'],1,'gerund'],
 ['B2','The sales rep ___ we met yesterday called again.',['who','which','where','what'],0,'relative'],
 ['C1','Rarely ___ such a fast delivery.',['we see','do we see','we do see','see we'],1,'inversion'],
 ['C1','Should you need more information, please ___ hesitate to contact me.',['don\'t','not','no','doesn\'t'],0,'hedging'],
 ['C1','All prices are ___ to change without notice.',['subject','liable','prone','apt'],0,null],
 ['C1','Finance asked us to ___ the two reports because the totals don\'t match.',['reconcile','retain','refrain','reflect'],0,null]];
const LQ=[['Can you send me the price list today?',0.95,'طلب منك إيه؟',['يبعتله قايمة الأسعار النهارده','يتصل بالمورد بكرة','يلغي الطلبية'],0],
 ['The delivery was supposed to arrive on Monday, but it has been delayed until Thursday.',1,'الشحنة هتوصل إمتى؟',['يوم الاتنين','يوم الخميس','النهارده'],1],
 ['We are running low on the medium size, so let\'s push the order forward and split it across two deliveries.',1.1,'اقترح إيه؟',['يأجّلوا الطلبية','يقدّموا الطلبية ويقسموها على شحنتين','يلغوا المقاس المتوسط'],1]];
const READ='I work as a planner, and I check our stock every day.';
const LV=['A1','A2','B1','B2','C1'];
try{if(typeof PLACE_MAP!=='undefined'){PLACE_MAP.length=0;PQ.forEach(q=>PLACE_MAP.push(q[4]))}}catch(e){}
window.openPlacement=function(){
  const ov=h('div',{class:'modal'}),card=h('div',{class:'card',style:'max-width:480px;width:100%'});ov.append(card);document.body.append(ov);
  let idx=0,lv=0,miss=0;const R={g:null,l:0,ra:null,ow:null};P('yw.place.v1',{});
  const head=(part,n,of)=>h('div',{class:'row',style:'justify-content:space-between'},h('span',{class:'pill',text:'اختبار المستوى • '+part}),h('span',{class:'pill',text:n+' / '+of}));
  const parts=h('div',{class:'trk-dots',style:'margin:2px 0 8px'});
  const dots=k=>{parts.replaceChildren(...[0,1,2].map(i=>h('i',{class:i===k?'on':''})));return parts};
  /* 1) قواعد تكيفية */
  function gram(){if(idx>=PQ.length)return gEnd();const q=PQ[idx],L=LV.indexOf(q[0]);if(L>lv+1)return gEnd();
    const rec=ok=>{const pl=G('yw.place.v1',{});pl[idx]=ok;P('yw.place.v1',pl)};
    card.replaceChildren(dots(0),head('قواعد ومفردات',idx+1,PQ.length),h('h3',{class:'en',style:'margin:12px 0',text:q[1]}),
      ...q[2].map((o,k)=>h('button',{class:'btn ghost en',style:'display:block;width:100%;margin:6px 0',on:{click:()=>{rec(k===q[3]);if(k===q[3]){lv=Math.max(lv,L);miss=0}else{miss++;if(miss>=3){lv=Math.max(0,L-1);return gEnd()}}idx++;gram()}}},o)),
      h('button',{class:'btn ghost',style:'margin-top:8px',on:{click:()=>{rec(false);idx++;miss++;if(miss>=3){lv=Math.max(0,L-1);return gEnd()}gram()}}},'مش عارف'))}
  function gEnd(){R.g=lv;li=0;listen()}
  /* 2) سمع */
  let li=0;
  function listen(){if(li>=LQ.length)return speak();const [s,rate,q,opts,a]=LQ[li];let plays=0;
    const play=h('button',{class:'btn',on:{click:()=>{if(plays>=2)return toast('اتسمعت مرتين');plays++;ttsSay(s,rate);if(plays>=2)play.disabled=true}}},'🔊 اسمع');
    card.replaceChildren(dots(1),head('سمع',li+1,LQ.length),h('p',{class:'mute',text:'هتسمع جملة بسرعة طبيعية (مسموح مرتين) — من غير ما تشوف النص.'}),play,h('h3',{style:'margin:12px 0 6px',text:q}),
      ...opts.map((o,k)=>h('button',{class:'btn ghost lopt',style:'display:block;width:100%;margin:6px 0;text-align:start',on:{click:()=>{if(k===a)R.l++;li++;listen()}}},o)));
    setTimeout(()=>{plays++;ttsSay(s,rate)},400)}
  /* 3) كلام */
  function speak(){const box=h('div');
    card.replaceChildren(dots(2),head('كلام',1,2),h('p',{class:'mute',text:'اقرا الجملة دي بصوت عالي وبسرعتك الطبيعية:'}),h('div',{class:'en box',style:'font-size:18px',text:READ}),box,
      h('button',{class:'btn ghost',style:'margin-top:8px',on:{click:()=>speak2()}},'تخطّي (مفيش مايك)'));
    ywSayBox(box,'🎤 اقراها',(v,sec,typed)=>{R.ra=typed?null:ywSayCheck(READ,v).acc;speak2()},{okText:'التالي'})}
  function speak2(){const box=h('div');
    card.replaceChildren(dots(2),head('كلام',2,2),h('p',{class:'mute',text:'جاوب بصوتك في 2–3 جمل:'}),h('h3',{class:'en',text:'Tell me about your job.'}),box,
      h('button',{class:'btn ghost',style:'margin-top:8px',on:{click:()=>end()}},'تخطّي (مفيش مايك)'));
    ywSayBox(box,'🎤 جاوب',v=>{const M=tkMetrics(v);R.ow=M.n;R.oc=M.conn;end()},{okText:'النتيجة',limit:40})}
  function end(){let f=R.g;const why=[];
    if(f>=2&&R.l<=1){f--;why.push('السمع محتاج شغل')}
    else if(f>=2&&((R.ra!=null&&R.ra<60)||(R.ow!=null&&R.ow<12))){f--;why.push('الكلام لسه أقل من القواعد')}
    const lvl=LV[Math.max(0,Math.min(4,f))];P('yw.level',{lvl,date:today});P('yw.place.skills',{g:LV[R.g],l:R.l,ra:R.ra,ow:R.ow,d:today});
    try{ywEv&&ywEv({type:'placement',skill:null,lvl})}catch(e){}
    const row=(a,b)=>h('div',{class:'row',style:'justify-content:space-between;padding:6px 0;border-top:1px solid var(--line)'},h('span',{text:a}),h('b',{text:b}));
    card.replaceChildren(h('div',{style:'font-size:40px',text:'🎯'}),h('h2',{text:'مستواك: '+lvl}),
      row('القواعد والمفردات',LV[R.g]),row('السمع',R.l+' / '+LQ.length),row('النطق (قراءة)',R.ra==null?'اتخطّى':R.ra+'%'),row('الكلام الحر',R.ow==null?'اتخطّى':R.ow+' كلمة'),
      why.length?h('p',{class:'mute',style:'margin-top:8px',text:'نزّلناك درجة عن القواعد لأن '+why.join(' و')+' — هتبدأ من أساس متين.'}):'',
      h('p',{style:'margin-top:8px',text:'هتبدأ المسار من أول وحدات '+lvl+'. الوحدات اللي قبلها هتفضل مفتوحة لو حبيت تراجع.'}),
      h('button',{class:'btn',style:'width:100%',on:{click:()=>{ov.remove();show('today')}}},'تمام'))}
  gram()};
})();
