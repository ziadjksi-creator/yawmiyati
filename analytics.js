/* يومياتي — التحليلات: وقت كل نشاط، سجل أحداث بتوقيت، رسوم بيانية، ومحرك رؤى بيعدّل خطتك لوحده */
(function(){
const TK='yw.time.v1',EK='yw.ev.v1',AK='yw.adapt';
const R2S={lessons:'grammar',test:'grammar',challenge:'grammar',plan:'vocab',words:'vocab',mistakes:'vocab',games:'vocab',work:'vocab',speak:'speaking',chat:'speaking',dr:'speaking',call:'speaking',write:'writing',wr:'writing',iv:'interview',rd:'reading',wf:'worktalk',coach:'coach',vc:'speaking',job:'interview'};
const SKN={grammar:['📐','القواعد'],vocab:['🔤','المفردات'],speaking:['🎤','الكلام'],writing:['✍️','الكتابة'],listening:['🎧','السمع'],interview:['💼','المقابلات'],worktalk:['🎙️','عن شغلي'],reading:['📰','القراءة']};
const SKO=['grammar','vocab','speaking','writing','listening','interview','worktalk','reading'];
const PAL=['#257de0','#f47230','#00b894','#f2a600','#ee7fac','#008a17','#6a4ce2','#ec4647'];
const PALD=['#338ced','#e76624','#00a888','#d28e05','#e24d8b','#0aac23','#9887ef','#eb6263'];
const dark=()=>document.documentElement.dataset.theme==='dark'||(document.documentElement.dataset.theme!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);
const col=i=>(dark()?PALD:PAL)[i%8];
const G=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const P=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const dstr=t=>{const x=new Date(t);x.setMinutes(x.getMinutes()-x.getTimezoneOffset());return x.toISOString().slice(0,10)};
const today_=()=>dstr(Date.now());

/* ---- 1) تتبع الوقت النشط لكل شاشة ---- */
let cur=(location.hash||'#today').slice(1)||'today',lastAct=Date.now();
['pointerdown','keydown','touchstart','scroll','input'].forEach(e=>addEventListener(e,()=>{lastAct=Date.now()},{passive:true,capture:true}));
const _show=window.show;if(typeof _show==='function')window.show=function(t){cur=t||'today';return _show.apply(this,arguments)};
setInterval(()=>{if(document.hidden||Date.now()-lastAct>75000)return;const T=G(TK,{}),d=today_();T[d]=T[d]||{};T[d][cur]=(T[d][cur]||0)+5;
  const ks=Object.keys(T).sort();if(ks.length>150)ks.slice(0,ks.length-150).forEach(k=>delete T[k]);P(TK,T)},5000);

/* ---- 2) سجل أحداث بتوقيت (من غير ما نعدّل كل شاشة) ---- */
function ev(o){const E=G(EK,[]);E.push(Object.assign({t:Date.now(),d:today_()},o));P(EK,E.slice(-3000))}
window.ywEv=ev;
const HK={'yw.call.v1':['speaking',x=>x.s*20,'call'],'yw.wr.v1':['writing',x=>x.s*20,'write'],'yw.iv.v1':['interview',x=>x.s*20,'interview'],'yw.lsn.v1':['listening',x=>x.acc,'listen'],'yw.read.v1':['reading',x=>x.s,'read']};
try{const _set=LS.set.bind(LS);LS.set=function(k,v){try{
  if(HK[k]&&Array.isArray(v)&&v.length){const old=G(k,[]);const last=v[v.length-1],ol=old[old.length-1];if(!ol||JSON.stringify(ol)!==JSON.stringify(last)){const [sk,f,ty]=HK[k];const sc=Math.round(f(last));if(!isNaN(sc))ev({type:ty,skill:sk,score:Math.max(0,Math.min(100,sc)),wpm:last.wpm||null})}}
  else if(k==='yw.lessons.v1'&&v){const old=G(k,{});Object.keys(v).forEach(id=>{if(!old[id]||old[id].runs!==v[id].runs)ev({type:'lesson',skill:'grammar',id,score:Math.round((v[id].best||0)/6*100)})})}
  else if(k==='yw.wf.v1'&&v&&v.prog){const old=G(k,{prog:{}});Object.keys(v.prog).forEach(id=>{const a=v.prog[id]||{},b=(old.prog||{})[id]||{};if((a.runs||0)>(b.runs||0))ev({type:'worktalk',skill:'worktalk',id,score:Math.round((a.stage||0)/5*100),up:(a.stage||0)>(b.stage||0)})})}
}catch(e){}return _set(k,v)}}catch(e){}
try{const _sm=window.sm2;if(typeof _sm==='function')window.sm2=function(c,q){try{ev({type:'review',skill:c&&c.kind==='mistake'?'grammar':'vocab',score:q>=3?100:0,kind:c&&c.kind})}catch(e){}return _sm.apply(this,arguments)}}catch(e){}

/* ---- 3) تصنيف الغلطات ---- */
const toks=s=>String(s||'').toLowerCase().replace(/[^a-z' ]/g,' ').split(/\s+/).filter(Boolean);
const ART=new Set(['a','an','the']),PREP=new Set(['in','on','at','for','to','of','with','by','from','about','into','since','during']),AUX=/^(is|are|am|was|were|be|been|have|has|had|do|does|did|will|would|can|could)$/;
function mcat(c){const n=String(c.note_ar||'');if(/🪤|ترجمة حرفية/.test(n))return 'translation';
  const a=toks(c.front),b=toks(c.back);if(!a.length||!b.length)return 'other';
  const da=a.filter(x=>!b.includes(x)),db=b.filter(x=>!a.includes(x)),diff=[...da,...db];
  if(!diff.length)return a.join()!==b.join()?'order':'spelling';
  if(diff.every(x=>ART.has(x)))return 'articles';if(diff.every(x=>PREP.has(x)))return 'prepositions';
  if(diff.some(x=>AUX.test(x)||/ed$|ing$/.test(x))||diff.some(x=>/s$/.test(x)&&b.includes(x.replace(/s$/,''))))return 'tense';
  if(da.length===1&&db.length===1){const x=da[0],y=db[0];let d=0;for(let i=0;i<Math.max(x.length,y.length);i++)if(x[i]!==y[i])d++;if(d<=2)return 'spelling'}
  return 'vocab'}
const MC={articles:['a / an / the','art'],prepositions:['حروف الجر','prep'],tense:['الأزمنة وتصريف الفعل','perfect'],order:['ترتيب الكلمات','pres'],spelling:['الإملاء',null],translation:['ترجمة حرفية من العربي','colloc'],vocab:['اختيار الكلمة',null],other:['أخرى',null]};

/* ---- 4) أرقام مجمعة ---- */
function minutesByDay(){const T=G(TK,{}),out={};Object.keys(T).forEach(d=>{out[d]=Math.round(Object.values(T[d]).reduce((a,b)=>a+b,0)/60)});return out}
function minutesBySkillWeek(weeks){const T=G(TK,{}),now=Date.parse(today_()),res=[];for(let w=weeks-1;w>=0;w--){const row={};SKO.forEach(s=>row[s]=0);for(let i=0;i<7;i++){const d=dstr(now-(w*7+i)*864e5),t=T[d]||{};Object.keys(t).forEach(r=>{const s=R2S[r];if(s&&row[s]!=null)row[s]+=t[r]/60})}res.push(row)}return res}
function scoreTrend(weeks){const E=G(EK,[]),now=Date.now(),out={};SKO.forEach(s=>out[s]=Array(weeks).fill(null));
  for(let w=0;w<weeks;w++){const a=now-(weeks-w)*7*864e5,b=a+7*864e5;SKO.forEach(s=>{const v=E.filter(e=>e.skill===s&&e.t>=a&&e.t<b&&e.score!=null).map(e=>e.score);if(v.length)out[s][w]=Math.round(v.reduce((x,y)=>x+y,0)/v.length)})}return out}
function periodAvg(s,from,to){const v=G(EK,[]).filter(e=>e.skill===s&&e.t>=from&&e.t<to&&e.score!=null).map(e=>e.score);return v.length>=2?Math.round(v.reduce((a,b)=>a+b,0)/v.length):null}
function byHour(){const E=G(EK,[]).filter(e=>e.score!=null&&e.type!=='review'),B=[['🌅 الصبح',5,12],['☀️ الضهر',12,17],['🌆 المغرب',17,21],['🌙 بالليل',21,29]];
  return B.map(([l,a,b])=>{const v=E.filter(e=>{let h=new Date(e.t).getHours();if(h<5)h+=24;return h>=a&&h<b}).map(e=>e.score);return{l,n:v.length,avg:v.length?Math.round(v.reduce((x,y)=>x+y,0)/v.length):null}})}
function retention(days){const E=G(EK,[]).filter(e=>e.type==='review'&&e.t>=Date.now()-days*864e5);if(E.length<8){const vc=(typeof srs!=='undefined'?srs:[]).filter(c=>c.kind==='vocab'&&(c.reps||0)+(c.lapses||0)>0);if(!vc.length)return null;return Math.round(vc.reduce((a,c)=>a+(c.reps||0)/((c.reps||0)+(c.lapses||0)),0)/vc.length*100)}return Math.round(E.filter(e=>e.score>0).length/E.length*100)}
function mistakeCats(){const m=(typeof srs!=='undefined'?srs:[]).filter(c=>c.kind==='mistake'),cnt={};m.forEach(c=>{const k=mcat(c);cnt[k]=(cnt[k]||0)+1+((c.lapses||0)>0?1:0)});return Object.entries(cnt).sort((a,b)=>b[1]-a[1])}
function activeStreak(){const M=minutesByDay();let n=0;for(let i=0;i<400;i++){const d=dstr(Date.now()-i*864e5);if((M[d]||0)>=3)n++;else if(i>0)break}return n}
function estCEFR(S){const v=SKO.map(k=>S[k]&&S[k].v).filter(x=>x!=null);if(v.length<3)return null;const a=v.reduce((x,y)=>x+y,0)/v.length;const lv=(typeof myLevel==='function'&&myLevel()||{}).lvl;const base={A1:0,A2:1,B1:2,B2:3,C1:4}[lv]??1;const adj=a>=80?1:a<45?-1:0;return ['A1','A2','B1','B2','C1','C2'][Math.max(0,Math.min(5,base+adj))]}

/* ---- 5) محرك الرؤى + التكيّف التلقائي ---- */
function insights(apply){
  const out=[],A=G(AK,{}),S=window.ywPath?ywPath.skillScores():{},ret=retention(14),mc=mistakeCats(),hr=byHour().filter(x=>x.n>=4&&x.avg!=null),now=Date.now();
  // التكيّف: عدد الكلمات الجديدة حسب التذكر
  let wf=1;if(ret!=null){wf=ret<65?0.5:ret<75?0.75:ret>90?1.3:1}
  if(ret!=null)out.push({ic:ret<75?'🧠':'✅',t:ret<75?'نسبة تذكّرك '+ret+'% — بتنسى كتير. قلّلت الكلمات الجديدة اليومية لـ '+Math.round(wf*100)+'% لحد ما المراجعة تثبت.':ret>90?'تذكّرك '+ret+'% ممتاز — زوّدت الكلمات الجديدة 30%.':'تذكّرك '+ret+'% في المعدل الصحي (75–90%).',go:ret<75?'mistakes':null,gl:'راجع دلوقتي'});
  // نوع الغلط المتكرر → درس
  let focus=null;if(mc.length&&mc[0][1]>=3){const [k,n]=mc[0],[nm,les]=MC[k]||[k,null];focus=les;out.push({ic:'🎯',t:'أكتر غلطة عندك: '+nm+' ('+n+' مرة). '+(les?'حطّيت درسها أول حاجة في جلسة المدرب.':'ركّز عليها في المراجعة.'),go:les?'lessons':'mistakes',gl:les?'افتح الدرس':'راجع',les})}
  // مهارات بتقع
  SKO.forEach(s=>{const a=periodAvg(s,now-7*864e5,now),b=periodAvg(s,now-14*864e5,now-7*864e5);if(a!=null&&b!=null&&a<=b-10)out.push({ic:'📉',t:SKN[s][1]+' نزلت من '+b+'% لـ '+a+'% الأسبوع ده. المدرب هيديها وقت أكتر.',go:{grammar:'lessons',vocab:'mistakes',speaking:'dr',writing:'wr',listening:'rd',interview:'iv',worktalk:'wf',reading:'rd'}[s],gl:'اتمرن عليها'});else if(a!=null&&b!=null&&a>=b+10)out.push({ic:'📈',t:SKN[s][1]+' طلعت من '+b+'% لـ '+a+'% 👏'})});
  // أحسن وقت
  if(hr.length>=2){const best=hr.slice().sort((x,y)=>y.avg-x.avg)[0],worst=hr.slice().sort((x,y)=>x.avg-y.avg)[0];if(best.avg-worst.avg>=8)out.push({ic:'⏰',t:'نتايجك أحسن '+best.l+' ('+best.avg+'%) من '+worst.l+' ('+worst.avg+'%). خلّي التذكير في الوقت ده.',go:'notif',gl:'ظبّط التذكير'})}
  // وقت الأسبوع
  const M=minutesByDay();let w1=0,w0=0;for(let i=0;i<7;i++){w1+=M[dstr(now-i*864e5)]||0;w0+=M[dstr(now-(i+7)*864e5)]||0}
  const g=G('yw.goal.v1',null),tgt=g?g.mins*7:210;
  if(w1+w0>0)out.push({ic:w1>=tgt?'🔥':'⏳',t:'اتمرنت '+w1+' دقيقة الأسبوع ده (اللي فات '+w0+'). '+(w1>=tgt?'فوق هدفك ('+tgt+').':'هدفك '+tgt+' — ناقصك '+(tgt-w1)+' دقيقة.')});
  // مهارة مهملة
  const stale=SKO.filter(s=>S[s]&&S[s].v!=null&&S[s].age>=5);if(stale.length)out.push({ic:'💤',t:'بقالك '+S[stale[0]].age+' يوم ماتمرنتش على '+SKN[stale[0]][1]+' — المهارة دي بتضعف لو اتسابت.',go:{grammar:'lessons',vocab:'mistakes',speaking:'dr',writing:'wr',listening:'rd',interview:'iv',worktalk:'wf',reading:'rd'}[stale[0]],gl:'رجّعها'});
  if(apply!==false){A.wf=wf;A.focus=focus;A.at=today_();P(AK,A)}
  return out}
window.ywInsights=insights;window.ywMcat=mcat;window.ywAnalytics={minutesByDay,minutesBySkillWeek,scoreTrend,retention,mistakeCats,activeStreak,estCEFR,byHour,MC,SKN,SKO};

/* ---- 6) الرسوم ---- */
const NS='http://www.w3.org/2000/svg';
function S(tag,at,kids){const e=document.createElementNS(NS,tag);Object.entries(at||{}).forEach(([k,v])=>e.setAttribute(k,v));(kids||[]).forEach(c=>c&&e.append(c));return e}
let tip=null;function tipShow(e,txt){if(!tip){tip=document.createElement('div');tip.className='vz-tip';document.body.append(tip)}tip.textContent=txt;tip.style.display='block';const x=(e.touches?e.touches[0]:e).clientX,y=(e.touches?e.touches[0]:e).clientY;tip.style.left=Math.min(innerWidth-tip.offsetWidth-8,Math.max(8,x-tip.offsetWidth/2))+'px';tip.style.top=Math.max(8,y-tip.offsetHeight-14)+'px'}
function tipHide(){if(tip)tip.style.display='none'}
function hov(el,txt){el.addEventListener('pointerenter',e=>tipShow(e,txt));el.addEventListener('pointermove',e=>tipShow(e,txt));el.addEventListener('pointerleave',tipHide);el.addEventListener('click',e=>{tipShow(e,txt);setTimeout(tipHide,1800)});el.style.cursor='pointer'}
function radar(cur,prev){const W=300,H=260,cx=150,cy=130,R=95,n=SKO.length,pt=(i,v)=>{const a=-Math.PI/2+i*2*Math.PI/n;return[cx+Math.cos(a)*R*v/100,cy+Math.sin(a)*R*v/100]};
  const svg=S('svg',{viewBox:'0 0 '+W+' '+H,class:'vz',role:'img','aria-label':'رادار المهارات'});
  [25,50,75,100].forEach(v=>svg.append(S('polygon',{points:SKO.map((_,i)=>pt(i,v).join(',')).join(' '),fill:'none',stroke:'var(--line)','stroke-width':1})));
  SKO.forEach((s,i)=>{const [x,y]=pt(i,118);svg.append(S('line',{x1:cx,y1:cy,x2:pt(i,100)[0],y2:pt(i,100)[1],stroke:'var(--line)','stroke-width':1}));const t=S('text',{x,y:y+4,'text-anchor':'middle','font-size':'11',fill:'var(--mute)'});t.textContent=SKN[s][1];svg.append(t)});
  const poly=(vals,c,op,dash)=>{const p=S('polygon',{points:vals.map((v,i)=>pt(i,v==null?0:v).join(',')).join(' '),fill:c,'fill-opacity':op,stroke:c,'stroke-width':2,'stroke-dasharray':dash||''});return p};
  if(prev&&prev.some(v=>v!=null))svg.append(poly(prev,'var(--mute)',0.06,'4 3'));
  svg.append(poly(cur,col(0),0.18));
  cur.forEach((v,i)=>{if(v==null)return;const [x,y]=pt(i,v),c=S('circle',{cx:x,cy:y,r:5,fill:col(0),stroke:'var(--card)','stroke-width':2});hov(c,SKN[SKO[i]][1]+': '+v+'%'+(prev&&prev[i]!=null?' (قبل أسبوعين '+prev[i]+'%)':''));svg.append(c)});
  return svg}
function heat(M){const weeks=13,cell=13,gap=3,W=weeks*(cell+gap)+30,H=7*(cell+gap)+20,svg=S('svg',{viewBox:'0 0 '+W+' '+H,class:'vz',role:'img','aria-label':'خريطة النشاط'});
  const end=new Date(today_()),start=new Date(end.getTime()-(weeks*7-1)*864e5);const off=(start.getDay()+1)%7;
  const shade=v=>v<=0?'var(--line)':v<10?'#bcd8f8':v<20?'#7fb4ef':v<35?'#3d8ee6':'#1c5fb0';
  for(let i=0;i<weeks*7;i++){const d=dstr(start.getTime()+i*864e5),v=M[d]||0,col_=Math.floor((i+off)/7),row=(i+off)%7;const r=S('rect',{x:col_*(cell+gap),y:row*(cell+gap),width:cell,height:cell,rx:3,fill:shade(v)});hov(r,d.slice(5)+': '+v+' دقيقة');svg.append(r)}
  const lg=S('text',{x:0,y:H-4,'font-size':'10',fill:'var(--mute)'});lg.textContent='أقل ◀ أكتر  (دقايق تمرين في اليوم)';svg.append(lg);return svg}
function stacked(rows){const W=320,H=170,pl=26,pb=20,bw=(W-pl)/rows.length-8,max=Math.max(10,...rows.map(r=>SKO.reduce((a,s)=>a+r[s],0)));const svg=S('svg',{viewBox:'0 0 '+W+' '+H,class:'vz',role:'img','aria-label':'دقايق كل أسبوع حسب المهارة'});
  [0,.5,1].forEach(f=>{const y=H-pb-(H-pb-10)*f;svg.append(S('line',{x1:pl,x2:W,y1:y,y2:y,stroke:'var(--line)','stroke-width':1}));const t=S('text',{x:0,y:y+3,'font-size':'9',fill:'var(--mute)'});t.textContent=Math.round(max*f);svg.append(t)});
  rows.forEach((r,i)=>{let y=H-pb;const x=pl+4+i*(bw+8);SKO.forEach((s,k)=>{const v=r[s];if(v<0.5)return;const hh=(H-pb-10)*v/max;y-=hh;const rc=S('rect',{x,y:y+1,width:bw,height:Math.max(1,hh-2),rx:2,fill:col(k)});hov(rc,SKN[s][1]+': '+Math.round(v)+' د');svg.append(rc)});
    const t=S('text',{x:x+bw/2,y:H-6,'text-anchor':'middle','font-size':'9',fill:'var(--mute)'});t.textContent=i===rows.length-1?'ده':'قبل '+(rows.length-1-i);svg.append(t)});return svg}
function spark(vals,c){const W=110,H=32,pts=vals.map((v,i)=>v==null?null:[4+i*(W-8)/(vals.length-1||1),H-4-(H-8)*v/100]).filter(Boolean);const svg=S('svg',{viewBox:'0 0 '+W+' '+H,class:'vz-sp',width:W,height:H});
  if(pts.length>1)svg.append(S('polyline',{points:pts.map(p=>p.join(',')).join(' '),fill:'none',stroke:c,'stroke-width':2,'stroke-linejoin':'round','stroke-linecap':'round'}));pts.forEach(p=>svg.append(S('circle',{cx:p[0],cy:p[1],r:pts.length===1?4:2.5,fill:c})));return svg}
function hbars(items,max){const box=document.createElement('div');items.forEach(([l,v,c])=>{const r=h('div',{style:'margin:6px 0'},h('div',{class:'row',style:'justify-content:space-between;font-size:13px'},h('span',{text:l}),h('b',{text:String(v)})),h('div',{class:'bar'},h('i',{style:'width:'+Math.round(v/max*100)+'%;background:'+(c||col(0))})));box.append(r)});return box}
function growth(){const cards=(typeof srs!=='undefined'?srs:[]).filter(c=>c.kind==='vocab'&&c.createdAt).map(c=>c.createdAt).sort((a,b)=>a-b);if(cards.length<3)return null;
  const W=320,H=150,pl=40,pb=18,t0=cards[0],t1=Date.now(),g=G('yw.goal.v1',null),goalW=g&&typeof GOAL_LV!=='undefined'?GOAL_LV[g.lvl].words:null,gEnd=g?Date.parse(g.start)+g.days*864e5:null;const tmax=gEnd&&gEnd>t1?gEnd:t1,ymax=Math.max(cards.length*1.2,goalW||0,10);
  const X=t=>pl+(W-pl-6)*(t-t0)/Math.max(1,tmax-t0),Y=v=>H-pb-(H-pb-8)*v/ymax;const svg=S('svg',{viewBox:'0 0 '+W+' '+H,class:'vz',role:'img','aria-label':'نمو المفردات'});
  [0,.5,1].forEach(f=>{const y=Y(ymax*f);svg.append(S('line',{x1:pl,x2:W,y1:y,y2:y,stroke:'var(--line)'}));const t=S('text',{x:pl-4,y:y+3,'text-anchor':'end','font-size':'9',fill:'var(--mute)'});t.textContent=Math.round(ymax*f);svg.append(t)});
  const step=Math.max(1,Math.floor(cards.length/60)),pts=[];for(let i=0;i<cards.length;i+=step)pts.push([X(cards[i]),Y(i+1)]);pts.push([X(t1),Y(cards.length)]);
  svg.append(S('polyline',{points:pts.map(p=>p.join(',')).join(' '),fill:'none',stroke:col(0),'stroke-width':2}));
  const days=Math.max(1,(t1-t0)/864e5),rate=cards.length/days;if(gEnd&&gEnd>t1){const fy=cards.length+rate*(gEnd-t1)/864e5;svg.append(S('line',{x1:X(t1),y1:Y(cards.length),x2:X(gEnd),y2:Y(Math.min(ymax,fy)),stroke:col(0),'stroke-width':2,'stroke-dasharray':'4 4'}));
    if(goalW){svg.append(S('line',{x1:pl,x2:W,y1:Y(goalW),y2:Y(goalW),stroke:col(1),'stroke-width':1,'stroke-dasharray':'2 3'}));const t=S('text',{x:pl+4,y:Y(goalW)-4,'text-anchor':'start','font-size':'10',fill:'var(--mute)'});t.textContent='هدفك '+goalW+' كلمة';svg.append(t)}
    const end=S('circle',{cx:X(gEnd),cy:Y(Math.min(ymax,fy)),r:4,fill:col(0)});hov(end,'بالمعدل الحالي هتوصل '+Math.round(fy)+' كلمة يوم '+dstr(gEnd).slice(5));svg.append(end)}
  const now=S('circle',{cx:X(t1),cy:Y(cards.length),r:5,fill:col(0),stroke:'var(--card)','stroke-width':2});hov(now,'دلوقتي: '+cards.length+' كلمة • '+rate.toFixed(1)+' كلمة/يوم');svg.append(now);return svg}

/* ---- 7) الشاشة ---- */
window.viewAnalytics=function(m){
  const Sx=window.ywPath?ywPath.skillScores():{},now=Date.now(),cur=SKO.map(k=>Sx[k]&&Sx[k].v!=null?Sx[k].v:periodAvg(k,now-14*864e5,now+1)),prev=SKO.map(s=>periodAvg(s,now-28*864e5,now-14*864e5));
  const M=minutesByDay();let wk=0,lw=0;for(let i=0;i<7;i++){wk+=M[dstr(now-i*864e5)]||0;lw+=M[dstr(now-(i+7)*864e5)]||0}
  const ret=retention(14),words=(typeof srs!=='undefined'?srs:[]).filter(c=>c.kind==='vocab'&&(c.reps||0)>=1).length,cefr=estCEFR(Sx),ins=insights(true);
  const tile=(v,l,s)=>h('div',{class:'stat vz-kpi',style:'text-align:center'},h('b',{style:'font-size:22px',text:v}),h('span',{class:'mute',style:'font-size:12px',text:l}),s?h('span',{style:'font-size:11px;color:var(--mute)',text:s}):'');
  const card=(t,sub,...k)=>h('div',{class:'card vz-card'},h('h3',{style:'margin:0 0 2px',text:t}),sub?h('p',{class:'why',text:sub}):'',...k);
  const act=(txt,lbl,go,pre)=>h('div',{class:'act'},h('span',{text:txt}),h('button',{on:{click:()=>{try{pre&&pre()}catch(e){}show(go)}}},lbl));
  const mt=(v,l)=>h('button',{tabindex:'-1',style:'cursor:default'},h('b',{text:v}),h('span',{text:l}));
  m.append(h('div',{class:'card hero2 metrics',style:'background:var(--card);color:inherit;padding:0;border:1px solid var(--line)'},mt(wk+' د','الأسبوع ده'+(lw?' ('+(wk>=lw?'▲':'▼')+lw+')':'')),mt(activeStreak()+'','أيام متتالية'),mt(String(words),'كلمة'),mt(ret==null?'—':ret+'%','تذكّر')));
  try{if(window.weeklyCoachCard){const wc=weeklyCoachCard();if(wc)m.append(wc)}}catch(e){}
  try{const DG=(window.ywDiag?ywDiag.store():[]);if(DG.length){const W=320,H=120,pl=30,pts=DG.slice(-8),X=i=>pl+(W-pl-10)*(pts.length<2?0.5:i/(pts.length-1)),Y=v=>H-18-(H-28)*v/100;const svg=S('svg',{viewBox:'0 0 '+W+' '+H,class:'vz'});[0,50,100].forEach(v=>{svg.append(S('line',{x1:pl,x2:W,y1:Y(v),y2:Y(v),stroke:'var(--line)'}));const t=S('text',{x:pl-4,y:Y(v)+3,'text-anchor':'end','font-size':'9',fill:'var(--mute)'});t.textContent=v;svg.append(t)});
    if(pts.length>1)svg.append(S('polyline',{points:pts.map((p,i)=>X(i)+','+Y(p.overall)).join(' '),fill:'none',stroke:col(0),'stroke-width':2}));pts.forEach((p,i)=>{const c=S('circle',{cx:X(i),cy:Y(p.overall),r:5,fill:col(0),stroke:'var(--card)','stroke-width':2});hov(c,p.d+': '+p.overall+'/100 • '+p.cefr);svg.append(c);const t=S('text',{x:X(i),y:H-4,'text-anchor':'middle','font-size':'9',fill:'var(--mute)'});t.textContent=p.d.slice(5);svg.append(t)});
    const last=pts[pts.length-1];m.append(card('🩺 نتايج التشخيص','آخر نتيجة: '+last.overall+'/100 • Versant ≈ '+last.versant+' • CEFR ≈ '+last.cefr,svg))}}catch(e){}
  if(ins.length)m.append(card('🧠 المدرب لاحظ','الرؤى دي بتتحسب من بياناتك، واللي عليه ⚙️ اتطبّق لوحده في خطتك.',...ins.map(x=>h('div',{class:'step',style:'cursor:'+(x.go?'pointer':'default'),on:{click:()=>{if(!x.go)return;if(x.go==='notif'){try{openNotifSettings()}catch(e){}return}if(x.les){try{const i=LESSONS.findIndex(L=>L.id===x.les);if(i>=0)sessionStorage.setItem('yw.openLesson',String(i))}catch(e){}}show(x.go)}}},h('span',{class:'ck',text:x.ic}),h('div',{style:'flex:1;font-size:14px',text:x.t}),x.go?h('span',{class:'mute',text:(x.gl||'')+' ◀'}):''))));
  const rc=card('🕸️ خريطة مهاراتك','الخط المتقطع = قبل أسبوعين. المس أي نقطة للتفاصيل.',radar(cur,prev.some(v=>v!=null)?prev:null));
  try{const R=window.ywPath?ywPath.pathRank():[];const top=R[0],RT={grammar:'lessons',vocab:'mistakes',speaking:'vc',writing:'wr',listening:'rd',interview:'job',worktalk:'wf',reading:'rd'};if(top)rc.__act=act('أضعف مهارة دلوقتي: '+SKN[top.k][1]+(top.v!=null?' ('+top.v+'%)':''),'اتمرن عليها',RT[top.k])}catch(e){}if(prev.some(v=>v!=null))rc.append(h('div',{class:'row',style:'gap:12px;font-size:12px;justify-content:center'},h('span',{},h('b',{style:'color:'+col(0),text:'━ '}),'دلوقتي'),h('span',{class:'mute',text:'┅ قبل أسبوعين'})));if(rc.__act)rc.append(rc.__act);m.append(rc);
  m.append(card('🗓️ نشاطك آخر 3 شهور','كل مربع يوم. اللون الأغمق = دقايق أكتر.',heat(M)));
  const rows=minutesBySkillWeek(8);if(rows.some(r=>SKO.some(s=>r[s]>=1))){const lg=h('div',{class:'row',style:'flex-wrap:wrap;gap:8px;font-size:12px;margin-top:6px'},...SKO.map((s,k)=>h('span',{},h('i',{style:'display:inline-block;width:10px;height:10px;border-radius:3px;background:'+col(k)+';margin-inline-end:4px'}),SKN[s][1])));m.append(card('⏱️ وقتك راح فين','دقايق كل أسبوع حسب المهارة (آخر 8 أسابيع).',stacked(rows),lg))}
  const tr=scoreTrend(6),hasT=SKO.some(s=>tr[s].some(v=>v!=null));
  if(hasT)m.append(card('📈 اتجاه نتايجك','متوسط كل أسبوع لكل مهارة (آخر 6 أسابيع).',...SKO.filter(s=>tr[s].some(v=>v!=null)).map(s=>{const k=SKO.indexOf(s),vals=tr[s],last=[...vals].reverse().find(v=>v!=null);return h('div',{class:'row',style:'justify-content:space-between;align-items:center;margin:4px 0'},h('span',{style:'font-size:13px;min-width:90px',text:SKN[s][0]+' '+SKN[s][1]}),spark(vals,col(k)),h('b',{style:'min-width:40px;text-align:end',text:last+'%'}))})));
  const gr=growth();if(gr)m.append(card('🔤 نمو مفرداتك','الخط المتقطع = توقّعك لحد نهاية خطتك بالمعدل الحالي.',gr,act('عايز توصل أسرع؟ كلمات جديدة كل يوم','كلمات جديدة','words')));
  const mc=mistakeCats();if(mc.length){const mx=mc[0][1];m.append(card('🩺 تشخيص غلطاتك','مصنّفة تلقائي من كل غلطاتك (الغلطة اللي بتتنسى بتتحسب مرتين).',hbars(mc.slice(0,6).map(([k,v],i)=>[(MC[k]||[k])[0],v,col(i)]),mx),(MC[mc[0][0]]||[])[1]?act('ابدأ بأكتر نوع: '+MC[mc[0][0]][0],'افتح الدرس','lessons',()=>{const k=LESSONS.findIndex(L=>L.id===MC[mc[0][0]][1]);if(k>=0)sessionStorage.setItem('yw.openLesson',String(k))}):act('راجع غلطاتك في ميعادها','المراجعة','mistakes')))}
  const bh=byHour();if(bh.some(x=>x.n>=3))m.append(card('⏰ أحسن وقت ليك','متوسط نتايجك حسب وقت اليوم.',hbars(bh.filter(x=>x.avg!=null).map((x,i)=>[x.l+' ('+x.n+')',x.avg,col(i)]),100)));
  const T=G(TK,{});const tot={};Object.values(T).forEach(d=>Object.entries(d).forEach(([r,s])=>{tot[r]=(tot[r]||0)+s}));const tops=Object.entries(tot).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const RN={today:'الرئيسية',lessons:'الدروس',plan:'خطتي',mistakes:'المراجعة',words:'الكلمات',work:'مسار الشغل',games:'الألعاب',test:'الاختبارات',challenge:'تحدي 90',speak:'النطق',chat:'المحادثة',dr:'الدردشة',call:'تدريب حر',iv:'المقابلات',wr:'كتابة شغل',write:'اليوميات',rd:'قراءة وسمع',wf:'عن شغلي',coach:'المدرب',vc:'المكالمة الصوتية',job:'تحضير وظيفة',me:'أنا',an:'تحليلاتي',history:'السجل',progress:'التقدم'};
  if(tops.length)m.append(card('📋 أكتر الشاشات استخدامًا','إجمالي دقايقك في كل شاشة.',hbars(tops.map(([r,s],i)=>[RN[r]||r,Math.max(1,Math.round(s/60)),col(i)]),Math.max(1,Math.round(tops[0][1]/60)))));
  if(!ins.length&&!hasT)m.append(h('p',{class:'mute',style:'text-align:center',text:'اتمرن يومين وهتبدأ الرسوم تتملي، والمدرب يبدأ يلاحظ ويعدّل.'}));
  /* تنظيم: خلاصة في الأول + أقسام */
  try{const SECM=[['ov','نظرة عامة',['📝','🧠 المدرب','🩺 نتايج']],['sk','المهارات',['🕸️','📈','🩺 نتايج']],['tm','الوقت',['🗓️','⏱️','⏰','📋']],['er','الغلطات والكلمات',['🩺 تشخيص','🔤']]];
    const cards=[...m.querySelectorAll(':scope > .card')],hero=cards.find(c=>c.classList.contains('hero2'));
    cards.forEach(c=>{if(c===hero)return;const t=(c.querySelector('h3')||{}).textContent||'';c.dataset.sec=SECM.filter(s=>s[2].some(k=>t.startsWith(k))).map(s=>s[0]).join(' ')||'ov'});
    let best=null;SKO.forEach(s=>{const a1=periodAvg(s,now-7*864e5,now),b1=periodAvg(s,now-14*864e5,now-7*864e5);if(a1!=null&&b1!=null&&(!best||a1-b1>best.d))best={s,d:a1-b1}});
    const R=window.ywPath?ywPath.pathRank():[],top=R[0],nb=window.ywCoach?ywCoach.build().blocks[0]:null;
    const sum=h('div',{class:'an-sum'},h('h2',{text:'الخلاصة'}),h('ul',{},
      h('li',{text:'⏱️ '+wk+' دقيقة الأسبوع ده'+(lw?' ('+(wk>=lw?'أكتر':'أقل')+' من اللي فات بـ '+Math.abs(wk-lw)+')':'')+(ret!=null?' • تذكّرك '+ret+'%':'')}),
      best&&best.d>0?h('li',{text:'📈 أكتر حاجة اتحسنت: '+SKN[best.s][1]+' (+'+best.d+')'}):'',
      cefr?h('li',{text:'🎓 مستواك التقديري: '+cefr}):'',
      top?h('li',{text:'🎯 أضعف نقطة: '+SKN[top.k][1]+(top.v!=null?' ('+top.v+'%)':' (لسه ماتقاستش)')}):'',
      nb?h('li',{},'👉 النهارده ابدأ بـ: ',h('mark',{text:nb.t})):''));
    const seg=h('div',{class:'an-seg',role:'tablist'});const pick=k=>{seg.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===k));cards.forEach(c=>{if(c===hero)c.style.display=k==='ov'?'':'none';else c.style.display=(c.dataset.sec||'').split(' ').includes(k)?'':'none'});try{sessionStorage.setItem('yw.an.sec',k)}catch(e){}};
    SECM.forEach(([k,l])=>seg.append(h('button',{'data-k':k,role:'tab',on:{click:()=>pick(k)}},l)));
    const first=hero||cards[0];m.insertBefore(sum,first);m.insertBefore(seg,first);pick(sessionStorage.getItem('yw.an.sec')||'ov')}catch(e){}
};
})();
