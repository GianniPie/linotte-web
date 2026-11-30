#!/usr/bin/env python3
"""Draws the Spring pieces after the ladybird (all in the frame 10 10 164 164, drawn 184 x 184, like every piece of the game):
  tulip.svg   a pink tulip with two leaves (the still drawing)
  tulip-stem.svg, tulip-petal-l.svg, tulip-petal-r.svg, tulip-petal-c.svg   its layers: the petals open and close
  egg.svg   an egg with a zigzag crack (the still drawing)
  egg-chick.svg, egg-bottom.svg, egg-cap.svg   its layers: the cap lifts and a chick looks out
(the ladybird is by hand).   Run:  python3 make-pieces.py   (writes next to the script)"""
import os

OUT = os.path.dirname(os.path.abspath(__file__))
# The frame of each piece (x y width height of the viewBox): the same for its still drawing and its layers. It is set so that the piece's
# drawing touches the frame on its longer side and is centred in it, as every piece of the game does (themes/README.md): measure it
# again after changing a drawing (the numbers are used by index.js too).
VB = {'tulip': '16.74 30.74 152.53 152.53', 'egg': '13.72 18.72 156.57 156.57'}
HEAD = '<?xml version="1.0" encoding="UTF-8"?>\n<!-- %s -->\n<svg xmlns="http://www.w3.org/2000/svg" width="184" height="184" viewBox="%s">\n'


def write(name, comment, body, piece):
    open(os.path.join(OUT, name), "w").write(HEAD % (comment, VB[piece]) + body + "</svg>\n")
    print("wrote", name)


# ---------------------------------------------------------------------------- the tulip
T_DEFS = """  <defs>
    <linearGradient id="pink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8db2"/><stop offset=".5" stop-color="#e8457a"/><stop offset="1" stop-color="#b02255"/></linearGradient>
    <linearGradient id="pinkC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffa6c4"/><stop offset=".55" stop-color="#ee5c8c"/><stop offset="1" stop-color="#c22d62"/></linearGradient>
    <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8bdc6c"/><stop offset="1" stop-color="#3a9a3a"/></linearGradient>
  </defs>
"""
PETAL_INK = "#5a0f2e"
STEM = ('  <path d="M92 104 C97 128 88 150 92 174" fill="none" stroke="#1f5a24" stroke-width="17" stroke-linecap="round"/>\n'
        '  <path d="M92 104 C97 128 88 150 92 174" fill="none" stroke="#4aa844" stroke-width="11" stroke-linecap="round"/>\n'
        '  <path d="M90 108 C94 128 87 146 89 164" fill="none" stroke="#9be07c" stroke-width="3" stroke-linecap="round" opacity=".7"/>\n'
        '  <g fill="url(#leaf)" stroke="#1f5a24" stroke-width="4" stroke-linejoin="round">'
        '<path d="M88 156 C60 158 40 136 34 110 C64 114 84 130 88 156 Z"/><path d="M96 142 C124 144 146 124 152 98 C122 102 100 118 96 142 Z"/></g>\n'
        '  <g stroke="#1f5a24" stroke-width="2.5" fill="none" stroke-linecap="round"><path d="M86 152 C70 146 56 134 46 120"/><path d="M98 138 C114 132 130 120 142 108"/></g>\n')
PETAL_L = f'  <path d="M92 106 C58 108 46 74 58 44 C82 54 96 80 92 106 Z" fill="url(#pink)" stroke="{PETAL_INK}" stroke-width="5" stroke-linejoin="round"/>\n'
PETAL_R = f'  <path d="M92 106 C126 108 138 74 126 44 C102 54 88 80 92 106 Z" fill="url(#pink)" stroke="{PETAL_INK}" stroke-width="5" stroke-linejoin="round"/>\n'
PETAL_C = (f'  <path d="M92 108 C66 108 64 70 92 34 C120 70 118 108 92 108 Z" fill="url(#pinkC)" stroke="{PETAL_INK}" stroke-width="5" stroke-linejoin="round"/>\n'
           '  <path d="M80 62 Q77 80 82 94" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>\n')

# ------------------------------------------------------------------------------ the egg
E_DEFS = """  <defs>
    <linearGradient id="shell" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".6" stop-color="#f6e7c4"/><stop offset="1" stop-color="#e2cb98"/></linearGradient>
    <radialGradient id="down" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#fff08a"/><stop offset=".5" stop-color="#ffd23a"/><stop offset="1" stop-color="#e6a300"/></radialGradient>
  </defs>
"""
SHELL_INK = "#6b4e2a"
ZIG = "L52 96 L66 108 L80 94 L92 108 L104 94 L118 108 L132 96 L144 110"
BOTTOM = (f'  <path d="M40 110 {ZIG} C144 150 124 172 92 172 C60 172 40 150 40 110 Z" fill="url(#shell)" stroke="{SHELL_INK}" stroke-width="5" stroke-linejoin="round"/>\n'
          f'  <g fill="#b88a4a" opacity=".55"><ellipse cx="62" cy="136" rx="5" ry="3.5"/><ellipse cx="118" cy="130" rx="4" ry="3"/><ellipse cx="96" cy="154" rx="5" ry="3.5"/><ellipse cx="130" cy="152" rx="3.5" ry="2.5"/></g>\n')
CAP = (f'  <path d="M40 110 {ZIG} C144 70 124 22 92 22 C60 22 40 70 40 110 Z" fill="url(#shell)" stroke="{SHELL_INK}" stroke-width="5" stroke-linejoin="round"/>\n'
       f'  <g fill="#b88a4a" opacity=".55"><ellipse cx="68" cy="64" rx="5" ry="3.5"/><ellipse cx="114" cy="56" rx="4" ry="3"/><ellipse cx="100" cy="82" rx="3.5" ry="2.5"/></g>\n'
       '  <path d="M60 52 Q68 34 86 30" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round"/>\n')
CHICK = ('  <g stroke="#7a5a00" stroke-width="4" stroke-linejoin="round">\n'
         '    <ellipse cx="58" cy="94" rx="9" ry="13" fill="#f5b800" transform="rotate(-18 58 94)"/><ellipse cx="126" cy="94" rx="9" ry="13" fill="#f5b800" transform="rotate(18 126 94)"/>\n'
         '    <circle cx="92" cy="88" r="32" fill="url(#down)"/></g>\n'
         '  <path d="M84 56 Q82 46 88 44 M92 56 Q94 44 100 46 M100 57 Q106 48 112 52" fill="none" stroke="#7a5a00" stroke-width="3.5" stroke-linecap="round"/>\n'
         '  <g fill="#1d1208"><circle cx="80" cy="84" r="5"/><circle cx="104" cy="84" r="5"/></g><g fill="#fff"><circle cx="78.5" cy="82" r="1.8"/><circle cx="102.5" cy="82" r="1.8"/></g>\n'
         '  <path d="M84 94 L100 94 L92 106 Z" fill="#ff8a1f" stroke="#b35a00" stroke-width="3" stroke-linejoin="round"/>\n'
         '  <g fill="#ff7a6a" opacity=".5"><ellipse cx="68" cy="98" rx="6" ry="4"/><ellipse cx="116" cy="98" rx="6" ry="4"/></g>\n')

if __name__ == "__main__":
    write("tulip.svg", "Spring theme piece: a pink tulip with two leaves (the still drawing; the game draws it in layers, tulip-*.svg, see index.js).", T_DEFS + STEM + PETAL_L + PETAL_R + PETAL_C, "tulip")
    write("tulip-stem.svg", "The stem and the leaves of the tulip (make-pieces.py).", T_DEFS + STEM, "tulip")
    write("tulip-petal-l.svg", "The left petal of the tulip (make-pieces.py): it opens (index.js).", T_DEFS + PETAL_L, "tulip")
    write("tulip-petal-r.svg", "The right petal of the tulip (make-pieces.py): it opens (index.js).", T_DEFS + PETAL_R, "tulip")
    write("tulip-petal-c.svg", "The petal in front of the tulip (make-pieces.py): it rises a little when the others open (index.js).", T_DEFS + PETAL_C, "tulip")
    write("egg.svg", "Spring theme piece: an egg with a zigzag crack (the still drawing; the game draws it in layers, egg-*.svg, see index.js).", E_DEFS + BOTTOM + CAP, "egg")
    write("egg-chick.svg", "The chick inside the egg (make-pieces.py): it is behind the shell until the cap lifts (index.js).", E_DEFS + CHICK, "egg")
    write("egg-bottom.svg", "The lower half of the egg (make-pieces.py).", E_DEFS + BOTTOM, "egg")
    write("egg-cap.svg", "The cap of the egg (make-pieces.py): it lifts (index.js).", E_DEFS + CAP, "egg")
