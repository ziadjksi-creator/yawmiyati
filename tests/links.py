# Link checker for curated resources (res.js). Default: static (host allowlist + shape). --online: real HEAD/GET (run on a machine with internet).
import re, sys, urllib.request
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
src = (ROOT / 'res.js').read_text(encoding='utf8')
urls = re.findall(r"https://[^'\"\s]+", src)
HOSTS = {'www.youtube.com', 'www.bbc.co.uk', 'learningenglish.voanews.com'}
bad = []
for u in urls:
    host = re.match(r"https://([^/]+)", u).group(1)
    if host not in HOSTS or ' ' in u or u.endswith('..'): bad.append(('host/shape', u))
if '--online' in sys.argv:
    for u in set(urls):
        t = u + ('test' if u.endswith('=') else '')
        try:
            r = urllib.request.urlopen(urllib.request.Request(t, headers={'User-Agent': 'Mozilla/5.0'}), timeout=15)
            if r.status >= 400: bad.append((r.status, u))
        except Exception as e: bad.append((str(e)[:60], u))
print('LINKS', 'FAIL ' + str(bad) if bad else 'ALL PASS (%d urls, %s)' % (len(urls), 'online' if '--online' in sys.argv else 'static'))
