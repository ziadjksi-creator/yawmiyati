/* يومياتي — حارس البيانات: بيتأكد إن كل مفتاح محفوظ نوعه صح قبل ما أي شاشة تقراه
   (بيحمي من بيانات بايظة من نسخة قديمة أو نسخة احتياطية ناقصة). بيشتغل قبل أي سكربت تاني. */
(function(){
  const ARR=['yw.call.v1','yw.sara.v1','yw.wr.v1','yw.iv.v1','yw.lsn.v1','yw.read.v1','yw.ev.v1','yw.diag.v1','yw.job.v1','yw.drasha.v1'];
  const OBJ=['yw.lessons.v1','yw.adapt','yw.time.v1','yw.pron.v1','yw.place.v1','yw.path.v1'];
  const isObj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const get=k=>{const r=localStorage.getItem(k);if(r==null)return undefined;try{return JSON.parse(r)}catch(e){return Symbol.for('bad')}};
  const fixed=[];const drop=k=>{try{localStorage.removeItem(k);fixed.push(k)}catch(e){}};
  try{
    ARR.forEach(k=>{const v=get(k);if(v===undefined)return;if(!Array.isArray(v))return drop(k);const c=v.filter(isObj);if(c.length!==v.length){localStorage.setItem(k,JSON.stringify(c));fixed.push(k)}});
    OBJ.forEach(k=>{const v=get(k);if(v===undefined)return;if(!isObj(v))drop(k)});
    
    {const v=get('yw.wf.v1');if(v!==undefined){if(!isObj(v)||!isObj(v.scripts)||(v.prog!=null&&!isObj(v.prog)))drop('yw.wf.v1');else{let ch=false;if(!v.prog){v.prog={};ch=true}Object.keys(v.scripts).forEach(id=>{const s=v.scripts[id];if(!isObj(s)||typeof s.text!=='string'){delete v.scripts[id];ch=true}});Object.keys(v.prog).forEach(id=>{if(!isObj(v.prog[id])){delete v.prog[id];ch=true}});if(ch){localStorage.setItem('yw.wf.v1',JSON.stringify(v));fixed.push('yw.wf.v1')}}}}
    {const v=get('yw.coach.v1');if(v!==undefined&&!(isObj(v)&&Array.isArray(v.blocks)&&typeof v.date==='string'))drop('yw.coach.v1')}
    {const v=get('yw.level');if(v!==undefined&&!(isObj(v)&&typeof v.lvl==='string'))drop('yw.level')}
    {const v=get('yw.vc.ctx');if(v!==undefined&&!(isObj(v)&&typeof v.sys==='string'&&typeof v.open==='string'))drop('yw.vc.ctx')}
    {const v=get('yw.time.v1');if(isObj(v)){let ch=false;Object.keys(v).forEach(d=>{if(!isObj(v[d])){delete v[d];ch=true}});if(ch){localStorage.setItem('yw.time.v1',JSON.stringify(v));fixed.push('yw.time.v1')}}}
    {const v=get('yw.lessons.v1');if(isObj(v)){let ch=false;Object.keys(v).forEach(id=>{if(!isObj(v[id])){delete v[id];ch=true}});if(ch){localStorage.setItem('yw.lessons.v1',JSON.stringify(v));fixed.push('yw.lessons.v1')}}}
    {const lv=get('yw.level'),dg=get('yw.diag.v1');if(lv===undefined&&Array.isArray(dg)&&dg.length){const l=dg[dg.length-1];if(l&&typeof l.cefr==='string'){localStorage.setItem('yw.level',JSON.stringify({lvl:l.cefr==='C2'?'C1':l.cefr,date:l.d||''}));fixed.push('yw.level<-diag')}}}
    [['yw.rd.rate',0.5,1.6],['yw.iv.rate',0.5,1.6],['yw.pxp',0,1e9]].forEach(([k,a,b])=>{const v=get(k);if(v!==undefined&&!(typeof v==='number'&&isFinite(v)&&v>=a&&v<=b))drop(k)});
  }catch(e){}
  window.__ywGuardFixed=fixed;
  /* سجل أخطاء JS (آخر 20، محلي فقط): رسالة + مكان، من غير أي بيانات مستخدم — بيستخدمه زر "تقرير مشكلة" */
  const EK='yw.errlog.v1';
  const push=(m,src)=>{try{let a=JSON.parse(localStorage.getItem(EK)||'[]');if(!Array.isArray(a))a=[];a.push({t:Date.now(),m:String(m||'').slice(0,200),s:String(src||'').replace(/^https?:\/\/[^/]+/,'').slice(0,80)});localStorage.setItem(EK,JSON.stringify(a.slice(-20)))}catch(e){}};
  window.addEventListener('error',e=>push(e&&e.message,(e&&e.filename||'')+(e&&e.lineno?':'+e.lineno:'')));
  window.addEventListener('unhandledrejection',e=>{const r=e&&e.reason;push('promise: '+(r&&(r.message||r.code)||r),'')});
})();
