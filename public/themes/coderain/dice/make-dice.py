#!/usr/bin/env python3
"""Generates the Code Rain dice: sprite.svg (seven faces side by side, blank then 1 to 6, each 220 x 220 and cut to the die, like
the other themes') and preview.svg (the die with one, for the options; turned into preview.png by ../make-previews.py).
Each die is a small CRT monitor seen from the front: a case of grey-green plastic, a darker surround with a groove, a screen of
curved glass (its edges bow out), and a chin with two knobs, speaker slots and a power light. On the screen the pips are blocks of
pixels that glow in the green of the code, each with a red and a blue ghost beside it, like a worn screen; the blank face is a screen
with a little noise, and a pale band of flicker lies at a different height on each face.
Seeded, so the output is always the same. Run:  python3 make-dice.py   (--mode digits: pixel numbers instead of pips; --out DIR)"""
import os, random, sys

OUT = os.path.dirname(os.path.abspath(__file__))
MODE = "pips"
args = sys.argv[1:]
if "--mode" in args:
    MODE = args[args.index("--mode") + 1]
if "--out" in args:
    OUT = args[args.index("--out") + 1]
S = 220  # a face is 220 x 220; the corner is 38 (17.3% of the side: "radius" in manifest.js)
PIPS = {
    0: [], 1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, -1), (-1, 1), (1, 1)],
    5: [(-1, -1), (1, -1), (0, 0), (-1, 1), (1, 1)], 6: [(-1, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (1, 1)],
}
FONT = {
    1: ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."], 2: [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
    3: [".###.", "#...#", "....#", "..##.", "....#", "#...#", ".###."], 4: ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
    5: ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."], 6: ["..##.", ".#...", "#....", "####.", "#...#", "#...#", ".###."],
}
CX, CY = 110, 96                        # the middle of the screen
SPACING_X, SPACING_Y, DISC, CELL = 46, 42, 18, 6  # the pips: centres apart, a disc of radius 18 made of 6 x 6 pixels
SCREEN = (24, 24, 196, 166, 22, 5)      # the glass: left, top, right, bottom, corner, how far the edges bow out

# the case (top to bottom) and the lines of its frame: change them here to make it lighter or darker
CASE = ("#62796b", "#3f5448", "#1f2d25")
EDGE, HIGHLIGHT = "#8fa89a", "#b4c9bd"


def glass_path(inset=0):
    l, t, r, b, c, k = SCREEN
    l, t, r, b = l + inset, t + inset, r - inset, b - inset
    m = (l + r) / 2
    mv = (t + b) / 2
    return (f"M{l + c} {t} Q{m} {t - k} {r - c} {t} Q{r} {t} {r} {t + c} Q{r + k} {mv} {r} {b - c} Q{r} {b} {r - c} {b} "
            f"Q{m} {b + k} {l + c} {b} Q{l} {b} {l} {b - c} Q{l - k} {mv} {l} {t + c} Q{l} {t} {l + c} {t} Z")


DEFS = f"""<defs>
    <linearGradient id="case" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{CASE[0]}"/><stop offset=".5" stop-color="{CASE[1]}"/><stop offset="1" stop-color="{CASE[2]}"/></linearGradient>
    <linearGradient id="well" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b130f"/><stop offset="1" stop-color="#1c2a22"/></linearGradient>
    <linearGradient id="chin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17251d"/><stop offset="1" stop-color="#0b130f"/></linearGradient>
    <radialGradient id="knob" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#b4c9bd"/><stop offset=".6" stop-color="#587063"/><stop offset="1" stop-color="#26352d"/></radialGradient>
    <radialGradient id="screen" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#07301a"/><stop offset=".7" stop-color="#021208"/><stop offset="1" stop-color="#010603"/></radialGradient>
    <radialGradient id="vig" cx="50%" cy="50%" r="70%"><stop offset=".4" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></radialGradient>
    <radialGradient id="halo"><stop offset="0" stop-color="#2dff6b" stop-opacity=".95"/><stop offset=".45" stop-color="#00ff41" stop-opacity=".4"/><stop offset="1" stop-color="#00ff41" stop-opacity="0"/></radialGradient>
    <radialGradient id="led"><stop offset="0" stop-color="#9dffb4"/><stop offset=".5" stop-color="#00ff41"/><stop offset="1" stop-color="#00ff41" stop-opacity="0"/></radialGradient>
    <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1.6" fill="#000" opacity=".34"/></pattern>
    <pattern id="scanLight" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1.4" fill="#000" opacity=".16"/></pattern>
    <pattern id="rgb" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="2" height="6" x="0" fill="#ff0040" opacity=".09"/><rect width="2" height="6" x="2" fill="#00ff41" opacity=".09"/><rect width="2" height="6" x="4" fill="#2a7bff" opacity=".09"/></pattern>
    <clipPath id="clip"><path d="{glass_path()}"/></clipPath>
  </defs>"""


def f(v):
    return ("%.1f" % v).rstrip("0").rstrip(".")


def disc(cx, cy, r, color, opacity=1, shift=0):
    """A disc of pixels (CELL x CELL, one apart): the round pip of a pixel screen."""
    out = []
    n = int(r / CELL) + 1
    for i in range(-n, n + 1):
        for j in range(-n, n + 1):
            if (i * CELL) ** 2 + (j * CELL) ** 2 <= r * r:
                out.append('<rect x="%s" y="%s" width="%d" height="%d" fill="%s"%s/>' % (
                    f(cx + i * CELL - CELL / 2 + shift), f(cy + j * CELL - CELL / 2), CELL - 1, CELL - 1, color,
                    "" if opacity == 1 else ' opacity="%s"' % opacity))
    return "".join(out)


def digit(n, color, opacity=1, shift=0, cell=15, gap=2):
    rows = FONT[n]
    x0, y0 = CX - 5 * cell / 2 + shift, CY - 7 * cell / 2
    return "".join('<rect x="%s" y="%s" width="%d" height="%d" fill="%s"%s/>' % (f(x0 + c * cell), f(y0 + r * cell), cell - gap, cell - gap, color, "" if opacity == 1 else ' opacity="%s"' % opacity)
                   for r, row in enumerate(rows) for c, ch in enumerate(row) if ch == "#")


def noise(seed, count):
    rnd = random.Random(seed)
    return "".join('<rect x="%d" y="%d" width="%d" height="3" fill="#00ff41" opacity=".24"/>' % (rnd.randint(30, 180), rnd.randint(30, 160), rnd.choice((3, 6, 9))) for _ in range(count))


def light(n):
    """What the screen shows: its glow, the ghosts and the pixels."""
    out = []
    if MODE == "digits":
        if n:
            out.append('<rect x="%d" y="%d" width="90" height="120" rx="16" fill="url(#halo)" opacity=".5"/>' % (CX - 45, CY - 60))
            out.append(digit(n, "#ff2a3a", ".3", -3) + digit(n, "#2a7bff", ".3", 3))
            out.append(digit(n, "#3dff72") + digit(n, "#9dffb4", 1, 0, 15, 8))
        return "".join(out)
    for dx, dy in PIPS[n]:
        px, py = CX + dx * SPACING_X, CY + dy * SPACING_Y
        out.append('<circle cx="%d" cy="%d" r="46" fill="url(#halo)"/>' % (px, py))
        out.append(disc(px, py, DISC, "#ff2a3a", ".3", -3) + disc(px, py, DISC, "#2a7bff", ".3", 3))
        out.append(disc(px, py, DISC, "#3dff72") + disc(px, py, DISC - 4, "#9dffb4") + disc(px - 3, py - 3, CELL, "#f4fff7", ".95"))
    return "".join(out)


def face(x0, n):
    out = ['  <g transform="translate(%d 0)">' % x0,
           # the case, with a bright edge along its top
           f'    <rect x="3" y="3" width="214" height="214" rx="38" fill="url(#case)" stroke="{EDGE}" stroke-width="3"/>',
           f'    <rect x="8" y="8" width="204" height="204" rx="33" fill="none" stroke="{HIGHLIGHT}" stroke-opacity=".5" stroke-width="2"/>',
           # the surround of the screen, darker and sunk in, with a lit lip at its foot
           '    <rect x="13" y="13" width="194" height="170" rx="24" fill="url(#well)" stroke="#000" stroke-opacity=".6" stroke-width="2"/>',
           f'    <path d="M26 182 H194" stroke="{HIGHLIGHT}" stroke-opacity=".28" stroke-width="2" stroke-linecap="round"/>',
           # the groove round the glass, the glass, what it shows, the scan lines and the curved edge
           f'    <path d="{glass_path()}" fill="#000" stroke="#050a07" stroke-width="9" stroke-linejoin="round"/>',
           f'    <path d="{glass_path()}" fill="url(#screen)"/>',
           '    <g clip-path="url(#clip)">']
    if n == 0:
        out.append("      " + noise(13, 90))
    out.append('      <rect x="14" y="14" width="192" height="160" fill="url(#rgb)"/>')
    out.append('      <rect x="14" y="%d" width="192" height="16" fill="#9dffbb" opacity=".06"/>' % (40 + (n * 29) % 100))
    out.append('      <rect x="14" y="14" width="192" height="160" fill="url(#scan)"/><rect x="14" y="14" width="192" height="160" fill="url(#vig)"/>')
    out.append("      " + light(n))  # the light is over the dark scan lines and the edge; only a light scan crosses it
    out.append('      <rect x="14" y="14" width="192" height="160" fill="url(#scanLight)"/>')
    out.append('      <path d="M30 78 Q30 30 78 30 H132 Q70 40 30 100 Z" fill="#fff" opacity=".09"/>')
    out.append("    </g>")
    # the chin: two knobs, the speaker slots and the power light
    out += ['    <rect x="14" y="188" width="192" height="20" rx="9" fill="url(#chin)" stroke="#000" stroke-opacity=".5" stroke-width="1.5"/>',
            '    <circle cx="40" cy="198" r="6.5" fill="url(#knob)" stroke="#000" stroke-opacity=".6"/><path d="M40 193.5 V198" stroke="#000" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/>',
            '    <circle cx="62" cy="198" r="6.5" fill="url(#knob)" stroke="#000" stroke-opacity=".6"/><path d="M62 198 L65.5 195.5" stroke="#000" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/>',
            '    <g stroke="#000" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"><path d="M108 193 V203 M116 193 V203 M124 193 V203 M132 193 V203 M140 193 V203"/></g>',
            '    <circle cx="186" cy="198" r="9" fill="url(#led)" opacity=".7"/><circle cx="186" cy="198" r="3.6" fill="#b8ffc8"/>',
            "  </g>"]
    return "\n".join(out)


sprite = ('<?xml version="1.0" encoding="UTF-8"?>\n'
          '<!-- The Code Rain theme\'s dice (make-dice.py): seven faces side by side (blank, 1 to 6), each 220 x 220, like the other sprites. A small CRT monitor: a case, a sunk surround, curved glass with scan lines, a chin with knobs and a power light; the pips are pixels that glow like the code. -->\n'
          '<svg xmlns="http://www.w3.org/2000/svg" width="1540" height="220" viewBox="0 0 1540 220">\n  %s\n%s\n</svg>\n') % (DEFS, "\n".join(face(i * S, i) for i in range(7)))
open(os.path.join(OUT, "sprite.svg"), "w").write(sprite)

preview = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" viewBox="0 0 220 220">\n  %s\n%s\n</svg>\n') % (DEFS, face(0, 1))
open(os.path.join(OUT, "preview.svg"), "w").write(preview)
print("wrote sprite.svg and preview.svg (%s) in %s" % (MODE, OUT))
