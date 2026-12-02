/* يومياتي — تقدّمي في شاشة واحدة: الهدف، الدقايق، السلسلة، أضعف مهارة، الخطوة الجاية — من غير تبويبات */
(function(){
const G=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const safe=f=>{try{return f()}catch(e){return null}};
const _oldMe=window.viewMe;
const SK_GO={grammar:['today','كمّل دروس المسار'],vocab:['mistakes','راجع كلماتك'],speaking:['vc','مكالمة صوتية'],writing:['write','اكتب يومية'],listening:['today','كمّل المسار (فيه سمع حقيقي)'],interview:['job','تحضير إنترفيو'],worktalk:['vc','مكالمة صوتية'],reading:['today','كمّل المسار']};
const ds=t=>{const x=new Date(t);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
window.viewMe=function(m){
  const root=h('div',{class:'trk prog'});m.append(root);
  const A=window.ywAnalytics,Tr=window.ywTrack,t=G('yw.track.v1',{})||{},M=safe(()=>A.minutesByDay())||{};
  const todayMin=M[today]||0,goalMin=t.mins||30;let wk=0;for(let i=0;i<7;i++)wk+=M[ds(Date.now()-i*864e5)]||0;
  const streak=safe(()=>ywStreak())||0,w=Tr?safe(()=>Tr.where()):null,g=Tr?safe(()=>Tr.goal()):null;
  root.append(h('div',{class:'hub-intro'},h('h2',{text:'تقدّمي'}),h('p',{text:'كل اللي محتاج تعرفه في شاشة واحدة.'})));
  /* الهدف */
  if(g&&w&&w.units){const GN={interview:'تعدّي إنترفيو بالإنجليزي',meetings:'تتكلم بثقة في اجتماعات الشغل',emails:'تكتب إيميلات الشغل باحتراف',general:'طلاقة عامة في الشغل'}[g.k];
    const d=Math.floor((Date.parse(today)-Date.parse(g.start))/864e5),wn=Math.min(g.weeks,Math.max(1,Math.floor(d/7)+1)),done=w.finished?w.units.length:w.pi,tot=w.units.length;
    root.append(h('div',{class:'goalc'},h('div',{class:'gl1'},h('span',{text:'🎯'}),h('b',{text:GN})),h('div',{class:'gl2',text:'الأسبوع '+wn+' من '+g.weeks+' • '+done+'/'+tot+' وحدة لخط النهاية'}),h('div',{class:'trk-pb'},h('i',{style:'width:'+Math.round(done/tot*100)+'%'}))))}
  /* 4 أرقام */
  const met=(v,l,go)=>h('button',{on:{click:()=>go&&show(go)}},h('b',{text:String(v)}),h('span',{text:l}));
  root.append(h('div',{class:'metrics'},met(todayMin+'/'+goalMin,'دقيقة النهارده'),met(wk,'دقيقة الأسبوع ده'),met(streak,'أيام متتالية'),met(safe(()=>srs.filter(c=>c.due<=Date.now()).length)||0,'مراجعة مستحقة','mistakes')));
  {const W=safe(()=>ywWeek())||{days:0,target:5};root.append(h('div',{class:'card',style:'padding:10px 14px'},h('b',{text:'🎯 هدف الأسبوع: '+W.days+' / '+W.target+' أيام'}),h('div',{class:'mute',style:'font-size:13px',text:'الستريك بيحتاج جلسة قصيرة واحدة بس في اليوم (حتى 5 دقايق). يوم فايت واحد بيتحمى تلقائي ❄️ — الكسر بغياب يومين ورا بعض.'})))}
  /* أضعف مهارة + الخطوة الجاية */
  const S=safe(()=>skillScores())||{},SKN=(A&&A.SKN)||{};const weak=Object.entries(S).filter(([k,v])=>v&&v.v!=null&&(v.n||0)>0&&SK_GO[k]).sort((a,b)=>a[1].v-b[1].v)[0];
  const card=h('div',{class:'card',style:'padding:14px 16px'});
  if(weak){const [k,v]=weak,nm=(SKN[k]||['',k]);card.append(h('div',{class:'row',style:'justify-content:space-between;align-items:center'},h('div',{},h('div',{class:'mute',style:'font-size:13px',text:'أضعف مهارة دلوقتي'}),h('b',{style:'font-size:18px',text:nm[0]+' '+nm[1]+' — '+Math.round(v.v)+'%'})),h('button',{class:'btn ghost',on:{click:()=>show(SK_GO[k][0])}},SK_GO[k][1])))}
  else card.append(h('div',{class:'mute',text:'لسه مفيش بيانات كفاية تحدد أضعف مهارة — اتمرن يومين وهتظهر هنا.'}));
  if(w&&w.step){const mt=Tr.meta(w.step);card.append(h('button',{class:'btn',style:'width:100%;margin-top:12px',on:{click:()=>Tr.open(w.step,w.unit&&!w.daily.includes(w.step)?w.unit[0]:null)}},'▶ الخطوة الجاية: '+mt.t))}
  root.append(card);
  /* آخر 7 أيام */
  const days=[...Array(7)].map((_,i)=>{const d=ds(Date.now()-(6-i)*864e5);return[d,M[d]||0]}),mx=Math.max(goalMin,...days.map(x=>x[1]));
  root.append(h('div',{class:'sec-t'},h('h3',{text:'آخر 7 أيام'})),h('div',{class:'card wk7'},...days.map(([d,v])=>{const dn=new Date(d+'T12:00:00');const lb=d===today?'النهارده':['ح','ن','ث','ر','خ','ج','س'][dn.getDay()];
    return h('div',{class:'wk7c',title:d+': '+v+' دقيقة'},h('span',{class:'v',text:v?String(v):''}),h('i',{class:v>=goalMin?'full':'',style:'height:'+Math.max(4,Math.round(v/mx*90))+'px'}),h('span',{class:'l',text:lb}))})));
  /* أكتر غلطات بتتكرر */
  const lp=safe(()=>learnerProfile());if(lp&&lp.pairs&&lp.pairs.length){root.append(h('div',{class:'sec-t'},h('h3',{text:'غلطات بتتكرر'}),h('button',{on:{click:()=>show('mistakes')}},'راجعها')),
    h('div',{class:'card',style:'padding:4px 16px'},...lp.pairs.slice(0,3).map(p=>h('div',{class:'note'},h('span',{class:'en',style:'text-decoration:line-through;opacity:.7',text:p.wrong}),h('span',{text:' ← '}),h('b',{class:'en',text:p.correct})))))}
  root.append(h('button',{class:'card trk-free',on:{click:()=>show('res')}},h('b',{text:'📺 مصادر مختارة'}),h('span',{class:'mute',text:'يوتيوب وبودكاست منتقاة لكل وحدة — 5 دقايق بعد الدرس.'})));
  /* الاختبار الشهري الاختياري */
  const DG=(G('yw.diag.v1',[])||[]),last=DG[DG.length-1],age=last?Math.floor((Date.parse(today)-Date.parse(last.d))/864e5):null;
  root.append(h('button',{class:'card trk-free',on:{click:()=>show('diag')}},h('b',{text:'🩺 اختبار شهري (اختياري)'}),h('span',{class:'mute',text:last?('آخر مرة: '+last.d+' — '+last.cefr+(age>=30?' • مستحق':'')):'بيقيس كل مهاراتك في 10 دقايق — مرة في الشهر كفاية.'})));
  /* تفاصيل أكتر (مقفولة) */
  const dt=h('details',{class:'card',style:'padding:12px 16px;margin-top:10px'},h('summary',{style:'cursor:pointer;font-weight:700',text:'تفاصيل أكتر (رسوم وسجل)'}));let ld=false;
  dt.addEventListener('toggle',()=>{if(!dt.open||ld)return;ld=true;const box=h('div',{style:'margin-top:10px'});dt.append(box);try{_oldMe&&_oldMe(box,'an')}catch(e){box.append(h('div',{class:'mute',text:'مش متاحة دلوقتي'}))}});
  root.append(dt,h('button',{class:'btn ghost',style:'width:100%;margin-top:10px',on:{click:()=>window.ywTrackSettings&&ywTrackSettings()}},'🎯 الهدف ونقطة البداية'))};
})();
