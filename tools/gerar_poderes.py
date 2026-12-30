"""Poderes, bônus, almas e itens no chão, no padrão do jogo (1 pixel do desenho = 2 do mundo).

Uso: python tools/gerar_poderes.py [previa.png]
Gera assets/sprites/poderes.png  quadros de 32x32 em 8 colunas, na ordem de PODERES (nome -> primeiro quadro em PODER_FR do game.js)
     assets/sprites/efeitos.png  explosão, fogo e gelo sobre os monstros
     assets/sprites/bonus.png    frascos dos bônus momentâneos, na ordem de BONUS (32x32)
     assets/sprites/saque.png    baú do item no chão: linha = raridade (6), colunas = 4 quadros de brilho (32x32)
     assets/sprites/almas.png    alma de chefe de horda: linha = nível (6), coluna = tipo (9), 32x32, feita das runas de assets/fontes/runas
As fontes vêm de assets/fontes/dcss (copiadas por tools/icones_dcss.py, que confere a licença).
"""
import math
import pathlib
import sys

import numpy as np
from PIL import Image

import icones_dcss as dcss
import pixel
from pixel import Tela, mix, ramp, spline

RAIZ = pathlib.Path(__file__).resolve().parent.parent
pixel.DITHER, pixel.LUZ = 0, -1
TINTA = 0x0A0612
T8 = [k * math.pi / 4 for k in range(8)]  # direções: 0 norte e segue no sentido horário


def gira(pts, ang):
    c, s = math.cos(ang), math.sin(ang)
    return [(16 + x * c - y * s, 16 + x * s + y * c) for x, y in pts]


def nuvem(cores, r, seed, lobos=6, furo=0.0):
    """Fumaça lisa em três tons: a mesma silhueta deslocada para a luz, sem pontilhado."""
    t, rng = Tela(32), np.random.default_rng(seed)
    pos = [(16, 16, r * 0.62)] + [(16 + math.cos(a) * r * 0.56, 16 + math.sin(a) * r * 0.5, r * rng.uniform(0.34, 0.48))
                                  for a in (k / lobos * math.tau + rng.uniform(-0.3, 0.3) for k in range(lobos))]

    def m(dx, dy, k):
        o = np.zeros((32, 32), bool)
        for x, y, q in pos:
            if q * k > 0.8:
                o |= t.m_oval(x + dx, y + dy, q * k)
        return o

    base = m(0, 0, 1)
    t.chapa(base, cores[0])
    t.chapa(m(-0.8, -1.2, 0.78) & base, cores[1])
    t.chapa(m(-1.4, -2.2, 0.46) & base, cores[2])
    if furo:
        t.img[t.m_oval(16.5, 16.5, r * furo)] = 0
    return t.imagem()


def chama(i):
    """Língua de fogo com contorno escuro; quatro quadros."""
    t = Tela(32)
    q = i / 4 * math.tau
    s = lambda k: math.sin(q + k)
    for esc, cor in ((1, 0xC22A12), (0.7, 0xF47A1C), (0.4, 0xFFD75A)):
        f = lambda x, y: (16 + (x - 16) * esc, 27 + (y - 27) * (esc * 0.94 + 0.04))
        t.chapa(t.m_poly(spline([f(16 + s(0) * 2.4, 3), f(19 + s(1), 10), f(22.5 + s(2), 9), f(23, 17), f(22, 24), f(16, 28), f(10, 24), f(9, 17), f(10.5 + s(3), 12), f(13, 13)])), cor)
    t.contorno()
    return t.imagem()


def machado(k):
    t = Tela(32)
    a = T8[k]
    t.pinta(t.m_line(gira([(0, -9), (0, 12)], a), 3), 0x8A5A32, 1)
    for l in (-1, 1):
        t.pinta(t.m_poly(gira([(l * 1.5, -9), (l * 8, -13), (l * 11, -7), (l * 8, -1), (l * 1.5, -4)], a)), 0xB9C0D0, 2)
    t.contorno()
    return t.imagem()


def estaca(cor, comp, larg, k):
    """Cristal comprido em duas faces."""
    t = Tela(32)
    a, h, w = T8[k], comp, larg
    t.chapa(t.m_poly(gira([(0, -h), (w, -h * 0.35), (w * 0.6, h), (-w * 0.6, h), (-w, -h * 0.35)], a)), mix(cor, 0x1A1050, 0.35))
    t.chapa(t.m_poly(gira([(0, -h), (0.2, h), (-w * 0.6, h), (-w, -h * 0.35)], a)), mix(cor, 0xFFFFFF, 0.55))
    t.contorno(mix(cor, TINTA, 0.8))
    return t.imagem()


def flecha(k):
    t = Tela(32)
    a = T8[k]
    t.chapa(t.m_line(gira([(0, -9), (0, 11)], a), 1.8), 0x9A6A3C)
    t.chapa(t.m_poly(gira([(0, -14), (4, -7), (-4, -7)], a)), 0xD6DBE6)
    t.chapa(t.m_poly(gira([(0, 7), (4, 13), (0, 11), (-4, 13)], a)), 0xC23A3A)
    t.contorno()
    return t.imagem()


def onda(k):
    """Meia-lua de água que avança."""
    t = Tela(32)
    a = T8[k]
    arco = lambda r, y: [(math.cos(q) * r, y - math.sin(q) * r * 0.8) for q in np.linspace(0.12, math.pi - 0.12, 14)]
    t.chapa(t.m_poly(gira(arco(14, 4) + arco(12, 9)[::-1], a)), 0x2F6FB0)
    t.chapa(t.m_poly(gira(arco(13, 3.4) + arco(12, 6)[::-1], a)), 0x7FC8F2)
    t.chapa(t.m_line(gira(arco(13, 3), a), 1.8), 0xF2FCFF)
    t.contorno(0x0C1A34)
    return t.imagem()


def estrela(cor, r, ang, pontas=4, miolo=0.3):
    t = Tela(32)
    for esc, c in ((1, mix(cor, 0x1A0830, 0.25)), (0.74, cor), (0.42, 0xFFFFFF)):
        pts = []
        for i in range(pontas * 2):
            q = r * esc * (1 if i % 2 == 0 else miolo)
            b = i / (pontas * 2) * math.tau
            pts.append((math.sin(b) * q, -math.cos(b) * q))
        t.chapa(t.m_poly(gira(pts, ang)), c)
    t.contorno(mix(cor, TINTA, 0.8))
    return t.imagem()


def espectro(i):
    """Escudo fantasma que brilha."""
    t = Tela(32)
    f = [(8, 7), (16, 4), (24, 7), (23.5, 17), (16, 27), (8.5, 17)]
    t.chapa(t.m_poly(f), 0x3F9FC4)
    t.chapa(t.m_poly([(16 + (x - 16) * 0.68, 15 + (y - 15) * 0.7) for x, y in f]), 0xA6ECF8)
    x = 10 + i * 5
    t.chapa(t.m_poly([(x, 5), (x + 3, 5), (x - 1, 25), (x - 4, 25)]) & t.m_poly(f), 0xF2FFFF)
    t.contorno(0x0E2A3C)
    return t.imagem()


def vortice(i):
    """Redemoinho do vazio."""
    t = Tela(32)
    t.chapa(t.m_oval(16, 16, 12), 0x2A0E4A)
    for b in range(3):
        a0 = i / 3 * math.tau / 3 + b * math.tau / 3
        pts = [(16 + math.cos(a0 + q * 2.4) * (13 - q * 10), 16 + math.sin(a0 + q * 2.4) * (13 - q * 10)) for q in np.linspace(0, 1, 12)]
        t.chapa(t.m_line(pts, 3.4, 1), 0x9A4CE8)
        t.chapa(t.m_line(pts[1:7], 1.4, 0.8), 0xE0B8FF)
    t.chapa(t.m_oval(16, 16, 3.6), 0x08040F)
    t.contorno()
    return t.imagem()


def vento(i):
    """Anel de vento visto de lado."""
    t = Tela(32)
    a = i / 4 * math.tau
    arco = lambda g0, g1, rx, ry: [(16 + math.cos(g) * rx, 16 + math.sin(g) * ry) for g in np.linspace(g0, g1, 18)]
    t.chapa(t.m_line(arco(a, a + 4.6, 13, 6), 5, 1.5), 0x6E86A8)
    t.chapa(t.m_line(arco(a + 0.2, a + 3.6, 12.6, 5.4), 3, 1), 0xB9CBE0)
    t.chapa(t.m_line(arco(a + 0.5, a + 2.2, 12.4, 5), 1.4, 0.8), 0xFFFFFF)
    return t.imagem()


def floco(i):
    """Cristal de neve que cresce."""
    t = Tela(32)
    r = (8, 11, 14)[i]
    for k in range(6):
        a = k * math.tau / 6
        t.chapa(t.m_line(gira([(0, 0), (0, -r)], a), 3.4, 1.6), 0x57B4EC)
        for l in (-1, 1):
            t.chapa(t.m_line(gira([(0, -r * 0.55), (l * r * 0.3, -r * 0.85)], a), 2, 1.2), 0x57B4EC)
    for k in range(6):
        t.chapa(t.m_line(gira([(0, 0), (0, -r * 0.8)], k * math.tau / 6), 1.4, 1), 0xF0FCFF)
    t.contorno(0x12305A)
    return t.imagem()


def pedra():
    t = Tela(32)
    t.pinta(t.m_poly([(10, 8), (18, 5), (25, 11), (26, 19), (20, 26), (11, 25), (6, 17)]), 0x7A4030, 4)
    for l in ([(11, 13), (15, 16), (14, 21)], [(15, 16), (21, 14)], [(20, 20), (18, 23)]):
        t.chapa(t.m_line(l, 1.6), 0xFF9A3A)
    t.contorno()
    return t.imagem()


def bomba():
    t = Tela(32)
    t.pinta(t.m_oval(15, 18, 8.5), 0x3A3648, 4)
    t.pinta(t.m_poly([(18, 9), (22, 12), (20, 15), (16, 11)]), 0x8A8CA0, 1)
    t.chapa(t.m_line([(20, 10), (23, 6), (26, 7)], 1.6), 0xC8A070)
    t.chapa(t.m_oval(27, 6, 2.6), 0xFF8A2A)
    t.chapa(t.m_oval(27, 6, 1.2), 0xFFF0A0)
    t.contorno()
    return t.imagem()


def osso(i):
    """Esporão que sobe do chão: três alturas."""
    t = Tela(32)
    h = (10, 18, 25)[i]
    for x, k, w, inc in ((9, 0.62, 5, -2), (23, 0.7, 5, 2), (16, 1, 7, 0)):
        t.pinta(t.m_poly([(x - w / 2, 30), (x - w / 3 + inc / 2, 30 - h * k * 0.6), (x + inc, 30 - h * k), (x + w / 3 + inc / 2, 30 - h * k * 0.55), (x + w / 2, 30)]), 0xDCD2B4, 2)
    t.contorno()
    return t.imagem()


def santo():
    t = Tela(32)
    t.chapa(t.m_line([(16, 5), (16, 27)], 5), 0xE0A83C)
    t.chapa(t.m_line([(9, 12), (23, 12)], 5), 0xE0A83C)
    t.chapa(t.m_line([(16, 5), (16, 26)], 2.2), 0xFFF3C0)
    t.chapa(t.m_line([(9, 12), (22, 12)], 2.2), 0xFFF3C0)
    t.contorno(0x3A2408)
    return t.imagem()


PODERES = [
    ("lamina", [machado(k) for k in range(8)]),
    ("cristal", [estaca(0x7FE0F0, 13.5, 3.6, k) for k in range(8)]),
    ("gelo", [estaca(0x6FB4FF, 12, 2.8, k) for k in range(8)]),
    ("flecha", [flecha(k) for k in range(8)]),
    ("onda", [onda(k) for k in range(8)]),
    ("dardo", [estrela(0xC45CF0, 9, i * math.pi / 8) for i in range(4)]),
    ("brasa", [chama(i) for i in range(4)]),
    ("veneno", [nuvem((0x2E6B2A, 0x5BB03C, 0xB6E86A), r, 3 + i) for i, r in enumerate((10, 12, 14))]),
    ("frio", [floco(i) for i in range(3)]),
    ("espectro", [espectro(i) for i in range(3)]),
    ("fenda", [vortice(i) for i in range(3)]),
    ("tornado", [vento(i) for i in range(4)]),
    ("arcano", [estrela(0x9A5CF0, 6 + i * 2.6, i * 0.3, 8, 0.45) for i in range(4)]),
    ("estouro", [nuvem((0x5A1E8A, 0xC060F0, 0xFFE0FF), r, 20 + i, 7, f) for i, (r, f) in enumerate(((8, 0), (12, 0), (14, 0), (14, 0.5)))]),
    ("santo", [santo()]),
    ("pedra", [pedra()]),
    ("bomba", [bomba()]),
    ("osso", [osso(i) for i in range(3)]),
    ("estrela", [estrela(0xC86BFF, 13, i * math.pi / 8, 5, 0.42) for i in range(2)]),
    ("acido", [nuvem((0x9A9AA6, 0xC8C8D2, 0xFFFFFF), r, 40 + i, 5) for i, r in enumerate((8, 10, 12))]),
]
P = "n/potion/"
# furia, pressa, barreira, cura, gelo, bomba, ouro, alma
BONUS = [P + "ruby", P + "golden", P + "brilliant_blue", P + "magenta", P + "cyan", P + "orange", P + "yellow", P + "white"]
NIVEIS = [0xB9BCC8, 0x5FD35F, 0x4DA6FF, 0xA855F7, 0xFFA23A, 0xFF4F7B]  # comum a mítico: as mesmas cores dos itens


def raio():
    t = Tela(32)
    f = [(19, 2), (8, 17), (14, 17), (11, 30), (25, 13), (17.5, 13), (22, 2)]
    t.chapa(t.m_poly(f), 0x3F8FE0)
    t.chapa(t.m_poly([(18.6, 3), (9.6, 16), (15.8, 16), (13, 26), (22, 14), (16, 14), (20.4, 3)]), 0xD8F4FF)
    t.contorno(0x0C1A34)
    return t.imagem()


def varios(*pecas):
    """Junta desenhos reduzidos num ícone só: (imagem, lado, x, y)."""
    o = Image.new("RGBA", (32, 32))
    for im, lado, x, y in pecas:
        o.alpha_composite(im.resize((lado, lado), 0) if lado != 32 else im, (x, y))
    return o


def icones_poder():
    """Ícones dos 24 poderes, na ordem de PODERES do game.js: 12 da expedição, 6 achados nas aventuras e 6 de reforço."""
    veneno = Tela(32)
    veneno.img = np.array(nuvem((0x2E6B2A, 0x5BB03C, 0xB6E86A), 15, 5))
    for x in (11.5, 20.5):
        veneno.chapa(veneno.m_oval(x, 15, 2.6, 3), 0x14240F)
    veneno.chapa(veneno.m_poly([(16, 18), (17.8, 21), (14.2, 21)]), 0x14240F)
    veneno.contorno()
    giro = Tela(32)
    for k, (y, l) in enumerate(((6, 13), (12, 10.5), (18, 7.5), (24, 4.5), (28.5, 2))):
        giro.chapa(giro.m_oval(16 + (k % 2) * 1.6, y, l, 3.6), (0x6E86A8, 0x8FA6C4)[k % 2])
        giro.chapa(giro.m_oval(15 + (k % 2) * 1.6, y - 1, l * 0.72, 1.5), 0xE8F2FF)
    giro.contorno()
    anel = Tela(32)
    anel.chapa(anel.m_oval(16, 16, 13.5) & ~anel.m_oval(16, 16, 10.5), 0xF47A1C)
    anel.chapa(anel.m_oval(16, 16, 12.6) & ~anel.m_oval(16, 16, 11.4), 0xFFD75A)
    anel.contorno()
    rastro = Tela(32)
    for w, c in ((9, 0xC22A12), (6, 0xF47A1C), (3, 0xFFD75A)):
        rastro.chapa(rastro.m_line([(28, 3), (13, 18)], 1, w * 1.7), c)
    rastro.contorno()
    d = estrela(0xC45CF0, 13, 0)
    return [machado(1), varios((anel.imagem(), 32, 0, 0), (chama(1), 20, 6, 5)), floco(2), raio(),
            varios((rastro.imagem(), 32, 0, 0), (pedra(), 24, 0, 8)), estaca(0x7FE0F0, 14.5, 5, 1), veneno.imagem(),
            varios((d, 20, 0, 12), (d, 20, 12, 10), (d, 20, 5, 0)), giro.imagem(), santo(), vortice(0), espectro(1), *icones_achados(), *icones_reforco()]


def icones_achados():
    """Bumerangue, raízes, fada, chicote, água benta e morcegos, só com peças que o jogo já tem."""
    series, dcss = dict(PODERES), RAIZ / "assets/fontes/dcss"

    def tinge(im, cor):
        a = np.array(im.convert("RGBA")).astype(float)
        a[..., :3] *= np.array([cor >> 16, cor >> 8 & 255, cor & 255]) / 255
        return Image.fromarray(a.astype(np.uint8))

    raiz, fada = tinge(series["osso"][1], 0x8FCE5A), tinge(series["arcano"][0], 0x9FE8FF)
    morcego = Image.open(RAIZ / "assets/monsters/bat-walk.png").convert("RGBA").crop((0, 0, 87, 87))
    morcego = morcego.crop(morcego.getbbox())
    morcego = morcego.resize((32, round(morcego.height * 32 / morcego.width)), Image.Resampling.BOX)
    alfa = np.array(morcego)
    alfa[..., 3] = np.where(alfa[..., 3] > 120, 255, 0)
    abre = lambda f: Image.open(dcss / f).convert("RGBA")
    return [tinge(series["lamina"][1], 0xCFE4FF), varios((raiz, 26, 0, 6), (raiz.transpose(Image.Transpose.FLIP_LEFT_RIGHT), 22, 11, 0)), varios((fada, 32, 0, 0), (fada, 14, 19, 1)),
            abre("u/weapons/spiked_flail3.png"), abre("n/potion/brilliant_blue.png"), varios((Image.fromarray(alfa), 32, 0, 6))]


def icones_reforco():
    """Os seis poderes de reforço: desenhos de magia do Dungeon Crawl que nenhum outro ícone usa."""
    base = RAIZ / "assets/fontes/dcss/e/gui/spells"
    return [Image.open(base / f"{n}.png").convert("RGBA") for n in ("earth/stone_arrow", "earth/sandblast", "conjuration/force_lance", "necromancy/symbol_of_torment", "fire/fire_storm", "conjuration/battlesphere")]


def fontes():
    return set(BONUS)


def poderes():
    q = [im for _, l in PODERES for im in l]
    folha = Image.new("RGBA", (32 * 8, 32 * math.ceil(len(q) / 8)))
    for i, im in enumerate(q):
        folha.paste(im, (i % 8 * 32, i // 8 * 32))
    folha.save(RAIZ / "assets/sprites/poderes.png", optimize=True)
    return folha


def efeitos():
    """0-3 explosão clara (o jogo tinge), 4-6 fogo no monstro, 7-8 gelo no monstro."""
    claro = (0x9C9CA8, 0xD6D6DE, 0xFFFFFF)
    l = [nuvem(claro, 9, 60, 6), nuvem(claro, 13, 61, 7), nuvem(claro, 15, 62, 8), nuvem(claro, 15, 62, 8, 0.62)]
    l += [chama(i).resize((20, 20), 0) for i in range(3)] + [floco(1), floco(2)]
    folha = Image.new("RGBA", (32 * len(l), 32))
    for i, im in enumerate(l):
        folha.paste(im, (i * 32 + (32 - im.width) // 2, (32 - im.height) // 2))
    folha.save(RAIZ / "assets/sprites/efeitos.png", optimize=True)
    return folha


def bonus():
    folha = Image.new("RGBA", (32 * len(BONUS), 32))
    for i, s in enumerate(BONUS):
        folha.paste(dcss.icone(s), (i * 32, 0))
    folha.save(RAIZ / "assets/sprites/bonus.png", optimize=True)
    return folha


def bau(cor, i):
    """Baú baixo com ferragens na cor da raridade; o brilho corre pela tampa."""
    t = Tela(32)
    pal, mad = ramp(cor), ramp(0x7A4A2A)
    t.pinta(t.m_poly([(5, 17), (27, 17), (26, 28), (6, 28)]), mad, 3)
    t.pinta(t.m_poly(spline([(4, 17), (5, 11), (10, 8), (22, 8), (27, 11), (28, 17)], False)), ramp(0x8E5A34), 3)
    for x in (8, 24):
        t.pinta(t.m_line([(x, 9), (x, 28)], 2.6), pal, 1)
    t.pinta(t.m_line([(4, 17.5), (28, 17.5)], 2.4), pal, 1)
    t.pinta(t.m_oval(16, 18.5, 3.2, 3.6), pal, 1)
    t.chapa(t.m_oval(16, 18.5, 1.1, 1.6), 0x1A1024)
    t.contorno()
    bx, by = ((10, 11), (16, 9), (22, 11), (16, 19))[i]
    for d in range(-2, 3):
        t.px(bx + d, by, 0xFFFFFF if abs(d) < 2 else mix(cor, 0xFFFFFF, 0.6))
        t.px(bx, by + d, 0xFFFFFF if abs(d) < 2 else mix(cor, 0xFFFFFF, 0.6))
    return t.imagem()



# as 9 runas do dono do jogo, uma por tipo de alma (mesma ordem de SOUL_TIPOS no game.js)
RUNAS = ["fa318", "fa320", "fa322", "fa324", "fa326", "fa328", "fa330", "fa332", "fa334"]


def alma(cor, n, a):
    """Runa em pixels dobrados, tingida com a cor do nível. Do nível IV em diante o sinal gravado se acende."""
    r = np.array(Image.open(RAIZ / f"assets/fontes/runas/{RUNAS[a]}.png").convert("RGBA"))
    m, v = r[..., 3] > 0, r[..., :3].astype(float).mean(-1)
    c = np.array([cor >> 16, cor >> 8 & 255, cor & 255], float)
    borda = m & (np.abs(r[..., 0].astype(int) - r[..., 1]) > 8)  # contorno arroxeado do desenho
    sinal = m & ~borda & (v < 75)
    f = r[..., :3].astype(float)
    if n:
        k = (v / 190)[..., None]
        f = np.where(k < 1, c * k, c + (255 - c) * (k - 1) * 1.6)
        f = np.where(borda[..., None], c * 0.22, f)
        if n >= 3:
            f = np.where(sinal[..., None], 255 - (255 - c) * 0.25, f)
            f = np.where((m & ~borda & ~sinal)[..., None], f * 0.72, f)
    out = r.copy()
    out[..., :3] = np.clip(f, 0, 255)
    out[~m] = 0
    return Image.fromarray(out).resize((32, 32), 0)


def grade(nome, desenha, cols=4):
    folha = Image.new("RGBA", (32 * cols, 32 * 6))
    for n, cor in enumerate(NIVEIS):
        for i in range(cols):
            folha.paste(desenha(cor, n, i), (i * 32, n * 32))
    folha.save(RAIZ / f"assets/sprites/{nome}.png", optimize=True)
    return folha


def main():
    ims = [poderes(), bonus(), grade("saque", lambda c, n, i: bau(c, i)), grade("almas", alma, 9)]
    efeitos()
    n, fr = 0, []
    for nome, l in PODERES:
        fr.append(f"{nome}: [{n}, {len(l)}]")
        n += len(l)
    js = RAIZ / "src/game/game.js"
    s = js.read_text(encoding="utf-8")
    a, b = "// <poderes> gerado por tools/gerar_poderes.py\n", "// </poderes>"
    if a in s:
        s = s[: s.index(a) + len(a)] + "const PODER_FR = { " + ", ".join(fr) + " };\n" + s[s.index(b):]
        js.write_text(s, encoding="utf-8")
    print([i.size for i in ims], ", ".join(fr))
    if len(sys.argv) > 1:
        P = Image.new("RGBA", (1100, 780), (52, 50, 62, 255))
        for im, xy in zip(ims, ((0, 0), (530, 0), (530, 80), (800, 80))):
            P.alpha_composite(im.resize((im.width * 2, im.height * 2), 0), xy)
        P.save(sys.argv[1])


if __name__ == "__main__":
    main()
