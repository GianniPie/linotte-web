#!/usr/bin/env python3
"""Writes the two keyframe sets of the fire's light into public/themes/pixel/background/background.css (between the markers GLOW KEYFRAMES).
  px-glow-a  the near lit shapes: a slow drift with quicker and quicker ripples on it (a sum of sines with whole numbers of waves in the loop, so it
             repeats without a seam), wide: from nearly dark to full, a keyframe every 100 ms with linear steps between (an ease at each keyframe made it
             stop and start). It never repeats within 13.8 s.
  px-glow-b  the far lit shapes: dark, and a flare at the two highest peaks of (a): the highest one full, the second one 60%; each a crackle (up, a dip,
             up again, then out). The two are made to start together and last the same 13.8 s, so b's flares fall on a's peaks.
Run it again after changing a number: python3 scripts/pixel-bake/glow-keyframes.py"""
import math, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
CSS = os.path.join(HERE, "..", "..", "public", "themes", "pixel", "background", "background.css")
P = 13.8           # the loop, seconds
N = 138            # a keyframe every 100 ms
BASE, LO = 0.52, 0.05
HARM = [(0.20, 1, 0.7), (0.17, 3, 2.1), (0.17, 7, 1.3), (0.14, 11, 4.0), (0.10, 19, 0.2), (0.06, 29, 2.6)]


def a(t):
    return max(LO, min(1.0, BASE + sum(x * math.sin(2 * math.pi * h * t / P + ph) for x, h, ph in HARM)))


ts = [i * P / N for i in range(N)]
vals = [a(t) for t in ts]
# the highest peaks: local maxima, the best two at least 2.5 s apart
peaks = sorted((i for i in range(N) if vals[i] >= vals[i - 1] and vals[i] >= vals[(i + 1) % N]), key=lambda i: -vals[i])
first = peaks[0]
second = next(i for i in peaks[1:] if min(abs(ts[i] - ts[first]), P - abs(ts[i] - ts[first])) > 2.5)
t1, t2 = ts[first], ts[second]
# b's loop is a's, turned so that both flares and their tails stay inside it (animation-delay is negative: b's clock runs ahead of the loop's start)
best = max(range(0, int(P * 10)), key=lambda s: min(((t + s / 10) % P) for t in (t1 - 0.4, t2 - 0.4)) if all(((t + s / 10) % P) < P - 1.6 for t in (t1, t2)) else -1)
SHIFT = best / 10


def pos(t):
    return ((t + SHIFT) % P) / P * 100


def crackle(t, h):
    # up in 0.25 s, a dip, up again, out in 0.9 s
    return [(pos(t - 0.25), 0), (pos(t), h), (pos(t + 0.16), h * 0.35), (pos(t + 0.3), h * 0.85), (pos(t + 1.2), 0)]


bpts = sorted(crackle(t1, 1.0) + crackle(t2, 0.6))
rows_a, line = [], ""
for i in range(N + 1):
    v = vals[i % N] if i < N else vals[0]
    item = f"{i / N * 100:.2f}% {{ opacity: {v:.3f}; }} "
    if len(line) + len(item) > 150:
        rows_a.append(line.rstrip()); line = ""
    line += item
rows_a.append(line.rstrip())
css = (f"/* GLOW KEYFRAMES (made by scripts/pixel-bake/glow-keyframes.py: do not edit by hand) */\n"
       f"@keyframes px-glow-a {{\n  " + "\n  ".join(rows_a) + "\n}\n\n"
       f"@keyframes px-glow-b {{\n  0% {{ opacity: 0; }}\n  " + "\n  ".join(f"{p:.2f}% {{ opacity: {v:g}; }}" for p, v in bpts) + "\n  100% { opacity: 0; }\n}\n"
       f"/* GLOW KEYFRAMES END (a's highest peaks at {t1:.1f} s and {t2:.1f} s of {P} s; b's delay -{SHIFT:g} s) */\n")
s = open(CSS).read()
if "GLOW KEYFRAMES (made" in s:
    s = re.sub(r"/\* GLOW KEYFRAMES \(made.*?GLOW KEYFRAMES END[^\n]*\*/\n", lambda m: css, s, flags=re.S)
else:
    x = s.index("@keyframes px-glow-a")
    y = s.index("/* the clouds")
    s = s[:x] + css + "\n" + s[y:]
s = re.sub(r"(\.px-glow-a \{[^}]*animation: px-glow-a )[\d.]+s", rf"\g<1>{P:g}s", s)
s = re.sub(r"(\.px-glow-b \{[^}]*animation: px-glow-b )[^;]*;", rf"\g<1>{P:g}s linear -{SHIFT:g}s infinite;", s)
open(CSS, "w").write(s)
print(f"a: {min(vals):.2f}..{max(vals):.2f}; peaks {t1:.1f} s ({vals[first]:.2f}) and {t2:.1f} s ({vals[second]:.2f}); b delay -{SHIFT:g} s")
