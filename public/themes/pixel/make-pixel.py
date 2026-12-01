#!/usr/bin/env python3
"""Draws the Pixel Camp theme (the pictures are made here, never edited by hand: change the numbers, run it). Run first
`node scripts/pixel-bake/bake.mjs` (the camp fire and the gem come from pixelfx, baked there: public/themes/pixel/LICENSE-pixelfx.txt), then this:
  background/background.svg   the still sky: a pale morning top (the game's dark icons and texts sit on it) dithered down to deep violet,
                              with stars; it is an SVG that holds a 180 x 390 pixel picture and keeps its top at the top of whatever shows it
  background/scenery.png      the bottom of the scene (180 x 120): two ridges, pines, the ground. Anchored to the bottom of the screen
  background/stars-a.png, stars-b.png, clouds.png (180 x 390), flies-a.png, flies-b.png (180 x 120)   the moving layers (transparent)
  background/fire.gif, fire-still.png   the camp fire: an animated GIF of 45 pictures (15 a second, 103 x 93) made from the bake script's pictures, and its still
  dice/sprite.svg, dice/preview.png    seven faces (blank, 1 to 6), 220 x 220 each, made of pixels
  (the pieces, gem, potion and coin, come from the bake script)
  background/preview.png, board/preview.png   the previews of the options
The sky is sized by the screen's width and the scenery sits on its bottom, so a window of another shape moves neither the sky's top nor the fire.
Seeded, so the output is always the same.   Needs Pillow."""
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

# the sky, as fractions of its height: a short pale morning at the top (the game's dark icons read on it: the players' boxes end at 0.13), then
# lilac and violet quickly (it was pink and cream down to 0.18), deep violet at the bottom
SKY = [(0.00, "#fff0dc"), (0.04, "#ffd9cc"), (0.085, "#f6b8cc"), (0.13, "#d29ae4"), (0.19, "#a070d4"), (0.27, "#6a50b0"),
       (0.38, "#3d2e84"), (0.55, "#271c68"), (0.75, "#1c1456"), (1.00, "#150f40")]


def sky_at(y, h):
    """The colour index and fraction at row y of a sky h rows tall: the dither picks between the two colours of the band."""
    t = y / max(1, h - 1)
    for (p0, c0), (p1, c1) in zip(SKY, SKY[1:]):
        if p0 <= t <= p1:
            return hexrgb(c0), hexrgb(c1), (t - p0) / (p1 - p0 or 1)
    return hexrgb(SKY[-1][1]), hexrgb(SKY[-1][1]), 0


def draw_sky(img, h=None, x0=0, w=None):
    h = h or img.height
    w = w or img.width
    for y in range(h):
        c0, c1, f = sky_at(y, h)
        for x in range(w):
            put(img, x0 + x, y, c1 if f > bay(x, y) else c0)


def sky_color(y, h):
    c0, c1, f = sky_at(y, h)
    return lerp(c0, c1, f)


def ridge(img, base, amp, seed, col, lit, step=2):
    rr = random.Random(seed)
    ph = [rr.random() * 6 for _ in range(3)]
    for x in range(0, img.width, step):
        h = round((base - amp * (0.55 * math.sin(x * 0.045 + ph[0]) + 0.3 * math.sin(x * 0.11 + ph[1]) + 0.15 * math.sin(x * 0.23 + ph[2]))) / step) * step
        rect(img, x, h, step, img.height - h, col)
        rect(img, x, h, step, 2, lit)


def pine(img, x, y, hgt, dark="#0a0618", a="#0e0924", b="#120c2c"):
    rect(img, x, y + hgt - 3, 2, 3, hexrgb(dark))
    for k in range(4):
        w = 3 + k * 3
        yy = y + (k * (hgt - 6)) // 4
        for j in range(math.ceil((hgt - 6) / 4) + 2):
            ww = min(w, 1 + j * 2 + (2 if k else 0))
            rect(img, x + 1 - ww // 2, yy + j, ww, 1, hexrgb(b if k % 2 == 0 else a))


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
    for x, y in [(30, 118), (150, 146), (70, 200), (160, 230), (18, 260), (120, 280)]:
        put(img, x, y, hexrgb("#ffffff"))
        for dx, dy in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
            put(img, x + dx, y + dy, hexrgb("#b8b0f0"))
    buf = io.BytesIO()
    img.save(buf, "PNG", optimize=True)
    data = base64.b64encode(buf.getvalue()).decode()
    # An SVG with no size of its own is stretched by `background-size: cover` over the whole box, and inside it the picture is scaled to
    # cover it and kept by its top middle (slice): on a screen of another shape the sky is cut at the bottom, never at the top.
    open(OUT("background", "background.svg"), "w").write(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<!-- The Pixel Camp sky (make-pixel.py): a 180 x 390 pixel picture, scaled to cover and kept by its top (preserveAspectRatio xMidYMin slice). -->\n'
        '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">'
        f'<svg width="100%" height="100%" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMin slice">'
        f'<image width="{W}" height="{H}" style="image-rendering:pixelated" xlink:href="data:image/png;base64,{data}"/></svg></svg>\n')


SH = 120  # the scenery and the fire are boxes 180 x 120, on the bottom of the screen


def make_scenery():
    img = new(W, SH)
    rnd = random.Random(9)
    ridge(img, 68, 20, 3, hexrgb("#2a1858"), hexrgb("#4a2a86"))
    ridge(img, 82, 12, 9, hexrgb("#1a0f3c"), hexrgb("#2f1d6e"))
    rect(img, 0, 96, W, SH - 96, hexrgb("#12231a"))
    for x in range(0, W, 2):
        rect(img, x, 96, 2, 2, hexrgb("#1d4a2c" if x % 6 else "#2b6a3a"))
    for _ in range(60):  # blades of grass
        x, y = rnd.randrange(W), rnd.randrange(99, SH - 1)
        put(img, x, y, hexrgb("#1d4a2c")); put(img, x, y - 1, hexrgb("#2b6a3a"))
    for x, y, h in [(3, 52, 34), (14, 64, 26), (165, 50, 36), (174, 64, 26), (152, 68, 22), (36, 72, 20)]:
        pine(img, x, y, h)
    img.save(OUT("background", "scenery.png"))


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
    # stars that twinkle: two sets, one dimming while the other shines
    for name, seed in (("a", 21), ("b", 22)):
        img, rnd = new(), random.Random(seed)
        for _ in range(26):
            x, y = rnd.randrange(W), rnd.randrange(int(H * 0.26), 330)
            put(img, x, y, hexrgb("#ffffff"))
            if rnd.random() < 0.3:
                for dx, dy in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                    put(img, x + dx, y + dy, hexrgb("#b8b0f0"))
        img.save(OUT("background", f"stars-{name}.png"))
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
    ridge(g, 76, 10, 3, hexrgb("#2a1858"), hexrgb("#4a2a86"))
    ridge(g, 84, 6, 9, hexrgb("#1a0f3c"), hexrgb("#2f1d6e"))
    rect(g, 0, 92, 103, 11, hexrgb("#12231a"))
    for x in range(0, 103, 2):
        rect(g, x, 92, 2, 2, hexrgb("#1d4a2c" if x % 6 else "#2b6a3a"))
    for x, y, h in [(3, 70, 24), (13, 80, 16), (88, 68, 26), (96, 80, 16)]:
        pine(g, x, y, h)
    fire = Image.open(OUT("background", "fire-still.png")).convert("RGBA").crop((16, 18, 86, 88))  # the fire, from the bake script
    g.alpha_composite(fire, (16, 38))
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
    make_background()
    make_scenery()
    make_layers()
    make_fire_gif()
    make_board_preview()
    make_background_preview()
    make_dice()
    print("done")
