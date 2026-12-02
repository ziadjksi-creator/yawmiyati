// node tests/diary_test.js — دفتر اليوميات: الفحص، تنضيف رد الـAI، الحد اليومي، السجل
const D=require('../diary_core.js');let bad=[];const ok=(c,n,i)=>{console.log((c?'PASS ':'FAIL ')+n+(c?'':' '+(i||'')));if(!c)bad.push(n)};
const cfg={minSentences:3,maxMistakes:5,dailyMax:3,maxChars:2000,historyMax:400};
const t3='I go to work yesterday. I meet my manager. We talk about the stock.';
ok(D.checkText(t3,cfg).ok,'3 sentences English accepted');
ok(!D.checkText('I like tea. Yes.',cfg).ok,'under 3 sentences rejected');
ok(D.checkText('I like tea. Yes.',cfg).why.includes('3'),'message states the minimum');
ok(!D.checkText('انا رحت الشغل النهارده. قابلت المدير. اتكلمنا عن المخزون.',cfg).ok,'Arabic text rejected');
ok(!D.checkText(('I like tea. ').repeat(300),cfg).ok,'too long rejected');
ok(D.sentences('One two. Three four! Five six?\nSeven eight').length===4,'sentence counter');
const good={corrected_text:'I went to work yesterday. I met my manager. We talked about the stock.',summary_ar:'كويس!',score:9,mistakes:[
 {wrong:'I go',correct:'I went',explain_ar:'الماضي'},{wrong:'I meet',correct:'I met',explain_ar:'ماضي'},{wrong:'We talk',correct:'We talked',explain_ar:'ماضي'},
 {wrong:'not in text',correct:'x',explain_ar:'x'},{wrong:'stock',correct:'Stock',explain_ar:'حروف'},{wrong:'the stock.',correct:'the stock',explain_ar:'ترقيم'},{wrong:'I go',correct:'I went',explain_ar:'dup'},null,{wrong:'',correct:'a'}]};
const r=D.sanitize(good,t3,cfg);
ok(r&&r.mistakes.length===3,'only real, verbatim, non-duplicate mistakes kept (3)',JSON.stringify(r&&r.mistakes));
ok(r&&!('score' in r),'no score passes through');
const many={corrected_text:'x'.repeat(30),mistakes:Array.from({length:12},(_,i)=>({wrong:'w'+i,correct:'c'+i,explain_ar:'e'}))};
ok(D.sanitize(many,Array.from({length:12},(_,i)=>'w'+i).join(' '),cfg).mistakes.length===5,'capped at 5 mistakes');
[null,undefined,'{bad',[],{},{corrected_text:''},{mistakes:[]}].forEach((b,i)=>ok(D.sanitize(b,t3,cfg)===null,'broken AI reply #'+i+' rejected'));
ok(D.sanitize({corrected_text:'All good here ok.',mistakes:[]},t3,cfg).mistakes.length===0,'no mistakes is a valid result');
ok(D.sanitize(JSON.stringify(good),t3,cfg)!==null,'JSON string parsed');
// cards -> FSRS
const cs=D.cards(r.mistakes);ok(cs.length===3&&cs.every(c=>c.kind==='mistake'&&c.front&&c.back),'each mistake becomes a review card');
// entries + daily cap + pending
let E=[];let a=D.addEntry(E,t3,'2026-12-03',cfg);E=a.entries;
ok(E.length===1&&E[0].status==='pending'&&E[0].reviewed===false,'saved first as pending with reviewed:false');
ok(D.pending(E).length===1,'pending list');
E=D.applyCorrection(E,a.entry.id,r,'2026-12-03');ok(E[0].status==='done'&&E[0].mistakes.length===3&&D.pending(E).length===0,'correction applied');
ok(D.usedToday(E,'2026-12-03')===1&&D.canCorrect(E,'2026-12-03',cfg),'1 of 3 used');
for(let i=0;i<2;i++){const x=D.addEntry(E,t3,'2026-12-03',cfg);E=D.applyCorrection(x.entries,x.entry.id,r,'2026-12-03')}
ok(!D.canCorrect(E,'2026-12-03',cfg)&&D.canCorrect(E,'2026-12-04',cfg),'daily cap blocks 4th correction, resets next day');
const hist=D.byDay(E);ok(hist.length===1&&hist[0].items.length===3,'history grouped by day');
let big=[];for(let i=0;i<450;i++)big=D.addEntry(big,t3,'2026-12-0'+(1+i%9),cfg).entries;ok(big.length===400,'history capped at 400');
ok(D.promptFor('2026-12-03')!==D.promptFor('2026-12-04'),'daily prompt rotates');
console.log(bad.length?'DIARY FAILS: '+bad:'DIARY ALL PASS');process.exit(bad.length?1:0)
