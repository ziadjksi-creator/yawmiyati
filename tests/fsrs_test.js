// node tests/fsrs_test.js — اختبارات FSRS بقيم مرجعية
const F=require('../fsrs.js'),DAY=864e5,T0=1.7e12;let bad=[];const ok=(c,n)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)bad.push(n)};
const near=(a,b,e)=>Math.abs(a-b)<=e;
ok(JSON.stringify(F.W)===JSON.stringify([0.4872,1.4003,3.7145,13.8206,5.1618,1.2298,0.8975,0.031,1.6474,0.1367,1.0461,2.1072,0.0793,0.3246,1.587,0.2272,2.8755]),'weights = FSRS-4.5 default (17)');
// reference: first rating -> S = w[g-1]; D0 = w4 - w5*(g-3)
[[1,0.4872],[3,1.4003],[4,3.7145],[5,13.8206]].forEach(([q,s])=>{const c=F.grade({},q,{now:T0,fuzz:false});ok(near(c.s,s,0.01),'first grade q='+q+' S='+s)});
ok(near(F.grade({},4,{now:T0,fuzz:false}).d,5.16,0.01),'D0(good)=5.1618');
ok(near(F.grade({},5,{now:T0,fuzz:false}).d,3.932,0.01),'D0(easy)=5.1618-1.2298=3.93');
// R(t=S)=0.9 by construction; interval at 90% = S
ok(near(F.R(10,10),0.9,1e-9),'R(S,S)=0.9');
ok(near(F.ivFor(10,0.9),10,1e-9),'interval(r=.9)=S');
ok(F.ivFor(10,0.95)<F.ivFor(10,0.9)&&F.ivFor(10,0.9)<F.ivFor(10,0.85),'higher retention → shorter interval');
ok(near(F.ivFor(10,0.95),4.6056,0.01)&&near(F.ivFor(10,0.85),16.374,0.01),'interval reference values .95/.85');
// second review (Good, exactly at due) reference
let c=F.grade({},4,{now:T0,fuzz:false});c=F.grade(c,4,{now:T0+4*DAY,fuzz:false});
ok(near(c.s,14.81,0.05)&&c.interval===15&&c.reps===2,'2nd good: S≈14.81, interval 15');
// Again → within 10 min, lapses++
const a=F.grade(c,1,{now:T0+20*DAY});ok(a.interval===0&&a.due-(T0+20*DAY)===10*60000&&a.lapses===1&&a.reps===0,'Again returns in 10 min');
ok(a.s<c.s,'Again lowers stability');
// monotonic: easy>good>hard
const base=c,t=T0+15*DAY;const h=F.grade(base,3,{now:t,fuzz:false}),g=F.grade(base,4,{now:t,fuzz:false}),e=F.grade(base,5,{now:t,fuzz:false});
ok(h.interval<=g.interval&&g.interval<e.interval,'hard<=good<easy intervals');
// fuzz only >7 days, bounded
ok(F.fuzz(5,0.5)===5&&F.fuzz(7,0.99)===7,'no fuzz ≤7d');
let lo=1e9,hi=0;for(let i=0;i<=100;i++){const v=F.fuzz(30,i/100);lo=Math.min(lo,v);hi=Math.max(hi,v)}ok(lo>=28&&hi<=32&&lo<hi,'fuzz 30d within ±5% ('+lo+'..'+hi+')');
// no NaN / negative over random walks incl. extreme gaps and bad input
let nan=false,neg=false;for(let k=0;k<300;k++){let card={};let now=T0;for(let i=0;i<40;i++){const q=[1,3,4,5][Math.floor(Math.random()*4)];now+=Math.random()*400*DAY*(k%5===0?5:1);card=F.grade(card,q,{now,retention:[0.85,0.9,0.95][k%3]});
  if(![card.s,card.d,card.interval,card.due].every(Number.isFinite))nan=true;if(card.interval<0||card.s<=0||card.d<1||card.d>10||card.interval>365)neg=true}}
ok(!nan&&!neg,'no NaN/negative/out-of-range over 12000 random reviews');
const weird=F.grade({s:NaN,d:NaN,reps:3,lastReview:T0,interval:'x'},4,{now:T0-5*DAY});ok([weird.s,weird.d,weird.interval].every(Number.isFinite)&&weird.interval>=1,'garbage input stays finite');
// migration: old SM-2 card keeps its progress
const old={ef:2.5,interval:20,reps:5,lapses:0,due:T0+DAY};const m=F.migrate(old,T0);ok(m.s===20&&near(m.d,5.5,0.01)&&m.lastReview===T0+DAY-20*DAY,'SM-2 migration: S=interval, D from ef, lastReview from due');
const mg=F.grade(old,4,{now:T0+DAY,fuzz:false});ok(mg.interval>=20&&mg.reps===6,'migrated card good → interval not reset');
const oldLap=F.grade({ef:1.3,interval:3,reps:2,lapses:4,due:T0},1,{now:T0});ok(oldLap.interval===0&&oldLap.lapses===5,'migrated lapses kept');
// leech
ok(F.isLeech({lapses:4})&&!F.isLeech({lapses:3}),'leech at 4 lapses');
// recall ordering: more overdue → lower recall
const x={s:5,d:5,reps:3,lastReview:T0},y={s:5,d:5,reps:3,lastReview:T0-10*DAY};ok(F.recall(y,T0+DAY)<F.recall(x,T0+DAY),'most-forgotten has lowest recall');
console.log(bad.length?'FSRS FAIL '+bad.join(','):'FSRS ALL PASS');process.exit(bad.length?1:0);
