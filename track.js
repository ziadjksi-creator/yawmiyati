/* يومياتي — المسار الإجباري: تفهم الأول، تتحدد بدايتك بمستواك، وبعدين وحدة ورا وحدة وخطوة ورا خطوة بزرار واحد «كمّل» */
(function(){
const G=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const P=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const safe=f=>{try{return f()}catch(e){return null}};
const TK='yw.track.v1';
window.__trackOn=true;

/* ---------- المنهج: كل وحدة = [id, مرحلة, أيقونة, عنوان, هدفها, خطوات] ---------- */
const UNITS=[
 ['a1','A2','🙋','أنا مين؟','أول جملة في أي مقابلة: اسمك وشغلك',['les:tobe','wf:intro30:1','les:art','pron:th']],
 ['a2','A2','📅','شغلي كل يوم','تشرح بتعمل إيه كل يوم',['les:plural','les:pres','wf:intro30:2','wf:day:1']],
 ['a3','A2','💪','اللي أقدر أعمله','مهاراتك وشغلك دلوقتي',['les:can','les:cont','wf:day:2','call:col']],
 ['a4','A2','⏪','اللي حصل','تحكي حاجة حصلت في الشغل',['les:past','les:there','pron:ii','wr:req']],
 ['a5','A2','🧭','مواعيد وخطط','تسليمات ومواعيد وخطة الأسبوع',['les:prep','les:future','wf:intro30:3','pron:pb']],
 ['a6','A2','⚖️','أقارن وأنجز','تقارن بين حاجتين وتحكي إنجاز',['les:comp','les:perfect','wf:star:1','call:mgr']],
 ['a7','A2','🏁','اختبار المرحلة الأولى','نقيس مستواك قبل ما تطلع B1',['diag']],
 ['b1','B1','✉️','إيميلات الشغل','إيميل واضح ومهذب لمورد أو زميل',['les:email','les:gerund','wr:delay','rd:r2']],
 ['b2','B1','🔀','لو حصل كذا','تشرح هتعمل إيه لو مورد اتأخر',['les:cond','les:relative','wf:p_delay:1','call:sup']],
 ['b3','B1','⚙️','اشرح طريقة شغلك','تشرح خطوات شغلك بالترتيب',['les:passive','wf:p_class:1','wf:p_class:2','wf:intro60:1','pron:vf']],
 ['b4','B1','📞','المكالمات والاجتماعات','تفهم وتسأل لما الكلام مش واضح',['les:phone','les:reported','rd:r1','call:clar']],
 ['b5','B1','📄','الـCV والمقابلة','تعريف دقيقة كاملة ومقابلة صوتية',['les:cv','wr:cvsum','wf:intro60:2','wf:star:2']],
 ['b6','B1','🏁','اختبار مرحلة B1','نقيس قبل ما تطلع B2',['diag']],
 ['c1','B2','⏳','قصة إنجازك','تحكي إنجازك بأزمنة صح وبثقة',['les:pastperf','les:perfcont','wf:star:3','rd:r5','wf:intro60:3']],
 ['c2','B2','🧹','البيانات والجودة','تشرح ليه دقة البيانات مهمة',['les:modals2','les:causative','rd:r3','wf:p_rep:1','wr:report']],
 ['c3','B2','😠','مشاكل وعملاء','ترد على شكوى وترفض بلباقة',['les:contrast','les:cond3','wr:complaint','wf:p_delay:2','wr:decline']],
 ['c4','B2','🎧','إنجليزي سريع','تفهم كلام طبيعي سريع ولهجات',['les:phrasal','les:wish','rd:r4','pron:cl','wf:p_dist:1']],
 ['c5','B2','💼','مقابلة كاملة','مقابلة من أولها لآخرها بأسئلة مفاجئة',['wf:intro60:4','wf:star:4','call:int','wr:followup']],
 ['c6','B2','🏁','اختبار مرحلة B2','نقيس قبل ما تطلع C1',['diag']],
 ['d1','C1','🕊️','الدبلوماسية','تختلف وتصعّد بلباقة',['les:hedging','les:meetings','call:mtg','wr:escalate']],
 ['d2','C1','💰','التفاوض','تفاوض على سعر وميعاد',['les:negot','rd:r6','call:neg','wf:p_delay:3']],
 ['d3','C1','📊','أرقام وعروض','تعرض نتايج وأرقام قدام مدير',['les:trends','les:inversion','rd:r7','wr:proposal','wf:p_rep:2']],
 ['d4','C1','🌍','طلاقة حقيقية','كلام حر وسريع عن نفسك وشغلك',['les:repair','les:colloc','rd:r8','wf:intro60:5','wf:star:5','wr:linkedin']],
 ['d5','C1','🏁','التشخيص النهائي','شوف وصلت لفين',['diag']]];

/* ---------- المواجهة: آخر خطوة في كل وحدة = مكالمة حية بتستخدم فيها كل اللي اتجهّزلك في الوحدة ---------- */
const BX=' Stay in character. Ask ONE question at a time, react to what the learner says and follow up. Keep your turns short (1-2 sentences). Gently push the learner to use the target language of this unit.';
const BOSS={
 a1:['عرّف نفسك لزميلة جديدة: اسمك وشغلك وشركتك','You are Sarah, a friendly new colleague from the UK meeting the learner at a company event. Ask who they are, what they do and where they work. Use very simple English (A2). Target: am/is/are and full sentences.',"Hi! I don't think we've met. I'm Sarah. What's your name, and what do you do here?"],
 a2:['احكي يومك العادي في الشغل','You are an HR officer doing a friendly onboarding chat. Ask about the learner\'s typical day at work, step by step. Simple English (A2). Target: present simple (I check, I send, I usually...).',"Hello! I'm from HR. Can you tell me what you usually do every day at work?"],
 a3:['قول بتشتغل على إيه دلوقتي وتقدر تعمل إيه','You are the learner\'s manager in a quick check-in. Ask what they are working on right now and which tools and tasks they can do well. Simple English. Target: present continuous and can.',"Hi, quick check-in. What are you working on right now, and what tools can you use well?"],
 a4:['احكي مشكلة حصلت امبارح في الشغل','You are the learner\'s manager. You heard there was a problem with a delivery yesterday. Ask what happened, when, and what they did. Simple English. Target: past simple.',"Morning. I heard there was a problem with a delivery yesterday. What happened?"],
 a5:['اتفق على ميعاد وقول خطتك للأسبوع الجاي','You are a colleague who needs to meet the learner next week. Ask about their plans and agree on a day and time. Simple English. Target: will / going to and in-on-at.',"Hey, what are you going to do next week? And when can we meet to review the stock report?"],
 a6:['احكي إنجاز وقارن بين موردين','You are an interviewer. Ask the learner about something they have done that they are proud of, then ask them to compare two suppliers they work with. Target: present perfect and comparatives.',"Tell me about something you have done at work that you are proud of."],
 b1:['وضّح طلبك لمورد فهم إيميلك غلط','You are a supplier account manager who received the learner\'s email about a delayed order but did not understand what they need. Ask polite clarifying questions. Target: polite formal requests (Could you..., I would like to...).',"Hi, I got your email about the delayed order, but I'm not sure exactly what you need from us."],
 b2:['اشرح هتعمل إيه لو مورد اتأخر تاني','You are the learner\'s manager planning for risks. Ask what they would do if a key supplier is late again, if stock runs out, and if a branch complains. Target: conditionals (if..., I will / I would).',"Let's plan ahead. What would you do if our main supplier is late again next month?"],
 b3:['اشرح لزميل جديد خطوات شغلك بالترتيب','You are a new team member. Ask the learner to explain how a new product is added to the system, step by step, and ask "and then?" questions. Target: sequencing and the passive (is checked, is added).',"I'm new on the team. Could you explain how a new product gets added to the system?"],
 b4:['استوضح طلب مدير بيتكلم بسرعة ومش واضح','You are a busy manager who speaks fast and vaguely ("the thing", "Thursday-ish"). Only become clear when the learner asks good clarifying questions or repeats back. Target: clarifying (Could you clarify..., So you mean...).',"So yeah, we need the thing for the branches by, you know, Thursday-ish. Can you sort it?"],
 b5:['مقابلة: عرّف نفسك في دقيقة واحكي إنجاز','You are a hiring manager at an international retail company interviewing for a product data role. Ask: tell me about yourself, a key achievement (STAR), why this role. Follow up on vague answers.',"Thanks for coming in. Let's start: tell me about yourself and why you want this role."],
 c1:['احكي قصة إنجازك بالترتيب الزمني','You are a senior interviewer. Dig into the learner\'s achievement: what had been happening before, what they had been doing, what changed and the result in numbers. Target: past perfect and present perfect continuous.',"Tell me about a process you improved. What had been going wrong before you changed it?"],
 c2:['اقنع مدير مش مقتنع بأهمية جودة البيانات','You are a skeptical operations director who thinks data quality work is a waste of time. Push back with objections. Target: modal verbs for advice and necessity, causatives (get it done, have it checked).',"Honestly, I don't see why we should spend time cleaning data. Sales are fine. Convince me."],
 c3:['هدّي عميل غضبان واعرض حل','You are an angry customer whose order was wrong for the third time. Calm down slowly only if the learner apologises properly, explains and offers a concrete solution. Target: contrast (although, however) and polite firmness.',"This is the third time my order is wrong! What exactly are you going to do about it?"],
 c4:['افهم زميل بيتكلم بسرعة وبيستخدم phrasal verbs','You are a colleague speaking fast, natural English with many phrasal verbs (run out of, sort out, look into, follow up, put off) about a stock problem. Ask the learner what they think and what to do.',"Ugh, we've run out of the blue shampoo again and nobody followed up with the supplier. Can you look into it?"],
 c5:['مقابلة كاملة بأسئلة مفاجئة ومقاطعة','You are a tough interviewer for a senior product data role. Interrupt long answers, ask surprise follow-ups (weakness, conflict, failure, salary expectations), and ask for numbers.',"Let's get straight to it. Walk me through your experience — briefly, please."],
 d1:['اختلف بلباقة مع زميل في اجتماع واقترح حل وسط','You are a colleague with a strong opinion in a meeting: stop working with small suppliers. Hold your position until the learner disagrees diplomatically with data and proposes a compromise. Target: hedging and diplomatic language.',"I think we should stop working with small suppliers completely. They cause most of our delays."],
 d2:['فاوض مورد عايز يزوّد السعر','You are a supplier sales manager announcing an 8% price increase and longer lead times. Negotiate: concede only for volume, payment terms or longer contracts. Target: negotiation language.',"I'm afraid we need to increase our prices by 8% from next month, and lead times will be two weeks."],
 d3:['اعرض أرقام الربع واشرح النزول','You are a regional director in a quarterly review. Ask the learner to present the quarter\'s fill rate and stock results, explain a drop in March and propose actions. Target: describing trends and numbers.',"Okay, let's look at the quarter. Walk me through the numbers — and tell me what happened in March."],
 d4:['كلام حر وسريع عن نفسك وشغلك ورأيك','You are a senior manager having an informal, fast chat with the learner: career goals, opinions on AI in supply chain, a difficult decision they made. Speak naturally and quickly.',"So, where do you see yourself in a few years — and what do you think AI will do to jobs like ours?"]};
UNITS.forEach(u=>{if(BOSS[u[0]])u[5]=u[5].concat('boss:'+u[0])});
const nU=n=>n+' '+(n>=3&&n<=10?'وحدات':'وحدة');
const LVSTART={A1:0,A2:0,B1:UNITS.findIndex(u=>u[1]==='B1'),B2:UNITS.findIndex(u=>u[1]==='B2'),C1:UNITS.findIndex(u=>u[1]==='C1'),C2:UNITS.findIndex(u=>u[1]==='C1')};
const WFN={intro30:'تعريف 30 ثانية',intro60:'تعريف دقيقة كاملة',day:'يوم شغل عادي',star:'إنجاز بطريقة STAR',p_class:'إزاي بتصنّف منتج جديد',p_delay:'لما مورد يتأخر',p_dist:'توزيع المخزون على الفروع',p_rep:'التقرير اليومي/الشهري'};
const WFS=['','اسمع واقرا','قلّد بصوتك','من الكلمات المفتاحية','من دماغك','أسئلة متابعة'];
const VCN={job:'مقابلة شغل',work:'زميل في الشغل',free:'دردشة حرة',small:'كلام خفيف'};
const ROUTEOF={boss:'vc',les:'lessons',rd:'rd',wr:'wr',call:'call',vc:'vc',wf:'wf',pron:'speak',diag:'diag',rev:'mistakes',place:'today'};

/* ---------- الحالة ---------- */
function T(){const t=G(TK,null);return t&&typeof t==='object'?t:{v:1}}
function saveT(t){P(TK,t)}
const lvl=()=>{const l=safe(()=>myLevel());return l&&l.lvl?String(l.lvl):null};
function startIdx(){const t=T();if(typeof t.start==='number'&&t.start>=0&&t.start<UNITS.length)return t.start;if(t.waitPl&&document.querySelector('.modal'))return null;const l=lvl();if(!l)return null;delete t.waitPl;const s=LVSTART[l]!=null?LVSTART[l]:0;t.start=s;saveT(t);return s}
const dueN=()=>safe(()=>srs.filter(c=>c.due<=Date.now()).length)||0;
const revToday=()=>safe(()=>(G('yw.ev.v1',[])||[]).filter(e=>e&&e.type==='review'&&e.d===today).length)||0;

/* ---------- خطوة: اسمها ومدتها وهل اتعملت ---------- */
function meta(k){const [ty,a,b]=k.split(':');
  if(ty==='les'){const L=safe(()=>LESSONS.find(x=>x.id===a));return{i:'📘',t:'درس: '+(L?L.t:a),m:7}}
  if(ty==='wf')return{i:'🎙️',t:(WFN[a]||a)+' — '+(WFS[+b]||''),m:5};
  if(ty==='rd'){const r=safe(()=>RD.find(x=>x.id===a));return{i:'🎧',t:'سمع حقيقي: '+(r?r.t.replace(/^\S+\s/,''):a),m:8}}
  if(ty==='wr'){const w=safe(()=>WRT.find(x=>x.id===a));return{i:'✍️',t:'كتابة: '+(w?w.t.replace(/^\S+\s/,''):a),m:8}}
  if(ty==='call'){const c=safe(()=>CALLS.find(x=>x.id===a));return{i:'📞',t:'موقف: '+(c?c.t.replace(/^\S+\s/,'').replace(/\s*\((B2\/C1|C1)\)/,''):a),m:6}}
  if(ty==='vc')return{i:'📞',t:'مكالمة صوتية: '+(VCN[a]||a),m:6};
  if(ty==='pron'){const p=safe(()=>PRON.find(x=>x.id===a));return{i:'🗣️',t:'نطق: '+(p?p.t:a),m:4}}
  if(ty==='diag')return{i:'🩺',t:'اختبار شامل (8 أجزاء)',m:10};
  if(ty==='boss'){const B=BOSS[a];return{i:'⚔️',t:'المواجهة: '+(B?B[0]:''),m:6}}
  if(ty==='place')return{i:'🎯',t:'حدّد مستواك',m:4};
  if(ty==='rev')return{i:'🧠',t:'إحماء: راجع 10 بطاقات',m:3};
  return{i:'•',t:k,m:5}}
function isDone(k,uid){const [ty,a,b]=k.split(':'),t=T(),since=(t.us||{})[uid]||'0000';
  if(ty==='les'){const s=safe(()=>lessonState()[a]);return !!(s&&s.best>=5)}
  if(ty==='wf'){const W=G('yw.wf.v1',null);return !!(W&&W.prog&&W.prog[a]&&(W.prog[a].stage||0)>=+b)}
  if(ty==='rd')return (G('yw.read.v1',[])||[]).some(x=>x&&x.id===a);
  if(ty==='wr')return (G('yw.wr.v1',[])||[]).some(x=>x&&x.id===a);
  if(ty==='call')return (G('yw.call.v1',[])||[]).some(x=>x&&x.id===a);
  if(ty==='vc')return (G('yw.call.v1',[])||[]).some(x=>x&&x.id==='vc-'+a&&String(x.d||'')>=since);
  if(ty==='pron'){const s=(G('yw.pron.v1',{})||{})[a];return !!(s&&(s.n||0)>=6)}
  if(ty==='diag')return (G('yw.diag.v1',[])||[]).some(x=>x&&String(x.d||'')>=since);
  if(ty==='boss')return (G('yw.call.v1',[])||[]).some(x=>x&&x.id==='vc-boss-'+a);
  if(ty==='place')return !!lvl();
  if(ty==='rev')return dueN()<20||revToday()>=10;
  return false}

/* ---------- فين انت دلوقتي ---------- */
function where(){const s=startIdx(),t=T();
  if(s==null)return{place:true,ui:0,step:'place',unit:null};
  for(let i=s;i<UNITS.length;i++){const u=UNITS[i],st=u[5],j=st.findIndex(k=>!isDone(k,u[0]));
    if(j>=0){t.us=t.us||{};if(!t.us[u[0]]){t.us[u[0]]=today;saveT(t)}
      const gate=dueN()>=20&&revToday()<10;return{ui:i,unit:u,si:j,step:gate?'rev':st[j],gate}}}
  return{ui:UNITS.length,unit:null,step:null,finished:true}}
window.ywTrack={where,UNITS,isDone,meta,open:openStep,startIdx};

/* ---------- فتح خطوة ---------- */
window.ywDeep=function(r){try{const d=JSON.parse(sessionStorage.getItem('yw.deep')||'null');if(d&&d.r===r){sessionStorage.removeItem('yw.deep');return d.id}}catch(e){}return null};
function openStep(k,uid){const [ty,a]=k.split(':');
  try{sessionStorage.setItem('yw.trk.step',JSON.stringify({k,u:uid}))}catch(e){}
  const deep=(r,id)=>{try{sessionStorage.setItem('yw.deep',JSON.stringify({r,id}))}catch(e){}};
  if(ty==='place'){try{sessionStorage.removeItem('yw.trk.step')}catch(e){}try{openPlacement()}catch(e){toast('مش قادر أفتح تحديد المستوى')}return}
  if(ty==='les'){const i=safe(()=>LESSONS.findIndex(x=>x.id===a));if(i>=0)sessionStorage.setItem('yw.openLesson',String(i))}
  else if(ty==='boss'){const B=BOSS[a];if(B){P('yw.vc.ctx',{id:'boss-'+a,title:'⚔️ المواجهة: '+B[0],sys:B[1]+BX,open:B[2]});sessionStorage.setItem('yw.vc.auto','1')}}
  else if(ty==='vc'){const V=(window.ywVcTop||[]).find(x=>x[0]===a);if(V){P('yw.vc.ctx',{id:V[0],title:V[1],sys:V[2],open:V[3]});sessionStorage.setItem('yw.vc.auto','1')}}
  else if(ty!=='diag'&&ty!=='rev')deep(ROUTEOF[ty],a);
  show(ROUTEOF[ty]||'today')}

/* ---------- شريط الخطوة تحت الشاشة ---------- */
let celebrated='';
function curStep(){try{return JSON.parse(sessionStorage.getItem('yw.trk.step')||'null')}catch(e){return null}}
function bar(){let el=document.getElementById('trkBar');const s=curStep(),r=(location.hash||'#today').slice(1)||'today';
  if(!s||r==='today'||r!==ROUTEOF[s.k.split(':')[0]]){if(el)el.remove();return}
  const ui=UNITS.findIndex(u=>u[0]===s.u),u=UNITS[ui],M=meta(s.k),done=isDone(s.k,s.u),si=u?u[5].indexOf(s.k):-1;
  if(!el){el=h('div',{id:'trkBar'});document.body.append(el)}
  const sig=s.k+'|'+done;if(el.dataset.sig===sig)return;el.dataset.sig=sig;
  if(done&&celebrated!==s.k){celebrated=s.k;try{window.haptic&&haptic([20,40,20])}catch(e){}try{window.confetti&&confetti({particleCount:40,spread:50,origin:{y:.9}})}catch(e){}}
  el.className=done?'ok':'';
  el.replaceChildren(h('div',{class:'tb-in'},
    h('div',{style:'flex:1;min-width:0'},h('b',{text:(u?'الوحدة '+(ui+1)+(si>=0?' • خطوة '+(si+1)+'/'+u[5].length:''):'المسار')}),h('div',{class:'tb-t',text:done?'✅ الخطوة دي خلصت':M.i+' '+M.t})),
    done?h('button',{class:'btn',on:{click:next}},'الخطوة الجاية ◀'):h('span',{class:'tb-w',text:'هتتسجّل لوحدها لما تخلّص التمرين'}),
    h('button',{class:'iconbtn',title:'ارجع للمسار',on:{click:()=>{sessionStorage.removeItem('yw.trk.step');show('today')}}},'🗺')))}
function next(){const w=where(),s=curStep();
  if(w.finished){sessionStorage.removeItem('yw.trk.step');show('today');return}
  if(s&&w.unit&&w.unit[0]!==s.u){sessionStorage.removeItem('yw.trk.step');show('today');setTimeout(()=>unitDone(s.u),250);return}
  openStep(w.step,w.unit?w.unit[0]:null)}
function unitDone(uid){const i=UNITS.findIndex(u=>u[0]===uid),u=UNITS[i],n=UNITS[i+1];if(!u)return;
  try{window.confetti&&confetti({particleCount:140,spread:80})}catch(e){}try{LS.set('yw.pxp',(Number(LS.get('yw.pxp',0))||0)+50)}catch(e){}
  const ov=h('div',{class:'modal'}),c=h('div',{class:'card',style:'max-width:440px;width:100%;text-align:center'},
    h('div',{style:'font-size:44px',text:'🎉'}),h('h2',{text:'خلّصت الوحدة '+(i+1)+': '+u[3]}),h('p',{class:'mute',text:u[4]+' ✓'}),
    n?h('p',{text:'الجاية: '+n[2]+' '+n[3]+' — '+n[4]}):h('p',{text:'خلّصت المسار كله 👑'}),
    h('button',{class:'btn',style:'width:100%;margin-top:6px',on:{click:()=>{ov.remove();show('today')}}},'تمام'));ov.append(c);document.body.append(ov)}
setInterval(()=>{if(!document.hidden)bar()},1500);
(function(){const _s=window.show;window.show=function(t){try{const s=curStep(),rt=t||'today';if(s&&rt!==ROUTEOF[s.k.split(':')[0]])sessionStorage.removeItem('yw.trk.step')}catch(e){}const r=_s.apply(this,arguments);try{if(curStep())document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t==='today'));bar()}catch(e){}return r}})();

/* ---------- تفهم الأول: شرح المسار أول مرة ---------- */
function intro(after){const t=T();if(!t.intro){t.intro=today;saveT(t)}let i=0,mins=t.mins||30;const ov=h('div',{class:'modal trk-intro'}),c=h('div',{class:'card',style:'max-width:460px;width:100%'});ov.append(c);document.body.append(ov);
  const dots=()=>h('div',{class:'trk-dots'},...[0,1,2].map(k=>h('i',{class:k===i?'on':''})));
  const S=[()=>[h('div',{class:'trk-ic',text:'🗺'}),h('h2',{text:'مسار واحد — مش هتحتار تبدأ منين'}),
      h('p',{text:'التطبيق هيمشيك في طريق واحد مترتب: وحدة ورا وحدة، وكل وحدة فيها 4–6 خطوات قصيرة. الخطوة الجاية بتتفتح لما تخلّص اللي قبلها.'}),
      h('p',{class:'mute',text:'كل اللي عليك: تدوس «كمّل» كل يوم.'})],
    ()=>[h('div',{class:'trk-ic',text:'🧩'}),h('h2',{text:'كل وحدة متركبة لهدفك'}),
      h('div',{class:'trk-how'},...[['📘','قاعدة واحدة بالعربي + تمارين'],['🎙️','تقولها عن نفسك وشغلك بصوتك'],['🎧','تسمع إنجليزي حقيقي بسرعة طبيعية'],['⚔️','المواجهة: مكالمة حية بكل اللي اتعلمته']].map(([a,b])=>h('div',{},h('span',{text:a}),h('b',{text:b})))),
      h('p',{class:'mute',text:'وآخر كل وحدة «مواجهة»: مكالمة حية بصوتك بتستخدم فيها كل اللي اتجهّزلك في الوحدة.'})],
    ()=>[h('div',{class:'trk-ic',text:'🎯'}),h('h2',{text:'هنبدأ من مستواك'}),
      h('p',{text:lvl()?'مستواك المسجّل: '+lvl()+' — هتبدأ من الوحدة اللي تناسبه، والوحدات اللي قبله هتفضل مفتوحة لو حبيت تراجع.':'اختبار سريع 4 دقايق يحدد بدايتك، عشان ماتضيعش وقت في حاجات عارفها.'}),
      h('b',{style:'display:block;margin-top:6px',text:'هتدّي التطبيق كام دقيقة في اليوم؟'}),
      h('div',{class:'row',style:'flex-wrap:wrap;gap:8px;margin:8px 0'},...[15,30,45,60].map(v=>h('button',{class:'btn'+(v===mins?'':' ghost'),on:{click:()=>{mins=v;draw()}}},v+' د')))]];
  function draw(){c.replaceChildren(dots(),...S[i](),h('div',{class:'row',style:'margin-top:12px;justify-content:space-between'},
    i>0?h('button',{class:'btn ghost',on:{click:()=>{i--;draw()}}},'رجوع'):h('span'),
    i<2?h('button',{class:'btn',on:{click:()=>{i++;draw()}}},'التالي'):h('button',{class:'btn',on:{click:()=>{const t=T();t.intro=today;t.mins=mins;saveT(t);ov.remove();if(!lvl()){try{openPlacement()}catch(e){}}after&&after()}}},lvl()?'يلا نبدأ':'حدّد مستواي')))}
  draw()}

/* ---------- الرئيسية = المسار ---------- */
let homeSig='';
window.viewHome=function(m){
  const root=h('div',{class:'trk'});m.append(root);
  const t=T(),w=where(),s=startIdx(),A=window.ywAnalytics;
  homeSig=sig();
  const todayMin=safe(()=>A.minutesByDay()[today])||0,goalMin=t.mins||safe(()=>G('yw.goal.v1',{}).mins)||30;
  /* اللوحة الأساسية */
  if(w.place){root.append(h('div',{class:'coachp'},h('h3',{text:'مساري'}),h('div',{class:'big',text:'الخطوة الأولى: نعرف مستواك'}),
      h('p',{class:'cp-p',text:'18 سؤال في 4 دقايق — على أساسهم هتتحدد أول وحدة ليك.'}),h('button',{class:'go',on:{click:()=>openStep('place',null)}},'▶ حدّد مستواك')))}
  else if(w.finished){root.append(h('div',{class:'coachp'},h('h3',{text:'مساري'}),h('div',{class:'big',text:'👑 خلّصت المسار كله'}),
      h('p',{class:'cp-p',text:'كمّل تمرين حر، والمراجعة والكمين المفاجئ هيحافظوا على مستواك.'}),h('button',{class:'go',on:{click:()=>show('free')}},'▶ تمرين حر')))}
  else{const u=w.unit,st=u[5],nd=st.filter(k=>isDone(k,u[0])).length,cur=w.gate?'rev':st[w.si],CM=meta(cur);
    const steps=(w.gate?[['rev',false,true]]:[]).concat(st.map((k,j)=>[k,isDone(k,u[0]),!w.gate&&j===w.si]));
    root.append(h('div',{class:'coachp'},
      h('h3',{text:'مساري • المرحلة '+u[1]+' • الوحدة '+(w.ui+1)+' من '+UNITS.length}),
      h('div',{class:'big',text:u[2]+' '+u[3]}),h('p',{class:'cp-p',text:'هدف الوحدة: '+u[4]+(BOSS[u[0]]?' — وفي الآخر ⚔️ مواجهة حية: '+BOSS[u[0]][0]:'')}),
      h('div',{class:'trk-pb'},h('i',{style:'width:'+Math.round(nd/st.length*100)+'%'})),
      h('ol',{},...steps.map(([k,dn,cu],j)=>{const M=meta(k),lk=!dn&&!cu;
        return h('li',{class:(dn?'dn':cu?'cur':'lk'),role:'button',tabindex:'0',style:'cursor:pointer',on:{click:()=>{if(lk)return toast('خلّص الخطوة اللي قبلها الأول 🔒');openStep(k,u[0])}}},
          h('div',{},h('b',{text:(k==='rev'?'🧠 إحماء 3 دقايق: راجع 10 بطاقات':M.i+' '+M.t)}),h('span',{text:dn?'✓ خلصت':cu?'دلوقتي • '+M.m+' د':'🔒 '+M.m+' د'})))})),
      h('button',{class:'go',on:{click:()=>openStep(cur,u[0])}},(nd||w.gate?'▶ كمّل: ':'▶ ابدأ: ')+(cur==='rev'?'إحماء المراجعة (3 د)':CM.t))))}
  /* النهارده */
  const met=(v,l,go)=>h('button',{on:{click:()=>show(go)}},h('b',{text:String(v)}),h('span',{text:l}));
  root.append(h('div',{class:'metrics'},met(todayMin+'/'+goalMin,'دقيقة النهارده','an'),met((safe(()=>ywStreak())||0),'أيام متتالية','an'),met(dueN(),'مراجعة مستحقة','mistakes'),met(lvl()||'—','مستواك','diag')));
  /* الطريق */
  if(s!=null){const map=h('div',{class:'card trk-map'});const row=(i,state)=>{const u=UNITS[i],n=u[5].filter(k=>isDone(k,u[0])).length;
      return h('div',{class:'trk-u '+state,role:'button',on:{click:()=>{if(state==='lk')return toast('الوحدة دي بتتفتح لما تخلّص اللي قبلها 🔒');if(state==='cur')return;const k=u[5].find(x=>!isDone(x,u[0]))||u[5][0];openStep(k,u[0])}}},
        h('span',{class:'n',text:state==='dn'?'✓':state==='lk'?'🔒':String(i+1)}),h('div',{},h('b',{text:u[2]+' '+u[3]}),h('span',{text:state==='sk'?'متعدّية بمستواك — مفتوحة لو حبيت تراجع':state==='dn'?'خلصت':state==='cur'?n+'/'+u[5].length+' خطوات':u[1]+' • '+u[5].length+' خطوات'})))};
    const cu=w.finished?UNITS.length:w.ui,done=[],skipped=[];for(let i=0;i<s;i++)skipped.push(i);for(let i=s;i<cu;i++)done.push(i);
    if(skipped.length){const d=h('details',{},h('summary',{text:'🎓 '+nU(skipped.length)+' متعدّية بمستواك'}));skipped.forEach(i=>d.append(row(i,'sk')));map.append(d)}
    if(done.length>2){const d=h('details',{},h('summary',{text:'✓ خلّصت '+nU(done.length)}));done.forEach(i=>d.append(row(i,'dn')));map.append(d)}else done.forEach(i=>map.append(row(i,'dn')));
    if(!w.finished){map.append(row(cu,'cur'));for(let i=cu+1;i<Math.min(UNITS.length,cu+4);i++)map.append(row(i,'lk'));
      const rest=UNITS.length-Math.min(UNITS.length,cu+4);if(rest>0)map.append(h('div',{class:'mute',style:'font-size:13px;padding:8px 4px 2px',text:'و '+nU(rest)+' كمان لحد C1 🏁'}))}
    root.append(h('div',{class:'sec-t'},h('h3',{text:'الطريق'}),h('button',{on:{click:settings}},'نقطة البداية')),map)}
  /* ملاحظة واحدة من التحليلات */
  const ins=(window.ywInsights?safe(()=>ywInsights(true)):null)||[];
  if(ins.length)root.append(h('div',{class:'sec-t'},h('h3',{text:'المدرب لاحظ'}),h('button',{on:{click:()=>show('an')}},'التحليلات')),h('div',{class:'card',style:'padding:4px 16px'},...ins.slice(0,2).map(x=>h('div',{class:'note'},h('span',{text:x.ic}),h('span',{text:x.t})))));
  /* تمرين حر — ثانوي */
  root.append(h('button',{class:'card trk-free',on:{click:()=>show('free')}},h('b',{text:'🗂 تمرين حر'}),h('span',{class:'mute',text:'عايز تركّز على حاجة معينة بره المسار؟ كل الأدوات هنا.'})));
  if(!t.intro)setTimeout(()=>{if(!document.querySelector('.modal'))intro(()=>{if((location.hash||'#today')==='#today')show('today')})},300)};
function sig(){const w=where();return [w.ui,w.step,w.si,w.gate,lvl(),dueN()>=20].join('|')}
setInterval(()=>{if(document.hidden||((location.hash||'#today').slice(1)||'today')!=='today'||document.querySelector('.modal'))return;if(sig()!==homeSig)show('today')},2000);

/* ---------- نقطة البداية ---------- */
function settings(){const t=T(),s=startIdx();const ov=h('div',{class:'modal'}),c=h('div',{class:'card',style:'max-width:440px;width:100%'});ov.append(c);document.body.append(ov);
  c.append(h('h2',{text:'نقطة البداية في المسار'}),h('p',{class:'mute',text:'بتبدأ دلوقتي من الوحدة '+((s||0)+1)+' ('+(UNITS[s||0][1])+'). اللي خلصته مش هيضيع.'}),
    ...['A2','B1','B2','C1'].map(L=>h('button',{class:'btn'+(UNITS[s||0][1]===L?'':' ghost'),style:'display:block;width:100%;margin:6px 0',on:{click:()=>{t.start=LVSTART[L];saveT(t);ov.remove();show('today')}}},'ابدأ من مرحلة '+L+' (الوحدة '+(LVSTART[L]+1)+')')),
    h('button',{class:'btn ghost',style:'display:block;width:100%;margin:6px 0',on:{click:()=>{ov.remove();delete t.start;t.waitPl=Date.now();saveT(t);try{openPlacement()}catch(e){}}}},'🎯 أعيد تحديد المستوى'),
    h('button',{class:'btn ghost',style:'width:100%',on:{click:()=>ov.remove()}},'إلغاء'))}
})();
