/* يومياتي — منطق سيناريوهات الصوت (من غير DOM، قابل للاختبار في node).
   كل السيناريوهات في البنك مكتوبة بالذكاء الاصطناعي وماتراجعتش بشريًا. التقييم نصي بس — مفيش نسبة نطق أبدًا. */
(function(root){
const LV=['A2','B1','B2'];
const S=(title,role_ai,role_user,goal_user,context,opening_line,success_criteria,useful_phrases,difficulty)=>({title,role_ai,role_user,goal_user,context,opening_line,success_criteria,useful_phrases,difficulty});
const BANK=[
S('مورد اتأخر في الشحنة','a supplier sales rep','a buyer at a retail company','Get a new delivery date and confirm it in writing','Your order was due Monday and has not arrived.',"Hello, this is Karim from the supplier. How can I help you today?",['Say the order is late','Ask for a firm new date','Confirm you will get an email'],['The order was due on','Could you give me a firm date?','Can you confirm that by email?','That is not acceptable for us','What caused the delay?'],'B1'),
S('تشرح العجز في الأصناف لمديرك','a manager who wants clear answers','an analyst reporting to the manager','Explain why items are out of stock and what you will do','Several top items ran out last week.',"Thanks for coming in. I saw the stock report. What happened with these items?",['Give the main reason','Say what you will do next','Give a date for the fix'],['The main reason is','We ran out of stock because','What we are going to do is','I will update you by','Our priority is'],'B1'),
S('اجتماع تقرير المبيعات','a colleague who asks tough questions','the person presenting the monthly sales report','Present the key numbers and answer two questions','You present the monthly report to the team.',"Okay, go ahead. What are the main numbers this month?",['Say sales went up or down','Give one number','Answer a question about the reason'],['Sales increased by','Compared to last month','The biggest drop was in','Let me check and get back to you','As you can see'],'B1'),
S('ترد على عميل زعلان','an angry customer','a customer service agent','Calm the customer and offer a solution','A customer received a damaged product.',"I am very upset. The product I got is broken!",['Apologize clearly','Ask for order details','Offer a replacement or refund'],["I'm sorry to hear that",'Could you give me your order number?','I will arrange a replacement','Thank you for your patience','Let me look into it'],'A2'),
S('تحجز اجتماع مع مدير','a manager\'s assistant','an employee who needs a meeting','Book a 30-minute meeting this week','You need time with the department manager.',"Good morning, how can I help you?",['Say what you need','Suggest a day and time','Confirm the booking'],["I'd like to book a meeting",'Is he available on','Would 10 a.m. work?','Could we make it thirty minutes?','Thank you for your help'],'A2'),
S('خلاف على تصنيف منتجات','a data team colleague who disagrees','a data analyst','Agree on how to classify products with missing data','Some products have no brand or size.',"I don't think we should put these products in that category. Why do you think we should?",['Give your reason','Respond politely to disagreement','Agree on one next step'],['I see your point, but','My reasoning is','Let us agree to','What if we','To be honest'],'B2'),
S('مقابلة شغل قصيرة','a polite interviewer','a job candidate','Introduce yourself and answer two questions','You are interviewing for an office job.',"Hello, thanks for joining. Could you tell me a bit about yourself?",['Introduce your work experience','Give one strength with an example','Ask one question at the end'],['I have worked in','One of my strengths is','For example, last year I','I am looking for','Could you tell me about the team?'],'B1'),
S('تفاوض على سعر','a tough supplier negotiator','a buyer','Get a better price or a discount','You want a lower price for a big order.',"Our price is fixed. Why should we lower it?",['Explain the order size','Ask for a specific discount','Close the deal or ask for time'],['If we order more','Could you offer a discount of','What is the best price you can give?','We need to think about it','That sounds fair'],'B2'),
S('توزيع مخزون بين فروع','a branch manager who wants more stock','a distribution planner','Explain how you will share limited stock fairly','There is not enough stock for all branches.',"Why is my branch getting less than the others?",['Explain the rule you use','Offer a fair solution','Agree on when the next delivery comes'],['We distribute based on sales','Unfortunately we have limited stock','The next delivery is on','I understand your concern','Let me see what I can do'],'B2'),
S('تطلب من زميل مساعدة في ملف إكسل','a busy colleague','an employee who needs help with an Excel file','Ask politely for help and agree on a time','Your formulas are not working.',"Hi, you wanted to ask me something?",['Ask politely','Explain the problem briefly','Agree on a time'],['Could you help me with','I am stuck on','Do you have a few minutes?','Would tomorrow work for you?','I really appreciate it'],'A2'),
S('تتصل بخدمة العملاء عن شحنة','a customer service agent','a customer with a late delivery','Find out where the order is and get a delivery date','Your package has not arrived.',"Thank you for calling. How can I help you?",['Give your order number','Ask where the order is','Get a date'],['I am calling about my order','It was supposed to arrive on','Could you check the status?','When will it arrive?','Thank you for your help'],'A2'),
S('تعتذر عن تأخير تسليم تقرير','your manager','an employee who is late with a report','Apologize, explain, and give a new deadline','You will miss today\'s deadline.',"I was expecting the report today. Is it ready?",['Apologize','Give a short honest reason','Promise a new time'],['I am sorry for the delay','The reason is','I will send it by','I should have told you earlier','It will not happen again'],'B1'),
S('تشرح عملية للزميل الجديد','a new colleague','an experienced employee','Explain a simple work process step by step','You train a new teammate.',"Hi! I'm new here. Could you explain how we update the product list?",['Use first, then, finally','Check understanding with a question','Give one tip'],['First, you open','After that','Finally, you save','Does that make sense?','A useful tip is'],'B1'),
S('تعترض على قرار في اجتماع','a team leader','a team member with a different opinion','Disagree politely and suggest an alternative','The team plans to change a supplier.',"So we agreed to change the supplier. Any comments?",['Disagree politely','Give one reason','Suggest an alternative'],['I see it differently','My concern is','Another option would be','What do you think about','I would suggest'],'B2'),
S('تطلب في مطعم وتغيّر الطلب','a friendly waiter','a customer','Order a meal and ask for one change','You are at a restaurant for lunch.',"Welcome! Are you ready to order?",['Order a main dish','Ask for one change','Ask for the bill'],["I'd like to have",'Could I have it without','What do you recommend?','Could we have the bill, please?','That sounds great'],'A2'),
S('تطلب إجازة من مديرك','your manager','an employee asking for time off','Ask for two days off and agree on a plan for your work','You need two days off next month.',"Hi, you wanted to talk to me?",['State the dates','Explain your plan for the work','Thank your manager'],["I'd like to request",'Would it be possible to','I will make sure that','Someone can cover for me','Thank you for understanding'],'B1'),
S('مكالمة تتابع فيها على فاتورة','an accountant at another company','a person following up on an unpaid invoice','Find out the payment date politely','An invoice is 30 days late.',"Accounts department, how can I help?",['Give the invoice number','Ask about the payment date','Thank them and confirm next step'],['I am calling about invoice number','It was due on','Could you tell me when it will be paid?','I will send you a reminder','Thank you for checking'],'B1')
];
const clip=(s,n)=>String(s==null?'':s).replace(/\s+/g,' ').trim().slice(0,n);
/* تحقق من شكل سيناريو جاي من AI. بيرجّع كائن نضيف أو null */
function validate(o){
  if(!o||typeof o!=='object'||Array.isArray(o))return null;
  const t=k=>typeof o[k]==='string'&&clip(o[k],10).length>1;
  for(const k of['title','role_ai','role_user','goal_user','context','opening_line'])if(!t(k))return null;
  const arr=(k,min)=>Array.isArray(o[k])?o[k].filter(x=>typeof x==='string'&&clip(x,3).length>1).map(x=>clip(x,120)):[];
  const sc=arr('success_criteria'),up=arr('useful_phrases');
  if(sc.length<3||up.length<5)return null;
  if(!/[A-Za-z]{2,}/.test(o.opening_line))return null;
  if(!/[A-Za-z]{2,}/.test(o.role_ai))return null;
  const d=LV.includes(o.difficulty)?o.difficulty:'B1';
  return{title:clip(o.title,60),role_ai:clip(o.role_ai,80),role_user:clip(o.role_user,80),goal_user:clip(o.goal_user,140),context:clip(o.context,200),opening_line:clip(o.opening_line,200),success_criteria:sc.slice(0,3),useful_phrases:up.slice(0,5),difficulty:d};
}
const BANK_OK=BANK.every(x=>validate(x));
/* اختيار من البنك: بيتجنب اللي اتعمل قريب، وبيفضّل المستوى */
function pickFallback(level,recent,rnd){
  rnd=rnd||Math.random;recent=recent||[];
  let pool=BANK.filter(b=>!recent.includes(b.title));if(!pool.length)pool=BANK.slice();
  const lv=pool.filter(b=>!level||b.difficulty===level);if(lv.length)pool=lv;
  return pool[Math.floor(rnd()*pool.length)];
}
/* رد AI: جملتين بحد أقصى */
function clampReply(t,maxWords){
  t=clip(t,600);if(!t)return'';
  const parts=t.match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[t];
  let r=parts.slice(0,2).map(x=>x.trim()).join(' ').trim();const w=r.split(/\s+/);if(w.length>(maxWords||35))r=w.slice(0,maxWords||35).join(' ').replace(/[,;:]$/,'')+'…';
  return r;
}
const FB_REPLIES=["I see. Can you tell me more about that?","Okay. What would you like to do next?","That makes sense. Could you give me an example?","Alright. What is most important for you here?","Thanks. Can you explain a little more?","Understood. How can we move forward?"];
/* الحد اليومي */
const CAPK='yw.scen.v1';
const today=n=>{const d=new Date(n||Date.now());return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function cfg(st){let c={};try{c=JSON.parse(st.getItem(CAPK)||'{}')}catch(e){}
  return{cap:[3,5,8,12].includes(c.cap)?c.cap:5,day:c.day||'',n:+c.n||0,recent:Array.isArray(c.recent)?c.recent.slice(-8):[]}}
function usedToday(st,now){const c=cfg(st);return c.day===today(now)?c.n:0}
function canStart(st,now){const c=cfg(st);return usedToday(st,now)<c.cap}
function recordStart(st,title,now){const c=cfg(st),u=usedToday(st,now);c.day=today(now);c.n=u+1;c.recent=c.recent.concat(title).slice(-8);st.setItem(CAPK,JSON.stringify(c))}
function setCap(st,cap){const c=cfg(st);if([3,5,8,12].includes(cap))c.cap=cap;st.setItem(CAPK,JSON.stringify(c))}
/* الاستخدام من غير عبارة مفيدة: فحص نصي بسيط */
const nm=s=>String(s).toLowerCase().replace(/[’']/g,"'").replace(/[^a-z0-9' ]/g,' ').replace(/\s+/g,' ').trim();
function unusedPhrases(phrases,userTexts){
  const all=' '+nm(userTexts.join(' '))+' ';
  return phrases.filter(p=>{const w=nm(p).split(' ').filter(x=>x.length>2&&!['the','you','for','can','and'].includes(x));if(!w.length)return false;
    const full=' '+nm(p)+' ';if(all.includes(full))return false;
    return !(w.length>=2&&w.filter(x=>all.includes(' '+x+' ')).length>=Math.ceil(w.length*0.8))})
}
/* حلقة الصوت: speak → listen → ai. مفيش لفّة لا نهائية: 3 صمت متتالي = نوقف الصوت ونروح للكتابة. */
async function run(o){
  const max=o.maxTurns||8,minEnd=o.minTurns||6,turns=[{who:'ai',text:o.scenario.opening_line}];
  let mode=o.typed?'typed':'voice',empty=0,aiFail=0,fb=0,user=0,reason='';
  const ev=(t,d)=>{try{o.onEvent&&o.onEvent(t,d)}catch(e){}};
  await o.speak(o.scenario.opening_line);
  for(let guard=0;guard<60&&user<max;guard++){
    if(o.shouldStop&&o.shouldStop()){reason='stopped';break}
    let text='';
    if(mode==='voice'&&o.forceTyped&&o.forceTyped()){mode='typed';ev('typed','اخترت الكتابة')}
    if(mode==='voice'){
      let r=null;try{r=await o.listen()}catch(e){r=null}
      if(r===null){mode='typed';ev('typed','المايك مش شغال');continue}
      text=String(r||'').trim();
      if(!text){empty++;ev('empty',empty);if(empty>=3){mode='typed';empty=0;ev('typed','3 مرات من غير ما نسمعك');}continue}
    }else{
      let r=null;try{r=await o.typedInput()}catch(e){r=null}
      if(r==null){reason='stopped';break}
      text=String(r).trim();if(!text)continue;
    }
    empty=0;user++;turns.push({who:'user',text});ev('user',text);
    if(user>=max){reason='max';break}
    let rep='';
    try{const r=await Promise.race([o.ask(turns,user),new Promise((_,rj)=>setTimeout(()=>rj(new Error('timeout')),o.timeoutMs||20000))]);
      rep=clampReply(r&&r.reply||'',35);}catch(e){rep=''}
    if(!rep){aiFail++;rep=FB_REPLIES[fb++%FB_REPLIES.length];ev('aifail',aiFail)}else aiFail=0;
    turns.push({who:'ai',text:rep,fallback:aiFail>0});ev('ai',rep);
    await o.speak(rep);
  }
  if(!reason)reason=user>=max?'max':'guard';
  return{turns,userTurns:user,reason,mode};
}
/* تقييم محلي لما الـ AI مش متاح — نصي بس */
function localEval(sc,turns,lint){
  const mine=turns.filter(t=>t.who==='user').map(t=>t.text);
  const mistakes=[];if(lint){for(const t of mine){try{for(const x of lint(t))mistakes.push({wrong:t,correct:String(x.good).split(' / ')[0],explain_ar:x.ar||''})}catch(e){}}}
  return{summary_ar:'تقييم مبسّط من غير ذكاء اصطناعي (مش متاح دلوقتي): الأخطاء اللي ظاهرة من القواعد الجاهزة بس.',mistakes:mistakes.slice(0,5),better:[],unused:unusedPhrases(sc.useful_phrases,mine),ai:false};
}
const api={LV,BANK,BANK_OK,validate,pickFallback,clampReply,cfg,usedToday,canStart,recordStart,setCap,unusedPhrases,run,localEval,FB_REPLIES,CAPK};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ywScen=api;
})(typeof window!=='undefined'?window:globalThis);
