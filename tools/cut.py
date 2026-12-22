"""Cuts an art pack into the game's sprites.   python3 tools/cut.py path/to/unzipped/pack
Needs: pip install pillow numpy scipy. Add words to run only some parts: man worn regions props icons ui"""
import json
import pathlib
import sys
from multiprocessing import Pool

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import figure
import recipe as R
from cutlib import even, glow, image, key, load, parts, save

ROOT = pathlib.Path(__file__).resolve().parent.parent / 'assets'
SRC = pathlib.Path(sys.argv[1])
MAN, WORLD = ROOT / 'characters' / R.CHARACTER, ROOT / 'worlds' / R.WORLD
find = lambda p: next(SRC.glob(p))
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
r1 = lambda v: round(float(v), 1)


def worn():
    """Staffs and bags the man can carry, resized to match his animations."""
    info = {}
    a = load(find(R.STAFFS[0]))
    c = key(a)
    h, s, v = figure.hsv(c)
    light = (h > 268) & (h < 335) & (v > .72)
    d = np.sqrt(((a - np.array([235, 241, 207])) ** 2).sum(2))
    c[..., 3] = np.where(light, c[..., 3] * np.clip(d / 110, 0, .8), c[..., 3])
    cells = parts(c, even(a.shape[1], 6), [0, 625, a.shape[0]], 200)
    for i, n in enumerate(R.STAFFS[1]):
        q, b = cells[(0, i)]
        solid = np.nonzero(((q[..., 3] > 200) & ~light).any(1))[0]
        k = figure.STAFF * 1.08 / (solid.max() - solid.min())
        im = image(q, b, k)
        im = im.resize((round(im.width * .8), im.height), Image.LANCZOS)
        foot = q[solid.max() - 12:solid.max() + 1, :, 3].max(0) > 200
        save(im, ROOT / 'worn' / f'{n}.webp')
        info[n] = {'foot': [r1((np.nonzero(foot)[0].mean() - b[0]) * k * .8), r1((solid.max() - b[1]) * k)]}
    a = load(find(R.BAGS[0]))
    c = key(a, everywhere=True, shadow=True)
    cells = parts(c, R.BAGS[1], [0, a.shape[0]], 400)
    for i, (n, line) in enumerate(R.BAGS[2].items()):
        q, b = cells[(0, i)]
        m = figure.masks(q)
        k = figure.STAFF / np.hypot(*(m[5] - m[4]))
        inside = Image.new('L', (a.shape[1], a.shape[0]))
        ImageDraw.Draw(inside).polygon(line, fill=255)
        on = np.asarray(inside) > 0
        h, s, v = figure.hsv(q)
        if n in R.FRONT_BAGS:
            on &= (h > 14) & (h < 42) & (s > .5) & (v > .35) & (v < .9)
        elif n != 'bottomless-sack':
            on &= ~((h > 316) & (h < 348) & (s > .55)) & ~((h > 245) & (h < 318) & (v < .42)) & ~((h > 192) & (h < 222) & (s > .4))
        on = nd.binary_opening(on, iterations=1)
        lab, cnt = nd.label(on & (q[..., 3] > 60))
        on = np.isin(lab, 1 + np.nonzero(nd.sum_labels(lab > 0, lab, range(1, cnt + 1)) > 220)[0])
        q = q.copy()
        q[..., 3] *= on
        yy, xx = np.nonzero(on)
        box = xx.min(), yy.min(), xx.max() + 1, yy.max() + 1
        cy, cx = np.nonzero(m[0])
        neck = np.percentile(cy, 8)
        save(image(q, box, k), ROOT / 'worn' / f'{n}.webp')
        info[n] = {'back': [r1((cx[cy < neck + 6].mean() - box[0]) * k), r1((neck - box[1]) * k)], **({'front': True} if n in R.FRONT_BAGS else {})}
    return 'worn', info


def soft_bottom(rgba, deep, start=0):
    """Rocks end in mist: fade them out along their own lower edge."""
    c = rgba.copy()
    al = c[..., 3]
    H, W = al.shape
    low = np.array([(np.nonzero(al[:, x] > 60)[0].max() if (al[:, x] > 60).any() else -1) for x in range(W)], np.float32)
    ok = low >= 0
    low = np.interp(np.arange(W), np.nonzero(ok)[0], low[ok])
    low = nd.uniform_filter1d(nd.percentile_filter(low, 40, 41, mode='nearest'), 31, mode='nearest')
    f = np.clip((low[None] - np.arange(H)[:, None]) / deep, 0, 1)
    f = f * f * (3 - 2 * f)
    f[:, :start] = 1
    c[..., 3] = al * f
    return c


def stone(c):
    h, s, v = figure.hsv(c)
    lum = c[..., :3] @ np.array([.3, .59, .11], np.float32)
    on = c[..., 3] > 250
    moss = on & (h > 105) & (h < 185) & (s > .17)
    light = on & (h > 28) & (h < 62) & (v > .8) & (s > .17) & (c[..., 0] - c[..., 2] > 45)
    return on, moss, light, lum


def region(name):
    sheet, moss = R.REGIONS[name]
    a = load(find(sheet))
    c = key(a)
    if name in R.BORROW:
        c[..., 3] = key(load(find(R.BORROW[name])))[..., 3]
    cells = parts(c, even(a.shape[1], 4), even(a.shape[0], 2, 0, 750), 150)
    out, info = WORLD / 'regions' / name, {}
    base = sheet.startswith('04')
    for i, n in enumerate(R.FORMATIONS):
        q, b = cells[divmod(i, 4)]
        if n != 'island':
            q = soft_bottom(q, 48 if base else 42)
        im = image(q, b, 1.5 if base else 1.95)
        save(im, out / f'{n}.webp', 84)
        info[n] = [im.width, im.height]
    # the stair is drawn once; other regions get it in their own rock colours
    s = load(find(R.STAIR))
    k = key(s)
    if moss:
        ref = parts(key(load(find(R.REGIONS['misty-foothills'][0]))), even(1344, 4), even(756, 2), 150)[(0, 1)]
        def ramp(cell):
            q, b = cell
            q = q[b[1]:b[1] + round((b[3] - b[1]) * .62), b[0]:b[2]]
            on, _, li, lum = stone(q)
            on &= ~li
            o = np.argsort(lum[on])
            return lum[on][o], q[on][o][:, :3]
        l0, _ = ramp(ref)
        _, c1 = ramp(cells[(0, 1)])
        qs = np.linspace(.01, .99, 24)
        xs = np.maximum.accumulate(l0[(qs * (len(l0) - 1)).astype(int)]) + np.arange(24) * .01
        w = max(20, len(c1) // 60)
        cols = np.array([np.median(c1[max(0, int(p * len(c1)) - w):int(p * len(c1)) + w], 0) for p in qs])
        on, mo, li, lum = stone(k)
        mo = nd.binary_dilation(mo, iterations=1) & ~li
        rock = np.dstack([np.interp(lum, xs, cols[:, j]) for j in range(3)])
        t = np.clip((lum - 120) / 75, 0, 1)[..., None]
        green = rgb(moss[0]) * (1 - t) + rgb(moss[1]) * t
        blend = nd.gaussian_filter(mo.astype(np.float32), .8)[..., None]
        new = rock * (1 - blend) + green * blend
        lb = nd.gaussian_filter(nd.binary_opening(li, iterations=2).astype(np.float32), 1.5)[..., None]
        k[..., :3] = new * (1 - lb) + k[..., :3] * lb
    sc = parts(k, even(s.shape[1], 3), [0, 400, s.shape[0]], 200)
    for j, n in enumerate(['stair', 'stair-door']):
        q, b = sc[(0, j)]
        im = image(soft_bottom(q, 85, b[0] + round((b[2] - b[0]) * .36)), b, 2)
        save(im, out / f'{n}.webp', 86)
        info[n] = [im.width, im.height]
    return 'region', {name: info}


def strip(cells, row, cols, xs, ys, scale, path, quality=88):
    """One row of a sheet becomes one strip of equal frames, keeping how each frame moves inside its cell."""
    fr = [cells[(row, i)] for i in range(cols) if (row, i) in cells]
    mids = [(xs[i] + xs[i + 1]) / 2 for i in range(cols) if (row, i) in cells]
    l = max(m - f[1][0] for m, f in zip(mids, fr))
    r = max(f[1][2] - m for m, f in zip(mids, fr))
    half = int(np.ceil(max(l, r))) + 1
    t, b = min(f[1][1] for f in fr), max(f[1][3] for f in fr)
    w, h = round(half * 2 * scale), round((b - t) * scale)
    o = Image.new('RGBA', (w * len(fr), h))
    for i, (m, (c, _)) in enumerate(zip(mids, fr)):
        x = round(m) - half
        c = np.pad(c, ((0, 0), (half * 2, half * 2), (0, 0)))
        o.paste(image(c, (x + half * 2, t, x + half * 4, b), scale).resize((w, h)), (i * w, 0))
    save(o, path, quality)
    return [w, h, len(fr)]


def single(cell, path, scale, quality=88):
    im = image(cell[0], cell[1], scale)
    save(im, path, quality)
    return [im.width, im.height, 1]


def props():
    info, P = {}, WORLD / 'props'
    for sheet, (rows, cols), names, fps in R.STRIPS:
        a = load(find(sheet))
        cells = parts(key(a), xs := even(a.shape[1], cols), ys := even(a.shape[0], rows), 6)
        for i, n in enumerate(names):
            info[n] = strip(cells, i, cols, xs, ys, 1.1, P / f'{n}.webp') + [fps]
    a = load(find(R.EFFECTS[0]))
    c = glow(a)
    rows, cols = R.EFFECTS[1]
    hard = glow(a, gain=3)
    cut = int(a.shape[0] / rows)
    c[:cut] = hard[:cut]  # broken rock is solid, the rest is light
    xs, ys = even(a.shape[1], cols), even(a.shape[0], rows)
    # glows fade out softly, so take whole cells here
    cells = {(y, x): (c, tuple(int(v) for v in (xs[x], ys[y], xs[x + 1], ys[y + 1]))) for y in range(rows) for x in range(cols)}
    for i, n in enumerate(R.EFFECTS[2]):
        info['fx-' + n] = strip(cells, i, cols, xs, ys, 1.1, P / f'fx-{n}.webp', 80) + [12]
    for (sheet, (rows, cols), names), sc, dark in ((R.WEATHER, .8, 1), (R.RELICS, 1, 0)):
        a = load(find(sheet))
        cells = parts(glow(a, gain=3) if dark else key(a, everywhere=True), even(a.shape[1], cols), even(a.shape[0], rows), 100)
        for i, n in enumerate(names):
            info[n] = single(cells[divmod(i, cols)], P / f'{n}.webp', sc)
    a = load(find(R.GATE[0]))
    c = key(a)
    d = np.sqrt(((a - np.array([232, 238, 206])) ** 2).sum(2))
    # see through the unlit arch
    hole = nd.binary_opening(d < 12, iterations=3) & (c[..., 3] > 0)
    hole[:, 672:] = False
    hole |= nd.binary_dilation(hole, iterations=4) & (d < 75)  # its light rim too
    c[..., 3] *= 1 - np.clip(nd.gaussian_filter(nd.binary_dilation(hole, iterations=1).astype(np.float32), .8) * 1.6, 0, 1)
    cells = parts(c, [0, 672, 1344], [0, 756], 400)
    for i, n in enumerate(R.GATE[1]):
        info[n] = single(cells[(0, i)], P / f'{n}.webp', 1)
    for sheet, names in R.GUARDIANS:
        a = load(find(sheet))
        c = key(a, tol=9, everywhere=True)
        if sheet.startswith('03_*/05'):  # this sheet has captions under each figure
            c[343:372] = c[702:] = 0
        cells = parts(c, even(1344, 4), [0, 360, 756], 130)
        for i, n in enumerate(names):
            q, b = cells[divmod(i, 4)]
            single((q, b), WORLD / 'guardians' / f'{n}.webp', 1.2, 84)
    a = load(find(R.EYES[0]))
    cells = parts(key(a, tol=9), [0, 512, 1024], [0, 512, 1024], 150)
    for i, n in enumerate(R.EYES[1]):
        info[n] = single(cells[divmod(i, 2)], P / f'{n}.webp', 1)
    return 'props', info


def icons():
    for folder, sheet, names in R.ICONS:
        a = load(find(sheet))
        c = key(a, tol=16)
        lab, _ = nd.label(nd.binary_opening(c[..., 3] > 128, iterations=4))
        boxes = [s for s in nd.find_objects(lab) if s and s[0].stop - s[0].start > 90 and s[1].stop - s[1].start > 90]
        boxes.sort(key=lambda s: (round((s[0].start + s[0].stop) / 2 / 60), s[1].start))
        rows = []
        for s in boxes:
            m = (s[0].start + s[0].stop) / 2
            if rows and abs(rows[-1][0] - m) < 50:
                rows[-1][1].append(s)
            else:
                rows.append([m, [s]])
        order = [s for _, r in rows for s in sorted(r, key=lambda s: s[1].start)]
        names = names.split()
        assert len(order) == len(names), (sheet, len(order), len(names))
        for n, s in zip(names, order):
            im = image(c, (s[1].start, s[0].start, s[1].stop, s[0].stop)).resize((160, 160), Image.LANCZOS)
            save(im, ROOT / 'icons' / (f'{n}.webp' if '/' in n else f'{folder}/{n}.webp'), 86)
    sheet, (rows, cols), names = R.MENU
    a = load(find(sheet))
    c = glow(a, gain=1.15)
    c[..., :3] = 255
    cells = parts(c, even(a.shape[1], cols), even(a.shape[0], rows), 40)
    for i, n in enumerate(names):
        q, b = cells[divmod(i, cols)]
        im = image(q, b)
        side = 156
        o = Image.new('RGBA', (side, side), (255, 255, 255, 0))
        o.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
        save(o.resize((96, 96), Image.LANCZOS), ROOT / 'icons/menu' / f'{n}.webp', 90)
    return 'icons', {}


def ui():
    a = load(find(R.LOGO))
    c = key(a, tol=14, everywhere=True)
    yy, xx = np.nonzero(c[..., 3] > 60)
    save(image(c, (xx.min(), yy.min(), xx.max() + 1, yy.max() + 1), 1.4), ROOT / 'ui/logo.webp', 90)
    a = load(find(R.FRAMES[0]))
    c = glow(a, gain=2.4)
    cells = parts(c, [0, 302, 550, 795, 1041, 1344], [0, 756], 400)
    for i, n in enumerate(R.FRAMES[1]):
        q, b = cells[(0, i)]
        single((q, b), ROOT / 'ui' / f'frame-{n}.webp', 1, 90)
        print('frame', n, b)
    for n, sheet, crop, w in R.PICTURES:
        im = Image.open(find(sheet)).convert('RGB')
        im = im.crop(crop) if crop else im
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        p = ROOT / f'{n}.webp'
        p.parent.mkdir(parents=True, exist_ok=True)
        im.save(p, 'WEBP', quality=80, method=6)
    im = Image.open(find(R.APP_ICON)).convert('RGB')
    for s in (64, 180, 512):
        im.resize((s, s), Image.LANCZOS).save(ROOT / 'ui' / f'app-{s}.png', optimize=True)
    im = Image.open(find(R.SHARE)).convert('RGB')
    im.crop((0, 25, 1344, 731)).resize((1200, 630), Image.LANCZOS).save(ROOT / 'ui/share.jpg', quality=84)
    return 'ui', {}


def man():
    MAN.mkdir(parents=True, exist_ok=True)
    return 'man', figure.build(SRC, R.ANIMS, MAN)


def run(j):
    return j[0](*j[1:])


if __name__ == '__main__':
    want = sys.argv[2:] or ['man', 'worn', 'regions', 'props', 'icons', 'ui']
    jobs = [(f,) for f in (worn, props, icons, ui) if f.__name__ in want] + ([(region, n) for n in R.REGIONS] if 'regions' in want else [])
    got = []
    with Pool() as pool:
        got = pool.map(run, jobs, chunksize=1)
    if 'man' in want:
        got.append(man())
    dump = lambda p, d: (p.parent.mkdir(parents=True, exist_ok=True), p.write_text(json.dumps(d, separators=(',', ':'))))
    old = json.loads(p.read_text()) if (p := WORLD / 'sprites.json').exists() else {'regions': {}, 'props': {}}
    for kind, d in got:
        if kind == 'man':
            dump(MAN / 'character.json', {'anims': d})
        elif kind == 'worn':
            dump(ROOT / 'worn/worn.json', d)
        elif kind == 'region':
            old['regions'].update(d)
        elif kind == 'props':
            old['props'] = d
    old['stair'] = R.STEPS
    dump(WORLD / 'sprites.json', old)
