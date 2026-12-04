"""Generates the procedural parchment + film grain textures (no third-party assets).
Run:  python3 scripts/gen_textures.py
"""
import numpy as np
from PIL import Image, ImageFilter
rng = np.random.default_rng(7)
W, H = 6144, 3434          # paper = 4240 x 2370 world units

def noise(w, h, cell):
    sw, sh = max(2, w // cell + 2), max(2, h // cell + 2)
    small = Image.fromarray((rng.random((sh, sw)) * 255).astype(np.uint8))
    big = small.resize((sw * cell, sh * cell), Image.BICUBIC)
    return np.asarray(big, dtype=np.float32)[:h, :w] / 255.0

def fbm(w, h, cells, gains):
    acc = np.zeros((h, w), np.float32); tot = 0
    for c, g in zip(cells, gains):
        acc += noise(w, h, c) * g; tot += g
    return acc / tot

print("fbm…")
base = fbm(W, H, [1400, 700, 320, 140, 60, 24, 8], [1.0, .8, .6, .45, .3, .2, .12])
base = (base - base.min()) / (base.max() - base.min())
mott = fbm(W, H, [90, 30, 10, 3], [1, .7, .5, .35])
light = np.array([236, 214, 168], np.float32)
dark = np.array([176, 128, 72], np.float32)
t = np.clip(base * 0.62 + mott * 0.38, 0, 1) ** 1.25
img = light * (1 - t[..., None] * 0.55) + dark * (t[..., None] * 0.55)

# stains (tea / water rings)
print("stains…")
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
for _ in range(11):
    cx, cy = rng.uniform(0, W), rng.uniform(0, H)
    r = rng.uniform(60, 520)
    d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / r
    wob = noise(W, H, int(r / 3) + 8) * 0.5
    d = d + wob - 0.25
    ring = np.exp(-((d - 1) ** 2) / 0.004) * rng.uniform(.05, .12)
    fill = np.clip(1 - d, 0, 1) * rng.uniform(.02, .10)
    m = (ring + fill)[..., None]
    img = img * (1 - m) + np.array([140, 92, 45], np.float32) * m

# edge burn
print("edges…")
ex = np.minimum(xx, W - 1 - xx) / W; ey = np.minimum(yy, H - 1 - yy) / H
e = np.minimum(ex * 1.0, ey * 1.78)
en = noise(W, H, 90) * 0.035 + noise(W, H, 20) * 0.012
burn = np.clip(1 - (e + en) / 0.085, 0, 1) ** 1.6
img = img * (1 - burn[..., None] * 0.72) + np.array([70, 38, 14], np.float32) * (burn[..., None] * 0.72)
# global vignette of age
v = np.sqrt(((xx / W - .5) * 1.4) ** 2 + ((yy / H - .5) * 1.2) ** 2)
img *= (1 - np.clip(v - .25, 0, 1) * 0.35)[..., None]

# fibres
print("fibres…")
fib = Image.new("L", (W, H), 0)
from PIL import ImageDraw
dr = ImageDraw.Draw(fib)
for _ in range(9000):
    x, y = rng.uniform(0, W), rng.uniform(0, H)
    a = rng.uniform(0, np.pi); l = rng.uniform(6, 40)
    pts = [(x, y)]
    for k in range(4):
        a += rng.normal(0, .3); x += np.cos(a) * l / 4; y += np.sin(a) * l / 4; pts.append((x, y))
    dr.line(pts, fill=int(rng.uniform(30, 90)), width=1)
fib = np.asarray(fib.filter(ImageFilter.GaussianBlur(0.6)), np.float32) / 255
sign = (noise(W, H, 4) > .5) * 2 - 1
img = img * (1 - fib[..., None] * 0.18 * (sign[..., None] < 0)) + 255 * fib[..., None] * 0.10 * (sign[..., None] > 0)

# fold creases: 4 vertical panels + 1 horizontal fold
print("creases…")
def crease_x(x0):
    d = (xx - x0) + (noise(W, H, 300) - .5) * 8
    return np.exp(-(d / 3.0) ** 2) * -0.13 + np.exp(-((d - 6) / 6.0) ** 2) * 0.05
def crease_y(y0):
    d = (yy - y0) + (noise(W, H, 300) - .5) * 8
    return np.exp(-(d / 3.0) ** 2) * -0.10 + np.exp(-((d - 6) / 6.0) ** 2) * 0.04
cr = crease_x(W / 4) + crease_x(W / 2) + crease_x(3 * W / 4) + crease_y(H / 2)
img = img * (1 + cr[..., None])
img = np.clip(img, 0, 255).astype(np.uint8)
Image.fromarray(img).save("public/textures/parchment.jpg", quality=88)

# film grain tiles (screen space)
print("grain…")
for i in range(6):
    g = rng.normal(128, 38, (512, 512)).clip(0, 255).astype(np.uint8)
    Image.fromarray(g).filter(ImageFilter.GaussianBlur(0.5)).save(f"public/textures/grain{i}.png")
# fine paper tooth overlay (screen space, tileable-ish)
tooth = (fbm(1024, 1024, [16, 6, 2], [1, .8, .6]) * 255).astype(np.uint8)
Image.fromarray(tooth).save("public/textures/tooth.png")
print("done")

# grunge alpha mask for the rubber stamp (RGBA, holes = transparent)
print("grunge…")
g = fbm(1024, 512, [60, 20, 6, 2], [1, .8, .7, .6])
g = (g - g.min()) / (g.max() - g.min())
alpha = np.clip((g - 0.22) * 6, 0, 1)
speck = rng.random((512, 1024)) > 0.985
alpha[speck] = 0.15
rgba = np.zeros((512, 1024, 4), np.uint8)
rgba[..., :3] = 255
rgba[..., 3] = (alpha * 255).astype(np.uint8)
Image.fromarray(rgba, "RGBA").save("public/textures/grunge.png")
print("done")
