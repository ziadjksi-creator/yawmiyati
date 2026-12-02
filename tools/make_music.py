# Generates original calm piano loops (no samples, no third-party material). Output dedicated CC0.
import numpy as np, subprocess, sys
from scipy.signal import fftconvolve
SR = 32000
TARGET_LUFS = -21.5   # هدف الجهارة المتكاملة (المطلوب تقريبًا -20..-23)
rng = np.random.default_rng(7)
def midi(n): return 440 * 2 ** ((n - 69) / 12)
def note(n, dur, vel=0.5):
    f = midi(n); t = np.arange(int(SR * dur)) / SR
    y = np.zeros_like(t)
    for k in range(1, 9):
        fk = f * k * np.sqrt(1 + 0.0004 * k * k)
        if fk > 7000: break
        amp = vel / k ** 1.3 * (1 if k < 5 else 0.6)
        y += amp * np.sin(2 * np.pi * fk * t + rng.uniform(0, 6.28)) * np.exp(-t * (1.1 + 0.55 * k) * (1.6 if n > 72 else 1))
    env = np.minimum(1, t / 0.006) * np.exp(-t * 0.18)
    y = y * env
    y += 0.02 * vel * rng.standard_normal(len(t)) * np.exp(-t * 60)  # hammer
    return y
def render(prog, bpm, bars, seed, melody_scale, name):
    global rng; rng = np.random.default_rng(seed)
    beat = 60 / bpm; total = bars * 4 * beat
    out = np.zeros(int((total + 6) * SR))
    def put(y, at):
        i = int(at * SR); out[i:i + len(y)] += y[:len(out) - i]
    for b in range(bars):
        root, quality = prog[b % len(prog)]
        ch = [root, root + (3 if quality == 'm' else 4), root + 7, root + 12, root + (15 if quality == 'm' else 16)]
        t0 = b * 4 * beat
        put(note(root - 12, 4 * beat, 0.55), t0)                      # bass
        for j, n in enumerate([ch[0], ch[2], ch[3], ch[4], ch[3], ch[2], ch[1] + 12 if False else ch[3], ch[2]]):
            put(note(n, 3.0, 0.32), t0 + j * beat / 2)                  # arpeggio
        k = rng.integers(1, 4)                                           # sparse melody
        pos = rng.integers(0, 3)
        for m in range(k):
            sc = [root + 12 + s for s in melody_scale]
            n = sc[rng.integers(0, len(sc))]
            put(note(n, 3.5, 0.45), t0 + (pos + m * 1.5 + rng.choice([0, 0.5])) * beat)
    # reverb
    L = int(1.8 * SR); ir = rng.standard_normal(L) * np.exp(-np.arange(L) / (0.45 * SR)); ir[0] = 0
    wet = fftconvolve(out, ir)[:len(out)] * 0.045
    out = out + wet
    n = int(total * SR); tail = out[n:]; loop = out[:n].copy(); loop[:len(tail)] += tail[:n]   # wrap tail → seamless loop
    fade = int(0.01 * SR); loop[:fade] *= np.linspace(0, 1, fade); loop[-fade:] *= np.linspace(1, 0, fade)
    loop = loop / np.max(np.abs(loop)) * 0.8
    # ضبط الجهارة على هدف LUFS (تقريبي من ebur128) بدل peak ثابت؛ والـ peak يفضل أقل من -1 dBFS
    def lufs(x):
        r = subprocess.run(['ffmpeg', '-nostats', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], input=(x * 32767).astype('<i2').tobytes(), capture_output=True)
        txt = r.stderr.decode(errors='ignore'); i = txt.rfind('I:'); return float(txt[i + 2:].split('LUFS')[0])
    gain = 10 ** ((TARGET_LUFS - lufs(loop)) / 20); loop = loop * gain
    assert np.max(np.abs(loop)) < 0.89, 'peak too high after loudness normalisation'
    pcm = (loop * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '40k', 'audio/' + name + '.mp3'], input=pcm, check=True)
P = lambda r: r
TR = [
 ('calm1', [(60,'M'),(57,'m'),(65,'M'),(67,'M')], 64, 16, 11, [0,2,4,7,9]),   # C Am F G
 ('calm2', [(57,'m'),(53,'M'),(60,'M'),(55,'M')], 60, 16, 22, [0,3,5,7,10]),  # Am F C G
 ('calm3', [(62,'M'),(59,'m'),(67,'M'),(64,'m')], 68, 16, 33, [0,2,4,7,9]),   # D Bm G Em
 ('calm4', [(65,'M'),(62,'m'),(70,'M'),(60,'M')], 58, 14, 44, [0,2,4,7,9]),   # F Dm Bb C
]
for name, prog, bpm, bars, seed, sc in TR:
    render(prog, bpm, bars, seed, sc, name); print(name)
