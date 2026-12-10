#!/usr/bin/env python3
"""Sound design taken from the reference itself.

1) analyse:  python3 ref_sounds.py analyse ref.mp4
   Prints the sound groups that are separated by silence, then a 0.1 s low/mid/high
   profile inside each group so you can split risers, chimes, clicks, booms, ticks.
2) build:    python3 ref_sounds.py build ref.mp4 cues.json out.wav DURATION
   cues.json = {"slices": {"name": [start, end], ...},
                "ticks":  [t, t, ...],              # optional single-tick centres
                "cues":   [["name", time, gain, "start"|"end"], ...]}
   "end" means the slice ENDS at `time` (use it for risers that must land on a hit).
   Slices are copied sample-exact, only 3 ms / 10 ms edge fades. Nothing is synthesised.
"""
import json, subprocess, sys, tempfile, os
import numpy as np, soundfile as sf

def load(path):
    tmp = tempfile.mktemp(suffix='.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', path, '-vn', '-c:a', 'pcm_s24le', tmp], check=True)
    x, sr = sf.read(tmp, always_2d=True); os.remove(tmp)
    if x.shape[1] == 1: x = np.repeat(x, 2, 1)
    return x[:, :2], sr

def analyse(path):
    x, sr = load(path); m = np.abs(x).max(1); hop = int(.005 * sr)
    r = np.array([m[i:i + hop].max() for i in range(0, len(m), hop)]); on = 20 * np.log10(r + 1e-12) > -75
    segs, i = [], 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and (on[j] or on[j:j + 12].any()): j += 1
            segs.append((i * hop / sr, j * hop / sr)); i = j
        else: i += 1
    mono = x.mean(1)
    for a, b in segs:
        print(f"\n== group {a:.3f}-{b:.3f} ({b-a:.2f}s)")
        for t in np.arange(a, b, 0.1):
            seg = mono[int(t * sr):int((t + .1) * sr)]
            if len(seg) < 64: continue
            X = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))); f = np.fft.rfftfreq(len(seg), 1 / sr)
            db = lambda sel: 20 * np.log10(X[sel].sum() + 1e-9)
            print(f"{t:6.2f} rms{20*np.log10(np.sqrt((seg**2).mean())+1e-9):6.1f}  low{db(f<150):5.0f} mid{db((f>200)&(f<1500)):5.0f} high{db(f>3000):5.0f}")

def build(path, cues_path, out_path, dur):
    x, sr = load(path); C = json.load(open(cues_path, encoding='utf-8'))
    def cut(a, b, fi=.003, fo=.01):
        y = x[int(a * sr):int(b * sr)].copy(); n = len(y)
        y[:int(fi * sr)] *= np.linspace(0, 1, int(fi * sr))[:, None]; y[n - int(fo * sr):] *= np.linspace(1, 0, int(fo * sr))[:, None]; return y
    lib = {k: cut(*v) for k, v in C['slices'].items()}
    for k, t in enumerate(C.get('ticks', [])): lib[f'tick{k}'] = cut(t - .004, t + .042)
    out = np.zeros((int(float(dur) * sr), 2))
    for name, t, g, anchor in C['cues']:
        y = lib[name]; t = t - len(y) / sr if anchor == 'end' else t
        if t < 0: y = y[int(-t * sr):]; t = 0
        i = int(t * sr); n = min(len(y), len(out) - i); out[i:i + n] += y[:n] * g
    pk = np.abs(out).max(); print(f"peak {20*np.log10(pk):.1f} dBFS")
    if pk > .97: out *= .97 / pk
    sf.write(out_path, out.astype(np.float32), sr, subtype='PCM_24')

if __name__ == '__main__':
    if sys.argv[1] == 'analyse': analyse(sys.argv[2])
    else: build(*sys.argv[2:6])
