/* يومياتي — شاشة "مستواي": 6 رسومات خط (SVG خفيف من غير مكتبة) + مقياس A2–B2 تقديري. بيتحدّث كل مرة تفتح الشاشة. */
(function(){
const G=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const NS='http://www.w3.org/2000/svg',CF=()=>window.ywConfig.level,LC=()=>window.ywLevelCore;
const day=()=>typeof today!=='undefined'?today:new Date().toISOString().slice(0,10);
function src(){
  const kinds={};try{srs.forEach(c=>{kinds[c.id]=c.kind})}catch(e){}
  return{log:G('yw.srs.log.v1',[]),kindOf:id=>kinds[id]||null,lsn:G('yw.lsn.v1',[]),calls:G('yw.call.v1',[]),sara:G('yw.sara.v1',[]),diary:G('yw.diary.v1',[]),pron:G('yw.pron.v1',{}),place:G('yw.placement.v2',null),
    countSents:t=>{try{return ywDiaryCore.sentences(t).length}catch(e){return 0}}}}
const el=(t,a,...k)=>{const e=document.createElementNS(NS,t);Object.keys(a||{}).forEach(x=>e.setAttribute(x,a[x]));k.forEach(c=>e.append(c));return e};
function chart(s){const W=300,H=110,L=26,R=8,T=8,B=18,n=s.vals.length,x=i=>L+(W-L-R)*i/(n-1),y=v=>T+(H-T-B)*(1-v/100);
  const svg=el('svg',{viewBox:'0 0 '+W+' '+H,width:'100%',role:'img','aria-label':'تطور '+s.name+' بالأسابيع'});
  [0,50,100].forEach(g=>{svg.append(el('line',{x1:L,x2:W-R,y1:y(g),y2:y(g),stroke:'currentColor','stroke-opacity':g===0?.35:.12}));const t=el('text',{x:L-4,y:y(g)+3,'text-anchor':'end','font-size':9,fill:'currentColor','fill-opacity':.6});t.textContent=g;svg.append(t)});
  const t0=el('text',{x:L,y:H-4,'font-size':9,fill:'currentColor','fill-opacity':.6});t0.textContent='من '+n+' أسبوع';svg.append(t0);
  const t1=el('text',{x:W-R,y:H-4,'text-anchor':'end','font-size':9,fill:'currentColor','fill-opacity':.6});t1.textContent='الأسبوع ده';svg.append(t1);
  let d='',pen=false;s.vals.forEach((v,i)=>{if(v==null){pen=false;return}d+=(pen?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1);pen=true});
  if(d)svg.append(el('path',{d,fill:'none',stroke:'var(--accent,#2f6fdf)','stroke-width':2,'stroke-linejoin':'round','stroke-linecap':'round'}));
  s.vals.forEach((v,i)=>{if(v==null)return;const c=el('circle',{cx:x(i),cy:y(v),r:3.5,fill:'var(--accent,#2f6fdf)',stroke:'var(--card,#fff)','stroke-width':2});const tt=el('title',{});tt.textContent='أسبوع '+(i+1)+': '+v+'% ('+s.counts[i]+' إجابة/نقطة)';c.append(tt);svg.append(c)});
  return svg}
function gaugeBox(g){const box=h('div',{class:'card lv-gauge'});
  box.append(h('h3',{text:'مستواك التقديري'}));
  if(!g.known)return box.append(h('p',{class:'mute',text:'لسه بنجمع بيانات. اعمل اختبار تحديد المستوى (من «المزيد») عشان يظهر التقدير.'})),box;
  const L=['A2','B1','B2'],bar=h('div',{class:'lv-bar'},...L.map((l,i)=>h('div',{class:'lv-seg'+(i<=g.idx?' on':'')},h('b',{text:l}),i===g.idx?h('span',{class:'lv-mk',text:'▲ إنت هنا (تقدير)'}):null)));
  box.append(bar,h('p',{class:'warn',text:'تقدير من '+g.total+' سؤال'+(g.date?' بتاريخ '+g.date:'')+' — مش شهادة ومش اختبار رسمي.'+(g.low?' نتيجتك قريبة من الحد الأدنى، ممكن تكون تحت A2.':'')}));return box}
function card(s){const c=h('div',{class:'card lv-card'});
  c.append(h('div',{class:'row',style:'justify-content:space-between;align-items:baseline'},h('b',{text:s.name}),h('span',{class:'mute',text:s.last!=null?'آخر أسبوع: '+s.last+'%':''})));
  if(!s.enough)c.append(h('p',{class:'mute',style:'margin:10px 0',text:s.points?'لسه بنجمع بيانات ('+s.points+' نقطة — محتاجين '+CF().minPointsPerWeek+'+ في أسبوعين).':'لسه بنجمع بيانات.'}));
  else c.append(chart(s));
  return c}
function table(S){const rows=[];Object.values(S).forEach(s=>s.vals.forEach((v,i)=>{if(v!=null)rows.push(h('tr',{},h('td',{text:s.name}),h('td',{text:'أسبوع '+(i+1)}),h('td',{text:v+'%'}),h('td',{text:String(s.counts[i])})))}));
  return h('table',{class:'lv-tbl'},h('thead',{},h('tr',{},...['المسار','الأسبوع','الإتقان','عدد النقاط'].map(t=>h('th',{text:t})))),h('tbody',{},...rows))}
window.ywLevel={build:()=>LC().build(src(),day(),CF())};
window.viewLevel=function(m){
  const r=LC().build(src(),day(),CF()),S=r.series;
  m.append(h('div',{class:'ses-head'},h('h2',{text:'مستواي'}),h('p',{class:'mute',text:'الأرقام دي من إجاباتك ومراجعاتك الفعلية بس. اللي ماعندوش بيانات كفاية مابيتعرضش.'})));
  m.append(gaugeBox(r.gauge));
  if(!r.any)m.append(h('div',{class:'card'},h('p',{text:'لسه بنجمع بيانات. خلّص جلسة النهارده وارجع هنا.'})));
  m.append(h('div',{class:'lv-grid'},...LC().TRACKS.map(([k])=>card(S[k]))));
  const tb=h('div',{style:'display:none;overflow:auto'},table(S));
  m.append(h('div',{class:'row',style:'gap:8px;margin:10px 0;flex-wrap:wrap'},
    h('button',{class:'btn ghost',on:{click:function(){const o=tb.style.display==='none';tb.style.display=o?'block':'none';this.textContent=o?'اخفي الجدول':'اعرض الأرقام كجدول'}}},'اعرض الأرقام كجدول'),
    h('button',{class:'btn ghost',on:{click:()=>show('an')}},'تحليلات مفصّلة')),tb);
  m.append(h('p',{class:'mute',style:'font-size:12px',text:'كل نقطة = متوسط إتقان الأسبوع (مراجعات FSRS للمفردات والقواعد، إجابات السماع، تقييم المحادثات، غلطات اليوميات). النطق بيظهر بس من تسجيلاتك الفعلية.'}))};
const st=document.createElement('style');st.textContent='.lv-grid{display:grid;grid-template-columns:1fr;gap:10px;margin:10px 0}@media(min-width:560px){.lv-grid{grid-template-columns:1fr 1fr}}.lv-card svg{display:block;margin-top:6px;color:var(--ink,#333)}.lv-bar{display:flex;gap:4px;margin:10px 0}.lv-seg{flex:1;padding:12px 6px;text-align:center;border-radius:8px;border:1px solid var(--line,#8886);position:relative;opacity:.55}.lv-seg.on{opacity:1;background:var(--accent,#2f6fdf);color:#fff}.lv-mk{display:block;font-size:11px;margin-top:4px}.lv-tbl{width:100%;font-size:12px;border-collapse:collapse}.lv-tbl td,.lv-tbl th{padding:4px 6px;border-top:1px solid var(--line,#8884);text-align:start}';document.head.append(st);
})();
