/* يومياتي — أوضاع الإدخال (صوت / كتابة / ميكس / محتاج لحظة): منطق من غير DOM.
   وقت التحضير بيتشال من ساعة الجلسة وماليهوش أي علاقة بنسبة الكلام أو الدرجات أو تقييم FSRS. */
(function(root){
const MODES=['voice','type','mix','prep'];
const norm=(m,d)=>MODES.includes(m)?m:(MODES.includes(d)?d:'mix');
function init(raw,cfg){raw=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};const scr={};
  if(raw.screens&&typeof raw.screens==='object')Object.keys(raw.screens).slice(0,40).forEach(k=>{if(MODES.includes(raw.screens[k]))scr[String(k).slice(0,30)]=raw.screens[k]});
  return{mode:norm(raw.mode,cfg.default),screens:scr,showText:raw.showText===undefined?!!cfg.showReplyText:!!raw.showText}}
const effective=(st,screen,cfg)=>(st&&st.screens&&st.screens[screen])||(st&&st.mode)||norm(null,cfg.default);
function setMode(st,m,scope,screen,cfg){m=norm(m,cfg.default);const o={mode:st.mode,screens:Object.assign({},st.screens),showText:st.showText};
  if(scope==='all'){o.mode=m;o.screens={}}else o.screens[screen]=m;return o}
/* إيه اللي يظهر: مايك / خانة كتابة / تحضير قبل السؤال. لو المايك فشل بنحوّل لكتابة تلقائي. */
function caps(mode,o){const micOk=!o||o.micOk!==false;mode=norm(mode,'mix');
  const c={voice:{mic:true,text:false,prepFirst:false},type:{mic:false,text:true,prepFirst:false},mix:{mic:true,text:true,prepFirst:false},prep:{mic:true,text:true,prepFirst:true}}[mode];
  const r=Object.assign({},c);if(!micOk){r.mic=false;r.text=true}return r}
const prep={
  create(cfg,now){return{t0:now,limit:cfg.prepSeconds*1000,done:false}},
  extend(p,cfg){const cap=cfg.prepMaxSeconds*1000;return Object.assign({},p,{limit:Math.min(cap,p.limit+cfg.prepExtraSeconds*1000)})},
  remaining(p,now){return Math.max(0,p.limit-(now-p.t0))},
  expired(p,now){return prep.remaining(p,now)<=0},
  finish(p,now){return{p:Object.assign({},p,{done:true}),usedMs:Math.max(0,now-p.t0)}}};
const clock={make(now){return{t0:now,paused:0}},pause(c,ms){return{t0:c.t0,paused:c.paused+Math.max(0,ms)}},active(c,now){return Math.max(0,now-c.t0-c.paused)}};
const api={MODES,norm,init,effective,setMode,caps,prep,clock};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ywInputCore=api;
})(typeof window!=='undefined'?window:globalThis);
