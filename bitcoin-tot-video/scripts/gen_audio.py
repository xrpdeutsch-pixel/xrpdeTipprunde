"""Synthesised soundtrack (music + sound design) for BitcoinIstTot.

100 % generated here with numpy/scipy -> no licence issues.
Timing comes from scripts/cues.json (node scripts/dump-cues.mjs), so the sound
stays in sync when pacing or eras change. Output: public/audio/soundtrack.wav
"""
import json, os
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cues = json.load(open(os.path.join(ROOT, 'scripts', 'cues.json')))
DUR = cues['duration'] + 0.2
N = int(DUR * SR)
rng = np.random.default_rng(7)

L = np.zeros(N); R = np.zeros(N)          # dry music bus
FX = np.zeros((2, N))                     # sfx bus
VERB = np.zeros(N)                        # reverb send (mono)

BPM = 100.0
BEAT = 60.0 / BPM

def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)
def tt(n): return np.arange(n) / SR

def lp(x, fc, order=2):
    if np.ndim(fc):  # time-varying cutoff: crossfade between two fixed filters
        lo, hi = float(np.min(fc)), float(np.max(fc))
        if hi - lo < 1: return lp(x, lo, order)
        w = (np.log(fc) - np.log(lo)) / (np.log(hi) - np.log(lo))
        return lp(x, lo, order) * (1 - w) + lp(x, hi, order) * w
    b, a = signal.butter(order, min(fc, SR * 0.45) / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, fc, order=2):
    b, a = signal.butter(order, fc / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def bp(x, f1, f2):
    b, a = signal.butter(2, [f1 / (SR / 2), f2 / (SR / 2)], 'band'); return signal.lfilter(b, a, x)

def env(n, a=0.005, r=0.1, hold=None):
    t = tt(n); d = n / SR
    e = np.minimum(1, t / max(a, 1e-4))
    rel_start = d - r if hold is None else hold
    e *= np.where(t > rel_start, np.clip(1 - (t - rel_start) / max(r, 1e-4), 0, 1), 1)
    return e

def add(buf_l, buf_r, x, t0, gain=1.0, pan=0.0, send=0.0):
    i = int(t0 * SR)
    if i >= N: return
    if i < 0: x = x[-i:]; i = 0
    x = x[: N - i]
    gl = gain * np.sqrt(0.5 * (1 - pan)); gr = gain * np.sqrt(0.5 * (1 + pan))
    buf_l[i:i + len(x)] += x * gl; buf_r[i:i + len(x)] += x * gr
    if send: VERB[i:i + len(x)] += x * gain * send

def music(x, t0, **k): add(L, R, x, t0, **k)
def sfx(x, t0, **k): add(FX[0], FX[1], x, t0, **k)

def supersaw(f, n, voices=5, det=0.012):
    t = tt(n); out = np.zeros(n)
    for v in range(voices):
        d = 1 + det * (v - (voices - 1) / 2) / ((voices - 1) / 2)
        out += signal.sawtooth(2 * np.pi * f * d * t + rng.uniform(0, 6.28))
    return out / voices

# ------------------------------------------------------------------ instruments
def kick(gain=1.0):
    n = int(0.5 * SR); t = tt(n)
    f = 45 + 110 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * 6.5) + 0.3 * np.sin(ph) ** 3 * np.exp(-t * 14)
    click = lp(rng.standard_normal(n), 4000) * np.exp(-t * 200) * 0.4
    return np.tanh((x + click) * 1.6) * gain

def snare_clap():
    n = int(0.35 * SR); t = tt(n)
    noise = bp(rng.standard_normal(n), 900, 7000)
    e = np.exp(-t * 18) + 0.6 * np.exp(-((t - 0.012) % 0.011) * 300) * (t < 0.035)
    body = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.5
    return (noise * e * 0.7 + body)

def hat(open_=False):
    n = int((0.25 if open_ else 0.06) * SR); t = tt(n)
    return hp(rng.standard_normal(n), 8000) * np.exp(-t * (14 if open_ else 70)) * 0.5

def bass_note(m, dur, bright=900):
    n = int(dur * SR); t = tt(n)
    f = mtof(m)
    x = signal.sawtooth(2 * np.pi * f * t) * 0.6 + np.sin(2 * np.pi * f / 2 * t) * 0.7
    x = lp(x, bright * (0.35 + 0.65 * np.exp(-t * 9)))
    return np.tanh(x * 1.5) * env(n, 0.004, 0.05)

def pad_chord(notes, dur, cutoff=2200, att=0.4, rel=0.6):
    n = int(dur * SR); x = np.zeros(n)
    for m in notes: x += supersaw(mtof(m), n)
    x = lp(x / len(notes), cutoff, 2)
    return x * env(n, att, rel)

def pluck(m, dur=0.22, bright=5000):
    n = int(dur * SR); t = tt(n)
    f = mtof(m)
    x = (signal.square(2 * np.pi * f * t, 0.3) * 0.5 + signal.sawtooth(2 * np.pi * f * 1.004 * t) * 0.5)
    x = lp(x, bright * np.exp(-t * 10) + 300)
    return x * np.exp(-t * 11) * env(n, 0.002, 0.03)

# ------------------------------------------------------------------ sfx
def boom(len_=2.6):
    n = int(len_ * SR); t = tt(n)
    f = 28 + 70 * np.exp(-t * 6)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6)
    crack = lp(rng.standard_normal(n), 2500) * np.exp(-t * 9) * 0.8
    tail = lp(rng.standard_normal(n), 400) * np.exp(-t * 2.2) * 0.5
    return np.tanh((sub * 1.3 + crack + tail) * 1.4)

def reverse_swell(len_=1.2, bright=6000):
    n = int(len_ * SR); t = tt(n)
    x = lp(rng.standard_normal(n), bright) * (t / len_) ** 3
    x += supersaw(mtof(57), n) * (t / len_) ** 4 * 0.5
    return x * np.clip((len_ - t) / 0.02, 0, 1)

def riser(len_=2.0, f0=200, f1=2400):
    n = int(len_ * SR); t = tt(n); u = t / len_
    f = f0 * (f1 / f0) ** u
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 + bp(rng.standard_normal(n), 800, 9000) * 0.5 * u
    return x * u ** 2 * np.clip((len_ - t) / 0.03, 0, 1)

def downlifter(len_=2.2):
    n = int(len_ * SR); t = tt(n); u = t / len_
    f = 900 * (40 / 900) ** u
    x = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * 0.5
    x = lp(x, 3000 * (1 - u) + 200) + lp(rng.standard_normal(n), 3000 * (1 - u) + 200) * 0.3
    return x * env(n, 0.02, 0.4) * (1 - u * 0.5)

def alert():
    """News 'breaking' sting: two fast tones + bright hit."""
    out = []
    for i, m in enumerate([88, 81, 88]):
        n = int(0.11 * SR); t = tt(n)
        tone = (np.sin(2 * np.pi * mtof(m) * t) + 0.3 * np.sin(2 * np.pi * mtof(m) * 2 * t)) * np.exp(-t * 14)
        out.append(tone)
    x = np.concatenate(out)
    return x * 0.6

def stamp():
    n = int(0.9 * SR); t = tt(n)
    thud = np.sin(2 * np.pi * (60 + 120 * np.exp(-t * 40)) * t) * np.exp(-t * 12)
    slap = bp(rng.standard_normal(n), 300, 5000) * np.exp(-t * 40)
    return np.tanh((thud * 1.4 + slap * 0.9) * 1.6)

def ticks(len_, rate0=10, rate1=34, m0=84, m1=100):
    n = int(len_ * SR); x = np.zeros(n)
    t = 0.0; k = 0
    while t < len_:
        u = t / len_
        m = m0 + (m1 - m0) * u
        tn = int(0.03 * SR); tc = tt(tn)
        c = np.sin(2 * np.pi * mtof(m) * tc) * np.exp(-tc * 120)
        i = int(t * SR); seg = c[: n - i]; x[i:i + len(seg)] += seg
        t += 1 / (rate0 + (rate1 - rate0) * u ** 1.5); k += 1
    return x * 0.35

def glitch(len_=0.35):
    n = int(len_ * SR); t = tt(n)
    x = signal.square(2 * np.pi * 110 * t) * (rng.random(n) > 0.4)
    x = x * np.repeat(rng.random(n // 400 + 1) > 0.5, 400)[:n]
    return lp(x, 4000) * env(n, 0.002, 0.08) * 0.5

def whoosh(len_=0.8):
    n = int(len_ * SR); t = tt(n); u = t / len_
    x = rng.standard_normal(n); out = np.zeros(n)
    for a, b in [(0, 0.5), (0.5, 1)]:
        pass
    x = bp(x, 300, 6000)
    return x * np.sin(np.pi * u) ** 2 * 0.6

def heartbeat():
    n = int(0.6 * SR); t = tt(n)
    def thump(d): return np.sin(2 * np.pi * 50 * (t - d)) * np.exp(-np.clip(t - d, 0, None) * 18) * (t >= d)
    return np.tanh((thump(0) + 0.7 * thump(0.22)) * 2)

def shimmer(len_=3.0, notes=(81, 88, 93, 96)):
    n = int(len_ * SR); t = tt(n); x = np.zeros(n)
    for i, m in enumerate(notes):
        x += np.sin(2 * np.pi * mtof(m) * t + i) * (0.5 + 0.5 * np.sin(2 * np.pi * (0.7 + i * 0.37) * t))
    return x / len(notes) * env(n, 0.8, 1.2)

# ------------------------------------------------------------------ arrangement
CRASH_PROG = [45, 45, 44, 43]           # A A G# G  (descending, ominous)
RALLY_PROG = [(57, [57, 60, 64]), (53, [53, 57, 60, 65]), (48, [48, 55, 60, 64]), (55, [55, 59, 62, 67])]  # Am F C G
ARP = [0, 7, 12, 16, 19, 24, 19, 12]

def grid(t0, t1, step):
    k = np.ceil(t0 / step - 1e-6)
    out = []
    while k * step < t1 - 1e-6:
        out.append(k * step); k += 1
    return out

def crash_section(t0, t1, intensity=1.0):
    d = t1 - t0
    # dark pad Am(add9) -> sliding down
    music(pad_chord([57, 60, 64, 71], d + 0.4, cutoff=1400, att=0.25, rel=0.5), t0, gain=0.22, send=0.5)
    # ominous low drone dropping a semitone
    n = int((d + 0.3) * SR); t = tt(n)
    f = mtof(33) * 2 ** (-np.clip(t / d, 0, 1) * 2 / 12)
    drone = np.tanh(signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * 2) * env(n, 0.1, 0.3)
    music(lp(drone, 500), t0, gain=0.08)
    # 8th bass pulse
    for i, tb in enumerate(grid(t0, t1, BEAT / 2)):
        m = CRASH_PROG[int((tb - t0) / (BEAT * 2)) % 4]
        music(bass_note(m, BEAT / 2 * 0.9, 700), tb, gain=0.36 * intensity)
    # half-time kick + 16th hats
    for tb in grid(t0, t1, BEAT * 2):
        music(kick(), tb, gain=0.55 * intensity)
    for tb in grid(t0 + BEAT, t1, BEAT * 2):
        music(snare_clap(), tb, gain=0.32 * intensity, send=0.35)
    for i, tb in enumerate(grid(t0, t1, BEAT / 4)):
        music(hat(), tb, gain=(0.22 if i % 2 else 0.12) * intensity, pan=0.3)

def rally_section(t0, t1, tag_end):
    d = t1 - t0
    beats = grid(t0, tag_end, BEAT)
    for tb in beats:
        music(kick(), tb, gain=0.45)
        music(hat(True), tb + BEAT / 2, gain=0.22, pan=-0.2)
    for tb in grid(t0 + BEAT, tag_end, BEAT * 2):
        music(snare_clap(), tb, gain=0.25, send=0.3)
    for i, tb in enumerate(grid(t0, tag_end, BEAT / 4)):
        music(hat(), tb, gain=0.1 + 0.06 * (i % 2), pan=0.35)
    # chords: 1 chord per 2 beats
    cl = BEAT * 2
    for j, tb in enumerate(grid(t0, tag_end, cl)):
        bassm, chord = RALLY_PROG[j % 4]
        music(pad_chord([c + 12 for c in chord], cl + 0.25, cutoff=3200 + 2500 * (tb - t0) / d, att=0.02, rel=0.25), tb, gain=0.17, send=0.45)
        for k, tq in enumerate(grid(tb, min(tb + cl, tag_end), BEAT / 2)):
            music(bass_note(bassm - 12, BEAT / 2 * 0.85, 1400), tq, gain=0.4)
        # rising arp
        lift = int(12 * (tb - t0) / d)
        for k, tq in enumerate(grid(tb, min(tb + cl, tag_end), BEAT / 4)):
            music(pluck(chord[0] + 12 + ARP[k % 8] + lift, 0.2), tq, gain=0.13, pan=0.4 if k % 2 else -0.4, send=0.35)

def hold_section(t0, t1, chord):
    d = t1 - t0
    music(pad_chord([c + 12 for c in chord] + [chord[0] + 24], d + 0.6, cutoff=4000, att=0.02, rel=0.9), t0, gain=0.22, send=0.6)
    music(bass_note(chord[0] - 12, d * 0.9, 1000), t0, gain=0.4)

# intro: glitchy hit + title
music(kick(), 0.05, gain=0.4)
sfx(boom(2.2), 0.05, gain=0.2, send=0.4)
music(pad_chord([45, 52, 57, 60], cues['intro'] + 0.3, cutoff=900, att=0.6, rel=0.4), 0, gain=0.25, send=0.5)
sfx(riser(1.6), cues['intro'] - 1.6, gain=0.2, send=0.3)
sfx(whoosh(0.9), cues['intro'] - 0.7, gain=0.6)

eras = cues['eras']
for i, e in enumerate(eras):
    nxt = eras[i + 1]['start'] if i + 1 < len(eras) else cues['outro']
    sfx(alert(), e['start'] + 0.05, gain=0.22, send=0.25)
    if i > 0:
        sfx(whoosh(0.7), e['start'] - 0.3, gain=0.45)
    # crash
    crash_section(e['start'], e['low'], 0.6)
    sfx(downlifter(e['low'] - e['crashFrom']), e['crashFrom'], gain=0.1)
    sfx(reverse_swell(0.9), e['low'] - 0.9, gain=0.15)
    sfx(boom(), e['low'], gain=0.28, send=0.5)
    music(kick(), e['low'], gain=0.4)
    if e['high']:
        # short breath at the low, then rally
        music(pad_chord([45, 52, 60], e['rallyFrom'] - e['low'] + 0.2, cutoff=800, att=0.02, rel=0.2), e['low'], gain=0.2, send=0.6)
        sfx(riser(e['rallyFrom'] - e['low'] + 0.05, 300, 1200), e['low'], gain=0.2)
        rally_section(e['rallyFrom'], e['high'], e['high'])
        sfx(ticks(e['high'] - e['rallyFrom']), e['rallyFrom'], gain=0.55, pan=0.15)
        sfx(riser(e['high'] - e['rallyFrom'], 300, 3000), e['rallyFrom'], gain=0.18, send=0.2)
        sfx(boom(1.6), e['high'], gain=0.15, send=0.4)
        music(kick(), e['high'], gain=0.5)
        sfx(shimmer(1.8, (76, 81, 85, 88)), e['high'], gain=0.18, send=0.6)
        hold_section(e['high'], nxt, RALLY_PROG[0][1] if i % 2 == 0 else RALLY_PROG[2][1])
        sfx(stamp(), e['stamp'], gain=0.45, send=0.3)
    else:
        # final era: suspense, heartbeat, "???"
        susp = cues['outro'] - e['low']
        music(pad_chord([45, 52, 59, 62, 64], susp + 1.0, cutoff=1500, att=0.4, rel=1.0), e['low'], gain=0.24, send=0.7)
        for k, th in enumerate(grid(e['low'] + 0.5, cues['outro'] + 0.6, 0.85)):
            pass
        sfx(shimmer(susp + 1.5), e['future'], gain=0.22, send=0.8)
        sfx(riser(susp, 200, 3500), e['low'] + 0.2, gain=0.08, send=0.3)
        sfx(stamp(), e['stamp'], gain=0.4, send=0.4)

# outro
o = cues['outro']
sfx(whoosh(1.1), o - 0.1, gain=0.5)
sfx(boom(3.0), cues['hit1'], gain=0.15, send=0.5)
music(kick(), cues['hit1'], gain=0.35)
sfx(reverse_swell(1.0), cues['hit2'] - 1.0, gain=0.25)
sfx(boom(4.0), cues['hit2'], gain=0.3, send=0.7)
music(kick(), cues['hit2'], gain=0.5)
music(pad_chord([45, 52, 57, 59, 64, 71], DUR - o - 2, cutoff=2600, att=0.05, rel=2.2), cues['hit2'], gain=0.3, send=0.8)
sfx(shimmer(DUR - o - 2.2, (81, 83, 88, 95)), cues['hit2'], gain=0.25, send=0.8)

# ------------------------------------------------------------------ mix
def reverb(x, secs=2.6):
    n = int(secs * SR); t = tt(n)
    irl = rng.standard_normal(n) * np.exp(-t * 3.2); irr = rng.standard_normal(n) * np.exp(-t * 3.2)
    irl = lp(irl, 5000); irr = lp(irr, 5000)
    x = hp(x, 200)
    return signal.fftconvolve(x, irl)[:N] * 0.05, signal.fftconvolve(x, irr)[:N] * 0.05

vl, vr = reverb(VERB)
bed = np.stack([L + FX[0] + vl, R + FX[1] + vr])
bed = hp(bed, 25)
bed = np.tanh(bed * 1.1) / np.tanh(1.1)

# ---------------- voice-over: cut, place, balance, duck ----------------
import subprocess
VO = np.zeros(N)
vo_cfg = json.load(open(os.path.join(ROOT, 'src', 'vo.json')))
src = os.path.join(ROOT, 'public', vo_cfg['source'])
if os.path.exists(src) and cues.get('vo'):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    voice = np.frombuffer(raw, dtype=np.float32).astype(float)
    for c in cues['vo']:
        a, b = c['src']
        i0 = max(0, int((a - 0.04) * SR)); i1 = min(len(voice), int((b + 0.12) * SR))
        seg = voice[i0:i1].copy()
        f = int(0.015 * SR); seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
        j = int(c['at'] * SR); seg = seg[: N - j]
        VO[j:j + len(seg)] += seg

def rms_db(x, gate=-50):
    w = int(0.4 * SR); n = len(x) // w
    r = np.sqrt(np.mean(x[: n * w].reshape(n, w) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(r); db = db[db > gate]
    return 10 * np.log10(np.mean(10 ** (db / 10))) if len(db) else -99

has_vo = np.any(VO)
# Fixed loudness targets (same with or without voice):
#   voice -16 dB RMS, music/fx bed -30 dB RMS (14 dB under the voice), extra -6 dB ducking while speaking
VOICE_DB, BED_DB, DUCK_DB = -16, -30, -6
bed *= 10 ** ((BED_DB - rms_db(bed.mean(0))) / 20)
if has_vo:
    VO *= 10 ** ((VOICE_DB - rms_db(VO)) / 20)
    lvl = np.abs(VO)
    w = int(0.05 * SR); lvl = np.convolve(lvl, np.ones(w) / w, 'same')
    act = (lvl > 10 ** (-42 / 20)).astype(float)
    hold = int(0.35 * SR); act = (np.convolve(act, np.ones(hold), 'same') > 0).astype(float)
    sm = int(0.25 * SR); act = np.convolve(act, np.ones(sm) / sm, 'same')
    bed *= 1 - (1 - 10 ** (DUCK_DB / 20)) * act
    VO = hp(VO, 80)

mix = bed + VO[None, :]
fade = np.ones(N); fl = int(0.6 * SR); fade[-fl:] = np.linspace(1, 0, fl)
mix *= fade
# peak safety only (never turns the mix up)
lim = 10 ** (-1 / 20)
mix = np.where(np.abs(mix) > lim * 0.8, np.sign(mix) * (lim * 0.8 + (lim * 0.2) * np.tanh((np.abs(mix) - lim * 0.8) / (lim * 0.2))), mix)
os.makedirs(os.path.join(ROOT, 'public', 'audio'), exist_ok=True)
wavfile.write(os.path.join(ROOT, 'public', 'audio', 'soundtrack.wav'), SR, (mix.T * 32767).astype(np.int16))
print('ok', round(DUR, 2), 's, voice:', bool(has_vo))
