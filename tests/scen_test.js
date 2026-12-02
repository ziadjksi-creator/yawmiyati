// node tests/scen_test.js — منطق السيناريوهات الصوتية (من غير متصفح)
const S=require('../scenario_core.js');let bad=[];const ok=(c,n,i)=>{console.log((c?'PASS ':'FAIL ')+n+(c?'':' '+(i||'')));if(!c)bad.push(n)};
const mem=()=>{const m={};return{getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v)}}};
(async()=>{
ok(S.BANK.length>=15&&S.BANK_OK,'offline bank: >=15 scenarios, all pass schema ('+S.BANK.length+')');
ok(new Set(S.BANK.map(b=>b.title)).size===S.BANK.length,'bank titles unique');
// schema validation vs broken AI output
const good=S.BANK[0];
ok(S.validate(good)&&S.validate(JSON.parse(JSON.stringify(good))),'valid scenario passes');
[null,undefined,'x',[],{},{...good,title:''},{...good,opening_line:'مرحبا'},{...good,success_criteria:['a','b']},{...good,useful_phrases:['a','b','c','d']},{...good,role_ai:42},{...good,useful_phrases:'not array'}].forEach((b,i)=>ok(S.validate(b)===null,'broken JSON #'+i+' rejected'));
ok(S.validate({...good,difficulty:'Z9'}).difficulty==='B1','bad difficulty → B1');
ok(S.validate({...good,title:'x'.repeat(500)}).title.length<=60,'long strings clipped');
// clamp reply to <=2 sentences
const c=S.clampReply('One. Two! Three? Four.');ok(c==='One. Two!','reply clamped to 2 sentences ('+c+')');
ok(S.clampReply('word '.repeat(80)).split(' ').length<=36,'reply clamped by words');
// daily cap
const st=mem(),now=Date.now();
ok(S.cfg(st).cap===5,'default cap 5');
for(let i=0;i<5;i++){ok(S.canStart(st,now),'can start #'+(i+1));S.recordStart(st,'t'+i,now)}
ok(!S.canStart(st,now),'6th blocked by cap');
ok(S.canStart(st,now+864e5*1.1),'cap resets next day');
S.setCap(st,8);ok(S.canStart(st,now),'raising cap re-enables');S.setCap(st,7);ok(S.cfg(st).cap===8,'invalid cap ignored');
ok(S.cfg({getItem:()=>'{bad',setItem(){}}).cap===5,'garbage storage → defaults');
// fallback picks avoid recent + match level
const rec=S.BANK.slice(0,10).map(b=>b.title);const pk=S.pickFallback('B1',rec,()=>0);ok(!rec.includes(pk.title)&&pk.difficulty==='B1','fallback avoids recent, matches level');
ok(S.pickFallback('B1',S.BANK.map(b=>b.title),()=>0),'fallback works when all recent');
// unused phrases
const un=S.unusedPhrases(['Could you give me a firm date?','What caused the delay?'],['could you give me a firm date please']);ok(un.length===1&&/caused/.test(un[0]),'unused useful phrases detected');
// session: normal voice run to max, AI replies
const sc=S.BANK[1];let spoken=[],i=0;
let r=await S.run({scenario:sc,maxTurns:8,speak:async t=>{spoken.push(t)},listen:async()=>'my answer number '+(++i),ask:async()=>({reply:'Good. Tell me more. Even more. Extra.'})});
ok(r.userTurns===8&&r.reason==='max'&&r.mode==='voice','voice session ends at 8 turns');
ok(r.turns.filter(t=>t.who==='ai').slice(1).every(t=>t.text.split(/[.!?]+/).filter(Boolean).length<=2),'AI replies <=2 sentences');
// AI down (mocked): falls back to canned replies, still finishes
let fails=0;r=await S.run({scenario:sc,maxTurns:6,speak:async()=>{},listen:async()=>'hello there friend',ask:async()=>{fails++;throw new Error('down')},onEvent:()=>{}});
ok(r.userTurns===6&&fails===5&&r.turns.some(t=>t.fallback),'AI down → fallback replies, session completes');
// AI returns junk
r=await S.run({scenario:sc,maxTurns:3,speak:async()=>{},listen:async()=>'hello there friend',ask:async()=>({nothing:1})});
ok(r.userTurns===3,'AI junk reply handled');
// AI hangs → timeout
const t0=Date.now();r=await S.run({scenario:sc,maxTurns:2,timeoutMs:150,speak:async()=>{},listen:async()=>'hello there friend',ask:()=>new Promise(()=>{})});
ok(r.userTurns===2&&Date.now()-t0<2000,'hanging AI times out and continues');
// STT returns empty 3 times: no infinite loop → switches to typed
let listens=0,typedCalls=0,evs=[];
r=await S.run({scenario:sc,maxTurns:2,speak:async()=>{},listen:async()=>{listens++;return''},typedInput:async()=>{typedCalls++;return'typed answer here'},ask:async()=>({reply:'Ok.'}),onEvent:(t,d)=>evs.push(t)});
ok(listens===3&&typedCalls===2&&r.mode==='typed'&&evs.includes('typed'),'3 empty STT results → typed mode, no loop ('+listens+' listens)');
// STT empty forever and typed never answers → ends
listens=0;r=await S.run({scenario:sc,maxTurns:8,speak:async()=>{},listen:async()=>{listens++;return''},typedInput:async()=>null,ask:async()=>({reply:'Ok.'})});
ok(r.userTurns===0&&r.reason==='stopped'&&listens<=3,'empty STT + no typing → terminates');
// STT unavailable (null) → typed immediately
r=await S.run({scenario:sc,maxTurns:1,speak:async()=>{},listen:async()=>null,typedInput:async()=>'hello typed answer',ask:async()=>({reply:'Ok.'})});
ok(r.mode==='typed'&&r.userTurns===1,'STT unavailable → typed');
// STT that throws
r=await S.run({scenario:sc,maxTurns:1,speak:async()=>{},listen:async()=>{throw new Error('mic')},typedInput:async()=>'hello typed answer',ask:async()=>({reply:'Ok.'})});
ok(r.mode==='typed','STT throws → typed');
// guard: never more than 60 loop iterations even with whitespace-only typed input
let n2=0;r=await S.run({scenario:sc,maxTurns:5,typed:true,speak:async()=>{},typedInput:async()=>{n2++;return'   '},ask:async()=>({reply:'x'})});
ok(n2<=60,'whitespace-only input cannot loop forever ('+n2+')');
// stop flag
let stop=false;r=await S.run({scenario:sc,maxTurns:8,speak:async()=>{},listen:async()=>{stop=true;return'one two three'},shouldStop:()=>stop,ask:async()=>({reply:'Ok.'})});
ok(r.reason==='stopped'||r.userTurns<=1,'stop flag ends the session');
// local evaluation: text only, never a pronunciation %
const ev=S.localEval(sc,[{who:'user',text:'please explain me the delay'}],t=>/explain me/.test(t)?[{good:'explain to me',ar:'explain to me'}]:[]);
ok(ev.mistakes.length===1&&ev.ai===false&&!/%|نطق/.test(JSON.stringify(ev.summary_ar)),'local eval is text-only, no pronunciation %');
console.log(bad.length?'SCEN FAIL '+bad.join(' | '):'SCEN ALL PASS');process.exit(bad.length?1:0);
})();
