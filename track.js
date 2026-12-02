/* يومياتي — إنجليزي الشغل: هدف معلن بخط نهاية، مسار واحد بوحدات على قد مستواك، وخطة يومية (يومية ← رجعات ← الخطوة الجاية) بزرار واحد «كمّل» */
(function(){
const G=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const P=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const safe=f=>{try{return f()}catch(e){return null}};
const TK='yw.track.v1';
window.__trackOn=true;
try{localStorage.removeItem('yw.goal.v1')}catch(e){} /* نظام الهدف القديم اتشال: هدف واحد من المسار */
const curR=()=>(location.hash||'#today').slice(1)||'today';

/* ---------- الأهداف ---------- */
const GOALS={interview:['🎯','تعدّي إنترفيو بالإنجليزي','i','إنترفيو'],meetings:['🤝','تتكلم بثقة في اجتماعات ومكالمات الشغل','m','اجتماعات'],emails:['✉️','تكتب وترد على إيميلات الشغل باحتراف','e','إيميلات'],general:['🌍','طلاقة عامة في الشغل','g','طلاقة']};
const WEEKS=[[4,'شهر'],[8,'شهرين'],[12,'3 شهور'],[24,'مش مستعجل (6 شهور)']];

/* ---------- المنهج: [id, مستوى, أيقونة, عنوان, هدفها, أهداف (i/m/e/g), خطوات] ---------- */
const UNITS=[
 ['u1','A1','🙋','أنا مين؟','أول جملة في أي مقابلة: اسمك وشغلك','imeg',['les:tobe','wf:intro30:1','les:art','pron:th']],
 ['u2','A1','📅','شغلي كل يوم','تشرح بتعمل إيه كل يوم','img',['les:plural','les:pres','wf:intro30:2','wf:day:1']],
 ['u3','A1','💪','اللي أقدر أعمله','مهاراتك وشغلك دلوقتي','img',['les:can','les:there','wf:day:2','call:col']],
 ['u4','A1','🧭','مواعيد وأماكن','ميعاد ومكان وتسليم','meg',['les:prep','pron:pb','wr:req']],
 ['u5','A2','⏪','اللي حصل','تحكي حاجة حصلت في الشغل','imeg',['les:past','les:cont','wf:intro30:3','pron:ii','les:quant']],
 ['u6','A2','🔮','خطط ومقارنات','خطة الأسبوع وتقارن بين حاجتين','meg',['les:future','les:comp','wf:day:3','call:mgr','les:qwh','les:req']],
 ['u7','A2','⚖️','إنجازاتي','تحكي إنجاز بثقة','ig',['les:perfect','wf:star:1','wf:intro30:4','les:pvsp']],
 ['u8','B1','✉️','إيميلات الشغل','إيميل واضح ومهذب لمورد أو زميل','eg',['les:email','les:gerund','wr:delay','rd:r2','les:mailflow','les:plans']],
 ['u9','B1','🔀','لو حصل كذا','تشرح هتعمل إيه لو مورد اتأخر','img',['les:cond','les:relative','wf:p_delay:1','call:sup','les:tclause']],
 ['u10','B1','⚙️','اشرح طريقة شغلك','تشرح خطوات شغلك بالترتيب','img',['les:passive','wf:p_class:1','wf:p_class:2','wf:intro60:1','pron:vf','les:xlsins']],
 ['u11','B1','📞','المكالمات والاجتماعات','تفهم وتسأل لما الكلام مش واضح','mg',['les:phone','les:reported','rd:r1','call:clar']],
 ['u12','B1','📄','الـCV والمقابلة','تعريف دقيقة كاملة وإنجاز بالأرقام','ig',['les:cv','wr:cvsum','wf:intro60:2','wf:star:2','les:numtrend']],
 ['u13','B2','⏳','قصة إنجازك','تحكي إنجازك بأزمنة صح وبثقة','ig',['les:pastperf','les:perfcont','wf:star:3','rd:r5','wf:intro60:3']],
 ['u14','B2','🧹','البيانات والجودة','تشرح ليه دقة البيانات مهمة','meg',['les:modals2','les:causative','rd:r3','wf:p_rep:1','wr:report','les:passproc']],
 ['u15','B2','😠','مشاكل وعملاء','ترد على شكوى وترفض بلباقة','emg',['les:contrast','les:cond3','wr:complaint','wf:p_delay:2','wr:decline','les:delaywords']],
 ['u16','B2','🎧','إنجليزي سريع','تفهم كلام طبيعي سريع ولهجات','mig',['les:phrasal','les:wish','rd:r4','pron:cl','wf:p_dist:1','les:linkers2']],
 ['u17','B2','💼','مقابلة كاملة','مقابلة من أولها لآخرها بأسئلة مفاجئة','ig',['wf:intro60:4','wf:star:4','call:int','wr:followup']],
 ['u18','C1','🕊️','الدبلوماسية','تختلف وتصعّد بلباقة','meg',['les:hedging','les:meetings','call:mtg','wr:escalate']],
 ['u19','C1','💰','التفاوض','تفاوض على سعر وميعاد','mg',['les:negot','rd:r6','call:neg','wf:p_delay:3']],
 ['u20','C1','📊','أرقام وعروض','تعرض نتايج وأرقام قدام مدير','meg',['les:trends','les:inversion','rd:r7','wr:proposal','wf:p_rep:2']],
 ['u21','C1','🌍','طلاقة حقيقية','كلام حر وسريع عن نفسك وشغلك','img',['les:repair','les:colloc','rd:r8','wf:intro60:5','wf:star:5','wr:linkedin']]];
/* وحدة متاحة من أي مستوى + وحدات مجال الشغل (مبيعات / تعويضات / فاينانس) */
const U0=['u0','كل المستويات','🪪','عرّف نفسك في الشغل','اسمك ودورك وفريقك ومشروعك الحالي ونقاط قوتك','imeg',['wf:intro30:1','wf:intro30:2','wf:intro30:3','wf:intro60:1','wf:intro60:2','boss:u0a','boss:u0b']];
const DOM=[['dsales','B1','📈','المبيعات: عرض ومتابعة وأهداف','pitch لعميل، متابعة بعد العرض، وأرقام الـtarget','meg',['voc:sales','wr:pitch','rd:r9','call:cust']],
 ['dclaim','B1','🧾','التعويضات والـclaims','تقدّم claim وتشرح التعويض وتتفاوض عليه','meg',['voc:claims','wr:claim','rd:r10','call:clm']],
 ['dfin','B1','💳','أساسيات الفاينانس','فاتورة وشروط دفع وأرقام ميزانية','meg',['voc:finance','wr:invq','rd:r11','call:pay']]];
const VOC={sales:[['target','الهدف (التارجت)','We reached 88% of our monthly target.'],['account manager','مسؤول حساب عميل','Each account manager calls ten customers.'],['pitch','عرض بيع','I prepared a short pitch for the new client.'],['lead','عميل محتمل','We got five new leads from the exhibition.'],['follow up','يتابع','I will follow up with the client on Monday.'],['discount','خصم','We can offer a 10% introductory discount.'],['objection','اعتراض','The main objection was the price.'],['close a deal','يقفل صفقة','We closed the deal last week.'],['sales pipeline','خط المبيعات المتوقعة','Our pipeline looks strong for Q1.'],['promotion','عرض ترويجي','The promotion ends on Friday.']],
 claims:[['claim','مطالبة / claim','We submitted a claim for the damaged cartons.'],['compensation','تعويض','The supplier agreed to pay compensation.'],['credit note','إشعار دائن','They will issue a credit note next week.'],['shortage','نقص في الكمية','There was a shortage of 100 cartons.'],['damaged goods','بضاعة تالفة','Damaged goods must be photographed.'],['delivery note','إذن تسليم','Please attach the signed delivery note.'],['evidence','دليل / إثبات','The claim was rejected because of missing evidence.'],['replacement','بديل','They offered a replacement instead of a refund.'],['deduct','يخصم','We will deduct it from the next payment.'],['escalate','يصعّد','If they refuse, we escalate to the category manager.']],
 finance:[['invoice','فاتورة','Please send a corrected invoice.'],['payment terms','شروط الدفع','Our payment terms are 60 days.'],['due date','تاريخ الاستحقاق','The invoice is due on 15 January.'],['overdue','متأخر في الدفع','Two invoices are overdue.'],['budget','ميزانية','We have spent 84% of the budget.'],['forecast','توقّع','The sales forecast for Q1 is higher.'],['cash flow','التدفق النقدي','Shorter payment terms affect our cash flow.'],['cost','تكلفة','Transport costs are higher than planned.'],['VAT','ضريبة القيمة المضافة','The price does not include VAT.'],['variance','فرق عن المخطط','Please explain the budget variance.']]};
const FIN={interview:['fi','🏁','🏁','خط النهاية: المقابلة النهائية','تعدّي مقابلة كاملة قدام لجنة','i',['wf:intro60:5']],
 meetings:['fm','🏁','🏁','خط النهاية: اجتماع حقيقي','تدير دورك في اجتماع بأرقام وخلاف وقرار','m',['call:mtg']],
 emails:['fe','🏁','🏁','خط النهاية: يوم إيميلات','تكتب وتتابع وتقفل مشكلة مع مورد','e',['wr:delay','wr:claim','wr:followup']],
 general:['fg','🏁','🏁','خط النهاية: طلاقة حرة','كلام حر سريع من غير تحضير','g',['wf:star:5']]};
const TARGET={interview:16,meetings:19,emails:17,general:20};
const LVSTART={A1:0,A2:4,B1:7,B2:12,C1:17,C2:17};
const BX=' Stay in character. Ask ONE question at a time, react to what the learner says and follow up. Keep your turns short (1-2 sentences). Gently push the learner to use the target language of this unit.';
const BOSS={
 u1:['عرّف نفسك لزميلة جديدة: اسمك وشغلك وشركتك','You are Sarah, a friendly new colleague from the UK meeting the learner at a company event. Ask who they are, what they do and where they work. Use very simple English (A1: short sentences, present tense). Target: am/is/are and full sentences.',"Hi! I don't think we've met. I'm Sarah. What's your name, and what do you do here?"],
 u2:['احكي يومك العادي في الشغل','You are an HR officer doing a friendly onboarding chat. Ask about the learner\'s typical day at work, step by step. Simple English (A2). Target: present simple (I check, I send, I usually...).',"Hello! I'm from HR. Can you tell me what you usually do every day at work?"],
 u3:['قول بتشتغل على إيه دلوقتي وتقدر تعمل إيه','You are the learner\'s manager in a quick check-in. Ask what they are working on right now and which tools and tasks they can do well. Simple English. Target: present continuous and can.',"Hi, quick check-in. What are you working on right now, and what tools can you use well?"],
 u5:['احكي مشكلة حصلت امبارح في الشغل','You are the learner\'s manager. You heard there was a problem with a delivery yesterday. Ask what happened, when, and what they did. Simple English. Target: past simple.',"Morning. I heard there was a problem with a delivery yesterday. What happened?"],
 u6:['اتفق على ميعاد وقول خطتك للأسبوع الجاي','You are a colleague who needs to meet the learner next week. Ask about their plans and agree on a day and time. Simple English. Target: will / going to and in-on-at.',"Hey, what are you going to do next week? And when can we meet to review the stock report?"],
 u7:['احكي إنجاز وقارن بين موردين','You are an interviewer. Ask the learner about something they have done that they are proud of, then ask them to compare two suppliers they work with. Target: present perfect and comparatives.',"Tell me about something you have done at work that you are proud of."],
 u8:['وضّح طلبك لمورد فهم إيميلك غلط','You are a supplier account manager who received the learner\'s email about a delayed order but did not understand what they need. Ask polite clarifying questions. Target: polite formal requests (Could you..., I would like to...).',"Hi, I got your email about the delayed order, but I'm not sure exactly what you need from us."],
 u9:['اشرح هتعمل إيه لو مورد اتأخر تاني','You are the learner\'s manager planning for risks. Ask what they would do if a key supplier is late again, if stock runs out, and if a branch complains. Target: conditionals (if..., I will / I would).',"Let's plan ahead. What would you do if our main supplier is late again next month?"],
 u10:['اشرح لزميل جديد خطوات شغلك بالترتيب','You are a new team member. Ask the learner to explain how a new product is added to the system, step by step, and ask "and then?" questions. Target: sequencing and the passive (is checked, is added).',"I'm new on the team. Could you explain how a new product gets added to the system?"],
 u11:['استوضح طلب مدير بيتكلم بسرعة ومش واضح','You are a busy manager who speaks fast and vaguely ("the thing", "Thursday-ish"). Only become clear when the learner asks good clarifying questions or repeats back. Target: clarifying (Could you clarify..., So you mean...).',"So yeah, we need the thing for the branches by, you know, Thursday-ish. Can you sort it?"],
 u12:['مقابلة: عرّف نفسك في دقيقة واحكي إنجاز','You are a hiring manager at an international retail company interviewing for a role in retail planning and supply chain. Ask: tell me about yourself, a key achievement (STAR), why this role. Follow up on vague answers.',"Thanks for coming in. Let's start: tell me about yourself and why you want this role."],
 u13:['احكي قصة إنجازك بالترتيب الزمني','You are a senior interviewer. Dig into the learner\'s achievement: what had been happening before, what they had been doing, what changed and the result in numbers. Target: past perfect and present perfect continuous.',"Tell me about a process you improved. What had been going wrong before you changed it?"],
 u14:['اقنع مدير مش مقتنع بأهمية جودة البيانات','You are a skeptical operations director who thinks data quality work is a waste of time. Push back with objections. Target: modal verbs for advice and necessity, causatives (get it done, have it checked).',"Honestly, I don't see why we should spend time cleaning data. Sales are fine. Convince me."],
 u15:['هدّي عميل غضبان واعرض حل','You are an angry customer whose order was wrong for the third time. Calm down slowly only if the learner apologises properly, explains and offers a concrete solution. Target: contrast (although, however) and polite firmness.',"This is the third time my order is wrong! What exactly are you going to do about it?"],
 u16:['افهم زميل بيتكلم بسرعة وبيستخدم phrasal verbs','You are a colleague speaking fast, natural English with many phrasal verbs (run out of, sort out, look into, follow up, put off) about a stock problem. Ask the learner what they think and what to do.',"Ugh, we've run out of the blue shampoo again and nobody followed up with the supplier. Can you look into it?"],
 u17:['مقابلة كاملة بأسئلة مفاجئة ومقاطعة','You are a tough interviewer for a senior role in retail planning and supply chain. Interrupt long answers, ask surprise follow-ups (weakness, conflict, failure, salary expectations), and ask for numbers.',"Let's get straight to it. Walk me through your experience — briefly, please."],
 u18:['اختلف بلباقة مع زميل في اجتماع واقترح حل وسط','You are a colleague with a strong opinion in a meeting: stop working with small suppliers. Hold your position until the learner disagrees diplomatically with data and proposes a compromise. Target: hedging and diplomatic language.',"I think we should stop working with small suppliers completely. They cause most of our delays."],
 u19:['فاوض مورد عايز يزوّد السعر','You are a supplier sales manager announcing an 8% price increase and longer lead times. Negotiate: concede only for volume, payment terms or longer contracts. Target: negotiation language.',"I'm afraid we need to increase our prices by 8% from next month, and lead times will be two weeks."],
 u20:['اعرض أرقام الربع واشرح النزول','You are a regional director in a quarterly review. Ask the learner to present the quarter\'s fill rate and stock results, explain a drop in March and propose actions. Target: describing trends and numbers.',"Okay, let's look at the quarter. Walk me through the numbers — and tell me what happened in March."],
 u21:['كلام حر وسريع عن نفسك وشغلك ورأيك','You are a senior manager having an informal, fast chat with the learner: career goals, opinions on AI in supply chain, a difficult decision they made. Speak naturally and quickly.',"So, where do you see yourself in a few years — and what do you think AI will do to jobs like ours?"],
 u4:['اتفق على ميعاد ومكان استلام شحنة','You are a warehouse coordinator arranging a delivery with the learner. Ask which day, what time and where to deliver (gate, warehouse, office). Simple English (A1-A2). Target: in/on/at and there is/are.',"Hi, we have your new shipment. What day and what time can we deliver it, and where?"],
 u0a:['احكيلي عن نفسك في 30 ثانية','You are an interviewer at an international retail company. Start by asking the learner to tell you about themselves in about 30 seconds (name, role, team, current project). If the answer is longer than about 80 words, politely ask them to make it shorter. Then ask one follow-up about their team.',"Hi, nice to meet you. In about thirty seconds, tell me about yourself."],
 u0b:['احكيلي عن نفسك في دقيقة كاملة','You are a hiring manager. Ask the learner to tell you about themselves in about one minute: role, team, current project, strengths with an example, and why they want to grow. Then ask two short follow-ups about their strengths and current project.',"Thanks for coming. Could you take about a minute and tell me about yourself and your work?"],
 dsales:['عرض بيع لعميل متردد وتقفل خطوة جاية','You are a store category manager. The learner is pitching a new product range. Be interested but cautious: ask about price, results in other stores and delivery. Agree to a next step only if the learner gives numbers and proposes a clear next step.',"Hi, I have ten minutes. What did you want to show me?"],
 dclaim:['اتفاوض على تعويض مع مورد رافض','You are a supplier account manager who doubts the learner\'s claim for a short and damaged delivery. Ask for evidence and push back once, then agree to a credit note or replacement if the learner explains clearly and politely.',"I got your claim. Honestly, our records show everything was delivered. What's the problem?"],
 dfin:['اشرح فرق الميزانية وشروط الدفع لمديرك','You are the learner\'s finance manager. Ask why transport costs are over budget, what the payment-terms risk is, and what the learner recommends. Push for numbers.',"Let's look at the budget. Why are we over on transport, and what's this about payment terms?"],
 fi:['المقابلة النهائية: لجنة من 2 بأسئلة صعبة','You are a two-person interview panel (HR lead and hiring manager) for an international retail company, supply chain / planning role. Take turns. Ask: tell me about yourself, a key achievement with numbers, a conflict, a failure, why us, salary expectations, questions for us. Interrupt long answers and push for specifics.',"Welcome, and thanks for coming. There are two of us today. Let's start — tell us about yourself."],
 fm:['اجتماع حقيقي: أرقام وخلاف وقرار','You are leading a weekly operations meeting with the learner and two colleagues (you voice them). Ask the learner for a status update with numbers, challenge one point, create a disagreement between colleagues, and ask the learner to propose and confirm next steps.',"Okay everyone, let's start. Can you give us a quick update on stock and supplier deliveries this week?"],
 fe:['مكالمة متابعة لإيميل بعته','You are a supplier manager calling the learner about an email they sent regarding a wrong delivery. You are defensive at first. Ask what exactly is wrong, push back once, then agree on a solution that the learner must summarise and confirm by email.',"Hi, I got your email about the wrong delivery. Honestly, our records say we sent the right items. What's the issue?"],
 fg:['كلام حر سريع عن نفسك وشغلك ورأيك','You are a senior manager having a fast, natural conversation with the learner about their background, a recent challenge at work, their opinion on automation in supply chain, and their career plans. Speak naturally and follow up.',"So tell me, what's keeping you busy at work these days?"]};

[...UNITS,...DOM,...Object.values(FIN)].forEach(u=>{if(BOSS[u[0]])u[6]=u[6].concat('boss:'+u[0])});
const nU=n=>n+' '+(n>=3&&n<=10?'وحدات':'وحدة');
const WFN={intro30:'تعريف 30 ثانية',intro60:'تعريف دقيقة كاملة',day:'يوم شغل عادي',star:'إنجاز بطريقة STAR',p_class:'إزاي بتصنّف منتج جديد',p_delay:'لما مورد يتأخر',p_dist:'توزيع المخزون على الفروع',p_rep:'التقرير اليومي/الشهري'};
const WFS=['','اسمع واقرا','قلّد بصوتك','من الكلمات المفتاحية','من دماغك','أسئلة متابعة'];
const ROUTEOF={voc:'voc',res:'today',boss:'vc',les:'lessons',echo:'lessons',rd:'rd',wr:'wr',call:'call',vc:'vc',wf:'wf',pron:'speak',rev:'mistakes',jour:'write',place:'today'};

/* ---------- الحالة ---------- */
function T(){const t=G(TK,null);if(!t||typeof t!=='object'||Array.isArray(t))return{v:2};if(t.v!==2){delete t.start;delete t.us;t.v=2;P(TK,t)}return t}
function saveT(t){P(TK,t)}
const lvl=()=>{const l=safe(()=>myLevel());return l&&l.lvl?String(l.lvl):null};
function goal(){const g=T().goal;return g&&GOALS[g.k]?g:null}
function startIdx(){const t=T();if(typeof t.start==='number'&&t.start>=0&&t.start<UNITS.length)return t.start;if(t.waitPl&&document.querySelector('.modal'))return null;const l=lvl();if(!l)return null;delete t.waitPl;t.start=LVSTART[l]!=null?LVSTART[l]:0;saveT(t);return t.start}
const dueN=()=>safe(()=>srs.filter(c=>c.due<=Date.now()).length)||0;
const revToday=()=>safe(()=>(G('yw.ev.v1',[])||[]).filter(e=>e&&e.type==='review'&&e.d===today).length)||0;
const jourToday=()=>!!safe(()=>entries.some(x=>x&&x.date===today))||!!safe(()=>window.ywDiary&&ywDiary.doneToday());

/* ---------- المسار حسب الهدف والمستوى ---------- */
function pathUnits(){const s=startIdx();if(s==null)return null;const g=goal()||{k:'general'},tg=TARGET[g.k],c=GOALS[g.k][2],out=[];
  for(let i=s;i<UNITS.length;i++){const u=UNITS[i],tag=u[5].includes(c);if(i<=tg){if(!g.focus||tag)out.push(u)}else if(s>tg&&tag)out.push(u)}
  out.push(FIN[g.k]);const domOK=!(g.focus&&g.k==='interview'),at=Math.min(2,out.length-1);if(domOK)out.splice(at,0,...DOM);out.unshift(U0);return out}
function autoFocus(){const t=T(),g=t.goal;if(!g||g.focus!=null)return;const s=startIdx();if(s==null)return;const tg=TARGET[g.k],n=Math.max(0,tg-s+1)+1;g.focus=n/g.weeks>2.5;saveT(t)}
function weekInfo(){const g=goal();if(!g)return null;const d=Math.floor((Date.parse(today)-Date.parse(g.start))/864e5),w=Math.min(g.weeks,Math.max(1,Math.floor(d/7)+1));return{w,of:g.weeks,daysLeft:Math.max(0,g.weeks*7-d)}}

/* ---------- خطوة: اسمها ومدتها وهل اتعملت ---------- */
function meta(k){const [ty,a,b]=k.split(':');
  if(ty==='les'){const L=safe(()=>LESSONS.find(x=>x.id===a));return{i:'📘',t:'درس: '+(L?L.t:a),m:8}}
  if(ty==='echo'){const L=safe(()=>LESSONS.find(x=>x.id===a));return{i:'🔁',t:'رجعة سريعة: '+(L?L.t:a),m:2}}
  if(ty==='wf')return{i:'🎙️',t:(WFN[a]||a)+' — '+(WFS[+b]||''),m:5};
  if(ty==='rd'){const r=safe(()=>RD.find(x=>x.id===a));return{i:'🎧',t:'سمع حقيقي: '+(r?r.t.replace(/^\S+\s/,''):a),m:8}}
  if(ty==='wr'){const w=safe(()=>WRT.find(x=>x.id===a));return{i:'✍️',t:'كتابة: '+(w?w.t.replace(/^\S+\s/,''):a),m:8}}
  if(ty==='call'){const c=safe(()=>CALLS.find(x=>x.id===a));return{i:'📞',t:'موقف: '+(c?c.t.replace(/^\S+\s/,'').replace(/\s*\((B2\/C1|C1)\)/,''):a),m:6}}
  if(ty==='pron'){const p=safe(()=>PRON.find(x=>x.id===a));return{i:'🗣️',t:'نطق: '+(p?p.t:a),m:4}}
  if(ty==='boss'){const B=BOSS[a];return{i:'⚔️',t:'المواجهة: '+(B?B[0]:''),m:6}}
  if(ty==='voc')return{i:'🔤',t:'كلمات المجال: '+({sales:'المبيعات',claims:'التعويضات',finance:'الفاينانس'}[a]||a),m:4};
  if(ty==='res'){const it=safe(()=>ywRes.pickToday(curUnitId()));return{i:'📺',t:'بعد الدرس: اتفرج 5 دقايق'+(it?' — '+it.ch:''),m:5}}
  if(ty==='place')return{i:'🎯',t:'اختبار المستوى',m:6};
  if(ty==='rev')return{i:'🧠',t:'إحماء: راجع 10 بطاقات',m:3};
  if(ty==='jour')return{i:'📓',t:'يومية الشغل: 3 جمل عن يومك',m:3};
  return{i:'•',t:k,m:5}}
function isDone(k,uid){const [ty,a,b]=k.split(':');
  if(ty==='les'){const s=safe(()=>lessonState()[a]);return !!(s&&s.best>=5)}
  if(ty==='echo')return !(safe(()=>ywEcho.due())||[]).includes(a);
  if(ty==='wf'){const W=G('yw.wf.v1',null);return !!(W&&W.prog&&W.prog[a]&&(W.prog[a].stage||0)>=+b)}
  if(ty==='rd')return (G('yw.read.v1',[])||[]).some(x=>x&&x.id===a);
  if(ty==='wr')return (G('yw.wr.v1',[])||[]).some(x=>x&&x.id===a);
  if(ty==='call')return (G('yw.call.v1',[])||[]).some(x=>x&&x.id===a);
  if(ty==='pron'){const s=(G('yw.pron.v1',{})||{})[a];return !!(s&&(s.n||0)>=6)}
  if(ty==='boss')return (G('yw.call.v1',[])||[]).some(x=>x&&x.id==='vc-boss-'+a);
  if(ty==='voc'){const L=VOC[a]||[],have=new Set((safe(()=>srs)||[]).map(c=>String(c.front).toLowerCase()));return L.length>0&&L.every(w=>have.has(w[0].toLowerCase()))}
  if(ty==='res')return !!safe(()=>ywRes.watchedToday());
  if(ty==='place')return !!lvl();
  if(ty==='rev')return dueN()<20||revToday()>=10;
  if(ty==='jour')return jourToday();
  return false}

/* ---------- خطة النهارده + فين انت في المسار ---------- */
function curUnitId(){try{const units=pathUnits()||[];for(const u of units){if(u[6].some(k=>!isDone(k,u[0])))return u[0]}}catch(e){}return 'u0'}
/* كام خطوة مسار اتعملت النهارده: لقطة باللي كان خلصان أول ما اليوم بدأ */
function stepsToday(units){const t=T(),all=[];units.forEach(u=>u[6].forEach(k=>{if(!/^(boss|voc)/.test(k)||true)if(isDone(k,u[0]))all.push(u[0]+'|'+k)}));
  if(!t.snap||t.snap.d!==today){t.snap={d:today,keys:all};saveT(t);return 0}return all.filter(k=>!t.snap.keys.includes(k)).length}
const BK='yw.blocks.v1';
function blkMarks(){const b=G(BK,{})||{};return b[today]||{}}
function markBlk(b){if(!b)return;const all=G(BK,{})||{},d=all[today]||{};d[b]=true;const o={};o[today]=d;P(BK,o)}
window.ywMarkBlk=markBlk;
const BLOCKS=[['b1','☀️','الصبح'],['b2','🌤️','نص اليوم'],['b3','🌙','بالليل']];
function blocks(w){const mk=blkMarks(),n=w.stepsToday||0,b1=[],b2=[],b3=[];
  b1.push('jour');if(dueN()>=20&&revToday()<10)b1.push('rev');(safe(()=>ywEcho.due())||[]).slice(0,2).forEach(id=>b1.push('echo:'+id));
  /* كل خطوة في جلسة واحدة بس: b2 = الخطوة اللي دورها، b3 = اللي بعدها (من غير تكرار) */
  const first=n>=1?null:w.pstep,second=n>=1?(n>=2?null:w.pstep):w.nstep;
  if(first)b2.push(first);
  const resIt=safe(()=>ywRes.pickToday(curUnitId()));if(resIt)b3.push('res');if(second&&second!==first)b3.push(second);
  /* كمّل الجلسة لـ 10 دقايق بمراجعة سريعة (مرة واحدة في اليوم كله) */
  const mins=l=>l.reduce((t,k)=>t+(meta(k).m||0),0),used=new Set(b1);
  [b2,b3].forEach(L=>{if(L.length&&mins(L)<10&&!used.has('rev')&&!L.includes('rev')){L.push('rev');used.add('rev')}});
  const d1=b1.every(k=>isDone(k)),d2=n>=1,d3=(!resIt||isDone('res'))&&n>=2;
  return [{id:'b1',items:b1,done:!!mk.b1||d1},{id:'b2',items:b2,done:!!mk.b2||d2},{id:'b3',items:b3,done:!!mk.b3||d3}]}
/* بعد نهاية المسار: محتوى جديد لسه ماتعملش (قراءة/كتابة/مواقف/مواجهات) بدل ما الخطة تقف */
function postPool(){const out=[],A=(arr,pre)=>(arr||[]).map(x=>pre+':'+x.id);
  const lists=[A(safe(()=>RD),'rd'),A(safe(()=>WRT),'wr'),A(safe(()=>CALLS),'call'),Object.keys(BOSS).filter(k=>/^(u1[5-9]|u2|f)/.test(k)).map(k=>'boss:'+k)];
  for(let i=0;i<30;i++)lists.forEach(l=>{if(l[i])out.push(l[i])});
  return out.filter(k=>!isDone(k))}
function where(){const units=pathUnits(),t=T();
  if(!units)return{place:true,daily:[],step:'place'};
  const daily=[];if(!jourToday())daily.push('jour');if(dueN()>=20&&revToday()<10)daily.push('rev');(safe(()=>ywEcho.due())||[]).slice(0,2).forEach(id=>daily.push('echo:'+id));
  for(let i=0;i<units.length;i++){const u=units[i],st=u[6],j=st.findIndex(k=>!isDone(k,u[0]));
    if(j>=0){t.us=t.us||{};if(!t.us[u[0]]){t.us[u[0]]=today;saveT(t)}const n=stepsToday(units);
      const seq=[...daily];if(n<1)seq.push(st[j]);if(safe(()=>ywRes.pickToday(curUnitId()))&&!isDone('res'))seq.push('res');if(n>=1)seq.push(st[j]);
      const flat=[];units.slice(i).forEach(uu=>uu[6].forEach(k=>{if(!isDone(k,uu[0]))flat.push(k)}));
      if(seq[0]==='res'&&!daily.includes('res'))daily.push('res');
      return{units,pi:i,unit:u,si:j,pstep:st[j],nstep:flat[1],daily,step:seq[0],stepsToday:n}}}
  {const pp=postPool(),n=stepsToday(units);const pstep=n>=1?pp[0]:pp[0],nstep=n>=1?pp[1]:pp[1];return{units,pi:units.length,unit:null,daily,pstep,nstep,step:daily[0]||pp[0]||null,stepsToday:n,finished:true,post:true}}}
function goNext(){const w=where();if(w.step){openStep(w.step,w.unit?w.unit[0]:null)}else{sessionStorage.removeItem('yw.trk.step');show('today')}}
function openBlock(b){const w=where();if(w.place){openStep('place',null);return}const B=blocks(w).find(x=>x.id===b);const k=B&&B.items.find(x=>!isDone(x))||(B&&B.items[0]);if(!k){show('today');return}
  openStep(k,w.unit&&!w.daily.includes(k)&&k!=='res'?w.unit[0]:null,b)}
window.ywOpenBlock=openBlock;
window.ywBlockNote=function(b){try{const w=where();if(w.place)return{t:'🎯 اختبار المستوى (6 د)',b:'قواعد + سمع + كلام — وبعدها يبدأ مسارك'};const B=blocks(w).find(x=>x.id===b),k=B&&(B.items.find(x=>!isDone(x))||B.items[0]),M=k?meta(k):null,L=BLOCKS.find(x=>x[0]===b);
  return{t:L[1]+' جلسة '+L[2]+' (10 د)',b:M?M.i+' '+M.t:'كمّل مسارك'}}catch(e){return{t:'📓 جلسة 10 دقايق',b:'كمّل مسارك'}}};
/* المساعد المشرف: JSON صغير بالتقدم بيتبعت مع كل طلب */
window.ywCoachCtx=function(){const g=goal(),w=safe(()=>where())||{},L=lvl();let left=null;if(g){left=Math.max(0,g.weeks*7-Math.floor((Date.parse(today)-Date.parse(g.start))/864e5))}
  const mist=(safe(()=>srs.filter(c=>c.kind==='mistake').slice(-10))||[]).map(c=>({wrong:String(c.front).slice(0,80),right:String(c.back).slice(0,80)}));
  return{level:L||'B1',unit:w.unit?w.unit[3]:null,last_mistakes:mist,streak:safe(()=>ywStreak())||0,days_left:left}};
function setStart(l){const t=T();const v=LVSTART[l];if(v==null)return false;t.start=v;delete t.waitPl;saveT(t);return true}
window.ywTrack={setStart,blocks,where,UNITS,FIN,isDone,meta,open:openStep,startIdx,goNext,goal,pathUnits};

/* ---------- فتح خطوة ---------- */
window.ywDeep=function(r){try{const d=JSON.parse(sessionStorage.getItem('yw.deep')||'null');if(d&&d.r===r){sessionStorage.removeItem('yw.deep');return d.id}}catch(e){}return null};
function openStep(k,uid,blk){const [ty,a]=k.split(':');if(uid&&typeof uid==='object'){blk=uid.blk;uid=null}
  try{sessionStorage.setItem('yw.trk.step',JSON.stringify({k,u:uid,blk:blk||null}))}catch(e){}
  const deep=(r,id)=>{try{sessionStorage.setItem('yw.deep',JSON.stringify({r,id}))}catch(e){}};
  if(ty==='place'){try{sessionStorage.removeItem('yw.trk.step')}catch(e){}try{openPlacement()}catch(e){toast('مش قادر أفتح اختبار المستوى')}return}
  if(ty==='res'){try{sessionStorage.removeItem('yw.trk.step')}catch(e){}const it=safe(()=>ywRes.pickToday(curUnitId()));if(it){ywRes.open(it);markBlk(blk)}setTimeout(()=>show('today'),300);return}
  if(ty==='les'){const i=safe(()=>LESSONS.findIndex(x=>x.id===a));if(i>=0)sessionStorage.setItem('yw.openLesson',String(i))}
  else if(ty==='echo')sessionStorage.setItem('yw.echoLesson',a);
  else if(ty==='boss'){const B=BOSS[a];if(B){P('yw.vc.ctx',{id:'boss-'+a,title:'⚔️ المواجهة: '+B[0],sys:B[1]+BX,open:B[2]});sessionStorage.setItem('yw.vc.auto','1')}}
  else if(ty!=='rev'&&ty!=='jour')deep(ROUTEOF[ty],a);
  show(ROUTEOF[ty]||'today')}

/* ---------- شريط الخطوة تحت الشاشة ---------- */
let celebrated='';
function curStep(){try{return JSON.parse(sessionStorage.getItem('yw.trk.step')||'null')}catch(e){return null}}
function bar(){let el=document.getElementById('trkBar');const s=curStep(),r=curR();
  if(!s||r==='today'||r!==ROUTEOF[s.k.split(':')[0]]){if(el)el.remove();return}
  const units=pathUnits()||[],ui=units.findIndex(u=>u[0]===s.u),u=units[ui],M=meta(s.k),done=isDone(s.k,s.u),si=u?u[6].indexOf(s.k):-1,daily=si<0;
  if(!el){el=h('div',{id:'trkBar'});document.body.append(el)}
  const sig=s.k+'|'+done;if(el.dataset.sig===sig)return;el.dataset.sig=sig;
  if(done&&s.blk)markBlk(s.blk);
  if(done&&celebrated!==s.k){celebrated=s.k;try{window.haptic&&haptic([20,40,20])}catch(e){}try{window.Cat&&Cat.react('cheer')}catch(e){}}
  el.className=done?'ok':'';
  el.replaceChildren(h('div',{class:'tb-in'},
    h('div',{style:'flex:1;min-width:0'},h('b',{text:daily?'خطة النهارده':(u?'الوحدة '+(ui+1)+' • خطوة '+(si+1)+'/'+u[6].length:'المسار')}),h('div',{class:'tb-t',text:done?'✅ خلصت':M.i+' '+M.t})),
    done?h('button',{class:'btn',on:{click:next}},'الجاية ◀'):h('span',{class:'tb-w',text:'هتتسجّل لوحدها لما تخلّص'}),
    h('button',{class:'iconbtn',title:'ارجع للمسار',on:{click:()=>{sessionStorage.removeItem('yw.trk.step');show('today')}}},'🗺')))}
function next(){const w=where(),s=curStep();
  if(!w.step){sessionStorage.removeItem('yw.trk.step');show('today');if(w.finished)setTimeout(()=>unitDone(s&&s.u),250);return}
  if(s&&w.unit&&s.u&&w.unit[0]!==s.u&&!w.daily.length){sessionStorage.removeItem('yw.trk.step');show('today');setTimeout(()=>unitDone(s.u),250);return}
  openStep(w.step,w.unit?w.unit[0]:null)}
function unitDone(uid){const units=pathUnits()||[],i=units.findIndex(u=>u[0]===uid),u=units[i],n=units[i+1];if(!u)return;
  try{window.Cat&&Cat.react('cheer')}catch(e){}try{LS.set('yw.pxp',(Number(LS.get('yw.pxp',0))||0)+50)}catch(e){}
  const ov=h('div',{class:'modal'}),c=h('div',{class:'card',style:'max-width:440px;width:100%;text-align:center'},
    h('div',{style:'font-size:44px',text:u[0].startsWith('f')?'🏆':'🎉'}),h('h2',{text:u[0].startsWith('f')?'وصلت خط النهاية!':'خلّصت الوحدة '+(i+1)+': '+u[3]}),h('p',{class:'mute',text:u[4]+' ✓'}),
    n?h('p',{text:'الجاية: '+n[2]+' '+n[3]+' — '+n[4]}):h('p',{text:'هدفك اتحقق 👑 تقدر تحط هدف جديد من «تقدّمي».'}),
    h('button',{class:'btn',style:'width:100%;margin-top:6px',on:{click:()=>{ov.remove();show('today')}}},'تمام'));ov.append(c);document.body.append(ov)}
setInterval(()=>{if(!document.hidden)bar()},1500);
(function(){const _s=window.show;window.show=function(t){try{const s=curStep(),rt=t||'today';if(s&&rt!==ROUTEOF[s.k.split(':')[0]])sessionStorage.removeItem('yw.trk.step')}catch(e){}const r=_s.apply(this,arguments);try{if(curStep())document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t==='today'));bar()}catch(e){}return r}})();

/* ---------- تفهم الأول: الطريقة ← هدفك ← لحد إمتى ← مستواك ---------- */
function intro(after,goalOnly){const t=T();if(!t.intro){t.intro=today;saveT(t)}const old=t.goal||{};let i=goalOnly?1:0,gk=old.k||'',wk=old.weeks||8,mins=t.mins||30;const PL=G('yw.plan.v1',null)||{},CUES=[['☕','لما أشرب القهوة الصبح','08:30'],['🍽️','بعد الغدا','14:30'],['🏠','لما أرجع من الشغل','18:30'],['🌙','قبل النوم','21:00']];let cue=PL.cue||'',role=(safe(()=>ywMe.prof().role))||'';
  const ov=h('div',{class:'modal trk-intro'}),c=h('div',{class:'card',style:'max-width:460px;width:100%'});ov.append(c);document.body.append(ov);
  const N=4,dots=()=>h('div',{class:'trk-dots'},...[0,1,2,3,4].slice(goalOnly?1:0).map(k=>h('i',{class:k===i?'on':''})));
  const opt=(on,txt,sub,click)=>h('button',{class:'trk-opt'+(on?' on':''),on:{click}},h('b',{text:txt}),sub?h('span',{text:sub}):'');
  const S=[()=>[h('div',{class:'trk-ic',text:'🗺'}),h('h2',{text:'طريق واحد لهدف واحد'}),
      h('p',{text:'هتحدد هدفك ولحد إمتى، وأنا أرسم لك مسار واحد بخط نهاية واضح: وحدة ورا وحدة، وكل يوم خطة قصيرة بزرار واحد «كمّل».'}),
      h('div',{class:'trk-how'},...[['📘','حتة صغيرة: قاعدة واحدة بالعربي'],['🎤','تقولها بصوتك على طول'],['💡','لما تغلط تعرف ليه'],['🔁','ترجعلك بعد يوم و3 و7 عشان تثبت']].map(([a,b])=>h('div',{},h('span',{text:a}),h('b',{text:b}))))],
    ()=>[h('div',{class:'trk-ic',text:'🎯'}),h('h2',{text:'بتتعلم إنجليزي ليه؟'}),
      ...Object.entries(GOALS).map(([k,g])=>opt(gk===k,g[0]+' '+g[1],null,()=>{gk=k;draw()}))],
    ()=>[h('div',{class:'trk-ic',text:'📅'}),h('h2',{text:'لحد إمتى؟'}),
      h('div',{class:'row',style:'flex-wrap:wrap;gap:8px;margin:8px 0'},...WEEKS.map(([w,l])=>h('button',{class:'btn'+(w===wk?'':' ghost'),on:{click:()=>{wk=w;draw()}}},l))),
      h('b',{style:'display:block;margin-top:10px',text:'هتدّي التطبيق كام دقيقة في اليوم؟'}),
      h('div',{class:'row',style:'flex-wrap:wrap;gap:8px;margin:8px 0'},...[15,30,45,60].map(v=>h('button',{class:'btn'+(v===mins?'':' ghost'),on:{click:()=>{mins=v;draw()}}},v+' د')))],
    ()=>[h('div',{class:'trk-ic',text:'⏰'}),h('h2',{text:'هتتمرن إمتى؟'}),
      h('p',{class:'mute',text:'اربط التمرين بحاجة بتعملها كل يوم — ده بيخلّي الالتزام أسهل بكتير.'}),
      ...CUES.map(([e,l,tm])=>opt(cue===l,e+' '+l,null,()=>{cue=l;draw()})),
      h('b',{style:'display:block;margin-top:10px',text:'شغلك إيه؟ (بيخلّي الأمثلة من مجالك)'}),
      (()=>{const r=h('input',{value:role,placeholder:'مثال: مخطط مخزون / مبيعات / محاسب',style:'width:100%;padding:11px;border-radius:12px;border:1px solid var(--line)'});r.addEventListener('input',()=>{role=r.value});return r})()],
    ()=>[h('div',{class:'trk-ic',text:'🧭'}),h('h2',{text:'هنبدأ من مستواك'}),
      h('p',{text:lvl()?'مستواك المسجّل: '+lvl()+' — هتبدأ من أول وحدات المستوى ده.':'اختبار واحد (6 دقايق): قواعد + سمع + كلام. على أساسه هتبدأ من الوحدة الصح، مش من الصفر.'}),
      gk?h('div',{class:'mist',text:GOALS[gk][0]+' هدفك: '+GOALS[gk][1]+' في '+WEEKS.find(x=>x[0]===wk)[1]}):'']];
  function save(){const t=T();t.intro=t.intro||today;t.mins=mins;if(gk){const same=t.goal&&t.goal.k===gk&&t.goal.weeks===wk;t.goal=same?t.goal:{k:gk,weeks:wk,start:today}}saveT(t);
    if(cue){const c0=CUES.find(x=>x[1]===cue);P('yw.plan.v1',{cue,time:c0?c0[2]:'20:00',set:today});try{const nc=Notif.cfg();nc.times=[c0?c0[2]:'20:00'];Notif.save(nc);Notif.plan()}catch(e){}}
    if(role&&role.trim()){try{const W=G('yw.wf.v1',null)||{};W.profile=Object.assign({},W.profile||{},{role:role.trim()});P('yw.wf.v1',W)}catch(e){}}
}
  function draw(){const can=i!==1||gk;c.replaceChildren(dots(),...S[i](),h('div',{class:'row',style:'margin-top:12px;justify-content:space-between'},
    i>(goalOnly?1:0)?h('button',{class:'btn ghost',on:{click:()=>{i--;draw()}}},'رجوع'):h('span'),
    i<N?h('button',{class:'btn'+(can?'':' ghost'),on:{click:()=>{if(!can)return toast('اختار هدفك الأول');i++;draw()}}},'التالي'):
      h('button',{class:'btn',on:{click:()=>{save();ov.remove();if(!lvl()){try{openPlacement()}catch(e){}}after&&after()}}},lvl()?'يلا نبدأ':'ابدأ الاختبار')))}
  draw()}
window.ywGoalSetup=()=>intro(()=>show(curR()),true);

/* ---------- الرئيسية = الهدف + خطة النهارده + المسار ---------- */
let homeSig='';
window.viewHome=function(m){
  const root=h('div',{class:'trk'});m.append(root);
  autoFocus();const t=T(),w=where(),g=goal(),wi=weekInfo(),A=window.ywAnalytics;homeSig=sig();
  const todayMin=safe(()=>A.minutesByDay()[today])||0,goalMin=t.mins||30;
  /* الهدف وخط النهاية */
  if(g&&w.units){const done=w.finished?w.units.length:w.pi,tot=w.units.length,exp=Math.floor(tot*(wi.w-1)/wi.of),late=exp-done,left=tot-done,wl=Math.max(1,wi.of-wi.w+1);
    root.append(h('div',{class:'goalc'},h('div',{class:'gl1'},h('span',{text:GOALS[g.k][0]}),h('b',{text:'هدفك: '+GOALS[g.k][1]})),
      h('div',{class:'gl2',text:'الأسبوع '+wi.w+' من '+wi.of+' • '+done+'/'+tot+' وحدة'+(g.focus?' • مسار مركّز':'')}),
      h('div',{class:'trk-pb'},h('i',{style:'width:'+Math.round(done/tot*100)+'%'})),
      h('div',{class:'gl3 '+(late>0?'late':'ok'),text:w.finished?'🏆 وصلت خط النهاية':late>0?'متأخر '+nU(late)+' — محتاج حوالي '+Math.ceil(left/wl)+' في الأسبوع':'في الميعاد ✓ — باقي '+nU(left)+' لخط النهاية 🏁'})))}
  else if(!g)root.append(h('button',{class:'goalc',style:'width:100%;text-align:start;cursor:pointer',on:{click:()=>ywGoalSetup()}},h('div',{class:'gl1'},h('span',{text:'🎯'}),h('b',{text:'حدّد هدفك ولحد إمتى'})),h('div',{class:'gl2',text:'عشان أرسم لك مسار بخط نهاية واضح'})));
  /* لوحة النهارده */
  if(w.place){root.append(h('div',{class:'coachp'},h('h3',{text:'أول خطوة'}),h('div',{class:'big',text:'نعرف مستواك'}),
      h('p',{class:'cp-p',text:'اختبار واحد 6 دقايق: قواعد + سمع + كلام — على أساسه هتبدأ من الوحدة الصح.'}),h('button',{class:'go',on:{click:()=>openStep('place',null)}},'▶ ابدأ الاختبار')))}
  else{const u=w.unit,items=w.daily.map(k=>[k,false,null]).concat(u?[[w.pstep,false,u[0]]]:[]),cur=w.step,CM=cur?meta(cur):null;
    const todayDone=[];if(jourToday())todayDone.push('jour');
    const BL=blocks(w),hr=new Date().getHours(),nowB=hr<12?'b1':hr<18?'b2':'b3';
    const blkEl=B=>{const L=BLOCKS.find(x=>x[0]===B.id),seen=new Set();return h('div',{class:'blk'+(B.done?' dn':'')+(B.id===nowB?' now':''),'data-b':B.id},
      h('div',{class:'blk-h'},h('b',{text:L[1]+' '+L[2]+' • 10 د'}),h('span',{text:B.done?'✓ خلصت':B.id===nowB?'دلوقتي':''})),
      h('ol',{},...B.items.filter(k=>{if(seen.has(k))return false;seen.add(k);return true}).map(k=>{const M=meta(k),dn=isDone(k,u&&u[0]),cu=k===cur&&!dn;return h('li',{class:dn?'dn':cu?'cur':'',role:'button',tabindex:'0',style:'cursor:pointer',on:{click:()=>openStep(k,u&&!w.daily.includes(k)&&k!=='res'?u[0]:null,B.id)}},
        h('div',{},h('b',{text:M.i+' '+M.t}),h('span',{text:dn?'✓':M.m+' د'})))})))};
    root.append(h('div',{class:'coachp'},
      h('h3',{text:'خطة النهارده • 3 جلسات × 10 د • '+todayMin+'/'+goalMin+' دقيقة'}),
      u?h('div',{class:'big',text:u[2]+' '+u[3]}):h('div',{class:'big',text:'🏆 خلّصت المسار'}),
      u?h('p',{class:'cp-p',text:(u[0].startsWith('f')||u[0]==='u0'?'':'الوحدة '+(w.pi+1)+' من '+w.units.length+' • '+u[1]+' • ')+'هدفها: '+u[4]}):'',
      (()=>{const pl=G('yw.plan.v1',null);return pl&&pl.cue?h('p',{class:'cp-p',text:'🔗 '+pl.cue+' ← افتح جلسة'}):''})(),
      ...BL.map(blkEl),
      cur?h('button',{class:'go',on:{click:()=>openStep(cur,u&&!w.daily.includes(cur)&&cur!=='res'?u[0]:null)}},'▶ كمّل: '+CM.t):h('button',{class:'go',on:{click:()=>show('free')}},'▶ تمرين حر')));
    /* خطوات الوحدة الحالية */
    if(u){const st=u[6];root.append(h('div',{class:'sec-t'},h('h3',{text:'خطوات الوحدة'}),h('button',{on:{click:()=>show('res')}},'📺 مصادر الوحدة')),
      h('div',{class:'card trk-steps'},...st.map((k,j)=>{const dn=isDone(k,u[0]),cu=j===w.si,lk=!dn&&!cu,M=meta(k);
        return h('div',{class:'trk-s '+(dn?'dn':cu?'cur':'lk'),role:'button',on:{click:()=>{if(lk)return toast('خلّص الخطوة اللي قبلها الأول 🔒');openStep(k,u[0])}}},h('span',{class:'n',text:dn?'✓':lk?'🔒':String(j+1)}),h('div',{},h('b',{text:M.i+' '+M.t}),h('span',{text:dn?'خلصت':M.m+' د'})))})))}}
  /* الطريق لحد خط النهاية */
  if(w.units){const map=h('div',{class:'card trk-map'}),cu=w.finished?w.units.length:w.pi;
    const row=(i,state)=>{const u=w.units[i],n=u[6].filter(k=>isDone(k,u[0])).length;
      return h('div',{class:'trk-u '+state+(u[0].startsWith('f')?' fin':''),role:'button',on:{click:()=>{if(state==='lk')return toast('الوحدة دي بتتفتح لما تخلّص اللي قبلها 🔒');if(state==='cur')return;const k=u[6].find(x=>!isDone(x,u[0]))||u[6][0];openStep(k,u[0])}}},
        h('span',{class:'n',text:state==='dn'?'✓':u[0].startsWith('f')?'🏁':state==='lk'?'🔒':String(i+1)}),h('div',{},h('b',{text:(u[0].startsWith('f')?'':u[2]+' ')+u[3]}),h('span',{text:state==='dn'?'خلصت':state==='cur'?n+'/'+u[6].length+' خطوات':(u[0].startsWith('f')?u[4]:u[1]+' • '+u[6].length+' خطوات')})))};
    const done=[];for(let i=0;i<cu;i++)done.push(i);
    if(done.length>2){const d=h('details',{},h('summary',{text:'✓ خلّصت '+nU(done.length)}));done.forEach(i=>d.append(row(i,'dn')));map.append(d)}else done.forEach(i=>map.append(row(i,'dn')));
    if(!w.finished){map.append(row(cu,'cur'));const lastShown=Math.min(w.units.length-1,cu+3);for(let i=cu+1;i<=lastShown;i++)map.append(row(i,'lk'));
      if(lastShown<w.units.length-1){const rest=w.units.length-1-lastShown-1;if(rest>0)map.append(h('div',{class:'mute',style:'font-size:13px;padding:8px 4px 2px',text:'… و '+nU(rest)+' كمان'}));map.append(row(w.units.length-1,'lk'))}}
    root.append(h('div',{class:'sec-t'},h('h3',{text:'الطريق لخط النهاية'}),h('button',{on:{click:settings}},'الهدف والبداية')),map)}
  if(!t.intro)setTimeout(()=>{if(!document.querySelector('.modal'))intro(()=>{if(curR()==='today')show('today')})},300);
  else if(!g)setTimeout(()=>{if(!document.querySelector('.modal')&&!T().goalAsked){const t2=T();t2.goalAsked=today;saveT(t2);ywGoalSetup()}},300)};
function sig(){const w=where();return [w.pi,w.step,w.si,lvl(),w.daily.join(','),(goal()||{}).k].join('|')}
setInterval(()=>{if(document.hidden||curR()!=='today'||document.querySelector('.modal'))return;if(sig()!==homeSig)show('today')},2000);

/* ---------- الهدف ونقطة البداية ---------- */
function settings(){const t=T(),s=startIdx(),g=goal();const ov=h('div',{class:'modal'}),c=h('div',{class:'card',style:'max-width:440px;width:100%'});ov.append(c);document.body.append(ov);
  c.append(h('h2',{text:'الهدف ونقطة البداية'}),
    h('button',{class:'btn',style:'display:block;width:100%;margin:6px 0',on:{click:()=>{ov.remove();ywGoalSetup()}}},'🎯 غيّر الهدف أو المدة'),
    g?h('button',{class:'btn ghost',style:'display:block;width:100%;margin:6px 0',on:{click:()=>{const t=T();t.goal.focus=!t.goal.focus;saveT(t);ov.remove();show('today')}}},g.focus?'🧭 رجّع المسار الكامل (كل الوحدات)':'🎯 مسار مركّز على هدفي بس'):'',
    h('p',{class:'mute',style:'margin-top:10px',text:'بتبدأ من الوحدة '+((s||0)+1)+' ('+UNITS[s||0][1]+'). اللي خلصته مش هيضيع.'}),
    ...['A1','A2','B1','B2','C1'].map(L=>h('button',{class:'btn'+(UNITS[s||0][1]===L?'':' ghost'),style:'display:block;width:100%;margin:6px 0',on:{click:()=>{t.start=LVSTART[L];saveT(t);ov.remove();show('today')}}},'ابدأ من مستوى '+L)),
    h('button',{class:'btn ghost',style:'display:block;width:100%;margin:6px 0',on:{click:()=>{ov.remove();delete t.start;t.waitPl=Date.now();saveT(t);try{openPlacement()}catch(e){}}}},'🧭 أعيد اختبار المستوى'),
    h('button',{class:'btn ghost',style:'width:100%',on:{click:()=>ov.remove()}},'إلغاء'))}
window.ywTrackSettings=settings;

/* ---------- كلمات المجال: 10 كلمات بمعنى ومثال، وتتضاف للمراجعة ---------- */

/* وسم مستوى (A1..C1) لكل درس حسب أول وحدة بتدرّسه */
try{(typeof LESSONS!=="undefined"?LESSONS:[]).forEach(L=>{if(L.lv)return;const u=UNITS.find(x=>(x[6]||[]).includes('les:'+L.id));if(u)L.lv=u[1]})}catch(e){}
window.viewVoc=function(m){const root=h('div');m.append(root);const set=ywDeep('voc')||'sales',L=VOC[set]||VOC.sales;
  const have=()=>new Set((safe(()=>srs)||[]).map(c=>String(c.front).toLowerCase()));
  const draw=()=>{const hv=have(),all=L.every(w=>hv.has(w[0].toLowerCase()));root.replaceChildren(h('div',{class:'card'},h('h2',{text:'🔤 '+meta('voc:'+set).t}),h('p',{class:'mute',text:'اسمع كل كلمة وقول المثال بصوتك. لما تضيفهم هيرجعولك في المراجعة في مواعيدهم.'}),
    ...L.map(([e,a,ex])=>h('div',{class:'mist'},h('div',{class:'row',style:'justify-content:space-between;align-items:center'},h('b',{class:'en',text:e}),h('button',{class:'iconbtn sm',on:{click:()=>ttsSay(ex,0.9)}},'🔊')),h('div',{text:a}),h('div',{class:'en mute',style:'font-size:13px',text:ex}))),
    all?h('div',{class:'mist',style:'border-inline-start:4px solid var(--brand)',text:'✅ الكلمات دي في مراجعتك'}):h('button',{class:'btn',style:'width:100%;margin-top:8px',on:{click:async function(){this.disabled=true;try{await addCards(L.map(([e,a,ex])=>({kind:'vocab',front:e,back:a,note_ar:'',note_en:ex})))}catch(er){}draw()}}},'➕ ضيف الـ10 للمراجعة')))};
  draw()};
})();
