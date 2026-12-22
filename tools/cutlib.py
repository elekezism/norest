"""Turns flat art sheets (JPG, plain background) into transparent sprites."""
import numpy as np
from PIL import Image
from scipy import ndimage as nd


def load(path):
    return np.asarray(Image.open(path).convert('RGB')).astype(np.float32)


def background(a):
    edge = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    return np.median(edge, 0)


def key(a, bg=None, tol=13, everywhere=False, shadow=False):
    """Remove the background. everywhere: also inside closed shapes. shadow: also the flat ground shadow under figures."""
    bg = background(a) if bg is None else np.array(bg, np.float32)
    d = np.sqrt(((a - bg) ** 2).sum(2))
    out = d < tol
    if shadow:
        r, g, b = a[..., 0], a[..., 1], a[..., 2]
        s = (abs(r - g) < 9) & (r - b > 27) & (r - b < 46) & (r > 185)
        out |= nd.binary_opening(s, iterations=1) | (s & nd.binary_dilation(out, iterations=2))
    if not everywhere:
        lab, _ = nd.label(out)
        edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
        out = np.isin(lab, edge[edge > 0])
    near = nd.binary_dilation(out, iterations=2) & ~out
    far = nd.grey_dilation(np.where(out, 0, d), size=(5, 5))
    alpha = np.where(out, 0, 1).astype(np.float32)
    alpha[near] = np.clip(d[near] / np.maximum(far[near], 1), 0, 1)
    c = (a - (1 - alpha[..., None]) * bg) / np.maximum(alpha[..., None], .05)
    return np.dstack([np.clip(c, 0, 255), alpha * 255])


def glow(a, bg=None, gain=1.25):
    """For light on a dark sheet: brightness above the background becomes opacity."""
    bg = background(a) if bg is None else np.array(bg, np.float32)
    up = np.max((a - bg) / (255 - bg), 2)
    down = np.max((bg - a) / np.maximum(bg, 1), 2)
    alpha = np.clip((np.maximum(up, down) - .02) * gain / .98, 0, 1)
    c = (a - (1 - alpha[..., None]) * bg) / np.maximum(alpha[..., None], .03)
    return np.dstack([np.clip(c, 0, 255), alpha * 255])


def parts(rgba, xs, ys, minimum=150):
    """Split a sheet at the lines xs, ys. A shape goes to the cell that holds its middle, even if it pokes out. Labels are dropped by size."""
    lab, n = nd.label(rgba[..., 3] > 40, np.ones((3, 3)))
    cells = {}
    size = nd.sum_labels(np.ones(lab.shape), lab, range(1, n + 1))
    mid = nd.center_of_mass(np.ones(lab.shape), lab, range(1, n + 1))
    for i in range(n):
        if size[i] < minimum:
            continue
        x = np.searchsorted(xs, mid[i][1]) - 1
        y = np.searchsorted(ys, mid[i][0]) - 1
        if 0 <= x < len(xs) - 1 and 0 <= y < len(ys) - 1:
            cells.setdefault((y, x), []).append(i + 1)
    out = {}
    for k, ids in cells.items():
        m = np.isin(lab, ids)
        soft = nd.binary_dilation(m, iterations=2) & ((lab == 0) | m)
        c = rgba.copy()
        c[..., 3] *= soft
        yy, xx = np.nonzero(soft)
        out[k] = c, (xx.min(), yy.min(), xx.max() + 1, yy.max() + 1)
    return out


def even(size, n, lo=0, hi=None):
    return np.linspace(lo, size if hi is None else hi, n + 1)


def image(rgba, box=None, scale=1):
    if box is not None:
        rgba = rgba[box[1]:box[3], box[0]:box[2]]
    im = Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8), 'RGBA')
    if scale != 1:
        # resize with the colour multiplied by opacity so edges stay clean
        a = np.asarray(im).astype(np.float32)
        a[..., :3] *= a[..., 3:] / 255
        w, h = max(1, round(im.width * scale)), max(1, round(im.height * scale))
        ch = [np.asarray(Image.fromarray(a[..., i]).resize((w, h), Image.LANCZOS)) for i in range(4)]
        o = np.dstack(ch)
        o[..., :3] = o[..., :3] * 255 / np.maximum(o[..., 3:], 1)
        im = Image.fromarray(np.clip(o, 0, 255).astype(np.uint8), 'RGBA')
    return im


def save(im, path, quality=88):
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, 'WEBP', quality=quality, alpha_quality=90, method=6)
