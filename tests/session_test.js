// node tests/session_test.js — منطق جلسة النهارده (مراجعة ← محادثة ← تطبيق)
const S=require('../session_core.js');let bad=[];const ok=(c,n,i)=>{console.log((c?'PASS ':'FAIL ')+n+(c?'':' '+(i||'')));if(!c)bad.push(n)};
const cfg={reviewTarget:10};
let e=S.evaluate({dueAtStart:25,latch:[false,false,false]},{reviewsToday:0},cfg);
ok(e.idx===0&&e.progress===1&&e.need===10&&!e.finished,'starts at step 1 with 10-card target');
ok(e.steps[0].open&&!e.steps[1].open&&!e.steps[2].open,'later steps locked until previous is done');
e=S.evaluate({dueAtStart:25,latch:[false,false,false]},{reviewsToday:9},cfg);ok(e.idx===0,'9/10 reviews not enough');
e=S.evaluate({dueAtStart:25,latch:[false,false,false]},{reviewsToday:10},cfg);ok(e.idx===1&&e.steps[1].open,'10 reviews -> step 2 opens');
e=S.evaluate({dueAtStart:4,latch:[false,false,false]},{reviewsToday:4},cfg);ok(e.need===4&&e.idx===1,'target is min(10,due)');
e=S.evaluate({dueAtStart:0,latch:[false,false,false]},{reviewsToday:0},cfg);ok(e.need===0&&e.steps[0].done&&e.idx===1,'nothing due -> review step auto-complete');
e=S.evaluate({dueAtStart:25,latch:[true,false,false]},{reviewsToday:0},cfg);ok(e.steps[0].done&&e.idx===1,'latched completion stays done');
e=S.evaluate({dueAtStart:25,latch:[false,false,false]},{reviewsToday:10,chatDone:true,practiceDone:false},cfg);ok(e.idx===2,'chat done -> practice next');
e=S.evaluate({dueAtStart:25,latch:[false,false,false]},{reviewsToday:10,chatDone:true,practiceDone:true},cfg);ok(e.finished&&e.progress===3,'all three -> finished');
e=S.evaluate({dueAtStart:25,latch:[false,false,false]},{chatDone:true},cfg);ok(e.idx===0&&e.steps[1].done&&!e.steps[1].open,'chat done early is remembered but still locked');
e=S.evaluate({dueAtStart:25,latch:[false,false,false]},{reviewsToday:3},cfg);ok(S.hint(e,{}).includes('3/10'),'hint shows review progress',S.hint(e,{}));
ok(S.STEPS.map(x=>x.id).join()==='review,chat,practice','order: review, chat, practice');
console.log(bad.length?'SESSION FAILS: '+bad:'SESSION ALL PASS');process.exit(bad.length?1:0)
