/* يومياتي — عن نفسي وشغلي: تعريف بنفسك + شرح طريقة شغلك، بسلّم 5 مراحل لحد الطلاقة */
const WF_KEY='yw.wf.v1';
const WF_TASKS=['classify new products into categories','clean and enrich product data','match Arabic and English product names','follow up on supplier fill rate','plan stock distribution to branches','build automated Excel reports','reconcile receipts with purchase orders','analyze sales and stock levels'];
const WF_TOOLS=['Excel','Power Query','Python','n8n','the ERP system','Power Automate'];
const WF_PROC=[
 {id:'p_class',t:'إزاي بتصنّف منتج جديد',q:'How do you classify a new product?',steps:['First, I receive the product name and barcode from the supplier.','Then, I check the brand and translate the Arabic name into English.','After that, I choose the right category and sub-category.','Next, I add the missing details, like size and type.','Finally, I review the data and upload it to the system.']},
 {id:'p_delay',t:'لما مورد يتأخر',q:'What do you do when a supplier is late?',steps:['First, I check which items are late and how much stock we have left.','Then, I call or email the supplier to get a confirmed new date.','After that, I tell my manager and the branches about the risk.','If the delay is long, I look for an alternative product or supplier.','Finally, I track the delivery until it arrives and update the fill-rate report.']},
 {id:'p_dist',t:'توزيع المخزون على الفروع',q:'How do you decide how much stock each branch gets?',steps:['First, I look at the sales of each branch over the last weeks.','Then, I calculate how many days of stock each branch has.','After that, I give more to the branches with high sales and low stock.','I also round the quantities to full cartons.','Finally, I send the distribution plan to the warehouse.']},
 {id:'p_rep',t:'التقرير اليومي/الشهري',q:'Can you explain how you prepare your report?',steps:['First, I export the data from the system.','Then, I clean it in Excel and remove duplicates.','After that, I use formulas and pivot tables to calculate the key numbers.','Next, I highlight the top suppliers and the main problems.','Finally, I send a short summary with clear numbers to my manager.']}];
const WF_FOLLOW={intro:['What do you enjoy most about your job?','Why do you want to leave your current company?','What is your biggest strength?','Where do you see yourself in five years?'],day:['What is the hardest part of your day?','How do you organize your priorities?','Who do you work with the most?'],star:['What would you do differently next time?','How did your manager react?','What did you learn from it?'],proc:['What tools do you use for this?','What is the most common mistake in this process?','How long does it usually take?','How do you check that the result is correct?']};
const WF_STAGES=[['👂','اسمع واقرا','اسمع النص بصوت واضح واقراه'],['🗣️','قلّد','اقرا النص بصوتك — المطلوب دقة 85%'],['🔑','كلمات مفتاحية بس','النص مستخبي؛ عندك الكلمات المفتاحية بس — غطّي 70% من الأفكار'],['🎯','من دماغك','من غير أي نص — 70% أفكار، سرعة 90+ كلمة/دقيقة، حشو قليل'],['🔥','أسئلة متابعة','الطرف التاني بيسألك أسئلة مفاجئة عن نفس الموضوع']];
const WF_STOP=new Set('the a an and to of in at for on with my i i\'m is are am it this that we our you your by as be from or so then first after next finally also like have has was were very more most can will just some any each every their them they looking thing things really usually want would could should there where which about other these those when what'.split(' '));
const wfAdd=(d,n)=>{const x=new Date(Date.parse(d)+n*864e5);return x.toISOString().slice(0,10)};
function wfDue(){const D=wfLoad();return Object.keys(D.scripts||{}).filter(id=>{const p=(D.prog||{})[id]||{};return (p.stage||0)>=5&&p.due&&p.due<=today})}
const wfLoad=()=>LS.get(WF_KEY,{profile:null,scripts:{},prog:{}})||{profile:null,scripts:{},prog:{}};
const wfSave=d=>LS.set(WF_KEY,d);
function wfKeywords(t){return t.split(/(?<=[.!?])\s+/).map(s=>{const w=s.replace(/[^A-Za-z0-9' -]/g,' ').split(/\s+/).filter(x=>x.length>3&&!WF_STOP.has(x.toLowerCase()));return w.sort((a,b)=>b.length-a.length).slice(0,2)}).flat().filter((x,i,a)=>a.findIndex(y=>y.toLowerCase()===x.toLowerCase())===i).slice(0,14)}
function wfCover(kw,said){const s=' '+_iv(said).join(' ')+' ';return kw.length?kw.filter(k=>{const r=_iv(k)[0]||'';return r&&(s.includes(' '+r+' ')||s.includes(' '+r.slice(0,Math.max(4,r.length-2))))}).length/kw.length*100:0}
function wfScripts(P){
  const t=P.tasks.length?P.tasks:WF_TASKS.slice(0,3),tl=(P.tools.length?P.tools:['Excel']).join(', ').replace(/, ([^,]*)$/,' and $1');
  const yrs=P.years?P.years+' years of experience':'solid experience',co=P.company||'a large retail company',ach=P.ach||'I reduced the time of our weekly report by more than half by automating it in Excel';
  const out={
   intro30:{t:'🙋 تعريف 30 ثانية',kind:'intro',text:`Hi, I'm ${P.name||'Ziad'}. I work as a ${P.role||'Product Data Specialist'} at ${co}, and I have ${yrs}. My main job is to ${t[0]} and ${t[1]||t[0]}. Now I'm looking to grow my career in an international company.`},
   intro60:{t:'🙋 تعريف دقيقة كاملة',kind:'intro',text:`Hi, I'm ${P.name||'Ziad'}, and I'm a ${P.role||'Product Data Specialist'} with ${yrs}. I work at ${co}, where I handle large product catalogs in Arabic and English. On a normal day, I ${t[0]}, I ${t[1]||t[0]}, and I ${t[2]||t[0]}. I mostly use ${tl}. One thing I'm proud of is that ${ach}. I enjoy my work because clean data helps the whole team make better decisions, and now I want to bring these skills to an international team.`},
   day:{t:'📅 يوم شغل عادي',kind:'day',text:`Let me walk you through a typical day. First, I check my emails and the urgent requests from the branches. Then, I ${t[0]}. After that, I ${t[1]||t[0]}. In the afternoon, I usually ${t[2]||t[0]}, and I use ${tl} to speed things up. Finally, before I leave, I send a short update to my manager with the main numbers and any problems.`},
   star:{t:'🏆 إنجاز بطريقة STAR',kind:'star',text:`Let me give you an example. In my current job, our reports took a lot of time and had many manual mistakes. My task was to make them faster and more accurate. So I built an automated workflow using ${tl}. As a result, ${ach}, and my manager now uses the report every week to make decisions.`}};
  WF_PROC.forEach(p=>out[p.id]={t:'⚙️ '+p.t,kind:'proc',q:p.q,text:p.steps.join(' ')});
  return out}
function viewWorkTalk(m){
  const root=h('div');m.append(root);let D=wfLoad();
  async function ai(p){if(typeof askJSON==='function'&&typeof sample!=='undefined'&&sample){try{return await askJSON(p)}catch(e){}}return null}
  function setup(){
    const P=D.profile||{name:'',role:'Product Data Specialist',company:'',years:'',tasks:WF_TASKS.slice(0,3),tools:['Excel'],ach:''};
    const inp=(k,ph)=>{const i=h('input',{class:'en',value:P[k]||'',placeholder:ph,style:'width:100%;padding:10px;border-radius:10px;border:1px solid var(--line);margin:4px 0;direction:ltr'});i.oninput=()=>P[k]=i.value;return i};
    const chips=(arr,key)=>h('div',{class:'row',style:'flex-wrap:wrap;gap:6px'},...arr.map(x=>{const b=h('button',{class:'pill en',style:'border:0;cursor:pointer;'+(P[key].includes(x)?'background:var(--brand);color:#fff':'')},x);b.onclick=()=>{const i=P[key].indexOf(x);i>=0?P[key].splice(i,1):P[key].push(x);b.style.background=P[key].includes(x)?'var(--brand)':'';b.style.color=P[key].includes(x)?'#fff':''};return b}));
    root.replaceChildren(h('div',{class:'card'},h('h2',{text:'🎙️ عرّفني بشغلك'}),h('p',{class:'mute',text:'مرة واحدة: املا البيانات دي بالإنجليزي، وأنا هبني منها تعريفك وشرح شغلك. تقدر تعدّلها في أي وقت.'}),
      h('b',{text:'اسمك'}),inp('name','Ziad'),h('b',{text:'المسمى الوظيفي'}),inp('role','Product Data Specialist'),h('b',{text:'الشركة (وصف عام)'}),inp('company','a large retail company in Saudi Arabia'),h('b',{text:'سنين الخبرة'}),inp('years','3'),
      h('b',{style:'display:block;margin-top:8px',text:'مهامك (اختار 3 أو أكتر)'}),chips(WF_TASKS,'tasks'),h('b',{style:'display:block;margin-top:8px',text:'أدواتك'}),chips(WF_TOOLS,'tools'),
      h('b',{style:'display:block;margin-top:8px',text:'إنجاز فيه رقم (بالإنجليزي)'}),inp('ach','I cut the weekly report time from 4 hours to 1 hour'),
      h('div',{class:'row',style:'margin-top:10px'},h('button',{class:'btn',on:{click:()=>{if(P.tasks.length<2)return toast('اختار مهمتين على الأقل');D.profile=P;D.scripts=wfScripts(P);D.prog=D.prog||{};wfSave(D);toast('اتبنى تعريفك وشرح شغلك ✅');menu()}}},'ابني سكربتاتي'),D.profile?h('button',{class:'btn ghost',on:{click:menu}},'← رجوع'):'')))}
  function stageOf(id){return (D.prog[id]||{}).stage||0}
  function menu(){
    if(!D.profile)return setup();
    const ids=Object.keys(D.scripts),tot=ids.length*5,done=ids.reduce((a,id)=>a+stageOf(id),0),pct=Math.round(done/tot*100);
    const lvl=pct<20?'بداية':pct<45?'B1 — بتقول المحفوظ':pct<70?'B1+ — بتتكلم من الكلمات المفتاحية':pct<90?'B2 — بتشرح من دماغك':'C1 — طلاقة في شغلك';
    const due=wfDue();
    root.replaceChildren(due.length?h('button',{class:'card',style:'display:block;width:100%;text-align:start;cursor:pointer;border:2px solid #f59e0b',on:{click:()=>ambush(due[0])}},h('b',{text:'🎯 كمين مفاجئ: '+due.length+' سكربت قديم'}),h('div',{class:'mute',style:'font-size:13px',text:'من غير مراجعة: قول السكربت من دماغك وجاوب سؤالين. ده اللي بيضمن إنك متنساهوش قبل المقابلة.'})):'',h('div',{class:'card hero2'},h('h2',{text:'🎙️ عن نفسي وشغلي'}),h('div',{text:'طلاقتك في الكلام عن شغلك: '+pct+'% • '+lvl}),h('div',{class:'bar'},h('i',{style:'width:'+pct+'%'})),
        h('p',{class:'mute',style:'font-size:13px',text:'كل سكربت ليه 5 مراحل: اسمع ← قلّد ← كلمات مفتاحية ← من دماغك ← أسئلة مفاجئة. خلّص الخمسة = تقدر تتكلم عنه بطلاقة في أي مقابلة أو اجتماع.'})),
      ...ids.map(id=>{const s=D.scripts[id],st=stageOf(id);return h('button',{class:'card',style:'display:block;width:100%;text-align:start;cursor:pointer;border:1px solid var(--line)',on:{click:()=>open(id)}},
        h('div',{class:'row',style:'justify-content:space-between'},h('b',{text:s.t}),h('span',{class:'pill',text:st>=5?'✅ طلاقة'+((D.prog[id]||{}).due?' • كمين '+(D.prog[id].due<=today?'النهارده':D.prog[id].due.slice(5)):''):WF_STAGES[st][0]+' مرحلة '+(st+1)+'/5'})),h('div',{class:'bar'},h('i',{style:'width:'+st*20+'%'})))}),
      h('div',{class:'row'},h('button',{class:'btn ghost',on:{click:setup}},'✏️ عدّل بياناتي'),h('button',{class:'btn ghost',on:{click:upgrade}},'✨ ارفع مستوى السكربتات')))}
  async function upgrade(){
    const lv=prompt('عايز السكربتات بمستوى إيه؟ اكتب B1 أو B2 أو C1','B2');if(!lv||!/^(B1|B2|C1)$/i.test(lv.trim()))return;
    root.replaceChildren(h('div',{class:'card'},h('p',{text:'بكتبهالك بمستوى '+lv.toUpperCase()+'... ⏳'})));
    const ids=Object.keys(D.scripts),src={};ids.forEach(id=>src[id]=D.scripts[id].text);
    const r=await ai('Rewrite each script for a non-native professional to speak aloud in an international job interview or meeting, at CEFR '+lv.toUpperCase()+' level. Keep all facts, first person, natural spoken English, similar length (C1 may be 20% longer with richer vocabulary and linking). Return ONLY JSON {"scripts":{"id":"text"}} for these: '+JSON.stringify(src));
    if(!r||!r.scripts){toast('محتاج AI (Puter أو مفتاح من ⚙️) عشان أرفع المستوى');return menu()}
    ids.forEach(id=>{if(r.scripts[id]&&String(r.scripts[id]).length>40){D.scripts[id].text=String(r.scripts[id]);D.scripts[id].lvl=lv.toUpperCase();D.prog[id]={stage:Math.min(stageOf(id),1),runs:(D.prog[id]||{}).runs||0}}});wfSave(D);toast('اتكتبت بمستوى '+lv.toUpperCase()+' — المراحل اتظبطت من الأول');menu()}
  function ambush(id){
    const s=D.scripts[id],kw=wfKeywords(s.text),box=h('div');let ok=0,n=0;
    root.replaceChildren(h('div',{class:'card'},h('div',{class:'row',style:'justify-content:space-between'},h('h2',{style:'margin:0',text:'🎯 كمين: '+s.t}),h('span',{class:'pill',text:'من غير مراجعة'})),s.q?h('p',{class:'en',style:'font-weight:700',text:'Q: '+s.q}):h('p',{class:'en',style:'font-weight:700',text:s.kind==='intro'?'Q: Tell me about yourself.':s.kind==='day'?'Q: What does a typical day look like for you?':'Q: Tell me about an achievement you are proud of.'}),box),h('div',{class:'row'},h('button',{class:'btn ghost',on:{click:menu}},'← رجوع')));
    const end=()=>{const p=D.prog[id]||{};const pass=ok>=2;if(pass){p.iv=Math.min(120,Math.round((p.iv||3)*2.3));p.due=wfAdd(today,p.iv)}else{p.stage=3;p.iv=3;p.due=null}p.last=today;p.runs=(p.runs||0)+1;D.prog[id]=p;wfSave(D);LS.set('yw.pxp',(Number(LS.get('yw.pxp',0))||0)+(pass?25:5));
      box.replaceChildren(h('h3',{text:pass?'🔥 نجحت في الكمين ('+ok+'/3). الكمين الجاي بعد '+p.iv+' يوم.':'💪 '+ok+'/3 — السكربت رجع لمرحلة "من دماغك" عشان تثبّته تاني.'}),h('div',{class:'row'},h('button',{class:'btn',on:{click:menu}},'تمام'),h('button',{class:'btn ghost',on:{click:()=>ttsSay(s.text,0.95)}},'🔊 النموذج')))};
    const fq=(WF_FOLLOW[s.kind]||WF_FOLLOW.proc).slice().sort(()=>Math.random()-.5);
    const follow=async()=>{if(n>=3)return end();let q=fq[n-1]||fq[0];const r=await ai('Interviewer follow-up. Candidate said: """'+s.text.replace(/"/g,"'")+'""" Ask ONE short unexpected follow-up question (max 15 words). Return ONLY JSON {"q":""}');if(r&&r.q)q=String(r.q);
      box.replaceChildren(h('span',{class:'pill',text:'سؤال '+n+'/2'}),h('p',{class:'en',style:'font-weight:700',text:'❓ '+q}));ttsSay(q,1);
      speakBox(box,async v=>{n++;const M=tkMetrics(v);let g=M.n>=18;const a=await ai('Question: "'+q+'" Answer: """'+v.replace(/"/g,"'")+'""" Clear relevant answer of 2+ sentences? Return ONLY JSON {"ok":true/false}');if(a&&typeof a.ok==='boolean')g=a.ok;if(g)ok++;toast(g?'✅':'⚠️ طوّلها وادّي سبب');follow()},'جاوب بـ 2–3 جمل')};
    box.append(h('p',{class:'mute',text:'⏱️ جاوب من دماغك فورًا — زي المقابلة الحقيقية.'}));ttsSay(box.previousSibling?box.previousSibling.textContent.replace('Q: ',''):'Tell me about yourself.',1);
    speakBox(box,(v,sec)=>{const c=Math.round(wfCover(kw,v));n=1;if(c>=60)ok++;toast((c>=60?'✅ ':'⚠️ ')+'غطيت '+c+'% من الأفكار');follow()},'اتكلم من غير نص')}
  function speakBox(box,onDone,ph){
    const ta=h('textarea',{class:'en',style:'width:100%;min-height:90px;padding:10px;border-radius:12px;border:1px solid var(--line);direction:ltr',placeholder:ph||'دوس 🎤 واتكلم، أو اكتب'});
    let lst=false,got='',t0=0,t1=0;
    const mic=h('button',{class:'btn ghost',on:{click:()=>{if(!dict){toast('المايك مش متاح. اكتب بدلها');return}if(lst){dict.stop().catch(()=>{});return}
      got=ta.value?ta.value+' ':'';t0=t0||Date.now();dict.onPartial(({text})=>{ta.value=got+(text||'')});dict.onFinal(({text})=>{got+=(text||'')+' ';ta.value=got.trim();t1=Date.now()});
      dict.onState(({state})=>{lst=state==='listening';mic.textContent=lst?'⏹️ وقّف':'🎤 اتكلم';if(!lst)t1=Date.now()});dict.start().catch(()=>toast('ماقدرتش أشغّل المايك. اكتب بدلها'))}}},'🎤 اتكلم');
    const ok=h('button',{class:'btn',on:{click:()=>{const v=ta.value.trim();if(v.split(/\s+/).length<4)return toast('قول جملتين على الأقل');if(lst)dict.stop().catch(()=>{});const sec=t0&&t1>t0?(t1-t0)/1000:0;onDone(v,sec)}}},'خلّصت ✓');
    box.append(ta,h('div',{class:'row',style:'margin-top:8px'},mic,ok))}
  function open(id){
    const s=D.scripts[id],st=Math.min(stageOf(id),4),S=WF_STAGES[st],kw=wfKeywords(s.text),box=h('div');
    const head=h('div',{class:'row',style:'justify-content:space-between'},h('h2',{style:'margin:0',text:s.t}),h('span',{class:'pill',text:S[0]+' '+(st+1)+'/5'+(s.lvl?' • '+s.lvl:'')}));
    const back=h('button',{class:'btn ghost',on:{click:menu}},'← رجوع');
    const card=h('div',{class:'card'},head,h('p',{class:'mute',text:S[1]+': '+S[2]}),s.q?h('p',{class:'en',style:'font-weight:700',text:'Q: '+s.q}):'',box);
    root.replaceChildren(card,h('div',{class:'row'},back,h('button',{class:'btn ghost',on:{click:()=>{if(confirm('ترجع للمرحلة الأولى؟')){D.prog[id]={stage:0};wfSave(D);open(id)}}}},'↺ من الأول')));
    const pass=(msg,extra)=>{const p=D.prog[id]||{stage:0,runs:0};p.runs=(p.runs||0)+1;p.last=today;p.stage=Math.max(p.stage||0,st+1);if(p.stage>=5&&!p.due){p.iv=3;p.due=wfAdd(today,3)}D.prog[id]=p;wfSave(D);LS.set('yw.pxp',(Number(LS.get('yw.pxp',0))||0)+15);
      box.replaceChildren(h('h3',{text:'🎉 '+msg}),extra||'',h('div',{class:'row'},st<4?h('button',{class:'btn',on:{click:()=>open(id)}},'المرحلة الجاية ←'):h('button',{class:'btn',on:{click:menu}},'سكربت تاني'),h('button',{class:'btn ghost',on:{click:()=>ttsSay(s.text,0.95)}},'🔊 النموذج')))};
    const fail=(msg,extra)=>{const p=D.prog[id]||{stage:0};p.runs=(p.runs||0)+1;p.last=today;D.prog[id]=p;wfSave(D);
      box.replaceChildren(h('h3',{text:'💪 '+msg}),extra||'',h('div',{class:'row'},h('button',{class:'btn',on:{click:()=>open(id)}},'حاول تاني'),h('button',{class:'btn ghost',on:{click:()=>ttsSay(s.text,0.9)}},'🔊 اسمع النموذج')))};
    const metr=(v,sec)=>{const M=tkMetrics(v),wpm=sec>3?Math.round(M.n/sec*60):null;return{M,wpm,chips:h('div',{class:'row',style:'flex-wrap:wrap;gap:6px;margin:6px 0'},...['كلمات: '+M.n,wpm?'سرعة: '+wpm+' ك/د':'سرعة: (بالمايك بس)','روابط: '+M.conn,'حشو: '+M.fill].map(x=>h('span',{class:'pill',text:x})))}};
    if(st===0){box.append(h('div',{class:'en box',style:'white-space:pre-wrap;margin:8px 0',text:s.text}),h('div',{class:'row'},h('button',{class:'btn ghost',on:{click:()=>ttsSay(s.text,0.85)}},'🔊 بطيء'),h('button',{class:'btn ghost',on:{click:()=>ttsSay(s.text,1)}},'🔊 عادي'),h('button',{class:'btn',on:{click:()=>pass('فهمت النص. دلوقتي قلّده بصوتك.')}},'فهمته ✓')));return}
    if(st===1){box.append(h('div',{class:'en box',style:'margin:8px 0',text:s.text}));speakBox(box,(v,sec)=>{const a=Math.round(lcsAcc(s.text,v)),X=metr(v,sec);a>=85?pass('دقة '+a+'%! النطق والترتيب تمام.',X.chips):fail('دقة '+a+'% — المطلوب 85%. اسمع النموذج وقلّده تاني.',X.chips)},'اقرا النص بصوتك');return}
    if(st===2){box.append(h('div',{class:'row',style:'flex-wrap:wrap;gap:6px;margin:8px 0'},...kw.map(k=>h('span',{class:'pill en',text:k}))));speakBox(box,(v,sec)=>{const c=Math.round(wfCover(kw,v)),X=metr(v,sec),miss=kw.filter(k=>wfCover([k],v)===0);
      c>=70?pass('غطيت '+c+'% من الأفكار من غير ما تقرا!',X.chips):fail('غطيت '+c+'% — المطلوب 70%.',h('div',{},X.chips,h('p',{class:'mute',text:'نسيت: '+miss.join(', ')})))},'اتكلم من الكلمات دي بس');return}
    if(st===3){box.append(h('p',{class:'mute',text:'⏱️ اتكلم من غير ما تبص على أي حاجة. حاول توصل لكل الأفكار وبطلاقة.'}));speakBox(box,async(v,sec)=>{const c=Math.round(wfCover(kw,v)),X=metr(v,sec),tips=[];
      if(c<70)tips.push('غطيت '+c+'% من الأفكار (المطلوب 70%).');if(X.wpm&&X.wpm<90)tips.push('السرعة '+X.wpm+' كلمة/دقيقة. الطبيعي 110–140؛ كرّرها لحد ما تسرع.');if(X.M.fill>2)tips.push('حشو كتير (um/like). اسكت ثانية بدلها.');if(X.M.conn<3)tips.push('اربط أكتر: first, then, because, so, as a result.');try{ywLint(v).forEach(x=>tips.push('🪤 '+x.bad+' ← '+x.good))}catch(e){}
      let a=null;box.replaceChildren(h('p',{text:'بقيّم... ⏳'}));a=await ai('Evaluate this spoken answer (STT) from a non-native professional describing their own work. Reference meaning: """'+s.text.replace(/"/g,"'")+'""" Spoken: """'+v.replace(/"/g,"'")+'""" Return ONLY JSON {"fluent":true/false,"good":"one short Arabic sentence","fixes":["up to 3 short Arabic tips"],"grammar":[{"wrong":"","correct":""}]}');
      if(a&&a.grammar){try{const g=a.grammar.filter(x=>x&&x.wrong&&x.correct).slice(0,3);if(g.length)addCards(g.map(x=>({kind:'mistake',front:x.wrong,back:x.correct,note_ar:'غلطة في الكلام عن شغلك'})))}catch(e){}}
      const ex=h('div',{},X.chips,a&&a.good?h('p',{text:'👍 '+a.good}):'',...[...tips,...(a&&a.fixes||[])].slice(0,4).map(x=>h('div',{class:'mist',text:'• '+x})));
      (c>=70&&(!X.wpm||X.wpm>=90)&&X.M.fill<=2)?pass('شرحتها من دماغك بطلاقة!',ex):fail('قربت. ركّز على النقط دي:',ex)},'اتكلم من غير نص');return}
    if(st===4){let n=0,ok=0;const fq=(WF_FOLLOW[s.kind]||WF_FOLLOW.proc).slice().sort(()=>Math.random()-.5);
      const ask=async()=>{if(n>=3)return ok>=2?pass('جاوبت '+ok+'/3 أسئلة مفاجئة بثقة — دي الطلاقة الحقيقية 🔥'):fail('جاوبت '+ok+'/3 كويس. المطلوب 2. جاوب بـ 2–3 جمل وسبب.');
        let q=fq[n];const r=await ai('You are an interviewer at an international company. The candidate just said: """'+s.text.replace(/"/g,"'")+'""" Ask ONE short, natural, slightly challenging follow-up question about it (max 15 words). Return ONLY JSON {"q":""}');if(r&&r.q)q=String(r.q);
        box.replaceChildren(h('p',{class:'en',style:'font-weight:700',text:'❓ '+q}),h('span',{class:'pill',text:'سؤال '+(n+1)+'/3'}));ttsSay(q,0.95);
        speakBox(box,async(v,sec)=>{n++;const M=tkMetrics(v);let good=M.n>=18&&M.conn>=1;const a=await ai('Question: "'+q+'" Answer (STT, non-native): """'+v.replace(/"/g,"'")+'""" Is it a clear, relevant answer of at least 2 sentences? Return ONLY JSON {"ok":true/false,"tip_ar":"one short Arabic tip"}');
          if(a&&typeof a.ok==='boolean')good=a.ok;if(good)ok++;toast((good?'✅ ':'⚠️ ')+(a&&a.tip_ar||(good?'إجابة واضحة':'طوّلها شوية وادّي سبب أو مثال')));ask()},'جاوب بـ 2–3 جمل')};
      ask();return}}
  if(LS.get('yw.wf.go','')==='ambush'){LS.set('yw.wf.go','');const d=wfDue();if(d.length){ambush(d[0]);return}}menu()}
