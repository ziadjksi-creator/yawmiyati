/* قطة المذاكرة — an original cartoon cat that roams the whole screen: walks, runs, leaps onto cards, chases the pointer.
   Touch zones: ear, nose, eyes/glasses, head, cheek, back, belly, tail, front paw, leg.
   API: Cat.say(text,ms) · Cat.react('think'|'idle'|'cheer'|'sad'|'ok') · Cat.onScore(score) · Cat.toggle() */
(function () {
  "use strict";
  var reduce = false;
  try { reduce = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  var on = true;
  try { on = localStorage.getItem("cat") !== "off"; } catch (e) {}
  /* هادية: القطة بتظهر وقت الإنجاز بس، من غير لف ونكت فوق المحتوى */
  var calm = true; try { calm = localStorage.getItem("catmode") !== "full"; } catch (e) {}

  var SVG = '' +
  '<svg viewBox="0 0 140 130" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
  '<defs>' +
  '<linearGradient id="fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffbd6e"/><stop offset="1" stop-color="#ef8a30"/></linearGradient>' +
  '<linearGradient id="furD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9922f"/><stop offset="1" stop-color="#cf7421"/></linearGradient>' +
  '<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset=".55" stop-color="#f2b705"/><stop offset="1" stop-color="#c98a00"/></linearGradient>' +
  '<radialGradient id="lens" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#bfe3ff" stop-opacity=".12"/></radialGradient>' +
  '</defs>' +
  '<ellipse cx="70" cy="125" rx="42" ry="5" fill="rgba(0,0,0,.18)"/>' +
  '<g class="tail">' +
  '<path d="M36 100C8 106-2 68 22 52" fill="none" stroke="#7a3b10" stroke-width="16.5" stroke-linecap="round"/>' +
  '<path d="M36 100C8 106-2 68 22 52" fill="none" stroke="url(#fur)" stroke-width="12" stroke-linecap="round"/>' +
  '<path d="M36 100C8 106-2 68 22 52" fill="none" stroke="#b8591b" stroke-width="12" stroke-dasharray="4 11" stroke-dashoffset="-3"/>' +
  '<path d="M9 74C9 63 14 56 22 52" fill="none" stroke="#a24d14" stroke-width="12" stroke-linecap="round"/>' +
  '</g>' +
  '<g class="legs">' +
  '<g class="leg a"><ellipse cx="44" cy="116" rx="10.5" ry="8" fill="url(#furD)" stroke="#7a3b10" stroke-width="2.2"/><path d="M40 120.5v-4M44.5 121v-4.5M49 120.5v-4" stroke="#7a3b10" stroke-width="1.5" stroke-linecap="round"/></g>' +
  '<g class="leg b"><ellipse cx="59" cy="116" rx="10.5" ry="8" fill="url(#fur)" stroke="#7a3b10" stroke-width="2.2"/><path d="M55 120.5v-4M59.5 121v-4.5M64 120.5v-4" stroke="#7a3b10" stroke-width="1.5" stroke-linecap="round"/></g>' +
  '<g class="leg c"><ellipse cx="88" cy="116" rx="10.5" ry="8" fill="url(#furD)" stroke="#7a3b10" stroke-width="2.2"/><path d="M84 120.5v-4M88.5 121v-4.5M93 120.5v-4" stroke="#7a3b10" stroke-width="1.5" stroke-linecap="round"/></g>' +
  '<g class="leg d"><ellipse cx="103" cy="116" rx="10.5" ry="8" fill="url(#fur)" stroke="#7a3b10" stroke-width="2.2"/><path d="M99 120.5v-4M103.5 121v-4.5M108 120.5v-4" stroke="#7a3b10" stroke-width="1.5" stroke-linecap="round"/></g>' +
  '</g>' +
  '<g class="body">' +
  '<ellipse cx="68" cy="94" rx="40" ry="26" fill="url(#fur)" stroke="#7a3b10" stroke-width="2.4"/>' +
  '<path d="M47 70q5 8 1 17M59 67.500q5 9 1 19M72 67q5 9 1 19M85 69q4 8 0 16" fill="none" stroke="#b8591b" stroke-width="4.200" stroke-linecap="round"/>' +
  '<ellipse cx="79" cy="106" rx="23" ry="12.500" fill="#fff3df"/>' +
  '<path d="M62 104q3 3 7 0M74 107q3 3 7 0M86 104q3 3 7 0" fill="none" stroke="#e8c9a0" stroke-width="1.500" stroke-linecap="round"/>' +
  '</g>' +
  '<g class="collar">' +
  '<path d="M76 82Q94 117 120 82Q116 105 98 107Q82 105 76 82Z" fill="url(#gold)" stroke="#7a4a00" stroke-width="1.800" stroke-linejoin="round"/>' +
  '<circle cx="83" cy="92" r="2.200" fill="#12b5a5"/><circle cx="89" cy="99" r="2.400" fill="#e03131"/><circle cx="98" cy="102" r="2.700" fill="#12b5a5"/><circle cx="107" cy="99" r="2.400" fill="#e03131"/><circle cx="113" cy="92" r="2.200" fill="#12b5a5"/>' +
  '</g>' +
  '<g class="pawup"><ellipse cx="108" cy="98" rx="8.500" ry="11.500" fill="url(#fur)" stroke="#7a3b10" stroke-width="2.200"/><ellipse cx="108" cy="104.500" rx="4.200" ry="3.200" fill="#ff9aae"/><circle cx="104.500" cy="100" r="1.500" fill="#ff9aae"/><circle cx="108" cy="98.500" r="1.500" fill="#ff9aae"/><circle cx="111.500" cy="100" r="1.500" fill="#ff9aae"/></g>' +
  '<g class="head">' +
  '<g class="ear earL"><path d="M75 49Q75 26 80 14Q82.500 10.500 86 14L100 34Z" fill="url(#fur)" stroke="#7a3b10" stroke-width="2.400" stroke-linejoin="round"/><path d="M80.500 41Q81 29 83.500 21L92 33Z" fill="#ff9aae"/></g>' +
  '<g class="ear earR"><path d="M104 34L118 14Q121.500 10.500 124.500 14Q131 28 129 50Z" fill="url(#fur)" stroke="#7a3b10" stroke-width="2.400" stroke-linejoin="round"/><path d="M109 36L119 23Q122.500 21 124 27Q125 35 124 43Z" fill="#ff9aae"/></g>' +
  '<ellipse cx="102" cy="62" rx="30.500" ry="26.500" fill="url(#fur)" stroke="#7a3b10" stroke-width="2.400"/>' +
  '<path d="M72 64l-7 3.500 6 2-5 4 8 0M132 64l7 3.500-6 2 5 4-8 0" fill="url(#fur)" stroke="#7a3b10" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' +
  '<path d="M102 37v10M94 39l2.500 8M110 39l-2.500 8" stroke="#b8591b" stroke-width="3.200" stroke-linecap="round" fill="none"/>' +
  '<ellipse cx="106" cy="75" rx="16" ry="10.500" fill="#fff3df"/>' +
  '<g fill="#d9a77a" opacity=".7"><circle cx="97" cy="76" r=".9"/><circle cx="99.500" cy="78" r=".9"/><circle cx="115" cy="76" r=".9"/><circle cx="112.500" cy="78" r=".9"/></g>' +
  '<path d="M84 46Q92 38 104 40" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".28"/>' +
  '<ellipse class="blush" cx="83" cy="72" rx="4.800" ry="3.200" fill="#ff7f98" opacity=".5"/><ellipse class="blush" cx="127" cy="72" rx="4.800" ry="3.200" fill="#ff7f98" opacity=".5"/>' +
  '<g class="eyes">' +
  '<ellipse cx="92" cy="60.500" rx="6.800" ry="7.800" fill="#fff"/><ellipse cx="116" cy="60.500" rx="6.800" ry="7.800" fill="#fff"/>' +
  '<g class="pup"><circle cx="93.500" cy="61.500" r="5" fill="#f2b21c"/><ellipse cx="94" cy="61.500" rx="2.300" ry="4" fill="#1d1a2b"/><circle cx="95.500" cy="59.200" r="1.700" fill="#fff"/></g>' +
  '<g class="pup"><circle cx="117.500" cy="61.500" r="5" fill="#f2b21c"/><ellipse cx="118" cy="61.500" rx="2.300" ry="4" fill="#1d1a2b"/><circle cx="119.500" cy="59.200" r="1.700" fill="#fff"/></g>' +
  '<path d="M85 58.500Q92 50 99 57.500M85 58.500L79.500 55.500M109 57.500Q116 50 123 58.500M123 58.500L128.500 55.500" fill="none" stroke="#1d1a2b" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>' +
  '</g>' +
  '<g class="eyes-closed" fill="none" stroke="#1d1a2b" stroke-width="2.600" stroke-linecap="round"><path d="M85 61q7 6.500 14 0M85 61L79.500 58.500"/><path d="M109 61q7 6.500 14 0M123 61L128.500 58.500"/></g>' +
  '<g class="brows" stroke="#7a3b10" stroke-width="3" stroke-linecap="round"><path d="M83 50L99 46"/><path d="M109 46L125 50"/></g>' +
  '<g fill="url(#lens)" stroke="#27407a" stroke-width="2.200"><circle cx="92" cy="60.500" r="10.500"/><circle cx="116" cy="60.500" r="10.500"/></g>' +
  '<path d="M102.500 59q1.500-3 3 0M81.500 58L76 54.500M126.500 58L132 54.500" fill="none" stroke="#27407a" stroke-width="2.200" stroke-linecap="round"/>' +
  '<path d="M102.500 69.500h7q0 4.200-3.500 5.800-3.500-1.600-3.500-5.800z" fill="#ff7f98" stroke="#c94766" stroke-width="1.100" stroke-linejoin="round"/>' +
  '<path class="mouth" d="M106 75.300q-4 6-9.500 2M106 75.300q4 6 9.500 2" fill="none" stroke="#7a3b10" stroke-width="1.900" stroke-linecap="round"/>' +
  '<g class="mouth-o"><ellipse cx="106" cy="80.500" rx="4.600" ry="5.600" fill="#7a1f2e" stroke="#7a3b10" stroke-width="1.600"/><ellipse cx="106" cy="83" rx="2.800" ry="2" fill="#ff7f98"/></g>' +
  '<path d="M94 73L70 68.500M94 75.500L70 79M118 73L142 68.500M118 75.500L142 79" stroke="#7a3b10" stroke-width="1.200" opacity=".5" stroke-linecap="round"/>' +
  '<circle class="tear" cx="120" cy="71" r="3.200" fill="#7ec8ff"/><circle class="sweat" cx="130" cy="44" r="3.200" fill="#7ec8ff"/>' +
  '</g>' +
  '<g class="puff" fill="#fff" stroke="#9fb4c8" stroke-width="1.200"><circle cx="128" cy="78" r="4.500"/><circle cx="135" cy="74" r="3.500"/><circle cx="133" cy="82" r="3"/></g>' +
  '<g class="hearts" fill="#ff4d6d"><path transform="translate(96 16)" d="M0 4C-7-3-7-10 0-6 7-10 7-3 0 4Z"/><path transform="translate(116 8) scale(.8)" d="M0 4C-7-3-7-10 0-6 7-10 7-3 0 4Z"/><path transform="translate(80 10) scale(.7)" d="M0 4C-7-3-7-10 0-6 7-10 7-3 0 4Z"/></g>' +
  '<g class="anger" fill="none" stroke="#e03131" stroke-width="3" stroke-linecap="round"><path transform="translate(128 24)" d="M-6-6q4-1 4 3M6-6q-4-1-4 3M-6 6q4 1 4-3M6 6q-4 1-4-3"/></g>' +
  '<g class="zzz" fill="#22273a" font-family="Inter,sans-serif" font-weight="800"><text x="122" y="30" font-size="14">z</text><text x="130" y="20" font-size="12">Z</text><text x="136" y="10" font-size="10">Z</text></g>' +
  '<g class="sparks" fill="#ffc857"><g transform="translate(24 36)"><path d="M0-9L2.500-2.500 9 0 2.500 2.500 0 9-2.500 2.500-9 0-2.500-2.500Z"/></g><g transform="translate(124 8)"><path d="M0-9L2.500-2.500 9 0 2.500 2.500 0 9-2.500 2.500-9 0-2.500-2.500Z"/></g><g transform="translate(8 80)"><path d="M0-9L2.500-2.500 9 0 2.500 2.500 0 9-2.500 2.500-9 0-2.500-2.500Z"/></g></g>' +
  '<g class="cup"><path d="M112 99h17v8q0 8.500-8.500 8.500T112 107z" fill="#fff" stroke="#7a3b10" stroke-width="2" stroke-linejoin="round"/><path d="M129 102q6 0 6 5t-6 5" fill="none" stroke="#7a3b10" stroke-width="2" stroke-linecap="round"/><ellipse cx="120.500" cy="99.500" rx="8.500" ry="2.200" fill="#b5651d"/><path d="M114 108q3-3 6 0t6 0" fill="none" stroke="#12b5a5" stroke-width="1.500" stroke-linecap="round"/>' +
  '<g class="steam" fill="none" stroke="#9aa3b6" stroke-width="1.800" stroke-linecap="round"><path d="M116 94q-3-5 0-9t0-8"/><path d="M123 94q-3-5 0-9t0-8"/></g></g>' +
  '<g class="book"><path d="M80 106l24-5 24 5v15l-24-5-24 5z" fill="#fff8e8" stroke="#7a3b10" stroke-width="2" stroke-linejoin="round"/><path d="M104 101v15" stroke="#7a3b10" stroke-width="1.800"/><path d="M86 110l14-2.500M86 114l14-2.500M108 107.500l14 2.500M108 111.500l14 2.500" stroke="#b9a98c" stroke-width="1.300" stroke-linecap="round"/></g>' +
  '<g class="ball"><circle cx="134" cy="108" r="9" fill="#ff7a59" stroke="#7a2b10" stroke-width="1.800"/><ellipse cx="134" cy="108" rx="9" ry="3" fill="none" stroke="#fff" stroke-width="2"/></g>' +
  '</svg>';

  var PH = {
    idle: ["إزيك يا باشا؟ كتبت يوميتك النهارده؟", "الغلطة النهارده درس بكرة، ما تزعلش ✨", "went مش goed. اسأل أي فار! 🐭", "شاي بالنعناع وبعدين نكتب جملتين ☕", "عشر دقايق بس وهتبقى نجم يا معلم!", "ميو ميو يعني Hello بالقططي 🐾", "كلمة ورا كلمة والإنجليزي هيبقى زي الفل", "أنا عندي 9 أرواح، وانت عندك 9 جمل. يلا!", "النضارة دي مش للشكل، دي للقواعد 👓", "يا صاحبي، فين اليومية؟ أنا مستنياك!"],
    poke: ["ميااو! دغدغتني 😹", "إيه يا معلم، عايز إيه؟", "اكتب جملة بقى يا باشا!", "بررررر… يعني أنا مبسوطة"],
    think: ["بقرا نصك بالنضارة… ثانية 👓", "هممم… بدوّر على الأخطاء 🔍", "استنى يا باشا، بشحذ القلم ✏️"],
    cheer: ["برافو عليك يا معلم! هرقص من الفرحة 💃", "ميااااو! درجة جامدة! 🎉", "إنت نجم! هاتلي حاجة ساقعة 🥤", "الله عليك يا زعيم! 🌟"],
    ok: ["كويس يا باشا! كمّل وهتوصل 💪", "حلو! شوية تمرين وتبقى ممتاز ✨"],
    sad: ["معلش يا باشا، الغلط بيعلّم 💪", "نص الطريق إنك تعرف غلطك. كمّل!", "ولا يهمك، بكرة أحسن بإذن الله 🤍"],
    head: ["بررررر… كمّل يا باشا 😻", "الله! الطبطبة دي تستاهل درجة 10", "هتبقى جامد في الإنجليزي بإذن الله 🤍", "ميو… بحبك يا معلم"],
    ear: ["يا عم الودن! دي بتسمع الـ past tense 🙀", "ودني لأ! أنا حساسة", "إيه يا معلم، هنتخانق؟ 😾"],
    eyes: ["النضارة دي بـ 500 جنيه، براحة! 👓", "سيب النضارة، أنا شايفة غلطاتك كلها", "اتظبطت النضارة؟ كده أحسن، يلا نذاكر!"],
    nose: ["هآآآتشي! 🤧 يرحمكم الله", "بوب على مناخيري؟! 😳", "آتشي! الريحة دي جت منين؟"],
    cheek: ["إيه ده؟! أنا هتكسف 🙈", "خدودي لأ يا عم 😳", "بطّل، وشي بقى أحمر!"],
    back: ["آاه… عند الضهر شوية كمان 😽", "ريّحتني الله يريحك!", "أرحلّك، كمّل كمّل 💆"],
    belly: ["هاهاها! بتدغدغني يا ظالم 😹", "كفاية بطني! هموت من الضحك", "هاهاها… خلاص هسلّم!"],
    tail: ["الدنب! دنبي يا ظالم! 😾", "حد يجيبلي حقي من ده!", "سيب دنبي ده أنا مش لعبة! 🙀"],
    paw: ["اتشرّفنا يا باشمهندس 🤝", "بنسلم؟ ماشي، Nice to meet you!", "إيدي دي اتسلّمت على ناس مهمة"],
    leg: ["خد كونغ فو من القطة! 🥋", "هيييه! 🦵", "أنا مش بتتلمس رجلي دي، دي بتجري!"],
    yawn: ["هااااه… النوم جاي. شاي بالنعناع؟ ☕", "أنا لسه صاحية من 3 أيام… اكتب بسرعة 🥱"],
    tea: ["شاي بالنعناع… أحلى استراحة يا معلم ☕", "اشرب معايا، وبعدين نكمل 🍵"],
    read: ["بقرا كتاب… ماتشتتنيش 📖", "شوية قراية وهتبقى أستاذ 📚"],
    dizzy: ["دوّخت! كفاية كفاية 😵‍💫", "كل ده ضغط؟ أنا هعمل زوميز بقى!", "وقّف الدوشة يا باشا! 🌀"]
  };
  var JOKES = [
    "ليه الطالب خد معاه سلّم المدرسة؟ علشان يوصل لـ High School! 🪜",
    "الـ Past tense أحسن حاجة: كل الغلطات فيه بتبقى 'كانت'! 😹",
    "كتبت I am boring وقصدك bored؟ الناس هتفتكرك بتشتكي من نفسك 😂",
    "Tomorrow: اليوم اللي كل الطلاب هيذاكروا فيه… ومبيجيش أبدًا 📅",
    "ليه القطة بتحب الإنجليزي؟ علشان فيه Meow-ning (Morning) كل يوم ☀️",
    "قال: اسمي Hassan بس بكتبه Hasan. المدرس: يا ابني دي spelling مش جنسية 🤣",
    "المدرس: استعمل 'ironic' في جملة. الطالب: ماعنديش حديد، أنا بلبس كاجوال 👔",
    "أنا عندي ٩ أرواح… و٨ منهم راحوا في حل الـ Grammar 😼"];
  var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };

  var layer = document.createElement("div"); layer.id = "cat-layer"; if (!on) layer.className = "off"; if (calm) layer.classList.add("calm-off");
  var cat = document.createElement("div"); cat.className = "cat"; cat.setAttribute("data-act", "sit");
  cat.innerHTML = '<div class="flip"><div class="in">' + SVG + "</div></div>";
  var bubble = document.createElement("div"); bubble.className = "bubble"; bubble.setAttribute("dir", "rtl");
  layer.appendChild(cat); layer.appendChild(bubble); document.body.appendChild(layer);

  var CW = 120, CH = 112;
  var fx = 70, fy = 300, dir = 1, act = "sit", busy = false, tAct = null, tBub = null, last = 0;
  var mv = null, perch = null, pawAcc = 0, pawSide = 1, px = -1, py = -1, lastMove = 0;
  var VW = function () { return Math.max(window.innerWidth || layer.clientWidth, 320); };
  var VH = function () { return Math.max(window.innerHeight || layer.clientHeight, 320); };
  var small = function () { return VW() < 700 ? 0.8 : 1; };
  var scaleAt = function (y) { return small() * Math.min(1.12, Math.max(0.66, 0.6 + 0.52 * (y / VH()))); };
  var minFY = function () { return CH * 0.7 * small() + 150; };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var clampN = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  function place() {
    var sc = scaleAt(fy);
    cat.style.transform = "translate(" + (fx - CW / 2) + "px," + (fy - CH) + "px) scale(" + sc + ")";
    var bw = bubble.offsetWidth || 160, bh = bubble.offsetHeight || 36;
    var headTop = fy - CH * sc * 0.95;
    var top = headTop - bh - 12, below = false;
    if (top < 6) { top = fy + 6; below = true; }
    bubble.classList.toggle("below", below);
    bubble.style.top = top + "px";
    bubble.style.left = clampN(fx - bw / 2, 6, VW() - bw - 6) + "px";
  }
  function setAct(a) { act = a; cat.setAttribute("data-act", a); }
  function say(t, ms, go) {
    if (!on) return;
    clearTimeout(tBub); bubble.textContent = t; bubble._go = go || null; bubble.classList.toggle("act", !!go); bubble.classList.add("show"); place();
    if (ms !== 0) tBub = setTimeout(function () { bubble.classList.remove("show"); }, ms || 3600);
  }
  function hush() { clearTimeout(tBub); bubble.classList.remove("show"); bubble.classList.remove("act"); bubble._go = null; }
  bubble.addEventListener("click", function () { var g = bubble._go; if (g) { hush(); try { if (Cat.onGo) Cat.onGo(g); } catch (e) {} } });
  function later(fn, ms) { clearTimeout(tAct); tAct = setTimeout(fn, ms); }

  function paw(x, y) {
    var p = document.createElement("span"); p.className = "paw"; p.textContent = "🐾";
    p.style.left = x + "px"; p.style.top = y + "px"; p.style.transform = "rotate(" + (dir > 0 ? 90 : -90) + "deg)";
    p.addEventListener("animationend", function () { p.remove(); });
    layer.appendChild(p);
    var ps = layer.querySelectorAll(".paw"); if (ps.length > 16) ps[0].remove();
  }

  function moveTo(tx, ty, o) {
    o = o || {};
    tx = clampN(tx, CW * 0.45, VW() - CW * 0.45); ty = clampN(ty, minFY(), VH() - 2);
    var d = Math.hypot(tx - fx, ty - fy), sp = o.speed || 90;
    mv = { sx: fx, sy: fy, tx: tx, ty: ty, t: 0, dur: Math.max(0.4, d / sp), arc: o.arc || 0, then: o.then, ease: !!o.arc };
    if (Math.abs(tx - fx) > 4) { dir = tx > fx ? 1 : -1; cat.classList.toggle("left", dir < 0); }
    cat.classList.toggle("run", sp > 180);
    setAct(o.arc ? "leap" : "walk");
  }

  function visibleCards() {
    var els = document.querySelectorAll(".card,.tchip,.streak,nav,.brand"), out = [], H = VH();
    for (var i = 0; i < els.length; i++) {
      var r = els[i].getBoundingClientRect();
      if (r.width >= 110 && r.top > minFY() - 20 && r.top < H - 60) out.push(els[i]);
    }
    return out;
  }
  function goPerch() {
    var c = visibleCards(); if (!c.length) return false;
    var el = c[Math.floor(Math.random() * c.length)], r = el.getBoundingClientRect();
    var dx = rnd(CW * 0.5, Math.max(CW * 0.5 + 1, r.width - CW * 0.5));
    perch = null;
    moveTo(r.left + dx, r.top + 4, { arc: 90, speed: 300, then: function () {
      var rr = el.getBoundingClientRect();
      if (!el.isConnected || rr.top < 60 || rr.top > VH() - 10) { next(); return; }
      perch = { el: el, dx: dx }; setAct("sit"); cat.classList.remove("run");
      if (Math.random() < 0.6) say(pick(PH.idle));
      stay(true);
    }});
    return true;
  }
  function dropDown() {
    perch = null; moveTo(fx + rnd(-90, 90), Math.min(VH() - 4, fy + rnd(120, 320)), { arc: 50, speed: 260, then: function () { setAct("sit"); later(next, 700); } });
  }

  function stay(onPerch) {
    var pool = onPerch ? ["sit", "lick", "sleep", "dance", "sit", "lick", "tea", "read", "yawn"] : ["sit", "lick", "ball", "dance", "jump", "flip", "sleep", "sit", "tea", "read", "yawn"];
    var a = pool[Math.floor(Math.random() * pool.length)];
    setAct(a); cat.classList.remove("run");
    if (a === "tea" || a === "read" || a === "yawn") say(pick(PH[a]), 3200);
    else if (Math.random() < 0.3 && a !== "sleep") say(Math.random() < 0.25 ? pick(JOKES) : pick(PH.idle), 4200);
    if (a === "yawn") meow("yawn");
    var d = { sit: 3200, lick: 3600, ball: 4800, dance: 4200, jump: 1000, flip: 1200, sleep: 7500, tea: 4600, read: 5200, yawn: 3000 }[a] || 3000;
    later(function () {
      if (perch) { if (Math.random() < 0.55) stay(true); else dropDown(); } else next();
    }, d);
  }

  function chase() {
    var ty = clampN(py + 70, minFY(), VH() - 2), side = px > VW() / 2 ? -1 : 1;
    var tx = clampN(px + side * 170, CW * 0.5, VW() - CW * 0.5);
    perch = null;
    moveTo(tx, ty, { speed: 230, then: function () {
      dir = px > fx ? 1 : -1; cat.classList.toggle("left", dir < 0);
      setAct("flip"); say("مسكتك! 😼", 2200); later(function () { setAct("sit"); later(next, 800); }, 1200);
    }});
  }

  function zoomies() {
    say("زوميييز! 💨", 1800);
    var n = 3 + Math.floor(Math.random() * 2), i = 0;
    (function dash() {
      if (i++ >= n || busy) { setAct("sit"); cat.classList.remove("run"); later(next, 900); return; }
      moveTo(rnd(CW, VW() - CW), rnd(minFY(), VH() - 4), { speed: 330, then: dash });
    })();
  }

  function next() {
    if (calm) return;
    if (!on || busy) return;
    if (reduce) { setAct("sit"); return; }
    if (perch) { stay(true); return; }
    var r = Math.random() * 100, moving = performance.now() - lastMove < 4000;
    if (r < 22) { moveTo(rnd(CW, VW() - CW), rnd(minFY(), VH() - 4), { speed: 90, then: function () { setAct("sit"); later(next, 700 + Math.random() * 1200); } }); }
    else if (r < 40) { if (!goPerch()) stay(false); }
    else if (r < 48) zoomies();
    else if (r < 58 && moving && px >= 0) chase();
    else if (r < 63) {
      moveTo(rnd(CW, VW() - CW), VH() + 2, { speed: 140, then: function () { setAct("peek"); later(function () { moveTo(rnd(CW, VW() - CW), VH() - 6, { speed: 120, then: function () { setAct("sit"); later(next, 600); } }); }, 5000); } });
    }
    else stay(false);
  }

  var pups = cat.querySelectorAll(".pup"), lk = 0;
  function look() {
    if (++lk % 3) return;
    var ox = 0, oy = 0;
    if (act === "read") oy = 2.4;
    else if (act !== "sleep" && px >= 0) {
      var r = cat.querySelector("svg").getBoundingClientRect(), fl = cat.classList.contains("left");
      var cx = r.left + (fl ? 40 : 100) / 140 * r.width, cy = r.top + 60 / 130 * r.height;
      var dx = (px - cx) * (fl ? -1 : 1), dy = py - cy;
      ox = clampN(dx / 70, -1, 1) * 2.3; oy = clampN(dy / 70, -1, 1) * 2;
    }
    for (var i = 0; i < pups.length; i++) pups[i].style.transform = "translate(" + ox.toFixed(2) + "px," + oy.toFixed(2) + "px)";
  }
  function loop(ts) {
    var dt = Math.min((ts - (last || ts)) / 1000, 0.1); last = ts;
    if (on && !reduce) {
      if (mv && !busy) {
        mv.t += dt / mv.dur; var u = Math.min(mv.t, 1), e = mv.ease ? u * u * (3 - 2 * u) : u;
        var ox = fx, oy = fy;
        fx = mv.sx + (mv.tx - mv.sx) * e;
        fy = mv.sy + (mv.ty - mv.sy) * e - (mv.arc ? mv.arc * 4 * u * (1 - u) : 0);
        if (act === "walk") { pawAcc += Math.hypot(fx - ox, fy - oy); if (pawAcc > 44) { pawAcc = 0; pawSide = -pawSide; paw(fx - dir * 14, fy - 6 + pawSide * 5); } }
        if (u >= 1) { var th = mv.then; mv = null; cat.classList.remove("run"); if (th) th(); }
      } else if (perch && !busy) {
        var r = perch.el.getBoundingClientRect();
        if (!perch.el.isConnected || r.width === 0 || r.top < 60 || r.top > VH() - 10) { dropDown(); }
        else { fx = clampN(r.left + perch.dx, r.left + CW * 0.4, r.right - CW * 0.4); fy = r.top + 4; }
      }
      place(); look();
    } else if (bubble.classList.contains("show")) place();
    requestAnimationFrame(loop);
  }

  function lock(a, ms, then) {
    busy = true; mv = null; clearTimeout(tAct); setAct(a); cat.classList.remove("run");
    tAct = setTimeout(function () { busy = false; if (then && then() === true) return; next(); }, ms);
  }
  /* tiny synthesized meow (WebAudio), no audio files; can be muted */
  var snd = true, AC = null; try { snd = localStorage.getItem("catsnd") !== "off"; } catch (e) {}
  function tone(f0, f1, f2, dur, type, vol, q) {
    var t = AC.currentTime, o = AC.createOscillator(), fl = AC.createBiquadFilter(), g = AC.createGain();
    o.type = type || "sawtooth"; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f1, t + dur * 0.4); o.frequency.linearRampToValueAtTime(f2, t + dur);
    fl.type = "bandpass"; fl.frequency.setValueAtTime(900, t); fl.frequency.linearRampToValueAtTime(1700, t + dur * 0.4); fl.frequency.linearRampToValueAtTime(800, t + dur); fl.Q.value = q || 3;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.16, t + dur * 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(fl); fl.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  function meow(kind) {
    if (!snd || !on || reduce) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume();
      if (kind === "squeak") tone(900, 1250, 950, 0.18, "triangle", 0.14, 4);
      else if (kind === "angry") { tone(420, 300, 230, 0.7, "sawtooth", 0.14, 2); setTimeout(function () { tone(300, 240, 190, 0.5, "sawtooth", 0.1, 2); }, 500); }
      else if (kind === "yawn") tone(320, 520, 260, 1.1, "sawtooth", 0.1, 2);
      else if (kind === "purr") { var t = AC.currentTime, o = AC.createOscillator(), l = AC.createOscillator(), lg = AC.createGain(), g = AC.createGain(); o.type = "sawtooth"; o.frequency.value = 55; l.frequency.value = 24; lg.gain.value = 0.05; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.07, t + 0.3); g.gain.linearRampToValueAtTime(0.0001, t + 2.2); l.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(AC.destination); o.start(t); l.start(t); o.stop(t + 2.3); l.stop(t + 2.3); }
      else if (kind === "laugh") { for (var i = 0; i < 4; i++) (function (i) { setTimeout(function () { tone(700 + i * 40, 900, 700, 0.12, "triangle", 0.12, 4); }, i * 140); })(i); }
      else tone(520, 760, 430, 0.6, "sawtooth", 0.16, 3);
    } catch (e) {}
  }
  var confetti = function (o) { try { if (!reduce && window.confetti) window.confetti(o); } catch (e) {} };

  var popT = null;
  var Cat = {
    say: say,
    toggle: function () {
      on = !on; try { localStorage.setItem("cat", on ? "on" : "off"); } catch (e) {}
      layer.classList.toggle("off", !on); if (on) { hush(); next(); }
      return on;
    },
    isOn: function () { return on; },
    react: function (k) {
      if (!on) return;
      if (calm) { if (k !== "cheer" && k !== "fresh") return; layer.classList.remove("calm-off"); clearTimeout(popT); popT = setTimeout(function () { layer.classList.add("calm-off"); try { hush(); } catch (e) {} }, 5200); }
      if (k === "think") { busy = true; mv = null; clearTimeout(tAct); setAct("think"); cat.classList.remove("run"); say(pick(PH.think), 0); }
      else if (k === "idle") { busy = false; hush(); setAct("sit"); later(next, 800); }
      else if (k === "cheer") { meow("laugh"); say(pick(PH.cheer), 4200); lock("cheer", 4500); confetti({ particleCount: 150, spread: 85, origin: { y: 0.75 } }); }
      else if (k === "ok") { say(pick(PH.ok), 3400); lock("jump", 1200); }
      else if (k === "sad") { meow("yawn"); say(pick(PH.sad), 4500); lock("sad", 4800); }
      else if (k === "fresh") { say("صفحة جديدة بيضا! يلا نبدأ 🌟", 4200); lock("flip", 1400); confetti({ particleCount: 90, spread: 70, origin: { y: 0.7 } }); }
    },
    onScore: function (s) { s = Number(s) || 0; this.react(s >= 8 ? "cheer" : s >= 6 ? "ok" : "sad"); },
    act: function (a, ms) { lock(a, ms || 2500); },
    focus: function (min) {
      min = min || 10; focusUntil = Date.now() + min * 60000; perch = perch;
      var end = new Date(focusUntil), hh = end.getHours() % 12 || 12, mm = ("0" + end.getMinutes()).slice(-2);
      say("بنركّز " + min + " دقايق لحد " + hh + ":" + mm + ". أنا هقرا جنبك 📖", 5000); lock("read", min * 60000, function () { focusUntil = 0; Cat.react("cheer"); return true; });
    },
    sound: function (v) { if (v === undefined) return snd; snd = !!v; try { localStorage.setItem("catsnd", snd ? "on" : "off"); } catch (e) {} if (snd) meow("squeak"); return snd; },
    joke: function () { if (calm) return; say(pick(JOKES), 7000); },
    nudger: null, onGo: null, menuItems: []
  };
  window.Cat = Cat;

  /* touch zones: where you touch the cat decides how she reacts. Coordinates are mapped into the SVG viewBox (140x130), flip-aware. */
  function zoneAt(cx, cy) {
    var svg = cat.querySelector("svg"), r = svg.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    var nx = (cx - r.left) / r.width, ny = (cy - r.top) / r.height;
    if (cat.classList.contains("left")) nx = 1 - nx;
    var x = nx * 140, y = ny * 130;
    if (x < -4 || x > 144 || y < 6 || y > 128) return null;
    if (y < 42 && y > 8 && x > 72 && x < 132 && !(x > 100 && x < 106 && y > 36)) return "ear";
    var hx = (x - 102) / 33, hy = (y - 62) / 29;
    if (hx * hx + hy * hy <= 1) {
      if (Math.hypot(x - 106, y - 72) < 9) return "nose";
      if (y > 49 && y < 71 && (Math.abs(x - 92) < 13 || Math.abs(x - 116) < 13)) return "eyes";
      if (y > 76) return "cheek";
      return "head";
    }
    if (x < 38 && y > 38 && y < 112) return "tail";
    if (x > 84 && x < 120 && y > 102) return "paw";
    if (x > 30 && x < 70 && y > 106) return "leg";
    var bx = (x - 68) / 42, by = (y - 94) / 28;
    if (bx * bx + by * by <= 1) return y < 92 ? "back" : "belly";
    return null;
  }
  var ZACT = {
    head: ["purr", 3200], ear: ["earflick", 1500], eyes: ["adjust", 2200], nose: ["sneeze", 1800], cheek: ["shy", 2600],
    back: ["arch", 3000], belly: ["tickle", 2600], tail: ["tailyank", 2400], paw: ["shake", 2400], leg: ["kick", 1300]
  };
  var taps = [], lastZone = "", focusUntil = 0;
  function touch(z) {
    var now = performance.now();
    taps = taps.filter(function (t) { return now - t < 3200; }); taps.push(now);
    if (taps.length >= 6) {
      taps = []; say(pick(PH.dizzy), 3200);
      lock("dizzy", 2200, function () { perch = null; zoomies(); return true; }); return;
    }
    if (focusUntil > now) { say("ششش… بنركّز 🤫", 1500); return; }
    meow({ head: "purr", back: "purr", ear: "squeak", nose: "squeak", eyes: "meow", cheek: "squeak", belly: "laugh", tail: "angry", paw: "meow", leg: "squeak" }[z] || "meow");
    var k = ZACT[z]; if (!k) { say(pick(PH.poke), 2800); lock(pick(["jump", "flip", "dance"]), 1500); return; }
    var line = pick(PH[z]); if (PH[z].length > 1 && line === lastZone) line = pick(PH[z]); lastZone = line;
    say(line, k[1] + 800); lock(k[0], k[1]);
    if (z === "head" || z === "back") confetti({ particleCount: 8, spread: 40, origin: { x: fx / VW(), y: (fy - 80) / VH() }, colors: ["#ff4d6d", "#ffb3c1"], scalar: 0.7, gravity: 0.4 });
  }
  document.addEventListener("click", function (e) {
    if (!on || reduce || act === "think" || act === "leap" || act === "peek") return;
    if (e.target && e.target.closest && e.target.closest("button,a,input,textarea,select,label,nav,.modal,summary")) return;
    var z = zoneAt(e.clientX, e.clientY);
    if (z) touch(z);
  });
  /* double-click the cat: a little action menu */
  var menu = document.createElement("div"); menu.className = "cmenu"; menu.setAttribute("dir", "rtl"); layer.appendChild(menu);
  var menuT = null;
  function closeMenu() { menu.classList.remove("show"); clearTimeout(menuT); }
  function openMenu() {
    var items = [
      { t: "😹 نكتة", fn: function () { say(pick(JOKES), 7000); meow("laugh"); lock("tickle", 2400); } },
      { t: "☕ استراحة شاي", fn: function () { say(pick(PH.tea), 5000); lock("tea", 5200); } },
      { t: "🎯 تركيز 10 دقايق", fn: function () { Cat.focus(10); } }
    ].concat(Cat.menuItems || []);
    menu.replaceChildren();
    items.forEach(function (it) { var b = document.createElement("button"); b.type = "button"; b.textContent = it.t; b.addEventListener("click", function (e) { e.stopPropagation(); closeMenu(); it.fn(); }); menu.appendChild(b); });
    var sc = scaleAt(fy), top = fy - CH * sc - menu.offsetHeight - 48;
    menu.classList.add("show");
    var mh = menu.offsetHeight, mw = menu.offsetWidth;
    menu.style.top = clampN(fy - CH * sc - mh - 16, 6, VH() - mh - 6) + "px";
    menu.style.left = clampN(fx - mw / 2, 6, VW() - mw - 6) + "px";
    clearTimeout(menuT); menuT = setTimeout(closeMenu, 8000);
  }
  document.addEventListener("dblclick", function (e) {
    if (!on || reduce) return;
    if (e.target && e.target.closest && e.target.closest("button,a,input,textarea,select,label,nav,.modal,summary")) return;
    if (zoneAt(e.clientX, e.clientY)) openMenu();
  });
  document.addEventListener("pointerdown", function (e) { if (!menu.contains(e.target)) closeMenu(); }, true);
  /* gentle, useful nudges: what is still missing from today (click the bubble to go there) */
  setInterval(function () {
    if (calm || !on || reduce || busy || document.hidden || bubble.classList.contains("show") || focusUntil > Date.now()) return;
    var n = null; try { n = Cat.nudger && Cat.nudger(); } catch (e) {}
    if (n && n.text) { say(n.text, 7000, n.go); meow("meow"); }
  }, 75000);
  var hov = { t0: 0, n: 0, cool: 0 };
  function hover(x, y) {
    var now = performance.now();
    if (!on || reduce || busy || mv || now < hov.cool) return;
    var z = zoneAt(x, y);
    if (z === "head" || z === "cheek") {
      if (!hov.t0) { hov.t0 = now; hov.n = 0; } hov.n++;
      if (now - hov.t0 > 900 && hov.n > 5) { hov.t0 = 0; hov.cool = now + 8000; say(pick(PH.head), 3600); lock("purr", 3200); }
    } else hov.t0 = 0;
  }
  document.addEventListener("pointermove", function (e) { px = e.clientX; py = e.clientY; lastMove = performance.now(); hover(px, py); }, { passive: true });
  window.addEventListener("resize", function () { fx = clampN(fx, CW * 0.45, VW() - CW * 0.45); fy = clampN(fy, minFY(), VH() - 2); });

  fx = 80; fy = VH() - 6; place();
  setTimeout(function () { if (on && !calm) { var td = new Date().toDateString(), seen = false; try { seen = localStorage.getItem("yw.catHi") === td; localStorage.setItem("yw.catHi", td); } catch (e) {} if (!seen) { say("ميااو! أنا قطة المذاكرة 👓 لمسني من أي مكان وشوف هعمل إيه!", 3500); later(next, 4000); } else later(next, 6000); } }, 1200);
  requestAnimationFrame(loop);
})();
