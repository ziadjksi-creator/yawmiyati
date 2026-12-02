/* يومياتي — "مستواي": حساب من غير DOM. أرقام من بيانات حقيقية بس (إجابات/مراجعات FSRS/غلطات اليوميات/محادثات). مفيش رقم بيتخمّن. */
(function(root){
const TRACKS=[['vocab','مفردات'],['listen','سماع'],['grammar','قواعد'],['speak','كلام'],['write','كتابة'],['pron','نطق']];
const DAY=864e5;
const dnum=d=>{const t=Date.parse(String(d).slice(0,10)+'T00:00:00Z');return isNaN(t)?null:Math.floor(t/DAY)};
const ms2d=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
/* نقاط خام: {track,d(YYYY-MM-DD),v(0..100)} */
function points(src,cfg){
  const P=[],kindOf=src.kindOf||(()=>null);
  (src.log||[]).forEach(r=>{if(!r||typeof r.t!=='number'||typeof r.g!=='number')return;const k=kindOf(r.id),ok=r.g>=cfg.cardPassGrade?100:0;
    if(k==='vocab')P.push({track:'vocab',d:ms2d(r.t),v:ok});else if(k==='mistake'||k==='grammar')P.push({track:'grammar',d:ms2d(r.t),v:ok})});
  (src.lsn||[]).forEach(x=>{if(x&&x.d&&typeof x.acc==='number'&&x.acc>=0&&x.acc<=100)P.push({track:'listen',d:x.d,v:x.acc})});
  (src.calls||[]).forEach(x=>{if(x&&x.d&&typeof x.s==='number'&&x.s>=0&&x.s<=5)P.push({track:'speak',d:x.d,v:x.s*20})});
  (src.sara||[]).forEach(x=>{if(x&&x.d&&x.counted&&x.userTurns>0)P.push({track:'speak',d:x.d,v:Math.round(100*(1-Math.min(1,(x.mistakes||0)/x.userTurns)))})});
  (src.diary||[]).forEach(e=>{if(!e||e.status!=='done'||!Array.isArray(e.mistakes))return;const ns=Number(e.sents)||(src.countSents?src.countSents(e.text):0);if(!ns)return;const n=Math.max(1,ns);
    P.push({track:'write',d:e.date,v:Math.round(100*(1-Math.min(1,e.mistakes.length/n)))})});
  const pr=src.pron||{};Object.keys(pr).forEach(id=>{const o=pr[id];if(o&&Array.isArray(o.prod)&&o.prod.length&&o.last)P.push({track:'pron',d:o.last,v:Math.round(100*o.prod.reduce((a,b)=>a+b,0)/o.prod.length)})});
  return P}
/* أسبوع i من 0 (الأقدم) لـ weeks-1 (الأسبوع اللي فيه today) */
function series(P,today,cfg){
  const t=dnum(today),W=cfg.weeks,out={};
  TRACKS.forEach(([k,name])=>{const b=Array.from({length:W},()=>[0,0]);
    P.filter(p=>p.track===k).forEach(p=>{const d=dnum(p.d);if(d==null||d>t)return;const i=W-1-Math.floor((t-d)/7);if(i<0||i>=W)return;b[i][0]+=p.v;b[i][1]++});
    const vals=b.map(([s,n])=>n>=cfg.minPointsPerWeek?Math.round(s/n):null),pts=b.reduce((a,x)=>a+x[1],0),weeks=vals.filter(v=>v!=null).length;
    out[k]={key:k,name,vals,counts:b.map(x=>x[1]),points:pts,weeks,enough:weeks>=cfg.minWeeksForTrend,last:vals.filter(v=>v!=null).slice(-1)[0]??null}});
  return out}
/* تقدير المستوى: من اختبار تحديد المستوى بس (لو فيه عدد أسئلة كفاية) — دايمًا "تقدير" */
function gauge(place,cfg){
  if(!place||!place.lvl||(place.total||0)<cfg.minPlacementQs)return{known:false};
  const L=['A2','B1','B2'],i=L.indexOf(place.lvl);if(i<0)return{known:false};
  return{known:true,lvl:place.lvl,idx:i,low:!!place.low,date:place.date||null,total:place.total}}
function build(src,today,cfg){const P=points(src,cfg),S=series(P,today,cfg);
  return{series:S,gauge:gauge(src.place,cfg),any:Object.values(S).some(s=>s.points>0),enoughAny:Object.values(S).some(s=>s.enough)}}
const api={TRACKS,points,series,gauge,build,ms2d};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ywLevelCore=api;
})(typeof window!=='undefined'?window:globalThis);
