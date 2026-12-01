/* يومياتي — تدريب المقابلات والسمع السريع (هدف: التقديم على شركات دولية) */
const IVQ=[
['Tell me about yourself.','قدّم نفسك في 60 ثانية: مين إنت، خبرتك، وإيه اللي جابك هنا.','I work in product data and supply chain. For several years I have managed large catalogs, classified thousands of products, and built automated pipelines that cut manual work by more than half. I am looking for a role where I can use data to improve supply decisions.'],
['Why do you want to work for our company?','اربط شغلك بالشركة: حاجة محددة عرفتها عنها.','I follow your company because of its scale and its focus on data-driven supply chain. My experience with large catalogs and automation fits that, and I want to grow in an international team.'],
['What are your biggest strengths?','قوة واحدة أو اتنين + دليل رقمي.','My main strength is turning messy data into reliable systems. For example, I automated brand identification across more than a thousand products, which saved the team hours every week.'],
['What is your biggest weakness?','ضعف حقيقي بسيط + إزاي بتحسّنه.','I used to take on too much myself. Now I document my work and share tasks, so the team can move faster and I can focus on the most important problems.'],
['Describe a difficult problem you solved at work.','استخدم STAR: موقف، مهمة، تصرف، نتيجة.','Situation: our stock reports were inconsistent across branches. Task: I had to find the reason fast. Action: I built a check that compared the sources and found duplicate codes. Result: reports became consistent and shortages dropped.'],
['Tell me about a time you worked under pressure.','حدّد الضغط والنتيجة بالأرقام.','Before a major seasonal order, we had one week to confirm supply. I prioritized the highest-value items, contacted suppliers daily, and we reached a fill rate above ninety percent.'],
['How do you handle disagreements with colleagues?','اسمع، ركّز على الهدف المشترك، اتفق على خطوة.','I listen first, then focus on the shared goal. I usually suggest a small test with data, so we decide based on facts, not opinions.'],
['Where do you see yourself in five years?','طموح واقعي مرتبط بالدور.','In five years I see myself leading data and supply analytics for a region, helping teams make faster and better decisions.'],
['Why are you leaving your current job?','إيجابي: بتدوّر على نمو، من غير ما تشتم.','I have learned a lot in my current role, and now I want bigger challenges and exposure to international standards.'],
['What are your salary expectations?','قول نطاق مرتبط بالسوق، وإنك مرن.','Based on my experience and the market for this role, I expect a range of X to Y, but I am flexible depending on the full package.'],
['Do you have any questions for us?','دايماً اسأل 2: عن الفريق وعن النجاح في الدور.','Yes. What does success look like in this role in the first six months? And how is the team structured?'],
['Tell me about a mistake you made and what you learned.','اعترف بمسؤولية، وركّز على الدرس.','Once I sent a report with a wrong filter. I corrected it within an hour, informed everyone, and added a validation step so it cannot happen again.'],
['How do you prioritize your tasks?','طريقة واضحة: الأهم والأعجل.','I rank tasks by impact and deadline, confirm priorities with my manager, and review the list every morning.'],
['Can you work in a team across different time zones?','اذكر أدوات وعادات تواصل.','Yes. I write clear updates, document decisions, and I am comfortable with early or late calls when needed.']];
const FASTS=['Could you send me the updated stock report by end of day?','I will have to check with the supplier and get back to you.','We are running a bit behind schedule on the delivery.','Do you mind if we push the meeting to Thursday?','I did not catch that. Could you say it one more time?','The shipment should arrive sometime next week, I think.','Let me walk you through the numbers real quick.','We need to sort this out before the end of the quarter.','I am going to have to ask you to resend the invoice.','What did you make of the latest forecast?','He said they would be sending it out first thing tomorrow.','Have you had a chance to look at the proposal yet?'];
const _iv=s=>String(s).toLowerCase().replace(/[’']/g,"'").replace(/[^a-z0-9' ]/g,' ').split(/\s+/).filter(Boolean);
function lcsAcc(a,b){const x=_iv(a),y=_iv(b);if(!x.length)return 0;const d=Array.from({length:x.length+1},()=>Array(y.length+1).fill(0));for(let i=1;i<=x.length;i++)for(let j=1;j<=y.length;j++)d[i][j]=x[i-1]===y[j-1]?d[i-1][j-1]+1:Math.max(d[i-1][j],d[i][j-1]);return Math.round(d[x.length][y.length]/x.length*100)}
function localIvFeedback(t){
  const w=_iv(t),n=w.length,fill=(String(t).match(/\b(um+|uh+|you know|like)\b/gi)||[]).length,low=String(t).toLowerCase();
  const star=[/situation|when |once |at my|last (year|month)/,/task|responsible|goal|had to/,/i (built|created|decided|led|managed|automated|implemented|contacted|wrote|developed)/,/result|increase|reduce|improve|saved|%|percent|hours|more than/].map(r=>r.test(low));
  const tips=[];if(n<35)tips.push('إجابتك قصيرة ('+n+' كلمة). الهدف 45–90 كلمة.');if(n>150)tips.push('طويلة قوي. اختصر لـ 90 كلمة.');if(fill>2)tips.push('كلمات حشو كتير ('+fill+'): um / like. خُد نفس بدالها.');
  if(!star[2])tips.push('اتكلم عن اللي إنت عملته بـ I + فعل (I built, I led…).');if(!star[3])tips.push('ضيف نتيجة بالأرقام: نسبة أو وقت أو عدد.');
  const score=Math.max(1,Math.min(5,1+(n>=35&&n<=150?1:0)+(star[2]?1:0)+(star[3]?1:0)+(fill<=2?1:0)));return {score,tips,n}}
function viewInterview(m){
  const root=h('div');m.append(root);let qi=Math.floor(Math.random()*IVQ.length);
  const hist=()=>LS.get('yw.iv.v1',[]);
  function menu(){
    const hs=hist(),avg=hs.length?(hs.reduce((a,x)=>a+x.s,0)/hs.length).toFixed(1):'—';
    root.replaceChildren(h('div',{class:'card hero2'},h('h2',{text:'💼 جاهز للمقابلة الدولية؟'}),h('p',{class:'mute',text:'مقابلة تجريبية بأسئلة حقيقية بتتسأل في الشركات العالمية. اتكلم إجابتك بصوتك، وخد تقييم وإجابة نموذجية. + تدريب سمع على كلام سريع.'}),h('div',{class:'mute',text:'محاولاتك: '+hs.length+' • متوسط التقييم: '+avg+'/5'})),
      h('button',{class:'card',style:'display:block;width:100%;text-align:start;cursor:pointer;border:1px solid var(--line)',on:{click:()=>ask()}},h('b',{text:'🎙️ مقابلة تجريبية'}),h('div',{class:'mute',style:'font-size:13px',text:'سؤال بالصوت ← تجاوب ← تقييم + إجابة نموذجية'})),
      h('button',{class:'card',style:'display:block;width:100%;text-align:start;cursor:pointer;border:1px solid var(--line)',on:{click:()=>listen()}},h('b',{text:'⚡ سمع على سرعة الناس'}),h('div',{class:'mute',style:'font-size:13px',text:'جمل شغل بسرعات عادية وسريعة. اكتب اللي سمعته والسرعة بتزيد لوحدها.'})),
      h('button',{class:'card',style:'display:block;width:100%;text-align:start;cursor:pointer;border:1px solid var(--line)',on:{click:()=>star()}},h('b',{text:'⭐ طريقة STAR للإجابة'}),h('div',{class:'mute',style:'font-size:13px',text:'القالب اللي أي مقابلة بتتبنى عليه'})))}
  function star(){root.replaceChildren(h('div',{class:'card'},h('h2',{text:'⭐ STAR'}),...['S — Situation: الموقف (جملة أو اتنين). When I worked on…','T — Task: مهمتك. I was responsible for…','A — Action: إنت عملت إيه إنت بالذات. I built / I decided…','R — Result: النتيجة بالأرقام. This reduced errors by 40%.'].map(x=>h('p',{class:'en',style:'line-height:1.8',text:x})),h('p',{class:'mute',text:'نصايح: ابدأ بالنتيجة لو الوقت ضيق • 60–90 ثانية للإجابة • متحفظش كلام، احفظ الهيكل.'}),h('button',{class:'btn ghost',on:{click:menu}},'← رجوع')))}
  function ask(){
    const q=IVQ[qi];let finals='',listening=false;
    const box=h('textarea',{class:'en',style:'width:100%;min-height:110px;padding:10px;border-radius:12px;border:1px solid var(--line);direction:ltr',placeholder:'اتكلم بالمايك أو اكتب إجابتك هنا'});
    const mic=h('button',{class:'btn',on:{click:()=>{if(!dict)return toast('المايك مش متاح. اكتب إجابتك.');if(listening){dict.stop().catch(()=>{});return}finals='';box.value='';dict.start().catch(()=>toast('ماقدرتش أشغّل المايك'))}}},'🎤 ابدأ الإجابة');
    if(dict){try{dict.onPartial(({text})=>{box.value=(finals+' '+(text||'')).trim()});dict.onFinal(({text})=>{finals=(finals+' '+(text||'')).trim();box.value=finals});dict.onState(({state})=>{listening=state==='listening';mic.textContent=listening?'⏹️ وقّف':'🎤 ابدأ الإجابة'})}catch(e){}}
    root.replaceChildren(h('div',{class:'card'},h('span',{class:'pill',text:'مقابلة تجريبية'}),h('h2',{class:'en',style:'margin:12px 0',text:q[0]}),h('div',{class:'mute',style:'margin-bottom:8px',text:'💡 '+q[1]}),
      h('div',{class:'row'},h('button',{class:'btn ghost',on:{click:()=>ttsSay(q[0],0.95)}},'🔊 اسمع السؤال'),h('button',{class:'btn ghost',on:{click:()=>{qi=(qi+1)%IVQ.length;ask()}}},'سؤال تاني')),box,
      h('div',{class:'row',style:'margin-top:8px'},mic,h('button',{class:'btn',on:{click:()=>{if(listening&&dict)dict.stop().catch(()=>{});const t=box.value.trim();if(t.split(/\s+/).length<5)return toast('جاوب الأول (5 كلمات على الأقل)');result(q,t)}}},'قيّم إجابتي')),h('button',{class:'btn ghost',style:'margin-top:8px',on:{click:menu}},'← رجوع')));ttsSay(q[0],0.95)}
  async function result(q,t){
    const L=localIvFeedback(t);let ai=null;
    root.replaceChildren(h('div',{class:'card'},h('p',{text:'بقيّم إجابتك... ⏳'})));
    if(typeof askJSON==='function'&&typeof sample!=='undefined'&&sample){try{ai=await askJSON('You are a strict international-company interviewer coaching an Egyptian Arabic speaker. Question: "'+q[0]+'". Candidate answer (speech-to-text, ignore punctuation): "'+t.replace(/"/g,"'")+'". Return ONLY JSON {"score":1-5,"good":"one short Arabic sentence","fixes":["up to 3 short Arabic tips"],"grammar":[{"wrong":"","correct":""}],"better":"improved English version, 60-90 words, natural spoken"}')}catch(e){}}
    const score=ai&&ai.score?Math.max(1,Math.min(5,Math.round(ai.score))):L.score;
    const hs=hist();hs.push({d:today,q:q[0],s:score,n:L.n});LS.set('yw.iv.v1',hs.slice(-60));LS.set('yw.pxp',(Number(LS.get('yw.pxp',0))||0)+score*5);
    const tips=ai&&ai.fixes&&ai.fixes.length?ai.fixes:L.tips;
    const card=h('div',{class:'card'},h('h2',{text:'التقييم: '+'⭐'.repeat(score)+' ('+score+'/5)'}),ai&&ai.good?h('p',{text:'👍 '+ai.good}):'',
      ...(tips.length?[h('b',{text:'عدّل:'}),...tips.map(x=>h('div',{class:'mist',text:'• '+x}))]:[h('p',{text:'ممتاز من ناحية الهيكل! 🎉'})]),
      ai&&ai.grammar&&ai.grammar.length?h('div',{},h('b',{text:'قواعد:'}),...ai.grammar.filter(g=>g&&g.wrong&&g.correct).map(g=>h('div',{class:'mist'},en(g.wrong,'wrong'),h('span',{text:' → '}),en(g.correct,'right')))):'',
      h('b',{style:'display:block;margin-top:8px',text:ai&&ai.better?'نسخة أحسن:':'إجابة نموذجية:'}),h('div',{class:'en box',style:'margin:6px 0',text:ai&&ai.better?ai.better:q[2]}),
      h('div',{class:'row'},h('button',{class:'btn ghost',on:{click:()=>ttsSay(ai&&ai.better?ai.better:q[2],0.9)}},'🔊 اسمعها'),h('button',{class:'btn',on:{click:()=>{qi=(qi+1)%IVQ.length;ask()}}},'سؤال جديد'),h('button',{class:'btn ghost',on:{click:menu}},'← رجوع')));
    if(!ai)card.append(h('p',{class:'mute',style:'font-size:12px',text:'التقييم ده بسيط (طول وهيكل). فعّل مفتاح Gemini من ⚙️ للتقييم الذكي للقواعد والنسخة الأحسن.'}));
    if(window.Cat)Cat.react(score>=4?'ok':'idle');root.replaceChildren(card)}
  function listen(){
    let rate=LS.get('yw.iv.rate',0.9),n=0,tot=0,fails=0;const seq=FASTS.slice().sort(()=>Math.random()-.5);
    function round(){
      if(n>=6){const avg=Math.round(tot/n);LS.set('yw.iv.rate',rate);LS.set('yw.pxp',(Number(LS.get('yw.pxp',0))||0)+avg);root.replaceChildren(h('div',{class:'card'},h('h2',{text:'خلّصت: دقة '+avg+'%'}),h('p',{class:'mute',text:'السرعة الجاية: '+rate.toFixed(2)+'×. '+(avg>=85?'ممتاز، السرعة هتزيد.':avg<60?'السرعة هتقل شوية.':'كمّل بنفس السرعة.')}),h('button',{class:'btn',on:{click:listen}},'جولة تانية'),h('button',{class:'btn ghost',on:{click:menu}},'← رجوع')));return}
      const s=seq[n%seq.length];const inp=h('input',{class:'en',style:'width:100%;padding:12px;font-size:17px;border-radius:12px;border:1px solid var(--line);direction:ltr',placeholder:'اكتب اللي سمعته',autocomplete:'off',autocapitalize:'off',spellcheck:'false'});
      const card=h('div',{class:'card'},h('div',{class:'row',style:'justify-content:space-between'},h('span',{class:'pill',text:(n+1)+' / 6'}),h('span',{class:'pill',text:'السرعة '+rate.toFixed(2)+'×'})),h('div',{class:'row',style:'margin:12px 0'},h('button',{class:'btn',on:{click:()=>ttsSay(s,rate)}},'🔊 اسمع'),h('button',{class:'btn ghost',on:{click:()=>ttsSay(s,Math.max(0.6,rate-0.3))}},'🐢 أبطأ')),inp);
      const sub=h('button',{class:'btn',style:'margin-top:8px',on:{click:function(){const a=lcsAcc(s,inp.value);tot+=a;n++;this.remove();inp.disabled=true;if(a<80)addCards([{kind:'vocab',front:s,back:'اسمعها وافهمها',note_ar:'',note_en:''}]);rate=a>=85?Math.min(1.6,rate+0.1):a<60?Math.max(0.6,rate-0.1):rate;card.append(h('div',{class:'mist',style:'margin-top:8px;border-inline-start:4px solid '+(a>=80?'#16a34a':'#dc2626')},h('b',{text:'دقة '+a+'%'}),h('div',{class:'en',text:s})),h('button',{class:'btn',style:'margin-top:8px',on:{click:round}},'التالي'))}}},'تأكيد');
      card.append(sub);root.replaceChildren(card);setTimeout(()=>{ttsSay(s,rate);try{inp.focus()}catch(e){}},300)}
    round()}
  menu()}
