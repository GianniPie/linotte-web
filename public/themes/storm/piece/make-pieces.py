#!/usr/bin/env python3
"""Draws the Storm pieces after the umbrella (all in the frame 10 10 164 164, drawn 184 x 184, like every piece of the game):
  nimbus.svg   a thundercloud with a grumpy face and a yellow bolt (the still drawing)
  nimbus-cloud.svg, nimbus-bolt.svg, nimbus-glow.svg, nimbus-drops.svg   its layers: the bolt flashes and lights the cloud, drops fall
  boot.svg   a yellow rain boot standing in a puddle (the still drawing)
  boot-puddle.svg, boot.svg, boot-ripple.svg, boot-splash.svg   its layers: the boot hops, the puddle rings, drops fly up
(the umbrella is by hand).   Run:  python3 make-pieces.py   (writes next to the script)"""
import os

OUT = os.path.dirname(os.path.abspath(__file__))
# The frame of each piece (x y width height of the viewBox): the same for its still drawing and its layers. It is set so that the piece's
# drawing touches the frame on its longer side and is centred in it, as every piece of the game does (themes/README.md): measure it
# again after changing a drawing (the numbers are used by index.js too).
VB = {'nimbus': '28.07 36.82 135.86 135.86', 'boot': '13.97 18.72 156.06 156.06'}
HEAD = '<?xml version="1.0" encoding="UTF-8"?>\n<!-- %s -->\n<svg xmlns="http://www.w3.org/2000/svg" width="184" height="184" viewBox="%s">\n'


def write(name, comment, body, piece):
    open(os.path.join(OUT, name), "w").write(HEAD % (comment, VB[piece]) + body + "</svg>\n")
    print("wrote", name)


INK = "#1d2433"
# ------------------------------------------------------------------ the thundercloud
CIRCLES = [(58, 92, 24), (86, 74, 32), (122, 82, 28), (76, 104, 24), (110, 106, 26), (138, 98, 20)]
CLOUD_SHAPE = "".join('<circle cx="%d" cy="%d" r="%d"/>' % c for c in CIRCLES) + '<rect x="56" y="92" width="86" height="32" rx="16"/>'
N_DEFS = """  <defs>
    <linearGradient id="cloud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cdd8ea"/><stop offset="1" stop-color="#7385a3"/></linearGradient>
    <linearGradient id="bolt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff27a"/><stop offset="1" stop-color="#ffb400"/></linearGradient>
  </defs>
"""
CLOUD = (f'  <g fill="{INK}" stroke="{INK}" stroke-width="9" stroke-linejoin="round">{CLOUD_SHAPE}</g>\n'
         f'  <g fill="url(#cloud)">{CLOUD_SHAPE}</g>\n'
         '  <path d="M52 84 Q60 66 80 62" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="6" stroke-linecap="round"/>\n'
         '  <g fill="#fff" stroke="#1d2433" stroke-width="3"><ellipse cx="82" cy="94" rx="8" ry="9"/><ellipse cx="114" cy="94" rx="8" ry="9"/></g>\n'
         '  <g fill="#1d2433"><circle cx="84" cy="97" r="4"/><circle cx="112" cy="97" r="4"/></g>\n'
         '  <g stroke="#1d2433" stroke-width="4.5" stroke-linecap="round" fill="none"><path d="M70 80 L92 87"/><path d="M126 80 L104 87"/><path d="M89 110 Q98 103 107 110"/></g>\n')
BOLT = f'  <path d="M104 112 L80 144 H94 L84 170 L118 130 H101 Z" fill="url(#bolt)" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>\n'
GLOW = f'  <g fill="#fff">{CLOUD_SHAPE}</g>\n'


def drop(x, y):
    return f'<path d="M{x} {y - 11} C{x + 9} {y - 1} {x + 9} {y + 9} {x} {y + 9} C{x - 9} {y + 9} {x - 9} {y - 1} {x} {y - 11} Z" fill="#5fb4f0" stroke="#2b6aa8" stroke-width="3"/>'


DROPS = "  " + drop(50, 142) + drop(146, 136) + drop(124, 164) + "\n"

# ------------------------------------------------------------------ the rain boot
B_DEFS = """  <defs>
    <linearGradient id="yellow" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe45c"/><stop offset=".55" stop-color="#f6c218"/><stop offset="1" stop-color="#d99a00"/></linearGradient>
    <radialGradient id="water" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#a9dcfa"/><stop offset="1" stop-color="#5aa6dc"/></radialGradient>
  </defs>
"""
SHIFT = '  <g transform="translate(-20 0)">\n'
BOOT_INK = "#5a3d00"
PUDDLE = ('    <ellipse cx="112" cy="162" rx="58" ry="12" fill="#3b7fb8"/>\n'
          '    <ellipse cx="112" cy="160" rx="56" ry="11" fill="url(#water)" stroke="#3b7fb8" stroke-width="3"/>\n'
          '    <path d="M72 158 Q90 154 104 156" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>\n')
BOOT = ('    <path d="M64 22 H112 V92 Q112 100 122 104 L150 112 Q168 120 166 138 Q164 152 148 152 H74 Q60 152 60 138 Z" fill="url(#yellow)" stroke="%s" stroke-width="5" stroke-linejoin="round"/>\n'
        '    <rect x="62" y="22" width="52" height="14" rx="3" fill="#e6a800" stroke="%s" stroke-width="4"/>\n'
        '    <path d="M74 46 V98" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="6" stroke-linecap="round"/>\n'
        '    <rect x="58" y="140" width="110" height="14" rx="7" fill="#333" stroke="#1a1a1a" stroke-width="3"/>\n'
        '    <path d="M64 70 H112" stroke="%s" stroke-opacity=".5" stroke-width="3"/>\n') % (BOOT_INK, BOOT_INK, BOOT_INK)
RIPPLE = '    <ellipse cx="112" cy="160" rx="42" ry="8" fill="none" stroke="#fff" stroke-width="4"/>\n'
SPLASH = "    " + "".join('<circle cx="%d" cy="%d" r="%d" fill="#cfeaff" stroke="#3b7fb8" stroke-width="2"/>' % c for c in [(86, 150, 5), (140, 148, 5), (112, 142, 4), (158, 154, 4)]) + "\n"


def boot(*parts):
    return SHIFT + "".join(parts) + "  </g>\n"


if __name__ == "__main__":
    write("nimbus.svg", "Storm theme piece: a thundercloud with a grumpy face and a yellow bolt (the still drawing; the game draws it in layers, nimbus-*.svg, see index.js).", N_DEFS + CLOUD + BOLT, "nimbus")
    write("nimbus-cloud.svg", "The thundercloud without its bolt (make-pieces.py).", N_DEFS + CLOUD, "nimbus")
    write("nimbus-bolt.svg", "The bolt of the thundercloud (make-pieces.py): it flashes (index.js).", N_DEFS + BOLT, "nimbus")
    write("nimbus-glow.svg", "A white cloud-shaped light over the thundercloud (make-pieces.py): it comes on with the bolt (index.js).", N_DEFS + GLOW, "nimbus")
    write("nimbus-drops.svg", "Three drops under the thundercloud (make-pieces.py): they fall (index.js).", N_DEFS + DROPS, "nimbus")
    write("boot.svg", "Storm theme piece: a yellow rain boot standing in a puddle (the still drawing; the game draws it in layers, boot-*.svg, see index.js).", B_DEFS + boot(PUDDLE, BOOT), "boot")
    write("boot-puddle.svg", "The puddle under the rain boot (make-pieces.py).", B_DEFS + boot(PUDDLE), "boot")
    write("boot-shoe.svg", "The rain boot (make-pieces.py): it hops (index.js).", B_DEFS + boot(BOOT), "boot")
    write("boot-ripple.svg", "A ring that spreads on the puddle (make-pieces.py): index.js plays it when the boot lands.", B_DEFS + boot(RIPPLE), "boot")
    write("boot-splash.svg", "Drops of the puddle (make-pieces.py): they fly up when the boot lands (index.js).", B_DEFS + boot(SPLASH), "boot")
