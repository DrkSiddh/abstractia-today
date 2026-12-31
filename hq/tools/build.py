#!/usr/bin/env python3
"""Fold everything into one self-contained index.html.

  python3 build.py <assets folder>

The assets folder holds plates/ (from greenscreen_planes.py and facades.py),
art/ (textures captured from the pieces), voice/ (one mp3 per key in docent.json, and
p1.mp3 to p9.mp3 for The Pathless Travel), fonts/, qr.png, tg.svg, one pic_<name>.webp for each
name in PICS, art319.webp and walk.min.js.
"""
import base64, json, os, sys
import cv2

A = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, '..', 'src'); REPO = os.path.join(HERE, '..', '..')
MIME = dict(webp='image/webp', png='image/png', woff2='font/woff2', mp3='audio/mpeg')
uri = lambda p: f"data:{MIME[p.rsplit('.', 1)[1]]};base64," + base64.b64encode(open(p, 'rb').read()).decode()
src = lambda n: open(os.path.join(SRC, n), encoding='utf-8').read()

DAYS = [  # title, number, two textures, live file
    ('A Próxima Frontera', 336, '336_3', '336_0', None), ('Epiphany Beach', 296, '296_3', '296_0', None),
    ('Paradisi', 309, '347_2', '349_0', '309 Abstractia_PARADISI.html'), ('Abstractian Tartan', 311, '311_2', '311_0', None),
    ('Singing In The Rain', 295, '295_3', '295_0', None), ('Girls Just Want To Have Fun', 349, '349_0', '349_3', None),
    ('KETER', 8, '298_2', '347_2', '8 Abstractia KETER.html'), ('Sight For Sore Ahs', 347, '347_2', '347_3', None),
    ('Emancipation', 357, '357_0', '357_1', None), ('Electric Vineyard', 298, '298_3', '298_2', None)]
LIVE_STILL = {309: ('live309',) * 2, 8: ('live8',) * 2}
days, live = [], {}
for t, n, a, b, f in DAYS:
    if f:
        a, b = LIVE_STILL[n]; live[str(n)] = open(os.path.join(REPO, 'abstractia-today', 'works', f), encoding='utf-8').read()
    m = cv2.imread(f'{A}/art/{a}.webp').reshape(-1, 3).mean(0)[::-1]; k = 215 / max(m)
    days.append(dict(t=t, n=n, a=a, b=b, rgb=[int(min(255, v * k)) for v in m], **({'live': str(n)} if f else {})))
PICS = ['raised', 'vault', 'today', 'max', 'bars', 'b_holiday', 'b_la', 'b_trap', 'tx0', 'tx1', 'tx2', 'tx3', 'tx4', 'arc', 'beach', 'waves', 'path']
PATH = [('Welcome', 'Stop one. A hello from the shore.'), ('Maxximillian', 'Stop two. Who made this, and why.'), ('Here, and dreaming, at once', 'Stop three. The idea inside the arches.'),
        ('The arcade, hour by hour', 'Stop four. How the light keeps our time.'), ('Explore the arcades', 'Stop five. Where to walk.'), ('What the arcade is made of', 'Stop six. The materials.'),
        ('The movements', 'Stop seven. Flat, waves, arcades, beaches.'), ('Conduct the arcade', 'Stop eight. How to play it.'), ('Frontera MIAMI', 'Stop nine. Where it was shown.')]
used = {d[k] for d in days for k in 'ab'}
planes = json.load(open(f'{A}/plates/planes.json'))
data = dict(days=days, live=live, art={k: uri(f'{A}/art/{k}.webp') for k in sorted(used)}, planes=planes, qr=uri(f'{A}/qr.png'),
            voice={k: [*v, uri(f'{A}/voice/{k}.mp3')] for k, v in [*((k, v) for k, v in json.loads(src('docent.json')).items() if k != 'tea'), *((f'p{i}', v) for i, v in enumerate(PATH, 1))]},
            tg=open(f'{A}/tg.svg').read(), hang=dict({k: uri(f'{A}/pic_{k}.webp') for k in PICS}, p319=uri(f'{A}/art319.webp')),
            pic={k: uri(f'{A}/plates/{k}.webp') for n in planes for k in (n, n + '_m')})
js = lambda s: s.replace('</script', '<\\/script').replace('<!--', '<\\!--')
page = src('page.html')
css = src('page.css').replace('__DUNE__', uri(f'{A}/fonts/dunerise.woff2')).replace('__HANKEN__', uri(f'{A}/fonts/hanken.woff2'))
for tag, body in (('/*CSS*/', css), ('/*DATA*/', js('const HQ=' + json.dumps(data, ensure_ascii=False) + ';')), ('/*PLANES*/', js(src('planes.js'))), ('/*WALK*/', js(open(f'{A}/walk.min.js', encoding='utf-8').read())), ('/*PAGE*/', js(src('page.js')))):
    page = page.replace(tag, body, 1)
out = os.path.join(HERE, '..', 'index.html'); open(out, 'w', encoding='utf-8').write(page); print(round(len(page) / 1e6, 2), 'MB')
