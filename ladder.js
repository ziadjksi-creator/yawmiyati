/* يومياتي — 🪜 سلّم الكلمة: كل يوم فكرة واحدة على 3 درجات + تمرين اختار الدرجة المناسبة للموقف.
   الغلط بيدخل المراجعة (FSRS). كل المحتوى مكتوب بالذكاء الاصطناعي ومعلّم reviewed:false مع زرار "فيه غلط؟". */
(function(){
const G=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const P=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const LD=window.ywLadder,CF=()=>window.ywConfig.ladder,K='yw.ladder.v1',KA='yw.ladder.ai.v1';
const day=()=>typeof today!=='undefined'?today:new Date().toISOString().slice(0,10);
const aiList=()=>{const a=G(KA,[]);return Array.isArray(a)?a.filter(l=>LD.validateOne(l,CF().minRungs).length===0):[]};
const all=()=>LD.LADDERS.concat(aiList());
const state=()=>{const s=G(K,{});s.pick=s.pick||{};s.days=s.days||{};s.ai=s.ai||{};return s};
window.ywLadderToday=function(){const s=state(),d=day();let id=s.pick[d],l=id&&all().find(x=>x.id===id);
  if(!l){l=LD.pickDaily(LD.LADDERS,d);s.pick[d]=l.id;const ks=Object.keys(s.pick).sort();while(ks.length>60)delete s.pick[ks.shift()];P(K,s)}return l};
const askAI=async p=>{if(typeof askJSON==='function'&&typeof sample!=='undefined'&&sample)return await askJSON(p);throw new Error('no_ai')};
window.ywLadderGen=async function(){
  const s=state(),d=day(),used=s.ai[d]||0,c=CF();
  if(used>=c.aiDailyMax)return{err:'وصلت للحد اليومي ('+c.aiDailyMax+' مرات). جرّب بكرة.'};
  const have=all();const prompt='You are an English teacher for an Egyptian B1 learner who works in retail/supply. Create '+c.aiBatch+' NEW "word ladders". Each ladder = one idea in 3 degrees (mild, stronger, strongest). Avoid these themes: '+have.slice(-40).map(l=>l.theme).join(', ')+'. Return ONLY JSON: {"ladders":[{"id":"short-lowercase-id","theme":"mild word","rungs":[{"w":"word1","ar":"Egyptian Arabic meaning","ex":"English example sentence using word1 in a work situation","when":"Arabic: when to use this degree"},{...2},{...3}],"sits":["Arabic description of a situation that needs rung 1","situation for rung 2","situation for rung 3"]}]}. Exactly 3 rungs and 3 sits, in the same order. Examples must contain the exact word.';
  let r;try{r=await askAI(prompt)}catch(e){return{err:e&&e.message==='no_ai'?'الذكاء الاصطناعي مش متاح دلوقتي (محتاج نت + مفتاح/Endpoint).':'فشل التوليد: '+((e&&e.message)||e)}}
  s.ai[d]=used+1;const cur=aiList(),ok=[];
  (r&&Array.isArray(r.ladders)?r.ladders:[]).forEach(x=>{const l=LD.sanitize(x,c.minRungs,all().concat(ok));if(l)ok.push(l)});
  if(!ok.length){P(K,s);return{err:'الرد جه بصيغة غلط ومفيش سلالم صالحة. جرّب تاني.'}}
  P(KA,cur.concat(ok).slice(-60));P(K,s);return{n:ok.length,ladders:ok}};
window.viewLadder=function(m){
  const root=h('div');m.append(root);let L=window.ywLadderToday();
  const st=state(),done=st.days[day()];
  const say=t=>{try{ttsSay(t,0.95)}catch(e){}};
  function learn(){
    const rungs=L.rungs.map((r,i)=>h('div',{class:'card',style:'margin:8px 0;margin-inline-start:'+(i*16)+'px;border-inline-start:4px solid var(--accent,#2a7)'},
      h('div',{class:'row',style:'justify-content:space-between;align-items:center'},h('b',{class:'en',style:'font-size:20px',text:(i+1)+'. '+r.w}),h('button',{class:'btn ghost',on:{click:()=>say(r.w+'. '+r.ex)},'aria-label':'اسمع'},'🔊')),
      h('div',{text:r.ar}),h('div',{class:'en box',style:'margin:6px 0',text:r.ex}),h('div',{class:'mute',style:'font-size:13px',text:'تستخدمها: '+r.when})));
    root.replaceChildren(h('div',{class:'card'},h('h2',{text:'🪜 سلّم الكلمة النهارده'}),
      h('p',{class:'mute',text:'فكرة واحدة بـ3 درجات: من الأخف للأقوى. اتعلّم مين يناسب إيه، وبعدين جرّب تمرين قصير.'}),
      L.ai?h('div',{class:'pill',text:'🤖 مولّد بالـAI — لسه ماتراجعش'}):h('div',{class:'pill',text:'✍️ مكتوب بالـAI — لسه ماتراجعش بشري'})),
      ...rungs,
      h('div',{class:'row',style:'gap:8px;flex-wrap:wrap;margin-top:8px'},
        h('button',{class:'btn',on:{click:()=>quiz()}},done?'🔁 تمرين تاني':'▶ ابدأ التمرين'),
        h('button',{class:'btn ghost',on:{click:()=>ywReportItem('ladder',L.id,L.rungs.map(r=>r.w).join(' > '))}},'⚠️ فيه غلط؟')),
      done?h('p',{class:'mute',text:'✅ خلّصت تمرين النهارده: '+done.right+' / '+done.total}):'',
      aiBox())}
  function aiBox(){const out=h('div',{class:'mute',style:'margin-top:6px'}),used=state().ai[day()]||0;
    return h('div',{class:'box',style:'margin-top:12px'},h('b',{text:'🤖 كمّل بسلالم جديدة'}),h('div',{class:'mute',style:'font-size:13px',text:'بيولّد '+CF().aiBatch+' سلالم بنفس الشكل، بيتفحصوا قبل ما يتحفظوا. النهارده: '+used+' / '+CF().aiDailyMax+'. (الصياغة من الـAI ولسه ماتراجعتش — لو لقيت غلط دوس "فيه غلط؟")'}),
      h('button',{class:'btn ghost',style:'margin-top:6px',on:{click:async function(){this.disabled=true;out.textContent='بولّد…';const r=await window.ywLadderGen();this.disabled=false;
        if(r.err){out.textContent=r.err;return}out.textContent='اتضاف '+r.n+' سلّم جديد ✅ (هتظهر في الأيام الجاية)'}}},'ولّد سلالم'),out)}
  function quiz(){
    const qs=LD.exercise(L,CF().exerciseQuestions);let i=0,right=0;const missed=[];
    const draw=()=>{if(i>=qs.length)return finish();const q=qs[i];
      root.replaceChildren(h('div',{class:'card'},h('div',{class:'row',style:'justify-content:space-between'},h('span',{class:'pill',text:'تمرين السلّم'}),h('span',{class:'pill',text:(i+1)+' / '+qs.length})),
        h('h3',{style:'margin:12px 0',text:'أنهي كلمة تناسب الموقف؟'}),h('div',{class:'box',style:'margin-bottom:8px',text:q.sit}),
        ...q.opts.map((o,k)=>h('button',{class:'btn ghost en',style:'display:block;width:100%;margin:6px 0',on:{click:()=>answer(k)}},o)),
        h('button',{class:'btn ghost',style:'font-size:12px;margin-top:6px',on:{click:()=>ywReportItem('ladder',L.id+'#'+i,q.sit)}},'⚠️ فيه غلط؟')))};
    const answer=k=>{const q=qs[i],good=k===q.a;if(good)right++;else missed.push(q.rung);
      root.replaceChildren(h('div',{class:'card'},h('h3',{text:good?'✅ صح':'❌ مش دي'}),h('div',{class:'box',text:q.sit}),
        h('p',{},h('b',{class:'en',text:q.rung.w}),' — '+q.rung.ar),h('div',{class:'mute',text:q.rung.when}),h('div',{class:'en box',style:'margin:6px 0',text:q.rung.ex}),
        h('button',{class:'btn',on:{click:()=>{i++;draw()}}},i+1>=qs.length?'النتيجة':'التالي')))};
    const finish=async()=>{const s=state();s.days[day()]={id:L.id,right,total:qs.length};const ks=Object.keys(s.days).sort();while(ks.length>120)delete s.days[ks.shift()];P(K,s);
      let n=0;if(missed.length){try{n=await addCards(missed.map(r=>({kind:'vocab',front:r.w,back:r.ar,note_ar:r.when,note_en:r.ex,reviewed:false})))}catch(e){}}
      root.replaceChildren(h('div',{class:'card'},h('div',{style:'font-size:40px',text:right===qs.length?'🎉':'👍'}),h('h2',{text:right+' / '+qs.length}),
        h('p',{text:missed.length?(n?'ضفنا '+n+' كلمة من اللي غلطت فيها للمراجعة 🧠':'الكلمات اللي غلطت فيها موجودة في المراجعة أصلًا.'):'كل الدرجات صح!'}),
        h('button',{class:'btn',on:{click:()=>{show('learn')}}},'تمام'),h('button',{class:'btn ghost',style:'margin-inline-start:8px',on:{click:()=>learn()}},'ارجع للسلّم')))};
    draw()}
  learn()};
try{SUBS.learn.push(['ladder','🪜 سلّم الكلمة',m=>viewLadder(m)]);ROUTE.ladder=['learn','ladder']}catch(e){}
})();
