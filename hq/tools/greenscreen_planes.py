#!/usr/bin/env python3
"""Turn green-screen pictures into plates the HQ page can light with live art.

For each picture in scenes.py this writes
  <name>.webp      the picture with the green taken out
  <name>_m.webp    red = where art shows, green = where the screens' glow lands
and planes.json, a triangle mesh per screen, so each screen carries the art on
its own plane and in its own perspective.

  python3 greenscreen_planes.py <folder of pictures> <output folder>
"""
import json, os, sys
import cv2
import numpy as np
from scipy import ndimage as ndi
from scenes import SCENES, CELLS


def homography(q):
    """Projective weight at each corner, so art stays straight on a tilted plane."""
    H = cv2.getPerspectiveTransform(np.float32([[0, 0], [1, 0], [1, 1], [0, 1]]), np.float32(q).reshape(4, 2))
    return [1 / float(H[2] @ [u, v, 1]) for u, v in ((0, 0), (1, 0), (1, 1), (0, 1))]


def quad(q, aspect):
    w = homography(q)
    uv = ((0, 0), (1, 0), (1, 1), (0, 1))
    v = [[q[2 * i], q[2 * i + 1], uv[i][0], uv[i][1], round(w[i], 5)] for i in range(4)]
    return dict(v=v, i=[0, 1, 2, 0, 2, 3], a=aspect)


def grid(rows, aspect):
    """rows: list of lists of (x, y); a curved surface."""
    n, k = len(rows), len(rows[0])
    v = [[round(float(x), 1), round(float(y), 1), c / (k - 1), r / (n - 1), 1] for r, row in enumerate(rows) for c, (x, y) in enumerate(row)]
    i = []
    for r in range(n - 1):
        for c in range(k - 1):
            a = r * k + c
            i += [a, a + 1, a + k + 1, a, a + k + 1, a + k]
    return dict(v=v, i=i, a=aspect)


def side_patch(left, right, aspect):
    L, R = np.array(left, float).reshape(-1, 2), np.array(right, float).reshape(-1, 2)
    t = np.linspace(0, 1, 14)
    pick = lambda P: np.stack([np.interp(t, np.linspace(0, 1, len(P)), P[:, k]) for k in (0, 1)], 1)
    L, R = pick(L), pick(R)
    return grid([[tuple(a + (b - a) * s) for s in np.linspace(-.03, 1.03, 9)] for a, b in zip(L, R)], aspect)


def ribbon(mask, box, axis):
    """Fit a smooth band to a curved LED strip from its own green pixels."""
    x0, y0, x1, y1 = box
    m = mask[y0:y1, x0:x1]
    m = m if axis == 'col' else m.T
    lab, n = ndi.label(m)
    if n > 1:
        s = ndi.sum(m, lab, range(1, n + 1)); m = np.isin(lab, [i + 1 for i in range(n) if s[i] > .12 * s.max()])
    xs, lo, hi = [], [], []
    for c in range(m.shape[1]):
        r = np.flatnonzero(m[:, c])
        if len(r) > 6: xs.append(c); lo.append(r[0]); hi.append(r[-1])
    def fit(v):
        x, v = np.array(xs, float), np.array(v, float)
        keep = np.ones(len(x), bool)
        for _ in range(5):
            p = np.polyfit(x[keep], v[keep], 4); d = np.abs(np.polyval(p, x) - v); keep = d < max(3, 2 * np.median(d[keep]))
        return p
    a, b = fit(lo), fit(hi)
    t = np.linspace(min(xs), max(xs), 26)
    A = [(c, np.polyval(a, c) - 2) for c in t]; B = [(c, np.polyval(b, c) + 2) for c in t]
    flip = (lambda p: (p[0] + x0, p[1] + y0)) if axis == 'col' else (lambda p: (p[1] + x0, p[0] + y0))
    if axis == 'col': return grid([[flip(p) for p in A], [flip(p) for p in B]], 5)
    return grid([[flip(p), flip(q)] for p, q in zip(A, B)], .25)


def arch(x0, x1, top, spring, base, w):
    cx, rx, ry = (x0 + x1) / 2, (x1 - x0) / 2, spring - top
    P = [(x0, base - (base - spring) * s, -1, 0) for s in np.linspace(0, 1, 6)]
    P += [(cx - rx * np.cos(a), spring - ry * np.sin(a), -np.cos(a), -np.sin(a)) for a in np.linspace(.12, np.pi - .12, 26)]
    P += [(x1, spring + (base - spring) * s, 1, 0) for s in np.linspace(0, 1, 6)]
    return grid([[(x - nx * w, y - ny * w) for x, y, nx, ny in P], [(x + nx * w * .5, y + ny * w * .5) for x, y, nx, ny in P]], 9)


def tunnel(cx, spring, rx, ry, base):
    vx, vy = cx, spring - 15
    P = [(cx - rx, base)] + [(cx - rx * np.cos(a), spring - ry * np.sin(a)) for a in np.linspace(0, np.pi, 30)] + [(cx + rx, base)]
    rows = [[(vx + (x - vx) * s, vy + (y - vy) * s) for x, y in P] for s in np.geomspace(9, .94, 24)]
    return grid(rows, 1.6)


def prepare(im, sc, scale=1):
    im = im.astype(np.float32)
    H, W = im.shape[:2]
    b, g, r = im[..., 0], im[..., 1], im[..., 2]
    k = g - np.maximum(b, r)
    ref = sc.get('key', 200)
    a = np.clip((k / ref - .30) / .5, 0, 1)
    solid = k > .55 * ref
    meshes = [quad(q, asp) for q, asp in sc.get('q', [])]
    meshes += [side_patch(*s) for s in sc.get('sides', [])]
    meshes += [arch(*s) for s in sc.get('arch', [])]
    if 'tunnel' in sc: meshes.append(tunnel(*sc['tunnel']))
    meshes += [ribbon(solid, box, 'col') for box in sc.get('col', [])]
    meshes += [ribbon(solid, box, 'row') for box in sc.get('row', [])]
    region = np.zeros((H, W), np.uint8)
    for me in meshes:
        for t in range(0, len(me['i']), 3):
            cv2.fillConvexPoly(region, np.int32([[round(c) for c in me['v'][j][:2]] for j in me['i'][t:t + 3]]), 1)
    # tracking markers: small pale islands inside a screen become screen again
    holes = (a < .85) & (cv2.erode(region, np.ones((5, 5))) > 0)
    lab, n = ndi.label(holes)
    if n:
        size = ndi.sum(holes, lab, range(1, n + 1)); pale = ndi.maximum(np.minimum(np.minimum(b, g), r), lab, range(1, n + 1))
        lim = sc.get('dots', 330)
        fill = [i + 1 for i in range(n) if size[i] < lim and pale[i] > 95]
        dots = cv2.dilate(np.isin(lab, fill).astype(np.uint8), np.ones((3, 3))) > 0
        a[dots & (region > 0)] = 1
    a *= region
    keep = np.zeros((H, W), np.uint8)
    for poly in sc.get('guard', []): cv2.fillPoly(keep, [np.int32(poly).reshape(-1, 2)], 1)
    keep = cv2.erode(keep, np.ones((9, 9)))
    keep = cv2.GaussianBlur(keep.astype(np.float32), (0, 0), 1.5)
    if keep.any(): a *= np.where((keep > .5) & (k < .8 * ref), 0, 1)
    glow = np.clip(k, 0, None) * (1 - a) * (1 - keep) / 110
    out = im.copy()
    clean = np.minimum(g, np.maximum(b, r) + 2)
    out[..., 1] = g * keep + clean * (1 - keep)
    for band in sc.get('wipe', []):                # unreadable small print
        hole = np.zeros((H, W), np.uint8); cv2.fillPoly(hole, [np.int32(band).reshape(-1, 2)], 1)
        dark = np.median(out[(cv2.dilate(hole, np.ones((9, 9))) > 0) & (im.max(2) < 60)], 0)
        soft = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), .6)[..., None]
        out = out * (1 - soft) + dark * soft
    aux = np.zeros((H, W, 3), np.uint8)
    aux[..., 2] = (a * 255).astype(np.uint8)
    aux[..., 1] = (np.clip(cv2.GaussianBlur(glow, (0, 0), .8), 0, 1) * 255).astype(np.uint8)
    if scale != 1:
        out = cv2.resize(out, None, fx=scale, fy=scale, interpolation=cv2.INTER_CUBIC)
        aux = cv2.resize(aux, None, fx=scale, fy=scale, interpolation=cv2.INTER_LINEAR)
    return out.clip(0, 255).astype(np.uint8), aux, meshes


def main(src, dst):
    os.makedirs(dst, exist_ok=True)
    planes = {}
    jobs = [(n, cv2.imread(os.path.join(src, s['f'])), s, 1) for n, s in SCENES.items()]
    sheet = cv2.imread(os.path.join(src, '4.jpg'))
    for n, s in CELLS.items():
        x, y = (0, 501, 1002, 1503)[(n - 1) % 4], (0, 279, 560, 843)[(n - 1) // 4]
        c = sheet[y:y + 275, x:x + 496]
        c = cv2.copyMakeBorder(c, 0, 275 - c.shape[0], 0, 496 - c.shape[1], cv2.BORDER_REPLICATE)
        jobs.append((f'frame{n:02d}', c, dict(key=205, dots=20, **s), 2))
    for name, im, s, scale in jobs:
        plate, aux, meshes = prepare(im, s, scale)
        cv2.imwrite(f'{dst}/{name}.webp', plate, [cv2.IMWRITE_WEBP_QUALITY, 82])
        cv2.imwrite(f'{dst}/{name}_m.webp', aux, [cv2.IMWRITE_WEBP_QUALITY, 80])
        planes[name] = dict(w=im.shape[1], h=im.shape[0], m=meshes)
        print(name, len(meshes), 'planes')
    json.dump(planes, open(f'{dst}/planes.json', 'w'), separators=(',', ':'))


if __name__ == '__main__':
    main(*sys.argv[1:3])
