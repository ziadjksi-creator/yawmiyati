#!/usr/bin/env python3
"""يضيف تسجيلات بيانو حقيقية مرخّصة لـ audio/tracks.json: يحوّل لـ mp3، يطبّع الجهارة (-21.5 LUFS)، يقص لحد 6 دقايق مع fade in/out (الكروس-فيد في الـplayer بيمنع الفجوات)،
ويكتب الكريدتس. المدخل: tools/music_src/manifest.json = [{"src":"file.flac","title":"..","artist":"..","source":"https://..","license":"CC0-1.0|CC-BY-4.0|CC-BY-3.0|PD-recording","attribution":"..."}]
(المصدر لازم يكون صفحة فيها الترخيص الصريح للتسجيل نفسه — مش تحميل يوتيوب.) Run: python3 tools/ingest_music.py"""
import json, subprocess, sys, re
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent; SRC = ROOT / 'tools' / 'music_src'
ALLOWED = {'CC0-1.0', 'CC-BY-4.0', 'CC-BY-3.0', 'PD-recording'}
def main():
    man = json.loads((SRC / 'manifest.json').read_text(encoding='utf8'))
    tj = ROOT / 'audio' / 'tracks.json'; data = json.loads(tj.read_text(encoding='utf8')); have = {t['file'] for t in data['tracks']}
    for e in man:
        assert e['license'] in ALLOWED, 'ترخيص مرفوض: %s' % e
        assert re.match(r'https://', e['source']), 'لازم رابط المصدر'
        assert e['license'] != 'CC-BY-4.0' and e['license'] != 'CC-BY-3.0' or e.get('attribution'), 'CC-BY لازم attribution'
        name = 'rec_' + re.sub(r'[^a-z0-9]+', '_', Path(e['src']).stem.lower()).strip('_'); out = ROOT / 'audio' / (name + '.mp3')
        probe = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(SRC / e['src'])], capture_output=True, text=True, check=True)
        d = min(float(probe.stdout), 360.0)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(SRC / e['src']), '-t', str(d), '-ac', '1', '-ar', '32000', '-af', 'loudnorm=I=-21.5:TP=-2:LRA=7,afade=t=in:d=0.05,afade=t=out:st=%.2f:d=3' % (d - 3), '-c:a', 'libmp3lame', '-b:a', '48k', str(out)], check=True)
        t = {'file': 'audio/' + name + '.mp3', 'title': e['title'], 'artist': e['artist'], 'kind': 'recording', 'source': e['source'], 'license': e['license'], 'attribution': e.get('attribution', ''), 'duration': round(d, 1)}
        data['tracks'] = [x for x in data['tracks'] if x['file'] != t['file']] + [t]; print('added', name)
    tj.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf8')
    subprocess.run([sys.executable, str(ROOT / 'tools' / 'gen_credits.py')], check=True)
if __name__ == '__main__': main()
