/* يومياتي — أوضاع الإدخال: أيقونة تغيير الوضع + مؤقت "محتاج لحظة" + ملاحظات + حفظ (localStorage + Capacitor Preferences لو موجود). */
(function(){
const K='yw.input.v1',IC=()=>window.ywInputCore,CF=()=>window.ywConfig.input;
const ICON={voice:'🎤',type:'⌨️',mix:'🎤⌨️',prep:'⏳'},NAME={voice:'صوت',type:'كتابة',mix:'ميكس (أرد بأي واحد)',prep:'محتاج لحظة أحضّر'};
const Pf=()=>{try{const p=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.Preferences;return p&&typeof p.get==='function'&&typeof p.set==='function'?p:null}catch(e){return null}};
const rd=()=>{try{return JSON.parse(localStorage.getItem(K)||'null')}catch(e){return null}};
let st=IC().init(rd(),CF());
function save(){const j=JSON.stringify(st);try{localStorage.setItem(K,j)}catch(e){}try{const p=Pf();p&&p.set({key:K,value:j}).catch(()=>{})}catch(e){}}
/* على الموبايل: Preferences هي المصدر، ولو localStorage اتمسح بيرجع منها */
function hydrate(){try{const p=Pf();if(!p)return Promise.resolve(false);return p.get({key:K}).then(r=>{if(r&&r.value){try{st=IC().init(JSON.parse(r.value),CF());localStorage.setItem(K,JSON.stringify(st));return true}catch(e){}}else if(rd())save();return false}).catch(()=>false)}catch(e){return Promise.resolve(false)}}
const NOTES={};
const api=window.ywInput={
  state:()=>st,mode:s=>IC().effective(st,s,CF()),caps:(s,o)=>IC().caps(api.mode(s),o),
  set(m,scope,screen){st=IC().setMode(st,m,scope,screen,CF());save()},
  showText:()=>st.showText,setShowText(b){st=Object.assign({},st,{showText:!!b});save()},
  hydrate,notes:s=>NOTES[s]||'',setNotes(s,v){NOTES[s]=String(v||'').slice(0,2000)},clearNotes(s){delete NOTES[s]},
  bar(screen,o){o=o||{};const btn=h('button',{class:'iconbtn im-btn',title:'وضع الإدخال','aria-label':'وضع الإدخال'},ICON[api.mode(screen)]);
    const pop=h('div',{class:'im-pop',style:'display:none'});let scope=o.globalOnly?'all':'screen';
    const paint=()=>{pop.replaceChildren(h('div',{class:'mute',style:'font-size:12px;margin-bottom:4px',text:'وضع الإدخال'}),
      o.globalOnly?'':h('div',{class:'row',style:'gap:6px;margin-bottom:6px'},...[['screen','الشاشة دي'],['all','كل التطبيق']].map(([k,t])=>h('button',{class:'btn '+(scope===k?'':'ghost'),style:'font-size:12px;padding:4px 10px','data-scope':k,on:{click:()=>{scope=k;paint()}}},t))),
      ...IC().MODES.map(m=>h('button',{class:'btn '+(api.mode(screen)===m?'':'ghost'),style:'display:block;width:100%;margin:3px 0;text-align:start','data-mode':m,on:{click:()=>{api.set(m,scope,screen);btn.textContent=ICON[m];pop.style.display='none';try{o.onChange&&o.onChange(m)}catch(e){}}}},ICON[m]+' '+NAME[m])))};
    btn.addEventListener('click',()=>{if(pop.style.display==='none'){paint();pop.style.display='block'}else pop.style.display='none'});
    return h('span',{class:'im-wrap',style:'position:relative;display:inline-block'},btn,pop)},
  /* مؤقت التحضير + ملاحظات. بيرجّع {el,done:Promise<{usedMs,notes}>}. مفيش رسالة "أبطأت" — لما الوقت يخلص بيفضل 0:00 لحد ما تدوس "جاهز". */
  prepPanel(screen,o){o=o||{};let p=IC().prep.create(CF(),Date.now()),fin=null,off=false;
    const done=new Promise(r=>{fin=r});
    const tm=h('div',{class:'im-time',style:'font-size:40px;font-weight:700;text-align:center',text:'1:00'});
    const ta=h('textarea',{class:'im-notes',style:'width:100%;min-height:90px;padding:10px;border-radius:12px;border:1px solid var(--line);font-size:16px',placeholder:'ملاحظاتك (اختياري) — هتفضل قدامك وإنت بتجاوب'});ta.value=NOTES[screen]||'';
    ta.addEventListener('input',()=>api.setNotes(screen,ta.value));
    const fmt=ms=>{const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
    const tick=()=>{tm.textContent=fmt(IC().prep.remaining(p,Date.now()))};tick();
    const iv=setInterval(()=>{if(!el.isConnected){end()}else tick()},250);
    function end(){if(off)return;off=true;clearInterval(iv);const f=IC().prep.finish(p,Date.now());fin({usedMs:f.usedMs,notes:ta.value})}
    const el=h('div',{class:'card im-prep'},h('h3',{text:'⏳ محتاج لحظة؟ حضّر براحتك'}),tm,
      h('div',{class:'row',style:'justify-content:center;gap:8px;margin:8px 0'},h('button',{class:'btn ghost','data-act':'plus',on:{click:()=>{p=IC().prep.extend(p,CF());tick()}}},'+'+CF().prepExtraSeconds+' ثانية'),h('button',{class:'btn','data-act':'ready',on:{click:end}},'جاهز ✅')),ta);
    return{el,done}},
  /* ملاحظات ظاهرة وإنت بتجاوب (لو فيه ملاحظات) */
  notesDock(screen){const t=NOTES[screen];if(!t)return'';const ta=h('textarea',{class:'im-dock',style:'width:100%;min-height:60px;padding:8px;border-radius:10px;border:1px solid var(--line);font-size:14px'});ta.value=t;ta.addEventListener('input',()=>api.setNotes(screen,ta.value));
    return h('details',{open:true,style:'margin:6px 0'},h('summary',{class:'mute',text:'📝 ملاحظاتي'}),ta)}};
const ANS={},PREPPED=new Set();let micDead=false;
const hasDict=()=>{try{return typeof dict!=='undefined'&&!!dict&&!micDead}catch(e){return false}};
/* صندوق إجابة عام: كتابة و/أو مايك حسب الوضع. المايك لو فشل بيتحوّل لكتابة بصمت. */
api.answerBox=function(screen,id,ph){const ta=h('textarea',{class:'en im-ans',dir:'ltr',style:'width:100%;min-height:52px;padding:8px;border-radius:10px;border:1px solid var(--line);font-size:16px',placeholder:ph||'اكتب أو اتكلم (اختياري)'});ta.value=ANS[id]||'';
  let listening=false,base='';ta.addEventListener('input',()=>{ANS[id]=ta.value});
  const mic=h('button',{class:'btn ghost','data-act':'mic',on:{click:async()=>{if(!hasDict()){micDead=true;paint();ta.focus();return}if(listening){try{await dict.stop()}catch(e){}return}
    base=ta.value?ta.value.trim()+' ':'';try{dict.onPartial(({text})=>{ta.value=base+(text||'');ANS[id]=ta.value});dict.onFinal(({text})=>{if(text){base+=text+' ';ta.value=base.trim();ANS[id]=ta.value}});
      dict.onState(({state})=>{listening=state==='listening';mic.textContent=listening?'⏹️':'🎤'});await dict.start()}catch(e){micDead=true;paint()}}}},'🎤');
  const paint=()=>{const cp=api.caps(screen,{micOk:hasDict()});mic.style.display=cp.mic?'':'none';ta.readOnly=!cp.text;ta.style.opacity=cp.text?'1':'.85'};paint();
  return{ta,mic,paint}};
/* كروت المراجعة: إجابتك للمقارنة بس — مابتتصحّحش ومابتأثرش على تقييم FSRS (التقييم بالأزرار بس) */
api.reviewPanel=function(card,c,shown){const id='r'+c.id;
  if(shown){if(ANS[id]&&ANS[id].trim())card.append(h('div',{class:'box en',style:'margin-top:8px;direction:ltr',text:'إجابتك: '+ANS[id]}));return}
  const hold=h('div'),dock=h('div'),ab=api.answerBox('review',id,card.querySelector('.flash')&&/معنى/.test(card.textContent)?'اكتب أو قول المعنى':'اكتب أو قول الصح');
  const prepB=h('button',{class:'btn ghost','data-act':'prep',on:{click:()=>doPrep()}},'⏳ محتاج لحظة');
  async function doPrep(){if(hold.firstChild)return;const pp=api.prepPanel('review');hold.replaceChildren(pp.el);await pp.done;hold.replaceChildren();dock.replaceChildren(api.notesDock('review'))}
  card.append(h('div',{class:'im-rev',style:'margin-top:8px'},h('div',{class:'row',style:'justify-content:flex-end;gap:6px;margin-bottom:6px'},prepB,ab.mic,api.bar('review',{onChange:ab.paint})),hold,dock,ab.ta));
  if(api.mode('review')==='prep'&&!PREPPED.has(id)){PREPPED.add(id);doPrep()}};
try{const _vm=window.viewMore;if(typeof _vm==='function')window.viewMore=function(m){const r=_vm.apply(this,arguments);try{m.append(h('div',{class:'card im-set',style:'margin-top:10px'},h('div',{class:'row',style:'justify-content:space-between;align-items:center'},h('div',{},h('b',{text:'وضع الإدخال الافتراضي'}),h('div',{class:'mute',style:'font-size:12px',text:'صوت / كتابة / ميكس / محتاج لحظة — وتقدر تغيّره لكل شاشة من الأيقونة اللي فيها.'})),api.bar('__global',{globalOnly:true}))))}catch(e){}return r}}catch(e){}
hydrate();
const sy=document.createElement('style');sy.textContent='.im-pop{position:absolute;inset-inline-end:0;top:110%;z-index:60;background:var(--card,#fff);color:var(--ink,#222);border:1px solid var(--line,#8886);border-radius:12px;padding:10px;min-width:200px;box-shadow:0 6px 24px #0003}.im-prep{text-align:center}.im-hidden .cb.bot .en{filter:blur(6px)}';document.head.append(sy);
})();
