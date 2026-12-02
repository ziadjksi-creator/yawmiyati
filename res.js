/* يومياتي — مصادر مختارة: لكل وحدة 3-5 لينكات (بحث جوه القناة نفسها عن موضوع الوحدة) + سطر «ليه ده» */
(function(){
const CH={
 bbc:['BBC Learning English','https://www.youtube.com/@bbclearningenglish/search?query=','دروس قصيرة وواضحة بلهجة بريطانية — مناسبة جدًا لـ B1'],
 lucy:['English with Lucy','https://www.youtube.com/@EnglishwithLucy/search?query=','شرح مرتب للقواعد والمفردات والنطق بأمثلة كتير'],
 rachel:["Rachel's English",'https://www.youtube.com/@rachelsenglish/search?query=','أحسن قناة للنطق الأمريكي: الربط بين الكلمات والنبر'],
 ae:['American English','https://www.youtube.com/channel/UCBQ58amRJh3anfDtob6sBSQ/search?query=','قناة رسمية: فيديوهات قصيرة لإنجليزي الحياة والشغل'],
 pod6:['BBC 6 Minute English','https://www.bbc.co.uk/learningenglish/english/features/6-minute-english','بودكاست B1: 6 دقايق كلام طبيعي مع النص والكلمات'],
 bep:['يوتيوب: إنجليزي الشغل','https://www.youtube.com/results?search_query=business+english+','فيديوهات إنجليزي الشغل: اجتماعات ومكالمات وتفاوض'],
 voa:['VOA Learning English','https://learningenglish.voanews.com/','أخبار بإنجليزي أبطأ شوية — تدريب سمع يومي']};
const R=(c,q,why)=>[c,q,why];
const RES={
 u0:[R('lucy','introduce yourself job interview','إزاي تعرّف نفسك في الشغل من غير ما تحفظ'),R('bbc','introducing yourself at work','جمل جاهزة للتعريف في أول يوم شغل'),R('rachel','tell me about yourself','نطق وإيقاع إجابة «احكيلي عن نفسك»'),R('bep','introductions','مواقف تعارف حقيقية في الشغل')],
 u1:[R('bbc','verb to be','am / is / are بأمثلة بسيطة'),R('lucy','articles a an the','a / an / the من غير لخبطة'),R('rachel','th sound','صوت th اللي العرب بيقلبوه س أو ز')],
 u2:[R('bbc','present simple','المضارع البسيط لروتين الشغل'),R('lucy','plural nouns','الجمع الشاذ والعادي'),R('ae','daily routine','تسمع ناس بتحكي يومها')],
 u3:[R('bbc','can must should','can / must / should في طلبات الشغل'),R('lucy','there is there are','there is / are + some / any'),R('ae','at work','جمل الشغل اليومية')],
 u4:[R('bbc','prepositions in on at','in / on / at مع المواعيد والأماكن'),R('rachel','p and b sounds','p و b: الفرق اللي بيبان في park و bark'),R('lucy','writing emails requests','إزاي تطلب حاجة بإيميل قصير')],
 u5:[R('bbc','past simple','الماضي البسيط وتصريف الأفعال الشاذة'),R('lucy','present continuous','المستمر: بتعمل إيه دلوقتي'),R('pod6','','6 دقايق سمع: هتلاقي ماضي ومستمر طبيعي')],
 u6:[R('bbc','will going to','will ولا going to'),R('lucy','comparatives superlatives','المقارنة: better / the best'),R('bep','scheduling','تحديد مواعيد وخطط في الشغل')],
 u7:[R('bbc','present perfect','have done: إنجازات من غير وقت محدد'),R('lucy','STAR method interview','إزاي تحكي إنجاز بطريقة STAR'),R('rachel','job interview','نطق إجابات المقابلة')],
 u8:[R('lucy','formal email','الإيميل الرسمي من البداية للآخر'),R('bbc','gerund infinitive','V-ing ولا to + فعل'),R('bep','email','إيميلات شغل حقيقية بمستويات رسمية مختلفة')],
 u9:[R('bbc','first conditional','if + will للخطط والمشاكل'),R('lucy','relative clauses','who / which / that'),R('bep','problem solving','نقاش حلول لمشكلة توريد')],
 u10:[R('bbc','passive voice','المبني للمجهول لشرح العمليات'),R('lucy','explain a process','إزاي تشرح خطوات بالترتيب'),R('rachel','v and f','v و f: very / ferry')],
 u11:[R('bep','phone calls','مكالمات شغل كاملة'),R('bbc','reported speech','الكلام المنقول: He said that…'),R('lucy','asking for clarification','إزاي تقول مفهمتش بشياكة')],
 u12:[R('lucy','CV resume tips','الـCV بأفعال قوية وأرقام'),R('bbc','job interview','أسئلة المقابلة الأشهر'),R('rachel','tell me about yourself','إجابة دقيقة كاملة بنطق طبيعي')],
 u13:[R('bbc','past perfect','had done: ترتيب الأحداث في القصة'),R('lucy','present perfect continuous','have been doing: بقالي…'),R('pod6','','سمع: قصص بأزمنة متداخلة')],
 u14:[R('bbc','modal verbs deduction','must / might / can\'t للاستنتاج'),R('lucy','have something done','have / get something done'),R('ae','data','مفردات البيانات والتقارير')],
 u15:[R('bep','customer complaints','الرد على شكوى عميل'),R('bbc','third conditional','لو كان حصل… كان…'),R('lucy','although despite however','الربط: although / despite / however')],
 u16:[R('lucy','phrasal verbs work','phrasal verbs بتاعة الشغل'),R('rachel','connected speech','ليه الكلام السريع صعب: الربط والاختصار'),R('pod6','','سمع بسرعة طبيعية'),R('voa','','تدريب سمع يومي قصير')],
 u17:[R('lucy','job interview questions answers','أسئلة صعبة وإجابات نموذجية'),R('bbc','job interview','لغة المقابلة الرسمية'),R('bep','interview','مقابلات بمقاطعة وأسئلة متابعة')],
 u18:[R('bep','diplomatic language','إزاي تختلف وتصعّد بلباقة'),R('lucy','polite english','الإنجليزي المهذب في الشغل'),R('bbc','meetings','عبارات الاجتماعات')],
 u19:[R('bep','negotiation','تفاوض على سعر وميعاد'),R('lucy','negotiation phrases','عبارات التفاوض'),R('bbc','negotiating','مواقف تفاوض قصيرة')],
 u20:[R('bep','presenting figures','عرض الأرقام والاتجاهات'),R('bbc','describing graphs','rise / fall / remain stable'),R('lucy','inversion','الـinversion للتأكيد')],
 u21:[R('rachel','speak fluently','طلاقة: إيقاع ونبر'),R('lucy','advanced vocabulary','مفردات C1 طبيعية'),R('pod6',''  ,'بودكاست لكلام حر'),R('bep','small talk','كلام خفيف بطلاقة')],
 dsales:[R('bep','sales','مكالمات وعروض مبيعات'),R('lucy','persuasive language','لغة الإقناع من غير ضغط'),R('ae','business','مفردات البيزنس'),R('bbc','sales','مفردات المبيعات والـtargets')],
 dclaim:[R('bep','complaints','لغة الشكاوى والتعويض'),R('lucy','complaint email','إيميل شكوى وطلب تعويض'),R('bbc','complaining','إزاي تشتكي بأدب وحزم')],
 dfin:[R('bep','finance','مفردات الفاينانس في الشغل'),R('bbc','money','فلوس وفواتير وميزانية'),R('lucy','numbers pronunciation','نطق الأرقام والنسب والتواريخ')],
 fi:[R('lucy','job interview','مراجعة أخيرة قبل المقابلة'),R('rachel','job interview','نطق واثق'),R('bep','interview','مقابلة كاملة')],
 fm:[R('bep','meetings','اجتماع كامل بأرقام وخلاف'),R('bbc','meetings','عبارات الاجتماعات')],
 fe:[R('bep','email','إيميلات متابعة وتصعيد'),R('lucy','formal email','الرسمي بدون أخطاء')],
 fg:[R('pod6','','سمع حر'),R('rachel','speak fluently','طلاقة'),R('voa','','سمع يومي')]};
function url(c,q){const C=CH[c];return C?C[1]+(q?encodeURIComponent(q):''):''}
function list(uid){return (RES[uid]||[]).map(([c,q,why],i)=>({id:uid+':'+i,ch:CH[c][0],title:CH[c][0]+(q?' — '+q:''),why,url:url(c,q)}))}
const RK='yw.res.v1';
const G=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
function watchedToday(){const r=G(RK,{})||{};return !!r[today]}
function pickToday(uid){const L=list(uid);if(!L.length)return null;const n=Math.floor(Date.parse(today)/864e5);return L[n%L.length]}
function open(item){try{const r=G(RK,{})||{};r[today]=item.id;localStorage.setItem(RK,JSON.stringify(r))}catch(e){}try{window.open(item.url,'_blank','noopener')}catch(e){}}
window.ywRes={CH,RES,list,pickToday,watchedToday,open,url};
/* شاشة المصادر العامة + مصادر الوحدة الحالية */
window.viewRes=function(m){const root=h('div');m.append(root);
  const card=(it)=>h('a',{class:'card resc',href:it.url,target:'_blank',rel:'noopener',on:{click:()=>open(it)}},h('b',{text:'▶ '+it.title}),h('span',{class:'mute',text:'ليه ده: '+it.why}));
  let uid=null;try{const w=ywTrack.where();uid=w.unit&&w.unit[0]}catch(e){}
  root.append(h('div',{class:'hub-intro'},h('h2',{text:'📺 مصادر مختارة'}),h('p',{text:'5 دقايق فرجة بعد الدرس بتثبّت اللي اتعلمته. كل لينك بيفتح فيديوهات القناة عن موضوع الوحدة بالظبط.'})));
  if(uid&&RES[uid])root.append(h('div',{class:'sec-t'},h('h3',{text:'لوحدتك الحالية'})),...list(uid).map(card));
  root.append(h('div',{class:'sec-t'},h('h3',{text:'القنوات والبودكاست'})),...Object.entries(CH).map(([k,c])=>card({id:'ch:'+k,title:c[0],why:c[2],url:c[1].replace(/\/search\?query=$/,'')})))};
})();
