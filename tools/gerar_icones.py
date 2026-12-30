"""Monta a folha de ícones 32x32: armas, elmos, armaduras, livros, colares e talismãs vêm do acervo CC0
(icones_dcss.py); orbes, relíquias de chefe, anéis, pulseiras, materiais e glifos são desenhados aqui.

Uso: python tools/gerar_icones.py [previa.png]
Grava assets/sprites/icones.png. A ordem de FAMILIAS é a mesma de ICONE_FAMILIAS no game.js:
mudou aqui, mude lá.
"""
import numpy as np
import math
import pathlib
import sys

from PIL import Image

import gerar_poderes  # define a luz e o traço sem pontilhado
import icones_dcss as dcss
from pixel import Tela, mix, ramp, rot, spline

RAIZ = pathlib.Path(__file__).resolve().parent.parent
L, COLUNAS = 32, 20
TAU = math.tau

# metal, punho, gema/brilho
LOJA = [
    (0x8A8F9C, 0x6B4426, 0x9FB4C4), (0xB4BCCB, 0x5A3A24, 0x5FC46A), (0xE2DCC8, 0x8A6A2C, 0xE0524F),
    (0x57B8A4, 0x3C4A58, 0xB8FFF0), (0x5688DC, 0x2C3A6A, 0xFFD36A), (0x9068E4, 0x3A2A5C, 0x7DF0FF),
    (0x4C4478, 0x241C38, 0x55F0C8), (0xE4602C, 0x4A2020, 0xFFE08A), (0xF0CC5C, 0xE8E4F4, 0x7DC8FF),
    (0xF27CB0, 0xF6F0FF, 0xFFFFFF),
]
QUEDA = [(0xA08A70, 0x4A3828, 0xC8B090), (0x86A06C, 0x4C3A26, 0xD8F0A0), (0x6A8CB8, 0x3A3A48, 0xA8E0FF),
         (0x8A5CA8, 0x2E2438, 0xF0A0FF), (0xD08C38, 0x5A2020, 0xFFF0A0)]
CHEFE = [(0xB06A38, 0x5A5560, 0xFFB36B), (0x4FA8C0, 0x24505F, 0xBFE9FF), (0xB08CFF, 0x3A2A58, 0xF0E8FF),
         (0xA8E0F4, 0x3F7FA6, 0xFFFFFF), (0x5466B4, 0xD9A441, 0xC8D0FF), (0x9CC060, 0x6A4526, 0xF0FFC0),
         (0xFF6A2A, 0x3A2A30, 0xFFE08A), (0xE4DCC4, 0x8C8068, 0xFFF8E0), (0xE0AC48, 0x2B2140, 0xC86BFF),
         (0xC058C8, 0x4A2470, 0xFFFFFF)]
ACESSORIOS = [LOJA[i] for i in (0, 2, 4, 5, 8, 9)] + QUEDA


def ax(u, v):
    """Eixo diagonal: u vai do punho (baixo-esquerda) à ponta, v atravessa."""
    k = math.sqrt(0.5)
    return (4.5 + (u + v) * k, 27.5 - (u - v) * k)


def pol(*uv):
    return [ax(u, v) for u, v in uv]


def espada(t, i, cor):
    metal, punho, gema = cor
    f = i % 8
    comp = 30 + (i % 3)
    larg = (2.4, 3.2, 2.0, 2.8, 3.6, 2.4, 3.0, 2.2)[f] + (0.7 if i > 15 else 0)
    ini = 9
    if f == 2:  # curva
        b = [(ini, -1.6), (18, -3.6), (25, -2.6), (comp + 1, 1.8), (24, 1.8), (17, 1), (ini, 1.8)]
        lam = spline(pol(*b), True, 6)
    elif f == 5:  # ondulada
        a = [(ini + k * 2.6, -larg + (1.1 if k % 2 else -0.4)) for k in range(8)]
        c = [(ini + k * 2.6, larg + (1.1 if k % 2 else -0.4)) for k in range(8)]
        lam = spline(pol(*a, (comp + 1, 0), *reversed(c)), True, 4)
    elif f == 4:  # montante de ponta larga
        lam = pol((ini, -larg + 0.8), (24, -larg - 0.6), (comp, 0), (24, larg + 0.6), (ini, larg - 0.8))
    elif f == 6:  # serrilhada
        a = sum([[(ini + k * 4, -larg + 0.8), (ini + 3 + k * 4, -larg - 1.4)] for k in range(4)], [])
        lam = pol(*a, (comp, 0), (25, larg), (ini, larg))
    else:
        lam = pol((ini, -larg), (24, -larg), (comp, 0), (24, larg), (ini, larg))
    m = t.pinta(t.m_poly(lam), ramp(metal), 1, dither=0)
    t.chapa(t.m_poly(pol((ini, 0.1), (comp - 2, 0.1), (24, 6), (ini, 6))) & m, 0x0A0618, 78)
    t.chapa(t.m_line(pol((ini, -0.2), (comp - 5, -0.2)), 1) & m, mix(metal, 0xFFFFFF, 0.62))
    if i > 5:
        for u in (14, 18, 22):
            x, y = ax(u, 0.2)
            t.px(x, y, gema)
    g = (4.6, 6.2, 4.2, 5.4, 6.6, 5.2, 5.8, 4.8)[f]
    cg = ramp(0xC9A24A if i % 2 else mix(metal, 0x2A2030, 0.35))
    curva = (0, 2.2, 0, -1.8, 1.4, 2.6, -2.2, 0)[f]
    t.pinta(t.m_line(spline(pol((ini + curva - 1, -g), (ini - 1, 0), (ini + curva - 1, g)), False), 2.8, 2.4), cg, 1, dither=0)
    t.pinta(t.m_line(pol((1.5, 0), (7, 0)), 2.8), ramp(punho), 1, dither=0)
    for u in (2.8, 5):
        t.chapa(t.m_line(pol((u, -1.3), (u + 0.6, 1.3)), 0.9), mix(punho, 0xFFFFFF, 0.3))
    t.pinta(t.m_oval(*ax(0.4, 0), 2.2), cg, 1, dither=0)
    x, y = ax(ini - 1, 0)
    t.chapa(t.m_oval(x, y, 1.5), gema)


def orbe(t, i, cor):
    metal, punho, gema = cor
    pe = ramp(0xC9A24A if i % 2 else mix(metal, 0x2A2030, 0.3))
    t.pinta(t.m_poly([(9, 24), (23, 24), (26, 29), (6, 29)]), pe, 1, dither=0)
    m = t.pinta(t.m_oval(16, 14, 10.4), ramp(metal), 5, dither=0.1)
    f = i % 5
    clar = mix(gema, 0xFFFFFF, 0.25)
    if f == 0:
        t.chapa(t.m_line(spline([(8, 15), (13, 11), (19, 17), (25, 13)], False), 2) & m, clar)
    elif f == 1:
        t.chapa(t.m_oval(16, 14, 4.6), clar)
        t.chapa(t.m_oval(17, 14, 2.2), 0x140C20)
    elif f == 2:
        for a in range(6):
            q = a * TAU / 6
            t.chapa(t.m_line([(16, 14), (16 + 7 * math.cos(q), 14 + 7 * math.sin(q))], 1.2), clar)
    elif f == 3:
        t.chapa(t.m_poly([(17, 5), (11, 15), (16, 15), (14, 23), (21, 12), (16, 12)]), clar)
    else:
        p = spline([(16 + (1.5 + k * 0.62) * math.cos(k * 0.75), 14 + (1.5 + k * 0.62) * math.sin(k * 0.75)) for k in range(13)], False, 3)
        t.chapa(t.m_line(p, 1.4) & m, clar)
    t.chapa(t.m_oval(12, 9, 2.6, 1.6), 0xFFFFFF)
    for x in (8, 24):
        t.pinta(t.m_line([(x, 25), (x + (-2 if x < 16 else 2), 18)], 2.2, 1.4), pe, 1, dither=0)


def reliquia_chefe(t, i, cor):
    metal, punho, gema = cor
    mt, gm, ouro = ramp(metal), ramp(gema), ramp(0xD9A441)
    if i == 0:  # ampulheta partida
        t.chapa(t.m_poly([(8, 5), (24, 5), (17, 16), (24, 27), (8, 27), (15, 16)]), 0xBFD8E4)
        t.chapa(t.m_poly([(11, 9), (21, 9), (16, 15)]), 0xF2C46B)
        t.chapa(t.m_poly([(10, 27), (22, 27), (16, 20)]), 0xF2C46B)
        t.chapa(t.m_line([(19, 6), (17, 11), (20, 13)], 1), 0x2A2030)
        for y in (4, 28):
            t.pinta(t.m_line([(7, y), (25, y)], 3.4), ouro, 1, dither=0)
    elif i == 1:  # coroa de relâmpagos
        t.pinta(t.m_poly([(5, 26), (3, 10), (10, 17), (12, 5), (16, 15), (20, 5), (22, 17), (29, 10), (27, 26)]), mt, 2, dither=0)
        t.chapa(t.m_poly([(17, 13), (12, 21), (16, 21), (14, 27), (21, 19), (16.5, 19)]), 0xFFF3A0)
    elif i == 2:  # manto
        t.pinta(t.m_poly(spline([(16, 3), (22, 8), (25, 18), (28, 29), (20, 26), (16, 29), (12, 26), (4, 29), (7, 18), (10, 8)])), ramp(0x6A4CB0), 3, dither=0)
        t.chapa(t.m_oval(16, 10, 3.8, 4.6), 0x120A20)
        t.px(14, 10, gema), t.px(18, 10, gema)
    elif i == 3:  # punho estelar
        t.pinta(t.m_poly([(9, 21), (23, 21), (24, 29), (8, 29)]), ouro, 1, dither=0)
        for k in range(4):
            t.pinta(t.m_oval(8.5 + k * 5, 10, 3.2, 4.4), mt, 1, dither=0)
        t.pinta(t.m_poly(spline([(6, 12), (26, 12), (25, 21), (16, 23), (7, 21)])), mt, 2, dither=0)
        t.chapa(t.m_poly([(16, 12), (17.6, 16), (21, 17), (17.6, 18), (16, 22), (14.4, 18), (11, 17), (14.4, 16)]), 0xFFE08A)
    elif i == 4:  # espelho
        t.pinta(t.m_line([(16, 22), (16, 30)], 3.6), ouro, 1, dither=0)
        t.pinta(t.m_oval(16, 12.5, 9.6, 10.6), ouro, 2, dither=0)
        m = t.pinta(t.m_oval(16, 12.5, 6.8, 7.8), ramp(0x8FA4F0), 3, dither=0)
        for d in (-2, 2):
            t.chapa(t.m_line([(12 + d, 18), (20 + d, 6)], 1.4) & m, 0xFFFFFF)
    elif i == 5:  # coração invertido
        t.pinta(t.m_poly(spline([(16, 4), (22, 12), (28, 19), (25, 27), (19, 27), (16, 23), (13, 27), (7, 27), (4, 19), (10, 12)])), ramp(0x7CC04C), 4, dither=0)
        t.chapa(t.m_line([(16, 12), (16, 20)], 1.6), 0xF0FFC0)
        t.chapa(t.m_poly([(12.6, 13), (16, 8.6), (19.4, 13)]), 0xF0FFC0)
    elif i == 6:  # pena de fênix
        m = t.pinta(t.m_poly(spline([(7, 28), (8, 17), (15, 8), (27, 3), (25, 14), (18, 22)])), mt, 3, dither=0)
        t.chapa(t.m_line([(5, 30), (12, 20), (24, 6)], 1.4), 0xFFF3C0)
        for k in range(3):
            t.chapa(t.m_line([(12 + k * 4, 20 - k * 5), (17 + k * 3, 20 - k * 4.4)], 1) & m, 0x8A2A14)
    elif i == 7:  # meteoro
        t.chapa(t.m_poly(spline([(29, 2), (22, 14), (16, 22), (9, 15), (17, 8)])), 0xE0803A)
        t.chapa(t.m_poly(spline([(26, 5), (18, 16), (13, 18), (12, 14), (18, 10)])), 0xFFD36A)
        t.pinta(t.m_oval(11, 21, 7.6), ramp(0xB0764A), 3, dither=0)
        for x, y in ((8, 19), (13, 23), (12, 17)):
            t.chapa(t.m_oval(x, y, 1.4), 0x5A3420)
    elif i == 8:  # singularidade
        t.pinta(t.m_oval(16, 16, 13, 5.4) & ~t.m_oval(16, 16, 9, 2.4), ouro, 1, dither=0)
        t.chapa(t.m_oval(16, 16, 7.4), 0xC86BFF)
        t.chapa(t.m_oval(16, 16, 6), 0x08040E)
        t.pinta(t.m_line(spline([(3.5, 17), (10, 20.4), (22, 20.4), (28.5, 17)], False), 2.2), ouro, 1, dither=0)
    else:  # ciclo reverso
        arco = t.m_oval(16, 16, 11.6) & ~t.m_oval(16, 16, 7.4) & ~t.m_poly([(16, 16), (30, 6), (30, 17)])
        t.pinta(arco, ramp(0xE8E0F8), 1, dither=0)
        t.pinta(t.m_poly([(19, 3), (30, 8), (21, 14)]), ramp(0xC86BFF), 1, dither=0)
        t.pinta(t.m_oval(16, 16, 3), gm, 1, dither=0)


def anel(t, i, cor):
    metal, punho, gema = cor
    t.pinta(t.m_oval(16, 20, 9.6, 9) & ~t.m_oval(16, 20.4, 6, 5.6), ramp(metal), 1, dither=0)
    gm, f = ramp(gema), i % 5
    t.pinta(t.m_poly([(11, 11), (21, 11), (19, 14.6), (13, 14.6)]), ramp(0xC9A24A if i % 2 else metal), 1, dither=0)
    if f == 0:
        t.pinta(t.m_oval(16, 8, 3.4), gm, 1, dither=0)
    elif f == 1:
        t.pinta(t.m_poly([(10.5, 5), (21.5, 5), (23, 8), (16, 13.6), (9, 8)]), gm, 1, dither=0)
    elif f == 2:
        t.pinta(t.m_poly([(11.6, 4), (20.4, 4), (20.4, 11.6), (11.6, 11.6)]), gm, 1, dither=0)
    elif f == 3:
        for dx in (-5, 0, 5):
            t.pinta(t.m_oval(16 + dx, 9.4 - (2 if dx == 0 else 0), 2.8), gm, 1, dither=0)
    else:
        t.pinta(t.m_poly([(16, 0.8), (20.6, 7), (16, 13.4), (11.4, 7)]), gm, 1, dither=0)
    t.px(15, 6, 0xFFFFFF)


def bracelete(t, i, cor):
    metal, punho, gema = cor
    mt, gm, f = ramp(metal), ramp(gema), i % 5
    aro = t.m_oval(16, 16, 13, 9.6) & ~t.m_oval(16, 14, 9.6, 5.8)
    t.pinta(aro, mt, 1, dither=0)
    if f == 0:
        for x in (8, 16, 24):
            t.pinta(t.m_oval(x, 23 if x == 16 else 20, 2.2), gm, 1, dither=0)
    elif f == 1:
        t.pinta(t.m_poly([(12, 18), (20, 18), (22, 24), (16, 29), (10, 24)]), gm, 1, dither=0)
    elif f == 2:
        for k in range(7):
            x = 6 + k * 3.4
            t.chapa(t.m_line([(x, 20 + 3 * math.sin(k * math.pi / 6)), (x + 1.4, 24 + 2 * math.sin(k * math.pi / 6))], 1.2) & aro, 0x20142C)
    elif f == 3:
        for x in (7, 13, 19, 25):
            t.pinta(t.m_poly([(x - 2, 21), (x, 29), (x + 2, 21)]), gm, 1, dither=0)
    else:
        t.chapa(t.m_line(spline([(4, 18), (10, 23), (16, 21), (22, 24), (28, 18)], False), 1.6) & aro, gema)
        t.pinta(t.m_oval(16, 23.4, 3), gm, 1, dither=0)


def diversos(t, i, _):
    if i == 0:  # célula do antigo ticket de classe
        p = rot([(3, 10), (29, 10), (29, 23), (3, 23)], -0.24, 16, 16)
        m = t.pinta(t.m_poly(p), ramp(0xF2E0B0), 1, dither=0)
        for x in (3, 29):
            c = rot([(x, 16.5)], -0.24, 16, 16)[0]
            t.img[t.m_oval(*c, 2.6)] = 0
        t.chapa(t.m_line(rot([(22, 11), (22, 22)], -0.24, 16, 16), 1) & m, 0x4DA6FF)
        t.chapa(t.m_line(rot([(7, 12.6), (18, 12.6)], -0.24, 16, 16), 1.4), 0x4DA6FF)
        s = rot([(12.5, 14.5), (14, 17), (17, 17.4), (14.6, 19), (15.4, 22), (12.5, 20.4), (9.6, 22), (10.4, 19), (8, 17.4), (11, 17)], -0.24, 16, 16)
        t.chapa(t.m_poly(s), 0xD98A2A)
    elif i == 1:  # minério
        t.pinta(t.m_poly([(5, 25), (4, 16), (11, 7), (20, 5), (28, 14), (27, 25), (17, 29)]), ramp(0x75788A), 3, dither=0.1)
        for x, y, r in ((11, 15, 2.4), (20, 12, 2), (18, 21, 2.8), (10, 23, 1.6)):
            t.pinta(t.m_oval(x, y, r), ramp(0xD08C4A), 1, dither=0)
    elif i == 2:  # couro
        t.pinta(t.m_poly(spline([(6, 6), (14, 8), (25, 4), (27, 14), (25, 26), (17, 25), (7, 29), (5, 17)])), ramp(0xA8683A), 3, dither=0.1)
        for x, y in ((9, 10), (13, 11), (17, 10), (21, 9), (23, 14), (23, 19)):
            t.chapa(t.m_line([(x, y), (x + 1.6, y + 0.6)], 1.1), 0xF0D0A0)
    elif i == 3:  # fragmento de chefe
        for p, c in (([(16, 2), (22, 13), (17, 29), (10, 14)], 0xA85CFF), ([(6, 12), (11, 18), (9, 28), (3, 21)], 0x7A3ED8), ([(25, 11), (29, 19), (24, 28), (20, 20)], 0xD08CFF)):
            m = t.pinta(t.m_poly(p), ramp(c), 1, dither=0)
            t.chapa(t.m_line([p[0], p[2]], 1) & m, 0xF6E8FF)
    elif i == 4:  # moeda
        t.pinta(t.m_oval(16, 16, 11.6), ramp(0xE8B23C), 2, dither=0)
        t.pinta(t.m_oval(16, 16, 7.6), ramp(0xF6D27A), 1, dither=0)
        t.chapa(t.m_poly([(16, 10), (17.6, 14.4), (22, 16), (17.6, 17.6), (16, 22), (14.4, 17.6), (10, 16), (14.4, 14.4)]), 0x9A6A1C)
    else:  # caveira
        t.pinta(t.m_poly([(11, 21), (21, 21), (20.4, 28), (11.6, 28)]), ramp(0xE4DEC8), 1, dither=0)
        t.pinta(t.m_oval(16, 13.4, 10.4, 10), ramp(0xF0EAD8), 3, dither=0)
        for x in (12, 20):
            t.chapa(t.m_oval(x, 14.6, 2.9, 3.2), 0x16101E)
        t.chapa(t.m_poly([(16, 17.6), (17.8, 21), (14.2, 21)]), 0x16101E)
        for x in (14, 16, 18):
            t.chapa(t.m_line([(x, 24.6), (x, 28)], 0.9), 0x16101E)


def glifo(t, i, _):
    """Glifos de habilidade e silhuetas de espaço vazio, em marfim (o jogo tinge por classe)."""
    c = ramp(0xDCD4EE)

    def p(m, cor=None):
        return t.pinta(m, cor or c, 1, dither=0)

    esc = [(6, 5), (16, 3), (26, 5), (25, 18), (16, 29), (7, 18)]
    if i == 0:  # dano: espada
        espada(t, 0, (0xDCD4EE, 0x8A7FB0, 0xFFFFFF))
    elif i == 1:  # crítico: alvo
        p(t.m_oval(16, 16, 11) & ~t.m_oval(16, 16, 7.6)), p(t.m_oval(16, 16, 3))
        for a in range(4):
            q = a * TAU / 4
            p(t.m_line([(16 + 8.4 * math.cos(q), 16 + 8.4 * math.sin(q)), (16 + 14 * math.cos(q), 16 + 14 * math.sin(q))], 2.6))
    elif i == 2:  # velocidade de ataque
        for k in range(3):
            p(t.m_line([(5 + k * 8, 6), (12 + k * 7, 16), (5 + k * 8, 26)], 3.4))
    elif i == 3:  # esquiva: bota
        p(t.m_poly([(9, 4), (19, 4), (19, 17), (28, 21), (28, 27), (9, 27)])), p(t.m_line([(9, 28), (28, 28)], 2.4), ramp(0x8A7FB0))
        p(t.m_line([(2, 12), (7, 12)], 2)), p(t.m_line([(1, 18), (7, 18)], 2))
    elif i == 4:  # alcance
        p(t.m_line([(5, 16), (27, 16)], 3)), p(t.m_poly([(2, 16), (9, 10), (9, 22)])), p(t.m_poly([(30, 16), (23, 10), (23, 22)]))
    elif i == 5:  # recarga: ampulheta
        p(t.m_poly([(8, 5), (24, 5), (17.4, 16), (24, 27), (8, 27), (14.6, 16)])), p(t.m_line([(6, 4), (26, 4)], 3)), p(t.m_line([(6, 28), (26, 28)], 3))
        t.chapa(t.m_poly([(11, 26), (21, 26), (16, 20)]), 0xF2C46B)
    elif i == 6:  # vida: coração
        p(t.m_poly(spline([(16, 9), (21, 5), (28, 9), (26, 18), (16, 28), (6, 18), (4, 9), (11, 5)])), ramp(0xE8606A))
    elif i == 7:  # defesa: escudo
        p(t.m_poly(esc)), t.chapa(t.m_line([(16, 6), (16, 25)], 2), 0x8A7FB0), t.chapa(t.m_line([(9, 12), (23, 12)], 2), 0x8A7FB0)
    elif i == 8:  # roubo de vida: gota
        p(t.m_poly(spline([(16, 2), (24, 15), (24, 23), (16, 29), (8, 23), (8, 15)])), ramp(0xD0384A)), t.chapa(t.m_oval(12.6, 20, 1.8, 3), 0xFFB0B8)
    elif i == 9:  # efeito elemental: faísca
        p(t.m_poly([(16, 1), (19, 12), (31, 16), (19, 20), (16, 31), (13, 20), (1, 16), (13, 12)]), ramp(0x8FE0FF))
    elif i == 10:  # espaço de elmo
        p(t.m_poly(spline([(6, 14), (10, 5), (22, 5), (26, 14)], False) + [(26, 28), (19, 28), (19, 18), (13, 18), (13, 28), (6, 28)]))
    elif i == 11:  # espaço de armadura
        p(t.m_poly([(5, 7), (12, 4), (16, 8), (20, 4), (27, 7), (29, 15), (24, 16), (23, 28), (9, 28), (8, 16), (3, 15)]))
    elif i == 12:  # espaço de relíquia
        p(t.m_oval(16, 12, 9)), p(t.m_poly([(9, 23), (23, 23), (26, 29), (6, 29)]))
    elif i == 13:  # espaço de acessório
        p(t.m_oval(16, 20, 9.6, 9) & ~t.m_oval(16, 20.4, 6, 5.6)), p(t.m_poly([(10.5, 5), (21.5, 5), (23, 8), (16, 13.6), (9, 8)]))
    elif i == 14:  # cadeado
        p(t.m_oval(16, 12, 7.6) & ~t.m_oval(16, 12, 4.4)), p(t.m_poly([(6, 14), (26, 14), (26, 28), (6, 28)])), t.chapa(t.m_oval(16, 20, 2.2), 0x2A2040)
        t.chapa(t.m_line([(16, 20), (16, 24)], 1.8), 0x2A2040)
    else:  # espaço de alma
        p(t.m_poly(spline([(16, 2), (21, 9), (26, 18), (23, 28), (16, 30), (9, 28), (6, 18), (12, 11)])), ramp(0xA890E0)), t.chapa(t.m_oval(16, 22, 3), 0xFFFFFF)


def hud(t, i, _):
    """Botões do HUD: 0 voltar à cidade, 1 pausa, 2 mochila, 3 sair, 4 trocar opções, 5 pular."""
    claro = ramp(0xE8DFF4)
    p = lambda m, c=claro: t.pinta(m, c, 2)
    if i == 0:  # casa
        p(t.m_poly([(16, 3), (30, 16), (26, 16), (26, 28), (6, 28), (6, 16), (2, 16)])), t.chapa(t.m_poly([(13, 28), (13, 19), (19, 19), (19, 28)]), 0x2A2040)
    elif i == 1:
        p(t.m_poly([(7, 5), (13, 5), (13, 27), (7, 27)])), p(t.m_poly([(19, 5), (25, 5), (25, 27), (19, 27)]))
    elif i == 2:  # mochila
        p(t.m_oval(16, 8, 6) & ~t.m_oval(16, 9, 3.2)), p(t.m_poly(spline([(6, 14), (10, 9), (22, 9), (26, 14), (27, 26), (23, 29), (9, 29), (5, 26)])))
        t.chapa(t.m_line([(6, 18), (26, 18)], 1.8), 0x5A4A78), t.chapa(t.m_poly([(12, 20), (20, 20), (20, 25), (12, 25)]), 0x5A4A78)
    elif i == 3:  # porta com seta
        p(t.m_poly([(4, 4), (18, 4), (18, 8), (8, 8), (8, 24), (18, 24), (18, 28), (4, 28)])), p(t.m_poly([(13, 13), (21, 13), (21, 7), (30, 16), (21, 25), (21, 19), (13, 19)]))
    elif i == 4:  # setas em círculo
        anel_ = t.m_oval(16, 16, 11) & ~t.m_oval(16, 16, 7)
        p(anel_ & ~t.m_poly([(16, 16), (32, 8), (32, 16)]) & ~t.m_poly([(16, 16), (0, 24), (0, 16)]))
        p(t.m_poly([(20, 16), (31, 16), (25.5, 8)])), p(t.m_poly([(12, 16), (1, 16), (6.5, 24)]))
    else:
        p(t.m_poly([(5, 5), (16, 16), (5, 27)])), p(t.m_poly([(16, 5), (27, 16), (16, 27)]))


# Habilidades do Castelo e o Q de algumas classes: pacote RPG Skill Icons (CC0), sem a moldura quadrada. A cor diz a classe.
HABIL = """warrior_04_shield_wall warrior_15_fortress warrior_10_war_hammer mage_04_arcane_orb mage_06_ice_nova mage_07_chain_lightning
cleric_04_angel_wings cleric_08_blessing cleric_11_divine_sword cleric_09_ankh cleric_01_heal cleric_06_sun cleric_15_ward_rune
rogue_06_bear_trap rogue_11_coin_purse rogue_13_nightshade rogue_01_dagger rogue_15_rogue_mask rogue_09_backstab""".split()


def habilidades():
    pasta, saida = RAIZ / "assets/fontes/skill-icons", []
    for nome in HABIL:
        a = np.array(Image.open(pasta / f"{nome}.png").convert("RGBA"))
        cores, vezes = np.unique(a[4:28, 4:28, :3].reshape(-1, 3), axis=0, return_counts=True)
        fundo = max((n, tuple(c)) for c, n in zip(cores.tolist(), vezes) if max(c) < 60)[1]  # o escuro mais comum
        m = (a[..., 3] > 0) & (np.abs(a[..., :3].astype(int) - fundo).max(-1) > 12)
        yy, xx = np.mgrid[:L, :L]
        yy, xx = np.minimum(yy, L - 1 - yy), np.minimum(xx, L - 1 - xx)
        m &= (np.minimum(yy, xx) >= 4) & (yy + xx >= 11)  # moldura e cantos arredondados
        ys, xs = np.nonzero(m)
        b = np.where(m[..., None], a, 0).astype("uint8")[ys.min() : ys.max() + 1, xs.min() : xs.max() + 1]
        c = np.zeros((L, L, 4), "uint8")
        y, x = (L - b.shape[0]) // 2, (L - b.shape[1]) // 2
        c[y : y + b.shape[0], x : x + b.shape[1]] = b
        saida.append(Image.fromarray(c))
    return saida


# Habilidades de classe da expedição que o pacote acima não cobre: feitiços do Dungeon Crawl já usados como fonte (CC0).
# Os que vêm num quadro escuro perdem a moldura e o fundo.
CLASSE = ("gui/spells/transmutation/blade_hands", "effect/searing_ray4", "effect/cloud_spectral2", "gui/spells/necromancy/deaths_door",
          "effect/cloud_magic_trail3", "gui/spells/translocation/gravitas", "gui/spells/fire/fire_storm", "gui/spells/necromancy/regeneration")


def classe():
    saida = []
    for nome in CLASSE:
        a = np.array(Image.open(RAIZ / "assets/fontes/dcss/e" / f"{nome}.png").convert("RGBA"))
        if nome.startswith("gui"):
            a[[0, 1, 2, 3, -4, -3, -2, -1]] = 0
            a[:, [0, 1, 2, 3, -4, -3, -2, -1]] = 0
            a[a[..., :3].max(-1) < 26] = 0
        saida.append(Image.fromarray(a))
    return saida


# Passivas e habilidades da árvore de classes, na ordem do segundo número de `arvore` em classes.js. Uma cor no fim do nome
# (os símbolos brancos de `skills`) pinta o desenho: ouro para a Vanguarda, água para o Ceifador e azul para o Arcanista.
ARVORE = """skills/long_blades#e8c46a spells/enchantment/haste spells/earth/stoneskin skills/polearms#e8c46a
spells/conjuration/force_lance skills/shields#e8c46a spells/enchantment/song_of_slaying skills/invocations#e8c46a
spells/air/swiftness spells/enchantment/sure_blade skills/fighting#e8c46a skills/armour#e8c46a skills/axes#7fd8cf
spells/necromancy/excruciating_wounds spells/necromancy/vampiric_draining skills/throwing#7fd8cf skills/stabbing#7fd8cf
skills/short_blades#7fd8cf spells/necromancy/symbol_of_torment spells/necromancy/haunt spells/necromancy/sublimation_of_blood
spells/necromancy/control_undead spells/necromancy/death_channel skills/spellcasting#8fb8ff
invocations/qazlal_elemental_force spells/conjuration/magic_dart spells/poison/cure_poison spells/summoning/summon_forest
spells/earth/statue_form spells/summoning/summon_butterflies spells/fire/inner_flame spells/air/conjure_ball_lightning
spells/conjuration/battlesphere spells/translocation/disjunction spells/translocation/phase_shift
invocations/tso_bless_weapon invocations/elyvilon_heal_other spells/necromancy/bolt_of_draining
spells/necromancy/animate_dead spells/fire/ring_of_flames spells/ice/ice_storm spells/air/chain_lightning
spells/summoning/recall invocations/kiku_bless_weapon spells/poison/olgrebs_toxic_radiance
spells/summoning/monstrous_menagerie spells/conjuration/orb_of_destruction""".split()


# Habilidades e passivas do Arqueiro e do Esgrimista, na ordem do segundo número de `linhagem`.
LINHAGEM = """spells/ice/throw_icicle abilities/hop spells/earth/stone_arrow spells/earth/sandblast spells/poison/poison_arrow abilities/flight
spells/fire/bolt_of_fire skills/bows#9fd06a skills/crossbows#9fd06a invocations/ashenzari_scry skills/conjurations#9fd06a
spells/enchantment/enslavement skills/air_magic#9fd06a invocations/beogh_smite invocations/wu_jian_serpents_lash spells/air/deflect_missiles
invocations/okawaru_finesse invocations/renounce invocations/ashenzari_transfer_knowledge skills/unarmed_combat_claw#ff8a8a
invocations/wu_jian_heavenly_storm spells/enchantment/infusion skills/dodging#ff9a9a spells/earth/lehudibs_crystal_spear skills/stealth#ff9a9a
spells/necromancy/pain spells/enchantment/tukimas_dance invocations/tso_divine_shield""".split()


def arvore(nomes=ARVORE):
    saida = []
    for nome in nomes:
        nome, _, cor = nome.partition("#")
        a = np.array(Image.open(RAIZ / "assets/fontes/dcss/e/gui" / f"{nome}.png").convert("RGBA"))
        if cor:
            c = np.array([int(cor[i : i + 2], 16) for i in (0, 2, 4)])
            a[..., :3] = (a[..., :3].max(-1, keepdims=True) / 255 * c).astype("uint8")
        a[[0, 1, 2, 3, -4, -3, -2, -1]] = 0
        a[:, [0, 1, 2, 3, -4, -3, -2, -1]] = 0
        a[a[..., :3].max(-1) < 26] = 0
        saida.append(Image.fromarray(a))
    return saida


# Habilidades dos mestres do Vale, poderes e ferramentas novos do Vale, habilidades do Noviço e o orbe do renascimento (última posição: 11).
EXTRA = """effect/searing_ray5 effect/cloud_neg2 effect/crystal_spear1 effect/cloud_cold2 effect/cloud_acid2 effect/cloud_magic_trail2
effect/tomahawk2 effect/irradiate1 effect/frost1 vaults/statue_iron_golem d/blue_fountain orb_of_destruction""".split()


def extra():
    saida = []
    for nome in EXTRA:
        achados = sorted((RAIZ / "assets/fontes/dcss").rglob(f"{nome}.png"))
        assert achados, f"não achei {nome}"
        a = Image.open(achados[0]).convert("RGBA")
        if nome == "orb_of_destruction":
            # Orbe de Renascimento: só a esfera, sem a moldura do ícone, na cor do fogo, com contorno escuro
            q = np.array(a).astype(int)
            y, x = np.mgrid[0 : a.height, 0 : a.width]
            d = np.hypot(x - (a.width - 1) / 2, y - (a.height - 1) / 2)
            luz, brilho = q[..., :3].max(-1, keepdims=True) / 255, q[..., 1:2] / 255
            q[..., :3] = (np.array([255, 120, 40]) * (0.35 + 0.75 * luz) + np.array([0, 150, 190]) * brilho**1.3).clip(0, 255)
            q[d > 11.4, :3] = (32, 14, 24)
            q[..., 3] = (d <= 12.6) * 255
            a = Image.fromarray(q.astype("uint8"))
        cel = Image.new("RGBA", (L, L))
        cel.paste(a, ((L - a.width) // 2, (L - a.height) // 2))
        saida.append(cel)
    return saida


def divinos(cel):
    """Peças da terceira luta do labirinto: o mesmo desenho da peça comum de cada chefe, com luz de ouro em volta."""
    ini, n = {}, 0
    for nome, *f in FAMILIAS:
        ini[nome] = n
        n += len(f[0]) if len(f) == 1 else len(f[1] or [])
    saida = []
    for fam, base in (("helmet", 37), ("armor", 37), ("sword", 16), ("scythe", 16), ("staff", 16), ("bow", 16)):
        for i in range(10):
            a = np.array(cel[ini[fam] + base + i].convert("RGBA")).astype(float)
            cheio = a[..., 3] > 0
            cor = a[..., :3]
            luz = cor.max(-1, keepdims=True) / 255
            # os claros puxam para o ouro branco; os escuros ficam
            a[..., :3] = np.where(cheio[..., None], (cor * (1 - 0.35 * luz) + np.array([255, 226, 140]) * 0.42 * luz).clip(0, 255), 0)
            perto = cheio.copy()
            for passo, tom, alfa in ((0, (255, 224, 128), 255), (1, (255, 168, 48), 130)):
                viz = perto.copy()
                viz[1:] |= perto[:-1]; viz[:-1] |= perto[1:]; viz[:, 1:] |= perto[:, :-1]; viz[:, :-1] |= perto[:, 1:]
                novo = viz & ~perto
                a[novo] = (*tom, alfa)
                perto = viz
            saida.append(Image.fromarray(a.astype("uint8")))
    return saida


FAMILIAS = [
    ("sword", dcss.ESPADAS), ("scythe", dcss.FOICES), ("staff", dcss.CAJADOS),
    ("relicario", dcss.RELICARIOS), ("orbe", orbe, LOJA), ("amuleto", dcss.AMULETOS_SAGRADOS), ("bossrelic", reliquia_chefe, CHEFE),
    ("book", dcss.LIVROS), ("ring", anel, ACESSORIOS), ("amulet", dcss.COLARES), ("talisman", dcss.TALISMAS), ("bracelet", bracelete, ACESSORIOS),
    ("helmet", dcss.ELMOS), ("armor", dcss.ARMADURAS), ("misc", diversos, [None] * 6), ("glyph", glifo, [None] * 16),
    ("poder", gerar_poderes.icones_poder()), ("hud", hud, [None] * 6), ("habil", habilidades()), ("classe", classe()), ("arvore", arvore()), ("extra", extra()), ("bow", dcss.ARCOS), ("linhagem", arvore(LINHAGEM)), ("divino", None, None),
]


def main():
    cel = []
    for nome, *f in FAMILIAS:
        if len(f) == 1:  # do acervo CC0
            cel += [spec if isinstance(spec, Image.Image) else dcss.icone(spec, L) for spec in f[0]]
            continue
        if nome == "divino":
            cel += divinos(cel)
            continue
        desenha, cores = f
        for i, cor in enumerate(cores):
            t = Tela(L)
            desenha(t, i, cor)
            t.contorno()
            cel.append(t.imagem())
    vistos = {}
    for k, c in enumerate(cel):
        assert c.tobytes() not in vistos, f"ícones iguais: {vistos[c.tobytes()]} e {k}"
        vistos[c.tobytes()] = k
    folha = Image.new("RGBA", (COLUNAS * L, math.ceil(len(cel) / COLUNAS) * L))
    for k, c in enumerate(cel):
        folha.paste(c, (k % COLUNAS * L, k // COLUNAS * L))
    folha.save(RAIZ / "assets/sprites/icones.png", optimize=True)
    print(len(cel), "ícones:", ", ".join(f"{f[0]}={len(f[-1] or [0] * 60)}" for f in FAMILIAS))
    if len(sys.argv) > 1:
        f = Image.new("RGBA", folha.size, (22, 20, 40, 255))
        f.alpha_composite(folha)
        f.resize((folha.width * 2, folha.height * 2), 0).save(sys.argv[1])


if __name__ == "__main__":
    main()
