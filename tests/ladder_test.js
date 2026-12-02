// node tests/ladder_test.js — منطق سلّم الكلمة + حماية من رد AI غلط
const C=require('../ladder_core.js');let bad=[];const ok=(c,n,i)=>{console.log((c?'PASS ':'FAIL ')+n+(c?'':' '+(i||'')));if(!c)bad.push(n)};
ok(C.LADDERS.length===40,'40 ready ladders');
ok(C.validate().length===0,'all ladders pass schema',JSON.stringify(C.validate()));
ok(C.LADDERS.every(l=>l.reviewed===false),'all reviewed:false');
ok(new Set(C.LADDERS.map(l=>l.id)).size===40,'unique ids');
ok(C.LADDERS.every(l=>l.rungs.length===3&&l.sits.length===3),'3 rungs + 3 situations each');
// daily pick: deterministic, rotates, covers all 40 in 40 days
const d0='2026-12-02';ok(C.pickDaily(C.LADDERS,d0).id===C.pickDaily(C.LADDERS,d0).id,'daily pick deterministic');
const seen=new Set();for(let i=0;i<40;i++){const d=new Date(Date.parse(d0+'T00:00:00Z')+i*864e5).toISOString().slice(0,10);seen.add(C.pickDaily(C.LADDERS,d).id)}
ok(seen.size===40,'40 consecutive days cover all 40 ladders ('+seen.size+')');
ok(C.pickDaily(C.LADDERS,'2026-12-02').id!==C.pickDaily(C.LADDERS,'2026-12-03').id,'next day = different word');
// exercise
const ex=C.exercise(C.LADDERS[0],3,()=>0.3);
ok(ex.length===3&&new Set(ex.map(e=>e.a)).size===3,'exercise: 3 questions, one per degree');
ok(ex.every(e=>e.opts.length===3&&e.opts[e.a]===e.rung.w&&e.sit===C.LADDERS[0].sits[e.a]),'exercise: answer = the rung that matches the situation');
ok(C.exercise(C.LADDERS[0],2).length===2,'exercise: respects question count from config');
// AI sanitize / validation
const good=JSON.parse(JSON.stringify(C.LADDERS[0]));good.id='nice-new';good.rungs.forEach((r,i)=>{r.w=['fine','solid','superb'][i];r.ex='This is '+r.w+' work.'});good.theme='fine';good.reviewed=true;
const s=C.sanitize(good,3,C.LADDERS);ok(s&&s.reviewed===false&&s.ai===true,'AI ladder accepted, forced reviewed:false',JSON.stringify(s));
const broken=[null,undefined,'x','{bad json',[],{},{...good,rungs:good.rungs.slice(0,2)},{...good,sits:['a','b']},{...good,id:''},{...good,rungs:good.rungs.map(r=>({...r,w:'same',ex:'same word'}))},{...good,rungs:good.rungs.map(r=>({...r,ex:'no match here'}))},{...good,sits:['x','x','x']},{...good,rungs:[{w:'a',ar:'',ex:'a',when:'x'},good.rungs[1],good.rungs[2]]}];
broken.forEach((b,i)=>ok(C.sanitize(b,3,C.LADDERS)===null,'broken AI output #'+i+' rejected'));
ok(C.sanitize({...good,id:'good',},3,C.LADDERS)===null,'duplicate id vs existing rejected');
ok(C.sanitize({...good,rungs:good.rungs.map((r,i)=>i===0?{...r,w:'good',ex:'good job'}:r)},3,C.LADDERS)===null,'duplicate theme word vs existing rejected');
const long=C.sanitize({...good,rungs:good.rungs.map(r=>({...r,ex:r.ex+' x'.repeat(200)}))},3,C.LADDERS);ok(long&&long.rungs[0].ex.length<=140,'long strings clipped');
ok(C.sanitize(JSON.stringify(good),3,C.LADDERS)!==null,'JSON string input parsed');
console.log(bad.length?'LADDER FAILS: '+bad:'LADDER ALL PASS');process.exit(bad.length?1:0)
