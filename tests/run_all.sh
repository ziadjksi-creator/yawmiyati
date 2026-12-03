#!/bin/sh
# بوابة قبل النشر: لو أي اختبار فشل، النشر بيتلغي
cd "$(dirname "$0")" || exit 1
(curl -s -o /dev/null localhost:8123 || (setsid nohup python3 -m http.server 8123 --directory .. >/dev/null 2>&1 &)); sleep 1
fail=0
for f in ../*.js; do node -e "new Function(require('fs').readFileSync('$f','utf8'))" 2>/dev/null || { echo "SYNTAX FAIL $f"; fail=1; }; done
timeout 300 python3 flows.py > /tmp/t_flows.txt 2>&1; grep -q '"errors": \[\]' /tmp/t_flows.txt || { echo "FLOWS FAIL"; tail -5 /tmp/t_flows.txt; fail=1; }
timeout 240 python3 monkey.py > /tmp/t_monkey.txt 2>&1; python3 -c "import json;d=json.load(open('/tmp/t_monkey.txt'));exit(1 if d['errors'] else 0)" || { echo "MONKEY FAIL"; fail=1; }
timeout 240 python3 persona.py > /tmp/t_persona.txt 2>&1; grep -qi fail /tmp/t_persona.txt && { echo "PERSONA FAIL"; grep -i fail /tmp/t_persona.txt | head -3; fail=1; }
timeout 500 python3 rt.py > /tmp/t_rt.txt 2>&1; [ "$(grep -c 'bad routes: \[\] errs: \[\]' /tmp/t_rt.txt)" = "6" ] || { echo "DATA-GUARD FAIL"; grep poison /tmp/t_rt.txt; fail=1; }
timeout 240 python3 bugs.py > /tmp/t_bugs.txt 2>&1; grep -q "BUGS ALL PASS" /tmp/t_bugs.txt || { echo "BUG-REGRESSION FAIL"; grep FAIL /tmp/t_bugs.txt | head -5; fail=1; }
timeout 400 python3 gate.py > /tmp/t_gate.txt 2>&1; grep -q "GATE ALL PASS" /tmp/t_gate.txt || { echo "GATE FAIL"; grep FAIL /tmp/t_gate.txt | head -5; fail=1; }
node fsrs_test.js | grep -q "FSRS ALL PASS" || { echo "FSRS FAIL"; fail=1; }
node diary_test.js | grep -q "DIARY ALL PASS" || { echo "DIARY FAIL"; fail=1; }
node inputmode_test.js | grep -q "INPUT ALL PASS" || { echo "INPUT FAIL"; fail=1; }
node sara_test.js | grep -q "SARA ALL PASS" || { echo "SARA FAIL"; fail=1; }
node level_test.js | grep -q "level_test OK" || { echo "LEVEL FAIL"; fail=1; }
node session_test.js | grep -q "SESSION ALL PASS" || { echo "SESSION FAIL"; fail=1; }
node story_test.js | grep -q "STORY ALL PASS" || { echo "STORY FAIL"; fail=1; }
node ladder_test.js | grep -q "LADDER ALL PASS" || { echo "LADDER FAIL"; fail=1; }
node placement_test.js | grep -q "PLACEMENT ALL PASS" || { echo "PLACEMENT FAIL"; fail=1; }
node scen_test.js | grep -q "SCEN ALL PASS" || { echo "SCEN FAIL"; fail=1; }
node ../worker/test/worker.test.mjs | grep -q "WORKER ALL PASS" || { echo "WORKER FAIL"; fail=1; }
node sw_test.js | grep -q "SW ALL PASS" || { echo "SW FAIL"; node sw_test.js | grep FAIL | head -3; fail=1; }
python3 links.py | grep -q "LINKS ALL PASS" || { echo "LINKS FAIL"; fail=1; }
if [ "$FULL" = "1" ]; then rm -f /tmp/yw_personas.json; timeout 1500 python3 personas.py >/dev/null 2>&1
  python3 -c "import json;R=json.load(open('/tmp/yw_personas.json'));bad=[k for k,v in R.items() if 'CRASH' in k or [e for e in v['js_errors'] if 'Access is denied' not in e]];print('20 personas:',len(R),'bad:',bad);exit(1 if bad else 0)" || fail=1; fi
[ $fail = 0 ] && echo "ALL TESTS PASSED" || echo "TESTS FAILED"
exit $fail
