"""Renders the invitation's violin music to public/d4/canon-in-d.mp3.

Pachelbel's Canon in D (1680s, public domain), arranged for two violins and harp. Every sound is
synthesised here, so there is no recording or sample to license.
    python art/khayamiya/music.py      (needs numpy, and ffmpeg on the PATH)
"""
import pathlib, subprocess, sys
import numpy as np

SR, SPAN = 44100, 1.95                     # SPAN: seconds per bass note
OUT = pathlib.Path(__file__).resolve().parents[2] / "public/d4/canon-in-d.mp3"
rng = np.random.default_rng(14)
STEP = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)

def hz(name):
    sharp = "#" in name
    return 440 * 2 ** ((STEP[name[0]] + sharp + 12 * (int(name[-1]) + 1) - 69) / 12)

def fftconv(x, h):
    n = 1 << int(np.ceil(np.log2(len(x) + len(h))))
    return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(h, n), n)[: len(x)]

def smooth_noise(n, rate):
    """Slow random drift in about -1..1, changing `rate` times a second."""
    k = int(n / SR * rate) + 3
    return np.interp(np.arange(n) * rate / SR, np.arange(k), rng.normal(0, 0.5, k))

# ---- score: (note, length in eighths of a bass note) -------------------------------------------
def line(text, length):
    return [(n, length) for n in text.split()]
def mixed(text):                            # "A5:2 F#5" -> lengths, default 1
    return [(p.split(":")[0], int(p.split(":")[1]) if ":" in p else 1) for p in text.split()]

BASS = "D3 A2 B2 F#2 G2 D2 G2 A2".split()
CHORD = {"D3": "A3 D4 F#4", "A2": "E3 A3 C#4", "B2": "F#3 B3 D4", "F#2": "C#3 F#3 A3", "G2": "D3 G3 B3", "D2": "A2 D3 F#3"}
THEME = line("F#5 E5 D5 C#5 B4 A4 B4 C#5", 8)
UNDER = line("D5 C#5 B4 A4 G4 F#4 G4 E4", 8)
WALK = line("D5 F#5 A5 G5 F#5 D5 F#5 E5 D5 B4 D5 A5 G5 B5 A5 G5", 4)
RUN = line("D5 C#5 D5 D4 C#4 A4 E4 F#4 D4 D5 C#5 B4 C#5 F#5 A5 B5 G5 F#5 E5 G5 F#5 E5 D5 C#5 B4 A4 G4 F#4 E4 G4 F#4 E4", 2)
DANCE = mixed("A5:2 F#5 G5 A5:2 F#5 G5 A5 A4 B4 C#5 D5 E5 F#5 G5 F#5:2 D5 E5 F#5:2 F#4 G4 A4 B4 A4 G4 A4 F#4 G4 A4 "
              "G4:2 B4 A4 G4:2 F#4 E4 F#4 E4 D4 E4 F#4 G4 A4 B4 G4:2 B4 A4 B4:2 C#5 D5 A4 B4 C#5 D5 E5 F#5 G5 A5")
END = [("D5", 16)]
CYCLE = 8 * SPAN
# (cycle, notes, loudness) for each player
FIRST = [(0, THEME, .72), (1, WALK, .82), (2, RUN, .82), (3, DANCE, .9), (4, WALK, .9), (5, THEME, .74), (6, END, .6)]
SECOND = [(1, THEME, .5), (2, UNDER, .5), (3, THEME, .52), (4, UNDER, .55), (5, UNDER, .55), (6, [("F#4", 16)], .5)]
TOTAL = 6 * CYCLE + 7.5
N = int(TOTAL * SR)

# ---- violin --------------------------------------------------------------------------------------
def body():
    """Impulse response of a wooden body: many short damped resonances under a violin-like envelope."""
    t = np.arange(int(.12 * SR)) / SR
    def level(f):
        peaks = [(280, 60, .8), (460, 70, 1.), (560, 80, .9), (950, 220, .5), (1500, 400, .42), (2600, 800, .62)]
        return (sum(a * np.exp(-((f - c) / w) ** 2) for c, w, a in peaks) + .2) / (1 + (f / 5200) ** 2.5)
    h = np.zeros_like(t)
    for f in np.concatenate([[280, 460, 560], np.geomspace(230, 7000, 110) * rng.uniform(.97, 1.03, 110)]):
        h += level(f) * np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * np.exp(-t * (32 + f * .045)) * (.35 + f / 2600)
    h[0] += .6
    return h / np.sqrt((h ** 2).sum())

def violin(part, detune=0.):
    cents = np.zeros(N); amp = np.zeros(N); f0 = np.full(N, 440.)
    for cycle, notes, loud in part:
        beat, count = 0, sum(k for _, k in notes)
        for i, (name, k) in enumerate(notes):
            human = rng.normal(0, .006) if beat else 0
            t0 = cycle * CYCLE + beat * SPAN / 8 + human
            dur = k * SPAN / 8 * (1.55 if part[-1][1] is notes else 1)
            a, n = max(0, int(t0 * SR)), int((dur + .035) * SR)
            b = min(N, a + n); t = np.arange(b - a) / SR
            f0[a:] = hz(name)
            long = dur > .7
            attack, release = (.13, .16) if long else (.05, .07) if dur > .3 else (.03, .05)
            env = np.minimum(1, t / attack) ** .8 * np.clip((dur + .035 - t) / release, 0, 1) ** .7
            if long: env *= .8 + .2 * np.sin(np.pi * np.clip(t / dur, 0, 1))          # swell of one bow stroke
            phrase = .86 + .14 * np.sin(np.pi * (beat + k / 2) / count)
            floor = 0 if i == 0 else .5 * (1 - np.minimum(1, t / attack))               # legato: never quite stops
            amp[a:b] = np.maximum(amp[a:b] * (1 - np.minimum(1, t / .035)), np.maximum(env, floor * (t < attack)) * loud * phrase)
            depth = np.clip((t - .14) / .35, 0, 1) * (17 if long else 9 if dur > .3 else 3)
            cents[a:b] = depth * np.sin(2 * np.pi * 5.5 * t + rng.uniform(0, .6))
            beat += k
    # glide between notes, then slow drift of the hand
    g = int(.022 * SR); kernel = np.hanning(2 * g + 1); kernel /= kernel.sum()
    pitch = np.roll(fftconv(np.log2(f0), kernel), -g); pitch[: 3 * g] = np.log2(f0[0]); pitch[-3 * g:] = np.log2(f0[-1])
    amp = np.maximum(0, np.roll(fftconv(amp, np.hanning(441) / np.hanning(441).sum()), -220))
    freq = 2 ** (pitch + (cents + detune + 2.2 * smooth_noise(N, 7)) / 1200)
    inc = freq / SR; ph = np.cumsum(inc) % 1
    saw = 2 * ph - 1                                                                    # bowed string, band-limited
    lo, hi = ph < inc, ph > 1 - inc
    x = ph[lo] / inc[lo]; saw[lo] -= x + x - x * x - 1
    x = (ph[hi] - 1) / inc[hi]; saw[hi] -= x * x + x + x + 1
    bow = rng.normal(0, 1, N) * (.35 + .65 * (ph < .25)) * .035                           # rosin, in time with the string
    tone = fftconv((saw + bow) * amp * (1 + .04 * smooth_noise(N, 11)), body())
    spec = np.fft.rfft(tone); f = np.fft.rfftfreq(N, 1 / SR)
    spec *= (f / 170) ** 4 / (1 + (f / 170) ** 4) / np.sqrt(1 + (f / 6500) ** 4) * (1 + 1.8 * (f / 2800) ** 2 / (1 + (f / 2800) ** 2))
    return np.fft.irfft(spec, N)

# ---- harp ------------------------------------------------------------------------------------------
def pluck(name):
    f = hz(name); t = np.arange(int(3.2 * SR)) / SR; y = np.zeros_like(t)
    for n in range(1, int(min(16, 6500 / f)) + 1):
        y += np.sin(np.pi * n * .37) / n ** 1.35 * np.sin(2 * np.pi * f * n * np.sqrt(1 + 6e-5 * n * n) * t) * np.exp(-t * (.9 + f / 420 + .42 * n))
    return y * np.minimum(1, t / .004) * np.clip((3.2 - t) / .4, 0, 1)

def harp():
    L, R, made = np.zeros(N), np.zeros(N), {}
    def add(name, when, vol):
        y = made.setdefault(name, pluck(name)); a = int((when + abs(rng.normal(0, .005))) * SR); b = min(N, a + len(y))
        pan = np.clip(.5 + (np.log2(hz(name)) - np.log2(196)) * .16, .2, .8)
        L[a:b] += y[: b - a] * vol * np.sqrt(1 - pan); R[a:b] += y[: b - a] * vol * np.sqrt(pan)
    for c in range(6):
        for i, root in enumerate(BASS):
            t, (x, y, z) = (c * 8 + i) * SPAN, CHORD[root].split()
            add(root, t, .62)
            for j, name in enumerate([x, y, z, y] if c in (0, 5) else [x, y, z, y, z, y, x]):
                add(name, t + (j + 1) * SPAN / (4 if c in (0, 5) else 8) * (1 if c not in (0, 5) else .98), .3 * rng.uniform(.85, 1.05))
    for j, name in enumerate("D2 A2 D3 F#3 A3 D4 F#4".split()): add(name, 6 * CYCLE + j * .085, .5)
    return L, R

def room():
    n = int(2.4 * SR); t = np.arange(n) / SR; out = []
    for _ in range(2):
        s = np.fft.rfft(rng.normal(0, 1, n) * np.exp(-t * 2.9)); f = np.fft.rfftfreq(n, 1 / SR)
        h = np.fft.irfft(s / (1 + (f / 3000) ** 2) * (f > 160), n); h = np.concatenate([np.zeros(int(.018 * SR)), h])
        out.append(h / np.sqrt((h ** 2).sum()))
    return out

level = lambda x: x / np.sqrt((x[np.abs(x) > 1e-4] ** 2).mean())
v1, v2 = level(violin(FIRST)), level(violin(SECOND, 3.))
hl, hr = harp(); k = np.sqrt((np.concatenate([hl, hr]) ** 2).mean()); hl, hr = hl / k, hr / k
left = .8 * v1 * .76 + .42 * v2 * .5 + .4 * hl
right = .8 * v1 * .65 + .42 * v2 * .87 + .4 * hr
rl, rr = room(); wet = .5 * (left + right)
left, right = left + .34 * fftconv(wet, rl), right + .34 * fftconv(wet, rr)
mix = np.stack([left, right], 1)
fade = np.ones(N); m = int(4.2 * SR); fade[-m:] = np.cos(np.linspace(0, np.pi / 2, m)) ** 2
mix = np.tanh(mix * fade[:, None] / np.abs(mix).max() * 1.15) * .86
pcm = (mix * 32767).astype("<i2").tobytes()
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", "-metadata", "title=Canon in D",
                "-metadata", "composer=Johann Pachelbel", "-codec:a", "libmp3lame", "-b:a", "112k", str(OUT)], input=pcm, check=True)
print(OUT.name, f"{TOTAL:.1f}s", f"{OUT.stat().st_size // 1024}KB")
if len(sys.argv) > 1: np.savez(sys.argv[1], v1=v1, v2=v2, mix=mix)
