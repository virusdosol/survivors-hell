"""Desenha os ícones de armas, relíquias, acessórios, materiais e glifos (32x32).

Uso: python tools/gerar_icones.py [previa.png]
Grava assets/sprites/icones.png. A ordem de FAMILIAS é a mesma de ICONE_FAMILIAS no game.js:
mudou aqui, mude lá.
"""
import math
import pathlib
import sys

from PIL import Image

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
FERRO = (0x9A9EA8, 0x7A5230, 0xC8CCD4)
# 0 = arma inicial, 1-10 loja, 11-15 queda de horda, 16-25 chefe
ARMAS = [FERRO] + LOJA + QUEDA + CHEFE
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


def foice(t, i, cor):
    metal, punho, gema = cor
    f = i % 6
    t.pinta(t.m_line(pol((-1, 0), (29, 0)), 2.6), ramp(punho), 1, dither=0)
    for u in (6, 11, 16):
        t.chapa(t.m_line(pol((u, -1.2), (u + 0.8, 1.2)), 0.9), mix(punho, 0xFFFFFF, 0.35))

    def lam(lado, esc=1.0, u0=26.5):
        fora = [(u0 + 1.5, 0), (u0 + 2 * esc, lado * 7 * esc), (u0 - 2, lado * 14 * esc), (u0 - 9 * esc, lado * 18.5 * esc)]
        dent = [(u0 - 5, lado * 12.5 * esc), (u0 - 2.6, lado * 7 * esc), (u0 - 3, 0)]
        p = spline(pol(*fora), False, 6) + spline(pol(*dent), False, 6)
        m = t.pinta(t.m_poly(p), ramp(metal), 1, dither=0)
        t.chapa(t.m_line(spline(pol(*fora), False, 6), 1.1) & m, mix(metal, 0xFFFFFF, 0.6))

    if f == 3:
        lam(-1, 0.62)
    lam(1, 1.0 if i <= 15 else 1.08)
    if f in (1, 4):
        t.pinta(t.m_poly(pol((25, -1), (33, 0), (25, 1.6))), ramp(metal), 1, dither=0)
    if f in (2, 4):
        lam(1, 0.55, 19)
    if f == 5:
        for v in (5, 9):
            t.pinta(t.m_poly(pol((27, v), (31.5, v + 2), (26, v + 3))), ramp(metal), 1, dither=0)
    t.pinta(t.m_oval(*ax(26, 0), 2.5), ramp(0xC9A24A if i % 2 else mix(metal, 0x2A2030, 0.4)), 1, dither=0)
    x, y = ax(26, 0)
    t.chapa(t.m_oval(x, y, 1.2), gema)
    t.pinta(t.m_oval(*ax(-1, 0), 1.8), ramp(metal), 1, dither=0)


def cajado(t, i, cor):
    metal, punho, gema = cor
    f = i % 7
    madeira = ramp(mix(0x7A5230, punho, 0.55))
    t.pinta(t.m_line(spline(pol((-1, 0), (8, 0.8), (15, -0.6), (22, 0)), False), 2.8, 2.6), madeira, 1, dither=0)
    for u in (7, 9):
        t.chapa(t.m_line(pol((u, -1.3), (u + 0.6, 1.3)), 0.9), mix(metal, 0xFFFFFF, 0.3))
    c = ax(27, 0)
    mt, gm = ramp(metal), ramp(gema)

    def orbe(r=4.2):
        t.pinta(t.m_oval(*c, r), gm, 2, dither=0)
        t.px(c[0] - 1.6, c[1] - 1.8, 0xFFFFFF)
        t.px(c[0] - 0.6, c[1] - 2.2, 0xFFFFFF)

    if f == 0:  # garra com orbe
        for v in (-1, 1):
            t.pinta(t.m_line(spline(pol((21, 0), (23.5, v * 5.4), (29.5, v * 5)), False), 2.6, 1.3), mt, 1, dither=0)
        orbe(3.6)
    elif f == 1:  # cristal
        t.pinta(t.m_line(pol((21, -3.5), (21, 3.5)), 2.6), mt, 1, dither=0)
        m = t.pinta(t.m_poly(pol((21.5, -2.4), (27, -4.2), (34, 0), (27, 4.2), (21.5, 2.4))), gm, 1, dither=0)
        t.chapa(t.m_line(pol((23, -0.8), (32, 0)), 1.1) & m, 0xFFFFFF)
    elif f == 2:  # lua crescente
        lua = t.m_oval(*c, 6) & ~t.m_oval(*ax(30.6, 0), 4.6)
        t.pinta(lua, mt, 1, dither=0)
        t.pinta(t.m_oval(*ax(30, 0), 2.1), gm, 1, dither=0)
    elif f == 3:  # anel
        t.pinta(t.m_oval(*c, 5.8) & ~t.m_oval(*c, 3.6), mt, 1, dither=0)
        t.pinta(t.m_oval(*c, 1.9), gm, 1, dither=0)
    elif f == 4:  # chama
        t.pinta(t.m_line(pol((21, -3), (21, 3)), 3), mt, 1, dither=0)
        t.pinta(t.m_poly(spline(pol((22, -3), (26, -4.6), (33, -1.4), (29.4, 1), (31.5, 4), (25, 4.4), (22, 2.6)))), gm, 1, dither=0)
        t.chapa(t.m_oval(*ax(25.5, 0), 1.7), 0xFFFFFF)
    elif f == 5:  # estrela
        p = []
        for k in range(10):
            a, r = k * TAU / 10 - TAU / 4, 6.4 if k % 2 == 0 else 2.9
            p.append((c[0] + math.cos(a) * r, c[1] + math.sin(a) * r))
        t.pinta(t.m_poly(p), mt, 1, dither=0)
        t.pinta(t.m_oval(*c, 1.9), gm, 1, dither=0)
    else:  # asas
        for v in (-1, 1):
            t.pinta(t.m_poly(spline(pol((22, v), (24, v * 7), (30.5, v * 8), (27.4, v * 4), (29, v * 2)))), mt, 1, dither=0)
        orbe(2.9)


def relicario(t, i, cor):
    metal, punho, gema = cor
    mt = ramp(metal)
    t.pinta(t.m_poly([(6, 14), (26, 14), (26, 27), (6, 27)]), mt, 2, dither=0)
    teto = [[(4, 14), (16, 4), (28, 14)], [(5, 14), (8, 7), (24, 7), (27, 14)], spline([(4, 14), (8, 6), (16, 4), (24, 6), (28, 14)], False)][i % 3]
    t.pinta(t.m_poly(teto), ramp(mix(metal, punho, 0.35)), 2, dither=0)
    t.chapa(t.m_poly([(10, 17), (22, 17), (22, 25), (10, 25)]), 0x140C20)
    t.chapa(t.m_oval(16, 21, 3.4 - (i % 2) * 0.6, 3.6), gema)
    t.px(15, 19, 0xFFFFFF)
    if i % 2:
        t.chapa(t.m_line([(16, 17), (16, 25)], 1), mix(metal, 0xFFFFFF, 0.4))
    for x in (8, 24):
        t.pinta(t.m_line([(x, 14), (x, 28)], 2.4), ramp(0xC9A24A), 1, dither=0)
    t.pinta(t.m_line([(5, 28), (27, 28)], 2.4), ramp(0xC9A24A), 1, dither=0)
    if i > 3:
        t.pinta(t.m_line([(16, 1.5), (16, 6)], 1.8), ramp(0xF2C46B), 1, dither=0)
        t.pinta(t.m_line([(14, 3.4), (18, 3.4)], 1.8), ramp(0xF2C46B), 1, dither=0)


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


def amuleto_sagrado(t, i, cor):
    metal, punho, gema = cor
    t.pinta(t.m_line(spline([(12, 12), (5, 7), (9, 2), (16, 1.6), (23, 2), (27, 7), (20, 12)], False), 1.8), ramp(0xC9A24A), 1, dither=0)
    mt, gm = ramp(metal), ramp(gema)
    f = i % 5
    if f == 0:
        t.pinta(t.m_oval(16, 20, 8.6), mt, 2, dither=0)
        t.pinta(t.m_oval(16, 20, 4.2), gm, 2, dither=0)
    elif f == 1:
        t.pinta(t.m_line([(16, 11), (16, 30)], 4.6), mt, 1, dither=0)
        t.pinta(t.m_line([(8.5, 17), (23.5, 17)], 4.6), mt, 1, dither=0)
        t.pinta(t.m_oval(16, 17, 2.8), gm, 1, dither=0)
    elif f == 2:
        t.pinta(t.m_poly([(16, 10), (25, 19), (16, 30), (7, 19)]), mt, 2, dither=0)
        t.pinta(t.m_poly([(16, 14), (21, 19), (16, 25), (11, 19)]), gm, 1, dither=0)
    elif f == 3:
        for a in range(8):
            q = a * TAU / 8
            t.pinta(t.m_poly([(16 + 10.4 * math.cos(q), 20 + 10.4 * math.sin(q)), (16 + 6 * math.cos(q + 0.36), 20 + 6 * math.sin(q + 0.36)), (16 + 6 * math.cos(q - 0.36), 20 + 6 * math.sin(q - 0.36))]), mt, 1, dither=0)
        t.pinta(t.m_oval(16, 20, 5.6), gm, 2, dither=0)
    else:
        for x in (-1, 1):
            t.pinta(t.m_poly(spline([(16, 17), (16 + x * 7, 11), (16 + x * 13, 14), (16 + x * 10, 21), (16, 25)])), mt, 1, dither=0)
        t.pinta(t.m_oval(16, 20, 4.4, 6), gm, 2, dither=0)
    t.px(14, 18, 0xFFFFFF)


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


def livro(t, i, cor):
    metal, punho, gema = cor
    t.pinta(t.m_poly([(7, 6), (25, 4), (27, 26), (9, 29)]), ramp(0xE8DCC0), 1, dither=0)
    m = t.pinta(t.m_poly([(5, 5), (23, 3), (25, 24), (7, 27)]), ramp(metal), 2, dither=0)
    t.pinta(t.m_poly([(5, 5), (8.6, 4.6), (10.6, 26.6), (7, 27)]), ramp(punho), 1, dither=0)
    for x, y in ((21.5, 5.5), (23, 21.5)):
        t.chapa(t.m_oval(x, y, 1.6) & m, 0xE0B24A)
    f, c = i % 5, (16.4, 14.6)
    if f == 0:
        t.chapa(t.m_line([(13, 12), (20, 11.4)], 1.4), gema), t.chapa(t.m_line([(13.4, 16), (20.4, 15.4)], 1.4), gema)
    elif f == 1:
        t.pinta(t.m_oval(*c, 3.6), ramp(gema), 1, dither=0)
    elif f == 2:
        t.pinta(t.m_poly([(c[0], c[1] - 5), (c[0] + 4, c[1]), (c[0], c[1] + 5), (c[0] - 4, c[1])]), ramp(gema), 1, dither=0)
    elif f == 3:
        t.chapa(t.m_oval(*c, 4.4, 2.8), 0xF6F0FF), t.chapa(t.m_oval(*c, 1.7), 0x2A1440)
    else:
        t.chapa(t.m_poly([(16.4, 9), (18, 13), (22, 14.6), (18, 16.2), (16.4, 20.4), (14.8, 16.2), (11, 14.6), (14.8, 13)]), gema)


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


def colar(t, i, cor):
    metal, punho, gema = cor
    pts = spline([(12, 20), (4, 13), (6, 4), (16, 2), (26, 4), (28, 13), (20, 20)], False)
    if i % 2:
        for k in range(0, len(pts), 3):
            t.pinta(t.m_oval(*pts[k], 1.6), ramp(metal), 1, dither=0)
    else:
        t.pinta(t.m_line(pts, 1.8), ramp(metal), 1, dither=0)
    gm, mt, f = ramp(gema), ramp(metal), i % 5
    if f == 0:
        t.pinta(t.m_poly(spline([(16, 16), (21, 24), (16, 30), (11, 24)])), gm, 2, dither=0)
    elif f == 1:
        t.pinta(t.m_oval(16, 23, 6), mt, 1, dither=0), t.pinta(t.m_oval(16, 23, 3.4), gm, 1, dither=0)
    elif f == 2:
        t.pinta(t.m_poly([(12, 18), (20, 18), (22, 23), (16, 31), (10, 23)]), gm, 2, dither=0)
    elif f == 3:
        t.pinta(t.m_poly(spline([(16, 20), (20, 16.6), (24, 20), (16, 30.6), (8, 20), (12, 16.6)])), gm, 2, dither=0)
    else:
        t.pinta(t.m_oval(16, 23, 7) & ~t.m_oval(18.6, 21, 5), mt, 1, dither=0), t.pinta(t.m_oval(18, 21.6, 2.4), gm, 1, dither=0)
    t.px(14.6, 21, 0xFFFFFF)


def talisma(t, i, cor):
    metal, punho, gema = cor
    f = i % 5
    t.pinta(t.m_line([(16, 1), (16, 7)], 1.8), ramp(0xC03A3A), 1, dither=0)
    corpo = [
        [(9, 6), (23, 6), (23, 25), (16, 30), (9, 25)], [(16, 5), (26, 14), (22, 27), (10, 27), (6, 14)],
        [(8, 8), (24, 8), (24, 26), (8, 26)], [(16, 5), (27, 17), (16, 29), (5, 17)],
        spline([(16, 5), (25, 10), (25, 22), (16, 29), (7, 22), (7, 10)]),
    ][f]
    t.pinta(t.m_poly(corpo), ramp(metal), 2, dither=0)
    c = mix(gema, 0xFFFFFF, 0.15)
    if i % 3 == 0:
        t.chapa(t.m_line([(16, 11), (16, 23)], 1.8), c), t.chapa(t.m_line([(12, 14), (20, 14)], 1.8), c), t.chapa(t.m_line([(12, 19), (20, 21)], 1.8), c)
    elif i % 3 == 1:
        t.chapa(t.m_oval(16, 17, 5) & ~t.m_oval(16, 17, 3), c), t.chapa(t.m_oval(16, 17, 1.4), c)
    else:
        t.chapa(t.m_line([(12, 22), (16, 11), (20, 22), (11, 15.4), (21, 15.4), (12, 22)], 1.4), c)
    for x in (13, 19):
        t.chapa(t.m_line([(x, 28), (x, 31)], 1.2), 0xC03A3A)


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
    if i == 0:  # ticket de classe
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


FAMILIAS = [
    ("sword", espada, ARMAS), ("scythe", foice, ARMAS), ("staff", cajado, ARMAS),
    ("relicario", relicario, LOJA), ("orbe", orbe, LOJA), ("amuleto", amuleto_sagrado, LOJA), ("bossrelic", reliquia_chefe, CHEFE),
    ("book", livro, ACESSORIOS), ("ring", anel, ACESSORIOS), ("amulet", colar, ACESSORIOS), ("talisman", talisma, ACESSORIOS), ("bracelet", bracelete, ACESSORIOS),
    ("misc", diversos, [None] * 6), ("glyph", glifo, [None] * 16),
]


def main():
    cel = []
    for nome, desenha, cores in FAMILIAS:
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
    print(len(cel), "ícones:", ", ".join(f"{n}={len(c)}" for n, _, c in FAMILIAS))
    if len(sys.argv) > 1:
        f = Image.new("RGBA", folha.size, (22, 20, 40, 255))
        f.alpha_composite(folha)
        f.resize((folha.width * 2, folha.height * 2), 0).save(sys.argv[1])


if __name__ == "__main__":
    main()
