/* يومياتي — 💾 تذكير نسخة احتياطية أسبوعي. بيظهر مرة في اليوم بحد أقصى لو عدّى 7 أيام من آخر نسخة (أو مفيش نسخة وعندك استخدام فعلي).
   آخر نسخة: yw.bk.last — بيتسجّل لما تعمل تصدير. */
(function(){
const LK='yw.bk.last',SK='yw.bk.snooze',DAYMS=864e5;
const num=k=>{const v=Number(localStorage.getItem(k));return Number.isFinite(v)?v:0};
function due(now){
  now=now||Date.now();
  let used=0;try{const M=ywAnalytics.minutesByDay()||{};used=Object.values(M).filter(x=>x>=3).length}catch(e){}
  if(used<3)return false;                      /* مفيش بيانات تستاهل نسخة لسه */
  if(now-num(SK)<DAYMS)return false;           /* اتأجّل النهارده */
  const last=num(LK);return !last||now-last>=7*DAYMS}
function ask(){
  if(document.getElementById('bkRemind'))return;
  const b=h('div',{id:'bkRemind',class:'card',role:'alert',style:'position:fixed;inset-inline:10px;bottom:76px;z-index:60;box-shadow:0 8px 30px rgba(0,0,0,.25)'},
    h('b',{text:'💾 عدّى أسبوع من آخر نسخة احتياطية'}),h('div',{class:'mute',style:'font-size:13px',text:'اعمل نسخة دلوقتي — بتاخد ثانيتين وبتحميك لو الموبايل اتغيّر. (المفاتيح مش بتتحط فيها.)'}),
    h('div',{class:'row',style:'margin-top:6px'},h('button',{class:'btn',on:{click:()=>{b.remove();const x=document.getElementById('bkExp');if(x)x.click();else toast('افتح ⚙️ ← نسخة احتياطية')}}},'اعمل نسخة'),
      h('button',{class:'btn ghost',on:{click:()=>{try{localStorage.setItem(SK,String(Date.now()))}catch(e){}b.remove()}}},'بعدين')));
  document.body.append(b)}
window.ywBackupReminder={due,ask,LK,SK};
setTimeout(()=>{try{if(due())ask()}catch(e){}},6000);
})();
