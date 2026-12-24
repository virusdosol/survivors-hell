"""Peças da cidade e projéteis no padrão do jogo (1 pixel do desenho = 2 do mundo).

Uso: python tools/gerar_cenario.py [previa.png]
Gera assets/city/portais.png (10 portais de chefe: linha 0 aberto, linha 1 trancado),
assets/city/portal.png, assets/city/poste.png e assets/sprites/tiros.png.
"""
import pathlib
import sys

import numpy as np
from PIL import Image

import icones_dcss as dcss
from padronizar_sprites import TINTA, contorno, redimensiona, tinge

RAIZ = pathlib.Path(__file__).resolve().parent.parent
P_W, P_H = 48, 48


def centra(a, w, h, base=True):
    """Coloca o desenho num quadro w x h, centrado e apoiado embaixo."""
    ys, xs = np.nonzero(a[..., 3])
    a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    b = np.zeros((h, w, 4), np.uint8)
    y, x = (h - a.shape[0]) if base else (h - a.shape[0]) // 2, (w - a.shape[1]) // 2
    b[y:y + a.shape[0], x:x + a.shape[1]] = a
    return b


def cadeado(a):
    """Cadeado dourado no meio do portal trancado."""
    ouro, claro, esc = (217, 164, 65), (255, 224, 138), (122, 82, 24)
    t = np.zeros((15, 13, 4), np.uint8)
    t[6:13, 2:11] = (*ouro, 255)
    t[6, 2:11] = (*claro, 255)
    t[12, 2:11] = (*esc, 255)
    t[8:11, 6] = (*TINTA, 255)
    for y, x in [(5, 3), (4, 3), (3, 3), (2, 4), (2, 5), (2, 6), (2, 7), (2, 8), (3, 9), (4, 9), (5, 9)]:
        t[y, x] = (*claro, 255)
    t = contorno(t)[1:-1, 1:-1]
    y, x = P_H // 2 - 2, (P_W - 13) // 2
    m = t[..., 3] > 0
    a[y:y + 15, x:x + 13][m] = t[m]
    return a


def portais():
    folha = Image.new("RGBA", (P_W * 10, P_H * 2))
    for i, spec in enumerate(dcss.PORTAIS):
        a = dcss.limpa(Image.open(dcss.FONTES / f"{spec}.png"))
        a = centra(contorno(redimensiona(a, 1.35)), P_W, P_H)
        folha.paste(Image.fromarray(a), (i * P_W, 0))
        folha.paste(Image.fromarray(cadeado(tinge(a.copy(), 0.35, 0.85))), (i * P_W, P_H))
    folha.save(RAIZ / "assets/city/portais.png", optimize=True)
    return folha


def portal():
    im = np.array(Image.open(RAIZ / "assets/sprites/portalSwirl.png").convert("RGBA"))
    folha = Image.new("RGBA", (48 * 3, 48 * 2))
    for i in range(6):
        q = im[i // 3 * 32:i // 3 * 32 + 32, i % 3 * 32:i % 3 * 32 + 32]
        folha.paste(Image.fromarray(redimensiona(q.copy(), 1.5)), (i % 3 * 48, i // 3 * 48))
    folha.save(RAIZ / "assets/city/portal.png", optimize=True)
    return folha


def poste():
    im = Image.open(RAIZ / "assets/sprites/poste-medieval.png").convert("RGBA")
    h = 72
    im = im.resize((round(im.width * h / im.height), h), Image.Resampling.BOX)
    a = np.array(im)
    a[a[..., 3] < 128] = 0
    a[a[..., 3] > 0, 3] = 255
    q = Image.fromarray(a[..., :3]).quantize(22, dither=Image.Dither.NONE).convert("RGB")
    a[..., :3] = np.array(q)
    a[a[..., 3] == 0] = 0
    im = Image.fromarray(contorno(a))
    im.save(RAIZ / "assets/city/poste.png", optimize=True)
    return im


def tiros():
    """0-3 estrela grande e 4-7 pequena (aliados); 8-15 orbes de raio 4 a 11 (inimigos). Tons claros: o jogo tinge."""
    folha = Image.new("RGBA", (16 * 16, 16))
    for i, spec in enumerate(dcss.TIROS):
        a = dcss.limpa(Image.open(dcss.FONTES / f"{spec}.png"))
        v = a[..., :3].astype(float).mean(-1)
        v = (v / v.max()) ** 0.7 * 255
        a[..., :3] = np.repeat(v[..., None], 3, -1)
        a[v < 90] = 0
        for k, esc in ((0, 0.8), (4, 0.55)):
            folha.paste(Image.fromarray(centra(redimensiona(a, esc), 16, 16, False)), ((i + k) * 16, 0))
    for k in range(8):
        d = k + 4  # diâmetro no desenho = raio no mundo
        a = np.zeros((16, 16, 4), np.uint8)
        meio = 7.5 if d % 2 == 0 else 8
        yy, xx = np.mgrid[0:16, 0:16] - meio
        a[np.hypot(xx, yy) <= d / 2] = (150, 150, 150, 255)
        a[np.hypot(xx + 0.5, yy + 0.5) <= d / 2 - 1] = (215, 215, 215, 255)
        a[np.hypot(xx + 0.8, yy + 0.8) <= d / 2 - 2.2] = (255, 255, 255, 255)
        folha.paste(Image.fromarray(contorno(a)[1:-1, 1:-1]), ((8 + k) * 16, 0))
    folha.save(RAIZ / "assets/sprites/tiros.png", optimize=True)
    return folha


def main():
    ims = [portais(), portal(), poste(), tiros()]
    print([i.size for i in ims])
    if len(sys.argv) > 1:
        P = Image.new("RGBA", (1140, 480), (52, 50, 62, 255))
        for im, xy in zip(ims, ((0, 0), (0, 250), (320, 250), (420, 290))):
            P.alpha_composite(im.resize((im.width * 2, im.height * 2), 0), xy)
        P.save(sys.argv[1])


if __name__ == "__main__":
    main()
