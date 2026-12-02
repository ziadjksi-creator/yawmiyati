/* موسيقى خلفية هادئة (بيانو مولّد أصلي، CC0 — شوف CREDITS.md).
   WebAudio عشان الـ loop يبقى من غير فجوات. ما بتبدأ إلا بعد أول لمسة. */
(function(){
  const KEY='yw.music.v1',FILES=['calm1','calm2','calm3','calm4'].map(n=>'audio/'+n+'.mp3');
  const BASE=0.20,DUCK=0.05,FADE_IN=2;
  const ld=()=>{try{return Object.assign({on:true},JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){return{on:true}}};
  const sv=s=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}};
  let S=ld(),ctx=null,master=null,src=null,started=false,idx=((new Date()).getDate())%FILES.length,bufs={},ducks={},holds={},rot=null,hidden=false;
  const ex={state:()=>({on:S.on,started,level:master?master.gain.value:0,target:target(),ducks:Object.keys(ducks),holds:Object.keys(holds)}),
    toggle(){S.on=!S.on;sv(S);S.on?(started?resume():kick()):fadeTo(0);btn();return S.on},
    duck(k){ducks[k]=1;apply()},unduck(k){delete ducks[k];apply()},hold(k){holds[k]=1;apply()},release(k){delete holds[k];apply()}};
  window.ywMusic=ex;
  function target(){if(!S.on||hidden)return 0;if(Object.keys(holds).length)return 0;if(Object.keys(ducks).length)return DUCK;return BASE}
  function fadeTo(v,tc){if(!master)return;try{master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(v,ctx.currentTime,tc||0.35)}catch(e){}}
  function apply(){fadeTo(target())}
  async function load(i){if(bufs[i])return bufs[i];const r=await fetch(FILES[i]);const a=await r.arrayBuffer();bufs[i]=await new Promise((ok,no)=>ctx.decodeAudioData(a,ok,no));return bufs[i]}
  async function play(i,first){
    const b=await load(i);if(!ctx||!S.on&&!first)return;
    const s=ctx.createBufferSource();s.buffer=b;s.loop=true;const g=ctx.createGain();g.gain.value=first?0:0;s.connect(g);g.connect(master);s.start();
    g.gain.setValueAtTime(0,ctx.currentTime);g.gain.linearRampToValueAtTime(1,ctx.currentTime+FADE_IN);
    if(src){const o=src;o.g.gain.cancelScheduledValues(ctx.currentTime);o.g.gain.setValueAtTime(o.g.gain.value,ctx.currentTime);o.g.gain.linearRampToValueAtTime(0,ctx.currentTime+FADE_IN);setTimeout(()=>{try{o.s.stop()}catch(e){}},FADE_IN*1000+200)}
    src={s,g};clearTimeout(rot);rot=setTimeout(()=>{idx=(idx+1)%FILES.length;play(idx).catch(()=>{})},b.duration*2000);
  }
  async function kick(){
    if(started||!S.on)return;started=true;
    try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ctx=new AC();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
      if(ctx.state==='suspended')await ctx.resume();
      await play(idx,true);master.gain.setValueAtTime(0,ctx.currentTime);master.gain.linearRampToValueAtTime(target(),ctx.currentTime+FADE_IN)}catch(e){started=false}
  }
  function resume(){if(ctx&&ctx.state==='suspended')ctx.resume();apply()}
  /* أول لمسة */
  const first=()=>{['pointerdown','touchend','keydown','click'].forEach(e=>document.removeEventListener(e,first,true));kick()};
  ['pointerdown','touchend','keydown','click'].forEach(e=>document.addEventListener(e,first,true));
  /* background */
  document.addEventListener('visibilitychange',()=>{hidden=document.hidden;if(!ctx)return;if(hidden){fadeTo(0,0.1);setTimeout(()=>{if(hidden)ctx.suspend()},400)}else{ctx.resume().then(apply)}});
  /* ducking: أي صوت تعليمي */
  const media=new Set();
  ['play','playing'].forEach(e=>document.addEventListener(e,ev=>{if(ev.target&&ev.target.tagName&&/AUDIO|VIDEO/.test(ev.target.tagName)){media.add(ev.target);ex.duck('media')}},true));
  ['pause','ended','emptied'].forEach(e=>document.addEventListener(e,ev=>{media.delete(ev.target);if(!media.size)ex.unduck('media')},true));
  try{const ss=window.speechSynthesis,sp=ss.speak.bind(ss);let n=0;ss.speak=function(u){n++;ex.duck('tts');const done=()=>{if(--n<=0){n=0;setTimeout(()=>{if(!ss.speaking)ex.unduck('tts')},250)}};u.addEventListener('end',done);u.addEventListener('error',done);return sp(u)};
    const cn=ss.cancel.bind(ss);ss.cancel=function(){n=0;setTimeout(()=>{if(!ss.speaking)ex.unduck('tts')},250);return cn()}}catch(e){}
  /* مايك = وقف تام (تسجيل/نطق/سماع) */
  try{const md=navigator.mediaDevices,g=md.getUserMedia.bind(md);md.getUserMedia=async function(c){const s=await g(c);if(c&&c.audio){const k='mic'+Math.random();ex.hold(k);const tr=s.getAudioTracks();let left=tr.length;tr.forEach(t=>t.addEventListener('ended',()=>{if(--left<=0)ex.release(k)}));const st=s.getTracks.bind(s);const rel=()=>ex.release(k);s.addEventListener('inactive',rel);s.addEventListener('removetrack',()=>{if(!s.active)rel()})}return s}}catch(e){}
  try{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(SR){const st=SR.prototype.start,sp=SR.prototype.stop,ab=SR.prototype.abort;
    SR.prototype.start=function(){ex.hold('stt');this.addEventListener('end',()=>ex.release('stt'),{once:true});return st.apply(this,arguments)};}}catch(e){}
  /* شاشات النطق/المكالمة الصوتية: صامتة */
  const QUIET={pron:1,vc:1,speak:1,call:1,sc:1};
  const wrap=()=>{if(typeof window.show!=='function'||window.show.__m)return;const o=window.show;const w=function(t){try{QUIET[t]?ex.hold('route'):ex.release('route')}catch(e){}return o.apply(this,arguments)};w.__m=1;window.show=w};
  document.addEventListener('DOMContentLoaded',()=>setTimeout(wrap,0));
  /* زرار الهيدر */
  function btn(){const b=document.getElementById('musicBtn');if(!b)return;b.textContent=S.on?'🎹':'🔇';b.setAttribute('aria-pressed',String(S.on));b.title=S.on?'إيقاف الموسيقى':'تشغيل الموسيقى';b.setAttribute('aria-label',b.title)}
  document.addEventListener('DOMContentLoaded',()=>{const bell=document.getElementById('bellBtn');if(!bell||document.getElementById('musicBtn'))return;
    const b=document.createElement('button');b.className='iconbtn';b.id='musicBtn';b.type='button';b.addEventListener('click',()=>{ex.toggle();if(S.on&&!started)kick()});bell.parentNode.insertBefore(b,bell);btn()});
})();
