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
s=re.sub(r'>v\d+</button><span class="pill" id="syncChip"','>v%d</button><span class="pill" id="syncChip"'%n,s,1)
open('index.html','w',encoding='utf-8').write(s)
PY
git add -A && git commit -qm "v$N: $1" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01WHYV8trEk7yV17DBtKirmD" && git push -q && echo "deployed v$N"
