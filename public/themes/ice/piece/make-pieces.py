#!/usr/bin/env python3
"""Draws the Ice pieces after the penguin (all in the frame 10 10 164 164, drawn 184 x 184, like every piece of the game):
  snowman.svg   a snowman with a top hat, a red scarf and twig arms (the still drawing)
  snowman-arm.svg, snowman-body.svg, snowman-scarf.svg   its layers: the right arm waves, the end of the scarf sways
  bear.svg   a polar bear's head with a blue scarf (the still drawing)
  bear-ear-l.svg, bear-ear-r.svg, bear-head.svg, bear-lids.svg   its layers: the ears twitch, it blinks twice
(the penguin is by hand).   Run:  python3 make-pieces.py   (writes next to the script)"""
import os

OUT = os.path.dirname(os.path.abspath(__file__))
# The frame of each piece (x y width height of the viewBox): the same for its still drawing and its layers. It is set so that the piece's
# drawing touches the frame on its longer side and is centred in it, as every piece of the game does (themes/README.md): measure it
# again after changing a drawing (the numbers are used by index.js too).
VB = {'snowman': '17.76 14.76 148.48 148.48', 'bear': '21.55 39.8 140.91 140.91'}
HEAD = '<?xml version="1.0" encoding="UTF-8"?>\n<!-- %s -->\n<svg xmlns="http://www.w3.org/2000/svg" width="184" height="184" viewBox="%s">\n'


def write(name, comment, body, piece):
    open(os.path.join(OUT, name), "w").write(HEAD % (comment, VB[piece]) + body + "</svg>\n")
    print("wrote", name)


INK = "#3a5068"
# --------------------------------------------------------------------------- the snowman
S_DEFS = """  <defs>
    <radialGradient id="snow" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#eaf2f9"/><stop offset="1" stop-color="#c3d6e8"/></radialGradient>
  </defs>
"""
TWIG = "#6b4a2b"
ARM_L = f'  <g stroke="{TWIG}" stroke-width="6" stroke-linecap="round" fill="none"><path d="M64 112 L28 96"/><path d="M42 103 L36 88"/><path d="M42 103 L32 110"/></g>\n'
ARM_R = f'  <g stroke="{TWIG}" stroke-width="6" stroke-linecap="round" fill="none"><path d="M120 112 L156 78"/><path d="M142 94 L156 100"/><path d="M146 90 L150 74"/></g>\n'
BODY = (f'  <g fill="url(#snow)" stroke="{INK}" stroke-width="5"><circle cx="92" cy="118" r="42"/><circle cx="92" cy="66" r="27"/></g>\n'
        '  <path d="M66 112 Q60 132 70 148" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="6" stroke-linecap="round"/>\n'
        '  <g fill="#222"><circle cx="92" cy="106" r="4.5"/><circle cx="92" cy="122" r="4.5"/><circle cx="92" cy="138" r="4.5"/></g>\n'
        # the hat
        '  <ellipse cx="92" cy="45" rx="31" ry="7" fill="#222" stroke="#0d0d0d" stroke-width="3"/>\n'
        '  <rect x="73" y="17" width="38" height="29" rx="4" fill="#2b2b2b" stroke="#0d0d0d" stroke-width="3"/>\n'
        '  <rect x="73" y="35" width="38" height="8" fill="#d94a56"/>\n'
        # the face
        '  <g fill="#1d1d1d"><circle cx="83" cy="62" r="3.8"/><circle cx="101" cy="62" r="3.8"/>'
        '<circle cx="80" cy="76" r="2.2"/><circle cx="85" cy="79" r="2.2"/><circle cx="92" cy="80" r="2.2"/><circle cx="99" cy="79" r="2.2"/><circle cx="104" cy="76" r="2.2"/></g>\n'
        '  <path d="M91 66 L118 72 L91 75 Z" fill="#ff8a1f" stroke="#b35a00" stroke-width="2.5" stroke-linejoin="round"/>\n'
        # the scarf round the neck
        '  <path d="M66 88 Q92 102 118 88 L117 100 Q92 114 67 100 Z" fill="#e8434f" stroke="#6b1a22" stroke-width="3" stroke-linejoin="round"/>\n'
        '  <path d="M78 96 L77 108 M92 99 L92 111 M106 96 L107 108" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>\n')
SCARF = ('  <path d="M104 100 L118 98 L126 138 L108 142 Z" fill="#e8434f" stroke="#6b1a22" stroke-width="3" stroke-linejoin="round"/>\n'
         '  <path d="M107 114 L121 112 M109 127 L124 124" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>\n'
         '  <path d="M108 142 L126 138 L128 150 L124 146 L120 152 L116 146 L110 152 Z" fill="#e8434f" stroke="#6b1a22" stroke-width="2.5" stroke-linejoin="round"/>\n')

# --------------------------------------------------------------------------- the polar bear
B_DEFS = """  <defs>
    <radialGradient id="fur" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#e8f0f7"/><stop offset="1" stop-color="#c3d6e8"/></radialGradient>
    <radialGradient id="muzzle" cx=".5" cy=".3" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dde9f3"/></radialGradient>
    <linearGradient id="scarf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#58a8e8"/><stop offset="1" stop-color="#2f7cc4"/></linearGradient>
  </defs>
"""
EAR_L = f'  <circle cx="46" cy="60" r="17" fill="url(#fur)" stroke="{INK}" stroke-width="5"/><circle cx="47" cy="62" r="8" fill="#d4c3cc"/>\n'
EAR_R = f'  <circle cx="138" cy="60" r="17" fill="url(#fur)" stroke="{INK}" stroke-width="5"/><circle cx="137" cy="62" r="8" fill="#d4c3cc"/>\n'
FACE = (f'  <circle cx="92" cy="102" r="52" fill="url(#fur)" stroke="{INK}" stroke-width="5"/>\n'
        '  <path d="M56 78 Q64 58 88 52" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="6" stroke-linecap="round"/>\n'
        '  <ellipse cx="92" cy="118" rx="27" ry="21" fill="url(#muzzle)" stroke="#9fb3c6" stroke-width="3"/>\n'
        '  <path d="M80 106 Q92 98 104 106 Q102 117 92 120 Q82 117 80 106 Z" fill="#1c2430"/><ellipse cx="88" cy="105" rx="4.5" ry="2" fill="#fff" opacity=".6"/>\n'
        '  <path d="M92 120 V127 M92 127 Q84 135 76 129 M92 127 Q100 135 108 129" fill="none" stroke="#1c2430" stroke-width="3.5" stroke-linecap="round"/>\n'
        '  <g fill="#1c2430"><circle cx="72" cy="94" r="5.5"/><circle cx="112" cy="94" r="5.5"/></g><g fill="#fff"><circle cx="70.3" cy="92" r="2"/><circle cx="110.3" cy="92" r="2"/></g>\n'
        '  <g fill="#ff9fb4" opacity=".55"><ellipse cx="58" cy="114" rx="7" ry="4.5"/><ellipse cx="126" cy="114" rx="7" ry="4.5"/></g>\n'
        # the scarf
        '  <path d="M42 146 Q92 168 142 146 L148 162 Q92 186 36 162 Z" fill="url(#scarf)" stroke="#1c4a78" stroke-width="4" stroke-linejoin="round"/>\n'
        '  <path d="M62 158 L60 172 M82 164 L80 178 M102 164 L104 178 M122 158 L124 172" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/>\n')
LIDS = ('  <g fill="#eaf1f8"><circle cx="72" cy="94" r="8.5"/><circle cx="112" cy="94" r="8.5"/></g>\n'
        '  <path d="M64 94 Q72 101 80 94 M104 94 Q112 101 120 94" fill="none" stroke="#1c2430" stroke-width="4" stroke-linecap="round"/>\n')

if __name__ == "__main__":
    write("snowman.svg", "Ice theme piece: a snowman with a top hat, a red scarf and twig arms (the still drawing; the game draws it in layers, snowman-*.svg, see index.js).", S_DEFS + ARM_L + ARM_R + BODY + SCARF, "snowman")
    write("snowman-arm.svg", "The right arm of the snowman (make-pieces.py): it waves (index.js). It is behind the body.", S_DEFS + ARM_R, "snowman")
    write("snowman-body.svg", "The snowman without its right arm and the end of its scarf (make-pieces.py).", S_DEFS + ARM_L + BODY, "snowman")
    write("snowman-scarf.svg", "The end of the snowman's scarf (make-pieces.py): it sways (index.js).", S_DEFS + SCARF, "snowman")
    write("bear.svg", "Ice theme piece: a polar bear's head with a blue scarf (the still drawing; the game draws it in layers, bear-*.svg, see index.js).", B_DEFS + EAR_L + EAR_R + FACE, "bear")
    write("bear-ear-l.svg", "The left ear of the polar bear (make-pieces.py): it twitches (index.js). It is behind the head.", B_DEFS + EAR_L, "bear")
    write("bear-ear-r.svg", "The right ear of the polar bear (make-pieces.py): it twitches (index.js). It is behind the head.", B_DEFS + EAR_R, "bear")
    write("bear-head.svg", "The head of the polar bear with its scarf (make-pieces.py).", B_DEFS + FACE, "bear")
    write("bear-lids.svg", "The closed eyes of the polar bear (make-pieces.py): they come over the open ones when it blinks (index.js).", B_DEFS + LIDS, "bear")
