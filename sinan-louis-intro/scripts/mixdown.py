"""Mixes music + sound effects exactly like the video does (for quick audio previews).
node scripts/mixdown.mjs && node out/_cues.mjs > out/cues.json && python3 scripts/mixdown.py universal"""
import json, sys
import numpy as np
from scipy.io import wavfile
SR = 48000
v = sys.argv[1]
c = json.load(open('out/cues.json'))[v]
n = int(c['end'] / 30 * SR)
out = np.zeros((n, 2))
def load(p):
    sr, x = wavfile.read(p); x = x.astype(float) / 32768
    return x if x.ndim == 2 else np.stack([x, x], 1)
if c['music']:
    m = load('public/' + c['music'])[:n]
    duck = np.interp(np.arange(len(m)) / SR * 30, np.arange(len(c['duck'])), c['duck'])
    out[:len(m)] += m * c['musicVolume'] * duck[:, None]
for q in c.get('vo', []):
    x = load('public/' + q['file']); i = int(q['from'] / 30 * SR); x = x[: n - i]
    out[i:i + len(x)] += x * c['voVolume']
for q in c['cues']:
    x = load('public/audio/sfx/' + q['file'])
    if q.get('dur'):
        L = int(q['dur'] / 30 * SR); x = x[:L].copy()
        if q.get('fadeOut'):
            f = int(q['fadeOut'] / 30 * SR); env = np.clip((L - np.arange(len(x))) / f, 0, 1); x *= env[:, None]
    i = int(q['from'] / 30 * SR); x = x[: n - i]
    out[i:i + len(x)] += x * q['vol'] * c['sfxVolume']
pk = np.abs(out).max(); print('peak', pk)
if pk > 1: out /= pk
wavfile.write(f'out/mix-{v}.wav', SR, (out * 32767).astype(np.int16))
