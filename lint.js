/* يومياتي — كاشف الترجمة الحرفية من العربي (Collocation Linter) */
const LINT=[
[/\bmake (a |the )?follow[- ]?up\b/i,'follow up','بدل make a follow-up قول follow up (on)'],
[/\bopen (a |this |the )?(point|topic|subject)\b/i,'raise this point / bring it up','"افتح موضوع" = raise this point / bring it up'],
[/\bdiscuss (about|on)\b/i,'discuss','discuss من غير about'],
[/\bexplain me\b/i,'explain to me','explain to me (مش explain me)'],
[/\bsay me\b/i,'tell me','"قولّي" = tell me'],
[/\baccording to me\b/i,'in my opinion','according to me مش طبيعية؛ قول in my opinion'],
[/\b(do|make) a meeting\b/i,'have / hold a meeting','"نعمل اجتماع" = have a meeting'],
[/\b(open|close) the (light|lights|ac|air conditioner)\b/i,'turn on / turn off','"افتح النور" = turn on the light'],
[/\bsend to me\b/i,'send me','send me the file'],
[/\bsince (\d+|two|three|four|five|six|a few) (years?|months?|weeks?|days?)\b/i,'for … years','مع مدة استخدم for: for 3 years'],
[/\b(the )?stock (is )?finished\b/i,'we ran out of stock','"المخزون خلص" = we ran out of stock'],
[/\breply (you|him|her|them)\b/i,'reply to you','reply to someone'],
[/\b(?:to|will|can|could|please|i|we|they|you|should|must|i'll|we'll|didn't|don't|never|always) contact with\b/i,'contact','contact someone (من غير with)'],
[/\bdepends? of\b/i,'depends on','depends on'],
[/\b(?:am|is|are|was|were|i'm|he's|she's|you're|we're|they're) (?:very |really |pretty |quite |so )?good in (?:excel|english|math|maths|sap|data|numbers|communication|computers?|\w+ing)\b/i,'good at','good at Excel'],
[/\binterested (about|for|with)\b/i,'interested in','interested in'],
[/\benter to\b/i,'enter','enter the room / the system'],
[/\breturn back\b/i,'return / go back','return لوحدها معناها رجع'],
[/\bin the end of\b/i,'at the end of','at the end of the month'],
[/\bmake overtime\b/i,'work overtime','work overtime'],
[/\bprefer (?:(?!rather\b)\w+ )+than\b/i,'prefer X to Y / rather than','prefer tea to coffee'],
[/\b(catch|reach) the deadline\b/i,'meet the deadline','"نلحق الديدلاين" = meet the deadline'],
[/\bfix a meeting\b/i,'set up / arrange a meeting','arrange a meeting'],
[/\bmake (a |the )?report\b/i,'prepare a report','prepare a report'],
[/\brevise (the |this )?(file|data|sheet|numbers)\b/i,'review / check','"أراجع الملف" = review the file (revise = يعدّل)'],
[/\buntil now (i|we) (didn't|did not)\b/i,'I still haven\'t …','"لحد دلوقتي ماعملتش" = I still haven\'t'],
[/\b(i|we) (didn't|did not) \w+ (it |them )?yet\b/i,'I haven\'t … yet','مع yet استخدم present perfect'],
[/\bwait me\b/i,'wait for me','wait for'],
[/\blisten me\b/i,'listen to me','listen to'],
[/\bvery much important\b/i,'very important','very important'],
[/\b(lose|lost) the (bus|train|flight)\b/i,'miss the bus','"فاتني الأتوبيس" = I missed the bus'],
[/\b(control|discuss) on\b/i,'control / discuss (no on)','من غير on'],
[/\barrive to\b/i,'arrive at / in','arrive at the office'],
[/\bi am working here since\b/i,'I have been working here since','مع since استخدم have been'],
[/\bmarried with\b/i,'married to','married to'],
[/\bthe (meeting|report) is (closed|finished) (from|by) me\b/i,'I finished the report','قلّب الجملة: I finished …'],
[/\bwhat is your opinion in\b/i,'what do you think about','what do you think about …?'],
[/\bi didn'?t understand you well\b/i,'Sorry, I didn\'t quite catch that.','أشيك: Sorry, I didn\'t quite catch that.'],
[/\btake (a )?break time\b/i,'take a break','take a break'],
[/\bmake (a )?search\b/i,'search / look for','search for / look for'],
[/\bdo the needful\b/i,'take care of it / handle it','do the needful قديمة ومش مفهومة برا الهند والخليج — قول please take care of it'],
[/\brevert back\b/i,'get back to you','revert back غلط مرتين — قول get back to you أو reply'],
[/\bi have (a|some) doubts?\b/i,'I have a question','doubt = شك. لو قصدك سؤال قول I have a question'],
[/\bprepone\b/i,'bring forward / move earlier','prepone مش إنجليزي عالمي — قول bring the meeting forward'],
[/\bupdation\b/i,'update','updation مش كلمة — update'],
[/\bgive me the stock of\b/i,'tell me the stock level in','قول: What is the stock level in Riyadh?']];
function ywFill(t){const s=' '+String(t||'').toLowerCase().replace(/[^a-z',.!? ]/g,' ').replace(/\s+/g,' ')+' ';
  let n=(s.match(/\b(u+m+|u+h+|e+r+m*|hmm+)\b/g)||[]).length+(s.match(/\bi mean\b/g)||[]).length;
  n+=(s.match(/\byou know\b(?! (what|how|why|that|when|where|who|which|the|a|an|him|her|it|them|me|us|my|our|your|this|about))/g)||[]).length;
  n+=(s.match(/(?:^ |[,.!?] |\b(?:was|is|it's|and|but|so|um|uh|were) )like\b(?! (to|a|an|the|this|that|these|those|it|him|her|them|me|us|you|my|our|your|his|their|when|how|what|i|we|they|he|she))/g)||[]).length;
  return n}
window.ywFill=ywFill;
function ywLint(t){const s=String(t||''),out=[];LINT.forEach(([re,good,ar])=>{const m=s.match(re);if(m)out.push({bad:m[0],good,ar})});return out.slice(0,4)}
window.ywLint=ywLint;
LESSONS.push({id:'repair',lv:'C1',t:'لما متفهمش: الاستيضاح والإنقاذ',ic:'🛟',
 ar:['المحترف مش اللي بيفهم 100%؛ المحترف اللي بيعرف يوقف ويستوضح بشياكة بدل ما يتنح أو يقول What?','ماسمعتش: Sorry, I didn\'t quite catch that. Could you say that again?','مش فاهم المعنى: Could you clarify what you mean by…? / Could you unpack that a bit?','تتأكد: Just to make sure we\'re aligned, you mean…? / So, if I understand correctly…','تكسب وقت: That\'s a good question. Let me think for a second.'],
 ex:[['Sorry, I didn\'t quite catch the last part.','آسف، ماسمعتش آخر جزء.'],['Just to make sure we\'re aligned, you need the report by Thursday?','للتأكيد بس، محتاج التقرير الخميس؟'],['Could you unpack that a bit?','ممكن توضح ده أكتر شوية؟'],['What do you mean by "low double digits"?','تقصد إيه بـ low double digits؟']],
 q:[['m','You didn\'t hear. Best:',['What?','Sorry, I didn\'t quite catch that.','Repeat.'],1],['m','To confirm understanding:',['Just to make sure we\'re aligned, you mean…?','OK OK.','I know.'],0],['m','"Let\'s take it offline" means…',['Turn off the internet','Discuss it later, separately','Cancel it'],1],['m','"Circle back" means…',['Return to the topic later','Walk in a circle','Agree now'],0],['f','Could you ___ that a bit? (explain more) (unpack)',['unpack']],['t','للتأكيد بس، تقصد يوم الخميس؟',['just to make sure, you mean thursday','just to confirm, you mean thursday',"just to make sure we're aligned, you mean thursday"]]]});
LESSONS.push({id:'colloc',lv:'C1',t:'فخ الترجمة الحرفية من العربي',ic:'🪤',
 ar:['في B2/C1 المشكلة مش القواعد؛ المشكلة جمل صحيحة بس بتفضح إنك بتترجم من العربي.','"افتح موضوع" مش open a topic، دي bring up. "نتابع" مش make a follow-up، دي follow up. "أراجع الملف" = review the file (revise معناها يعدّل).','التطبيق دلوقتي بيصطاد التركيبات دي في الدردشة والكتابة والمكالمات ويقولك البديل.'],
 ex:[['I\'d like to bring up one point.','عايز أفتح نقطة.'],['I will follow up with the supplier.','هتابع مع المورد.'],['We ran out of stock.','المخزون خلص.'],['Sorry, I didn\'t quite catch that.','آسف، ماسمعتش كويس.']],
 q:[['m','"هتابع مع المورد" =',['I will make a follow-up with the supplier','I will follow up with the supplier','I will follow the supplier'],1],['m','"عايز أفتح موضوع" =',['I want to open a topic','I want to bring up something','I want to start a subject'],1],['m','"أراجع الملف" =',['revise the file','review the file','repeat the file'],1],['m','"بقالي 3 سنين هنا" =',['I am here since 3 years','I have been here for 3 years','I am here from 3 years'],1],['f','We ___ out of stock yesterday. (ran)',['ran']],['t','لازم نلحق الديدلاين',['we must meet the deadline','we need to meet the deadline','we have to meet the deadline']]]});
/* ===== قواعد محلية للنحو (بتشتغل حتى لو الذكاء الاصطناعي واقع) ===== */
(function(){
const IRR={go:'went',do:'did',send:'sent',make:'made',get:'got',have:'had',see:'saw',take:'took',come:'came',buy:'bought',write:'wrote',meet:'met',give:'gave',tell:'told',say:'said',pay:'paid',find:'found',leave:'left',speak:'spoke',think:'thought',know:'knew',begin:'began',lose:'lost',sell:'sold',bring:'brought'};
const past=v=>IRR[v]||(/e$/.test(v)?v+'d':/[^aeiou]y$/.test(v)?v.slice(0,-1)+'ied':v+'ed');
const BASE='go|do|send|make|get|have|see|take|come|buy|write|meet|give|tell|say|pay|find|leave|speak|think|know|begin|lose|sell|bring|check|work|call|talk|finish|start|visit|order|ask|help|plan|prepare|deliver|receive|update|study|try|need|want|like';
const ING='write|go|work|send|make|do|call|check|meet|apply|talk|finish|start|wait|prepare|plan|deliver|look|try|study|come|run|follow';
const STATE='want|need|like|know|agree|understand|believe|have';
function ywGrammar(t){const s=' '+String(t||'').replace(/\s+/g,' ')+' ',low=s.toLowerCase(),out=[];
  const add=(bad,good,ar)=>{if(!out.some(o=>o.bad===bad))out.push({bad,good,ar})};
  /* 1) وقت ماضي + فعل مضارع: yesterday I go */
  if(/\b(yesterday|last (week|month|year|night|time|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|\d+ (days?|weeks?|months?|years?) ago|ago)\b/.test(low)){
    const re=new RegExp('\\b(i|we|you|they|he|she|it)\\s+('+BASE+')\\b','ig');let m;
    while((m=re.exec(s))){const pre=low.slice(Math.max(0,m.index-12),m.index);if(/\b(did|will|to|can|could|would|should|must|didn't|don't)\s*$/.test(pre))continue;const v=m[2].toLowerCase();add(m[0].trim(),m[1]+' '+past(v),'مع yesterday / last / ago الفعل بيبقى ماضي: '+v+' ← '+past(v))}}
  /* 2) am/is/are + فعل في أصله: I am write */
  {const re=new RegExp('\\b(i am|i\'m|he is|she is|it is|we are|they are|you are|am|is|are)\\s+('+ING+'|'+STATE+')\\b','ig');let m;
   while((m=re.exec(s))){const v=m[2].toLowerCase(),sub=m[1];if(/^(am|is|are)$/i.test(sub)&&/\b(what|where|how|this|that|there)\s*$/i.test(low.slice(0,m.index)))continue;
     if(STATE.split('|').includes(v)){const p=sub.split(/\s|'/)[0];add(m[0],(p.toLowerCase()==='am'||p.toLowerCase()==='i'?'I':p)+' '+v,'"'+v+'" فعل حالة: من غير am/is/are — I '+v)}
     else add(m[0],sub+' '+(v==='run'?'running':v.replace(/e$/,'')+'ing').replace(/^(writ|com|tak|mak)ing$/,'$1ing'),'بعد am / is / are الفعل بياخد ing: '+v+'ing — أو شيل am')}}
  /* 3) did + ماضي: did you went */
  {const m=low.match(/\bdid(n't| not)?\s+(\w+\s+)?(went|sent|made|got|saw|took|came|bought|wrote|met|told|said|paid|\w+ed)\b/);if(m&&!/\b(need|used)\b/.test(m[3]))add(m[0].trim(),m[0].trim().replace(m[3],Object.keys(IRR).find(k=>IRR[k]===m[3])||m[3].replace(/ed$/,'')),'بعد did الفعل بيرجع لأصله: did + '+(Object.keys(IRR).find(k=>IRR[k]===m[3])||m[3].replace(/ed$/,'')))}
  /* 4) can/must/should/will + to */
  {const m=low.match(/\b(can|must|should|will|could|would)\s+to\s+\w+/);if(m)add(m[0],m[0].replace(' to ',' '),'بعد '+m[1]+' الفعل في أصله من غير to')}
  /* 5) he/she/it + فعل من غير s */
  {const re=/\b(he|she|it)\s+(work|go|have|do|need|want|like|make|send|check|call|live|know|think)\b/ig;let m;while((m=re.exec(s))){const pre=low.slice(Math.max(0,m.index-12),m.index);if(/\b(does|did|doesn't|didn't|will|can|could|should|must|would|to|let|make|help)\s*$/.test(pre))continue;const v=m[2].toLowerCase(),f={have:'has',go:'goes',do:'does'}[v]||v+'s';add(m[0],m[1]+' '+f,'مع he/she/it في المضارع الفعل بياخد s: '+f)}}
  /* 6) more + er */
  {const m=low.match(/\bmore (better|worse|easier|faster|bigger|cheaper|higher|lower)\b/);if(m)add(m[0],m[1],'مفيش more مع الصفة اللي فيها er')}
  /* 7) a + صوت متحرك */
  {const m=low.match(/\ba (apple|email|order|invoice|offer|update|issue|answer|hour|idea|item|account|update|error|example)\b/);if(m)add(m[0],'an '+m[1],'an قبل الكلمة اللي بتبدأ بصوت متحرك')}
  return out.slice(0,4)}
window.ywGrammar=ywGrammar;
/* فحص كامل: ترجمة حرفية + نحو */
window.ywCheck=t=>{let a=[];try{a=a.concat(ywLint(t))}catch(e){}try{a=a.concat(ywGrammar(t))}catch(e){}return a.slice(0,5)};
window.ywFixText=(t,L)=>(L||ywCheck(t)).reduce((s,x)=>{const g=String(x.good).split(' / ')[0];const i=s.toLowerCase().indexOf(String(x.bad).toLowerCase());return i>=0?s.slice(0,i)+g+s.slice(i+String(x.bad).length):s},String(t));
})();

/* فحص بنية أسئلة الاختيار: لازم إجابة صحيحة واحدة بس، والاختيارات مش مكررة. (بنية فقط — مش بيحكم على جودة الإنجليزي) */
window.ywLintMCQ=function(q){
  if(!q||q[0]!=='m')return null;
  const o=q[2],a=q[3],n=s=>String(s).toLowerCase().trim();
  if(!Array.isArray(o)||o.length<2)return 'اختيارات أقل من 2';
  if(!Number.isInteger(a)||a<0||a>=o.length)return 'رقم الإجابة برا الاختيارات';
  if(new Set(o.map(n)).size!==o.length)return 'اختيارات مكررة';
  return null;
};
