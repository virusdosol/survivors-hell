"""Peças do HUD e dos menus: ferro escuro, osso e sangue.

Uso: python tools/gerar_hud.py [previa.png]
Gera em assets/ui/ (1 pixel do desenho = 2 na tela):
     moldura.png   48x48   painel, 9 fatias de 16
     filete.png    24x24   dica, carta e minimapa, 9 fatias de 8
     placa.png / placa-viva.png  32x20  botão parado e aceso, 9 fatias de 8
     encaixe.png   24x24   espaço de item, 9 fatias de 6
     slot.png      30x30   habilidade (o ícone fica no miolo de 24)
     vida.png      142x30  caveira e canal da vida (x 27 a 133, y 9 a 16) e da XP (x 27 a 121, y 21 a 23)
     barra.png     48x14   barra do chefe, 3 fatias (16, 16, 16), canal em y 4 a 9
     caveira.png   34x24   enfeite do chefe e dos títulos
     anel.png 40x40, base.png 64x64, manche.png 30x30   controles de toque
"""
import math
import pathlib
import sys

import numpy as np
from PIL import Image

import pixel
from pixel import Tela, rot, spline

pixel.DITHER, pixel.LUZ = 0, -1
RAIZ = pathlib.Path(__file__).resolve().parent.parent
PRETO, FERRO, OSSO, SANGUE, OURO = 0x07050B, 0x565064, 0xD9CCA9, 0xA81C28, 0xC48A34
FUNDO = 0x140E17
CLARO, MEIO, SOMBRA = 0x8E879E, 0x4C4658, 0x2B2633


def caixa(t, x0, y0, x1, y1, cor, a=255):
    """Retângulo com as duas pontas incluídas."""
    t.img[y0:y1 + 1, x0:x1 + 1] = (*pixel.rgb(cor), a)


def trilho(t, x0, y0, x1, y1, esp=3):
    """Barra de ferro em volta: contorno, luz em cima e à esquerda, sombra embaixo e à direita."""
    tons = [PRETO, CLARO, MEIO, SOMBRA, PRETO] if esp == 3 else [PRETO, MEIO, PRETO]
    inv = [PRETO, SOMBRA, MEIO, CLARO, PRETO] if esp == 3 else [PRETO, SOMBRA, PRETO]
    for i, c in enumerate(tons):
        caixa(t, x0 + i, y0 + i, x1 - i, y0 + i, c)
        caixa(t, x0 + i, y0 + i, x0 + i, y1 - i, c)
    for i, c in enumerate(inv[::-1] if esp != 3 else tons):
        caixa(t, x0 + i, y1 - i, x1 - i, y1 - i, inv[i])
        caixa(t, x1 - i, y0 + i, x1 - i, y1 - i, inv[i])


def espelha(im):
    """Copia o canto de cima à esquerda para os outros três."""
    h, w = im.shape[:2]
    q = im[:h // 2, :w // 2].copy()
    im[:h // 2, w - w // 2:] = q[:, ::-1]
    im[h - h // 2:, :w // 2] = q[::-1]
    im[h - h // 2:, w - w // 2:] = q[::-1, ::-1]


def canto(t, n, gema=True):
    """Cantoneira de ferro com garras e uma gema de sangue."""
    for p in ([(0, 0), (n, 0), (n - 3, 3.4), (0, 4)], [(0, 0), (0, n), (3.4, n - 3), (4, 0)]):
        t.pinta(t.m_poly(p), FERRO, 1)
    t.pinta(t.m_poly([(0, 0), (n * 0.62, 0), (n * 0.62, 4), (4, n * 0.62), (0, n * 0.62)]), FERRO, 2)
    if gema:
        t.chapa(t.m_oval(4.5, 4.5, 2.6), PRETO)
        t.chapa(t.m_oval(4.5, 4.5, 1.7), SANGUE)
        t.px(4, 4, 0xFF8A7A)
    t.contorno(PRETO)


def moldura():
    t = Tela(48)
    caixa(t, 2, 2, 45, 45, FUNDO)
    trilho(t, 2, 2, 45, 45)
    c = Tela(48)
    canto(c, 15)
    m = c.img[..., 3] > 0
    t.img[m] = c.img[m]
    espelha(t.img)
    return t.imagem()


def filete():
    t = Tela(24)
    caixa(t, 0, 0, 23, 23, FUNDO)
    trilho(t, 0, 0, 23, 23, 1)
    for x, y in ((1, 1), (2, 1), (3, 1), (4, 1), (1, 2), (1, 3), (1, 4), (2, 2), (5, 1), (1, 5)):
        t.px(x, y, CLARO)
    for x, y in ((3, 3), (4, 3), (3, 4)):
        t.px(x, y, SANGUE)
    espelha(t.img)
    return t.imagem()


def placa(viva):
    t = Tela(32, 20)
    f = t.m_poly([(3, 1), (29, 1), (31, 10), (29, 19), (3, 19), (1, 10)])
    t.chapa(f, PRETO)
    t.chapa(t.m_poly([(4, 2), (28, 2), (30, 10), (28, 18), (4, 18), (2, 10)]), 0xE2A448 if viva else MEIO)
    t.chapa(t.m_poly([(4.6, 3), (27.4, 3), (29, 10), (27.4, 17), (4.6, 17), (3, 10)]), 0x6B1620 if viva else 0x2C1720)
    a = t.img[4:16, 6:26]
    a[: 5] = (*pixel.rgb(0x8A1E28 if viva else 0x38202A), 255)
    t.img[3, 5:27] = (*pixel.rgb(0xD04A3A if viva else 0x4E3038), 255)
    return t.imagem()


def encaixe():
    t = Tela(24)
    caixa(t, 0, 0, 23, 23, PRETO)
    caixa(t, 1, 1, 22, 22, 0x37303F)
    caixa(t, 2, 2, 21, 21, 0x0C080F)
    caixa(t, 2, 2, 21, 2, 0x050307)
    for x, y in ((1, 1), (2, 1), (1, 2), (2, 2), (3, 1), (1, 3)):
        t.px(x, y, 0x6A6278)
    espelha(t.img)
    return t.imagem()


def slot():
    t = Tela(30)
    caixa(t, 1, 1, 28, 28, PRETO)
    caixa(t, 2, 2, 27, 27, MEIO)
    caixa(t, 3, 3, 26, 26, 0x0C080F)
    for i in range(2, 28):
        t.px(i, 2, CLARO)
    c = Tela(30)
    c.pinta(c.m_poly([(0, 0), (9, 1), (4, 4), (1, 9)]), OSSO, 1)
    c.contorno(PRETO)
    m = c.img[..., 3] > 0
    t.img[m] = c.img[m]
    espelha(t.img)
    return t.imagem()


def cranio(t, cx, cy, k=1.0, olho=0xFF3A2A):
    """Caveira de frente com chifres."""
    P = lambda *pts: [(cx + x * k, cy + y * k) for x, y in pts]
    for l in (-1, 1):
        t.pinta(t.m_line(spline(P((l * 5, -4), (l * 10, -6), (l * 14, -10), (l * 13, -15)), False, 6), 5 * k, 0.8), 0x6B5A52, 2)
    t.pinta(t.m_poly(spline(P((0, -9), (6.5, -7.5), (8.5, -2), (7, 3), (4.5, 5), (4, 9), (-4, 9), (-4.5, 5), (-7, 3), (-8.5, -2), (-6.5, -7.5)))), OSSO, 3)
    for l in (-1, 1):
        t.chapa(t.m_poly(P((l * 1.6, -0.4), (l * 6, -2.8), (l * 6.2, 1), (l * 4, 3), (l * 1.8, 2))), PRETO)
        t.chapa(t.m_oval(cx + l * 3.7 * k, cy + 0.5 * k, 1.1 * k), olho)
    t.chapa(t.m_poly(P((0, 2.6), (1.4, 5), (-1.4, 5))), PRETO)
    for x in (-2.6, 0, 2.6):
        t.chapa(t.m_line(P((x, 6.8), (x, 9)), 0.9), PRETO)
    t.contorno(PRETO)


def canal(t, x0, y0, x1, y1):
    """Abre o canal por onde aparece o sangue: fica transparente, com borda de ferro."""
    caixa(t, x0 - 3, y0 - 3, x1 + 3, y1 + 3, PRETO)
    caixa(t, x0 - 2, y0 - 2, x1 + 2, y1 + 2, MEIO)
    caixa(t, x0 - 2, y0 - 2, x1 + 2, y0 - 2, CLARO)
    caixa(t, x0 - 2, y1 + 2, x1 + 2, y1 + 2, SOMBRA)
    caixa(t, x0 - 1, y0 - 1, x1 + 1, y1 + 1, PRETO)


def vida():
    t = Tela(142, 30)
    canal(t, 27, 21, 121, 23)
    canal(t, 27, 9, 133, 16)
    p = Tela(142, 30)
    p.pinta(p.m_poly([(132, 6), (141, 12.5), (132, 19), (135, 12.5)]), FERRO, 2)
    p.pinta(p.m_poly([(121, 19), (128, 22), (121, 26)]), FERRO, 1)
    for x in (50, 78, 106):
        p.pinta(p.m_poly([(x, 6), (x + 5, 6), (x + 2.5, 2)]), FERRO, 1)
    cranio(p, 16, 17.5, 1.02)
    m = p.img[..., 3] > 0
    t.img[m] = p.img[m]
    t.img[9:17, 27:134] = np.where(m[9:17, 27:134, None], t.img[9:17, 27:134], 0)
    t.img[21:24, 27:122] = np.where(m[21:24, 27:122, None], t.img[21:24, 27:122], 0)
    return t.imagem()


def barra():
    t = Tela(48, 14)
    canal(t, 12, 5, 35, 9)
    caixa(t, 12, 2, 35, 12, 0, 0)
    for y, c in ((2, PRETO), (3, CLARO), (4, PRETO), (10, PRETO), (11, SOMBRA), (12, PRETO)):
        caixa(t, 9, y, 38, y, c)
    for l in (0, 1):
        q = Tela(48, 14)
        q.pinta(q.m_poly([(0, 7), (7, 2), (13, 1), (11, 7), (13, 13), (7, 12)]), FERRO, 2)
        q.chapa(q.m_oval(8, 7, 1.8), SANGUE)
        q.contorno(PRETO)
        i = q.img[:, ::-1] if l else q.img
        m = i[..., 3] > 0
        t.img[m] = i[m]
    return t.imagem()


def caveira():
    t = Tela(34, 28)
    cranio(t, 17, 17.5, 1.05)
    return t.imagem()


def anel():
    t = Tela(40)
    t.chapa(t.m_oval(20, 20, 16.5), 0x120C15, 210)
    t.pinta(t.m_oval(20, 20, 18) & ~t.m_oval(20, 20, 15), FERRO, 1)
    for k in range(4):
        a = k * math.pi / 2 + math.pi / 4
        t.pinta(t.m_poly(rot([(20, 0.4), (23.4, 6), (20, 7.4), (16.6, 6)], a, 20, 20)), OSSO, 1)
    t.contorno(PRETO)
    return t.imagem()


def base():
    t = Tela(64)
    t.chapa(t.m_oval(32, 32, 28), 0x120C15, 120)
    t.pinta(t.m_oval(32, 32, 30) & ~t.m_oval(32, 32, 27.4), FERRO, 1)
    linha = lambda p, w, c: t.chapa(t.m_line(p, w), c, 150)
    est = [(32 + math.sin(k * math.tau * 2 / 5) * 26, 32 - math.cos(k * math.tau * 2 / 5) * 26) for k in range(6)]
    linha(est, 1.5, 0x7A1A24)
    for k in range(4):
        t.pinta(t.m_poly(rot([(32, 4), (36, 9), (28, 9)], k * math.pi / 2, 32, 32)), OSSO, 1)
    t.contorno(PRETO)
    return t.imagem()


def manche():
    t = Tela(30)
    t.pinta(t.m_oval(15, 15, 13), 0x4A4252, 5)
    t.pinta(t.m_oval(15, 15, 9), 0x6B1620, 4)
    t.contorno(PRETO)
    return t.imagem()


PECAS = {
    "moldura": moldura, "filete": filete, "placa": lambda: placa(False), "placa-viva": lambda: placa(True), "encaixe": encaixe,
    "slot": slot, "vida": vida, "barra": barra, "caveira": caveira, "anel": anel, "base": base, "manche": manche,
}


def main():
    ims = {k: f() for k, f in PECAS.items()}
    for k, im in ims.items():
        im.save(RAIZ / f"assets/ui/{k}.png", optimize=True)
    print({k: im.size for k, im in ims.items()})
    if len(sys.argv) > 1:
        P = Image.new("RGBA", (320, 200), (70, 60, 74, 255))
        x = y = h = 4
        for im in ims.values():
            if x + im.width > 316:
                x, y, h = 4, y + h + 6, 0
            P.alpha_composite(im, (x, y))
            x, h = x + im.width + 6, max(h, im.height)
        P.resize((P.width * 4, P.height * 4), 0).save(sys.argv[1])


if __name__ == "__main__":
    main()
