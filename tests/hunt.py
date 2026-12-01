import sys,json;sys.path.insert(0,'/home/claude/yawmiyati/tests')
from h import *
R=['today','learn','talk','plan','diag','lessons','rd','words','mistakes','work','games','test','challenge','wf','job','iv','wr','vc','dr','call','chat','speak','write','me','an','history','progress']
BAD=r"""()=>{const t=document.body.innerText;const hits=[];['undefined','NaN','[object Object]','Infinity','null%','null ','function(','=>'].forEach(w=>{let i=t.indexOf(w);if(i>=0)hits.push(w+' :: '+t.slice(Math.max(0,i-30),i+30).replace(/\n/g,' '))});
 const bidi=[];document.querySelectorAll('#main .en').forEach(e=>{const s=e.textContent;if(/[؀-ۿ]/.test(s)&&/[؀-ۿ]{3,}/.test(s)&&getComputedStyle(e).direction==='ltr'&&!(getComputedStyle(e).unicodeBidi==='plaintext'&&/^[^A-Za-z]*[؀-ۿ]/.test(s.trim())))bidi.push(s.trim().slice(0,40))});
 const lum=c=>{const m=c.match(/[\d.]+/g).map(Number);const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2])};
 const bg=e=>{while(e){const s=getComputedStyle(e);if(s.backgroundImage!=='none')return null;const m=s.backgroundColor.match(/[\d.]+/g);if(m&&(m.length<4||+m[3]>.9))return s.backgroundColor;e=e.parentElement}return getComputedStyle(document.body).backgroundColor};
 const low=[];document.querySelectorAll('#main *').forEach(e=>{if(e.children.length||!e.textContent.trim())return;const r=e.getBoundingClientRect();if(!r.width||!r.height)return;const b=bg(e);if(!b)return;const k=(Math.max(lum(getComputedStyle(e).color),lum(b))+.05)/(Math.min(lum(getComputedStyle(e).color),lum(b))+.05);if(k<3)low.push(k.toFixed(1)+' '+e.textContent.trim().slice(0,22))});
 return {hits:hits.slice(0,5),bidi:[...new Set(bidi)].slice(0,6),low:[...new Set(low)].slice(0,6)}}"""
out={}
for dark in (False,True):
  with P('hunt',{'viewport':{'width':390,'height':844},'color_scheme':'dark' if dark else 'light'}) as p:
    p.go(); pg=p.pg; pg.evaluate(open('/home/claude/yawmiyati/tests/personas.py').read().split('SEED_HEAVY=r"""')[1].split('"""')[0]) if False else None
    for r in R:
        try:
            p.show(r,450); res=pg.evaluate(BAD)
            if any(res.values()): out[('D:' if dark else 'L:')+r]=res
        except Exception as e: out[r]='EXC '+str(e)[:80]
    out[('D' if dark else 'L')+'_errs']=list(dict.fromkeys([e[1] for e in p.errs]))[:4]
print(json.dumps(out,ensure_ascii=False,indent=0)[:6000])
