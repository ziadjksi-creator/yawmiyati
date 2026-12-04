# Generates original calm piano pieces (3-5.5 min). No samples, recordings or third-party material. Output dedicated CC0.
# Run: python3 tools/make_music.py   (needs numpy, scipy, ffmpeg). Writes audio/pianoN.mp3 + audio/tracks.json + CREDITS.md block.
import numpy as np, subprocess, json, re, sys
from pathlib import Path
from scipy.signal import fftconvolve
ROOT = Path(__file__).resolve().parent.parent
SR = 32000
TARGET_LUFS = -21.5
def midi(n): return 440 * 2 ** ((n - 69) / 12)
class R:
    def __init__(s, seed): s.r = np.random.default_rng(seed)
    def note(s, n, dur, vel=0.5):
        f = midi(n); t = np.arange(int(SR * dur)) / SR; y = np.zeros_like(t)
        for k in range(1, 10):
            fk = f * k * np.sqrt(1 + 0.00035 * k * k)
            if fk > 7500: break
            amp = vel / k ** 1.25 * (1 if k < 5 else 0.55)
            y += amp * np.sin(2 * np.pi * fk * t + s.r.uniform(0, 6.28)) * np.exp(-t * (0.9 + 0.5 * k) * (1.5 if n > 74 else 1))
        y *= np.minimum(1, t / 0.007) * np.exp(-t * 0.16)
        y += 0.018 * vel * s.r.standard_normal(len(t)) * np.exp(-t * 70)
        return y
def render(name, prog, bpm, target_s, seed, scale, title):
    g = R(seed); beat = 60 / bpm; bar = 4 * beat
    bars = int(round(target_s / bar)); total = bars * bar
    out = np.zeros(int((total + 8) * SR))
    def put(y, at, v=1.0):
        i = int(max(0, at) * SR); out[i:i + len(y)] += (y * v)[:max(0, len(out) - i)]
    for b in range(bars):
        root, q = prog[b % len(prog)]; sec = (b // 8) % 3          # A: arpeggio, B: warm chords + melody, C: sparse high
        third = 3 if q == 'm' else 4; ch = [root, root + third, root + 7, root + 12, root + 12 + third]
        t0 = b * bar; jit = lambda: g.r.uniform(-0.012, 0.012); vj = lambda: g.r.uniform(0.85, 1.1)
        put(g.note(root - 12, bar, 0.50), t0, vj()); put(g.note(root - 24, bar, 0.28), t0, 1)
        if sec == 0:
            for j, n in enumerate([ch[0], ch[2], ch[3], ch[4], ch[3], ch[2], ch[3], ch[2]]): put(g.note(n, 3.2, 0.30), t0 + j * beat / 2 + jit(), vj())
        elif sec == 1:
            for j in (0, 2): [put(g.note(n, 3.6, 0.26), t0 + j * beat + jit(), vj()) for n in (ch[1], ch[2], ch[3])]
        else:
            put(g.note(ch[2], 3.5, 0.22), t0 + 0.5 * beat, vj())
        for m in range(g.r.integers(1, 3) if sec != 2 else 2):
            sc = [root + 12 + s for s in scale]; n = sc[g.r.integers(0, len(sc))]
            put(g.note(n, 4.0, 0.42), t0 + (g.r.integers(0, 3) + m * 1.5 + g.r.choice([0, 0.5])) * beat + jit(), vj())
    L = int(2.4 * SR); ir = g.r.standard_normal(L) * np.exp(-np.arange(L) / (0.6 * SR)); ir[0] = 0
    out = out + fftconvolve(out, ir)[:len(out)] * 0.05
    n = int(total * SR); loop = out[:n].copy(); tail = out[n:n + n]; loop[:len(tail)] += tail[:n]       # wrap tail -> seamless
    f = int(0.01 * SR); loop[:f] *= np.linspace(0, 1, f); loop[-f:] *= np.linspace(1, 0, f)
    loop = loop / np.max(np.abs(loop)) * 0.8
    def lufs(x):
        r = subprocess.run(['ffmpeg', '-nostats', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], input=(x * 32767).astype('<i2').tobytes(), capture_output=True)
        t = r.stderr.decode(errors='ignore'); return float(t[t.rfind('I:') + 2:].split('LUFS')[0])
    loop = loop * 10 ** ((TARGET_LUFS - lufs(loop)) / 20); assert np.max(np.abs(loop)) < 0.89
    fn = ROOT / 'audio' / (name + '.mp3')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '40k', str(fn)], input=(loop * 32767).astype('<i2').tobytes(), check=True)
    return {'file': 'audio/' + name + '.mp3', 'title': title, 'artist': 'يومياتي — توليف أصلي (برنامج tools/make_music.py)', 'kind': 'synthesized',
            'source': 'tools/make_music.py (في الريبو)', 'license': 'CC0-1.0', 'attribution': '', 'duration': round(len(loop) / SR, 1)}
TR = [
 ('piano1', [(60,'M'),(57,'m'),(65,'M'),(67,'M')], 60, 240, 11, [0,2,4,7,9], 'هدوء الصباح (Do ماجور)'),
 ('piano2', [(57,'m'),(53,'M'),(60,'M'),(55,'M')], 56, 270, 22, [0,3,5,7,10], 'مطر خفيف (La مينور)'),
 ('piano3', [(62,'M'),(59,'m'),(67,'M'),(64,'m')], 64, 215, 33, [0,2,4,7,9], 'شاي بعد الشغل (Re ماجور)'),
 ('piano4', [(65,'M'),(62,'m'),(70,'M'),(60,'M')], 54, 300, 44, [0,2,4,7,9], 'ضوء الغروب (Fa ماجور)'),
 ('piano5', [(64,'m'),(60,'M'),(67,'M'),(62,'M')], 58, 330, 55, [0,3,5,7,10], 'ليل ساكت (Mi مينور)'),
 ('piano6', [(67,'M'),(64,'m'),(60,'M'),(62,'M')], 62, 200, 66, [0,2,4,7,9], 'مشوار هادي (Sol ماجور)'),
 ('piano7', [(55,'m'),(63,'M'),(58,'M'),(62,'M')], 52, 280, 77, [0,3,5,7,10], 'تركيز عميق (Sol مينور)'),
]
if __name__ == '__main__':
    tracks = []
    for a in TR: tracks.append(render(*a)); print(a[0], tracks[-1]['duration'])
    (ROOT / 'audio' / 'tracks.json').write_text(json.dumps({'tracks': tracks}, ensure_ascii=False, indent=1), encoding='utf8')
    import subprocess as _s; _s.run([sys.executable, str(ROOT / 'tools' / 'gen_credits.py')], check=True)
