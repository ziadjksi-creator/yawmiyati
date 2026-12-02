// node tests/placement_test.js — منطق اختبار المستوى
const C=require('../placement_core.js');let bad=[];const ok=(c,n,i)=>{console.log((c?'PASS ':'FAIL ')+n+(c?'':' '+(i||'')));if(!c)bad.push(n)};
ok(C.validate().length===0,'bank passes schema',JSON.stringify(C.validate()));
ok(C.BANK.length===24,'24 questions');
ok(C.BANK.every(q=>q.reviewed===false),'all reviewed:false');
['A2','B1','B2'].forEach(b=>ok(C.BANK.filter(q=>q.band===b).length===8,'band '+b+' has 8'));
['vocab','listen','grammar'].forEach(t=>ok(C.BANK.filter(q=>q.type===t).length===9||C.BANK.filter(q=>q.type===t).length>=6,'type '+t));
ok(C.BANK.filter(q=>q.type==='listen').length===6,'6 listening questions');
ok(new Set(C.BANK.map(q=>q.q+(q.say||''))).size===24,'no duplicate questions');
// broken bank rejected
const b=JSON.parse(JSON.stringify(C.BANK));b[0].a=9;b[1].opts=['x','x','y','z'];b[3].say='';
ok(C.validate(b).length>=3,'broken bank rejected');
const mk=(A2,B1,B2)=>[['A2',A2],['B1',B1],['B2',B2]].flatMap(([band,n])=>Array.from({length:8},(_,i)=>({band,type:'vocab',ok:i<n})));
ok(C.estimate(mk(8,8,8)).lvl==='B2','all right → B2');
ok(C.estimate(mk(8,6,2)).lvl==='B1','A2+B1 pass → B1');
ok(C.estimate(mk(7,2,0)).lvl==='A2'&&!C.estimate(mk(7,2,0)).low,'A2 only → A2');
ok(C.estimate(mk(1,0,0)).low===true,'fails A2 → low flag');
ok(C.estimate(mk(8,3,8)).lvl==='A2','B1 fail blocks B2 (no skipping)');
const e=C.estimate(mk(5,5,5));ok(e.total===24&&e.right===15,'numbers computed from answers only',JSON.stringify(e));
ok(!/نطق|pronunc/i.test(require('fs').readFileSync(__dirname+'/../placement.js','utf8').replace(/مفيش نسبة نطق[^\n]*/,'')),'placement.js has no pronunciation score');
console.log(bad.length?'PLACEMENT FAILS: '+bad:'PLACEMENT ALL PASS');process.exit(bad.length?1:0)
