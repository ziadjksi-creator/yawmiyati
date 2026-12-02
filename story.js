/* يومياتي — 📚 قصة "أول شهر لحسن": حلقات 2–3 دقايق (قراءة + سماع + 3 أسئلة + جملتين shadowing). كلمات الحلقة بتدخل المراجعة.
   الحلقة الأخيرة بتفتح حوار roleplay من القصة. الصوت = صوت الجهاز (TTS). كل المحتوى reviewed:false. */
(function(){
const G=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const P=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const ST=window.ywStory,K='yw.story.v1',CF=()=>window.ywConfig.story;
const day=()=>typeof today!=='undefined'?today:new Date().toISOString().slice(0,10);
const state=()=>{const s=G(K,{});s.done=s.done||{};return s};
const say=(t,r)=>{try{ttsSay(t,r||0.95)}catch(e){}};
window.ywStoryProgress=()=>{const s=state();return ST.STORIES.map(st=>({id:st.id,done:st.episodes.filter(e=>s.done[st.id+':'+e.n]).length,total:st.episodes.length}))};
window.viewStory=function(m){
  const root=h('div');m.append(root);const story=ST.STORIES[0];
  const isDone=n=>!!state().done[story.id+':'+n],unlocked=n=>n===1||isDone(n-1)||isDone(n);
  function list(){
    root.replaceChildren(h('div',{class:'card'},h('h2',{text:'📚 '+story.title}),h('p',{class:'mute',text:story.desc}),
      h('div',{class:'box',style:'font-size:13px'},'كل حلقة 2–3 دقايق: اقرا، اسمع بصوت أمريكي (صوت الجهاز)، جاوب 3 أسئلة، وكرّر جملتين. كلمات الحلقة بتتضاف للمراجعة. النص مكتوب بالـAI ولسه ماتراجعش بشري.')),
      ...story.episodes.map(e=>{const d=state().done[story.id+':'+e.n],lock=!unlocked(e.n);
        return h('div',{class:'card',style:'margin:8px 0;opacity:'+(lock?.5:1)},h('div',{class:'row',style:'justify-content:space-between;align-items:center'},
          h('div',{},h('b',{text:'حلقة '+e.n+': '+e.title}),h('div',{class:'mute',style:'font-size:12px',text:e.role+(d?' • ✅ '+d.right+'/'+d.total:'')})),
          (()=>{const b=h('button',{class:'btn'+(d?' ghost':''),on:{click:()=>open(e)}},lock?'مقفولة':(d?'🔁':'▶'));if(lock)b.disabled=true;return b})()))}))}
  function open(e){
    let hidden=false;const box=h('div',{class:'en',style:'line-height:2'});
    const paint=()=>box.replaceChildren(...e.sentences.map(s=>h('div',{style:'display:flex;gap:6px;align-items:flex-start'},h('button',{class:'iconbtn sm',title:'اسمع',on:{click:()=>say(s)}},'🔊'),h('span',{class:hidden?'mute':'',text:hidden?'••••••••••':s}))));paint();
    root.replaceChildren(h('div',{class:'card'},h('div',{class:'row',style:'justify-content:space-between'},h('h2',{style:'margin:0',text:'حلقة '+e.n+': '+e.title}),h('span',{class:'pill',text:e.role})),
      h('p',{class:'mute',text:'1) اقرا واسمع. جرّب تسمع من غير نص بعد ما تفهم.'}),box,
      h('div',{class:'row',style:'gap:8px;flex-wrap:wrap;margin-top:8px'},
        h('button',{class:'btn',on:{click:()=>say(e.sentences.join(' '),0.92)}},'🔊 اسمع الحلقة كلها'),
        h('button',{class:'btn ghost',on:{click:()=>{hidden=!hidden;paint()}}},'👁️ إخفاء/إظهار النص'),
        h('button',{class:'btn ghost',on:{click:()=>ywReportItem('story',story.id+':'+e.n,e.title)}},'⚠️ فيه غلط؟')),
      h('button',{class:'btn',style:'width:100%;margin-top:10px',on:{click:()=>quiz(e)}},'التالي: أسئلة فهم ◀'),
      h('button',{class:'btn ghost',style:'width:100%;margin-top:6px',on:{click:list}},'← رجوع')))}
  function quiz(e){let i=0,right=0;const draw=()=>{if(i>=e.qs.length)return shadow(e,right);const q=e.qs[i];
      root.replaceChildren(h('div',{class:'card'},h('div',{class:'row',style:'justify-content:space-between'},h('span',{class:'pill',text:'أسئلة فهم'}),h('span',{class:'pill',text:(i+1)+' / '+e.qs.length})),
        h('h3',{class:'en',style:'margin:12px 0',text:q.q}),
        ...q.opts.map((o,k)=>h('button',{class:'btn ghost en',style:'display:block;width:100%;margin:6px 0;text-align:start',on:{click:()=>{const good=k===q.a;if(good)right++;
          root.replaceChildren(h('div',{class:'card'},h('h3',{text:good?'✅ صح':'❌ مش دي'}),h('p',{class:'en'},h('b',{text:'Answer: '}),q.opts[q.a]),
            h('button',{class:'btn',on:{click:()=>{i++;draw()}}},i+1>=e.qs.length?'التالي: كرّر الجمل ◀':'التالي'),
            h('button',{class:'btn ghost',style:'margin-inline-start:8px;font-size:12px',on:{click:()=>ywReportItem('story',story.id+':'+e.n+'#q'+(i+1),q.q)}},'⚠️ فيه غلط؟')))}}},o)))) };draw()}
  function shadow(e,right){let k=0;const draw=()=>{if(k>=e.shadow.length)return finish(e,right);const s=e.shadow[k];
      root.replaceChildren(h('div',{class:'card'},h('div',{class:'row',style:'justify-content:space-between'},h('span',{class:'pill',text:'كرّر بصوتك (Shadowing)'}),h('span',{class:'pill',text:(k+1)+' / '+e.shadow.length})),
        h('p',{class:'mute',text:'اسمع الجملة وبعدها قولها بصوت عالي بنفس الإيقاع. (مفيش تقييم نطق — إنت بتحكم بنفسك).'}),
        h('div',{class:'en box',style:'font-size:18px;margin:8px 0',text:s}),
        h('div',{class:'row',style:'gap:8px;flex-wrap:wrap'},h('button',{class:'btn',on:{click:()=>say(s,0.85)}},'🐢 بطيء'),h('button',{class:'btn ghost',on:{click:()=>say(s,1)}},'🔊 عادي')),
        h('button',{class:'btn',style:'width:100%;margin-top:10px',on:{click:()=>{k++;draw()}}},'قلتها ✅')))};draw()}
  async function finish(e,right){
    const s=state();s.done[story.id+':'+e.n]={right,total:e.qs.length,date:day()};P(K,s);
    let n=0;try{n=await addCards(e.words.slice(0,CF().newWordsMax).map(w=>({kind:'vocab',front:w[0],back:w[1],note_ar:'من قصة: '+e.title,note_en:'',reviewed:false})))}catch(x){}
    const last=e.n===story.episodes.length,nextE=story.episodes[e.n];
    root.replaceChildren(h('div',{class:'card'},h('div',{style:'font-size:40px',text:right===e.qs.length?'🎉':'👍'}),h('h2',{text:'خلّصت حلقة '+e.n}),h('p',{text:'فهمت '+right+' من '+e.qs.length+'.'}),
      h('p',{class:'mute',text:n?'🧠 ضفنالك '+n+' كلمات جديدة للمراجعة.':'كلمات الحلقة موجودة في المراجعة أصلًا.'}),
      last?h('div',{},h('p',{text:'ده آخر حلقة — دلوقتي دورك: اتكلم مع المورد زي حسن.'}),h('button',{class:'btn',style:'width:100%',on:{click:()=>{root.replaceChildren();window.viewScenario(root,e.roleplay)}}},'🎭 ابدأ حوار الاجتماع')):
        h('button',{class:'btn',style:'width:100%',on:{click:()=>open(nextE)}},'▶ الحلقة الجاية: '+nextE.title),
      h('button',{class:'btn ghost',style:'width:100%;margin-top:6px',on:{click:list}},'قايمة الحلقات')))}
  list()};
try{SUBS.learn.push(['story','📚 قصة حسن',m=>viewStory(m)]);ROUTE.story=['learn','story']}catch(e){}
})();
