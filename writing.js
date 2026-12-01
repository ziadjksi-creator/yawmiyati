/* يومياتي — كتابة الشغل: إيميلات و CV بتقييم ذكي + قواعد محلية احتياطية */
const WRT=[
{id:'delay',t:'📧 إيميل تأخير شحنة',ar:'اكتب إيميل لمورد بتبلّغه إن الشحنة اتأخرت يومين وبتطلب موعد جديد مؤكد.',min:35,must:['delay','confirm'],model:'Dear Mr. Ahmed,\n\nI hope you are well. I am writing to inform you that our shipment was delayed by two days. Could you please confirm the new delivery date at your earliest convenience?\n\nThank you for your cooperation.\n\nBest regards,\nOmar'},
{id:'req',t:'📧 طلب تقرير',ar:'اكتب إيميل لزميل بتطلب منه تقرير المخزون قبل نهاية اليوم بأدب.',min:25,must:['please','report'],model:'Hi Sara,\n\nCould you please share the stock report by the end of the day? I need it for tomorrow\'s meeting.\n\nThank you,\nOmar'},
{id:'followup',t:'📧 متابعة بعد المقابلة',ar:'اكتب إيميل شكر للمحاور بعد المقابلة وتأكد اهتمامك بالوظيفة.',min:40,must:['thank','position'],model:'Dear Ms. Hale,\n\nThank you for taking the time to interview me yesterday. I enjoyed learning about the team and I am very interested in the position. Please let me know if you need any further information.\n\nKind regards,\nOmar'},
{id:'decline',t:'📧 رفض طلب بلباقة',ar:'اكتب إيميل ترفض فيه طلب زيادة كمية بسبب نقص المخزون، وتقترح بديل.',min:35,must:['unfortunately','instead'],model:'Dear Khaled,\n\nThank you for your request. Unfortunately, we cannot increase the quantity because the item is out of stock. Instead, we can offer a similar product that is available now.\n\nBest regards,\nOmar'},
{id:'cvsum',t:'📄 ملخص الـCV',ar:'اكتب Professional Summary من 3 جمل لـ CV في مجال بيانات المنتجات وسلسلة الإمداد.',min:40,must:['experience','data'],model:'Detail-oriented product data specialist with several years of experience managing large catalogs. Skilled in classifying products, automating Excel workflows, and improving data accuracy. Seeking to contribute to an international supply chain team.'},
{id:'cvbul',t:'📄 إنجازات الـCV',ar:'اكتب 3 نقاط إنجازات (bullets) تبدأ بأفعال قوية وفيها أرقام.',min:25,must:['by'],model:'• Classified over 5,000 products with 98% accuracy.\n• Reduced reporting time by 60% by automating Excel pipelines.\n• Improved on-time delivery by 12% through supplier follow-up.'}
];
function wrLocal(t,task){
  const w=_iv(t),n=w.length,low=String(t).toLowerCase(),tips=[];let sc=5;
  const isMail=task.id!=='cvsum'&&task.id!=='cvbul';
  if(n<task.min){tips.push('قصير ('+n+' كلمة). المطلوب حوالي '+task.min+'+.');sc--}
  if(isMail){
    if(!/\b(dear|hi|hello)\b/.test(low)){tips.push('ابدأ بتحية: Dear … أو Hi …');sc--}
    if(!/\b(regards|thanks|thank you|sincerely)\b/.test(low)){tips.push('اختم بـ Best regards أو Thank you.');sc--}
    if(!/\b(please|could you|would you|kindly)\b/.test(low)&&task.id!=='followup'){tips.push('استخدم صيغة مهذبة: Could you please…');sc--}
  }
  const miss=task.must.filter(k=>!low.includes(k));if(miss.length){tips.push('ناقصك كلمات مفتاحية: '+miss.join(', '));sc--}
  if(/\bi\s/.test(String(t))&&/(^|[.!?]\s*)i\b/.test(String(t))){tips.push('الضمير I بحرف كبير دايمًا.');sc--}
  if(/\bi am agree|\bhe have\b|\bi have \d+ years old/i.test(t)){tips.push('فيه خطأ قواعد واضح (am agree / have years old).');sc--}
  return{score:Math.max(1,sc),tips,n}}
function viewWriting(root){
  const H=()=>{try{return LS.get('yw.wr.v1',[])||[]}catch(e){return[]}};
  function menu(){const hs=H();root.replaceChildren(h('div',{class:'card'},h('h2',{text:'✍️ كتابة الشغل'}),h('p',{class:'mute',text:'إيميلات و CV بالإنجليزي. تكتب، والتطبيق يقيّم ويديك نسخة أحسن. '+(hs.length?'خلّصت '+hs.length+' تمرين، متوسطك '+(hs.reduce((a,x)=>a+x.s,0)/hs.length).toFixed(1)+'/5.':'')}),
    ...WRT.map(k=>h('button',{class:'btn ghost',style:'display:block;width:100%;margin:6px 0;text-align:right',on:{click:()=>task(k)}},k.t))))}
  function task(k){
    const ta=h('textarea',{class:'en',style:'width:100%;min-height:150px;padding:10px;border-radius:12px;border:1px solid var(--line);direction:ltr',placeholder:'Write here...'});
    const go=h('button',{class:'btn',on:{click:()=>{const v=ta.value.trim();if(v.split(/\s+/).length<5)return toast('اكتب كام جملة الأول');result(k,v)}}},'قيّم كتابتي');
    root.replaceChildren(h('div',{class:'card'},h('h2',{text:k.t}),h('p',{text:k.ar}),ta,h('div',{class:'row',style:'margin-top:8px'},go,h('button',{class:'btn ghost',on:{click:menu}},'← رجوع'))))}
  async function result(k,t){
    const L=wrLocal(t,k);let ai=null;root.replaceChildren(h('div',{class:'card'},h('p',{text:'بقيّم كتابتك... ⏳'})));
    if(typeof askJSON==='function'&&typeof sample!=='undefined'&&sample){try{ai=await askJSON('You are a business-English writing coach for an Egyptian Arabic speaker applying to international companies. Task: "'+k.ar.replace(/"/g,"'")+'" Student text: """'+t.replace(/"/g,"'")+'""" Return ONLY JSON {"score":1-5,"good":"one short Arabic sentence","fixes":["up to 3 short Arabic tips"],"grammar":[{"wrong":"","correct":""}],"better":"the improved full text, same length, natural professional"}')}catch(e){}}
    const score=ai&&ai.score?Math.max(1,Math.min(5,Math.round(ai.score))):L.score,tips=ai&&ai.fixes&&ai.fixes.length?ai.fixes:L.tips,better=ai&&ai.better?ai.better:k.model;
    const hs=H();hs.push({d:today,id:k.id,s:score});LS.set('yw.wr.v1',hs.slice(-60));LS.set('yw.pxp',(Number(LS.get('yw.pxp',0))||0)+score*4);
    if(ai&&ai.grammar&&typeof addCards==='function'){try{const g=ai.grammar.filter(x=>x&&x.wrong&&x.correct).slice(0,3);if(g.length)addCards(g.map(x=>({kind:'mistake',front:x.wrong,back:x.correct,note_ar:'غلطة كتابة'})))}catch(e){}}
    root.replaceChildren(h('div',{class:'card'},h('h2',{text:'التقييم: '+'⭐'.repeat(score)+' ('+score+'/5)'}),ai&&ai.good?h('p',{text:'👍 '+ai.good}):'',
      ...(tips.length?[h('b',{text:'عدّل:'}),...tips.map(x=>h('div',{class:'mist',text:'• '+x}))]:[h('p',{text:'هيكل ممتاز! 🎉'})]),
      ai&&ai.grammar&&ai.grammar.length?h('div',{},h('b',{text:'قواعد:'}),...ai.grammar.filter(g=>g&&g.wrong&&g.correct).map(g=>h('div',{class:'mist'},en(g.wrong,'wrong'),h('span',{text:' → '}),en(g.correct,'right')))):'',
      h('b',{style:'display:block;margin-top:8px',text:ai&&ai.better?'نسخة أحسن:':'نموذج:'}),h('div',{class:'en box',style:'margin:6px 0;white-space:pre-wrap',text:better}),
      !ai?h('p',{class:'mute',style:'font-size:12px',text:'تقييم بسيط (هيكل وكلمات). فعّل Puter أو مفتاح من ⚙️ للتقييم الذكي.'}):'',
      h('div',{class:'row'},h('button',{class:'btn ghost',on:{click:()=>ttsSay(better,0.9)}},'🔊 اسمعه'),h('button',{class:'btn',on:{click:menu}},'تمرين تاني'))))}
  menu()}
