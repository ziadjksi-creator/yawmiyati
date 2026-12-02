// node tests/story_test.js — القصة المتسلسلة + سيناريو الحلقة الأخيرة
const S=require('../story_core.js'),C=require('../scenario_core.js');let bad=[];const ok=(c,n,i)=>{console.log((c?'PASS ':'FAIL ')+n+(c?'':' '+(i||'')));if(!c)bad.push(n)};
const st=S.STORIES[0],eps=st.episodes;
ok(eps.length===5,'5 episodes');
ok(S.validate(null,C).length===0,'all episodes pass schema + roleplay validates',JSON.stringify(S.validate(null,C)));
ok(eps.every(e=>e.reviewed===false),'all reviewed:false');
ok(eps.every(e=>e.qs.length===3&&e.shadow.length===2),'3 questions + 2 shadowing each');
ok(eps.every(e=>{const w=e.sentences.join(' ').split(/\s+/).length;return w>=50&&w<=180}),'each episode 50-180 words (~2-3 min with questions)');
ok(eps.slice(0,4).every(e=>!e.roleplay)&&!!eps[4].roleplay,'roleplay only on last episode');
const sc=C.validate(eps[4].roleplay);ok(sc&&sc.role_ai.includes('Karim')&&sc.useful_phrases.length>=5,'last-episode scenario passes ywScen.validate');
const roles=new Set(eps.map(e=>e.role).join(' ').split(/[ +]+/));['شغل','مورّدين','مبيعات'].forEach(r=>ok(roles.has(r),'covers role: '+r));
// broken stories rejected
const b=JSON.parse(JSON.stringify(S.STORIES));b[0].episodes[0].shadow=['Not in text at all.','x y z'];b[0].episodes[1].qs[0].a=7;b[0].episodes[2].words=[['missingword','x']];b[0].episodes[4].roleplay=null;b[0].episodes[3].reviewed=true;
ok(S.validate(b,C).length>=5,'broken story rejected ('+S.validate(b,C).length+' problems)');
console.log(bad.length?'STORY FAILS: '+bad:'STORY ALL PASS');process.exit(bad.length?1:0)
