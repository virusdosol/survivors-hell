"""Funções de tratamento de sprite usadas pelos geradores: contorno de 1 pixel, mudança de tamanho com pixels cheios e cor.

Os monstros usam a arte original dos pacotes, sem passar por aqui.
"""
import numpy as np

TINTA = (17, 11, 24)  # contorno


def vizinhos(m):
    """Pixels encostados (4 lados) em m."""
    v = np.zeros_like(m)
    v[1:] |= m[:-1]
    v[:-1] |= m[1:]
    v[:, 1:] |= m[:, :-1]
    v[:, :-1] |= m[:, 1:]
    return v


def contorno(a):
    """Contorno externo de 1 pixel."""
    a = np.pad(a, ((1, 1), (1, 1), (0, 0)))
    cheio = a[..., 3] > 0
    a[vizinhos(cheio) & ~cheio] = (*TINTA, 255)
    return a


def epx(a):
    """Scale2x: dobra o desenho sem borrar nem serrilhar as diagonais."""
    h, w = a.shape[:2]
    p = np.pad(a, ((1, 1), (1, 1), (0, 0)))
    c, n, s, o, l = p[1:-1, 1:-1], p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]
    ig = lambda x, y: (x == y).all(-1)
    r = np.zeros((h * 2, w * 2, 4), a.dtype)
    for (i, j), v, x, vo, xo in (((0, 0), n, o, s, l), ((0, 1), n, l, s, o), ((1, 0), s, o, n, l), ((1, 1), s, l, n, o)):
        q = c.copy()
        usa = ig(v, x) & ~ig(v, xo) & ~ig(x, vo)
        q[usa] = v[usa]
        r[i::2, j::2] = q
    return r


def redimensiona(a, esc):
    """Muda o tamanho mantendo pixels cheios: cada pixel novo fica com a cor mais votada da sua área."""
    if esc == 1:
        return a
    g = epx(epx(a))
    k, (h, w) = 4 / esc, a.shape[:2]
    H, W = round(h * esc), round(w * esc)
    out = np.zeros((H, W, 4), np.uint8)
    cheio = np.nonzero(a[..., 3])
    if not len(cheio[0]):
        return out
    y0, y1, x0, x1 = (int(v * esc) for v in (cheio[0].min() - 2, cheio[0].max() + 3, cheio[1].min() - 2, cheio[1].max() + 3))
    for y in range(max(0, y0), min(H, y1 + 1)):
        for x in range(max(0, x0), min(W, x1 + 1)):
            b = g[int(y * k):max(int((y + 1) * k), int(y * k) + 1), int(x * k):max(int((x + 1) * k), int(x * k) + 1)].reshape(-1, 4)
            c = b[b[:, 3] > 0]
            if len(c) * 2 >= max(1, len(b)) and len(c):
                cores, q = np.unique(c[:, :3], axis=0, return_counts=True)
                out[y, x] = (*cores[q.argmax()], 255)
    return out


def tinge(a, sat, luz):
    f = a[..., :3].astype(float)
    cinza = (f @ [0.3, 0.59, 0.11])[..., None]
    f = (cinza + (f - cinza) * sat) * luz
    a[..., :3] = np.clip(f, 0, 255)
    a[a[..., 3] == 0] = 0
    return a
