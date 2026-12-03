/* يومياتي — Sara المدرّسة: منطق من غير DOM. مفيش أي نسبة نطق. التصحيح كلمات وقواعد بس. */
(function(root){
const clip=(s,n)=>String(s==null?'':s).replace(/\s+/g,' ').trim().slice(0,n);
const words=t=>(String(t||'').match(/\S+/g)||[]);
/* رد Sara لازم يكون أقل من maxWords كلمة (يعني max-1 بالكتير) — بنقطع عند آخر جملة كاملة لو ينفع */
function clamp(t,max,tight){
  t=clip(t,700);if(!t)return'';const lim=Math.max(3,(tight?Math.min(12,max-1):max-1));
  const parts=t.match(/[^.!?؟]+[.!?؟]+|[^.!?؟]+$/g)||[t];let out='';
  for(const p of parts){const c=(out+' '+p).trim();if(words(c).length<=lim)out=c;else break}
  if(!out){out=words(t).slice(0,lim).join(' ').replace(/[,;:]+$/,'');if(!/[.!?]$/.test(out))out+='…'}
  return out}
const userWords=T=>T.filter(x=>x.who==='user').reduce((a,x)=>a+words(x.text).length,0);
const aiWords=T=>T.filter(x=>x.who==='ai').reduce((a,x)=>a+words(x.text).length,0);
function share(T){const u=userWords(T),a=aiWords(T);return u+a?u/(u+a):0}
/* لو نسبة كلام المتعلّم تحت الهدف، Sara تقصّر أكتر وتسأل سؤال مفتوح */
const needShort=(T,cfg)=>T.some(x=>x.who==='user')&&share(T)<cfg.minUserShare;
const FB=["I see. Can you tell me more?","Interesting. What happened next?","Why do you think so?","Can you give me an example?","How do you feel about that?","What will you do next?"];
const OPEN=['Hi, I am Sara. How was your day so far?','Hi, I am Sara. What are you working on this week?','Hello! I am Sara. Tell me about your morning.'];
const opening=(d)=>OPEN[Math.floor(Date.parse(String(d).slice(0,10)+'T00:00:00Z')/864e5)%OPEN.length];
/* تقييم من AI: الغلط لازم يكون حرفيًا في كلام المتعلّم؛ أقصى 5؛ الترتيب = الأهم الأول */
function sanitize(raw,userTexts,cfg){
  try{if(typeof raw==='string')raw=JSON.parse(raw)}catch(e){return null}
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
  const low=userTexts.join(' \n ').toLowerCase(),seen=new Set(),ms=[];
  (Array.isArray(raw.mistakes)?raw.mistakes:[]).forEach(m=>{if(!m||typeof m!=='object')return;
    const w=clip(m.wrong,120),c=clip(m.correct,120);if(!w||!c||w.toLowerCase()===c.toLowerCase())return;
    if(low.indexOf(w.toLowerCase())<0)return;if(w.replace(/[^a-z]/gi,'').toLowerCase()===c.replace(/[^a-z]/gi,'').toLowerCase())return;
    const k=w.toLowerCase();if(seen.has(k))return;seen.add(k);ms.push({wrong:w,correct:c,explain_ar:clip(m.explain_ar,160)})});
  return{summary_ar:clip(raw.summary_ar,240),mistakes:ms.slice(0,5)}}
const cards=ms=>ms.map(m=>({kind:'mistake',front:m.wrong,back:m.correct,note_ar:m.explain_ar||'غلطة من محادثة Sara'}));
function summarize(T,ev,cfg){const u=T.filter(x=>x.who==='user').length,s=share(T);
  return{userTurns:u,userWords:userWords(T),share:Math.round(s*100),shareOk:s>=cfg.minUserShare,top:(ev&&ev.mistakes||[]).slice(0,cfg.topMistakes),total:(ev&&ev.mistakes||[]).length}}
const counts=(T,cfg)=>T.filter(x=>x.who==='user').length>=cfg.minUserTurns;
const used=(S,d)=>S.filter(x=>x&&x.d===d).length;
const canStart=(S,d,cfg)=>used(S,d)<cfg.dailyMax;
const doneToday=(S,d)=>S.some(x=>x&&x.d===d&&x.counted);
const timeUp=(t0,now,cfg,paused)=>now-t0-(paused||0)>=cfg.minutes*60000;
function record(S,rec,cfg){return S.concat(rec).slice(-cfg.historyMax)}
const api={clamp,share,userWords,aiWords,needShort,FB,OPEN,opening,sanitize,cards,summarize,counts,used,canStart,doneToday,timeUp,record,words};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ywSaraCore=api;
})(typeof window!=='undefined'?window:globalThis);
