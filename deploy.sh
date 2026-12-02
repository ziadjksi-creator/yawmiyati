#!/bin/sh
# usage: ./deploy.sh "ملاحظة 1|ملاحظة 2"  -> bumps build number, stamps version.json + index.html, commits, pushes
cd "$(dirname "$0")" || exit 1
N=$(python3 -c "import json;print(json.load(open('version.json')).get('n',0)+1)")
python3 - "$N" "$1" <<'PY'
import sys,json,re,datetime
n=int(sys.argv[1]);notes=[x.strip() for x in (sys.argv[2] if len(sys.argv)>2 else '').split('|') if x.strip()]
json.dump({"v":datetime.datetime.utcnow().strftime('%Y%m%d%H%M%S'),"n":n,"notes":notes},open('version.json','w'),ensure_ascii=False)
s=open('index.html',encoding='utf-8').read()
s=re.sub(r'<meta name="build" content="\d+">','<meta name="build" content="%d">'%n,s,1)
s=re.sub(r'(id="verChip"[^>]*>)v\d+',lambda m:m.group(1)+'v%d'%n,s,1)
s=re.sub(r'(<script src="(?!lib/)[^"?]+\.js)(\?v=\d+)?"',lambda m:m.group(1)+'?v=%d"'%n,s)
s=re.sub(r'(<link rel="stylesheet" href="style\.css)(\?v=\d+)?"',lambda m:m.group(1)+'?v=%d"'%n,s)
open('index.html','w',encoding='utf-8').write(s)
w=open('sw.js',encoding='utf-8').read()
w=re.sub(r"const CACHE = 'yw-shell-v\d+';","const CACHE = 'yw-shell-v%d';"%n,w,1)
open('sw.js','w',encoding='utf-8').write(w)
PY
if [ "$SKIP_TESTS" != "1" ]; then echo "running tests..."; if ! sh tests/run_all.sh; then git checkout -- version.json index.html sw.js; echo "DEPLOY CANCELLED: tests failed"; exit 1; fi; fi
git add -A && git commit -qm "v$N: $1" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01WHYV8trEk7yV17DBtKirmD" && git push -q && echo "deployed v$N"
