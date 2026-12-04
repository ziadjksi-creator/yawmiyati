#!/usr/bin/env python3
"""فحص آلي لملفات الموسيقى (audio/tracks.json): الترخيص، الكريدتس، الكاش، الجهارة، القطع (clipping)، وفجوة/نقرة الـ loop.
ده فحص أرقام فقط — مش بديل إنك تسمعها بودنك على موبايل. Run: python3 tools/music_check.py"""
import subprocess, sys, re, json
import numpy as np
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
SR = 32000
LUFS_RANGE = (-23.5, -19.5)   # المطلوب تقريبًا -20..-23
def decode(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype='<f4')
def loudness(f):
    r = subprocess.run(['ffmpeg', '-nostats', '-i', str(f), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True)
    t = r.stderr.decode(errors='ignore'); t = t[t.rfind('Summary'):]
    I = float(re.search(r'I:\s+(-?[\d.]+) LUFS', t).group(1)); pk = float(re.search(r'Peak:\s+(-?[\d.]+) dBFS', t).group(1))
    return I, pk
def check(f):
    x = decode(f); I, pk = loudness(f); res = {}
    res['lufs'] = (I, LUFS_RANGE[0] <= I <= LUFS_RANGE[1])
    res['true_peak_dbfs'] = (pk, pk <= -1.0)
    clipped = int(np.sum(np.abs(x) >= 0.999)); res['clipped_samples'] = (clipped, clipped == 0)
    thr = 10 ** (-60 / 20)
    nz = np.nonzero(np.abs(x) > thr)[0]; lead = nz[0] / SR * 1000 if len(nz) else 0; trail = (len(x) - 1 - nz[-1]) / SR * 1000 if len(nz) else 0
    res['edge_silence_ms'] = (round(lead + trail, 1), lead + trail <= 60)   # فجوة صمت عند نقطة الإعادة
    seam = float(abs(x[0] - x[-1])); res['seam_jump'] = (round(seam, 5), seam < 0.01)  # قفزة سعة عند اللفّة
    # نقرة: أكبر فرق بين عينتين متتاليتين حوالين الدرزة مقارنة بالمعتاد
    w = np.concatenate([x[-200:], x[:200]]); jump = float(np.max(np.abs(np.diff(w)))); typ = float(np.percentile(np.abs(np.diff(x)), 99.5))
    res['seam_click_ratio'] = (round(jump / max(typ, 1e-9), 2), jump <= typ * 1.5)
    res['duration_s'] = (round(len(x) / SR, 1), 180 <= len(x) / SR <= 360)
    res['size_mb'] = (round(f.stat().st_size / 1e6, 2), f.stat().st_size <= 2.5e6)
    return res
ALLOWED = {'CC0-1.0', 'CC-BY-4.0', 'CC-BY-3.0', 'PD-recording'}
def legal(t, credits, sw):
    r = {}
    r['license_allowed'] = (t.get('license'), t.get('license') in ALLOWED)
    r['in_CREDITS'] = (t['file'], t['file'] in credits and t['title'] in credits and t['license'] in credits and (t['source'] in credits))
    r['in_sw_cache'] = (t['file'], t['file'] in sw)
    r['source_present'] = (t['source'], bool(t.get('source')) and (t.get('kind') == 'synthesized' or t['source'].startswith('https://')))
    r['attribution_if_by'] = (bool(t.get('attribution')), not t.get('license', '').startswith('CC-BY') or bool(t.get('attribution')))
    r['artist_present'] = (t.get('artist'), bool(t.get('artist')))
    return r
def main():
    bad = 0
    T = json.loads((ROOT / 'audio' / 'tracks.json').read_text(encoding='utf8'))['tracks']
    credits = (ROOT / 'CREDITS.md').read_text(encoding='utf8'); sw = (ROOT / 'sw.js').read_text(encoding='utf8')
    if not (6 <= len(T) <= 8): print('FAIL track count', len(T)); bad += 1
    if 'audio/tracks.json' not in sw: print('FAIL tracks.json not in sw cache'); bad += 1
    files = {p.name for p in (ROOT / 'audio').glob('*.mp3')}; listed = {Path(t['file']).name for t in T}
    for extra in sorted(files - listed): print('FAIL audio file without license entry:', extra); bad += 1
    for t in T:
        f = ROOT / t['file']
        if not f.exists(): print('FAIL missing', f); bad += 1; continue
        res = legal(t, credits, sw)
        if t.get('kind') == 'synthesized' or True: res.update(check(f))
        for k, (v, ok) in res.items():
            print(('PASS ' if ok else 'FAIL ') + '%s %s = %s' % (f.stem, k, v)); bad += (not ok)
    print('MUSIC CHECK', 'FAIL (%d)' % bad if bad else 'ALL PASS', '— أرقام وترخيصات بس، مش بديل الاستماع على موبايل')
    return bad
if __name__ == '__main__': sys.exit(1 if main() else 0)
