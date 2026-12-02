/* يومياتي — قصة "أول شهر لحسن" (5 حلقات متسلسلة). مكتوبة بالذكاء الاصطناعي، reviewed:false.
   كل حلقة: قراءة + سماع + 3 أسئلة فهم + جملتين shadowing + كلمات جديدة للمراجعة. الحلقة الأخيرة بتفتح سيناريو حوار. */
(function(root){
const E=(n,title,role,sentences,qs,shadow,words,extra)=>Object.assign({n,title,role,sentences,qs:qs.map(q=>({q:q[0],opts:q[1],a:q[2]})),shadow,words,reviewed:false},extra||{});
const STORIES=[{id:'hassan1',title:'أول شهر لحسن',desc:'حسن مخطط توريد جديد في شركة تجزئة. خمس حلقات: شغل، مورّدين، مبيعات، تفاوض، واجتماع كبير.',episodes:[
E(1,'صباح الاتنين','شغل',[
'Hassan started his new job as a supply planner on Monday.','His manager, Laila, showed him the stock report.','We have a shortage of face cream in three branches.','Laila said it was urgent.','Hassan checked the numbers carefully.','The warehouse had only fifty boxes, but the branches needed two hundred.','Laila asked him to contact the supplier before lunch.','Hassan felt nervous, but he opened his laptop and started the email.'],
[['What is Hassan\'s job?',['Supply planner','Sales manager','Driver'],0],['What is the problem?',['Too many boxes','A shortage of face cream','A broken laptop'],1],['What did Laila ask Hassan to do?',['Contact the supplier before lunch','Close three branches','Call a customer'],0]],
['We have a shortage of face cream in three branches.','Laila asked him to contact the supplier before lunch.'],
[['shortage','عجز / نقص'],['stock','مخزون'],['branch','فرع'],['supplier','مورد'],['nervous','متوتر']]),
E(2,'رد المورد','مورّدين',[
'Hassan called Mr. Karim, the sales manager at the supplier.','Hello, this is Hassan from Nile Retail.','I am calling about order number 4521.','Mr. Karim said the factory had a delay.','The goods would not arrive until next Thursday.','Hassan asked if they could send a small part of the order earlier.','Mr. Karim promised to check and call back in an hour.','Hassan wrote down the details and told Laila the news.'],
[['Who is Mr. Karim?',['A customer','The sales manager at the supplier','Hassan\'s manager'],1],['Why is the order late?',['The factory had a delay','The truck is broken','Hassan sent it late'],0],['What did Hassan ask for?',['A bigger order','A refund','A small part of the order earlier'],2]],
['Hello, this is Hassan from Nile Retail.','I am calling about order number 4521.'],
[['delay','تأخير'],['order','طلبية'],['goods','بضاعة'],['promise','يعد'],['details','تفاصيل']]),
E(3,'عميلة زعلانة','مبيعات',[
'On Wednesday, a customer came to the Riyadh branch.','She wanted the face cream, but the shelf was empty.','She was upset because it was her third visit.','I am sorry about that, we will reserve a jar for you.','We will call you as soon as the stock arrives.','The customer calmed down and left her phone number.','Hassan read the report and understood how a shortage affects real people.','He decided to speed up the delivery.'],
[['Why was the customer upset?',['The price was high','It was her third visit and the shelf was empty','The branch was closed'],1],['What did the employee offer?',['To reserve a jar for her','A free gift','A refund'],0],['What did Hassan decide?',['To speed up the delivery','To change his job','To close the branch'],0]],
['I am sorry about that, we will reserve a jar for you.','We will call you as soon as the stock arrives.'],
[['customer','عميل'],['upset','متضايق'],['empty','فاضي'],['reserve','يحجز'],['calm','يهدى']]),
E(4,'تقسيم الشحنة','مورّدين',[
'Mr. Karim called back with an offer.','We can send one hundred boxes on Sunday and the rest on Thursday.','Hassan thought about it for a moment.','He knew the branches needed stock as soon as possible.','However, two deliveries meant extra transport costs.','Could you cover the extra cost this time?','Mr. Karim agreed to give a small discount on the next order.','Hassan thanked him and confirmed everything by email.'],
[['What did Mr. Karim offer?',['All boxes on Thursday','One hundred boxes on Sunday and the rest on Thursday','No delivery'],1],['What was the problem with two deliveries?',['Extra transport costs','Fewer boxes','A broken truck'],0],['What did Hassan get?',['A refund','A new supplier','A small discount on the next order'],2]],
['Could you cover the extra cost this time?','Hassan thanked him and confirmed everything by email.'],
[['offer','عرض'],['transport','نقل'],['cost','تكلفة'],['discount','خصم'],['confirm','يؤكد']]),
E(5,'الاجتماع الكبير','شغل + مورّدين',[
'On Friday, Laila invited Hassan to a meeting with the supplier.','The goal was to agree on a better plan for Ramadan orders.','Hassan had prepared his numbers and a short list of requests.','He wanted earlier deliveries and a fixed price.','Laila smiled and said that the next part was his.','Hassan took a deep breath and joined the call.','This time, he was not nervous.'],
[['What was the goal of the meeting?',['To plan Ramadan orders','To hire a driver','To close the warehouse'],0],['What did Hassan want?',['Later deliveries','Earlier deliveries and a fixed price','A bigger discount only'],1],['How did Hassan feel this time?',['Very nervous','Angry','Not nervous'],2]],
['Hassan had prepared his numbers and a short list of requests.','He wanted earlier deliveries and a fixed price.'],
[['meeting','اجتماع'],['agree','يتفق'],['prepare','يجهّز'],['request','طلب'],['fixed price','سعر ثابت']],
{roleplay:{title:'خطة طلبيات رمضان مع المورد',role_ai:'Mr. Karim, sales manager at a cosmetics supplier',role_user:'Hassan, supply planner at Nile Retail',goal_user:'Agree on earlier deliveries and a fixed price for the Ramadan orders',context:'You are on a video call to plan the Ramadan orders. Mr. Karim is friendly but worried about production capacity.',opening_line:'Hello Hassan, thanks for joining. I hear you want to talk about the Ramadan plan?',success_criteria:['Ask for earlier deliveries politely','Ask for a fixed price','Confirm the agreement at the end'],useful_phrases:['Could we move the delivery date earlier?','Is it possible to fix the price for the whole season?','What quantity can you guarantee?','Let me confirm what we agreed.','Thank you, I will send an email to confirm.'],difficulty:'B1'}})
]}];
function validate(list,scen){
  const bad=[];list=list||STORIES;
  list.forEach(st=>{
    if(!st.id||!st.title||!Array.isArray(st.episodes)||st.episodes.length<1)return bad.push(st.id+': shape');
    st.episodes.forEach((e,i)=>{const w=st.id+' ep'+(i+1);
      if(e.n!==i+1)bad.push(w+' number');if(!e.title||!e.role)bad.push(w+' title/role');
      if(!Array.isArray(e.sentences)||e.sentences.length<5||e.sentences.some(s=>!/[A-Za-z]/.test(s)||s.trim().split(/\s+/).length<3))bad.push(w+' sentences');
      const text=(e.sentences||[]).join(' '),wc=text.split(/\s+/).length;if(wc<50||wc>180)bad.push(w+' word count '+wc);
      if(!Array.isArray(e.qs)||e.qs.length!==3)bad.push(w+' needs 3 questions');
      else e.qs.forEach((q,k)=>{if(!q.q||!Array.isArray(q.opts)||q.opts.length<3||new Set(q.opts.map(o=>o.trim().toLowerCase())).size!==q.opts.length||!Number.isInteger(q.a)||q.a<0||q.a>=q.opts.length)bad.push(w+' q'+(k+1))});
      if(!Array.isArray(e.shadow)||e.shadow.length!==2||e.shadow.some(s=>!e.sentences.includes(s)))bad.push(w+' shadowing must be 2 sentences from the text');
      if(!Array.isArray(e.words)||e.words.length<1||e.words.length>6||e.words.some(x=>!x[0]||!x[1]||text.toLowerCase().indexOf(x[0].toLowerCase())<0))bad.push(w+' words (1-6, must appear in text)');
      if(e.reviewed!==false)bad.push(w+' reviewed flag');
      const last=i===st.episodes.length-1;
      if(last){if(!e.roleplay)bad.push(w+' last episode needs roleplay');else if(scen&&!scen.validate(e.roleplay))bad.push(w+' roleplay invalid')}
      else if(e.roleplay)bad.push(w+' roleplay only on last')})});
  return bad}
const api={STORIES,validate};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ywStory=api;
})(typeof window!=='undefined'?window:globalThis);
