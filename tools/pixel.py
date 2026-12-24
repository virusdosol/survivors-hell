"""Mini biblioteca de pixel art usada por gerar_chefes.py e gerar_icones.py.

Cada peça é uma forma vetorial rasterizada sem suavização. O volume vem de um
relevo calculado a partir da própria silhueta, iluminado pelo canto superior
esquerdo e reduzido a uma rampa de 5 tons, com contorno escuro por peça.
"""
import colorsys
import math

import numpy as np
from PIL import Image, ImageDraw

DITHER = 0.16  # os geradores de ícones e efeitos zeram para um traço mais limpo; os chefes usam
LUZ = 1  # -1 acende por cima e pela esquerda (ícones, baús e poderes)
SS = 5  # superamostragem usada só para decidir quais pixels pertencem à forma
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0 - 0.47


def rgb(c):
    if isinstance(c, str):
        c = int(c.lstrip("#"), 16)
    if isinstance(c, int):
        return ((c >> 16) & 255, (c >> 8) & 255, c & 255)
    return tuple(c)


def mix(a, b, k):
    a, b = rgb(a), rgb(b)
    return tuple(int(round(a[i] + (b[i] - a[i]) * k)) for i in range(3))


def ramp(base, spread=1.0, warm=0.0):
    """5 tons do escuro ao claro; sombra puxa para o roxo, luz para o amarelo."""
    r, g, b = [v / 255 for v in rgb(base)]
    h, s, v = colorsys.rgb_to_hsv(r, g, b)
    out = []
    for i, k in enumerate((-0.52, -0.28, 0.0, 0.24, 0.5)):
        k *= spread
        nv = v * (1 + k) if k < 0 else v + (1 - v) * k * 1.05
        ns = min(1, s * (1.12 if k < 0 else 1 - 0.75 * k))
        c = colorsys.hsv_to_rgb(h, ns, max(0.05, min(1, nv)))
        c = tuple(int(x * 255) for x in c)
        c = mix(c, 0x2A1450, 0.16) if i == 0 else mix(c, 0xFFE9B0, 0.10 + warm) if i == 4 else c
        out.append(c)
    return out


def spline(pts, closed=True, n=8):
    """Catmull-Rom pelos pontos dados."""
    m, out = len(pts), []
    for i in range(m if closed else m - 1):
        p = [pts[(i + k) % m] if closed else pts[max(0, min(m - 1, i + k))] for k in (-1, 0, 1, 2)]
        for j in range(n):
            t = j / n
            out.append(tuple(
                0.5 * (2 * p[1][a] + (p[2][a] - p[0][a]) * t + (2 * p[0][a] - 5 * p[1][a] + 4 * p[2][a] - p[3][a]) * t * t
                       + (3 * p[1][a] - p[0][a] - 3 * p[2][a] + p[3][a]) * t ** 3) for a in (0, 1)))
    if not closed:
        out.append(tuple(pts[-1]))
    return out


def rot(pts, ang, cx, cy):
    c, s = math.cos(ang), math.sin(ang)
    return [(cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c) for x, y in pts]


def blur(a, r):
    for _ in range(2):
        for ax in (0, 1):
            k = np.zeros_like(a)
            for d in range(-r, r + 1):
                k += np.roll(a, d, ax)
            a = k / (2 * r + 1)
    return a


class Tela:
    def __init__(self, w, h=None, ox=0, oy=0, esc=1):
        # ox/oy: margem somada às coordenadas; esc: amplia o desenho sem engrossar o pixel
        self.w, self.h, self.ox, self.oy, self.esc = round(w * esc), round((h or w) * esc), ox, oy, esc
        self.img = np.zeros((self.h, self.w, 4), np.uint8)

    # ---- formas -> máscara
    def _mask(self, fn):
        SS = 5 * self.esc
        im = Image.new("L", (self.w * 5, self.h * 5))
        fn(ImageDraw.Draw(im), SS)
        a = np.asarray(im, np.float32).reshape(self.h, 5, self.w, 5).mean((1, 3)) / 255
        return a >= 0.5

    def m_poly(self, pts):
        return self._mask(lambda d, SS: d.polygon([((x + self.ox) * SS, (y + self.oy) * SS) for x, y in pts], fill=255))

    def m_oval(self, cx, cy, rx, ry=None):
        ry = ry or rx
        cx, cy = cx + self.ox, cy + self.oy
        return self._mask(lambda d, SS: d.ellipse([(cx - rx) * SS, (cy - ry) * SS, (cx + rx) * SS, (cy + ry) * SS], fill=255))

    def m_line(self, pts, w0, w1=None):
        """Traço com largura variável (membros, tentáculos, cabos)."""
        w1 = w0 if w1 is None else w1
        pts = [(x + self.ox, y + self.oy) for x, y in pts]

        def f(d, SS):
            n = len(pts) - 1
            seg = []
            for i in range(n):
                (x0, y0), (x1, y1) = pts[i], pts[i + 1]
                k = max(2, int(math.hypot(x1 - x0, y1 - y0) * 2))
                seg += [(x0 + (x1 - x0) * j / k, y0 + (y1 - y0) * j / k) for j in range(k)]
            seg.append(pts[-1])
            for j, (x, y) in enumerate(seg):
                r = (w0 + (w1 - w0) * j / max(1, len(seg) - 1)) / 2
                d.ellipse([(x - r) * SS, (y - r) * SS, (x + r) * SS, (y + r) * SS], fill=255)

        return self._mask(f)

    # ---- pintura
    def pinta(self, m, cores, relevo=3, contorno=True, brilho=0.0, dither=None, alpha=255):
        dither = DITHER if dither is None else dither
        if not m.any():
            return m
        if not isinstance(cores, list):
            cores = ramp(cores)
        relevo = max(1, round(relevo * self.esc))
        h = blur(m.astype(np.float32), relevo)
        gy, gx = np.gradient(h)
        luz = (-gx * 0.75 - gy * 1.0) * relevo * 1.9 * LUZ
        yy, xx = np.mgrid[0:self.h, 0:self.w]
        ys = np.where(m.any(1))[0]
        luz = luz - 0.22 * ((yy - ys[0]) / max(1, ys[-1] - ys[0]) - 0.45) + brilho
        luz = luz + BAYER[yy % 4, xx % 4] * dither
        idx = np.clip(np.floor((luz + 0.5) * 5), 0, 4).astype(int)
        pal = np.array(cores, np.uint8)
        if contorno:
            borda = self.dilata(m) & ~m
            sombra = mix(cores[0], 0x05030C, 0.72)
            dentro = borda & (self.img[..., 3] > 0)
            self.img[dentro, :3] = sombra
        self.img[m, :3] = pal[idx[m]]
        self.img[m, 3] = alpha
        return m

    def chapa(self, m, cor, alpha=255):
        c = np.array(rgb(cor), np.float32)
        if alpha >= 255:
            self.img[m, :3] = c.astype(np.uint8)
            self.img[m, 3] = 255
        else:
            k = alpha / 255
            vis = m & (self.img[..., 3] > 0)
            self.img[vis, :3] = (self.img[vis, :3] * (1 - k) + c * k).astype(np.uint8)
            nova = m & (self.img[..., 3] == 0)
            self.img[nova, :3] = c.astype(np.uint8)
            self.img[nova, 3] = alpha
        return m

    def px(self, x, y, cor):
        x, y = int(round((x + self.ox) * self.esc)), int(round((y + self.oy) * self.esc))
        if 0 <= x < self.w and 0 <= y < self.h:
            self.img[y, x] = (*rgb(cor), 255)

    def mancha(self, m, cor, seed, densidade=0.35, escala=3):
        """Textura irregular (ferrugem, musgo, rachadura) dentro da máscara."""
        rng = np.random.default_rng(seed)
        r = blur(rng.random((self.h, self.w)).astype(np.float32), escala)
        corte = np.quantile(r, 1 - densidade)
        alvo = m & (r > corte)
        c = np.array(rgb(cor), np.float32)
        self.img[alvo, :3] = (self.img[alvo, :3] * 0.45 + c * 0.55).astype(np.uint8)

    @staticmethod
    def dilata(m):
        o = m.copy()
        for ax, d in ((0, 1), (0, -1), (1, 1), (1, -1)):
            o |= np.roll(m, d, ax)
        o[0], o[-1], o[:, 0], o[:, -1] = m[0], m[-1], m[:, 0], m[:, -1]  # sem dar a volta na borda
        return o

    def contorno(self, cor=0x0A0612):
        m = self.img[..., 3] > 150
        b = self.dilata(m) & ~m
        self.img[b, :3] = rgb(cor)
        self.img[b, 3] = 255

    def cola(self, outra, dx=0, dy=0, alpha=1.0, tinta=None):
        o = np.zeros_like(self.img)
        H, W = self.h, self.w
        y0, y1, x0, x1 = max(0, dy), min(H, H + dy), max(0, dx), min(W, W + dx)
        o[y0:y1, x0:x1] = outra.img[y0 - dy:y1 - dy, x0 - dx:x1 - dx]
        m = o[..., 3] > 0
        if tinta is not None:
            o[m, :3] = (o[m, :3] * 0.35 + np.array(rgb(tinta)) * 0.65).astype(np.uint8)
        o[..., 3] = (o[..., 3] * alpha).astype(np.uint8)
        cheio = m if alpha >= 1 else m & (self.img[..., 3] == 0)
        self.img[cheio] = o[cheio]

    def imagem(self):
        return Image.fromarray(self.img, "RGBA")
