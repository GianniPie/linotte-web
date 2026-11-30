#!/usr/bin/env python3
"""Generates the Code Rain background pictures: background.svg (the still sky, with many still columns of code),
rain-far.svg / rain-mid.svg / rain-near.svg (three tiles of falling code, each one a full screen tall and made to repeat
upwards and downwards without a seam), column.svg (one single column of code, for the falling streak and the board).
The glyphs are drawn here, as strokes (digits, a few symbols and katakana, all mirrored as in the film),
so they look the same on every phone: no font is needed. Seeded, so the output is always the same: change the numbers here,
not in the pictures.   Run:  python3 make-coderain.py   (writes next to the script; --out DIR writes somewhere else)"""
import random, os, sys

OUT = os.path.dirname(os.path.abspath(__file__))
if "--out" in sys.argv:
    OUT = sys.argv[sys.argv.index("--out") + 1]

GW, GH = 6, 10  # a glyph is drawn in a box of 6 x 10


def f(v):
    s = ("%.2f" % v).rstrip("0").rstrip(".")
    return s if s != "-0" else "0"


# ----- the glyphs: lists of strokes (a stroke is a list of points) -----
DIGITS = [
    [[(0, 0), (6, 0), (6, 10), (0, 10), (0, 0)], [(1, 9), (5, 1)]],                      # 0, slashed
    [[(1, 2.5), (3, 0), (3, 10)], [(0, 10), (6, 10)]],                                    # 1
    [[(0, 2.5), (3, 0), (6, 2.5), (6, 4.5), (0, 10), (6, 10)]],                           # 2
    [[(0, 0), (6, 0), (3, 4), (6, 6), (6, 8), (3, 10), (0, 8.5)]],                        # 3
    [[(5, 0), (0, 6.5), (6, 6.5)], [(5, 3), (5, 10)]],                                    # 4
    [[(6, 0), (0, 0), (0, 4.5), (4.5, 4), (6, 6), (6, 8), (3, 10), (0, 9)]],              # 5
    [[(5, 0), (1, 4), (0, 8), (3, 10), (6, 8), (5.5, 5), (1, 6)]],                        # 6
    [[(0, 0), (6, 0), (2, 10)]],                                                          # 7
    [[(0, 0), (6, 0), (6, 10), (0, 10), (0, 0)], [(0, 5), (6, 5)]],                       # 8
    [[(1, 10), (5, 6), (6, 2), (3, 0), (0, 2), (0.5, 5), (5, 4)]],                        # 9
]
dot = lambda x, y: [(x, y), (x + 0.01, y)]  # a round dot (the stroke has round caps)
SYMBOLS = [
    [dot(3, 2.5), dot(3, 7.5)],                                                          # :
    [dot(3, 9.5)],                                                                       # .
    [[(0, 3.5), (6, 3.5)], [(0, 6.5), (6, 6.5)]],                                        # =
    [[(3, 1.5), (3, 8.5)], [(0, 5), (6, 5)]],                                            # +
    [[(3, 1), (3, 9)], [(0.5, 3), (5.5, 7)], [(0.5, 7), (5.5, 3)]],                      # *
    [[(5, 0.5), (1, 5), (5, 9.5)]],                                                      # <
    [[(1, 0.5), (5, 5), (1, 9.5)]],                                                      # >
    [[(3, 0), (3, 10)]],                                                                 # |
    [[(0, 0), (6, 0), (0, 10), (6, 10)]],                                                # Z
    [[(0, 0), (6, 0)], [(3, 0), (3, 10)]],                                               # T
    [[(0, 0), (0, 10)], [(6, 0), (6, 10)], [(0, 5), (6, 5)]],                            # H
    [[(2, 0), (2, 3)], [(4, 0), (4, 3)]],                                                # "
    [[(0, 5), (3, 0), (6, 5), (3, 10), (0, 5)]],                                         # a diamond
]


# Katakana, drawn in a few plain strokes each (6 x 10, as in the film's code, mirrored below): the signs a reader knows, not made up.
KATAKANA = [
    [[(0.5, 2), (5.5, 2), (4.5, 5.5), (1.5, 9.5)], [(2.5, 5.5), (1, 9.5)]],                                                    # a
    [[(5, 1), (1.5, 5.5)], [(3.8, 3.5), (3.8, 9.5)]],                                                                          # i
    [[(3, 0.5), (3, 2.2)], [(0.7, 2.8), (5.3, 2.8), (5.3, 5), (2.5, 9.5)], [(0.7, 2.8), (0.7, 5.5)]],                          # u
    [[(1, 2.5), (5, 2.5)], [(3, 2.5), (3, 8.5)], [(0.5, 8.5), (5.5, 8.5)]],                                                    # e
    [[(0.5, 3.5), (5.5, 3.5)], [(3.5, 0.5), (3.5, 9.5), (1.5, 8.5)], [(3.5, 4), (0.8, 8.5)]],                                  # o
    [[(0.5, 3.5), (5.5, 3.5), (5.3, 8), (4, 9)], [(3.2, 0.8), (2.6, 5.5), (1, 9.3)]],                                          # ka
    [[(0.8, 3), (5.2, 2)], [(0.8, 6), (5.2, 5)], [(3.2, 0.5), (2.8, 9.5)]],                                                    # ki
    [[(4, 0.8), (1.5, 4.5)], [(1.5, 3.5), (5.5, 3.5), (4.5, 6.5), (1.5, 9.5)]],                                                # ku
    [[(3.5, 0.8), (1, 4)], [(1.2, 3.5), (5.5, 3.5)], [(3.8, 3.5), (3, 6.5), (1.5, 9.5)]],                                      # ke
    [[(0.8, 2.5), (5.2, 2.5), (5.2, 8.5), (0.8, 8.5)]],                                                                        # ko
    [[(0.5, 3.5), (5.5, 3.5)], [(2, 1), (2, 5.5)], [(4.3, 1), (4.3, 5.5)], [(3.3, 3.5), (3.3, 9.5), (1.5, 8.5)]],              # sa
    [[(1, 2), (2, 3.2)], [(0.5, 5), (2, 6.2)], [(1.5, 9), (5.5, 3)]],                                                          # shi
    [[(0.8, 2.5), (5.2, 2.5), (2.5, 6)], [(2.5, 5.5), (5.5, 9.5)]],                                                            # su
    [[(0.5, 4.5), (5.5, 3.5)], [(3, 0.8), (3, 8.5), (5.5, 8.5)], [(4.5, 2.5), (4.5, 6)]],                                      # se
    [[(1.5, 1.5), (2.5, 4)], [(5, 1), (3.5, 5), (1.5, 9.5)]],                                                                  # so
    [[(3.5, 0.8), (1, 4)], [(1.2, 3.5), (5.5, 3.5), (4.5, 6.5), (1.5, 9.5)], [(2.8, 6), (4.5, 7.5)]],                          # ta
    [[(1, 2), (5, 1.2)], [(0.5, 5), (5.5, 5)], [(3, 2), (3, 6), (1.5, 9.3)]],                                                  # chi
    [[(0.8, 1.5), (1.8, 4)], [(2.8, 1), (3.8, 3.5)], [(5.5, 1), (4, 5), (1.5, 9.5)]],                                          # tsu
    [[(1, 1.5), (5, 1.5)], [(0.5, 4.5), (5.5, 4.5)], [(3, 4.5), (3, 6), (1.5, 9.3)]],                                          # te
    [[(2, 0.8), (2, 9.5)], [(2, 4), (5, 6)]],                                                                                  # to
    [[(0.5, 3.5), (5.5, 3.5)], [(3.5, 0.8), (3.5, 3.5), (1, 9.3)]],                                                            # na
    [[(1, 3), (5, 3)], [(0.5, 8), (5.5, 8)]],                                                                                  # ni
    [[(5, 1), (1.5, 9.3)]],                                                                                                    # no
    [[(2.5, 2), (0.8, 9)], [(3.8, 2), (5.3, 9)]],                                                                              # ha
    [[(1.5, 1), (1.5, 8.5), (5.5, 8.5)], [(1.5, 4.5), (5, 3)]],                                                                # hi
    [[(0.8, 2.5), (5.2, 2.5), (4.5, 6), (1.5, 9)]],                                                                            # fu
    [[(0.5, 6.5), (2.8, 3), (5.5, 7.5)]],                                                                                      # he
    [[(0.5, 3.5), (5.5, 3.5)], [(3, 0.8), (3, 9.5)], [(1.2, 5.5), (0.5, 8.5)], [(4.8, 5.5), (5.5, 8.5)]],                      # ho
    [[(0.8, 2.5), (5.2, 2.5), (2.5, 6.5)], [(2.5, 5.5), (5, 9)]],                                                              # ma
    [[(1.2, 1.5), (4.8, 2.5)], [(1.2, 4.5), (4.8, 5.5)], [(1.2, 7.5), (4.8, 8.5)]],                                            # mi
    [[(5, 2), (1, 9)], [(1, 3.5), (5.5, 9)]],                                                                                  # me
    [[(1, 2.5), (5.2, 2.5)], [(1, 5.5), (5.2, 5.5)], [(3, 1), (3, 8), (4.5, 9), (5.5, 8.2)]],                                  # mo
    [[(1, 4), (5.2, 3)], [(3.5, 0.8), (2, 6), (0.8, 9)], [(5, 3), (3.5, 9)]],                                                  # ya
    [[(1, 3), (4.8, 3), (4.8, 8)], [(0.5, 8), (5.5, 8)]],                                                                      # yu
    [[(0.8, 2), (5, 2), (5, 8), (0.8, 8)], [(0.8, 5), (5, 5)]],                                                                # yo
    [[(1.2, 1.5), (4.8, 1.5)], [(0.7, 4.2), (5.3, 4.2), (4.8, 6.5), (1.5, 9.3)]],                                              # ra
    [[(1.8, 1), (1.8, 6)], [(4.5, 1), (4.5, 6.5), (2.8, 9.3)]],                                                                # ri
    [[(1.5, 1), (1.5, 8.5), (5.5, 4)]],                                                                                        # re
    [[(1, 2), (5, 2), (5, 8.5), (1, 8.5), (1, 2)]],                                                                            # ro
    [[(1, 2.5), (1, 5.5)], [(1, 2.5), (5.3, 2.5), (5.3, 5), (2.5, 9.5)]],                                                      # wa
    [[(0.8, 2.2), (2, 3.4)], [(1, 8.8), (5.5, 5)]],                                                                            # n
]


def build_glyphs():
    glyphs = DIGITS + KATAKANA + SYMBOLS
    out = []
    for g in glyphs:  # mirrored, as in the film
        d = ""
        for stroke in g:
            pts = [(GW - x, y) for x, y in stroke]
            d += "M" + "L".join(f(x) + " " + f(y) for x, y in pts)
        out.append(d)
    return out


GLYPHS = build_glyphs()
# which glyph falls: all of them, the katakana twice (as in the film, they are most of what falls)
PICK = list(range(len(GLYPHS))) + list(range(len(DIGITS), len(DIGITS) + len(KATAKANA)))
DEFS = "".join('<path id="g%d" d="%s"/>' % (i, d) for i, d in enumerate(GLYPHS))

HEAD, NEXT, BODY = "#6dfc70", "#4cf04f", "#37cc3c"  # the greens of the film frame (sampled from a reference picture: the glyphs average rgb 58 207 63, the brightest 76 247 78)


def glyph_use(i, x, y, s, color, opacity, width=None):
    extra = ' stroke-width="%s"' % f(width) if width else ""
    return '<use href="#g%d" transform="translate(%s %s) scale(%s)" stroke="%s" opacity="%s"%s/>' % (i, f(x), f(y), f(s), color, f(opacity), extra)


def column(rnd, cx, cy0, cellh, rows, wrap_rows, s, length, head, glow, out, halo=0):
    """One falling column: `length` glyphs ending in the head at row `head` (rows wrap round at `wrap_rows` if given)."""
    for k in range(length):
        row = head - k
        if wrap_rows:
            row %= wrap_rows
        elif row < 0 or row >= rows:
            continue
        i = rnd.choice(PICK)
        y = cy0 + row * cellh + (cellh - GH * s) / 2
        x = cx + (0 if False else 0)
        if k == 0:
            if glow:
                out.append(glyph_use(i, x, y, s, BODY, 0.28, 3.2))
            elif halo:
                out.append(glyph_use(i, x, y, s, BODY, 0.3, 3.4 / s))
            out.append(glyph_use(i, x, y, s, HEAD, 1))
        elif k == 1:
            out.append(glyph_use(i, x, y, s, NEXT, 0.95))
        else:
            fade = (1 - k / length) ** 1.35
            op = 0.07 + 0.88 * fade
            if rnd.random() < 0.18:
                op *= 0.45  # a glyph that flickers dim
            if halo:  # a soft halo under the glyph: the bloom of the film
                out.append(glyph_use(i, x, y, s, BODY, op * halo, 3.4 / s))
            out.append(glyph_use(i, x, y, s, BODY, op))


def rain_tile(name, cellw, cellh, s, density, lmin, lmax, stroke, seed, glow, halo=0):
    """A tile 360 x 720 of falling code. Rows wrap round, so the tile repeats without a seam."""
    rnd = random.Random(seed)
    cols, rows = int(360 / cellw), int(720 / cellh)
    out = []
    for c in range(cols):
        if rnd.random() > density:
            continue
        length = rnd.randint(lmin, lmax)
        column(rnd, c * cellw + (cellw - GW * s) / 2, 0, cellh, rows, rows, s, length, rnd.randrange(rows), glow, out, halo)
    svg = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<!-- Code Rain rain, %s layer: a screen of falling code, %d columns by %d rows, drawn once (make-coderain.py). It slides down one row at a time and repeats. -->\n'
           '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="360" height="720" viewBox="0 0 360 720">\n'
           '<defs>%s</defs>\n<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="%s">\n%s\n</g>\n</svg>\n') % (name, cols, rows, DEFS, f(stroke), "\n".join(out))
    open(os.path.join(OUT, "rain-%s.svg" % name), "w").write(svg)
    return cols, rows


def column_svg():
    """One column of code, 20 x 360, the head at the bottom: the streak that falls now and then, and the board's code."""
    rnd = random.Random(31)
    out = []
    column(rnd, 20 / 2 - GW * 1.45 / 2, 0, 20, 18, None, 1.45, 18, 17, True, out)
    svg = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<!-- One falling column of Code Rain code (make-coderain.py): eighteen glyphs, the head at the bottom, fading upwards. -->\n'
           '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="360" viewBox="0 0 20 360">\n'
           '<defs>%s</defs>\n<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.1">\n%s\n</g>\n</svg>\n') % (DEFS, "\n".join(out))
    open(os.path.join(OUT, "column.svg"), "w").write(svg)


def background_svg():
    """The still sky: nearly black, a green haze low down, scan lines, and many still columns of code so a sky without its
    moving rain is not one flat colour."""
    rnd = random.Random(5)
    groups = []
    # three sizes of still code, small to big: cell w, cell h, glyph scale, share of columns, group opacity
    # the last two have their heads in the top two-fifths only, so the trails fill the top of the screen with still code
    for cellw, cellh, sc, dens, op, halo, top in ((10, 15, 1.1, .5, .9, 0, False), (14, 21, 1.5, .42, .8, .14, False), (19, 28, 2.0, .32, .7, .18, False), (10, 15, 1.1, .45, .9, 0, True), (14, 21, 1.5, .35, .8, .14, True)):
        cols, rows = 1000 // cellw, 1000 // cellh
        out = []
        for c in range(cols):
            if rnd.random() > dens:
                continue
            column(rnd, c * cellw + (cellw - GW * sc) / 2, 0, cellh, rows, None, sc, rnd.randint(10, 30), rnd.randint(8, int(rows * .42)) if top else rnd.randint(4, rows + 3), False, out, halo)
        groups.append('<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="%s" opacity="%s">\n%s\n</g>' % (f(1.2 / sc), f(op), "\n".join(out)))
    svg = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<!-- Code Rain background, the still part (make-coderain.py): a near-black sky with a green haze low down, scan lines and many still columns of code in three sizes. The falling code is drawn apart (rain-*.svg) and moved by the GPU (.bg-fx in core.css): an animation inside the picture would be redrawn by the CPU at every frame. -->\n'
           '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" width="100%%" height="100%%">\n'
           '<defs>%s\n'
           '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000502"/><stop offset=".55" stop-color="#021208"/><stop offset="1" stop-color="#000402"/></linearGradient>\n'
           '<radialGradient id="haze" cx="50%%" cy="82%%" r="62%%"><stop offset="0" stop-color="#00ff41" stop-opacity=".09"/><stop offset=".6" stop-color="#00ff41" stop-opacity=".025"/><stop offset="1" stop-color="#00ff41" stop-opacity="0"/></radialGradient>\n'
           '<radialGradient id="vig" cx="50%%" cy="50%%" r="75%%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>\n'
           '<pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#00ff41" opacity=".05"/></pattern>\n'
           '</defs>\n'
           '<rect width="1000" height="1000" fill="url(#sky)"/>\n<rect width="1000" height="1000" fill="url(#haze)"/>\n'
           '%s\n'
           '<rect width="1000" height="1000" fill="url(#scan)"/>\n<rect width="1000" height="1000" fill="url(#vig)"/>\n</svg>\n') % (DEFS, "\n".join(groups))
    open(os.path.join(OUT, "background.svg"), "w").write(svg)


if __name__ == "__main__":
    # name, cell w, cell h, glyph scale, share of columns that fall, trail length (min, max), stroke, seed, head glow
    print("far ", rain_tile("far", 8, 12, 0.8, 0.09, 10, 26, 1.4, 11, False))
    print("mid ", rain_tile("mid", 10, 16, 1.05, 0.095, 9, 22, 1.3, 12, False, 0.16))
    print("near", rain_tile("near", 12, 20, 1.4, 0.095, 8, 18, 1.15, 13, True, 0.2))
    column_svg()
    background_svg()
