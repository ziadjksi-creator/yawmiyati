/* يومياتي — إعدادات الموسيقى (ترتيب عشوائي/بالترتيب + «التالية») و«عن التطبيق» (كريدتس كل مقطوعة من audio/tracks.json). */
(function(){
const LIC={'CC0-1.0':'CC0 (ملك عام)','CC-BY-4.0':'CC BY 4.0','CC-BY-3.0':'CC BY 3.0','PD-recording':'Public Domain (التسجيل نفسه)'};
const mm=()=>window.ywMusic;
function musicCard(){
  const now=h('div',{class:'mute',style:'font-size:13px;margin-top:6px'}),ord=h('button',{class:'btn ghost','data-act':'order'}),nxt=h('button',{class:'btn','data-act':'next'},'⏭ التالية');
  const paint=()=>{const c=mm()&&mm().current();ord.textContent=mm()&&mm().order()==='seq'?'🔁 بالترتيب':'🔀 عشوائي';now.textContent=c?'شغّال دلوقتي: '+c.title:(mm()&&mm().state().on?'هتشتغل بعد أول لمسة':'الموسيقى مقفولة')};
  ord.addEventListener('click',()=>{mm().setOrder(mm().order()==='seq'?'random':'seq');paint()});
  nxt.addEventListener('click',async()=>{await mm().ready();if(!mm().state().on){mm().toggle()}const t=await mm().next();paint();if(!t)toast('الموسيقى لسه ماابتدتش — دوس في أي مكان الأول')});
  mm()&&mm().ready().then(paint);paint();
  return h('div',{class:'card im-music',style:'margin-top:10px'},h('h3',{text:'🎹 موسيقى الخلفية'}),h('div',{class:'row',style:'gap:8px;flex-wrap:wrap'},ord,nxt),now)}
function aboutCard(){
  const list=h('div',{class:'mute',text:'بحمّل القايمة…'});
  mm().ready().then(T=>{list.replaceChildren(...T.map(t=>h('div',{class:'mist'},h('b',{text:t.title}),h('div',{style:'font-size:13px',text:t.artist}),
    h('div',{style:'font-size:13px'},'الترخيص: ',h('b',{text:LIC[t.license]||t.license}),' · ',/^https:/.test(t.source)?h('a',{href:t.source,target:'_blank',rel:'noopener',text:'المصدر'}):h('span',{text:t.source})),
    t.attribution?h('div',{class:'mute',style:'font-size:12px',text:t.attribution}):'')));if(!T.length)list.textContent='مفيش مقطوعات.'});
  return h('details',{class:'card',style:'margin-top:10px'},h('summary',{style:'cursor:pointer',text:'ℹ️ عن التطبيق — حقوق الموسيقى'}),
    h('p',{class:'mute',style:'font-size:13px',text:'كل مقطوعة بيانو في التطبيق ليها ترخيص صريح (CC0 أو CC-BY أو Public Domain للتسجيل نفسه). المقطوعات الحالية من توليف أصلي بالكود مش تسجيلات. التفاصيل الكاملة في CREDITS.md على الريبو.'}),list)}
try{const _vm=window.viewMore;if(typeof _vm==='function')window.viewMore=function(m){const r=_vm.apply(this,arguments);try{m.append(musicCard(),aboutCard())}catch(e){}return r}}catch(e){}
})();
