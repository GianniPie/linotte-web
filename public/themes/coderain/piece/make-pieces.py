#!/usr/bin/env python3
"""Draws the Code Rain pieces, the terminal and the spoon (the red pill, p049, is drawn by hand: it has no script), all in the frame
9 9 166 166, drawn 184 x 184, like every piece of the game:
  terminal.svg   the terminal (a Windows XP style window, black screen, the prompt  >_ )  the still drawing
  terminal-still.svg  the same without the cursor: what the layers draw
  terminal-type.svg   the typed line, seven characters (one a space) on the baseline of the prompt (all there, hidden by terminal-cover.svg)
  terminal-cover.svg  a patch of the colour of the screen over the typed line: index.js shrinks it from the left, a dot at a time
  terminal-cursor.svg the cursor (an underscore, it steps along with the typing and blinks)
  spoon.svg   the spoon, seen from above, silver, on the diagonal (the bowl up and to the right)   the still drawing
  spoon-0.svg .. spoon-3.svg   the spoon cut in four along its length (the handle, two pieces of neck, the bowl) with the
                      same drawing in each, so that index.js can bend it: the neck pieces and the bowl turn about the hinges
HINGES and SCALE below must be the numbers of index.js.   Run:  python3 make-pieces.py   (writes next to the script; --out DIR elsewhere)"""
import math, os, sys

OUT = os.path.dirname(os.path.abspath(__file__))
# The frame of each piece (x y width height of the viewBox): the same for its still drawing and its layers. It is set so that the piece's
# drawing touches the frame on its longer side and is centred in it, as every piece of the game does (themes/README.md): measure it
# again after changing a drawing (the numbers are used by index.js too).
VB = {'terminal': '31.87 27.45 123.1 123.1', 'spoon': '30.11 26.16 131.68 131.68'}
if "--out" in sys.argv:
    OUT = sys.argv[sys.argv.index("--out") + 1]

HEAD = '<?xml version="1.0" encoding="UTF-8"?>\n<!-- %s -->\n<svg xmlns="http://www.w3.org/2000/svg" width="184" height="184" viewBox="%s">\n'


def f(v):
    s = ("%.2f" % v).rstrip("0").rstrip(".")
    return s if s != "-0" else "0"


def write(name, comment, body, piece):
    open(os.path.join(OUT, name), "w").write(HEAD % (comment, VB[piece]) + body + "</svg>\n")
    print("wrote", name)


# ---------------------------------------------------------------- the terminal
SCALE = 1.26  # the terminal is drawn in its own units and scaled up, so that it fills the piece's frame as the others do

T_DEFS = """  <defs>
    <linearGradient id="xp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f9bf8"/><stop offset=".14" stop-color="#0a5be0"/><stop offset=".8" stop-color="#0045cc"/><stop offset="1" stop-color="#0a3bb0"/></linearGradient>
  </defs>
"""
T_OPEN = '  <g transform="translate(92 92) scale(%s)">\n' % SCALE
# The window, in the style of Windows XP: a blue title bar over a pale frame, the title on the left and three little blue buttons with a white
# edge on the right (minimise, maximise, close), thin sides. The screen and what is on it are exactly as they were.
T_BODY = """    <rect x="-43" y="-43" width="92" height="89" rx="6" fill="#000" opacity=".38"/>
    <rect x="-46" y="-50" width="92" height="89" rx="6" fill="#ece9d8" stroke="#2b3b7a" stroke-opacity=".75" stroke-width="1.5"/>
    <path d="M-46 -34V-44A6 6 0 0 1 -40 -50H40A6 6 0 0 1 46 -44V-34Z" fill="url(#xp)"/>
    <rect x="-41" y="-34" width="82" height="68" rx="2" fill="#05140a" stroke="#7a7468" stroke-opacity=".9" stroke-width="1.5"/>
    <g stroke="#fff" stroke-opacity=".95" stroke-width="2.1" stroke-linecap="round"><path d="M-41 -42.5h10M-28 -42.5h7"/></g>
    <g fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="square"><path d="M11.5 -39.5h5"/><rect x="23.5" y="-45" width="6" height="6"/><path d="M36.5 -45l5 5M41.5 -45l-5 5"/></g>
    <g stroke="#3dff7c" stroke-width="4" stroke-linecap="round" opacity=".5"><path d="M-34 -24h26M-2 -24h10M-34 -13h12"/></g>
    <path d="M-31 -4l14 12l-14 12" fill="none" stroke="#3dff7c" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
%s"""
CURSOR = '    <path d="M-6 24.5h12" stroke="#3dff7c" stroke-width="6.5" stroke-linecap="round"/>\n'  # the underscore: it waits after the prompt and walks along the line
# the typed line: three dots, round, as high as the underscore is thick (6.5), a step of 9.5 apart, the first where the underscore waits
BASE = 21  # the baseline of the typed line, in the screen's units (the prompt, the dots and the cursor sit on it)
DOT, STEP = 6.5, 9.5
DOTS = tuple(-6 + STEP * i for i in range(3))  # the centres, along the baseline (y = BASE, the underscore's)
COVER_LEFT, COVER_RIGHT = -10.75, 39.5  # the patch of the screen's colour over the line: index.js shrinks it a dot at a time


def terminal():
    write("terminal.svg", "Code Rain piece: the terminal, a Windows XP style window (blue title bar, pale frame, three little buttons), over a black screen with the prompt >_ (the still drawing; the game draws it with the layers terminal-*.svg, see index.js).", T_DEFS + T_OPEN + T_BODY % CURSOR + "  </g>\n", "terminal")
    write("terminal-still.svg", "The terminal without its cursor: what the layers draw (make-pieces.py).", T_DEFS + T_OPEN + T_BODY % "" + "  </g>\n", "terminal")
    chars = "".join('<circle cx="%s" cy="%s" r="%s"/>' % (f(x), BASE, f(DOT / 2)) for x in DOTS)
    write("terminal-type.svg", "The line the terminal types (make-pieces.py): its characters on the baseline of the prompt. All of them are drawn; terminal-cover.svg hides them and index.js shrinks it one step at a time.",
          T_OPEN + '    <g fill="#3dff7c">%s</g>\n  </g>\n' % chars, "terminal")
    write("terminal-cover.svg", "A patch of the screen's colour over the typed line (make-pieces.py): index.js shrinks it from the left, a dot at a time, and the characters show.",
          T_OPEN + '    <rect x="%s" y="%s" width="%s" height="14" fill="#05140a"/>\n  </g>\n' % (f(COVER_LEFT), BASE - 7, f(COVER_RIGHT - COVER_LEFT)) + "", "terminal")
    write("terminal-cursor.svg", "The cursor of the terminal (make-pieces.py): an underscore that steps along with the typing and blinks (index.js).", T_OPEN + CURSOR + "  </g>\n", "terminal")


# ------------------------------------------------------------------- the spoon
ANGLE = -45  # the spoon's axis (x to the bowl) is turned to the diagonal: the bowl up and to the right
HINGES = (-26, -12, 2)  # where the neck pieces and the bowl turn (x along the axis; the centre of the piece is x = 0)
CUTS = (-82, HINGES[0], HINGES[1], HINGES[2], 82)  # the four pieces: handle, neck, neck, bowl
OVERLAP = 1.2


def half_width(x):
    """Half the spoon's width at x along its axis: a stout handle that widens to its end, a neck, a big oval bowl."""
    if x < -78 or x > 79:
        return 0.0
    t = max(0.0, min(1.0, (-30 - x) / 40))
    handle = 6.2 + 3.6 * (t * t * (3 - 2 * t))
    if x < -69:  # the round end of the handle
        handle *= math.sqrt(max(0.0, 1 - ((x + 69) / 9) ** 2))
    u = (x - 44) / 35
    bowl = 31 * math.sqrt(max(0.0, 1 - u * u)) if abs(u) <= 1 else 0.0
    return max(handle if x < 20 else 6.2, bowl)


def outline():
    xs = [-78 + i * 0.5 for i in range(int((79 + 78) / 0.5) + 1)]
    top = ["%s %s" % (f(x), f(-half_width(x))) for x in xs]
    bottom = ["%s %s" % (f(x), f(half_width(x))) for x in reversed(xs)]
    return "M" + "L".join(top + bottom) + "Z"


def spoon_group(clip=None):
    """The whole spoon in its own coordinates (the axis along x); `clip` the id of a clipPath to cut it."""
    path = outline()
    cut = ' clip-path="url(#%s)"' % clip if clip else ""
    sx, sy = 3 * math.cos(math.radians(-ANGLE)) - 7 * math.sin(math.radians(-ANGLE)), 3 * math.sin(math.radians(-ANGLE)) + 7 * math.cos(math.radians(-ANGLE))
    return ('    <g transform="translate(%s %s)"%s><path d="%s" fill="#000" opacity=".36"/></g>\n' % (f(sx), f(sy), cut, path)
            + '    <g%s>\n' % cut
            + '      <path d="%s" fill="url(#steel)" stroke="#36404a" stroke-opacity=".9" stroke-width="2" stroke-linejoin="round"/>\n' % path
            + '      <ellipse cx="44" cy="0" rx="28" ry="24" fill="url(#dish)" stroke="#5e6a76" stroke-opacity=".7" stroke-width="1.4"/>\n'
            + '      <path d="M-70 -3.6L-34 -2.6M-28 -2.4L0 -2.2" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.8" stroke-linecap="round"/>\n'
            + '      <path d="M26 -19q18 -9 34 -2" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>\n'
            + '    </g>\n')


S_DEFS = """  <defs>
    <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f8fb"/><stop offset=".42" stop-color="#b9c3cd"/><stop offset="1" stop-color="#6b7683"/></linearGradient>
    <linearGradient id="dish" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#66717d"/><stop offset=".55" stop-color="#aab4be"/><stop offset="1" stop-color="#e6ecf1"/></linearGradient>
%s  </defs>
"""


def spoon():
    pose = 'translate(92 92) rotate(%d)' % ANGLE
    write("spoon.svg", "Code Rain piece: a silver spoon seen from above, on the diagonal (the still drawing; the game draws it in four pieces, spoon-*.svg, so it can bend).",
          S_DEFS % "" + '  <g transform="%s">\n' % pose + spoon_group() + "  </g>\n", "spoon")
    for i in range(4):
        x0 = CUTS[i] - (OVERLAP if i else 0)
        x1 = CUTS[i + 1] + (OVERLAP if i < 3 else 0)
        clip = '    <clipPath id="seg"><rect x="%s" y="-40" width="%s" height="80"/></clipPath>\n' % (f(x0), f(x1 - x0))
        names = ("the handle (it stays)", "the first piece of neck", "the second piece of neck", "the bowl")
        write("spoon-%d.svg" % i, "The spoon, piece %d of 4: %s (make-pieces.py). The same drawing as the others, cut along its length, so index.js can bend the spoon about the hinges." % (i, names[i]),
              S_DEFS % clip + '  <g transform="%s">\n' % pose + spoon_group("seg") + "  </g>\n", "spoon")


if __name__ == "__main__":
    terminal()
    spoon()
