#!/usr/bin/env python3
"""Draws the Pixel Camp theme (the pictures are made here, never edited by hand: change the numbers, run it). Run first
`node scripts/pixel-bake/bake.mjs` (the camp fire and the gem come from pixelfx, baked there: public/themes/pixel/LICENSE-pixelfx.txt), then this:
  background/background.svg   the still sky: a pale morning top (the game's dark icons and texts sit on it) dithered down to deep violet,
                              with its stars (they stand still); it is an SVG that holds a 180 x 390 pixel picture and keeps its top at the top of whatever shows it
  background/scenery.png      the owner's picture of the camp on the theme's grid (180 x 179), its sky transparent and its fire painted out. Anchored to the bottom of the screen, set so that the fire GIF is on its fire
  background/clouds.png (180 x 390), flies-a.png, flies-b.png (180 x 120),   glow-a.png, glow-b.png (180 x 179)   the moving layers (transparent)
  background/fire.gif, fire-still.png   the camp fire: an animated GIF of 45 pictures (15 a second, 103 x 93) made from the bake script's pictures, and its still
  dice/sprite.svg, dice/preview.png    seven faces (blank, 1 to 6), 220 x 220 each, made of pixels
  (the pieces, gem, potion and coin, come from the bake script)
  background/preview.png, board/preview.png   the previews of the options
The sky is sized by the screen's width and the scenery sits on its bottom, so a window of another shape moves neither the sky's top nor the fire.
Seeded, so the output is always the same.   Needs Pillow.   `--scenery` also makes scenery.png and the glow layers again (they are edited by hand: not made otherwise)."""
import glob, math, os, random
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = lambda *p: os.path.join(HERE, *p)
W, H = 180, 390


# ------------------------------------------------------------------ small tools
def hexrgb(h, a=255):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def lerp(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(4))


def new(w=W, h=H):
    return Image.new("RGBA", (w, h), (0, 0, 0, 0))


def put(img, x, y, col):
    if 0 <= x < img.width and 0 <= y < img.height:
        img.putpixel((x, y), col)


def rect(img, x, y, w, h, col):
    if w > 0 and h > 0:
        ImageDraw.Draw(img).rectangle([x, y, x + w - 1, y + h - 1], fill=col)


def over(img, x, y, col):
    """Blends a (possibly see-through) pixel over what is there."""
    if 0 <= x < img.width and 0 <= y < img.height:
        a = col[3] / 255
        r = img.getpixel((x, y))
        if r[3] == 0:
            img.putpixel((x, y), col)
        else:
            img.putpixel((x, y), tuple(round(col[i] * a + r[i] * (1 - a)) for i in range(3)) + (max(r[3], col[3]),))


BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
bay = lambda x, y: (BAYER[y & 3][x & 3] + 0.5) / 16

# the sky, as fractions of its height: a short pale morning at the top (a pale pink-lilac, no cream or yellow in it) (the game's dark icons read on it: the players' boxes end at 0.13), then
# lilac and violet quickly (it was pink and cream down to 0.18), deep violet at the bottom
SKY = [(0.00, "#f4e4f4"), (0.04, "#ecd0ee"), (0.085, "#dcb4ee"), (0.13, "#c696ea"), (0.19, "#a070d4"), (0.27, "#6a50b0"),
       (0.38, "#3d2e84"), (0.55, "#271c68"), (0.75, "#1c1456"), (1.00, "#150f40")]


# the sky of a wide window (landscape): 180 x 120 pixels, a thin pale top (the dark icons sit on its first 9 rows) and the night by row 30, because in a wide window the trees' sky gaps
# are at the top of the screen, where the tall picture above is still pink (see make_background)
SKY_WIDE = [(0.00, "#f4e4f4"), (0.025, "#ecd0ee"), (0.05, "#dcb4ee"), (0.075, "#c696ea"), (0.10, "#a070d4"), (0.13, "#6a50b0"),
            (0.18, "#3d2e84"), (0.25, "#271c68"), (0.50, "#1c1456"), (1.00, "#150f40")]
WH = 120


def sky_at(y, h, stops=None):
    """The colour index and fraction at row y of a sky h rows tall: the dither picks between the two colours of the band."""
    stops = stops or SKY
    t = y / max(1, h - 1)
    for (p0, c0), (p1, c1) in zip(stops, stops[1:]):
        if p0 <= t <= p1:
            return hexrgb(c0), hexrgb(c1), (t - p0) / (p1 - p0 or 1)
    return hexrgb(stops[-1][1]), hexrgb(stops[-1][1]), 0


def draw_sky(img, h=None, x0=0, w=None, stops=None):
    h = h or img.height
    w = w or img.width
    for y in range(h):
        c0, c1, f = sky_at(y, h, stops)
        for x in range(w):
            put(img, x0 + x, y, c1 if f > bay(x, y) else c0)


def sky_color(y, h):
    c0, c1, f = sky_at(y, h)
    return lerp(c0, c1, f)


# ------------------------------------------------------------------ the background
def make_background():
    import base64, io
    img = new()
    draw_sky(img)
    rnd = random.Random(7)
    # stars: only in the violet part (the pale top has none)
    for _ in range(120):
        x, y, b = rnd.randrange(W), rnd.randrange(int(H * 0.26), 300), rnd.random()
        put(img, x, y, hexrgb("#ffffff" if b > 0.8 else "#cfc8ff" if b > 0.45 else "#8a82d0"))
    for seed in (21, 22):  # more stars (they used to be two layers that blinked; the owner: they can stand still, one thing less that moves)
        rr = random.Random(seed)
        for _ in range(26):
            x, y = rr.randrange(W), rr.randrange(int(H * 0.26), 330)
            put(img, x, y, hexrgb("#ffffff"))
            if rr.random() < 0.3:
                for dx, dy in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                    put(img, x + dx, y + dy, hexrgb("#b8b0f0"))
    for x, y in [(30, 118), (150, 146), (70, 200), (160, 230), (18, 260), (120, 280)]:
        put(img, x, y, hexrgb("#ffffff"))
        for dx, dy in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
            put(img, x + dx, y + dy, hexrgb("#b8b0f0"))
    buf = io.BytesIO()
    img.save(buf, "PNG", optimize=True)
    data = base64.b64encode(buf.getvalue()).decode()
    # the sky of a wide window: the same night in a shorter picture (see SKY_WIDE)
    wide = new(W, WH)
    draw_sky(wide, WH, stops=SKY_WIDE)
    rw = random.Random(11)
    for _ in range(90):
        x, y, b = rw.randrange(W), rw.randrange(int(WH * 0.3), WH - 4), rw.random()
        put(wide, x, y, hexrgb("#ffffff" if b > 0.8 else "#cfc8ff" if b > 0.45 else "#8a82d0"))
    for _ in range(14):
        x, y = rw.randrange(2, W - 2), rw.randrange(int(WH * 0.34), WH - 6)
        put(wide, x, y, hexrgb("#ffffff"))
        for dx, dy in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
            put(wide, x + dx, y + dy, hexrgb("#b8b0f0"))
    buf = io.BytesIO()
    wide.save(buf, "PNG", optimize=True)
    wdata = base64.b64encode(buf.getvalue()).decode()
    # An SVG with no size of its own is stretched by `background-size: cover` over the whole box, and inside it the picture is scaled to
    # cover it and kept by its top middle (slice): on a screen of another shape the sky is cut at the bottom, never at the top. The SVG holds two
    # pictures and chooses by the shape of the box it paints (a media query inside the SVG sees the box): the tall night for a portrait window, the wide
    # one (the night comes by row 30) for a landscape one, where the tall picture would show only its pink top behind the trees.
    open(OUT("background", "background.svg"), "w").write(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<!-- The Pixel Camp sky (make-pixel.py): a 180 x 390 pixel picture for a portrait window and a 180 x 120 one for a landscape window, scaled to cover and kept by their top (preserveAspectRatio xMidYMin slice). -->\n'
        '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">'
        '<style>@media (min-aspect-ratio: 1/1) { .tall { display: none } } @media (max-aspect-ratio: 99/100) { .wide { display: none } }</style>'
        f'<svg class="tall" width="100%" height="100%" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMin slice">'
        f'<image width="{W}" height="{H}" style="image-rendering:pixelated" xlink:href="data:image/png;base64,{data}"/></svg>'
        f'<svg class="wide" width="100%" height="100%" viewBox="0 0 {W} {WH}" preserveAspectRatio="xMidYMin slice">'
        f'<image width="{W}" height="{WH}" style="image-rendering:pixelated" xlink:href="data:image/png;base64,{wdata}"/></svg></svg>\n')


SH = 120  # the scenery and the fire are boxes 180 x 120, on the bottom of the screen


# The scenery is the owner's picture of a night camp in the woods (scripts/pixel-bake/reference/camp.jpg, 1032 x 1024), copied as it is and adapted to the
# theme: brought down to the theme's grid (180 pixels across, a whole number of pixels on every screen) and a limited palette; its sky made transparent, so
# that the theme's own sky shows between the trees (the moon and the stars of the picture stay); and its fire painted out, because the fire is the GIF
# (the owner: "use the fire gif"). background.css puts the picture where the GIF's fire lies on its own fire.
SRC = os.path.join(HERE, "..", "..", "..", "scripts", "pixel-bake", "reference", "camp.jpg")
SCW, SCH = 180, 179  # the picture on the theme's grid (the aspect of the source)
SRC_FIRE = (550, 700, 790)  # the picture's own fire: x of its middle, y of its flames, y of the bottom of its logs (in the source's pixels)


def make_scenery():
    if not os.path.exists(SRC):
        raise SystemExit(f"the picture of the camp is missing: {SRC}")
    im = Image.open(SRC).convert("RGB")
    w, h = im.size
    # the picture's own fire (flames and the ring of stones) is painted out: each column of its box is filled between the colour above it and the colour below
    # it, with a little noise, and the edges of the box are feathered into the picture
    x0, x1, y0, y1 = 466, 646, 626, 806
    src = im.copy()
    sp, dp = src.load(), im.load()
    rr = random.Random(5)
    for x in range(x0, x1):
        top, bot = sp[x, y0 - 2], sp[x, y1 + 2]
        for y in range(y0, y1):
            t = (y - y0) / (y1 - y0)
            col = [top[i] + (bot[i] - top[i]) * t + rr.uniform(-5, 5) for i in range(3)]
            e = min(1.0, (x - x0) / 28, (x1 - x) / 28, (y - y0) / 14)  # feather
            e = max(0.0, e)
            dp[x, y] = tuple(max(0, min(255, round(sp[x, y][i] * (1 - e) + col[i] * e))) for i in range(3))
    px = im.load()
    # the sky: bluish pixels of the night sky connected to the top of the picture (the dark forest between the trees is darker and stops it; the moon,
    # which is pale, and the stars, which are yellow, are not sky: they stay)
    def sky(x, y):
        r, g, b = px[x, y]
        s3 = r + g + b
        if y < 110 and r < 8 and g < 8 and b < 20:
            return True
        return b > g + 4 and b > r + 14 and 45 <= s3 < 330
    seen = bytearray(w * h)
    stack = [(x, 0) for x in range(w) if sky(x, 0)]
    for x, y in stack:
        seen[y * w + x] = 1
    while stack:
        x, y = stack.pop()
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx] and sky(nx, ny):
                seen[ny * w + nx] = 1
                stack.append((nx, ny))
    rgba = im.convert("RGBA")
    rpx = rgba.load()
    for y in range(h):
        for x in range(w):
            if seen[y * w + x]:
                rpx[x, y] = (0, 0, 0, 0)
    small = rgba.convert("RGBa").resize((SCW, SCH), Image.BOX).convert("RGBA")  # (averaged with the alpha taken into account, so no halo of the sky)
    alpha = small.getchannel("A").point(lambda v: 255 if v >= 128 else 0)
    flat = Image.new("RGB", small.size, (0, 0, 0))
    flat.paste(small.convert("RGB"), mask=alpha)
    pal = flat.quantize(colors=72, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB")
    out = pal.convert("RGBA")
    out.putalpha(alpha)
    out.save(OUT("background", "scenery.png"), optimize=True)
    # the fire's light on the things round it is already in the picture: the pines it lights are brown, the tent's canvas is yellow on that side, the rocks and
    # the logs have lit faces. The glow layer is made of exactly those shapes: the warm, lit pixels of the picture (not the green foliage, not the dark), each
    # brightened, more the nearer the fire. It flickers by steps over the picture (background.css), so the lit parts of the trees, the tent, the rocks and the
    # logs pulse with the flames and nothing else is lit: no haze, no radial glow.
    cx, cy = SRC_FIRE[0] / 1032 * SCW, SRC_FIRE[1] / 1024 * SCH
    near, far = new(SCW, SCH), new(SCW, SCH)  # two layers, the lit things near the fire and the farther ones: they flicker on their own beats, not together
    op = out.load()
    for y in range(SCH):
        for x in range(SCW):
            r, gg, b, a = op[x, y]
            if a == 0 or r < b + 20 or r < gg * 0.92 or r < 70:  # warm (orange, brown, yellow, a pale warm stone) and lit enough
                continue
            w = max(0.0, min(1.0, 1.25 - math.hypot((x - cx) / 90, (y - cy) / 70)))  # the nearer the fire the stronger
            if w <= 0.05:
                continue
            k = 1.45 if r > gg * 1.15 else 1.24  # (orange and brown, the lit pines and logs, more; the yellow canvas, stone and grass, less)
            boost = (min(255, r * k + 20), min(255, gg * (k - 0.1) + 8), min(255, b * 1.15))
            (near if w >= 0.5 else far).putpixel((x, y), tuple(round(v + (boost[i] - v) * w) for i, v in enumerate((r, gg, b))) + (255,))
    near.save(OUT("background", "glow-a.png"), optimize=True)
    far.save(OUT("background", "glow-b.png"), optimize=True)


# ------------------------------------------------------------------ the board
WOOD = ["#3a2314", "#6b4423", "#a8703a", "#4a2d17", "#82552b", "#d9a45a", "#7a4d20"]


def board_frame(img, x, y, size):
    rect(img, x, y, size, size, hexrgb(WOOD[0]))
    rect(img, x + 1, y + 1, size - 2, size - 2, hexrgb(WOOD[1]))
    rect(img, x + 1, y + 1, size - 2, 1, hexrgb(WOOD[2])); rect(img, x + 1, y + 1, 1, size - 2, hexrgb(WOOD[2]))
    rect(img, x + size - 2, y + 1, 1, size - 2, hexrgb(WOOD[3])); rect(img, x + 1, y + size - 2, size - 2, 1, hexrgb(WOOD[3]))
    rr = random.Random(5)
    for _ in range(max(6, size // 6)):
        a = rr.randrange(size)
        rect(img, x + 2 + a % (size - 6), y + 2 + rr.randrange(2) * (size - 5), 3, 1, hexrgb(WOOD[4]))
        rect(img, x + 2 + rr.randrange(2) * (size - 5), y + 2 + a % (size - 6), 1, 3, hexrgb(WOOD[4]))
    for rx, ry in [(x + 2, y + 2), (x + size - 4, y + 2), (x + 2, y + size - 4), (x + size - 4, y + size - 4)]:
        rect(img, rx, ry, 2, 2, hexrgb(WOOD[5])); put(img, rx + 1, ry + 1, hexrgb(WOOD[6]))


def board_tile(img, tx, ty, t):
    rect(img, tx, ty, t - 1, t - 1, hexrgb("#20264a"))
    rect(img, tx, ty, t - 1, 1, hexrgb("#4a56a0")); rect(img, tx, ty, 1, t - 1, hexrgb("#4a56a0"))
    rect(img, tx + 1, ty + 1, t - 3, 1, hexrgb("#33407c")); rect(img, tx + 1, ty + 1, 1, t - 3, hexrgb("#33407c"))
    rect(img, tx, ty + t - 2, t - 1, 1, hexrgb("#141733")); rect(img, tx + t - 2, ty, 1, t - 1, hexrgb("#141733"))
    for dx, dy in [(3, 3), (t - 5, 3), (3, t - 5), (t - 5, t - 5)]:
        put(img, tx + dx, ty + dy, hexrgb("#2b3466"))


def make_layers():
    # clouds, in the free bands of the screen; a cloud takes the colour of the sky where it floats; they never cross the edge, so the
    # strip repeats without a seam
    img = new()

    def cloud(cx, cy, w, seed):
        rr = random.Random(seed)
        col = lerp(sky_color(cy, H), hexrgb("#ffffff"), 0.55)
        hi, lo = lerp(col, hexrgb("#ffffff"), 0.7), lerp(col, sky_color(cy, H), 0.5)
        for i in range(w):
            hgt = round(3 + 3 * math.sin((i / w) * math.pi) + 1.4 * math.sin(i * 0.9 + rr.random()))
            for j in range(hgt):
                put(img, cx + i, cy - j, hi if j == hgt - 1 else col)
        rect(img, cx - 2, cy, w + 4, 2, lo)
    for cx, cy, w, s in [(8, 11, 34, 1), (84, 9, 28, 2), (128, 62, 40, 3), (20, 64, 26, 4), (60, 252, 34, 5), (118, 250, 30, 6),
                         (10, 300, 28, 7), (112, 306, 36, 8), (40, 18, 16, 9)]:
        cloud(cx, cy, w, s)
    img.save(OUT("background", "clouds.png"))
    # fireflies, over the scenery (the same 180 x 120 box)
    for name, seed in (("a", 31), ("b", 32)):
        img, rnd = new(W, SH), random.Random(seed)
        for _ in range(7):
            x, y = rnd.randrange(6, W - 6), rnd.randrange(20, SH - 4)
            put(img, x, y, hexrgb("#e4ff8a"))
            for dx, dy in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                over(img, x + dx, y + dy, hexrgb("#e4ff8a", 90))
        img.save(OUT("background", f"flies-{name}.png"))


FIRE_BOX = (39, 27, 142, 120)  # where the fire's pictures (103 x 93) sit in the scene box 180 x 120: see bake.mjs
FIRE_BG = (21, 15, 64)  # the deep violet the fire's glow is mixed with


def make_fire_gif():
    """The camp fire as an animated GIF (15 pictures a second of pixelfx's 3 s loop, made by scripts/pixel-bake/bake.mjs) and its still. A GIF
    has only on/off transparency, so the soft glow becomes a dither (pixel art's own way) and the pixels that stay take the colour they would
    have over the sky."""
    bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
    files = sorted(glob.glob(os.path.join(HERE, "..", "..", "..", "scripts", "pixel-bake", "out", "fire-*.png")))
    if not files:
        raise SystemExit("run `node scripts/pixel-bake/bake.mjs` first: there are no fire pictures")

    def flat(im):
        px, out = im.load(), Image.new("RGBA", im.size, (0, 0, 0, 0))
        po = out.load()
        for y in range(im.height):
            for x in range(im.width):
                r, g, b, a = px[x, y]
                if a == 0:
                    continue
                f = a / 255
                if a >= 235:
                    po[x, y] = (r, g, b, 255)
                elif f > (bayer[y & 3][x & 3] + 0.5) / 16 * 0.9:
                    k = min(1, f * 1.15)
                    po[x, y] = tuple(round(c * k + FIRE_BG[i] * (1 - k)) for i, c in enumerate((r, g, b))) + (255,)
        return out
    frames = [flat(Image.open(f).convert("RGBA")) for f in files]
    sample = Image.new("RGB", (frames[0].width, frames[0].height * len(frames)))
    for i, f in enumerate(frames):  # one palette for all the pictures (255 colours; the 256th is the transparent one)
        flatbg = Image.new("RGB", f.size, (0, 0, 0))
        flatbg.paste(f.convert("RGB"), mask=f.getchannel("A"))
        sample.paste(flatbg, (0, i * f.height))
    pal = sample.quantize(colors=255, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    out = []
    for f in frames:
        p = f.convert("RGB").quantize(palette=pal, dither=Image.Dither.NONE)
        p.paste(255, mask=f.getchannel("A").point(lambda v: 255 if v == 0 else 0))
        out.append(p)
    # a GIF counts in hundredths of a second: 15 a second is 6.67, so the pictures last 7, 7 and 6 in turn (a loop of exactly 3 s)
    out[0].save(OUT("background", "fire.gif"), save_all=True, append_images=out[1:], duration=[70, 70, 60] * (len(out) // 3), loop=0,
                disposal=2, transparency=255, optimize=False)
    if os.path.exists(OUT("background", "fire.webp")):  # the fire is the WebP (on trial): its still is its first picture with its true transparency
        Image.open(files[0]).convert("RGBA").save(OUT("background", "fire-still.png"), optimize=True)
    else:
        frames[0].save(OUT("background", "fire-still.png"), optimize=True)  # what stands there when the effects are off or the game is over


def make_board_preview():
    t = 30  # a 3 x 3 board of the live tiles' size, 102 x 102 pixels, shown at 2x (205)
    g = Image.new("RGBA", (102, 102), (0, 0, 0, 0))
    board_frame(g, 0, 0, 102)
    rect(g, 5, 5, 92, 92, hexrgb("#0b0e26"))
    for r in range(3):
        for c in range(3):
            board_tile(g, 6 + c * t, 6 + r * t, t)  # no signs: the previews of the other boards have none
    big = g.resize((205, 205), Image.NEAREST)
    mask = Image.new("L", big.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, 204, 204], radius=20, fill=255)
    big.putalpha(Image.composite(big.getchannel("A"), Image.new("L", big.size, 0), mask))
    big.save(OUT("board", "preview.png"))


def make_background_preview():
    g = new(103, 103)
    draw_sky(g, 103)
    rnd = random.Random(3)
    for _ in range(26):
        put(g, rnd.randrange(103), rnd.randrange(34, 70), hexrgb(rnd.choice(["#ffffff", "#cfc8ff", "#8a82d0"])))
    for cx, cy, w in [(6, 12, 28), (54, 8, 22), (70, 26, 26)]:
        col = lerp(sky_color(cy, 103), hexrgb("#ffffff"), 0.55)
        for i in range(w):
            hgt = round(3 + 3 * math.sin((i / w) * math.pi) + 1.2 * math.sin(i * 0.9))
            for j in range(hgt):
                put(g, cx + i, cy - j, lerp(col, hexrgb("#ffffff"), 0.7) if j == hgt - 1 else col)
        rect(g, cx - 2, cy, w + 4, 2, lerp(col, sky_color(cy, 103), 0.5))
    # the camp (the picture of the scenery) on the bottom, with the fire where the picture's own fire is
    sc = Image.open(OUT("background", "scenery.png")).convert("RGBA")
    k = 103 / SCW * 1.2
    scs = sc.resize((round(SCW * k), round(SCH * k)), Image.BOX)
    fx, fy = round(SRC_FIRE[0] / 1032 * scs.width), round(SRC_FIRE[2] / 1024 * scs.height)
    ox = 51 - fx
    top = 103 - scs.height + (scs.height - fy) - 8  # the logs of the fire stand 8 pixels above the bottom of the card
    g.alpha_composite(scs, (ox, top))
    fire = Image.open(OUT("background", "fire-still.png")).convert("RGBA")
    fs = fire.resize((round(fire.width * 0.62), round(fire.height * 0.62)), Image.BOX)
    g.alpha_composite(fs, (51 - fs.width // 2, 103 - 8 - fs.height + 4))
    big = g.resize((207, 207), Image.NEAREST).crop((1, 1, 206, 206))
    mask = Image.new("L", big.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, 204, 204], radius=round(205 * 0.144), fill=255)
    big.putalpha(mask)
    big.save(OUT("background", "preview.png"))


# ------------------------------------------------------------------ the dice
PIPS = {0: [], 1: [(1, 1)], 2: [(0, 0), (2, 2)], 3: [(0, 0), (1, 1), (2, 2)], 4: [(0, 0), (2, 0), (0, 2), (2, 2)],
        5: [(0, 0), (2, 0), (1, 1), (0, 2), (2, 2)], 6: [(0, 0), (2, 0), (0, 1), (2, 1), (0, 2), (2, 2)]}
DIE = {"line": "#1a0f08", "face": "#f6edd0", "hi": "#ffffff", "lo": "#cbb98f", "pip": "#2a1a12", "pipHi": "#6a5040"}


def die_pixels(face):
    """A die of 22 x 22 pixels as {(x, y): colour}: an outline with cut corners, a cream face with a light top-left and a shaded
    bottom-right, and pips of 4 x 4 (their centres 5, 11 and 17: symmetric about the middle)."""
    px = {}
    for y in range(22):
        for x in range(22):
            corner = (x in (0, 21)) and (y in (0, 21))
            if corner:
                continue
            edge = x in (0, 21) or y in (0, 21) or ((x, y) in [(1, 1), (20, 1), (1, 20), (20, 20)])
            px[(x, y)] = DIE["line"] if edge else DIE["face"]
    for x in range(2, 20):
        px[(x, 1)] = DIE["hi"] if px[(x, 1)] != DIE["line"] else px[(x, 1)]
    for y in range(2, 20):
        px[(1, y)] = DIE["hi"]
        px[(20, y)] = DIE["lo"]
    for x in range(2, 20):
        px[(x, 20)] = DIE["lo"]
    for i, j in PIPS[face]:
        for dx in range(4):
            for dy in range(4):
                px[(3 + i * 6 + dx, 3 + j * 6 + dy)] = DIE["pip"]
        px[(3 + i * 6, 3 + j * 6)] = DIE["pipHi"]
    return px


def svg_rects(px, ox=0, oy=0, k=10):
    """Runs of one colour on a row, as <rect>s (crisp edges)."""
    out, rows = [], {}
    for (x, y), c in px.items():
        rows.setdefault(y, {})[x] = c
    for y in sorted(rows):
        x = 0
        xs = sorted(rows[y])
        i = 0
        while i < len(xs):
            j = i
            while j + 1 < len(xs) and xs[j + 1] == xs[j] + 1 and rows[y][xs[j + 1]] == rows[y][xs[i]]:
                j += 1
            out.append(f'<rect x="{ox + xs[i] * k}" y="{oy + y * k}" width="{(xs[j] - xs[i] + 1) * k}" height="{k}" fill="{rows[y][xs[i]]}"/>')
            i = j + 1
    return "".join(out)


def make_dice():
    faces = "".join(f'<g>{svg_rects(die_pixels(n), ox=n * 220)}</g>' for n in range(7))
    open(OUT("dice", "sprite.svg"), "w").write(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<!-- The Pixel Camp dice (make-pixel.py): seven faces side by side (blank, 1 to 6), each 220 x 220 = 22 x 22 pixels of 10, like the other sprites. -->\n'
        f'<svg xmlns="http://www.w3.org/2000/svg" width="1540" height="220" viewBox="0 0 1540 220" shape-rendering="crispEdges">{faces}</svg>\n')
    img = new(220, 220)
    for (x, y), c in die_pixels(1).items():
        rect(img, x * 10, y * 10, 10, 10, hexrgb(c))
    img.save(OUT("dice", "preview.png"))


if __name__ == "__main__":
    import sys
    make_background()
    # the scenery and its two glow layers are the owner's picture converted, and they are edited by hand afterwards: they are made again only when asked
    # (`make-pixel.py --scenery`), so a run for something else (the fire, the dice) never overwrites them
    if "--scenery" in sys.argv:
        make_scenery()
    else:
        print("scenery.png, glow-a.png and glow-b.png kept as they are (--scenery makes them again from the picture)")
    make_layers()
    make_fire_gif()
    make_board_preview()
    make_background_preview()
    make_dice()
    print("done")
