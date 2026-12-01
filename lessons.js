/* يومياتي — الدروس: منهج منظّم (شرح بالعربي ← أمثلة بصوت ← تدريب ← إتقان ← الدرس اللي بعده) */
const LESSONS=[
{id:'tobe',t:'am / is / are',ic:'🧍',
 ar:['في العربي بنقول "أنا مهندس" من غير فعل. في الإنجليزي لازم فعل: I am / he is / they are.','I → am  •  he / she / it → is  •  you / we / they → are','النفي: حط not بعده (is not = isn\'t). السؤال: اقلب الفعل قدّام: Is he a teacher?'],
 ex:[['I am a manager.','أنا مدير.'],['She is at work.','هي في الشغل.'],['They are not late.','هم مش متأخرين.'],['Are you ready?','إنت جاهز؟']],
 q:[['m','She ___ a teacher.',['is','are','am'],0],['m','We ___ in the warehouse.',['is','am','are'],2],['m','___ he your boss?',['Is','Are','Am'],0],['f','I ___ tired today.',['am']],['o','هو مش في المكتب','He is not in the office'],['t','أنا في الشغل',['i am at work','i am in work','i am at the office']]]},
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
 q:[['m','There ___ three boxes.',['is','are','be'],1],['m','There isn\'t ___ milk.',['some','any','a'],1],['m','___ there any stock left?',['Is','Are','Do'],0],['f','There ___ a meeting today. (is/are)',['is']],['o','مفيش مشاكل','There aren\'t any problems'],['t','في شحنة جديدة',['there is a new shipment','there is a new delivery']]]},
{id:'prep',t:'in / on / at',ic:'🧭',
 ar:['الزمن: at + ساعة (at 5) • on + يوم/تاريخ (on Monday) • in + شهر/سنة/جزء اليوم (in May, in the morning).','المكان: at نقطة (at the door) • on فوق سطح (on the table) • in جوه (in the box).'],
 ex:[['at 9 o\'clock','الساعة 9'],['on Sunday','يوم الأحد'],['in December','في ديسمبر'],['The file is on the desk.','الملف على المكتب.']],
 q:[['m','The meeting is ___ 3 pm.',['in','on','at'],2],['m','See you ___ Monday.',['in','on','at'],1],['m','I was born ___ 1995.',['in','on','at'],0],['f','The keys are ___ the drawer. (in/on/at)',['in']],['o','الاجتماع يوم الخميس','The meeting is on Thursday'],['t','أنا في المخزن',['i am in the warehouse','i am at the warehouse']]]},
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
const lessonDone=i=>(lessonState()[LESSONS[i].id]||{}).best>=5;
const lessonOpen=i=>i===0||lessonDone(i-1)||!!(lessonState()[LESSONS[i].id])||(typeof pathKnown==='function'&&(()=>{const k=pathKnown();return LESSONS.slice(0,i).every((L,j)=>lessonDone(j)||k.has(L.id))})());
const _norm=s=>String(s).toLowerCase().replace(/[’']/g,"'").replace(/[.,!?;:]/g,'').replace(/\bi'm\b/g,'i am').replace(/\bhe's\b/g,'he is').replace(/\bshe's\b/g,'she is').replace(/\bit's\b/g,'it is').replace(/\bwe're\b/g,'we are').replace(/\bthey're\b/g,'they are').replace(/\byou're\b/g,'you are').replace(/\bdon't\b/g,'do not').replace(/\bdoesn't\b/g,'does not').replace(/\bdidn't\b/g,'did not').replace(/\bisn't\b/g,'is not').replace(/\baren't\b/g,'are not').replace(/\bwon't\b/g,'will not').replace(/\bi'll\b/g,'i will').replace(/\bcan't\b|\bcant\b|\bcan not\b/g,'cannot').replace(/\b(could|would|should|has|have|had|was|were|must)n'?t\b/g,'$1 not').replace(/\bim\b/g,'i am').replace(/\bdont\b/g,'do not').replace(/\bdoesnt\b/g,'does not').replace(/\bdidnt\b/g,'did not').replace(/\bisnt\b/g,'is not').replace(/\barent\b/g,'are not').replace(/\bwont\b/g,'will not').replace(/\b(we|they|you|he|she|it)'ll\b/g,'$1 will').replace(/\bi'd\b/g,'i would').replace(/\b(we|they|you)'ve\b/g,'$1 have').replace(/\bi've\b/g,'i have').replace(/\bthats\b|\bthat's\b/g,'that is').replace(/\s+/g,' ').trim();
function viewLessons(m){
  const root=h('div');m.append(root);
  const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  function menu(){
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
      h('div',{class:'row',style:'margin-top:10px'},h('button',{class:'btn',on:{click:()=>quiz(i,L.q.slice(),false)}},'▶ ابدأ التمارين'),h('button',{class:'btn ghost',on:{click:menu}},'← الدروس')))}
  function mixed(){const pool=[];LESSONS.forEach((L,i)=>{if(lessonDone(i))pool.push(...sh(L.q).slice(0,2))});quiz(-1,sh(pool).slice(0,10),true)}
  function quiz(li,Q,isMix){
    let k=0,ok=0;const wrong=[];
    const next=ok1=>{if(ok1)ok++;k++;draw()};
    function draw(){
      if(k>=Q.length)return fin();
      const q=Q[k],type=q[0],head=h('div',{class:'row',style:'justify-content:space-between'},h('span',{class:'pill',text:(k+1)+' / '+Q.length}),h('span',{class:'pill',text:'✓ '+ok}));
      const card=h('div',{class:'card'},head);root.replaceChildren(card);
      const miss=(ans)=>{wrong.push({q:q,ans});};
      const feedback=(good,right)=>{card.append(h('div',{class:'mist',style:'margin-top:10px;border-inline-start:4px solid '+(good?'#16a34a':'#dc2626'),text:good?'✅ صح!':'❌ الصح: '+right}),h('button',{class:'btn',style:'margin-top:8px',on:{click:()=>next(good)}},k+1>=Q.length?'النتيجة':'التالي'));if(!good)miss(right);if(good&&window.Cat)Cat.react('ok')};
      if(type==='m'){const opts=q[2].map((o,idx)=>({o,idx}));card.append(h('h3',{class:'en',style:'margin:12px 0',text:q[1]}),...sh(opts).map(({o,idx})=>h('button',{class:'btn ghost en',style:'display:block;width:100%;margin:6px 0',on:{click:function(){card.querySelectorAll('button.btn.ghost').forEach(b=>b.disabled=true);this.classList.add((idx===q[3])?'good':'bad');feedback(idx===q[3],q[2][q[3]])}}},o)))}
      else if(type==='f'||type==='t'){const inp=h('input',{class:'en',style:'width:100%;padding:12px;font-size:17px;border-radius:12px;border:1px solid var(--line);direction:ltr',placeholder:'اكتب هنا',autocapitalize:'off',autocomplete:'off',spellcheck:'false'});
        const sub=h('button',{class:'btn',style:'margin-top:8px',on:{click:function(){const v=_norm(inp.value);if(!v)return;const good=q[2].some(a=>_norm(a)===v);inp.disabled=true;this.remove();feedback(good,q[2][0])}}},'تأكيد');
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
      if(li>=0){const s=lessonState(),id=LESSONS[li].id,o=s[id]||{best:0,runs:0};o.best=Math.max(o.best,ok);o.runs++;o.last=today;s[id]=o;LS.set(_lk,s)}
      LS.set('yw.pxp',(Number(LS.get('yw.pxp',0))||0)+ok*6+(pass&&!isMix?20:0));
      const box=h('div',{class:'card'},h('h2',{text:(pass?'🎉 ':'💪 ')+ok+' / '+Q.length}),h('p',{class:'mute',text:isMix?'مراجعة تمام. XP اتضافت.':pass?'اتقنت الدرس! الدرس اللي بعده اتفتح 🔓':'محتاج '+need+'/6 عشان تتقن الدرس. اقرا الشرح تاني وجرّب.'}));
      if(window.Cat)Cat.react(pass?'ok':'idle');
      if(wrong.length){const cards=wrong.map(w=>{const q=w.q;return q[0]==='m'||q[0]==='f'?{kind:'vocab',front:(q[1]).replace('___','…'),back:String(w.ans),note_ar:'',note_en:''}:{kind:'vocab',front:q[1],back:String(w.ans),note_ar:'',note_en:''}});
        box.append(h('b',{text:'غلطاتك:'}),...wrong.map(w=>h('div',{class:'mist'},(w.q[0]==='m'||w.q[0]==='f'?en(w.q[1]):h('div',{text:(w.q[0]==='o'?'رتّب: ':'ترجم: ')+w.q[1]})),h('div',{},h('span',{class:'mute',text:'الصح: '}),en(String(w.ans))))));
        try{addCards(cards).then(n=>{if(n)box.append(h('p',{class:'mute',text:'✓ اتضاف '+n+' للمراجعة'}))})}catch(e){}}
      box.append(h('div',{class:'row',style:'margin-top:10px'},li>=0?h('button',{class:'btn ghost',on:{click:()=>lesson(li)}},'↺ أعيد'):'',pass&&li>=0&&li+1<LESSONS.length?h('button',{class:'btn',on:{click:()=>lesson(li+1)}},'الدرس اللي بعده ▶'):'',h('button',{class:'btn ghost',on:{click:menu}},'← الدروس')));
      root.replaceChildren(box)}
    draw()}
  {const ol=sessionStorage.getItem('yw.openLesson');if(ol!=null){sessionStorage.removeItem('yw.openLesson');const k=+ol;if(LESSONS[k]){lesson(k);return}}}menu()}
