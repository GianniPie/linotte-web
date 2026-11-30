#!/usr/bin/env python3
"""Draws the Code Rain theme's previews for the options: background/preview.png (205 x 205, rounded corner 14.4%),
board/preview.png (205 x 205) and dice/preview.png (220 x 220, from dice/preview.svg: macOS only), with the same glyphs as the sky (background/make-coderain.py), and the
digital snow of the board's glitch, board/glitch-noise.png (a 128 x 128 tile).
Seeded, so the output is always the same.   Run:  python3 make-previews.py   (needs Pillow)"""
import importlib.util, os, random
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("make_coderain", os.path.join(HERE, "background", "make-coderain.py"))
mm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mm)

SS = 4  # drawn four times as big, then shrunk: smooth edges


def strokes_of(d):
    """The strokes of a glyph path ("M3 2.5L2.99 2.5M...") as lists of points."""
    return [[tuple(float(v) for v in pt.split()) for pt in part.split("L")] for part in d.split("M") if part]


GLYPHS = [strokes_of(d) for d in mm.GLYPHS]


def hexrgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def lerp(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def vgrad(w, h, stops):
    """A vertical gradient image from [(position 0..1, '#rrggbb'), ...]."""
    img = Image.new("RGB", (w, h))
    px = ImageDraw.Draw(img)
    for y in range(h):
        t = y / max(1, h - 1)
        for (p0, c0), (p1, c1) in zip(stops, stops[1:]):
            if p0 <= t <= p1:
                px.line([(0, y), (w, y)], fill=lerp(hexrgb(c0), hexrgb(c1), (t - p0) / (p1 - p0 or 1)))
                break
    return img


def draw_glyph(layer, gi, x, y, s, color, alpha, width):
    d = ImageDraw.Draw(layer)
    col = color + (round(255 * alpha),)
    w = max(1, round(width * s * SS))
    for stroke in GLYPHS[gi]:
        pts = [((x + px * s) * SS, (y + py * s) * SS) for px, py in stroke]
        d.line(pts, fill=col, width=w, joint="curve")
        for px, py in pts:  # round caps
            d.ellipse([px - w / 2, py - w / 2, px + w / 2, py + w / 2], fill=col)


def rain(size, cellw, cellh, s, density, lmin, lmax, mul, seed, glow, width=1.3, off=(0, 0)):
    """A transparent layer of falling code (the same look as rain-*.svg, not wrapped)."""
    rnd = random.Random(seed)
    layer = Image.new("RGBA", (size * SS, size * SS), (0, 0, 0, 0))
    cols, rows = int(size / cellw) + 1, int(size / cellh) + 1
    for c in range(cols):
        if rnd.random() > density:
            continue
        length, head = rnd.randint(lmin, lmax), rnd.randint(lmin // 2, rows + 1)
        for k in range(length):
            row = head - k
            if row < 0 or row >= rows:
                continue
            gi = rnd.randrange(len(GLYPHS))
            x, y = off[0] + c * cellw + (cellw - mm.GW * s) / 2, off[1] + row * cellh + (cellh - mm.GH * s) / 2
            if k == 0:
                if glow:
                    draw_glyph(layer, gi, x, y, s, hexrgb("#00ff41"), .28 * mul, width * 2.4)
                draw_glyph(layer, gi, x, y, s, hexrgb(mm.HEAD), mul, width)
            elif k == 1:
                draw_glyph(layer, gi, x, y, s, hexrgb(mm.NEXT), .95 * mul, width)
            else:
                a = (.07 + .88 * (1 - k / length) ** 1.35) * (.45 if rnd.random() < .18 else 1)
                draw_glyph(layer, gi, x, y, s, hexrgb(mm.BODY), a * mul, width)
    return layer


def over(img, fn):
    """Draws on a transparent layer with fn(ImageDraw) and lays it over img (a translucent line drawn straight on an RGBA
    image would replace the pixels instead of tinting them)."""
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    fn(ImageDraw.Draw(layer))
    return Image.alpha_composite(img, layer)


def rounded_mask(size, radius):
    m = Image.new("L", (size * SS, size * SS), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, size * SS - 1, size * SS - 1], radius * SS, fill=255)
    return m


def finish(img, size, radius, path):
    img = img.convert("RGBA")
    if radius:
        img.putalpha(rounded_mask(size, radius))
    img.resize((size, size), Image.LANCZOS).save(path, optimize=True)
    print("wrote", os.path.relpath(path, HERE))


def background_preview():
    n = 205
    img = vgrad(n * SS, n * SS, [(0, "#000502"), (.55, "#021208"), (1, "#000402")]).convert("RGBA")
    haze = Image.new("RGBA", img.size, (0, 0, 0, 0))
    hd = ImageDraw.Draw(haze)
    for r in range(110, 0, -6):  # a green haze low down
        a = round(40 * (1 - r / 110) ** 1.4)
        hd.ellipse([(n / 2 - r * 1.6) * SS, (n * .85 - r) * SS, (n / 2 + r * 1.6) * SS, (n * .85 + r) * SS], fill=(0, 255, 65, a))
    img = Image.alpha_composite(img, haze)
    top = Image.new("RGBA", img.size, (0, 0, 0, 0))  # the green haze at the top (behind the rain and the icons)
    td = ImageDraw.Draw(top)
    band = round(n * .62) * SS
    stops = [(0, (21, 88, 20, .5)), (.4, (14, 62, 15, .26)), (1, (8, 34, 10, 0))]
    for y in range(band):
        t = y / band
        for (p0, c0), (p1, c1) in zip(stops, stops[1:]):
            if p0 <= t <= p1:
                k = (t - p0) / (p1 - p0)
                c = [c0[i] + (c1[i] - c0[i]) * k for i in range(4)]
                td.line([(0, y), (n * SS, y)], fill=(round(c[0]), round(c[1]), round(c[2]), round(255 * c[3])))
                break
    img = Image.alpha_composite(img, top)
    lit = Image.new("RGBA", img.size, (0, 0, 0, 0))  # lights up towards the middle
    ImageDraw.Draw(lit).ellipse([(n * .5 - n * .62) * SS, -n * .55 * SS, (n * .5 + n * .62) * SS, n * .5 * SS], fill=(54, 210, 54, 185))
    img = Image.alpha_composite(img, lit.filter(ImageFilter.GaussianBlur(26 * SS)))
    # far, mid, near, as in the sky (a little smaller so more of the signs show)
    for args in [(6, 9, .7, .5, 6, 14, .5, 21, False, 1.4), (8, 12, .95, .5, 6, 12, .75, 22, False, 1.3), (10, 16, 1.2, .45, 6, 10, 1, 23, True, 1.15)]:
        cw, ch, s, dens, lmin, lmax, mul, seed, glow, wd = args
        img = Image.alpha_composite(img, rain(n, cw, ch, s, dens, lmin, lmax, mul, seed, glow, wd))
    scan = Image.new("RGBA", img.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(scan)
    for y in range(0, n * SS, 4 * SS):
        sd.line([(0, y), (n * SS, y)], fill=(0, 255, 65, 14), width=SS)
    img = Image.alpha_composite(img, scan)
    finish(img, n, 29.5, os.path.join(HERE, "background", "preview.png"))


def board_preview():
    n, r = 205, 20
    img = vgrad(n * SS, n * SS, [(0, "#0b3a1a"), (1, "#020d06")]).convert("RGBA")
    d = ImageDraw.Draw(img)
    pad, gap = 6 * SS, 0  # the tiles meet, inside the frame, as on the live board
    tile = (n * SS - 2 * pad - 2 * gap) // 3
    for i in range(3):
        for j in range(3):
            x, y = pad + i * (tile + gap), pad + j * (tile + gap)
            t = vgrad(tile, tile, [(0, "#07230f"), (.6, "#031009"), (1, "#020b06")])
            m = Image.new("L", (tile, tile), 0)
            ImageDraw.Draw(m).rounded_rectangle([0, 0, tile - 1, tile - 1], 2 * SS, fill=255)
            img.paste(t, (x, y), m)
            d.rounded_rectangle([x, y, x + tile - 1, y + tile - 1], 2 * SS, outline=(15, 106, 46), width=round(1.5 * SS))
            img = over(img, lambda dd, x=x, y=y: dd.rounded_rectangle([x + 2 * SS, y + 2 * SS, x + tile - 3 * SS, y + tile - 3 * SS], 2 * SS, outline=(0, 255, 65, 40), width=SS))
            d = ImageDraw.Draw(img)
    # the glitch that visits the board (board/index.js, board.css .cr-glitch): a veil of digital snow over everything, and a few bands of
    # interference (green, magenta, cyan) with the tiles under each slipped a little to the side
    snow = Image.open(os.path.join(HERE, "board", "glitch-noise.png")).convert("RGBA")
    snow = snow.resize((snow.width * SS, snow.height * SS), Image.NEAREST)
    def snow_over(w, h, alpha, ox=0, oy=0):
        layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        for yy in range(-oy % snow.height - snow.height, h, snow.height):
            for xx in range(-ox % snow.width - snow.width, w, snow.width):
                layer.paste(snow, (xx, yy))
        layer.putalpha(layer.getchannel("A").point(lambda v: round(v * alpha)))
        return layer
    W = n * SS
    base = img.copy()  # (the frame is not touched by the glitch: put back after it)
    bands = [(44, 16, 7, (0, 255, 65)), (98, 13, -6, (255, 0, 110)), (146, 11, 5, (0, 230, 255))]  # top, height, slip to the side (px), colour
    for top, height, dx, col in bands:
        y0, y1 = top * SS, (top + height) * SS
        strip = img.crop((0, y0, W, y1))
        img.paste(strip, (dx * SS, y0))
        tint = Image.new("RGBA", (W, y1 - y0), col + (60,))
        img.alpha_composite(tint, (0, y0))
        img.alpha_composite(snow_over(W, y1 - y0, .95, ox=17 * SS * len(col) + top), (0, y0))
        img = over(img, lambda dd, y0=y0, y1=y1: [dd.line([(0, y0), (W, y0)], fill=(150, 255, 180, 110), width=SS), dd.line([(0, y1), (W, y1)], fill=(150, 255, 180, 110), width=SS)])
    img.alpha_composite(snow_over(W, W, .2))
    around = Image.new("L", img.size, 255)
    ImageDraw.Draw(around).rectangle([pad, pad, W - pad - 1, W - pad - 1], fill=0)
    img.paste(base, (0, 0), around)
    # a green sheen across, as the board's (board.css .grid::after)
    band = Image.new("L", img.size, 0)
    ImageDraw.Draw(band).polygon([(n * SS * .30, n * SS * 1.25), (n * SS * .62, n * SS * -.25), (n * SS * .80, n * SS * -.25), (n * SS * .48, n * SS * 1.25)], fill=26)
    band = band.filter(ImageFilter.GaussianBlur(12 * SS))
    sheen = Image.merge("RGBA", (Image.new("L", img.size, 0), Image.new("L", img.size, 255), Image.new("L", img.size, 65), band))
    img = Image.alpha_composite(img, sheen)
    img = over(img, lambda dd: [dd.line([(0, y), (n * SS, y)], fill=(0, 255, 65, 16), width=SS) for y in range(0, n * SS, 4 * SS)])
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([SS, SS, n * SS - SS - 1, n * SS - SS - 1], r * SS, outline=(13, 107, 47), width=5 * SS)
    img = over(img, lambda dd: dd.rounded_rectangle([5 * SS, 5 * SS, n * SS - 5 * SS - 1, n * SS - 5 * SS - 1], (r - 4) * SS, outline=(90, 255, 140, 90), width=SS))
    finish(img, n, r, os.path.join(HERE, "board", "preview.png"))


def dice_preview():
    """The die with one, for the options: dice/preview.svg (made by dice/make-dice.py) drawn by macOS's own renderer (qlmanage, on a
    white page and not at the size asked), cut out of the page by its edge and laid on a clear 220 x 220 picture like the other
    dice previews (the die fills it but for 3 pixels on each side, as in the drawing)."""
    import subprocess, tempfile
    n = 220
    svg = os.path.join(HERE, "dice", "preview.svg")
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(["qlmanage", "-t", "-s", "880", "-o", tmp, svg], check=True, capture_output=True)
        page = Image.open(os.path.join(tmp, "preview.svg.png")).convert("RGB")
    # the die is everything that is not the white page: find its box
    dark = page.point(lambda v: 255 if v < 245 else 0).convert("L")
    box = dark.getbbox()
    die = page.crop(box).resize((n - 6, n - 6), Image.LANCZOS).convert("RGBA")
    mask = Image.new("L", die.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, die.width - 1, die.height - 1], 35, fill=255)
    img = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    img.paste(die, (3, 3), mask)
    path = os.path.join(HERE, "dice", "preview.png")
    img.save(path, optimize=True)
    print("wrote", os.path.relpath(path, HERE))


def noise_tile():
    """Digital snow for the board's glitch bands: a tile of green dots and short dashes, mostly transparent."""
    rnd = random.Random(9)
    n = 128
    img = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    px = img.load()
    for y in range(n):
        x = 0
        while x < n:
            if rnd.random() < .06:  # a dash
                run, a = rnd.randint(2, 9), rnd.randint(110, 230)
            elif rnd.random() < .14:  # a dot
                run, a = 1, rnd.randint(50, 170)
            else:
                x += 1
                continue
            g = rnd.randint(150, 255)
            for k in range(run):
                if x + k < n:
                    px[x + k, y] = (round(g * .35), g, round(g * .4), a)
            x += run + 1
    path = os.path.join(HERE, "board", "glitch-noise.png")
    img.save(path, optimize=True)
    print("wrote", os.path.relpath(path, HERE))


if __name__ == "__main__":
    noise_tile()
    background_preview()
    board_preview()
    dice_preview()
