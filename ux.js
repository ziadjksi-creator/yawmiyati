/* UX layer: tab transitions, sliding nav indicator, ripple, haptics, swipe, answer feedback */
(function(){
  var ORDER=["today","me","free"],ALIAS={learn:"free",talk:"free",write:"free",an:"me",history:"me",progress:"me"};function norm(t){if(ALIAS[t])return ALIAS[t];try{if(typeof ROUTE!=="undefined"&&ROUTE[t])return ALIAS[ROUTE[t][0]]||ROUTE[t][0]}catch(e){}return t}
  var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  function vib(p){try{if(navigator.vibrate)navigator.vibrate(p)}catch(e){}}
  window.haptic=vib;
  /* sliding indicator in nav */
  var nav=document.getElementById("nav"),ind=document.createElement("span");ind.className="nav-ind";nav.prepend(ind);
  function place(){var b=nav.querySelector("button.on");if(!b)return;var nr=nav.getBoundingClientRect(),r=b.getBoundingClientRect();
    ind.style.width=r.width+"px";ind.style.height=r.height+"px";ind.style.transform="translate("+(r.left-nr.left-1)+"px,"+(r.top-nr.top-1)+"px)"}
  window.addEventListener("resize",place);setTimeout(place,50);setTimeout(place,600);
  new MutationObserver(place).observe(nav,{subtree:true,attributes:true,attributeFilter:["class"]});
  /* tab transition: wrap show() */
  var last=0,orig=window.show;
  window.show=function(t){
    var i=ORDER.indexOf(norm(t)),dir=i>=last?1:-1;if(i<0)i=0;last=i;
    var r=orig.apply(this,arguments),m=document.getElementById("main");
    if(m&&!reduce){m.classList.remove("pg-l","pg-r");void m.offsetWidth;m.classList.add(dir>0?"pg-l":"pg-r")}
    window.scrollTo({top:0,behavior:"auto"});
    var b=nav.querySelector("button.on");if(b){var ic=b.querySelector("b");if(ic){ic.classList.remove("pop");void ic.offsetWidth;ic.classList.add("pop")}}
    place();return r};
  nav.addEventListener("click",function(){vib(8)},true);
  /* ripple + press feedback */
  document.addEventListener("pointerdown",function(e){
    var el=e.target.closest&&e.target.closest(".btn,.step,.tchip");if(!el||el.disabled||reduce||el.closest("nav"))return;
    var r=el.getBoundingClientRect(),s=Math.max(r.width,r.height)*1.6,sp=document.createElement("span");sp.className="rip";
    sp.style.cssText="width:"+s+"px;height:"+s+"px;left:"+(e.clientX-r.left-s/2)+"px;top:"+(e.clientY-r.top-s/2)+"px";
    if(getComputedStyle(el).position==="static")el.style.position="relative";el.style.overflow="hidden";el.appendChild(sp);setTimeout(function(){sp.remove()},650)},{passive:true});
  /* swipe between tabs (horizontal, not inside scrollables/inputs) */
  var sx=0,sy=0,st=0,ok=false;
  document.addEventListener("touchstart",function(e){var t=e.touches[0];sx=t.clientX;sy=t.clientY;st=Date.now();ok=!e.target.closest("input,textarea,.modal,canvas,[data-noswipe],.cat,#cat-layer,pre")},{passive:true});
  document.addEventListener("touchend",function(e){if(!ok)return;var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
    if(Math.abs(dx)>90&&Math.abs(dy)<45&&Date.now()-st<500){var cur=ORDER.indexOf(norm((location.hash||"#today").slice(1)));if(cur<0)cur=0;
      /* RTL: swipe right -> next tab to the left in layout means next index */
      var n=cur+(dx>0?1:-1);if(n>=0&&n<ORDER.length)window.show(ORDER[n])}},{passive:true});
  /* answer feedback: watch for ok/err blocks inside practice cards */
  new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){
    if(n.nodeType!==1)return;if(n.matches&&n.matches(".ok,.err")&&n.closest&&n.closest("#main .card")){
      var good=n.classList.contains("ok");vib(good?[12]:[30,40,30]);var c=n.closest(".card");c.classList.remove("fx-ok","fx-bad");void c.offsetWidth;c.classList.add(good?"fx-ok":"fx-bad");
      if(good&&window.confetti&&!reduce&&/×[5-9]|×1\d/.test(n.textContent))confetti({particleCount:40,spread:60,origin:{y:.7}})}
    if(n.textContent&&/النتيجة \d+%/.test(n.textContent)&&window.confetti&&!reduce){var mt=n.textContent.match(/النتيجة (\d+)%/);if(mt&&+mt[1]>=80){confetti({particleCount:140,spread:90,origin:{y:.35}});vib([20,50,20,50,40])}}
  })})}).observe(document.getElementById("main"),{childList:true,subtree:true});
})();

/* modal manager: one modal at a time, always closable (X, Esc, backdrop) */
(function(){
  function closeAll(){document.querySelectorAll(".modal").forEach(function(m){m.remove()})}
  document.addEventListener("keydown",function(e){if(e.key==="Escape")closeAll()});
  new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){
    if(n.nodeType!==1||!n.classList||!n.classList.contains("modal"))return;
    document.querySelectorAll(".modal").forEach(function(o){if(o!==n)o.remove()});
    n.addEventListener("click",function(e){if(e.target===n)n.remove()});
    var card=n.querySelector(".card");if(card&&!card.querySelector(".mclose")){var x=document.createElement("button");x.className="mclose";x.type="button";x.setAttribute("aria-label","إغلاق");x.textContent="✕";x.addEventListener("click",function(){n.remove()});card.prepend(x)}
  })})}).observe(document.body,{childList:true});
  /* watchdog: a button left disabled for too long is re-enabled */
  var seen=new WeakMap();
  new MutationObserver(function(ms){ms.forEach(function(m){var b=m.target;if(b.tagName!=="BUTTON"||!b.disabled||b.hasAttribute("data-lock")||seen.has(b))return;
    var t=setTimeout(function(){seen.delete(b);if(b.disabled&&b.isConnected){b.disabled=false;if(window.toast)toast("خلّصت المحاولة. جرّب تاني لو لسه محتاج")}},15000);seen.set(b,t)})}).observe(document.body,{subtree:true,attributes:true,attributeFilter:["disabled"]});
})();

/* v70: إمكانية الوصول — أسماء للأزرار الأيقونية، حالة الانشغال، مودالات بـ role، تركيز */
(function(){
  const fix=root=>{
    (root.querySelectorAll?root.querySelectorAll('button,[role=button],input,textarea,select'):[]).forEach(el=>{
      if(el.tagName==='BUTTON'||el.getAttribute('role')==='button'){
        const txt=(el.textContent||'').replace(/[\s‏‎]+/g,'').replace(/[\p{Extended_Pictographic}️‍]/gu,'');
        if(!el.getAttribute('aria-label')&&(!txt||txt.length<1)){const l=el.title||el.dataset.label;if(l)el.setAttribute('aria-label',l)}
        if(el.disabled){if(!el.title)el.title='استنى ثانية…';el.setAttribute('aria-busy','true')}else if(el.getAttribute('aria-busy')){el.removeAttribute('aria-busy')}
      }else if((el.tagName==='INPUT'||el.tagName==='TEXTAREA')&&!el.getAttribute('aria-label')&&!el.labels?.length&&el.type!=='hidden'){const l=el.placeholder||el.title;if(l)el.setAttribute('aria-label',l)}
    });
    (root.querySelectorAll?root.querySelectorAll('.modal'):[]).forEach(m=>{if(!m.getAttribute('role')){m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');const f=m.querySelector('button,input,textarea');setTimeout(()=>{try{if(m.isConnected&&!m.contains(document.activeElement)&&f)f.focus({preventScroll:true})}catch(e){}},60)}});
  };
  let t=null;const run=()=>{clearTimeout(t);t=setTimeout(()=>fix(document),120)};
  try{new MutationObserver(run).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']})}catch(e){}
  document.addEventListener('DOMContentLoaded',run);
  /* Escape يقفل أحدث مودال */
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){const m=[...document.querySelectorAll('.modal')].pop();if(m){const x=m.querySelector('button.ghost');if(x&&/إغلاق|مش دلوقتي|رجوع|تمام/.test(x.textContent))x.click()}}});
})();
