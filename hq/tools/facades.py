#!/usr/bin/env python3
"""Dress the three arrival photographs: real walls, their own planes, trees left in front.

  python3 facades.py <folder with 1.png 2.png 3.webp> <plates folder>
"""
import json, sys
import cv2
import mapbox_earcut as earcut
import numpy as np


def patch(q, aspect, zone):
    """The part of a wall inside zone, textured in the wall's own perspective."""
    H = cv2.getPerspectiveTransform(np.float32(q).reshape(4, 2), np.float32([[0, 0], [1, 0], [1, 1], [0, 1]]))
    z = np.float32(zone).reshape(-1, 2)
    v = []
    for x, y in z:
        a, b, w = H @ [x, y, 1]
        v.append([float(x), float(y), round(a / w, 5), round(b / w, 5), round(float(w), 6)])
    return dict(v=v, i=earcut.triangulate_float32(z, np.uint32([len(z)])).tolist(), a=aspect)


def poly(shape, pts):
    m = np.zeros(shape[:2], np.uint8)
    cv2.fillPoly(m, [np.int32(pts).reshape(-1, 2)], 1)
    return m > 0


def smooth(im, region):
    """Rub raised lettering out of a wall."""
    a = cv2.GaussianBlur(region.astype(np.float32), (0, 0), 1.6)[..., None]
    flat = cv2.inpaint(im, region.astype(np.uint8), 6, cv2.INPAINT_TELEA)
    return (cv2.GaussianBlur(flat, (0, 0), 3) * a + im * (1 - a)).astype(np.uint8)


def arrive(im, S):
    f = im.astype(np.float32); b, g, r = f[..., 0], f[..., 1], f[..., 2]
    lum = .11 * b + .59 * g + .3 * r
    sat = (f.max(2) - f.min(2)) / (f.max(2) + 1)
    A = np.zeros(im.shape[:2], np.float32); meshes = []
    for p in S:
        zone = poly(im.shape, p.get('zone', p['q']))
        if p.get('solid'): a = zone.astype(np.float32) * p.get('op', 1)
        else:
            a = zone & (lum > p['lum'][0]) & (lum < p['lum'][1]) & (sat < p.get('sat', 1)) & (r >= g - p.get('green', 6))
            a = cv2.morphologyEx(a.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2)))
            a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, np.ones((3, 3))).astype(np.float32) * p.get('op', 1)
        for cut in p.get('cut', []): a[poly(im.shape, cut)] = 0
        a = cv2.GaussianBlur(a, (0, 0), .7)
        A = np.maximum(A, a)
        me = patch(p['q'], p['a'], p.get('zone', p['q'])); me.update({k: p[k] for k in ('s', 'g', 't', 'k') if k in p}); meshes.append(me)
    H = im.shape[0]
    wash = sum(cv2.GaussianBlur(np.roll(A, int(H * d), 0), (0, 0), H * s) for d, s in ((.05, .03), (.16, .06), (.28, .09))) / 1.6
    aux = np.zeros(im.shape, np.uint8)
    aux[..., 2] = (A * 255).astype(np.uint8); aux[..., 1] = (np.clip(wash * (1 - A), 0, 1) * 255).astype(np.uint8)
    return aux, meshes


# s = follow the wall's own light, g = gain, k = art slot, t = lettering slot
VIP = [
 dict(q=[362,118,640,24,640,420,362,392], a=.75, lum=(118,250), sat=.42, s=1, g=1.5, k=0, zone=[362,150,600,120,600,372,362,372], cut=[[440,330,470,330,470,364,440,364],[528,330,564,330,564,364,528,364],[376,150,398,150,404,372,378,372],[470,160,488,160,500,372,478,372]]),
 dict(q=[238,232,372,150,372,392,238,372], a=.7, lum=(120,250), sat=.42, s=1, g=1.5, k=1, zone=[238,236,284,214,280,188,350,152,372,158,372,380,330,380,330,284,300,262,238,240]),
 dict(q=[112,262,160,262,155,388,104,384], a=.4, lum=(50,250), sat=.45, s=1, g=1.6, k=1),
 dict(q=[322,284,357,284,357,384,322,384], a=.4, lum=(50,250), sat=.45, s=1, g=1.6, k=1),
 dict(q=[158,300,240,308,240,374,158,374], a=1.2, lum=(110,250), sat=.45, s=1, g=1.5, k=1),
 dict(q=[69,262,130,212,128,253,69,286], a=1.5, solid=1, s=0, g=.9, k=1, cut=[[55,300,76,170,84,200,71,300]]),
 dict(q=[130,212,360,259,361,289,128,253], a=5.4, solid=1, s=0, g=1, k=0, t=1),
]
GARAGE = [
 dict(q=[90,92,345,104,345,128,90,120], a=9, solid=1, s=0, g=1, k=0, t=2),
 dict(q=[58,156,316,162,315,184,58,179], a=10, lum=(100,256), sat=.5, s=1, g=1.4, k=1),
 dict(q=[130,179,314,183,264,203,194,203], a=1.6, solid=1, s=0, g=.9, k=0, op=.92),
 dict(q=[130,179,194,203,194,226,130,235], a=1.8, solid=1, s=0, g=.9, k=1, op=.92),
 dict(q=[264,203,314,183,314,236,264,226], a=1.8, solid=1, s=0, g=.9, k=1, op=.92),
 dict(q=[-90,56,98,58,98,150,-90,150], a=1.9, lum=(70,215), sat=.6, s=1, g=1.8, k=1, zone=[0,58,96,60,96,145,0,148], cut=[[29,0,40,0,40,200,29,200],[62,45,115,45,115,100,62,100]]),
 dict(q=[318,0,520,-20,520,140,318,140], a=1.3, lum=(95,235), sat=.6, s=1, g=1.5, k=0, zone=[420,0,499,0,499,135,398,135,398,95]),
 dict(q=[104,236,345,236,800,396,-280,396], a=1.6, solid=1, s=0, g=1, k=0, op=.4, zone=[104,236,345,236,499,268,499,396,0,396,0,262]),
]
WALK = [
 dict(q=[0,150,322,183,322,491,0,496], a=1.1, lum=(178,256), sat=.16, s=1, g=1.12, k=0),
 dict(q=[322,165,604,198,604,488,322,492], a=.95, lum=(178,256), sat=.16, s=1, g=1.12, k=1, zone=[322,165,374,170,374,492,322,492]),
 dict(q=[322,165,604,198,604,488,322,492], a=.95, lum=(178,256), sat=.16, s=1, g=1.12, k=1, zone=[545,190,604,197,604,490,545,492]),
 dict(q=[630,213,1160,264,1180,476,634,487], a=2.3, lum=(178,256), sat=.16, s=1, g=1.12, k=0),
 dict(q=[0,60,323,103,323,145,0,108], a=7, lum=(95,175), sat=.12, s=1, g=1.7, k=1),
 dict(q=[634,145,1125,212,1125,237,634,183], a=11, lum=(95,175), sat=.12, s=1, g=1.7, k=1),
 dict(q=[330,60,648,107,600,195,322,166], a=2, lum=(-1,90), s=0, g=.55, k=1, op=.75),
 dict(q=[372,174,546,190,546,281,372,277], a=1.8, solid=1, s=0, g=1, k=0, t=3, cut=[[355,268,384,262,384,290,355,290]]),
]


def main(src, dst):
    planes = json.load(open(f'{dst}/planes.json'))
    one = cv2.imread(f'{src}/1.png'); one = smooth(one, poly(one.shape, [288,196,338,176,340,199,290,219]))
    for x0, y0, x1, y1 in ((445, 336, 466, 362), (534, 334, 558, 368)): one[y0:y1, x0:x1] = (30, 26, 26)   # paper notices
    two = cv2.imread(f'{src}/2.png'); hot = two.astype(int)
    letters = poly(two.shape, [130,60,176,68,176,80,130,72]) | poly(two.shape, [214,76,254,78,254,88,214,86])
    two = cv2.inpaint(two, cv2.dilate((letters & (hot.min(2) > 118)).astype(np.uint8), np.ones((3, 3))), 4, cv2.INPAINT_TELEA)
    three = cv2.imread(f'{src}/3.webp')
    for name, im, S, z in (('vip', one, VIP, 2), ('garage', two, GARAGE, 2), ('walkup', three, WALK, 1)):
        aux, meshes = arrive(im, S)
        planes[name] = dict(w=im.shape[1], h=im.shape[0], m=meshes, day=1)
        if z > 1: im = cv2.resize(im, None, fx=z, fy=z, interpolation=cv2.INTER_CUBIC); aux = cv2.resize(aux, None, fx=z, fy=z)
        cv2.imwrite(f'{dst}/{name}.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 84]); cv2.imwrite(f'{dst}/{name}_m.webp', aux, [cv2.IMWRITE_WEBP_QUALITY, 84])
    json.dump(planes, open(f'{dst}/planes.json', 'w'), separators=(',', ':'))


if __name__ == '__main__':
    main(*sys.argv[1:3])
