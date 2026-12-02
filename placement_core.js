/* يومياتي — منطق اختبار المستوى (من غير DOM). كل الأسئلة مكتوبة بالذكاء الاصطناعي، reviewed:false.
   الأرقام كلها بتتحسب من الإجابات بس. الناتج تقدير (A2/B1/B2) مش شهادة. */
(function(root){
const Q=(band,type,o)=>Object.assign({band,type,reviewed:false},o);
const V=(band,w,ar,opts,a)=>Q(band,'vocab',{q:'What does "'+w+'" mean?',opts,a,word:[w,ar]});
const L=(band,say,opts,a)=>Q(band,'listen',{say,q:'ماذا قال؟',opts,a});
const Gm=(band,q,opts,a,lesson)=>Q(band,'grammar',{q,opts,a,lesson});
const BANK=[
 V('A2','delivery','توصيل / شحنة',['توصيل / شحنة','خصم','فاتورة','فرع'],0),
 V('A2','cheap','رخيص',['غالي','رخيص','جديد','سريع'],1),
 V('A2','borrow','يستلف',['يستلف','يشتري','يبيع','يرجّع'],0),
 L('A2','Can you send me the price list today?',['طلب منه يبعت قايمة الأسعار النهارده','طلب منه يلغي الطلبية','سأله عن ميعاد الاجتماع','قاله إن الأسعار زادت'],0),
 L('A2','The meeting starts at half past nine.',['الاجتماع الساعة تسعة وربع','الاجتماع الساعة تسعة ونص','الاجتماع الساعة عشرة','الاجتماع اتلغى'],1),
 Gm('A2','Yesterday I ___ to the branch.',['go','went','gone','going'],1,'past'),
 Gm('A2','There ___ any sugar left.',["isn't","aren't","don't","hasn't"],0,'there'),
 Gm('A2','She is ___ than her brother.',['tall','taller','tallest','more tall'],1,'comp'),
 V('B1','shortage','عجز / نقص',['عجز / نقص','زيادة','تأخير','تخفيض'],0),
 V('B1','deadline','موعد نهائي',['اجتماع','موعد نهائي','راتب','إجازة'],1),
 V('B1','refund','استرداد المبلغ',['استبدال','تقييم','استرداد المبلغ','ضمان'],2),
 L('B1','I will call the supplier after lunch and let you know.',['هيتصل بالمورد بعد الغدا ويبلغك','هيتغدى مع المورد','المورد هيتصل بيه الصبح','مش هيتصل بالمورد'],0),
 L('B1','We ran out of the large size, so we only have medium left.',['الكبير موجود والمتوسط خلص','الكبير خلص وفاضل المتوسط بس','المقاسين خلصوا','المتوسط اتأخر'],1),
 Gm('B1','I have worked here ___ 2019.',['for','since','from','during'],1,'perfect'),
 Gm('B1','The report ___ by the team yesterday.',['sent','was sent','is sending','has send'],1,'passive'),
 Gm('B1','She asked me ___ the file.',['to send','send','sending','that send'],0,'reported'),
 V('B2','discrepancy','فرق / عدم تطابق',['اتفاق','فرق / عدم تطابق','مكافأة','اختصار'],1),
 V('B2','mandatory','إلزامي',['اختياري','مؤقت','إلزامي','سري'],2),
 V('B2','reluctant','متردد / مش راغب',['متحمس','متردد / مش راغب','غاضب','مشغول'],1),
 L('B2','Unless the shipment arrives by Friday, we will have to push the launch back.',['لو الشحنة وصلت الجمعة هنأجّل الإطلاق','لو الشحنة ماوصلتش الجمعة هنأجّل الإطلاق','الشحنة وصلت وهنبدأ الإطلاق','هنقدّم الإطلاق يوم الجمعة'],1),
 L('B2','I wish you had told me about the change before I sent the report.',['كان نفسه تقوله عن التغيير قبل ما يبعت التقرير','هيبعت التقرير بعد التغيير','قاله عن التغيير وبعت التقرير','مش مهتم بالتغيير'],0),
 Gm('B2','If I ___ the data earlier, I would have fixed it.',['had seen','saw','have seen','would see'],0,'cond3'),
 Gm('B2','The shipment, ___ was delayed, arrived today.',['that','which','what','who'],1,'relative'),
 Gm('B2','I look forward to ___ from you.',['hear','hearing','heard','be hearing'],1,'gerund')
];
const SEEDS={
 A2:[['price','سعر'],['order','طلبية'],['stock','مخزون'],['branch','فرع'],['invoice','فاتورة'],['supplier','مورد'],['delay','تأخير'],['quantity','كمية'],['discount','خصم'],['receipt','إيصال'],['available','متاح'],['urgent','عاجل']],
 B1:[['shortage','عجز'],['deadline','موعد نهائي'],['refund','استرداد'],['reminder','تذكير'],['approval','موافقة'],['forecast','توقعات'],['issue','مشكلة'],['confirm','يؤكد'],['follow up','يتابع'],['replace','يستبدل'],['estimate','تقدير'],['schedule','جدول']],
 B2:[['discrepancy','فرق'],['reconcile','يطابق'],['mandatory','إلزامي'],['reluctant','متردد'],['overdue','متأخر'],['negotiate','يتفاوض'],['comply','يلتزم'],['allocate','يخصّص'],['escalate','يصعّد'],['outstanding','معلّق'],['accountable','مسؤول'],['bottleneck','اختناق']]
};
const BANDS=['A2','B1','B2'],TYPES=['vocab','listen','grammar'];
function validate(bank){
  const bad=[];bank=bank||BANK;
  bank.forEach((q,i)=>{const w='#'+i+' '+(q.q||'').slice(0,30);
    if(!BANDS.includes(q.band))bad.push(w+' band');if(!TYPES.includes(q.type))bad.push(w+' type');
    if(!Array.isArray(q.opts)||q.opts.length<3||new Set(q.opts.map(x=>String(x).trim().toLowerCase())).size!==q.opts.length)bad.push(w+' options');
    if(!Number.isInteger(q.a)||q.a<0||q.a>=(q.opts||[]).length)bad.push(w+' answer');
    if(q.type==='listen'&&!/[A-Za-z]{3,}/.test(q.say||''))bad.push(w+' say');
    if(q.type==='vocab'&&!(q.word&&q.word[0]&&q.word[1]&&q.opts[q.a]===q.word[1]))bad.push(w+' word≠answer');
    if(q.type==='grammar'&&!/___/.test(q.q))bad.push(w+' blank');
    if(q.reviewed!==false)bad.push(w+' reviewed flag');});
  const per={};bank.forEach(q=>{per[q.band]=(per[q.band]||0)+1});BANDS.forEach(b=>{if(per[b]<1)bad.push('band '+b+' empty')});
  return bad}
/* ans: [{band,type,ok}] → تقدير. من غير أي رقم من برا الإجابات. */
function estimate(ans,pass){
  pass=pass||5;const by={},ty={};BANDS.forEach(b=>by[b]=[0,0]);TYPES.forEach(t=>ty[t]=[0,0]);
  ans.forEach(a=>{if(!by[a.band])return;by[a.band][1]++;ty[a.type][1]++;if(a.ok){by[a.band][0]++;ty[a.type][0]++}});
  const p=b=>by[b][1]>0&&by[b][0]>=Math.min(pass,Math.ceil(by[b][1]*0.62));
  let lvl='A2',low=false;
  if(!p('A2')){lvl='A2';low=true}else if(!p('B1'))lvl='A2';else if(!p('B2'))lvl='B1';else lvl='B2';
  const total=ans.length,right=ans.filter(a=>a.ok).length;
  return{lvl,low,bands:by,types:ty,total,right}}
const api={BANK,SEEDS,BANDS,TYPES,validate,estimate};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ywPlaceCore=api;
})(typeof window!=='undefined'?window:globalThis);
