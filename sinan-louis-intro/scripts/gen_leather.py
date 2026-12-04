"""Procedural dark-red/brown leather for the book cover. python3 scripts/gen_leather.py"""
import numpy as np
from PIL import Image, ImageFilter
rng = np.random.default_rng(21)
W, H = 2120, 2370

def noise(w, h, cell):
    sw, sh = w // cell + 2, h // cell + 2
    small = Image.fromarray((rng.random((sh, sw)) * 255).astype(np.uint8))
    return np.asarray(small.resize((sw * cell, sh * cell), Image.BICUBIC), np.float32)[:h, :w] / 255

# pebble grain: thresholded blurred noise -> cells
g = noise(W, H, 5) * 0.6 + noise(W, H, 11) * 0.4
grain = np.asarray(Image.fromarray((g * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255
creases = noise(W, H, 160) * 0.5 + noise(W, H, 40) * 0.5
height = grain * 0.7 + creases * 0.3
gy, gx = np.gradient(height)
shade = np.clip(0.5 + (-gx * 0.7 - gy * 0.7) * 9, 0, 1)
base = np.array([92, 32, 22], np.float32)    # oxblood
dark = np.array([34, 14, 9], np.float32)
mot = noise(W, H, 300) * 0.6 + noise(W, H, 90) * 0.4
col = base * (1 - mot[..., None] * 0.55) + dark * (mot[..., None] * 0.55)
col = col * (0.6 + 0.8 * shade[..., None])
# worn edges
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
e = np.minimum(np.minimum(xx, W - xx), np.minimum(yy, H - yy))
wear = np.clip(1 - (e + noise(W, H, 30) * 40) / 90, 0, 1)
col = col * (1 - wear[..., None] * 0.5) + np.array([140, 90, 60], np.float32) * wear[..., None] * 0.25
v = np.sqrt(((xx / W - .5) * 1.3) ** 2 + ((yy / H - .5) * 1.1) ** 2)
col *= (1 - np.clip(v - .3, 0, 1) * 0.6)[..., None]
Image.fromarray(np.clip(col, 0, 255).astype(np.uint8)).save("public/textures/leather.jpg", quality=90)
print("ok")
