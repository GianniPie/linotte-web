#!/usr/bin/env python3
"""Generates the Code Rain dice: sprite.svg (seven faces side by side, blank then 1 to 6, each 220 x 220 and cut to the die, like
the other themes') and preview.svg (the die with one, for the options; turned into preview.png by the page that shows it).
Black glass with a green rim and pips that glow like the code. Run:  python3 make-dice.py"""
import os

OUT = os.path.dirname(os.path.abspath(__file__))
S, R = 220, 38  # a face is 220 x 220; the corner is 38 (17.3% of the side: "radius" in manifest.js)
C, D = 110, 56
PIPS = {
    0: [], 1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, -1), (-1, 1), (1, 1)],
    5: [(-1, -1), (1, -1), (0, 0), (-1, 1), (1, 1)], 6: [(-1, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (1, 1)],
}

DEFS = """<defs>
    <linearGradient id="body" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#10291a"/>
      <stop offset=".55" stop-color="#050f09"/>
      <stop offset="1" stop-color="#010503"/>
    </linearGradient>
    <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#8dffb0"/>
      <stop offset=".5" stop-color="#00d838"/>
      <stop offset="1" stop-color="#007a22"/>
    </linearGradient>
    <linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#b8ffd0" stop-opacity=".22"/>
      <stop offset="1" stop-color="#b8ffd0" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="pip" cx=".4" cy=".35" r=".7">
      <stop offset="0" stop-color="#f0fff4"/>
      <stop offset=".35" stop-color="#5dff8b"/>
      <stop offset="1" stop-color="#00b82e"/>
    </radialGradient>
    <radialGradient id="halo">
      <stop offset="0" stop-color="#00ff41" stop-opacity=".5"/>
      <stop offset="1" stop-color="#00ff41" stop-opacity="0"/>
    </radialGradient>
    <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#00ff41" opacity=".07"/></pattern>
  </defs>"""


def face(x0, n):
    out = ['  <g transform="translate(%d 0)">' % x0,
           '    <rect x="3" y="3" width="%d" height="%d" rx="%d" fill="url(#body)" stroke="url(#rim)" stroke-width="6"/>' % (S - 6, S - 6, R - 2),
           '    <rect x="14" y="14" width="%d" height="%d" rx="%d" fill="url(#scan)" stroke="#00ff41" stroke-opacity=".16" stroke-width="2"/>' % (S - 28, S - 28, R - 12),
           '    <path d="M16 %d Q16 16 %d 16 H%d Q%d 16 %d %d Z" fill="url(#gloss)"/>' % (R + 6, R + 6, S - R - 6, S - 16, S - 16, R + 6)]
    for dx, dy in PIPS[n]:
        px, py = C + dx * D, C + dy * D
        out.append('    <circle cx="%d" cy="%d" r="34" fill="url(#halo)"/>' % (px, py))
        out.append('    <circle cx="%d" cy="%d" r="17" fill="url(#pip)"/>' % (px, py))
        out.append('    <circle cx="%d" cy="%d" r="4.5" fill="#fff" opacity=".7"/>' % (px - 5, py - 6))
    out.append("  </g>")
    return "\n".join(out)


sprite = ('<?xml version="1.0" encoding="UTF-8"?>\n'
          '<!-- The Code Rain theme\'s dice (make-dice.py): seven faces side by side (blank, 1 to 6), each 220 x 220, like the other sprites. Black glass with a green rim, faint scan lines and pips that glow like the code. -->\n'
          '<svg xmlns="http://www.w3.org/2000/svg" width="1540" height="220" viewBox="0 0 1540 220">\n  %s\n%s\n</svg>\n') % (DEFS, "\n".join(face(i * S, i) for i in range(7)))
open(os.path.join(OUT, "sprite.svg"), "w").write(sprite)

preview = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" viewBox="0 0 220 220">\n  %s\n%s\n</svg>\n') % (DEFS, face(0, 1))
open(os.path.join(OUT, "preview.svg"), "w").write(preview)
