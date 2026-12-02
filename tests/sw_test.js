// node tests/sw_test.js — sw.js: SHELL يغطي كل js/css/audio في index.html، واسم الكاش متنسّخ ومسح الكاش القديم
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'..');
let bad=[];const ok=(c,n,i)=>{console.log((c?'PASS ':'FAIL ')+n+(c?'':' '+(i||'')));if(!c)bad.push(n)};
const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8'),html=fs.readFileSync(path.join(R,'index.html'),'utf8');
const listeners={},store=new Map(['yw-shell-v1','yw-shell-v50','other-cache'].map(k=>[k,{}]));
const sandbox={self:{addEventListener:(t,f)=>{listeners[t]=f},skipWaiting(){},clients:{claim:async()=>{}}},location:{origin:'https://x.test'},URL,Response,
  caches:{keys:async()=>[...store.keys()],delete:async k=>store.delete(k),open:async k=>{store.set(k,store.get(k)||{});return{addAll:async()=>{},put:async()=>{}}},match:async()=>null},fetch:async()=>new Response('x')};
vm.createContext(sandbox);vm.runInContext(sw+';this.__SHELL=SHELL;this.__CACHE=CACHE;',sandbox);
const SHELL=sandbox.__SHELL,CACHE=sandbox.__CACHE;
// 1) كل ملف محلي محمّل من index.html موجود في SHELL (js/css/audio)
const refs=new Set();
for(const m of html.matchAll(/<script[^>]+src="([^"]+)"/g))if(!/^https?:/.test(m[1]))refs.add(m[1].split('?')[0]);
for(const m of html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g))if(!/^https?:/.test(m[1]))refs.add(m[1].split('?')[0]);
for(const f of fs.readdirSync(R))if(f.endsWith('.js')&&/audio\/[\w.-]+\.mp3/.test(fs.readFileSync(path.join(R,f),'utf8')))for(const m of fs.readFileSync(path.join(R,f),'utf8').matchAll(/audio\/[\w.-]+\.mp3/g))refs.add(m[0]);
const missing=[...refs].filter(f=>!SHELL.includes(f));
ok(refs.size>40&&!missing.length,'SHELL covers all '+refs.size+' js/css/audio files loaded by index.html',missing.join(','));
const gone=SHELL.filter(f=>f!=='./'&&!fs.existsSync(path.join(R,f)));ok(!gone.length,'every SHELL entry exists on disk',gone.join(','));
const extra=fs.readdirSync(R).filter(f=>f.endsWith('.js')&&f!=='sw.js'&&!SHELL.includes(f)&&html.includes('src="'+f));ok(!extra.length,'no loaded js missing from SHELL',extra.join(','));
// 2) اسم الكاش مرتبط برقم النسخة
const n=JSON.parse(fs.readFileSync(path.join(R,'version.json'),'utf8')).n;
ok(/^yw-shell-v\d+$/.test(CACHE),'cache name is versioned ('+CACHE+')');
ok(CACHE==='yw-shell-v'+n,'cache name matches version.json build number ('+n+')',CACHE);
// 3) activate بيمسح الكاش القديم وبيسيب الحالي
(async()=>{
  let done;listeners.activate({waitUntil:p=>{done=p}});await done;
  ok(!store.has('yw-shell-v1')&&!store.has('yw-shell-v50')&&!store.has('other-cache'),'activate deletes old/other caches');
  store.set(CACHE,{});let d2;listeners.activate({waitUntil:p=>{d2=p}});await d2;ok(store.has(CACHE),'activate keeps the current cache');
  console.log(bad.length?'SW FAIL '+bad.join(' | '):'SW ALL PASS');process.exit(bad.length?1:0);
})();
