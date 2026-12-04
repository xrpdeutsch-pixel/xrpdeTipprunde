"""Synthesises all sound effects from scratch (no samples -> no licensing issues).
Run:  python3 scripts/gen_sfx.py
"""
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
rng = np.random.default_rng(3)
OUT = "public/audio/sfx/"

def t_(d): return np.arange(int(round(SR * d))) / SR
def noise(d): return rng.standard_normal(int(round(SR * d)))
def bp(x, lo, hi, order=2): return signal.sosfilt(signal.butter(order, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def lp(x, f, order=2): return signal.sosfilt(signal.butter(order, f, 'lowpass', fs=SR, output='sos'), x)
def hp(x, f, order=2): return signal.sosfilt(signal.butter(order, f, 'highpass', fs=SR, output='sos'), x)

def reverb(x, dur=1.8, wet=0.35, lpf=4000):
    ir = noise(dur) * np.exp(-t_(dur) * 4.2 / dur * 2.2)
    ir = lp(ir, lpf)
    ir /= np.abs(ir).sum() ** 0.5 * 6
    y = signal.fftconvolve(x, ir)[: len(x) + len(ir) - 1]
    xx = np.pad(x, (0, len(y) - len(x)))
    return xx * (1 - wet) + y * wet * 3

def stereo(x, width=0.15, pan=0.0):
    d = int(SR * 0.011)
    r = np.pad(x, (d, 0))[: len(x)]
    l_ = x * (1 - max(0, pan)) ; r_ = (x * (1 - width) + r * width) * (1 + min(0, pan))
    return np.stack([l_, r_], 1)

def save(name, x, peak_db=-1.0):
    if x.ndim == 1: x = stereo(x)
    fade = int(SR * 0.01)
    x[-fade:] *= np.linspace(1, 0, fade)[:, None]
    x = x / (np.abs(x).max() + 1e-9) * 10 ** (peak_db / 20)
    wavfile.write(OUT + name, SR, (x * 32767).astype(np.int16))
    print(name, f"{len(x)/SR:.2f}s")

def env(d, a, r, curve=2.0):
    t = t_(d); e = np.minimum(1, t / max(a, 1e-4)) * np.clip(1 - (t - a) / max(r, 1e-4), 0, 1) ** curve
    return e

# ---- whoosh -----------------------------------------------------------
def whoosh(d=1.0, lo=250, hi=3000, peak=0.55):
    t = t_(d); n = noise(d)
    bands = np.geomspace(lo, hi, 7)
    pos = np.clip(1 - np.abs(t / d - peak) / max(peak, 1 - peak), 0, 1)
    y = np.zeros_like(t)
    for i, f in enumerate(bands):
        g = np.exp(-((pos * (len(bands) - 1) - i) ** 2) / 1.5)
        y += bp(n, f * 0.7, min(f * 1.4, SR / 2 - 100)) * g
    e = np.where(t < d * peak, (t / (d * peak)) ** 2.2, np.exp(-(t - d * peak) / (d * 0.18)))
    y *= e
    l = y * np.linspace(1.2, 0.4, len(y)); r = y * np.linspace(0.4, 1.2, len(y))
    return np.stack([l, r], 1)

save("whoosh.wav", whoosh(0.9))
save("whoosh_big.wav", reverb(whoosh(1.6, 120, 2500, 0.6)[:, 0], 1.5, 0.3)[:, None].repeat(2, 1) * 1.0)

# ---- impact (country arrival) ------------------------------------------
def impact(d=1.6, f0=95, f1=38, sub=1.0, click=0.6):
    t = t_(d)
    f = f1 + (f0 - f1) * np.exp(-t * 9)
    ph = 2 * np.pi * np.cumsum(f) / SR
    boom = np.sin(ph) * np.exp(-t * 3.2) * sub
    thump = np.sin(2 * np.pi * 170 * t) * np.exp(-t * 22) * 0.6
    cl = hp(noise(d), 2500) * np.exp(-t * 90) * click
    body = lp(noise(d), 900) * np.exp(-t * 14) * 0.5
    return boom + thump + cl + body

save("impact.wav", reverb(impact(), 1.2, 0.25))

# ---- title stamp: braam + slam + long tail ------------------------------
def braam(d=3.2, f=55):
    t = t_(d)
    y = np.zeros_like(t)
    for k, det in enumerate([-0.6, 0, 0.5, 0.9]):
        for h in (1, 2, 3):
            y += signal.sawtooth(2 * np.pi * f * h * (1 + det / 100) * t) / h
    y = lp(y, 900, 4)
    e = np.minimum(1, t / 0.04) * np.exp(-t * 1.3)
    return y * e * 0.25

hit = impact(3.2, 120, 34, 1.4, 1.0) + braam() + np.pad(lp(noise(0.12), 700) * np.exp(-t_(0.12) * 30) * 1.5, (0, int(SR * 3.08)))
save("title_hit.wav", reverb(hit, 2.6, 0.38, 3000))
save("stamp_hit.wav", reverb(impact(2.0, 140, 45, 0.9, 1.2) + np.pad(lp(noise(0.09), 1200) * np.exp(-t_(0.09) * 35) * 2, (0, int(SR * 1.91))), 1.6, 0.3))

# ---- riser -------------------------------------------------------------
d = 2.2; t = t_(d)
sweep = np.sin(2 * np.pi * np.cumsum(200 * (6 ** (t / d))) / SR) * 0.3
sweep2 = np.sin(2 * np.pi * np.cumsum(300 * (6 ** (t / d))) / SR) * 0.15
ris = (hp(noise(d), 1500) * 0.6 + sweep + sweep2) * (t / d) ** 2.6
save("riser.wav", reverb(ris, 0.8, 0.2))

# ---- paper unfold --------------------------------------------------------
d = 1.7; t = t_(d); y = np.zeros_like(t)
dens = 0.25 + np.exp(-((t - 0.35) ** 2) / 0.02) + 0.8 * np.exp(-((t - 1.05) ** 2) / 0.03)
pos = 0
while pos < len(t) - 2000:
    L = int(SR * rng.uniform(0.002, 0.018))
    burst = hp(noise(L / SR), rng.uniform(1500, 4000)) * np.hanning(L) * rng.uniform(0.2, 1)
    y[pos:pos + L] += burst
    pos += int(SR * rng.exponential(0.012) / dens[pos])
flap = lp(noise(d), 300) * (np.exp(-((t - 0.55) ** 2) / 0.004) + np.exp(-((t - 1.3) ** 2) / 0.004)) * 3
save("paper_unfold.wav", reverb(y + flap, 0.6, 0.15))

# ---- compass ratchet -----------------------------------------------------
d = 2.6; t = t_(d); y = np.zeros_like(t)
tt = 0.0; iv = 0.03
while tt < d - 0.05:
    i = int(tt * SR); L = int(SR * 0.025)
    tk = t_(0.025)
    f = rng.uniform(3200, 4200)
    y[i:i + L] += (np.sin(2 * np.pi * f * tk) * 0.6 + hp(noise(0.025), 5000) * 0.4) * np.exp(-tk * 260)
    iv *= 1.07; tt += iv
save("compass.wav", reverb(y, 0.5, 0.2, 8000), -6)

# ---- pen scratch (route drawing) -----------------------------------------
def scratch(d=3.0, rate=9):
    t = t_(d)
    am = 0.55 + 0.45 * np.sin(2 * np.pi * rate * t + np.sin(2 * np.pi * 1.3 * t) * 2) ** 2
    jitter = lp(np.abs(noise(d)), 40) * 2
    return bp(noise(d), 1800, 7000) * am * (0.6 + jitter) * env(d, 0.05, d - 0.05, 0.6)
save("pen_scratch.wav", scratch(), -4)
save("pencil_soft.wav", lp(scratch(2.0, 6), 4000), -8)

# ---- brush swish (red X) -------------------------------------------------
def swish(d=0.3):
    t = t_(d)
    return bp(noise(d), 700, 5000) * np.sin(np.pi * t / d) ** 1.5
x = np.concatenate([swish(0.18), np.zeros(int(SR * 0.08)), swish(0.18)])
save("brush_x.wav", reverb(x, 0.3, 0.12))

# ---- vintage propeller plane --------------------------------------------
d = 14; t = t_(d)
f = 72 * (1 + 0.02 * np.sin(2 * np.pi * 0.21 * t))
ph = 2 * np.pi * np.cumsum(f) / SR
eng = sum(np.sin(ph * h) / h ** 1.2 for h in range(1, 9))
prop = 0.55 + 0.45 * np.sin(2 * np.pi * 24 * t) ** 2
y = lp(eng * prop, 1400) + lp(noise(d), 500) * 0.35 * prop
y *= np.minimum(1, t / 1.2) * np.minimum(1, (d - t) / 1.5)
save("plane.wav", y, -3)

# ---- outro swell + final boom ---------------------------------------------
d = 1.4; t = t_(d)
sw = hp(noise(d), 3000) * (t / d) ** 3 * 0.8
rev = np.concatenate([sw, impact(1.8, 80, 30, 1.2, 0.3)])
save("outro.wav", reverb(rev, 1.4, 0.3))
