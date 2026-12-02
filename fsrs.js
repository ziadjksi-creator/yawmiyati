/* يومياتي — FSRS-4.5 (open-spaced-repetition). نسخة: FSRS-4.5 بالأوزان الافتراضية الرسمية (17 وزن، decay=-0.5، factor=19/81).
   مفيش optimizer: الأوزان ثابتة. (ممكن نحسّنها بعد شهر استخدام حقيقي.) قابل للاختبار في node: require('./fsrs.js') */
(function(root){
  const W=[0.4872,1.4003,3.7145,13.8206,5.1618,1.2298,0.8975,0.031,1.6474,0.1367,1.0461,2.1072,0.0793,0.3246,1.587,0.2272,2.8755];
  const DECAY=-0.5,FACTOR=19/81,DAY=864e5,MIN=6e4;
  const clampD=d=>Math.min(10,Math.max(1,d));
  const fin=(x,f)=>Number.isFinite(x)?x:f;
  const R=(t,S)=>Math.pow(1+FACTOR*t/S,DECAY);                   /* retrievability */
  const ivFor=(S,r)=>S/FACTOR*(Math.pow(r,1/DECAY)-1);            /* days until R drops to r */
  const RETS=[0.85,0.90,0.95];
  const normRet=r=>RETS.includes(r)?r:0.90;
  /* q: 1 again, 3 hard, 4 good, 5 easy (واجهة التطبيق) -> g 1..4 */
  const gOf=q=>q<3?1:q===3?2:q===4?3:4;
  /* ترحيل كارت SM-2 قديم (من غير s/d) لحالة FSRS من غير ما نخسر تقدّمه */
  function migrate(c,now){
    if(c.s&&c.d)return{s:c.s,d:c.d,lastReview:c.lastReview!=null?c.lastReview:now};
    const iv=c.interval||0,ef=c.ef||2.5;
    return{s:Math.max(0.4,iv),d:clampD(11-ef*2.4+0.5),lastReview:c.lastReview!=null?c.lastReview:(c.due&&iv?c.due-iv*DAY:now)};
  }
  /* fuzz: بس للفترات > 7 أيام */
  function fuzz(iv,rnd){
    if(iv<=7)return iv;
    const d=iv<20?0.10:0.05;
    return Math.max(8,Math.round(iv*(1-d+2*d*rnd)));
  }
  function grade(c,q,o){
    o=o||{};const now=o.now||Date.now(),ret=normRet(o.retention),g=gOf(q);
    let reps=c.reps||0,lap=c.lapses||0,S,D,t;
    const first=!(c.reps||0)&&c.lastReview==null;
    if(first){S=W[g-1];D=clampD(W[4]-W[5]*(g-3))}
    else{
      const m=migrate(c,now);S=m.s;D=m.d;
      t=Math.max(0,(now-m.lastReview)/DAY);
      const r=R(t,S);
      D=clampD(W[7]*clampD(W[4])+(1-W[7])*(D-W[6]*(g-3)));
      if(g===1)S=Math.max(0.1,Math.min(S,W[11]*Math.pow(D,-W[12])*(Math.pow(S+1,W[13])-1)*Math.exp((1-r)*W[14])));
      else S=S*(1+Math.exp(W[8])*(11-D)*Math.pow(S,-W[9])*(Math.exp((1-r)*W[10])-1)*(g===2?W[15]:1)*(g===4?W[16]:1));
    }
    S=Math.max(0.1,fin(S,1));D=clampD(fin(D,5));
    let iv,due;
    if(g===1){reps=0;lap++;iv=0;due=now+10*MIN}
    else{
      reps++;
      iv=Math.min(365,Math.max(1,Math.round(fin(ivFor(S,ret),1))));
      if(o.fuzz!==false)iv=Math.min(365,fuzz(iv,(o.rnd||Math.random)()));
      due=now+iv*DAY;
    }
    return{s:Math.round(S*100)/100,d:Math.round(D*100)/100,ef:c.ef||2.5,interval:iv,reps,lapses:lap,due,lastReview:now};
  }
  const isLeech=c=>(c.lapses||0)>=4;
  /* احتمال التذكّر دلوقتي (للترتيب: الأكتر نسيانًا الأول) */
  function recall(c,now){
    now=now||Date.now();if(!(c.reps||0)&&c.lastReview==null)return 0;
    const m=migrate(c,now);return R(Math.max(0,(now-m.lastReview)/DAY),m.s);
  }
  const api={W,DECAY,FACTOR,RETS,grade,ivFor,R,recall,migrate,fuzz,isLeech,gOf,normRet,version:'FSRS-4.5 (default weights, no optimizer)'};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ywFSRS=api;
})(typeof window!=='undefined'?window:globalThis);
