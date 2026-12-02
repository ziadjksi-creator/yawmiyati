#!/usr/bin/env python3
"""فحص آلي لملفات الموسيقى (audio/calm*.mp3): الجهارة، القطع (clipping)، وفجوة/نقرة الـ loop.
ده فحص أرقام فقط — مش بديل إنك تسمعها بودنك على موبايل. Run: python3 tools/music_check.py"""
import subprocess, sys, re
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
    res['duration_s'] = (round(len(x) / SR, 1), 20 <= len(x) / SR <= 120)
    return res
def main():
    bad = 0
    for i in range(1, 5):
        f = ROOT / 'audio' / ('calm%d.mp3' % i)
        if not f.exists(): print('FAIL missing', f); bad += 1; continue
        for k, (v, ok) in check(f).items():
            print(('PASS ' if ok else 'FAIL ') + 'calm%d %s = %s' % (i, k, v)); bad += (not ok)
    print('MUSIC CHECK', 'FAIL (%d)' % bad if bad else 'ALL PASS', '— أرقام فقط، مش بديل الاستماع على موبايل')
    return bad
if __name__ == '__main__': sys.exit(1 if main() else 0)
