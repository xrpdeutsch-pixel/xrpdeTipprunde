"""Original epic adventure score for the SINAN & LOUIS intro – synthesised from scratch,
cut to the frame-exact timeline (scripts/cues.json). No samples -> fully royalty-free.

  node scripts/dump-timeline.mjs && node out/_tl.mjs > scripts/cues.json
  python3 scripts/gen_music.py
"""
import json
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
FPS = 30
rng = np.random.default_rng(12)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def sec(frame):
    return frame / FPS


def lp(x, f, o=2):
    return signal.sosfilt(signal.butter(o, min(f, SR / 2 - 200), 'lowpass', fs=SR, output='sos'), x)


def hp(x, f, o=2):
    return signal.sosfilt(signal.butter(o, f, 'highpass', fs=SR, output='sos'), x)


def bp(x, lo, hi, o=2):
    return signal.sosfilt(signal.butter(o, [lo, min(hi, SR / 2 - 200)], 'bandpass', fs=SR, output='sos'), x)


def tt(d):
    return np.arange(int(d * SR)) / SR


def adsr(n, a, d, s, r, total):
    t = np.arange(n) / SR
    e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    rel_start = total - r
    e = np.where(t > rel_start, e * np.clip(1 - (t - rel_start) / max(r, 1e-4), 0, 1), e)
    return e


def saw(f, t, phase=0.0):
    x = (f * t + phase) % 1.0
    return 2 * x - 1


class Mix:
    def __init__(self, dur):
        self.n = int(dur * SR) + SR * 6
        self.dry = np.zeros((self.n, 2))
        self.wet = np.zeros((self.n, 2))

    def add(self, x, t0, gain=1.0, pan=0.0, send=0.3):
        i = int(t0 * SR)
        if i < 0:
            x = x[-i:]
            i = 0
        x = x[: max(0, self.n - i)]
        L = np.cos((pan + 1) * np.pi / 4) * np.sqrt(2)
        R = np.sin((pan + 1) * np.pi / 4) * np.sqrt(2)
        self.dry[i:i + len(x), 0] += x * gain * L
        self.dry[i:i + len(x), 1] += x * gain * R
        self.wet[i:i + len(x), 0] += x * gain * L * send
        self.wet[i:i + len(x), 1] += x * gain * R * send

    def render(self, length):
        d = 3.2
        t = tt(d)
        irs = []
        for k in range(2):
            n = rng.standard_normal(len(t)) * np.exp(-t * 2.1)
            n = lp(n, 5500)
            n[: int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))
            irs.append(n / np.sqrt((n ** 2).sum()))
        wet = np.stack([signal.fftconvolve(self.wet[:, k], irs[k])[: self.n] for k in range(2)], 1)
        out = self.dry + wet * 0.9
        out = out[: int(length * SR)]
        # gentle glue + limiter
        out = hp(out.T, 28).T
        out = np.tanh(out / (np.abs(out).max() + 1e-9) * 1.6) / np.tanh(1.6)
        fade = int(0.25 * SR)
        out[-fade:] *= np.linspace(1, 0, fade)[:, None]
        return out * 0.93


# ---------------------------------------------------------------- instruments
def strings_pad(notes, dur, bright=2200, att=0.6, rel=1.2):
    t = tt(dur)
    y = np.zeros_like(t)
    for m in notes:
        f = hz(m)
        vib = 1 + 0.0025 * np.sin(2 * np.pi * 5.2 * t + rng.random() * 6)
        for k in range(5):
            det = 1 + (k - 2) * 0.0035
            y += saw(f * det, t * vib, rng.random())
    y = lp(y, bright, 2) / (len(notes) * 5)
    return y * adsr(len(t), att, 2, 0.85, rel, dur)


def choir(notes, dur, vowel='a', att=0.8, rel=1.5):
    t = tt(dur)
    src = np.zeros_like(t)
    for m in notes:
        f = hz(m)
        vib = 1 + 0.004 * np.sin(2 * np.pi * 5.0 * t + rng.random() * 6)
        for k in range(4):
            src += saw(f * (1 + (k - 1.5) * 0.004), t * vib, rng.random())
    form = {'a': [(700, 1.0), (1150, 0.6), (2800, 0.25)], 'o': [(450, 1.0), (800, 0.5), (2830, 0.15)]}[vowel]
    y = sum(bp(src, f * 0.86, f * 1.14) * g for f, g in form)
    y = y / (len(notes) * 4) * 2.2
    return y * adsr(len(t), att, 2, 0.9, rel, dur)


def brass(notes, dur, att=0.06, rel=0.8, bright=3200, swell=False):
    t = tt(dur)
    y = np.zeros_like(t)
    for m in notes:
        f = hz(m)
        scoop = 1 - 0.015 * np.exp(-t * 18)
        vib = 1 + 0.003 * np.sin(2 * np.pi * 5.5 * t) * np.clip(t - 0.3, 0, 1)
        for k in range(3):
            y += saw(f * scoop * vib * (1 + (k - 1) * 0.003), t, rng.random())
    env = adsr(len(t), att if not swell else dur * 0.6, 1.2, 0.8, rel, dur)
    # brighter when louder: blend of two filters
    y = (lp(y, bright * 0.35) * (1 - env) + lp(y, bright) * env) / (len(notes) * 3)
    return y * env


def staccato(m, d=0.16, bright=2600):
    t = tt(d + 0.08)
    f = hz(m)
    y = sum(saw(f * (1 + (k - 1) * 0.004), t, rng.random()) for k in range(3)) / 3
    env = np.minimum(1, t / 0.004) * np.exp(-t / (d * 0.45))
    return lp(y, bright) * env


def timpani(m=38, d=2.2, hard=1.0):
    t = tt(d)
    f = hz(m) * (1 + 0.06 * np.exp(-t * 30))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t * 2.2) + 0.5 * np.sin(ph * 1.5) * np.exp(-t * 4) + 0.3 * np.sin(ph * 2.0) * np.exp(-t * 5)
    y += lp(rng.standard_normal(len(t)), 1200) * np.exp(-t * 40) * 0.7 * hard
    return y * 0.8


def taiko(d=1.2, hard=1.0):
    t = tt(d)
    f = 62 * (1 + 0.8 * np.exp(-t * 25))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5)
    y += lp(rng.standard_normal(len(t)), 700) * np.exp(-t * 30) * 0.9 * hard
    return y


def snare_roll(d, crescendo=True):
    t = tt(d)
    y = np.zeros_like(t)
    rate = 16
    k = 0.0
    while k < d - 0.02:
        i = int(k * SR)
        n = int(0.06 * SR)
        hit = bp(rng.standard_normal(n), 900, 7000) * np.exp(-np.arange(n) / SR * 45)
        y[i:i + n] += hit[: len(y) - i] * (0.3 + 0.7 * (k / d if crescendo else 1))
        rate = 12 + 24 * (k / d)
        k += 1 / rate
    return y * 0.5


def cymbal(d=3.0):
    t = tt(d)
    y = hp(rng.standard_normal(len(t)), 5000) * np.exp(-t * 1.6)
    y += bp(rng.standard_normal(len(t)), 3000, 9000) * np.exp(-t * 3) * 0.5
    return y * 0.35


def swell(d=1.6):
    t = tt(d)
    y = hp(rng.standard_normal(len(t)), 4000) * (t / d) ** 3
    return y * 0.4


def sub_boom(d=2.5, f0=70):
    t = tt(d)
    f = 32 + (f0 - 32) * np.exp(-t * 6)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.4)


def riser(d=2.4):
    t = tt(d)
    f = 120 * 8 ** (t / d)
    y = sum(saw(f * (1 + k * 0.006), t, rng.random()) for k in range(4)) / 4
    w = (t / d) ** 2
    y = (lp(y, 800) * (1 - w) + lp(y, 5800) * w) * (t / d) ** 2.2
    y += hp(rng.standard_normal(len(t)), 2500) * (t / d) ** 3 * 0.5
    return y * 0.6


# ------------------------------------------------------------------- harmony
D = 50  # D3
CH = {  # chord tones (midi) – low voicing
    'Dm': [38, 50, 53, 57, 62],
    'Bb': [34, 50, 53, 58, 62],
    'F': [41, 48, 53, 57, 60],
    'C': [36, 48, 52, 55, 60],
    'Gm': [43, 50, 55, 58, 62],
    'A': [33, 49, 52, 57, 61],
    'D': [38, 50, 54, 57, 62],
}
THEME = [  # heroic horn motif (midi, beats)
    [(62, 1.5), (69, 0.5), (74, 2), (72, 1), (70, 1), (69, 2)],
    [(65, 1.5), (67, 0.5), (69, 1), (70, 1), (72, 2), (69, 2)],
    [(62, 1.5), (69, 0.5), (74, 1.5), (76, 0.5), (77, 2), (76, 1), (74, 1)],
    [(72, 1.5), (70, 0.5), (69, 1), (67, 1), (69, 4)],
]


def build(cue, name):
    T = cue['T']
    arr = cue['arrivals']
    starts = cue['starts']
    total = sec(T['end'])
    mx = Mix(total)
    bpm = 112
    beat = 60 / bpm

    # ---- 1. the closed book: dark drone, choir, heartbeat --------------------
    t_open = sec(T['unfoldStart'])
    mx.add(strings_pad([26, 38, 45], t_open + 1.5, bright=500, att=2.0, rel=1.0), 0, 0.55, 0, 0.4)
    mx.add(choir([50, 57, 62], t_open + 0.6, 'o', att=2.2, rel=0.8), 0.4, 0.28, 0, 0.6)
    hb = 0.9
    k = 0.5
    while k < t_open - 0.3:
        g = 0.25 + 0.5 * (k / t_open)
        mx.add(timpani(38, 1.2, 0.3), k, g, -0.1, 0.25)
        mx.add(timpani(38, 1.2, 0.2), k + 0.28, g * 0.55, 0.1, 0.25)
        hb *= 0.93
        k += max(0.55, hb)
    mx.add(swell(2.0), t_open - 2.0, 0.9, 0, 0.3)
    mx.add(riser(2.2), t_open - 2.2, 0.35, 0, 0.3)

    # ---- 2. the book opens: full orchestral hit + theme ----------------------
    dive_end = sec(T['diveEnd'])
    sect = dive_end - t_open + 0.6
    mx.add(brass([38, 50, 57, 62, 65], 2.4, att=0.03, rel=1.5), t_open, 0.9, 0, 0.35)
    mx.add(timpani(38, 2.5, 1.0), t_open, 1.0, 0, 0.3)
    mx.add(taiko(1.4), t_open, 0.9, 0, 0.2)
    mx.add(sub_boom(2.8), t_open, 0.8, 0, 0.1)
    mx.add(cymbal(4), t_open, 0.9, 0.3, 0.5)
    mx.add(strings_pad(CH['Dm'], sect, bright=1800, att=0.4), t_open, 0.55, 0, 0.45)
    mx.add(choir([62, 65, 69], sect, 'a', att=0.6), t_open + 0.2, 0.3, 0, 0.6)
    # theme statement (slow) in horns
    tpos = t_open + 0.9
    for m, b in THEME[0]:
        d = b * beat * 1.25
        if tpos + d > dive_end + 0.2:
            break
        mx.add(brass([m - 12], d + 0.15, att=0.09, rel=0.3, bright=2200), tpos, 0.55, -0.2, 0.5)
        tpos += d
    mx.add(swell(1.2), dive_end - 1.2, 0.6, 0, 0.3)

    # ---- 3. the journey: ostinato, low brass, taiko, theme --------------------
    prog = ['Dm', 'Bb', 'F', 'C', 'Gm', 'Bb', 'F', 'C']
    leg_bounds = starts + [T['pullStart']]
    for i in range(len(starts)):
        a = sec(leg_bounds[i]) if i > 0 else dive_end
        b = sec(leg_bounds[i + 1])
        chords = [prog[(2 * i) % len(prog)], prog[(2 * i + 1) % len(prog)]] if (b - a) > 6 else [prog[i % len(prog)]]
        seg = (b - a) / len(chords)
        for c_i, ch in enumerate(chords):
            c0 = a + c_i * seg
            notes = CH[ch]
            mx.add(strings_pad(notes[1:], seg + 0.4, bright=2400, att=0.25, rel=0.4), c0, 0.42, 0, 0.45)
            mx.add(brass([notes[0], notes[0] + 12], seg + 0.2, att=0.12, rel=0.3, bright=1400), c0, 0.38, 0, 0.3)
            # 16th ostinato
            pat = [0, 2, 1, 2, 3, 2, 1, 2]
            pitches = [notes[1], notes[2], notes[3], notes[4]]
            s = c0
            j = 0
            while s < c0 + seg - 0.05:
                m = pitches[pat[j % 8]]
                acc = 1.0 if j % 4 == 0 else 0.65
                mx.add(staccato(m, 0.14), s, 0.22 * acc, -0.35 if j % 2 else 0.35, 0.25)
                s += beat / 4
                j += 1
            # taiko groove
            s = c0
            j = 0
            while s < c0 + seg - 0.05:
                if j % 8 in (0, 3, 6):
                    mx.add(taiko(0.9, 0.7), s, 0.45 if j % 8 == 0 else 0.3, 0, 0.15)
                s += beat / 2
                j += 1
        # theme phrase per leg
        phrase = THEME[(i + 1) % len(THEME)]
        tpos = a + beat * 0.5
        for m, bb in phrase:
            d = bb * beat
            if tpos + d > b - 0.1:
                break
            mx.add(brass([m], d + 0.1, att=0.05, rel=0.2, bright=2600), tpos, 0.42, 0.15, 0.5)
            tpos += d
    for f in arr:
        t0 = sec(f)
        mx.add(swell(1.1), t0 - 1.1, 0.5, 0, 0.3)
        mx.add(timpani(38, 2.0, 1.0), t0, 0.85, 0, 0.3)
        mx.add(timpani(33, 2.0, 0.6), t0 + 0.12, 0.45, 0, 0.3)
        mx.add(cymbal(2.5), t0, 0.55, -0.3, 0.4)
        mx.add(sub_boom(1.5, 60), t0, 0.4, 0, 0.1)

    # ---- 4. pull back: dominant build-up --------------------------------------
    p0 = sec(T['pullStart'])
    hit = sec(T['titleHit'])
    gap = 0.12  # a breath of silence before the hit
    mx.add(strings_pad(CH['A'][1:] + [64], hit - p0 - gap, bright=3500, att=0.3, rel=0.05), p0, 0.55, 0, 0.45)
    mx.add(brass([33, 45, 52], hit - p0 - gap, swell=True, rel=0.05, bright=2400), p0, 0.55, 0, 0.35)
    mx.add(choir([61, 64, 69], hit - p0 - gap, 'a', att=1.2, rel=0.05), p0, 0.35, 0, 0.6)
    mx.add(snare_roll(hit - p0 - gap), p0, 0.7, 0.1, 0.25)
    s = p0
    j = 0
    while s < hit - gap - 0.05:
        mx.add(staccato([57, 61, 64, 69][j % 4] + (12 if s > p0 + (hit - p0) / 2 else 0), 0.12), s, 0.24, -0.3 if j % 2 else 0.3, 0.25)
        s += beat / 4
        j += 1
    mx.add(riser(hit - p0), p0, 0.5, 0, 0.3)

    # ---- 5. title: D major, everything ----------------------------------------
    tail = total - hit + 0.5
    mx.add(brass([38, 50, 54, 57, 62, 66], tail, att=0.02, rel=2.5, bright=4200), hit, 1.0, 0, 0.45)
    mx.add(strings_pad([50, 54, 57, 62, 66, 69, 74], tail, bright=4000, att=0.05, rel=2.5), hit, 0.6, 0, 0.5)
    mx.add(choir([62, 66, 69, 74], tail, 'a', att=0.15, rel=2.5), hit, 0.45, 0, 0.6)
    mx.add(timpani(38, 3, 1.0), hit, 1.1, 0, 0.3)
    mx.add(taiko(1.6, 1.0), hit, 1.0, 0, 0.2)
    mx.add(sub_boom(3.5, 80), hit, 1.0, 0, 0.1)
    mx.add(cymbal(5), hit, 1.0, 0.2, 0.6)
    st = sec(T['subHit'])
    mx.add(brass([50, 57, 62], 1.2, att=0.02, rel=0.9, bright=3800), st, 0.8, 0, 0.4)
    mx.add(timpani(45, 2.2, 1.0), st, 0.9, 0, 0.3)
    mx.add(taiko(1.2), st, 0.8, 0, 0.2)
    # final horn call over the chord
    tpos = st + 0.9
    for m, bb in [(62, 0.5), (69, 0.5), (74, 3)]:
        mx.add(brass([m], bb * beat + 0.4, att=0.05, rel=0.6, bright=3000), tpos, 0.5, -0.15, 0.55)
        tpos += bb * beat
    # outro boom
    mx.add(swell(1.3), total - 1.45, 0.6, 0, 0.3)
    mx.add(sub_boom(2, 60), total - 0.15, 0.7, 0, 0.1)

    out = mx.render(total)
    wavfile.write(f'public/audio/{name}.wav', SR, (out * 32767).astype(np.int16))
    print(name, f'{total:.2f}s')


cues = json.load(open('scripts/cues.json'))
build(cues['universal'], 'music_universal')
build(cues['land'], 'music_land')
