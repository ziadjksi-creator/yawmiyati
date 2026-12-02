#!/usr/bin/env python3
"""Content audit for lessons*.js → tools/audit_report.md. Structural checks only (a machine can't judge English quality).
Run: python3 tools/content_audit.py"""
import json, re, subprocess, sys
from collections import Counter
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
def load():
    L1 = (ROOT / 'lessons.js').read_text(encoding='utf8').split('\n')
    end = next(i for i, l in enumerate(L1) if l.startswith('];'))
    code = '\n'.join(L1[1:end + 1]) + '\n' + (ROOT / 'lessons2.js').read_text(encoding='utf8') + '\n' + (ROOT / 'lessons3.js').read_text(encoding='utf8') + '\n' + (ROOT / 'lessons4.js').read_text(encoding='utf8')
    js = code + '\nconsole.log(JSON.stringify(LESSONS))'
    p = subprocess.run(['node', '-e', js], capture_output=True, text=True)
    if p.returncode: sys.exit(p.stderr)
    return json.loads(p.stdout)
norm = lambda s: re.sub(r'[^a-z0-9\u0600-\u06ff ]', '', re.sub(r"\bi'?m\b", 'i am', s.lower().replace("'", ''))).strip()
def audit(L):
    issues, qn, dup = [], 0, Counter()
    for l in L:
        for i, q in enumerate(l['q']):
            qn += 1; t = q[0]; where = '%s#%d' % (l['id'], i + 1)
            dup[(t, norm(q[1]), norm(json.dumps(q[2], ensure_ascii=False)))] += 1
            if t == 'm':
                opts, a = q[2], q[3]
                if not isinstance(a, int) or a < 0 or a >= len(opts): issues.append((where, 'answer index out of range'))
                elif len({o.lower().strip() for o in opts}) != len(opts): issues.append((where, 'duplicate options'))
                elif sum(o.lower().strip() == opts[a].lower().strip() for o in opts) != 1: issues.append((where, 'correct option repeated'))
                if len(opts) < 2: issues.append((where, '<2 options'))
            elif t == 'f':
                if '___' not in q[1]: issues.append((where, 'fill question has no ___'))
                if not q[2] or any(not str(x).strip() for x in q[2]): issues.append((where, 'empty fill answer'))
            elif t in 'ot':
                ans = q[2] if isinstance(q[2], list) else [q[2]]
                if not ans or any(not str(x).strip() for x in ans): issues.append((where, 'empty answer'))
            else: issues.append((where, 'unknown type ' + t))
            if re.search(r'\b(teh|recieve|definately|adress|thier)\b', json.dumps(q, ensure_ascii=False).lower()): issues.append((where, 'common typo'))
        if len(l.get('why', l.get('_why', []))) > len(l['q']): issues.append((l['id'], 'why longer than q'))
    dups = [k for k, c in dup.items() if c > 1]
    return qn, issues, dups
def main():
    L = load(); qn, issues, dups = audit(L)
    lv = Counter(l.get('lv', '?') for l in L); types = Counter(q[0] for l in L for q in l['q'])
    lines = ['# Content audit (auto-generated)', '', 'Structural checks only. AI-written content; nothing here means it was human-reviewed.', '',
             '- Lessons: **%d** | Questions: **%d** | by level: %s | by type: %s' % (len(L), qn, dict(lv), dict(types)),
             '- Lessons flagged `reviewed:false` (not human-checked): **%d**' % sum(1 for l in L if l.get('reviewed') is False),
             '- Duplicate questions: %d %s' % (len(dups), [d[1][:30] for d in dups][:10]),
             '- Structural issues: **%d**' % len(issues), '']
    lines += ['  - %s: %s' % x for x in issues[:60]]
    lines += ['', '## Per lesson', '', '| id | level | questions | reviewed |', '|---|---|---|---|'] + ['| %s | %s | %d | %s |' % (l['id'], l.get('lv', '?'), len(l['q']), 'no' if l.get('reviewed') is False else 'unknown') for l in L]
    (ROOT / 'tools' / 'audit_report.md').write_text('\n'.join(lines), encoding='utf8')
    print('AUDIT lessons=%d questions=%d issues=%d dups=%d' % (len(L), qn, len(issues), len(dups)))
    return len(issues)
if __name__ == '__main__': sys.exit(1 if main() else 0)
