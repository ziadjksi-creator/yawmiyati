/* يومياتي — الدروس: منهج منظّم (شرح بالعربي ← أمثلة بصوت ← تدريب ← إتقان ← الدرس اللي بعده) */
const LESSONS=[
{id:'tobe',t:'am / is / are',ic:'🧍',
 ar:['في العربي بنقول "أنا مهندس" من غير فعل. في الإنجليزي لازم فعل: I am / he is / they are.','I → am  •  he / she / it → is  •  you / we / they → are','النفي: حط not بعده (is not = isn\'t). السؤال: اقلب الفعل قدّام: Is he a teacher?'],
 ex:[['I am a manager.','أنا مدير.'],['She is at work.','هي في الشغل.'],['They are not late.','هم مش متأخرين.'],['Are you ready?','إنت جاهز؟']],
 q:[['m','She ___ a teacher.',['is','are','am'],0],['m','We ___ in the warehouse.',['is','am','are'],2],['m','___ he your boss?',['Is','Are','Am'],0],['f','I ___ tired today.',['am']],['o','هو مش في المكتب','He is not in the office'],['t','أنا في الشغل',['i am at work','i am working','i am at the office']]]},
{id:'art',t:'a / an / the',ic:'📎',
 ar:['a / an = واحد (أي حاجة، أول مرة نذكرها). an قبل صوت متحرك: an apple, an hour.','the = المعروف (اللي إنت وأنا عارفينه): Close the door.','مفيش a مع الجمع: I like apples (مش a apples).'],
 ex:[['I have a car.','عندي عربية.'],['She eats an apple.','هي بتاكل تفاحة.'],['Open the box.','افتح الصندوق (المعروف).'],['He is an engineer.','هو مهندس.']],
 q:[['m','I need ___ umbrella.',['a','an','the'],1],['m','He is ___ good driver.',['a','an','—'],0],['m','Please send ___ report I asked for.',['a','an','the'],2],['f','She works at ___ office downtown.',['an']],['o','عندي سؤال','I have a question'],['t','هو بياكل تفاحة',['he eats an apple','he is eating an apple']]]},
{id:'plural',t:'الجمع + this / that',ic:'📦',
 ar:['الجمع العادي: + s (box → boxes، city → cities). شاذ: man→men, child→children, person→people.','this/that للمفرد، these/those للجمع. this/these قريب، that/those بعيد.'],
 ex:[['two boxes','صندوقين'],['three children','تلات أطفال'],['This is my phone.','دا موبايلي.'],['Those are old files.','دول ملفات قديمة.']],
 q:[['m','one man, two ___',['mans','men','manes'],1],['m','___ are my keys (قريبة).',['This','That','These'],2],['m','Five ___ are in the store.',['box','boxes','boxs'],1],['f','one child, three ___',['children']],['o','دول عملائنا','Those are our customers'],['t','دا مكتبي',['this is my office','this is my desk']]]},
{id:'pres',t:'المضارع البسيط',ic:'🔁',
 ar:['للعادات والحقايق: I work, you work, they work. مع he/she/it زوّد s: he works.','النفي: don\'t / doesn\'t + فعل عادي (he doesn\'t work). السؤال: Do / Does + فاعل + فعل (Does he work?).','بعد does/doesn\'t الفعل يرجع عادي من غير s!'],
 ex:[['I start at nine.','ببدأ الساعة تسعة.'],['She works in sales.','هي بتشتغل في المبيعات.'],['He doesn\'t drink coffee.','هو مبيشربش قهوة.'],['Do you live here?','إنت ساكن هنا؟']],
 q:[['m','He ___ at 8 every day.',['start','starts','starting'],1],['m','She doesn\'t ___ tea.',['drinks','drink','drinking'],1],['m','___ they work on Friday?',['Do','Does','Are'],0],['f','My brother ___ (work) in Cairo.',['works']],['o','هي مبتشتغلش يوم الجمعة','She doesn\'t work on Friday'],['t','إنت بتشتغل فين',['where do you work']]]},
{id:'can',t:'can / must / should',ic:'💪',
 ar:['can = أقدر. must = لازم. should = المفروض/نصيحة. بعدهم الفعل عادي من غير to ومن غير s.','النفي: can\'t / mustn\'t (ممنوع) / shouldn\'t. السؤال: Can I…? Could you…? (أكتر تهذيب).'],
 ex:[['I can speak English.','بعرف أتكلم إنجليزي.'],['You must wear a helmet.','لازم تلبس خوذة.'],['You should rest.','المفروض ترتاح.'],['Could you help me?','ممكن تساعدني؟']],
 q:[['m','She can ___ three languages.',['speaks','speak','to speak'],1],['m','You ___ park here. (ممنوع)',['mustn\'t','don\'t must','can'],0],['m','___ you send me the file, please?',['Could','Do','Must'],0],['f','You should ___ more water. (drink)',['drink']],['o','أقدر أساعدك','I can help you'],['t','لازم نبدأ دلوقتي',['we must start now','we have to start now','we must begin now']]]},
{id:'past',t:'الماضي البسيط',ic:'⏪',
 ar:['العادي: + ed (work → worked). الشاذ لازم تحفظه: go→went, have→had, see→saw, buy→bought, send→sent, make→made.','النفي والسؤال بـ did + الفعل عادي: I didn\'t go. Did you go? (مفيش ed بعد did).'],
 ex:[['I worked late yesterday.','اشتغلت متأخر امبارح.'],['She went to the bank.','هي راحت البنك.'],['We didn\'t see the manager.','معرفناش نشوف المدير.'],['Did you send the email?','بعتّ الإيميل؟']],
 q:[['m','Yesterday I ___ to the supplier.',['go','went','gone'],1],['m','She ___ the report last week.',['sended','sent','send'],1],['m','Did he ___ the invoice?',['received','receive','receives'],1],['f','We ___ (buy) new boxes.',['bought']],['o','أنا مروحتش الشغل امبارح','I didn\'t go to work yesterday'],['t','هو بعت الفاتورة',['he sent the invoice']]]},
{id:'cont',t:'المضارع المستمر',ic:'⏳',
 ar:['اللي بيحصل دلوقتي: am/is/are + فعل+ing. I am working. She is talking.','النفي: is not working. السؤال: Are you working?','مع الأفعال الثابتة (know, like, want) منستخدمش ing.'],
 ex:[['I am writing an email.','أنا بكتب إيميل.'],['He is talking to a client.','هو بيكلم عميل.'],['They are not working today.','هم مش بيشتغلوا النهاردة.'],['Are you listening?','إنت سامعني؟']],
 q:[['m','She is ___ a report now.',['write','writing','writes'],1],['m','They ___ in a meeting right now.',['is','are','am'],1],['m','I ___ want tea. (ثابت)',['am not','don\'t','not'],1],['f','He is ___ (run) late.',['running']],['o','إحنا بنستنى الشحنة','We are waiting for the shipment'],['t','هي بتشتغل دلوقتي',['she is working now','she is working right now']]]},
{id:'there',t:'there is / are + some / any',ic:'📍',
 ar:['there is + مفرد (في…) / there are + جمع. النفي: there isn\'t / there aren\'t. السؤال: Is there…? Are there…?','some في الإثبات، any في النفي والسؤال: There are some boxes. There aren\'t any boxes.'],
 ex:[['There is a problem.','في مشكلة.'],['There are two exits.','في مخرجين.'],['There isn\'t any sugar.','مفيش سكر.'],['Is there a bank near here?','في بنك قريب؟']],
 q:[['m','There ___ three boxes.',['is','are','be'],1],['m','There isn\'t ___ milk.',['some','any','a'],1],['m','___ there any stock left?',['Is','Are','Do'],0],['f','There ___ a meeting today.',['is']],['o','مفيش مشاكل','There aren\'t any problems'],['t','في شحنة جديدة',['there is a new shipment','there is a new delivery']]]},
{id:'prep',t:'in / on / at',ic:'🧭',
 ar:['الزمن: at + ساعة (at 5) • on + يوم/تاريخ (on Monday) • in + شهر/سنة/جزء اليوم (in May, in the morning).','المكان: at نقطة (at the door) • on فوق سطح (on the table) • in جوه (in the box).'],
 ex:[['at 9 o\'clock','الساعة 9'],['on Sunday','يوم الأحد'],['in December','في ديسمبر'],['The file is on the desk.','الملف على المكتب.']],
 q:[['m','The meeting is ___ 3 pm.',['in','on','at'],2],['m','See you ___ Monday.',['in','on','at'],1],['m','I was born ___ 1995.',['in','on','at'],0],['f','The keys are ___ the drawer.',['in']],['o','الاجتماع يوم الخميس','The meeting is on Thursday'],['t','أنا في المخزن',['i am in the warehouse','i am at the warehouse']]]},
{id:'future',t:'will / going to',ic:'🔮',
 ar:['will = قرار لحظي أو وعد: I\'ll call you. going to = خطة أو حاجة باينة: I\'m going to travel next week.','بعد will الفعل عادي. النفي: won\'t. السؤال: Will you…?'],
 ex:[['I will help you.','هساعدك.'],['She is going to start a new job.','هي هتبدأ شغل جديد.'],['We won\'t be late.','مش هنتأخر.'],['Will you call me?','هتكلمني؟']],
 q:[['m','Phone is ringing. I ___ answer it!',['will','am going','do'],0],['m','We ___ travel next month. (خطة)',['will','are going to','go'],1],['m','He ___ be late. (مش هيتأخر)',['won\'t','doesn\'t','isn\'t'],0],['f','I ___ send it tomorrow. (will)',['will']],['o','هنبدأ بكرة','We will start tomorrow'],['t','هي هتسافر الأسبوع الجاي',['she is going to travel next week','she will travel next week']]]},
{id:'comp',t:'المقارنة',ic:'⚖️',
 ar:['كلمة قصيرة: + er / the + est (big → bigger → the biggest). طويلة: more / the most (expensive → more expensive → the most expensive).','شاذ: good→better→best, bad→worse→worst. نستخدم than: taller than me.'],
 ex:[['This box is bigger than that one.','الصندوق دا أكبر من داك.'],['It is more expensive.','هو أغلى.'],['She is the best.','هي الأفضل.'],['Today is worse than yesterday.','النهاردة أسوأ من امبارح.']],
 q:[['m','I am ___ than my brother.',['tall','taller','tallest'],1],['m','This price is ___ expensive than that.',['most','more','very'],1],['m','He is the ___ player.',['good','better','best'],2],['f','Today is ___ than yesterday. (bad)',['worse']],['o','هي أسرع مني','She is faster than me'],['t','دا أحسن سعر',['this is the best price']]]},
{id:'perfect',t:'have + done (المضارع التام)',ic:'✅',
 ar:['have/has + التصريف التالت (V3): I have finished. She has gone. للحاجة اللي حصلت وليها أثر دلوقتي أو "لحد دلوقتي".','for + مدة (for 3 years) • since + نقطة بداية (since 2019).','ممنوع مع وقت منتهي: ❌ I have seen him yesterday → ✅ I saw him yesterday.'],
 ex:[['I have finished the report.','خلّصت التقرير.'],['She has worked here since 2020.','هي بتشتغل هنا من 2020.'],['We have lived here for 5 years.','ساكنين هنا بقالنا 5 سنين.'],['Have you ever been to Dubai?','رحت دبي قبل كده؟']],
 q:[['m','I have worked here ___ 2019.',['for','since','from'],1],['m','We have lived here ___ five years.',['for','since','in'],0],['m','She ___ already sent it.',['have','has','is'],1],['f','He has ___ (go) home.',['gone']],['o','أنا خلّصت الشغل','I have finished the work'],['t','هو اشتغل هنا من سنتين',['he has worked here for two years']]]}
];
const _lk='yw.lessons.v1';
const lessonState=()=>LS.get(_lk,{});

/* تصحيح الترجمة: ok / near (قريب: أدوات أو غلطة حرف) / bad */
const _strip=s=>_norm(s).replace(/\b(a|an|the)\b/g,'').replace(/\s+/g,' ').trim();
const _lev=(a,b)=>{const m=a.length,n=b.length;if(Math.abs(m-n)>1)return 9;const d=Array.from({length:m+1},(_,i)=>[i]);for(let j=1;j<=n;j++)d[0][j]=j;for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n]};
window.ywGradeT=function(v,ans){const n=_norm(v);if(ans.some(a=>_norm(a)===n))return{r:'ok'};
  const hit=ans.find(a=>_strip(a)===_strip(v)||(n.length>6&&_lev(_norm(a),n)<=1));return hit?{r:'near',say:hit}:{r:'bad'}};

/* «⚠️ فيه غلط؟»: بلاغ محلي (درس + رقم سؤال + ملاحظة) بيتصدّر مع الباكأب (مفتاح yw.reports.v1) */
window.ywReport=function(q){let li=-1,qi=-1;LESSONS.forEach((L,i)=>{const k=L.q.indexOf(q);if(k>=0){li=i;qi=k}});
  const ov=h('div',{class:'modal'}),ta=h('textarea',{placeholder:'إيه الغلط؟ (اختياري)',style:'width:100%;min-height:80px;padding:10px;border-radius:12px;border:1px solid var(--line)'});
  const close=()=>ov.remove();
  ov.append(h('div',{class:'card',style:'max-width:420px;width:100%'},h('h3',{text:'⚠️ بلّغ عن غلط في السؤال'}),h('div',{class:'mist en',text:String(q[1]||'')}),ta,h('div',{class:'row',style:'margin-top:10px'},
    h('button',{class:'btn',on:{click:()=>{let R=[];try{R=JSON.parse(localStorage.getItem('yw.reports.v1')||'[]')}catch(e){}R.push({lesson:li>=0?LESSONS[li].id:null,q:qi,prompt:String(q[1]||'').slice(0,120),note:ta.value.trim().slice(0,400),date:today,v:(window.__ver||'')});try{localStorage.setItem('yw.reports.v1',JSON.stringify(R.slice(-300)))}catch(e){}close();toast('اتسجّل البلاغ ✓ — هيتصدّر مع الباكأب')}}},'سجّل البلاغ'),
    h('button',{class:'btn ghost',on:{click:close}},'إلغاء'))));document.body.append(ov)};
const lessonDone=i=>(lessonState()[LESSONS[i].id]||{}).best>=5;
const lessonOpen=i=>i===0||lessonDone(i-1)||!!(lessonState()[LESSONS[i].id])||(typeof pathKnown==='function'&&(()=>{const k=pathKnown();return LESSONS.slice(0,i).every((L,j)=>lessonDone(j)||k.has(L.id))})());
const _norm=s=>String(s).toLowerCase().replace(/[’']/g,"'").replace(/[.,!?;:]/g,'').replace(/\bi'm\b/g,'i am').replace(/\bhe's\b/g,'he is').replace(/\bshe's\b/g,'she is').replace(/\bit's\b/g,'it is').replace(/\bwe're\b/g,'we are').replace(/\bthey're\b/g,'they are').replace(/\byou're\b/g,'you are').replace(/\bdon't\b/g,'do not').replace(/\bdoesn't\b/g,'does not').replace(/\bdidn't\b/g,'did not').replace(/\bisn't\b/g,'is not').replace(/\baren't\b/g,'are not').replace(/\bwon't\b/g,'will not').replace(/\bi'll\b/g,'i will').replace(/\bcan't\b|\bcant\b|\bcan not\b/g,'cannot').replace(/\b(could|would|should|has|have|had|was|were|must)n'?t\b/g,'$1 not').replace(/\bim\b|\bi m\b/g,'i am').replace(/\bdont\b/g,'do not').replace(/\bdoesnt\b/g,'does not').replace(/\bdidnt\b/g,'did not').replace(/\bisnt\b/g,'is not').replace(/\barent\b/g,'are not').replace(/\bwont\b/g,'will not').replace(/\b(we|they|you|he|she|it)'ll\b/g,'$1 will').replace(/\bi'd\b/g,'i would').replace(/\b(we|they|you)'ve\b/g,'$1 have').replace(/\bi've\b/g,'i have').replace(/\bthats\b|\bthat's\b/g,'that is').replace(/\s+/g,' ').trim();
function viewLessons(m){
  const root=h('div');m.append(root);
  const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  function menu(){
    if(window.__trackOn){root.replaceChildren(h('div',{class:'card'},h('h2',{text:'📘 الدروس جوه المسار'}),h('p',{class:'mute',text:'الدروس بقت خطوات جوه «مساري» بالترتيب، عشان يبقى فيه طريق واحد بس.'}),h('button',{class:'btn',on:{click:()=>show('today')}},'🗺 روح للمسار')));return}
    const st=lessonState(),done=LESSONS.filter((_,i)=>lessonDone(i)).length;
    root.replaceChildren(h('div',{class:'card hero2'},h('h2',{text:'📘 الدروس — منهج من الصفر لحد الشغل'}),h('p',{class:'mute',text:'كل درس: شرح بالعربي ← أمثلة بالصوت ← 6 تمارين. لازم 5/6 عشان تتقن الدرس وتفتح اللي بعده. أخطاءك بتروح لمراجعتك تلقائي.'}),h('div',{class:'bar'},h('i',{style:'width:'+Math.round(done/LESSONS.length*100)+'%'})),h('div',{class:'mute',text:done+' من '+LESSONS.length+' دروس متقنة'})),
      ...(()=>{const lvOf=(L,i)=>L.lv||(i<12?'A1–A2':'B1'),groups=[];LESSONS.forEach((L,i)=>{const g=lvOf(L,i);let G=groups.find(x=>x.g===g);if(!G){G={g,items:[]};groups.push(G)}G.items.push(i)});
        const NAME={'A1–A2':'الأساسيات (A1–A2)','B1':'متوسط وإنجليزي الشغل (B1)','B2':'فوق المتوسط (B2)','C1':'احترافي (C1)'};
        return groups.map(G=>{const dn=G.items.filter(i=>lessonDone(i)).length;return h('section',{class:'hub-sec'},h('h3',{text:(NAME[G.g]||G.g)+' • '+dn+'/'+G.items.length}),h('div',{class:'glist'},...G.items.map(i=>{const L=LESSONS[i],s=st[L.id],open=lessonOpen(i),ok=s&&s.best>=5;
          return h('button',{class:'grow',style:open?'':'opacity:.55',on:{click:()=>{if(!open)return toast('خلّص الدرس اللي قبله بـ 5/6 الأول 🔒');lesson(i)}}},h('span',{class:'gi',text:L.ic}),h('span',{class:'gt'},h('b',{dir:'rtl',style:'text-align:start;unicode-bidi:isolate',text:(i+1)+'. '+L.t}),h('span',{text:s?'أحسن نتيجة '+s.best+'/6':(open?'جاهز':'مقفول')})),h('span',{class:'gs '+(ok?'ok':open&&!s?'hot':''),text:ok?'✓ متقن':s?s.best+'/6':open?'ابدأ':'🔒'}))})))})})(),
      done>=2?h('button',{class:'btn',style:'width:100%;margin-top:6px',on:{click:()=>mixed()}},'🔀 مراجعة شاملة على اللي اتقنته'):'')}
  function lesson(i){
    const L=LESSONS[i];
    const fade=i>=10,arP=L.ar.map(x=>h('p',{style:'line-height:1.9',text:x}));root.replaceChildren(h('div',{class:'card'},h('h2',{dir:'rtl',text:L.ic+' '+L.t}),fade?h('details',{style:'margin:6px 0'},h('summary',{style:'cursor:pointer;font-weight:700',text:'📖 الشرح بالعربي (اختياري — حاول تفهم من الأمثلة الأول)'}),...arP):h('div',{},...arP),h('b',{text:'أمثلة (دوس 🔊):'}),
      ...L.ex.map(([e,a])=>h('div',{class:'row',style:'justify-content:space-between;gap:8px;margin:8px 0;align-items:center'},h('div',{},h('div',{class:'en',style:'font-weight:700',text:e}),fade?h('details',{},h('summary',{class:'mute',style:'font-size:12px;cursor:pointer',text:'ترجمة'}),h('div',{class:'mute',style:'font-size:13px',text:a})):h('div',{class:'mute',style:'font-size:13px',text:a})),h('button',{class:'btn ghost',on:{click:()=>ttsSay(e)}},'🔊')))),
      h('div',{class:'row',style:'margin-top:10px'},h('button',{class:'btn',on:{click:()=>sayStage(i)}},'🎤 قولها بصوتك ←'),h('button',{class:'btn ghost',on:{click:back}},window.__trackOn?'← المسار':'← الدروس')))}
  const back=()=>{if(window.__trackOn)show('today');else menu()};
  /* الخطوة التانية في الحلقة: تقول الأمثلة بصوتك قبل التمارين */
  function sayStage(i){const L=LESSONS[i],ex=L.ex.slice(0,2);let k=0;
    const one=()=>{if(k>=ex.length)return ready();const [e,a]=ex[k],box=h('div'),fb=h('div');
      root.replaceChildren(h('div',{class:'card'},h('div',{class:'row',style:'justify-content:space-between'},h('span',{class:'pill',text:'🎤 قولها بصوتك'}),h('span',{class:'pill',text:'\u2066'+(k+1)+' / '+ex.length+'\u2069'})),
        h('h3',{class:'en',style:'margin:12px 0 4px',text:e}),h('div',{class:'mute',text:a}),h('button',{class:'btn ghost',style:'margin:8px 0',on:{click:()=>ttsSay(e,0.9)}},'🔊 اسمعها الأول'),box,fb,
        h('button',{class:'btn ghost',style:'margin-top:10px;font-size:13px',on:{click:()=>quiz(i,L.q.slice(),false)}},'تخطّي للتمارين')));
      ywSayBox(box,'🎤 قولها أو اكتبها',(v,sec,typed)=>{const r=ywJudgeSay(e,v,typed),good=r.good;box.querySelectorAll('button,textarea').forEach(x=>x.disabled=true);
        fb.replaceChildren(h('div',{class:'mist',style:'margin-top:10px;border-inline-start:4px solid '+(good?'#16a34a':'#dc2626')},h('b',{text:r.label+(!good&&!r.lint.length&&r.miss.length?' — ناقصك: ':'')}),!good&&!r.lint.length&&r.miss.length?h('span',{class:'en',text:' '+r.miss.join(', ')}):'',r.fixed?h('div',{class:'en',style:'margin-top:4px',text:'✏️ '+r.fixed}):''),
          h('div',{class:'row',style:'margin-top:8px'},!good?h('button',{class:'btn ghost',on:{click:one}},'↺ قولها تاني'):'',h('button',{class:'btn',on:{click:()=>{k++;one()}}},'التالي')));
        if(good){try{window.haptic&&haptic(15)}catch(e){}}},{okText:'اتأكد'})};
    const ready=()=>root.replaceChildren(h('div',{class:'card'},h('h2',{text:'🎯 دلوقتي اتمرن'}),h('p',{class:'mute',text:'6 أسئلة على نفس القاعدة. لو غلطت هتعرف ليه، والغلطة هترجعلك في المراجعة.'}),h('button',{class:'btn',on:{click:()=>quiz(i,L.q.slice(),false)}},'▶ ابدأ التمارين')));
    one()}
  function mixed(){const pool=[];LESSONS.forEach((L,i)=>{if(lessonDone(i))pool.push(...sh(L.q).slice(0,2))});quiz(-1,sh(pool).slice(0,10),true)}
  function quiz(li,Q,isMix){
    let k=0,ok=0,retry=false;const wrong=[];
    const next=ok1=>{if(ok1&&!retry)ok++;retry=false;k++;draw()};
    function draw(){
      if(k>=Q.length)return fin();
      const q=Q[k],type=q[0],head=h('div',{class:'row',style:'justify-content:space-between'},h('span',{class:'pill',text:'\u2066'+(k+1)+' / '+Q.length+'\u2069'}),h('span',{class:'pill',text:'✓ '+ok}),h('button',{class:'btn ghost',title:'بلّغ عن غلط في السؤال','aria-label':'فيه غلط؟',style:'font-size:12px;padding:4px 10px',on:{click:()=>ywReport(q)}},'⚠️ فيه غلط؟'));
      const card=h('div',{class:'card'},head);root.replaceChildren(card);
      const miss=(ans)=>{wrong.push({q:q,ans});};
      const feedback=(good,right,near)=>{const why=window.ywWhy?ywWhy(q):'';card.append(h('div',{class:'mist',style:'margin-top:10px;border-inline-start:4px solid '+(good?'#16a34a':near?'#d97706':'#dc2626')},h('b',{class:good?'':'en',text:good?'✓ صح!':near?'≈ قريب جدًا — كنت تقصد: '+near:'✗ الصح: '+right}),!good&&why?h('div',{style:'margin-top:4px',text:'💡 لأن '+why}):''),h('div',{class:'row',style:'margin-top:8px'},!good&&!retry?h('button',{class:'btn',on:{click:()=>{retry=true;draw()}}},'↺ جرّب تاني'):'',h('button',{class:(!good&&!retry)?'btn ghost':'btn',on:{click:()=>{clearTimeout(auto);next(good)}}},k+1>=Q.length?'النتيجة':'التالي')));
        if(!good&&!retry)miss(right);if(good&&window.Cat)Cat.react('ok');
        /* صح → كمّل لوحدك بعد ~1 ثانية (الزرار يفضل متاح) */
        let auto=null;if(good&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches&&false)){auto=setTimeout(()=>{if(card.isConnected)next(good)},1000)}};
      if(type==='m'){const opts=q[2].map((o,idx)=>({o,idx}));card.append(h('h3',{class:'en',style:'margin:12px 0',text:q[1]}),...sh(opts).map(({o,idx})=>h('button',{class:'btn ghost en',style:'display:block;width:100%;margin:6px 0',on:{click:function(){card.querySelectorAll('button.btn.ghost').forEach(b=>b.disabled=true);this.classList.add((idx===q[3])?'good':'bad');feedback(idx===q[3],q[2][q[3]])}}},o)))}
      else if(type==='f'||type==='t'){const inp=h('input',{class:'en',style:'width:100%;padding:12px;font-size:17px;border-radius:12px;border:1px solid var(--line);direction:ltr',placeholder:'اكتب هنا',autocapitalize:'off',autocomplete:'off',spellcheck:'false'});
        const sub=h('button',{class:'btn',style:'margin-top:8px',on:{click:function(){const v=_norm(inp.value);if(!v)return;const g=ywGradeT(inp.value,q[2]),good=g.r==='ok';inp.disabled=true;this.remove();feedback(good,q[2][0],g.r==='near'?g.say:null)}}},'تأكيد');
        card.append(h('h3',{class:type==='f'?'en':'',style:'margin:12px 0',text:type==='f'?q[1]:'اكتب بالإنجليزي: '+q[1]}),inp,sub);inp.addEventListener('keydown',e=>{if(e.key==='Enter')sub.click()});setTimeout(()=>{try{inp.focus()}catch(e){}},200)}
      else if(type==='o'){const words=q[2].split(' '),pick=[],bank=h('div',{class:'row',style:'flex-wrap:wrap;gap:8px;margin:10px 0'}),line=h('div',{class:'en',style:'min-height:48px;padding:10px;border:2px dashed var(--line);border-radius:12px;direction:ltr;display:flex;flex-wrap:wrap;gap:6px'});
        const bbtn=[];
        const chk=h('button',{class:'btn',style:'margin-top:8px',disabled:'disabled',on:{click:function(){const good=_norm(pick.map(x=>x.w).join(' '))===_norm(q[2]);bbtn.forEach(b=>b.disabled=true);line.querySelectorAll('button').forEach(b=>b.disabled=true);this.remove();feedback(good,q[2])}}},'تأكيد');
        const sync=()=>{line.replaceChildren(...pick.map((x,ix)=>h('button',{class:'btn ghost en',on:{click:()=>{bbtn[x.bi].disabled=false;pick.splice(ix,1);sync()}}},x.w)));chk.disabled=pick.length!==words.length};
        sh(words.map((w,bi)=>({w,bi}))).forEach(o=>{const b=h('button',{class:'btn ghost en',on:{click:()=>{b.disabled=true;pick.push({w:o.w,bi:bbtn.indexOf(b)});sync()}}},o.w);bbtn.push(b);bank.append(b)});
        card.append(h('h3',{style:'margin:12px 0',text:'رتّب الجملة: '+q[1]}),line,bank,chk)}
    }
    function fin(){
      const need=isMix?0:5,pass=ok>=need;
      let newly=false;if(li>=0){const s=lessonState(),id=LESSONS[li].id,o=s[id]||{best:0,runs:0};newly=(o.best||0)<5&&ok>=5;o.best=Math.max(o.best,ok);o.runs++;o.last=today;s[id]=o;LS.set(_lk,s);if(newly&&window.ywEcho)ywEcho.schedule(id)}
      LS.set('yw.pxp',(Number(LS.get('yw.pxp',0))||0)+ok*6+(pass&&!isMix?20:0));
      const box=h('div',{class:'card'},h('h2',{text:(pass?'🎉 ':'💪 ')+'\u2066'+ok+' / '+Q.length+'\u2069'}),h('p',{class:'mute',text:isMix?'مراجعة تمام. XP اتضافت.':pass?'اتقنت الدرس! الدرس اللي بعده اتفتح 🔓':'محتاج '+need+'/6 عشان تتقن الدرس. اقرا الشرح تاني وجرّب.'}));
      if(window.Cat&&pass&&!isMix)Cat.react('cheer');
      if(newly)box.append(h('div',{class:'mist',style:'border-inline-start:4px solid var(--brand)',text:'🔁 الدرس ده هيرجعلك في رجعة سريعة بكرة، وبعد 3 أيام، وبعد أسبوع — عشان يثبت.'}));
      if(wrong.length){const cards=wrong.map(w=>{const q=w.q,why=window.ywWhy?ywWhy(q):'';return q[0]==='m'||q[0]==='f'?{kind:'vocab',front:(q[1]).replace('___','…'),back:String(w.ans),note_ar:why,note_en:''}:{kind:'vocab',front:q[1],back:String(w.ans),note_ar:why,note_en:''}});
        box.append(h('b',{text:'غلطاتك:'}),...wrong.map(w=>h('div',{class:'mist'},(w.q[0]==='m'||w.q[0]==='f'?en(w.q[1]):h('div',{text:(w.q[0]==='o'?'رتّب: ':'ترجم: ')+w.q[1]})),h('div',{},h('span',{class:'mute',text:'الصح: '}),en(String(w.ans))),window.ywWhy&&ywWhy(w.q)?h('div',{class:'mute',style:'font-size:13px',text:'💡 '+ywWhy(w.q)}):'')));
        try{addCards(cards).then(n=>{if(n)box.append(h('p',{class:'mute',text:'✓ اتضاف '+n+' للمراجعة'}))})}catch(e){}}
      box.append(h('div',{class:'row',style:'margin-top:10px'},li>=0?h('button',{class:'btn ghost',on:{click:()=>lesson(li)}},'↺ أعيد'):'',window.__trackOn?(pass?h('button',{class:'btn',on:{click:()=>{if(window.ywTrack&&ywTrack.goNext)ywTrack.goNext();else show('today')}}},'كمّل المسار ◀'):h('button',{class:'btn ghost',on:{click:()=>show('today')}},'← المسار')):(pass&&li>=0&&li+1<LESSONS.length?h('button',{class:'btn',on:{click:()=>lesson(li+1)}},'الدرس اللي بعده ▶'):''),window.__trackOn?'':h('button',{class:'btn ghost',on:{click:menu}},'← الدروس')));
      root.replaceChildren(box)}
    draw()}
  function echo(id){const li=LESSONS.findIndex(L=>L.id===id);if(li<0)return show('today');const L=LESSONS[li],Q=sh(L.q).slice(0,3);let k=0,ok=0;const miss=[];
    const step=()=>{if(k<Q.length){const q=Q[k];quizOne(q,good=>{if(good)ok++;else miss.push(q);k++;step()});return}
      const e=L.ex[Math.floor(Math.random()*L.ex.length)],box=h('div'),fb=h('div');
      root.replaceChildren(h('div',{class:'card'},h('span',{class:'pill',text:'🔁 رجعة سريعة • قولها بصوتك'}),h('h3',{class:'en',style:'margin:12px 0 4px',text:e[0]}),h('div',{class:'mute',text:e[1]}),box,fb));
      ywSayBox(box,'🎤 قولها',(v,sec,typed)=>{const r=ywJudgeSay(e[0],v,typed);if(r.good)ok++;fin(r)},{okText:'اتأكد'})};
    const fin=r=>{const pass=ok>=3,o=ywEcho.result(id,pass),left=o.due?('الرجعة الجاية: '+o.due):'خلاص — الدرس ده ثبت 💪';if(pass&&window.Cat)Cat.react('cheer');
      root.replaceChildren(h('div',{class:'card'},h('h2',{text:(pass?'✅ ':'🟡 ')+ok+' / 4'}),h('p',{class:'mute',text:pass?'فاكره كويس. '+left:'محتاج تثبيت — هيرجعلك بكرة تاني.'}),
        ...miss.map(q=>h('div',{class:'mist'},h('div',{class:'en',text:q[1]}),h('div',{},h('span',{class:'mute',text:'الصح: '}),h('b',{class:'en',text:String(q[0]==='m'?q[2][q[3]]:Array.isArray(q[2])?q[2][0]:q[2])})),window.ywWhy&&ywWhy(q)?h('div',{class:'mute',style:'font-size:13px',text:'💡 '+ywWhy(q)}):'')),
        h('button',{class:'btn',style:'margin-top:8px',on:{click:()=>{if(window.ywTrack&&ywTrack.goNext)ywTrack.goNext();else show('today')}}},'كمّل ◀')))};
    step()}
  /* سؤال واحد بنفس شكل التمارين (للرجعة) */
  function quizOne(q,done){const card=h('div',{class:'card'},h('span',{class:'pill',text:'🔁 رجعة سريعة'}));root.replaceChildren(card);
    const fb=good=>{const why=window.ywWhy?ywWhy(q):'',right=q[0]==='m'?q[2][q[3]]:Array.isArray(q[2])?q[2][0]:q[2];card.append(h('div',{class:'mist',style:'margin-top:10px;border-inline-start:4px solid '+(good?'#16a34a':'#dc2626')},h('b',{class:good?'':'en',text:good?'✅ صح!':'❌ الصح: '+right}),!good&&why?h('div',{style:'margin-top:4px',text:'💡 لأن '+why}):''),h('button',{class:'btn',style:'margin-top:8px',on:{click:()=>done(good)}},'التالي'))};
    if(q[0]==='m'){card.append(h('h3',{class:'en',style:'margin:12px 0',text:q[1]}),...sh(q[2].map((o,idx)=>({o,idx}))).map(({o,idx})=>h('button',{class:'btn ghost en',style:'display:block;width:100%;margin:6px 0',on:{click:function(){card.querySelectorAll('button.btn.ghost').forEach(b=>b.disabled=true);this.classList.add(idx===q[3]?'good':'bad');fb(idx===q[3])}}},o)))}
    else{const target=q[0]==='o'?q[2]:q[2][0],inp=h('input',{class:'en',style:'width:100%;padding:12px;font-size:17px;border-radius:12px;border:1px solid var(--line);direction:ltr',placeholder:'اكتب هنا',autocapitalize:'off',autocomplete:'off',spellcheck:'false'});
      const sub=h('button',{class:'btn',style:'margin-top:8px',on:{click:function(){const v=_norm(inp.value);if(!v)return;const good=q[0]==='o'?_norm(target)===v:q[2].some(a=>_norm(a)===v);inp.disabled=true;this.remove();fb(good)}}},'تأكيد');
      card.append(h('h3',{class:q[0]==='f'?'en':'',style:'margin:12px 0',text:q[0]==='f'?q[1]:q[0]==='o'?'اكتب الجملة دي بالإنجليزي: '+q[1]:'اكتب بالإنجليزي: '+q[1]}),inp,sub);inp.addEventListener('keydown',e=>{if(e.key==='Enter')sub.click()})}}
  {const eo=sessionStorage.getItem('yw.echoLesson');if(eo){sessionStorage.removeItem('yw.echoLesson');echo(eo);return}}
  {const ol=sessionStorage.getItem('yw.openLesson');if(ol!=null){sessionStorage.removeItem('yw.openLesson');const k=+ol;if(LESSONS[k]){lesson(k);return}}}menu()}
