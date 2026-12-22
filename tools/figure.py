"""Cuts the climber's animation sheets. For every frame it also finds the clothes, the shoes, the staff and the hands,
so the game can recolour or replace them when the player wears something else."""
from multiprocessing import Pool

import numpy as np
from PIL import Image
from scipy import ndimage as nd
from cutlib import even, image, key, load, parts, save

STAFF = 300  # every sheet is resized until the staff is this long


def hsv(a):
    c = a[..., :3] / 255
    mx, mn = c.max(2), c.min(2)
    d = np.maximum(mx - mn, 1e-4)
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    h = np.where(mx == r, (g - b) / d % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, (mx - mn) / np.maximum(mx, 1e-4), mx


def masks(f, big=1):
    on = f[..., 3] > 90
    h, s, v = hsv(f)
    cloth = on & (h > 192) & (h < 219) & (s > .3) & (v > .44)
    cloth = nd.binary_opening(cloth, iterations=2)
    legs = on & (h >= 219) & (h < 250) & (v < .55)
    skin = on & (h > 8) & (h < 36) & (v > .72) & (s > .28)
    brown = on & ((h < 28) | (h > 345)) & (s > .22) & (s < .72) & (v > .22) & (v < .66)
    cape = on & (h > 318) & (h < 346) & (s > .6)
    brown &= ~cape
    thick = nd.binary_dilation(nd.binary_opening(brown, np.ones((3, 3)), iterations=round(6 * big)), iterations=2) & brown
    lab, n = nd.label(thick)
    shoes = np.zeros_like(on)
    cloth = np.isin(*(lambda l, n: (l, 1 + np.nonzero(nd.sum_labels(l > 0, l, range(1, n + 1)) > 250)[0]))(*nd.label(cloth)))
    near_legs, near_cloth = nd.binary_dilation(legs, iterations=6), nd.binary_dilation(cloth, iterations=6)
    for i in range(1, n + 1):
        m = lab == i
        legs_, cloth_ = (m & near_legs).sum(), (m & near_cloth).sum()
        if m.sum() > 120 and legs_ > 12 and cloth_ < m.sum() * .12:
            shoes |= m
        elif legs_ + cloth_ < 12:
            thick[m] = False
    shoes = nd.binary_closing(nd.binary_dilation(shoes, iterations=2) & brown, iterations=1) & on
    lab, n = nd.label(brown & ~nd.binary_dilation(thick, iterations=1), np.ones((3, 3)))
    staff, pick = np.zeros_like(on), []
    for i in range(1, n + 1):
        m = lab == i
        if m.sum() > 60:
            yy, xx = np.nonzero(m)
            e = np.linalg.eigvalsh(np.cov(np.stack([xx, yy])))
            if e[1] / max(e[0], .1) > 14:
                pick.append((m.sum(), m))
    pick.sort(key=lambda p: -p[0])
    line = None
    for _, m in pick:
        yy, xx = np.nonzero(m)
        if line is None:
            c = np.array([xx.mean(), yy.mean()])
            w, vec = np.linalg.eigh(np.cov(np.stack([xx, yy])))
            line = c, vec[:, 1]
        off = abs((xx - line[0][0]) * -line[1][1] + (yy - line[0][1]) * line[1][0])
        if off.mean() < 20 * big:
            staff |= m
    yy, xx = np.nonzero(staff)
    p = np.stack([xx, yy], 1).astype(float)
    c = p.mean(0)
    w, vec = np.linalg.eigh(np.cov(p.T))
    d = vec[:, 1]
    t = (p - c) @ d
    lo, hi = np.median(p[t < t.min() + 8], 0), np.median(p[t > t.max() - 8], 0)
    # the crook end is wider across the staff than the foot
    def spread(sel): return np.ptp((p[sel] - c) @ vec[:, 0])
    foot, head = (lo, hi) if spread(t > t.max() - 40) > spread(t < t.min() + 40) else (hi, lo)
    axis = (head - foot) / np.hypot(*(head - foot))
    gy, gx = np.mgrid[:on.shape[0], :on.shape[1]]
    along = (gx - foot[0]) * axis[0] + (gy - foot[1]) * axis[1]
    across = abs((gx - foot[0]) * -axis[1] + (gy - foot[1]) * axis[0])
    length = np.hypot(*(head - foot))
    lab, n = nd.label(skin)
    hands = np.zeros_like(on)
    for i in range(1, n + 1):
        m = lab == i
        if m.sum() > 25 and (across[m].min() < 5) and 0 < along[m].mean() < length:
            hands |= m & (across < 26)
    return cloth, shoes, staff, hands, foot, head


def sheet(name, o, frames, base, s, out):
    # line frames up on the body so he does not slide about
    ref = []
    for k, c, box, m in frames:
        yy, xx = np.nonzero(m[0])
        ref.append((xx.mean(), base[k[0]]))
    l = max(r[0] - f[2][0] for r, f in zip(ref, frames)) + 2
    t = max(r[1] - f[2][1] for r, f in zip(ref, frames)) + 2
    w = l + max(f[2][2] - r[0] for r, f in zip(ref, frames)) + 2
    h = t + max(f[2][3] - r[1] for r, f in zip(ref, frames)) + 2
    W, H = round(w * s), round(h * s)
    strip, mask = Image.new('RGBA', (W * len(frames), H)), Image.new('RGB', (W * len(frames), H))
    rig = []
    for i, ((k, c, box, m), r) in enumerate(zip(frames, ref)):
        x0, y0 = round(r[0] - l), round(r[1] - t)
        pad = int(max(0, -x0, -y0, x0 + w - c.shape[1], y0 + h - c.shape[0])) + 2
        cp = np.pad(c, ((pad, pad), (pad, pad), (0, 0)))
        mp = np.pad(np.dstack([m[0], m[1], m[2]]) * 255., ((pad, pad), (pad, pad), (0, 0)))
        hp = np.pad(m[3] * 255., pad)
        box2 = (x0 + pad, y0 + pad, round(x0 + pad + w), round(y0 + pad + h))
        im = image(cp, box2, s).resize((W, H))
        strip.paste(im, (W * i, 0))
        soft = np.dstack([mp, hp])
        mi = Image.fromarray(soft[box2[1]:box2[3], box2[0]:box2[2]].astype(np.uint8), 'RGBA')
        chans = [ch.resize((W, H), Image.BILINEAR) for ch in mi.split()]
        r_, g_, b_ = [np.asarray(x).astype(int) for x in chans[:3]]
        hand = np.asarray(chans[3]).astype(int)
        # red clothes, green shoes, blue staff, red + green hands
        rr, gg = np.maximum(r_, hand), np.maximum(g_, hand)
        bb = np.where(hand > 127, 0, b_)
        mask.paste(Image.fromarray(np.dstack([rr, gg, bb]).astype(np.uint8), 'RGB'), (W * i, 0))
        hy, hx = np.nonzero(m[0])
        neck = np.percentile(hy, 8)
        nx = hx[hy < neck + 6].mean()
        rig.append({'staff': [round(float(v), 1) for v in ((m[4][0] - x0) * s, (m[4][1] - y0) * s, (m[5][0] - x0) * s, (m[5][1] - y0) * s)],
                    'back': [round(float((nx - x0) * s), 1), round(float((neck - y0) * s), 1)]})
    save(strip, out / f'{name}.webp')
    mask.save(out / f'{name}.mask.webp', 'WEBP', lossless=True, method=6)
    return {'frames': len(frames), 'size': [W, H], 'foot': [round(l * s, 1), round(t * s, 1)], 'fps': o['fps'], **({'loop': False} if o.get('once') else {}), **({'tilt': o['tilt']} if 'tilt' in o else {}), 'rig': rig}


def one(job):
    src, out, name, o = job
    a = load(next(src.glob(o['sheet'])))
    rgba = key(a, everywhere=True, shadow=True)
    # drop pale light effects: the game draws its own
    h, sat, v = hsv(rgba)
    rgba[..., 3][(h > 42) & (h < 66) & (v > .86) & (sat < .56) & (sat > .1)] = 0
    lab, n = nd.label(rgba[..., 3] > 0)
    for i, sl in enumerate(nd.find_objects(lab), 1):
        m = lab[sl] == i
        if rgba[sl][m][:, :3].mean(0).min() > 120 and m.sum() < 40000:
            rgba[sl][..., 3][m] = 0
    rows, cols = o.get('grid', [1, 4])
    cells = parts(rgba, even(a.shape[1], cols), even(a.shape[0], rows), 200)
    frames, base = [], {}
    for k in [divmod(i, cols) for i in o.get('use', range(rows * cols))]:
        c, box = cells[k]
        m = masks(c, o.get('big', 1))
        low = np.nonzero((m[1] if m[1].any() else c[..., 3] > 90).any(1))[0].max()
        base[k[0]] = max(base.get(k[0], 0), low)
        frames.append((k, c, box, m))
    size = np.percentile([np.hypot(*(f[3][5] - f[3][4])) for f in frames], 80) * STAFF / o.get('staff', STAFF)
    return name, sheet(name, o, frames, base, STAFF / size, out)


def build(src, anims, out):
    with Pool() as pool:
        return dict(pool.map(one, [(src, out, n, o) for n, o in anims.items()], chunksize=1))
