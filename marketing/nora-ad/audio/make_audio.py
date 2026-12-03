"""Original 120 BPM soundtrack + CC0 Kenney SFX, mixed to the edit's frame timeline (30 fps)."""
import subprocess, sys, os
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
FPS = 30
TOTAL_F = 960
N = int(TOTAL_F / FPS * SR)
SFX_DIR = sys.argv[1]
OUT = sys.argv[2]
rng = np.random.default_rng(7)

def f2s(f): return int(f / FPS * SR)
def lp(x, hz): return sosfilt(butter(4, hz, 'low', fs=SR, output='sos'), x)
def hp(x, hz): return sosfilt(butter(4, hz, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)

mix = np.zeros((N, 2))
def add(sig, at, gain=1.0, pan=0.0):
    if sig.ndim == 1: sig = np.stack([sig, sig], 1)
    sig = sig * gain * np.array([1 - max(pan, 0), 1 + min(pan, 0)])
    e = min(N, at + len(sig))
    if e > at: mix[at:e] += sig[: e - at]

# ---- instruments
def kick():
    t = np.arange(int(.45 * SR)) / SR
    f = 45 + 110 * np.exp(-t * 30)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 7) * 1.0 + 0.15 * rng.standard_normal(len(t)) * np.exp(-t * 120)
def hat(open_=False):
    n = int((.18 if open_ else .05) * SR); t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 7000) * np.exp(-t * (18 if open_ else 70)) * .25
def clap():
    n = int(.25 * SR); t = np.arange(n) / SR
    env = np.exp(-t * 25) + .6 * np.exp(-((t - .012) * 400) ** 2) + .5 * np.exp(-((t - .024) * 400) ** 2)
    return bp(rng.standard_normal(n), 900, 4000) * env * .45
def note(freq, dur, kind='saw'):
    t = np.arange(int(dur * SR)) / SR
    if kind == 'saw':
        s = sum(np.sin(2 * np.pi * freq * k * t) / k for k in range(1, 9))
    else:
        s = np.sin(2 * np.pi * freq * t) + .3 * np.sin(2 * np.pi * freq * 2 * t)
    return s
def whoosh(dur=.6, up=True):
    n = int(dur * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n); out = np.zeros(n); seg = 512
    for i in range(0, n, seg):
        p = i / n; c = 300 + (6000 if up else 2500) * (p if up else 1 - p)
        out[i:i+seg] = bp(x[i:i+seg+2048], max(80, c * .6), min(c * 1.6, 20000))[:len(out[i:i+seg])]
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2
    return out * env * .5
def riser(dur):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 200 * (1 + 8 * (t / dur) ** 2)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * .15
    noise = hp(rng.standard_normal(n), 2000) * .25
    return (tone + noise) * (t / dur) ** 2
def sub_hit():
    t = np.arange(int(1.6 * SR)) / SR
    f = 30 + 60 * np.exp(-t * 6)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2) * .9

BEAT = 15  # frames per beat at 120 BPM / 30 fps
# chord roots per bar (4 beats): Am F C G
roots = [110.0, 87.31, 130.81, 98.0]
chords = [[220, 261.63, 329.63], [174.61, 220, 261.63], [261.63, 329.63, 392], [196, 246.94, 293.66]]

def drums_on(f): return (90 <= f < 750) or (780 <= f < 945)
side = np.ones(N)
for b in range(TOTAL_F // BEAT):
    f = b * BEAT; at = f2s(f)
    if drums_on(f):
        add(kick(), at, .9)
        s = int(.22 * SR); side[at:at + s] = np.minimum(side[at:at + s], .35 + .65 * np.linspace(0, 1, s) ** .6)
        add(hat(), f2s(f + 7.5), .9, .3)
        if b % 2 == 1: add(clap(), at, .8, -.1)
        if b % 4 == 3: add(hat(True), f2s(f + 7.5), .6, -.3)
# bass + pad, 8th note bass
bass = np.zeros(N); pad = np.zeros((N, 2))
for bar in range(TOTAL_F // (BEAT * 4)):
    f0 = bar * BEAT * 4; ch = bar % 4
    if f0 >= 750 and f0 < 780: continue
    for e in range(8):
        f = f0 + e * 7.5; at = f2s(f)
        if f < 90: continue
        n_ = note(roots[ch] / 2, .24) * np.exp(-np.arange(int(.24 * SR)) / SR * 6)
        bass[at:at + len(n_)] += n_[: max(0, min(len(n_), N - at))]
    at = f2s(f0); d = BEAT * 4 / FPS
    for k, fr in enumerate(chords[ch]):
        n_ = note(fr, d, 'sine'); t = np.arange(len(n_)) / SR
        env = np.minimum(1, t / .3) * np.minimum(1, (d - t) / .3)
        sig = n_ * env * .06
        e = min(N, at + len(sig)); pad[at:e, 0] += sig[: e - at] * (1 - .3 * (k - 1)); pad[at:e, 1] += sig[: e - at] * (1 + .3 * (k - 1))
bass = lp(bass, 420) * .35
mix[:, 0] += bass * side; mix[:, 1] += bass * side
mix += lp(pad.T, 3000).T * side[:, None]
# intro drone
t = np.arange(f2s(95)) / SR
drone = (np.sin(2 * np.pi * 55 * t) * .25 + lp(rng.standard_normal(len(t)), 300) * .2) * np.minimum(1, t / .2)
add(drone, 0, .8)

# ---- SFX
cache = {}
def sfx(name):
    if name not in cache:
        tmp = f'/tmp/_sfx_{os.getpid()}.wav'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(SFX_DIR, name), '-ar', str(SR), '-ac', '2', tmp], check=True)
        r, d = wavfile.read(tmp); d = d.astype(np.float64) / 32768.0; cache[name] = d
    return cache[name]
SC, UI, IM = 'kenney_sci-fi-sounds/', 'kenney_interface-sounds/', 'kenney_impact-sounds/'
EV = [
    (5, sub_hit(), .9), (5, SC + 'lowFrequency_explosion_000.ogg', .7), (5, IM + 'impactPunch_heavy_000.ogg', .8),
    (44, sub_hit(), .8), (44, IM + 'impactPunch_heavy_002.ogg', .9), (44, UI + 'error_004.ogg', .35),
    (84, whoosh(.55), .9), (100, UI + 'click_002.ogg', .5),
    (570 - 18, whoosh(.6), 1.0), (570, IM + 'impactSoft_heavy_001.ogg', .8), (576, UI + 'click_001.ogg', .5),
    (750, riser(1.0), 1.0), (780, sub_hit(), 1.0), (780, SC + 'lowFrequency_explosion_001.ogg', .8), (780, IM + 'impactMetal_heavy_001.ogg', .45),
    (870, UI + 'confirmation_002.ogg', .5),
]
for i, f in enumerate([210, 300, 390, 480]):
    EV += [(f - 12, whoosh(.45), .8), (f + 10, UI + f'error_00{[2,3,5,6][i]}.ogg', .35), (f + 44, UI + f'glitch_00{i+1}.ogg', .6),
           (f + 50, UI + f'confirmation_00{[1,3,4,1][i]}.ogg', .45)]
for i, f in enumerate([792, 798, 804, 810, 816]):
    EV.append((f, IM + f'impactGeneric_light_00{i}.ogg', .5))
for f, s, g in EV:
    add(sfx(s) if isinstance(s, str) else s, f2s(f), g)

# master: fade out, soft clip, normalize
fo = f2s(30); mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
mix = np.tanh(mix * 1.2)
mix = mix / np.max(np.abs(mix)) * .89
wavfile.write(OUT, SR, (mix * 32767).astype(np.int16))
print('wrote', OUT, mix.shape)
