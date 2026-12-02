/* يومياتي — دفتر اليوميات: منطق من غير DOM. تصحيح بالـAI من غير أي درجة، أقصى 5 أخطاء مهمة، وفحص صارم لرد الـAI. */
(function(root){
const clip=(s,n)=>String(s==null?'':s).replace(/\s+/g,' ').trim().slice(0,n);
const words=t=>(String(t).match(/\S+/g)||[]);
/* عدد الجمل: نقطة/علامة تعجب/استفهام أو سطر جديد */
function sentences(text){return String(text||'').split(/[.!?\n؟]+/).map(s=>s.trim()).filter(s=>words(s).length>=2)}
function checkText(text,cfg){
  text=String(text||'').trim();const n=sentences(text).length,latin=(text.match(/[A-Za-z]/g)||[]).length,arab=(text.match(/[؀-ۿ]/g)||[]).length;
  if(n<cfg.minSentences)return{ok:false,n,why:'اكتب '+cfg.minSentences+' جمل على الأقل (كتبت '+n+').'};
  if(latin<arab*2||latin<12)return{ok:false,n,why:'اكتب بالإنجليزي (حتى لو بسيط). مش هعرف أصحح عربي.'};
  if(text.length>cfg.maxChars)return{ok:false,n,why:'النص طويل (أكتر من '+cfg.maxChars+' حرف). قسّمه على يومين.'};
  return{ok:true,n}}
/* ينضّف رد الـAI: بيرجّع {corrected,summary_ar,mistakes[]} أو null. مفيش درجة بتعدي. */
function sanitize(raw,text,cfg){
  try{if(typeof raw==='string')raw=JSON.parse(raw)}catch(e){return null}
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
  const corrected=clip(raw.corrected_text,cfg.maxChars+400);if(corrected.length<5)return null;
  const low=String(text).toLowerCase(),seen=new Set(),ms=[];
  (Array.isArray(raw.mistakes)?raw.mistakes:[]).forEach(m=>{if(!m||typeof m!=='object')return;
    const w=clip(m.wrong,120),c=clip(m.correct,120);if(!w||!c||w.toLowerCase()===c.toLowerCase())return;
    if(low.indexOf(w.toLowerCase())<0)return; // لازم "الغلط" يكون موجود حرفيًا في نصك
    if(w.replace(/[^a-z]/gi,'')===c.replace(/[^a-z]/gi,''))return; // فرق ترقيم/مسافات بس
    const k=w.toLowerCase();if(seen.has(k))return;seen.add(k);ms.push({wrong:w,correct:c,explain_ar:clip(m.explain_ar,160)})});
  return{corrected,summary_ar:clip(raw.summary_ar,200),mistakes:ms.slice(0,cfg.maxMistakes)}}
const cards=ms=>ms.map(m=>({kind:'mistake',front:m.wrong,back:m.correct,note_ar:m.explain_ar||'غلطة من دفتر اليوميات'}));
/* entries: [{id,date,text,status:'done'|'pending',...}] */
const usedToday=(E,d)=>E.filter(e=>e.date===d&&e.aiDay===d).length;
const canCorrect=(E,d,cfg)=>usedToday(E,d)<cfg.dailyMax;
const pending=E=>E.filter(e=>e.status==='pending');
function addEntry(E,text,date,cfg){const e={id:date+'-'+Date.now().toString(36)+Math.floor(Math.random()*1e3).toString(36),date,text:String(text).trim(),status:'pending',reviewed:false,createdAt:Date.now()};
  const out=[e].concat(E);return{entries:out.slice(0,cfg.historyMax),entry:e}}
function applyCorrection(E,id,res,date){return E.map(e=>e.id===id?Object.assign({},e,{status:'done',corrected:res.corrected,summary_ar:res.summary_ar,mistakes:res.mistakes,aiDay:date,reviewed:false}):e)}
function byDay(E){const m={};E.forEach(e=>{(m[e.date]=m[e.date]||[]).push(e)});return Object.keys(m).sort().reverse().map(d=>({date:d,items:m[d]}))}
const PROMPTS=['What did you do this morning?','Describe your day so far.','What was the best part of yesterday?','What are you planning for tomorrow?','Tell me about your work today.','What problem did you solve at work this week?','Who did you talk to today and about what?'];
const promptFor=d=>PROMPTS[Math.floor(Date.parse(d+'T00:00:00Z')/864e5)%PROMPTS.length];
const api={sentences,checkText,sanitize,cards,usedToday,canCorrect,pending,addEntry,applyCorrection,byDay,promptFor,PROMPTS};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ywDiaryCore=api;
})(typeof window!=='undefined'?window:globalThis);
