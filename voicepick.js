/* يومياتي — 🔊 صوت المدرب: اختيار صوت إنجليزي من أصوات الجهاز + السرعة + تجربة. بيتحفظ في yw.tts.v1.
   ملحوظة: القائمة من speechSynthesis في المتصفح/الـWebView. لو الجهاز مفيهوش أصوات بتظهر، السرعة بس هي اللي بتشتغل. */
(function(){
const K='yw.tts.v1';
const get=()=>{let c={};try{c=JSON.parse(localStorage.getItem(K)||'{}')||{}}catch(e){}
  const sp=Number(c.speed);return{voice:typeof c.voice==='string'?c.voice.slice(0,120):'',speed:Number.isFinite(sp)?Math.min(1.3,Math.max(0.6,sp)):1}};
const set=o=>{const c=Object.assign(get(),o);c.speed=Math.min(1.3,Math.max(0.6,Number(c.speed)||1));try{localStorage.setItem(K,JSON.stringify(c))}catch(e){}return c};
window.ywTtsCfg={get,set,KEY:K};
window.ywVoicePicker=function(){
  const vs=(window.speechSynthesis?speechSynthesis.getVoices():[]).filter(v=>/^en/i.test(v.lang));
  const c=get(),sel=h('select',{'aria-label':'صوت المدرب',style:'width:100%;padding:10px;border-radius:12px'}),
    sp=h('input',{type:'range',min:'0.6',max:'1.3',step:'0.05',value:String(c.speed),'aria-label':'سرعة الصوت',style:'width:100%'}),lab=h('b',{text:'السرعة: '+c.speed.toFixed(2)+'×'});
  sel.append(h('option',{value:'',text:'تلقائي (أول صوت إنجليزي)'}));vs.forEach(v=>sel.append(h('option',{value:v.name,text:v.name+' — '+v.lang})));sel.value=vs.some(v=>v.name===c.voice)?c.voice:'';
  sp.oninput=()=>{lab.textContent='السرعة: '+(+sp.value).toFixed(2)+'×'};
  const m=h('div',{class:'modal',role:'dialog'}),card=h('div',{class:'card'});
  const test=()=>{set({voice:sel.value,speed:+sp.value});ttsSay('Hello! This is how your coach will sound. Could you send me the report by Friday, please?',0.95)};
  card.append(h('h2',{text:'🔊 صوت المدرب'}),vs.length?h('p',{class:'mute',text:vs.length+' صوت إنجليزي على جهازك.'}):h('p',{class:'warn',text:'الجهاز مابيعرضش أصوات للتطبيق (ده بيحصل على بعض أجهزة أندرويد). السرعة بتشتغل، والصوت بيفضل الافتراضي. لتغيير الصوت نفسه: إعدادات الجهاز ← تحويل النص إلى كلام.'}),
    sel,h('div',{style:'height:10px'}),lab,sp,
    h('div',{class:'row',style:'margin-top:10px'},h('button',{class:'btn',on:{click:test}},'▶ جرّب'),h('button',{class:'btn ghost',on:{click:()=>{set({voice:sel.value,speed:+sp.value});toast('اتحفظ ✅');m.remove()}}},'حفظ'),h('button',{class:'btn ghost',on:{click:()=>m.remove()}},'إغلاق')));
  m.append(card);m.addEventListener('click',e=>{if(e.target===m)m.remove()});document.body.append(m);
  if(window.speechSynthesis&&!vs.length)speechSynthesis.addEventListener('voiceschanged',()=>{if(m.isConnected){m.remove();ywVoicePicker()}},{once:true});
};
})();
