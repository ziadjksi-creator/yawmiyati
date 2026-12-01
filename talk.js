/* يومياتي — تدريب حر: مكالمة شغل، كلام دقيقة متصل، وتحويل شغلك الحقيقي لتمارين */
const CALLS=[
{id:'cust',t:'📈 متابعة عميل بعد عرض',open:"Hi, thanks for the offer you sent last week. I'm still thinking about it, to be honest.",ar:'عميل متردد بعد عرضك. اسأل عن احتياجه، رد على الاعتراض بأرقام، واتفق على خطوة جاية.',fb:["Your price is a bit higher than our current supplier.","What results did other stores get?","We don't have much shelf space right now.","Can you give us a trial period?","I need to talk to my manager first.","When could you deliver the first order?"]},
{id:'clm',t:'🧾 مورد رافض التعويض',open:"We received your claim, but our records show the delivery was complete.",ar:'المورد رافض الـclaim. اشرح بالدليل (إذن الاستلام والصور) واتفق على credit note أو بديل.',fb:["Our driver says all cartons were in good condition.","Can you send photos of the damaged items?","We can offer a 5% discount on the next order instead.","The claim was submitted after the 48-hour window.","Who signed the delivery note?","Okay, how many cartons exactly are missing?"]},
{id:'pay',t:'💳 عميل متأخر في الدفع',open:"Hello, I'm calling about invoice 2290. We need a bit more time to pay.",ar:'عميل عايز يأجل الدفع. اسأل عن السبب، فكّره بشروط الدفع، واتفق على موعد أو دفعات.',fb:["Our cash flow is tight this month.","Can we pay half now and half next month?","We never received the final invoice.","Your payment terms say 60 days, right?","Can you remove the late fee?","I'll confirm the date by email."]},

{id:'mgr',t:'👔 مدير مستعجل',open:"Hi, I only have two minutes. Where are we with the supplier order?",ar:'مديرك مستعجل ومش عايز تفاصيل كتير. جاوب بسرعة ووضوح.',fb:["Okay. What is the main risk?","Why is it late?","Who is responsible for this?","Fine. When exactly can you give me an update?","Let's change topic. How is the stock level at the branches?","Give me one number I can tell the director."]},
{id:'sup',t:'📦 مورد بيماطل',open:"Hello, this is Mark from the supplier. We might need one more week for your order.",ar:'مورد بيطلب مهلة. اتفاوض بأدب وخد التزام بموعد.',fb:["We have a problem with raw materials.","Can we deliver half now and half later?","The price has gone up a little, you know.","I cannot promise a date. Is that okay?","What if we ship by sea instead of air?","Please send us the purchase order again."]},
{id:'col',t:'🤝 زميل جديد دولي',open:"Hi! I'm new in the team. Can you tell me what you do here?",ar:'زميل أجنبي جديد. اتكلم عن شغلك واسأله أسئلة.',fb:["That sounds interesting. What tools do you use?","How long have you been working here?","What is the hardest part of your job?","Do you work with other countries?","Can you show me the stock report sometime?","What do you usually do after work?"]},
{id:'clar',clar:true,t:'🌫️ لما متفهمش: استوضح بشياكة (C1)',open:"Yeah so, about the thing from Tuesday, can we just park it and circle back once the numbers land?",ar:'الطرف التاني بيتكلم بسرعة وبتعبيرات غامضة. النص مش هيظهر غير بعد ما ترد. لو مفهمتش، استوضح باحتراف: Sorry, could you clarify… / Just to make sure we\'re aligned… / Do you mean…?',fb:["Look, it's a bit of a moving target, so let's keep it loose for now.","We'd need to run it past the powers that be first.","Ballpark, we're talking low double digits.","Can you action that by COB?","Let's take that offline.","The usual suspects are dragging their feet again."]},
{id:'neg',t:'💰 تفاوض على السعر (B2/C1)',open:"We need to raise our prices by eight percent from next month. Costs have gone up a lot.",ar:'المورد عايز يزوّد السعر 8%. اتفاوض: اطلب مرونة، اقترح بديل بشرط، واقفل الاتفاق بتأكيد.',fb:["Eight percent is already the minimum for us.","What volume can you commit to?","We could do five percent if you pay in thirty days.","Our competitors increased by ten percent.","Delivery performance was affected by the port, not by us.","So, what exactly are we agreeing on?"]},
{id:'mtg',t:'🤝 اجتماع فيه خلاف (C1)',open:"I think we should stop working with the small suppliers. They cause most of our delays.",ar:'زميل عنده رأي متشدد في اجتماع. اختلف معاه بأدب بأرقام، اعترف بنقطته، واقترح حل وسط.',fb:["But the numbers are clear, aren't they?","Sorry, can you be more specific?","That sounds nice, but who will manage that?","I'm not convinced. Why would that work?","OK, what would you propose instead?","Let's sum up. What is the next step?"]},
{id:'int',t:'💼 مقابلة سريعة بمقاطعة',open:"Thanks for joining. Briefly, why do you want to work with us?",ar:'محاور بيقاطع ويغيّر الموضوع. اثبت وجاوب.',fb:["Hold on, can you give me a specific example?","Let me stop you there. What was your result?","What would your manager say about you?","Tell me about a time something went wrong.","How do you handle pressure?","Do you have any questions for us?"]}
];
const CONN=['and','but','because','so','however','also','then','first','finally','for example','although','therefore','that is why'];
function tkMetrics(t){const w=String(t).toLowerCase().replace(/[^a-z' ]/g,' ').split(/\s+/).filter(Boolean),s=(String(t).match(/[.!?]+/g)||[]).length||1,low=' '+w.join(' ')+' ';
  return{n:w.length,s,conn:CONN.filter(c=>low.includes(' '+c+' ')).length,fill:(window.ywFill?ywFill(t):(low.match(/ (um+|uh+|you know) /g)||[]).length),uniq:w.length?Math.round(new Set(w).size/w.length*100):0}}
function tkInput(box,onSend,ph){
  const ta=h('textarea',{class:'en',style:'width:100%;min-height:80px;padding:10px;border-radius:12px;border:1px solid var(--line);direction:ltr',placeholder:ph||'اتكلم بالمايك أو اكتب هنا'});
  let lst=false,got='';
  const mic=h('button',{class:'btn ghost',on:{click:()=>{if(!dict){toast('المايك مش متاح. اكتب بدلها');return}
    if(lst){dict.stop().catch(()=>{});return}got=ta.value?ta.value+' ':'';
    dict.onPartial(({text})=>{ta.value=got+(text||'')});dict.onFinal(({text})=>{got=(got+(text||'')+' ');ta.value=got.trim()});
    dict.onState(({state})=>{lst=state==='listening';mic.textContent=lst?'⏹️ وقّف':'🎤 اتكلم'});
    dict.start().catch(()=>toast('ماقدرتش أشغّل المايك. اكتب بدلها'))}}},'🎤 اتكلم');
  const send=h('button',{class:'btn',on:{click:()=>{const v=ta.value.trim();if(v.split(/\s+/).length<3)return toast('قول أو اكتب جملة أو اتنين');if(lst)dict.stop().catch(()=>{});ta.value='';got='';onSend(v)}}},'إرسال ✓');
  box.append(ta,h('div',{class:'row',style:'margin-top:8px'},mic,send));return ta}
function viewCall(root){
  const back=h('button',{class:'btn ghost',on:{click:menu}},'← رجوع');
  function menu(){root.replaceChildren(h('div',{class:'card'},h('h2',{text:'📞 تدريب حر'}),h('p',{class:'mute',text:'من غير أسئلة محفوظة: الطرف التاني بيقاطع ويغيّر الموضوع زي الشغل الحقيقي.'}),
    ...CALLS.map(k=>h('button',{class:'btn ghost',style:'display:block;width:100%;margin:6px 0;text-align:right',on:{click:()=>call(k)}},k.t)),
    h('button',{class:'btn',style:'display:block;width:100%;margin:10px 0 4px',on:{click:minute}},'🗣️ اتكلم دقيقة متصلة (B1)'),
    h('button',{class:'btn',style:'display:block;width:100%;margin:4px 0',on:{click:feed}},'🧾 حوّل شغلي الحقيقي لتمارين')))}
  async function ai(p){if(typeof askJSON==='function'&&typeof sample!=='undefined'&&sample){try{return await askJSON(p)}catch(e){}}return null}
  function call(k){
    const hist=[{r:'them',t:k.open}],fb=k.fb.slice().sort(()=>Math.random()-.5);let turns=0;const MAX=5;
    const log=h('div'),inbox=h('div');
    root.replaceChildren(h('div',{class:'card'},h('h2',{text:k.t}),h('p',{class:'mute',text:k.ar}),log,inbox,h('div',{style:'margin-top:8px'},back)));
    let hid=null;const bub=(r,t)=>{if(hid){hid.textContent='🗣️ '+hid.dataset.t;hid=null}const el=h('div',{class:'mist en',style:'margin:6px 0;'+(r==='me'?'background:var(--brand-soft)':''),text:(r==='me'?'🧑 ':'🗣️ ')+t});if(k.clar&&r==='them'){el.dataset.t=t;el.textContent='🔊 (اسمع — النص هيظهر بعد ردك)';el.style.cursor='pointer';el.onclick=()=>ttsSay(t,1.1);hid=el}log.append(el)};
    bub('them',k.open);ttsSay(k.open,k.clar?1.1:0.95);
    const ask=()=>{inbox.replaceChildren();tkInput(inbox,reply,'جاوب (جملتين على الأقل)')};
    async function reply(v){
      turns++;hist.push({r:'me',t:v});bub('me',v);inbox.replaceChildren(h('p',{class:'mute',text:'⏳'}));
      if(turns>=MAX)return finish();
      const tx=hist.map(x=>(x.r==='me'?'Me: ':'Them: ')+x.t).join('\n');
      const r=await ai('Roleplay: '+k.t.replace(/[^\w\s؀-ۿ]/g,'')+' in an international company. You are the other person on a work call with a non-native English speaker (B1 level). Keep replies under 25 words. Sometimes interrupt, push back, or suddenly change topic like a real busy person.'+(k.clar?' Speak like a fast native colleague: use idioms and vague references (the thing, the usual, circle back, ballpark). If the learner asks for clarification, clarify kindly in plain words, then continue vaguely again.':'')+' Conversation so far:\n'+tx+'\nReturn ONLY JSON {"reply":""}');
      const t=r&&r.reply?String(r.reply):fb.shift()||'Okay, go on.';hist.push({r:'them',t});bub('them',t);ttsSay(t,k.clar?1.1:0.95);ask()}
    async function finish(){
      const mine=hist.filter(x=>x.r==='me').map(x=>x.t),all=mine.join(' '),M=tkMetrics(all);
      root.replaceChildren(h('div',{class:'card'},h('p',{text:'بقيّم المكالمة... ⏳'})));
      const tx=hist.map(x=>(x.r==='me'?'Candidate: ':'Caller: ')+x.t).join('\n');
      const a=await ai('Coach an Egyptian Arabic speaker (target B1) after this work call:\n'+tx+'\nReturn ONLY JSON {"score":1-5,"good":"one short Egyptian-colloquial Arabic sentence","fixes":["up to 3 short Egyptian-colloquial Arabic tips"],"grammar":[{"wrong":"","correct":""}],"better":"one improved answer, max 40 words"}');
      const avg=Math.round(M.n/Math.max(1,mine.length)),tips=[];
      const CLR=/\b(could you (clarify|repeat|explain|unpack|say that again)|just to (make sure|confirm|clarify)|do you mean|what do you mean|so you('re| are) saying|sorry,? i didn'?t (quite )?(catch|get)|could you (be more specific|give me an example)|if i understand correctly|are you saying)\b/i;
      const clr=mine.filter(x=>CLR.test(x)).length;if(k.clar){if(clr<2)tips.unshift('استوضحت '+clr+' مرة بس. الجمل كانت غامضة: استخدم Could you clarify…? / Just to make sure we\'re aligned, you mean…?');else tips.unshift('✅ استوضحت '+clr+' مرات بشياكة — دي مهارة C1.');if(/\bwhat\?|\bwhat\b\s*$/i.test(all))tips.push('متقولش What? لوحدها؛ قول Sorry, I didn\'t quite catch that.')}
      if(avg<12)tips.push('إجاباتك قصيرة ('+avg+' كلمة في المتوسط). حاول 15–25 كلمة وفكرة كاملة.');
      if(M.conn<2)tips.push('استخدم روابط: because, but, so, however.');
      if(M.fill>2)tips.push('قلل um/like/you know.');
      try{ywLint(all).forEach(x=>tips.push('🪤 '+x.bad+' ← '+x.good))}catch(e){}
      let score=a&&a.score?Math.max(1,Math.min(5,Math.round(a.score))):Math.max(1,3+(avg>=15?1:0)+(M.conn>=3?1:0)-(M.fill>2?1:0)-(avg<8?1:0));if(k.clar)score=Math.max(1,Math.min(5,clr>=3?Math.max(score,4):clr>=2?score:Math.min(score,2)));
      const fx=a&&a.fixes&&a.fixes.length?[...tips.filter(x=>x.startsWith('🪤')),...a.fixes]:tips;
      LS.set('yw.pxp',(Number(LS.get('yw.pxp',0))||0)+score*6);
      const hs=LS.get('yw.call.v1',[])||[];hs.push({d:today,id:k.id,s:score,n:M.n});LS.set('yw.call.v1',hs.slice(-60));
      if(a&&a.grammar){try{const g=a.grammar.filter(x=>x&&x.wrong&&x.correct).slice(0,3);if(g.length)addCards(g.map(x=>({kind:'mistake',front:x.wrong,back:x.correct,note_ar:'غلطة مكالمة'})))}catch(e){}}
      root.replaceChildren(h('div',{class:'card'},h('h2',{text:'التقييم: '+'⭐'.repeat(score)+' ('+score+'/5)'}),
        h('div',{class:'row',style:'flex-wrap:wrap;gap:6px'},...['كلمات: '+M.n,'متوسط الإجابة: '+avg,'روابط: '+M.conn,'حشو: '+M.fill].concat(k.clar?['استيضاح: '+clr]:[]).map(x=>h('span',{class:'pill',text:x}))),
        a&&a.good?h('p',{text:'👍 '+a.good}):'',...(fx.length?[h('b',{text:'عدّل:'}),...fx.map(x=>h('div',{class:'mist',text:'• '+x}))]:[h('p',{text:'ممتازة! 🎉'})]),
        a&&a.better?h('div',{},h('b',{text:'نسخة أحسن:'}),h('div',{class:'en box',style:'margin:6px 0',text:a.better}),h('button',{class:'btn ghost',on:{click:()=>ttsSay(a.better,0.9)}},'🔊 اسمعها')):'',
        !a?h('p',{class:'mute',style:'font-size:12px',text:'تقييم بسيط (طول وروابط). Puter أو مفتاح من ⚙️ بيدّي تقييم أذكى ورد من الطرف التاني.'}):'',
        h('div',{class:'row',style:'margin-top:8px'},h('button',{class:'btn',on:{click:()=>call(k)}},'مكالمة تانية'),back)))}
    ask()}
  function minute(){
    const T=['Should companies allow full remote work? Give your opinion with reasons.','What makes a good manager? Use an example.','Explain a decision you made at work that others disagreed with.','How will AI change your job in the next five years?','Compare working in a big company and a small company.','Describe your job and what you do every day.','Tell me about a problem you solved at work.','Explain how to check if a delivery is complete.','What are your plans for the next five years?','Describe your last weekend.','Why is clear data important for a company?'];
    const topic=T[Math.floor(Math.random()*T.length)],box=h('div');
    root.replaceChildren(h('div',{class:'card'},h('h2',{text:'🗣️ دقيقة متصلة'}),h('p',{class:'en',text:topic}),h('p',{class:'mute',text:'اتكلم 4–6 جمل مربوطة (مش جملتين وتقف). اربط بـ because / so / however.'}),box,h('div',{style:'margin-top:8px'},back)));
    tkInput(box,async v=>{
      root.replaceChildren(h('div',{class:'card'},h('p',{text:'بقيّم الترابط... ⏳'})));
      const M=tkMetrics(v),a=await ai('B1 speaking task: "'+topic+'". Student speech (STT): """'+v.replace(/"/g,"'")+'""" Return ONLY JSON {"score":1-5,"coherence":1-3,"good":"one short Egyptian-colloquial Arabic sentence","fixes":["up to 3 short Egyptian-colloquial Arabic tips"],"better":"improved version, same length"}');
      const tips=[];try{ywLint(v).forEach(x=>tips.push('🪤 '+x.bad+' ← '+x.good))}catch(e){}if(M.s<3)tips.push('قليل ('+M.s+' جمل). اشرح الفكرة بـ 4–6 جمل.');if(M.conn<3)tips.push('ناقصك روابط (because, so, however, then).');if(M.n<40)tips.push('كلمات قليلة ('+M.n+'). B1 معناها شرح كامل ~60+ كلمة.');
      const score=a&&a.score?Math.max(1,Math.min(5,Math.round(a.score))):Math.max(1,1+(M.n>=40?1:0)+(M.n>=60?1:0)+(M.s>=3?1:0)+(M.conn>=3?1:0));
      const fx=a&&a.fixes&&a.fixes.length?[...tips.filter(x=>x.startsWith('🪤')),...a.fixes]:tips;LS.set('yw.pxp',(Number(LS.get('yw.pxp',0))||0)+score*6);
      root.replaceChildren(h('div',{class:'card'},h('h2',{text:'التقييم: '+'⭐'.repeat(score)+' ('+score+'/5)'}),
        h('div',{class:'row',style:'flex-wrap:wrap;gap:6px'},...['كلمات: '+M.n,'جمل: '+M.s,'روابط: '+M.conn,'تنوع: '+M.uniq+'%'].map(x=>h('span',{class:'pill',text:x}))),
        a&&a.good?h('p',{text:'👍 '+a.good}):'',...(fx.length?[h('b',{text:'عدّل:'}),...fx.map(x=>h('div',{class:'mist',text:'• '+x}))]:[h('p',{text:'ترابط ممتاز 🎉'})]),
        a&&a.better?h('div',{class:'en box',style:'margin:8px 0',text:a.better}):'',
        h('div',{class:'row',style:'margin-top:8px'},h('button',{class:'btn',on:{click:minute}},'موضوع تاني'),back)))},'اتكلم أو اكتب')}
  function feed(){
    const box=h('div');
    root.replaceChildren(h('div',{class:'card'},h('h2',{text:'🧾 شغلك الحقيقي → تمارينك'}),h('p',{class:'mute',text:'الصق إيميل أو رسالة إنجليزي من شغلك (من غير بيانات سرية). هطلّع منها كلمات وجمل للمراجعة.'}),box,h('div',{style:'margin-top:8px'},back)));
    const ta=h('textarea',{class:'en',style:'width:100%;min-height:140px;padding:10px;border-radius:12px;border:1px solid var(--line);direction:ltr',placeholder:'Paste an email or message...'});
    box.append(ta,h('button',{class:'btn',style:'margin-top:8px',on:{click:async function(){const v=ta.value.trim();if(v.length<40)return toast('الصق نص أطول شوية');this.disabled=true;this.textContent='⏳';
      const a=await ai('From this real work text, pick the 6 most useful vocabulary words/phrases for an Egyptian Arabic speaker at B1 and 3 useful full sentences copied or adapted from it. Text: """'+v.slice(0,2500).replace(/"/g,"'")+'""" Return ONLY JSON {"words":[{"en":"","ar":"Arabic meaning","ex":"short example"}],"sents":[{"en":"","ar":"Arabic translation"}]}');
      if(!a||!(a.words||a.sents)){this.disabled=false;this.textContent='حوّل';return toast('محتاج AI: فعّل Puter أو مفتاح من ⚙️')}
      const cards=[...(a.words||[]).map(w=>({kind:'vocab',front:w.en,back:w.ar,note_en:w.ex||''})),...(a.sents||[]).map(s=>({kind:'vocab',front:s.en,back:s.ar}))].filter(c=>c.front&&c.back);
      const n=await addCards(cards);LS.set('yw.pxp',(Number(LS.get('yw.pxp',0))||0)+n*3);
      root.replaceChildren(h('div',{class:'card'},h('h2',{text:'✅ اتضاف '+n+' للمراجعة'}),...cards.map(c=>h('div',{class:'mist en'},h('b',{text:c.front}),h('span',{class:'mute',text:'  —  '}),h('span',{text:c.back}))),h('div',{class:'row',style:'margin-top:8px'},h('button',{class:'btn',on:{click:feed}},'نص تاني'),back)))}}},'حوّل'))}
  {const dl=window.ywDeep&&ywDeep('call'),k=dl&&CALLS.find(x=>x.id===dl);if(k){call(k);return}}menu()}
