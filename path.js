/* يومياتي — المسار الذكي: يقيس 6 مهارات من بياناتك ويرتّب جلسة النهارده حسب أضعف نقطة، ويقفز الدروس اللي عارفها */
const PLACE_MAP=['tobe','plural','pres','past','there','comp','cond','perfect','passive','reported','cond3','contrast','gerund','relative','inversion','inversion',null,null];
const SKILLS={grammar:['📐','القواعد','lessons'],vocab:['🔤','المفردات','plan'],speaking:['🎤','الكلام','dr'],writing:['✍️','الكتابة','write'],listening:['🎧','السمع','iv'],interview:['💼','المقابلات','iv'],worktalk:['🎙️','الكلام عن شغلك','wf'],reading:['📰','القراءة والسمع الحقيقي','rd']};
function placeLog(){return LS.get('yw.place.v1',{})}
function pathKnown(){const p=placeLog(),k=new Set(),w=new Set();PLACE_MAP.forEach((id,i)=>{if(!id||!(i in p))return;(p[i]?k:w).add(id)});
  /* المستوى العالي بيفتح الدروس اللي تحته كلها، إلا اللي غلط فيها في الاختبار */
  try{const lv=((LS.get('yw.level',null)||{}).lvl)||'';const upto={B1:12,B2:24,C1:28}[lv]||0;if(upto&&typeof LESSONS!=='undefined')LESSONS.forEach((L,i)=>{const band=L.lv||(i<12?'A':'B1');const idx=band==='A'?0:band==='B1'?1:band==='B2'?2:3;const lim={B1:0,B2:1,C1:2}[lv];if(idx<=lim)k.add(L.id)})}catch(e){}
  w.forEach(id=>k.delete(id));return k}
function pathWeakLessons(){const p=placeLog(),w=new Set();PLACE_MAP.forEach((id,i)=>{if(id&&p[i]===false)w.add(id)});return w}
function pathNextLesson(){if(typeof LESSONS==='undefined')return -1;const k=pathKnown();return LESSONS.findIndex((L,i)=>!lessonDone(i)&&!k.has(L.id))}
const _days=d=>d?Math.floor((Date.parse(today)-Date.parse(d))/864e5):99;
const _avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
function skillScores(){
  const out={},st=lessonState(),p=placeLog(),k=pathKnown();
  /* القواعد: نتايج الدروس + اختبار المستوى + غلطات القواعد اللي لسه بتتنسي */
  {const ls=Object.values(st).map(o=>o.best/6*100),pl=Object.keys(p).filter(i=>PLACE_MAP[i]).map(i=>p[i]?100:20);
   const lapsed=srs.filter(c=>c.kind==='mistake'&&(c.lapses||0)>0).length;let v=_avg([...ls,...pl]);
   if(v!=null)v=Math.max(5,v-Math.min(25,lapsed*2));
   const last=Object.values(st).map(o=>o.last).sort().pop()||(Object.keys(p).length?LS.get('yw.level',{}).date:null);out.grammar={v,last,n:ls.length+pl.length}}
  /* المفردات: نسبة التذكر في المراجعة + التقدم في عدد الكلمات */
  {const vc=srs.filter(c=>c.kind==='vocab'&&(c.reps||0)+(c.lapses||0)>0);let v=null;
   if(vc.length){const ret=_avg(vc.map(c=>(c.reps||0)/((c.reps||0)+(c.lapses||0))))*100,cnt=Math.min(100,srs.filter(c=>c.kind==='vocab').length/6);v=ret*.7+cnt*.3}
   let last=vc.map(c=>c.lastReview?new Date(c.lastReview).toISOString().slice(0,10):null).filter(Boolean).sort().pop();try{const ev=(LS.get('yw.ev.v1',[])||[]).filter(e=>e.type==='review');if(ev.length){const d=ev.reduce((m,e)=>e.d>m?e.d:m,'');if(d&&(!last||d>last))last=d}}catch(e){}out.vocab={v,last,n:vc.length}}
  /* الكلام: تقييم النطق + المكالمات + الدردشة */
  {const sp=speaks.slice(0,10).map(x=>(Number(x.score)||0)*10),cl=(LS.get('yw.call.v1',[])||[]).slice(-8).map(x=>x.s*20),dr=(LS.get('yw.drasha.v1',[])||[]).filter(x=>x.who==='you'&&x.fix),drOk=dr.length>=3?[dr.filter(x=>x.fix.ok!==false&&!x.fix.corrected).length/dr.length*100]:[];
   const all=[...sp,...cl,...drOk];out.speaking={v:_avg(all),last:[speaks[0]&&speaks[0].date,(LS.get('yw.call.v1',[])||[]).slice(-1)[0]?.d].filter(Boolean).sort().pop(),n:all.length}}
  /* الكتابة: اليوميات + تمارين الإيميل/CV */
  {const en=entries.slice(0,10).map(x=>(Number(x.score)||0)*10),wr=(LS.get('yw.wr.v1',[])||[]).slice(-8).map(x=>x.s*20),all=[...en,...wr];
   out.writing={v:_avg(all),last:[entries[0]&&entries[0].date,(LS.get('yw.wr.v1',[])||[]).slice(-1)[0]?.d].filter(Boolean).sort().pop(),n:all.length}}
  /* السمع: دقة تمرين السمع بلهجات */
  {const l=(LS.get('yw.lsn.v1',[])||[]).slice(-6);out.listening={v:_avg(l.map(x=>x.acc)),last:l.slice(-1)[0]?.d,n:l.length}}
  /* المقابلات */
  {const iv=(LS.get('yw.iv.v1',[])||[]).slice(-8);out.interview={v:_avg(iv.map(x=>x.s*20)),last:iv.slice(-1)[0]?.d,n:iv.length}}
  {const W=LS.get('yw.wf.v1',null);if(W&&W.profile&&W.scripts){const ids=Object.keys(W.scripts),pr=ids.map(id=>((W.prog||{})[id]||{}).stage||0);const lasts=Object.values(W.prog||{}).map(x=>x.last).filter(Boolean).sort();out.worktalk={v:Object.values(W.prog||{}).some(x=>x.runs)?pr.reduce((a,b)=>a+b,0)/(ids.length*5)*100:null,last:lasts.pop(),n:ids.length}}else out.worktalk={v:null,last:null,n:0}}
  {const r=(LS.get('yw.read.v1',[])||[]).slice(-6);out.reading={v:_avg(r.map(x=>x.s)),last:r.slice(-1)[0]?.d,n:r.length}}
  Object.values(out).forEach(o=>{if(o.v!=null)o.v=Math.round(o.v);o.age=_days(o.last)});return out}
/* الأولوية: الأضعف أولاً؛ اللي ماتقاسش أو بقاله كتير بيعلى في الترتيب */
function pathRank(){const S=skillScores();return Object.keys(S).map(k=>{const o=S[k];let pr=o.v==null?35:o.v;if(o.v!=null&&o.age>=3)pr-=Math.min(20,o.age*3);if(k==='interview'&&(S.grammar.v||0)<45)pr+=25;if(k==='worktalk')pr-=12;return{k,pr,...o}}).sort((a,b)=>a.pr-b.pr)}
function pathWhy(r){const nm=SKILLS[r.k][1];if(r.v==null)return nm+' لسه ماتقاستش — جلسة قصيرة تحدد مستواك فيها';if(r.age>=4)return 'بقالك '+r.age+' يوم ماتمرنتش على '+nm;return nm+' '+r.v+'% — أضعف مهارة عندك دلوقتي'}
function pathCard(compact){
  const R=pathRank(),top=R[0],S=skillScores();
  const bar=k=>{const o=S[k],v=o.v;return h('div',{style:'margin:5px 0'},h('div',{class:'row',style:'justify-content:space-between;font-size:13px'},h('span',{text:SKILLS[k][0]+' '+SKILLS[k][1]}),h('span',{class:'mute',text:v==null?'لسه':v+'%'})),h('div',{class:'bar'},h('i',{style:'width:'+(v||0)+'%;background:'+(v==null?'var(--line)':v<50?'#dc2626':v<75?'#f59e0b':'#16a34a')})))};
  const goTop=()=>{if(top.k==='listening'){LS.set('yw.iv.go','listen')}show(SKILLS[top.k][2])};
  const kn=pathKnown().size,nl=pathNextLesson();
  const c=h('div',{class:'card'},h('div',{class:'row',style:'justify-content:space-between'},h('h3',{style:'margin:0',text:'🧭 مسارك الذكي'}),h('span',{class:'pill',text:'ركّز: '+SKILLS[top.k][1]})),
    h('div',{class:'step',role:'button',tabindex:'0',style:'margin-top:8px',on:{click:goTop}},h('span',{class:'ck',text:SKILLS[top.k][0]}),h('div',{style:'flex:1'},h('b',{text:'ابدأ بـ'+SKILLS[top.k][1]}),h('div',{class:'mute',style:'font-size:13px',text:pathWhy(top)})),h('span',{class:'mute',text:'◀'})));
  if(compact)return c;
  c.append(...Object.keys(SKILLS).map(bar));
  if(kn)c.append(h('p',{class:'mute',style:'font-size:13px;margin-top:6px',text:'✅ قفزت '+kn+' درس إنت عارفه من اختبار المستوى'+(nl>=0?' — درسك الجاي: '+LESSONS[nl].t:'')}));
  c.append(h('p',{class:'mute',style:'font-size:12px',text:'الترتيب بيتغير كل يوم حسب نتايجك: الأضعف والمنسي يطلع فوق.'}));return c}
window.ywPath={skillScores,pathRank,pathCard,pathNextLesson,pathKnown};
