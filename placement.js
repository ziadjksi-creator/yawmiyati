/* يومياتي — اختبار المستوى القصير (24 سؤال، 5–8 دقايق). بيستبدل openPlacement القديمة.
   النتيجة تقدير A2/B1/B2 من إجاباتك بس — مش شهادة. مفيش نسبة نطق: الكلام اختياري وبيتسجّل عدد كلماتك بس ومابيأثرش على المستوى. */
(function(){
const C=()=>window.ywConfig.placement,K='yw.placement.v2';
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
window.ywPlacementLast=()=>{try{return JSON.parse(localStorage.getItem(K)||'null')}catch(e){return null}};
window.openPlacement=function(){
  const core=window.ywPlaceCore,cfg=C();
  const ov=h('div',{class:'modal'}),card=h('div',{class:'card',style:'max-width:480px;width:100%;max-height:92vh;overflow:auto'});ov.append(card);document.body.append(ov);
  /* ترتيب متدرج: A2 ثم B1 ثم B2، وبعدد perBand من كل مستوى */
  const qs=[];core.BANDS.forEach(b=>qs.push(...core.BANK.map((q,i)=>Object.assign({id:i},q)).filter(q=>q.band===b).slice(0,cfg.perBand)));
  const ans=[],wrong=[];let i=0,spk=null;
  const bar=()=>h('div',{class:'row',style:'justify-content:space-between'},h('span',{class:'pill',text:'اختبار المستوى (تقدير)'}),h('span',{class:'pill',text:Math.min(i+1,qs.length)+' / '+qs.length}));
  function intro(){card.replaceChildren(h('div',{style:'font-size:36px',text:'🎯'}),h('h2',{text:'اختبار مستوى قصير'}),
    h('p',{text:qs.length+' سؤال تقريبًا '+cfg.minutes+' دقايق: مفردات، سمع، قواعد، وسؤال كلام اختياري.'}),
    h('p',{class:'mute',text:'⚠️ النتيجة تقدير بيساعد يحدد نقطة البداية — مش شهادة ومش اختبار رسمي. لو سؤال صعب جاوب بأقرب إجابة أو دوس "مش عارف".'}),
    h('button',{class:'btn',style:'width:100%',on:{click:ask}},'ابدأ'),h('button',{class:'btn ghost',style:'width:100%;margin-top:6px',on:{click:()=>ov.remove()}},'مش دلوقتي'))}
  function rec(q,ok){ans.push({band:q.band,type:q.type,ok});if(!ok)wrong.push(q.id);i++;ask()}
  function ask(){
    if(i>=qs.length)return speak();const q=qs[i];
    const order=shuf(q.opts.map((o,k)=>k)),fb=h('button',{class:'btn ghost',style:'font-size:12px;margin-top:6px',on:{click:()=>ywReportItem('placement',q.id,q.say||q.q)}},'⚠️ فيه غلط؟');
    const opts=order.map(k=>h('button',{class:'btn ghost'+(q.type==='grammar'||q.type==='vocab'?' en':''),style:'display:block;width:100%;margin:6px 0;text-align:start',on:{click:()=>rec(q,k===q.a)}},q.opts[k]));
    const dont=h('button',{class:'btn ghost',style:'margin-top:4px',on:{click:()=>rec(q,false)}},'مش عارف');
    const kids=[bar()];
    if(q.type==='listen'){let plays=0;const play=h('button',{class:'btn',on:{click:()=>{if(plays>=cfg.listenPlays)return toast('اتسمعت '+cfg.listenPlays+' مرات');plays++;ttsSay(q.say,1);if(plays>=cfg.listenPlays)play.disabled=true}}},'🔊 اسمع (مرتين)');
      kids.push(h('p',{class:'mute',text:'اسمع الجملة من غير ما تشوف النص، واختار المعنى.'}),play,h('h3',{style:'margin:10px 0',text:q.q}))}
    else if(q.type==='vocab')kids.push(h('h3',{class:'en',style:'margin:12px 0',text:q.q}));
    else kids.push(h('h3',{class:'en',style:'margin:12px 0',text:q.q}));
    card.replaceChildren(...kids,...opts,dont,fb)}
  function speak(){
    const box=h('div');card.replaceChildren(h('span',{class:'pill',text:'سؤال كلام (اختياري — مابيأثرش على المستوى)'}),h('h3',{class:'en',style:'margin:12px 0',text:'Tell me about your job.'}),
      h('p',{class:'mute',text:'جاوب بصوتك في 2–3 جمل. هنسجّل عدد كلماتك بس.'}),box,h('button',{class:'btn ghost',style:'margin-top:8px',on:{click:()=>end()}},'تخطّي'));
    try{ywSayBox(box,'🎤 جاوب',(v,sec,typed)=>{try{const M=tkMetrics(v);spk={n:M.n,conn:M.conn,typed:!!typed}}catch(e){}end()},{okText:'النتيجة',limit:cfg.speakLimitWords})}catch(e){end()}}
  function end(){
    const est=core.estimate(ans,cfg.passBand),lvl=est.lvl,d=(typeof today!=='undefined'?today:new Date().toISOString().slice(0,10));
    const rec2={v:2,lvl,low:est.low,date:d,bands:est.bands,types:est.types,right:est.right,total:est.total,wrong,speak:spk,estimate:true};
    try{localStorage.setItem(K,JSON.stringify(rec2));localStorage.setItem('yw.level',JSON.stringify({lvl,date:d}));localStorage.setItem('yw.place.v1','{}')}catch(e){}
    try{window.ywTrack&&ywTrack.setStart(est.low?'A1':lvl)}catch(e){}
    seed(rec2).then(n=>{rec2.seeded=n;try{localStorage.setItem(K,JSON.stringify(rec2))}catch(e){}});
    try{ywEv&&ywEv({type:'placement',skill:null,lvl})}catch(e){}
    const row=(a,b)=>h('div',{class:'row',style:'justify-content:space-between;padding:6px 0;border-top:1px solid var(--line)'},h('span',{text:a}),h('b',{text:b}));
    const T={vocab:'مفردات',listen:'سمع',grammar:'قواعد'};
    card.replaceChildren(h('div',{style:'font-size:40px',text:'🎯'}),h('h2',{text:'مستواك التقديري: '+lvl}),
      h('p',{class:'warn',text:'ده تقدير من '+est.total+' سؤال — مش شهادة ومش اختبار رسمي. ممكن يتغير لو أعدت الاختبار.'}),
      ...core.TYPES.map(t=>row(T[t],est.types[t][0]+' / '+est.types[t][1])),
      row('الإجمالي',est.right+' / '+est.total),
      spk?row('كلامك',spk.n+' كلمة (للعلم بس)'):'',
      h('p',{style:'margin-top:8px',text:est.low?'هنبدأ المسار من الأساسيات (A1) عشان تبني على أرض ثابتة.':'هنبدأ المسار من أول وحدات '+lvl+'. اللي قبلها هتفضل مفتوحة للمراجعة.'}),
      h('p',{class:'mute',text:'🧠 ضفنالك دفعة مراجعة أولى (كلمات غلطت فيها + كلمات شغل من مستواك).'}),
      h('button',{class:'btn',style:'width:100%',on:{click:()=>{ov.remove();show('today')}}},'تمام'))}
  intro();
  async function seed(r){
    const cards=[];
    (r.wrong||[]).forEach(id=>{const q=core.BANK[id];if(!q)return;
      if(q.type==='vocab')cards.push({kind:'vocab',front:q.word[0],back:q.word[1],note_ar:'',note_en:'',reviewed:false});
      else if(q.type==='grammar')cards.push({kind:'mistake',front:q.q.replace('___','…'),back:q.opts[q.a],note_ar:'',note_en:'',reviewed:false})});
    const mx=cfg.missedMax,out=cards.slice(0,mx),band=r.low?'A2':r.lvl;
    (core.SEEDS[band]||[]).slice(0,cfg.seedWords).forEach(w=>out.push({kind:'vocab',front:w[0],back:w[1],note_ar:'',note_en:'',reviewed:false}));
    try{return await addCards(out)}catch(e){return 0}}
};
})();
