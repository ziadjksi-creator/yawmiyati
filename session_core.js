/* يومياتي — منطق جلسة النهارده (3 خطوات: مراجعة ← محادثة ← تطبيق). من غير DOM، قابل للاختبار. */
(function(root){
const STEPS=[{id:'review',t:'مراجعة',i:'🧠'},{id:'chat',t:'محادثة',i:'🗣️'},{id:'practice',t:'تطبيق',i:'🧩'}];
/* s: حالة اليوم {dueAtStart,latch[3]}  live: {reviewsToday,chatDone,practiceDone}  cfg: ywConfig.session */
function evaluate(s,live,cfg){
  s=s||{};live=live||{};cfg=cfg||{reviewTarget:10};
  const need=Math.min(cfg.reviewTarget,Math.max(0,s.dueAtStart||0));
  const raw=[need===0||(live.reviewsToday||0)>=need,!!live.chatDone,!!live.practiceDone];
  const latch=(s.latch||[false,false,false]).map((x,i)=>!!x||raw[i]);
  let prev=true;const steps=STEPS.map((st,i)=>{const open=prev;prev=prev&&latch[i];return Object.assign({},st,{done:latch[i],open})});
  const idx=steps.findIndex(x=>!x.done);
  return{steps,latch,idx,finished:idx<0,need,reviewsToday:live.reviewsToday||0,
    progress:idx<0?STEPS.length:idx+1}}
function hint(ev,names){const st=ev.steps[ev.idx];if(!st)return'';
  if(st.id==='review')return'راجع '+ev.need+' بطاقات ('+Math.min(ev.reviewsToday,ev.need)+'/'+ev.need+')';
  if(st.id==='chat')return'كلّم Sara 10 دقايق';
  return'خلّص خطوة التطبيق: '+((names&&names.practice)||'درس النهارده')}
const api={STEPS,evaluate,hint};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ywSessionCore=api;
})(typeof window!=='undefined'?window:globalThis);
