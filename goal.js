/* يومياتي — الهدف الزمني: اختار المستوى والمدة ووقتك اليومي، والتطبيق يحسب حصة كل يوم ويقولك ماشي ولا متأخر */
const GOAL_KEY='yw.goal.v1';
const GOAL_LV={A2:{n:'A2 أساسي',words:600,lessons:8},B1:{n:'B1 متوسط',words:1500,lessons:12},B2:{n:'B2 فوق المتوسط',words:3000,lessons:12}};
const CORE=`time|وقت;day|يوم;week|أسبوع;month|شهر;year|سنة;morning|الصبح;evening|المساء;night|ليل;today|النهارده;tomorrow|بكرة;yesterday|امبارح;always|دايماً;often|كتير;sometimes|أحياناً;never|أبداً;soon|قريب;late|متأخر;early|بدري;now|دلوقتي;again|تاني;
people|ناس;family|عيلة;friend|صاحب;boss|مدير;customer|عميل;neighbor|جار;child|طفل;man|راجل;woman|ست;
house|بيت;room|أوضة;kitchen|مطبخ;door|باب;window|شباك;street|شارع;city|مدينة;country|بلد;shop|محل;market|سوق;bank|بنك;hospital|مستشفى;airport|مطار;station|محطة;
food|أكل;water|مية;bread|عيش;rice|رز;meat|لحمة;chicken|فراخ;fruit|فاكهة;vegetable|خضار;milk|لبن;tea|شاي;coffee|قهوة;sugar|سكر;breakfast|فطار;lunch|غدا;dinner|عشا;
eat|ياكل;drink|يشرب;sleep|ينام;walk|يمشي;run|يجري;drive|يسوق;buy|يشتري;sell|يبيع;pay|يدفع;cost|يكلّف;open|يفتح;close|يقفل;start|يبدأ;finish|يخلّص;stop|يوقف;wait|يستنى;help|يساعد;ask|يسأل;answer|يجاوب;tell|يقول لـ;say|يقول;speak|يتكلم;listen|يسمع;look|يبص;see|يشوف;watch|يتفرج;read|يقرا;write|يكتب;learn|يتعلم;teach|يعلّم;understand|يفهم;know|يعرف;think|يفكر;remember|يفتكر;forget|ينسى;try|يحاول;need|يحتاج;want|عايز;like|يحب;love|يعشق;hate|يكره;give|يدّي;take|ياخد;bring|يجيب;send|يبعت;receive|يستلم;find|يلاقي;lose|يضيّع;keep|يحتفظ;change|يغيّر;choose|يختار;work|يشتغل;travel|يسافر;arrive|يوصل;leave|يمشي من;
big|كبير;small|صغير;new|جديد;old|قديم;good|كويس;bad|وحش;easy|سهل;difficult|صعب;fast|سريع;slow|بطيء;cheap|رخيص;expensive|غالي;hot|سخن;cold|برد;happy|مبسوط;sad|زعلان;tired|تعبان;busy|مشغول;ready|جاهز;free|فاضي;important|مهم;possible|ممكن;different|مختلف;same|نفس;full|مليان;empty|فاضي;clean|نضيف;dirty|وسخ;
money|فلوس;price|سعر;job|وظيفة;company|شركة;office|مكتب;meeting|اجتماع;email|إيميل;phone|تليفون;problem|مشكلة;solution|حل;question|سؤال;idea|فكرة;plan|خطة;result|نتيجة;reason|سبب;example|مثال;story|حكاية;news|أخبار;weather|جو;health|صحة;doctor|دكتور;school|مدرسة;lesson|درس;exam|امتحان;
because|عشان;but|لكن;and|و;or|أو;if|لو;when|لما;before|قبل;after|بعد;with|مع;without|من غير;between|بين;about|عن;also|كمان;maybe|يمكن;really|فعلاً;very|قوي;too|زيادة عن اللزوم;enough|كفاية`.split(';').map(s=>s.trim().split('|')).filter(a=>a.length===2);
const BANK=()=>{const a=CORE.map(([e,x])=>[e,x,'']);return a.concat((typeof CORE2!=='undefined'?CORE2:[]).filter(w=>w[0]!=='ganerate'))};
const goalCfg=()=>LS.get(GOAL_KEY,null);
const _dd=(a,b)=>Math.round((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/864e5);
function goalStats(){
  const g=goalCfg();if(!g)return null;const T=GOAL_LV[g.lvl],day=Math.max(1,_dd(g.start,today)+1),left=Math.max(0,g.days-day+1),f=Math.min(1,day/g.days);
  const st0=new Date(g.start+'T00:00:00').getTime(),words=srs.filter(c=>c.kind==='vocab'&&(c.createdAt||0)>=st0).length;
  const lessons=LESSONS.filter((_,i)=>lessonDone(i)).length,les=Math.min(T.lessons,lessons);
  const sp=speaks.filter(s=>s.date>=g.start).length,en_=entries.filter(e=>e.date>=g.start).length;
  const tSp=Math.round(g.days*0.5),tEn=Math.round(g.days*0.5);
  const expLes=Math.min(T.lessons,Math.ceil(T.lessons*Math.min(1,f/0.4)));
  const r=(a,b)=>Math.min(1,a/Math.max(1,b));
  const done=(r(words,T.words)*0.4+r(les,T.lessons)*0.3+r(sp,tSp)*0.15+r(en_,tEn)*0.15),exp=(Math.min(1,f)*0.4+r(expLes,T.lessons)*0.3+f*0.3);
  const gap=Math.round((done-exp)*100);
  const wLeft=Math.max(0,T.words-words),perDay=left?Math.ceil(wLeft/left):wLeft;
  const newToday=srs.filter(c=>c.createdAt&&new Date(c.createdAt).toISOString().slice(0,10)===today&&c.kind==='vocab').length;
  return {g,T,day,left,f,words,les,sp,en:en_,tSp,tEn,done,exp,gap,perDay,newToday,expLes,pct:Math.round(done*100),status:gap>=3?'ahead':gap>=-5?'on':'behind'}}
function goalSetup(cb){
  let lvl='B1',days=90,mins=30;const ov=h('div',{class:'modal'}),c=h('div',{class:'card',style:'max-width:460px;width:100%'});ov.append(c);document.body.append(ov);
  const opt=(arr,get,set,fmt)=>h('div',{class:'row',style:'flex-wrap:wrap;gap:8px;margin:8px 0'},...arr.map(v=>{const b=h('button',{class:'btn'+(get()===v?'':' ghost'),on:{click:()=>{set(v);draw()}}},fmt(v));return b}));
  function draw(){const T=GOAL_LV[lvl],perDay=Math.ceil(T.words/days),hrs=Math.round(days*mins/60);
    c.replaceChildren(h('h2',{text:'🎯 حدّد هدفك الزمني'}),h('b',{text:'عايز توصل لأنهي مستوى؟'}),opt(['A2','B1','B2'],()=>lvl,v=>lvl=v,v=>GOAL_LV[v].n),
      h('b',{text:'في كام يوم؟'}),opt([30,60,90,180],()=>days,v=>days=v,v=>v+' يوم'),
      h('b',{text:'كام دقيقة في اليوم؟'}),opt([15,30,45,60],()=>mins,v=>mins=v,v=>v+' د'),
      h('div',{class:'card',style:'background:var(--brand-soft);margin-top:8px'},h('div',{text:'الخطة: '+T.lessons+' دروس + '+T.words+' كلمة (حوالي '+perDay+' كلمة جديدة كل يوم) + '+Math.round(days*0.5)+' جلسة كلام + '+Math.round(days*0.5)+' كتابة.'}),h('div',{class:'mute',style:'margin-top:4px',text:'إجمالي وقتك: حوالي '+hrs+' ساعة.'+(perDay*1.5>mins?' ⚠️ ممكن الوقت ضيق على الكلمات، زوّد الدقايق أو الأيام.':' ✅ واقعي.')})),
      h('div',{class:'row',style:'margin-top:10px'},h('button',{class:'btn',on:{click:()=>{LS.set(GOAL_KEY,{lvl,days,mins,start:today,baseWords:srs.filter(c=>(c.reps||0)>=1).length});ov.remove();toast('الخطة اتسجلت. أول يوم يبدأ دلوقتي 💪');if(cb)cb()}}},'ابدأ الخطة'),h('button',{class:'btn ghost',on:{click:()=>ov.remove()}},'إلغاء')))}
  draw()}
function newWordsSession(root,back){
  const have=new Set(srs.map(c=>c.front.toLowerCase()));
  const pool=BANK().filter(([e])=>!have.has(e.toLowerCase()));
  const st=goalStats(),want=Math.max(5,st?st.perDay:8);let batch=pool.slice(0,want),i=0,added=0;
  if(batch.length<want&&typeof askJSON==='function'&&typeof sample!=='undefined'&&sample){
    root.replaceChildren(h('div',{class:'card'},h('p',{text:'بجهّزلك كلمات جديدة بمستواك... ⏳'})));
    const lvl=(st&&st.g.lvl)||'B1',known=srs.map(c=>c.front).slice(-150).join(', ');
    askJSON('Return ONLY JSON {"words":[{"en":"","ar":"","ex":""}]}: '+(want-batch.length)+' useful everyday/work English words at CEFR '+lvl+' for an Egyptian Arabic speaker. ar = short Egyptian Arabic meaning, ex = short natural example sentence. Do NOT include any of: '+known).then(r=>{const w=(r&&r.words||[]).filter(x=>x&&x.en&&x.ar).map(x=>[String(x.en).toLowerCase(),x.ar,x.ex||'']).filter(x=>!have.has(x[0]));batch=batch.concat(w);start()}).catch(()=>start());
  }else start();
  function start(){if(!batch.length){root.replaceChildren(h('div',{class:'card'},h('p',{text:'خلّصت كلمات البنك الموجودة! 🎉 فعّل مفتاح Gemini من ⚙️ عشان أجيبلك كلمات جديدة كل يوم.'}),h('button',{class:'btn ghost',on:{click:back}},'← رجوع')));return}draw()}
  function draw(){
    if(i>=batch.length){root.replaceChildren(h('div',{class:'card'},h('h2',{text:'🎉 خلّصت كلمات النهارده'}),h('p',{class:'mute',text:'اتضاف '+added+' كلمة لمراجعتك (هترجعلك في مواعيدها تلقائي).'}),h('button',{class:'btn',on:{click:back}},'← رجوع')));LS.set('yw.pxp',(Number(LS.get('yw.pxp',0))||0)+added*3);return}
    const [e,a,ex]=batch[i];let shown=false;
    const ans=h('div',{class:'mute',style:'font-size:22px;margin:14px 0;min-height:34px;text-align:center',text:'؟'});
    root.replaceChildren(h('div',{class:'card',style:'text-align:center'},h('span',{class:'pill',text:(i+1)+' / '+batch.length}),h('h1',{class:'en',style:'margin:18px 0 6px',text:e}),h('button',{class:'btn ghost',on:{click:()=>ttsSay(e)}},'🔊 اسمعها'),ans,
      h('button',{class:'btn',on:{click:function(){if(!shown){shown=true;ans.textContent=a;ans.style.color='var(--ink)';if(ex)ans.append(h('div',{class:'en',style:'font-size:15px;margin-top:8px;color:var(--mute)',text:ex}));this.textContent='✓ خدتها';ttsSay(ex||e);return}
        addCards([{kind:'vocab',front:e,back:a,note_ar:'',note_en:ex||''}]).then(n=>{added+=n;i++;draw()})}}},'إظهار المعنى')))}
}
function viewPlan(m){
  const root=h('div');m.append(root);
  function menu(){
    const s=goalStats();
    if(!s){root.replaceChildren(h('div',{class:'card hero2'},h('h2',{text:'🎯 خطتي'}),h('p',{class:'mute',text:'حدّد المستوى اللي عايزه، وفي كام يوم، وكام دقيقة يومياً. التطبيق هيحسب حصتك كل يوم ويقولك ماشي ولا متأخر.'}),h('button',{class:'btn',on:{click:()=>goalSetup(menu)}},'🎯 حدّد هدفي')));return}
    const col=s.status==='behind'?'#dc2626':s.status==='ahead'?'#16a34a':'#4f46e5';
    const row=(t,a,b,go)=>h('button',{class:'card',style:'display:block;width:100%;text-align:start;cursor:pointer;border:1px solid var(--line)',on:{click:go}},h('div',{class:'row',style:'justify-content:space-between'},h('b',{text:t}),h('span',{class:'mute',text:a+' / '+b})),h('div',{class:'bar'},h('i',{style:'width:'+Math.min(100,Math.round(a/Math.max(1,b)*100))+'%'})));
    root.replaceChildren(h('div',{class:'card hero2'},h('h2',{text:'🎯 '+s.T.n+' في '+s.g.days+' يوم'}),h('div',{style:'font-size:15px;margin:4px 0',text:'يوم '+s.day+' من '+s.g.days+' • باقي '+s.left+' يوم'}),h('div',{class:'bar'},h('i',{style:'width:'+s.pct+'%;background:'+col})),
      h('div',{style:'margin-top:6px;font-weight:700;color:'+col,text:(s.status==='behind'?'⚠️ متأخر '+Math.abs(s.gap)+'% عن الخطة — زوّد حصة النهارده':s.status==='ahead'?'🚀 سابق الخطة بـ '+s.gap+'%':'✅ ماشي على الخطة')+' (إنجاز '+s.pct+'% من المتوقع '+Math.round(s.exp*100)+'%)'})),
      h('div',{class:'card'},h('h3',{text:'📅 حصة النهارده'}),
        h('div',{class:'step'+(s.newToday>=s.perDay?' done':''),role:'button',tabindex:'0',on:{click:()=>newWordsSession(root,menu)}},h('span',{class:'ck',text:s.newToday>=s.perDay?'✓':'🔤'}),h('div',{style:'flex:1'},h('b',{text:s.perDay+' كلمة جديدة'}),h('div',{class:'mute',style:'font-size:13px',text:'اتعلمت النهارده '+s.newToday+' • دوس تبدأ'})),h('span',{class:'mute',text:'◀'})),
        (()=>{const li=LESSONS.findIndex((L,i)=>lessonOpen(i)&&!lessonDone(i));return li<0?'':h('div',{class:'step',role:'button',tabindex:'0',on:{click:()=>show('lessons')}},h('span',{class:'ck',text:'📘'}),h('div',{style:'flex:1'},h('b',{text:'درس '+(li+1)+': '+LESSONS[li].t}),h('div',{class:'mute',style:'font-size:13px',text:'شرح + 6 تمارين'})),h('span',{class:'mute',text:'◀'}))})(),
        h('div',{class:'step',role:'button',tabindex:'0',on:{click:()=>show('mistakes')}},h('span',{class:'ck',text:'🧠'}),h('div',{style:'flex:1'},h('b',{text:'راجع بطاقاتك'}),h('div',{class:'mute',style:'font-size:13px',text:'المراجعة هي اللي بتثبّت الكلمات'})),h('span',{class:'mute',text:'◀'})),
        h('div',{class:'step',role:'button',tabindex:'0',on:{click:()=>show('speak')}},h('span',{class:'ck',text:'🎤'}),h('div',{style:'flex:1'},h('b',{text:'دقيقتين كلام'}),h('div',{class:'mute',style:'font-size:13px',text:'نطق أو محادثة'})),h('span',{class:'mute',text:'◀'}))),
      row('🔤 كلمات اتعلّمتها',s.words,s.T.words,()=>newWordsSession(root,menu)),row('📘 دروس',s.les,s.T.lessons,()=>show('lessons')),row('🎤 جلسات كلام',s.sp,s.tSp,()=>show('speak')),row('✍️ كتابة',s.en,s.tEn,()=>show('write')),
      h('div',{class:'row'},h('button',{class:'btn ghost',on:{click:()=>goalSetup(menu)}},'✏️ غيّر الهدف'),h('button',{class:'btn ghost',on:{click:()=>{if(confirm('تمسح الخطة؟')){localStorage.removeItem(GOAL_KEY);menu()}}}},'🗑 امسح الخطة')))}
  menu()}
