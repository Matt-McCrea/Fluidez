"""Trace a picture to faint line art: an ink-drawing filter (colour dodge of the grey image by its blurred negative, plus a difference-of-Gaussians edge line),
cleaned of speckle, written as an alpha-only WebP (black ink, alpha = ink) for use as a CSS mask, so the theme colours it.
python3 -I trace.py spec.json imgdir outdir previewdir
spec: { id: { n, crop:[l,t,r,b] fractions, long: px, blur: px, gain: float, edge: float, floor: 0..255, invert: bool } }"""
import json, sys, os, subprocess
import numpy as np
from PIL import Image, ImageFilter
spec = json.load(open(sys.argv[1])); src, out, prev = sys.argv[2:5]
os.makedirs(out, exist_ok=True); os.makedirs(prev, exist_ok=True)
only = sys.argv[5:]
def find(n):
    for e in ('jpg', 'png'):
        f = os.path.join(src, '%02d.%s' % (n, e))
        if os.path.exists(f) and os.path.getsize(f) > 1000: return f
for pid, s in spec.items():
    if only and pid not in only: continue
    f = find(s['n'])
    if not f: print('no image', pid); continue
    im = Image.open(f)
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA'); bg = Image.new('RGBA', im.size, 'white'); bg.alpha_composite(im); im = bg
    im = im.convert('RGB')
    if s.get('crop'):
        l, t, r, b = s['crop']; W, H = im.size; im = im.crop((int(l * W), int(t * H), int(r * W), int(b * H)))
    L = s.get('long', 460); W, H = im.size; k = L / max(W, H)
    im = im.resize((max(1, round(W * k)), max(1, round(H * k))), Image.LANCZOS)
    g = np.asarray(im.convert('L')).astype(np.float32)
    if s.get('bgdark'):  # a photograph on black: the dark ground becomes paper
        gb = np.asarray(Image.fromarray(g.astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))).astype(np.float32)
        g = np.where(gb < s['bgdark'], 255, g)
    if s.get('invert'): g = 255 - g
    # local contrast: stretch to 2..98 percentiles
    lo, hi = np.percentile(g, 2), np.percentile(g, 98); g = np.clip((g - lo) / max(1, hi - lo) * 255, 0, 255)
    gi = Image.fromarray(g.astype(np.uint8))
    bl = np.asarray(gi.filter(ImageFilter.GaussianBlur(s.get('blur', 6)))).astype(np.float32)
    dodge = np.clip(g * 255 / np.maximum(1, bl), 0, 255)          # pencil: dark only where darker than its neighbourhood
    ink = (255 - dodge) / 255.0
    # difference of Gaussians, for the contour lines
    a1 = np.asarray(gi.filter(ImageFilter.GaussianBlur(s.get('s1', 0.8)))).astype(np.float32)
    a2 = np.asarray(gi.filter(ImageFilter.GaussianBlur(s.get('s1', 0.8) * 2.2))).astype(np.float32)
    dog = np.clip((a2 - a1) / 255.0 * s.get('edge', 6), 0, 1)
    tone = (255 - g) / 255.0 * s.get('tone', 0.0)                   # a little of the dark masses, optional
    a = np.clip(ink * s.get('gain', 2.4) + dog + tone, 0, 1)
    a = a ** s.get('gamma', 1.15)
    a[a < s.get('floor', 0.2)] = 0                                    # clean paper: no speckle
    fd = s.get('fade', 0.07)                                          # the drawing fades out at its edges, like a sketch
    if fd:
        h, w = a.shape; m = fd * min(h, w)
        ys = np.clip(np.minimum(np.arange(h), np.arange(h)[::-1]) / m, 0, 1); xs = np.clip(np.minimum(np.arange(w), np.arange(w)[::-1]) / m, 0, 1)
        a = a * np.minimum.outer(ys, xs)
    q = s.get('levels', 6); a = np.round(a * q) / q                   # few ink levels: smaller files
    A = Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3)) if s.get('median', 1) else Image.fromarray((a * 255).astype(np.uint8))
    rgba = Image.merge('RGBA', [Image.new('L', A.size, 0)] * 3 + [A])
    tmp = os.path.join(prev, pid + '.png'); rgba.save(tmp)
    o = os.path.join(out, pid + '.webp')
    subprocess.run(['cwebp', '-quiet', '-q', '10', '-alpha_q', str(s.get('aq', 35)), '-alpha_filter', 'best', '-m', '6', '-exact', tmp, '-o', o], check=True)
    # preview: ink on marble paper
    pv = Image.new('RGB', A.size, (241, 235, 224)); ink_c = Image.new('RGB', A.size, (90, 32, 26)); pv.paste(ink_c, mask=A.point(lambda v: int(v * 0.8)))
    pv.save(os.path.join(prev, pid + '.prev.png'))
    print(pid, A.size, os.path.getsize(o))
