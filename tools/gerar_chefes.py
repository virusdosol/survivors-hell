"""Desenha os 10 chefes em pixel art e grava assets/bosses/chefe-<n>.png.

Uso: python tools/gerar_chefes.py [previa.png]
Cada folha tem duas linhas de 13 quadros de 116*ESCALA, na ordem de QUADROS. O chefe olha para a direita.
"""
import math
import pathlib
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image

from pixel import Tela, mix, ramp, rot, spline

LADO = 116  # tamanho do desenho; ESCALA diz quanto cada chefe é ampliado (sem engrossar o pixel)
ESCALA = [1.5] * 9 + [1.9]
COLUNAS = 13  # 26 quadros em duas linhas
MX, MY = 10, 18  # margem em torno da área de desenho de 96x96
CHAO = 90
QUADROS = {"idle": 4, "walk": 6, "cast": 3, "attack": 4, "hurt": 2, "death": 7}
RAIZ = pathlib.Path(__file__).resolve().parent.parent
DESTINO = RAIZ / "assets" / "bosses"
TAU = math.tau


class Pose:
    """f = fase 0..1 do ciclo; prep = preparo do golpe; golpe = soltando o golpe."""

    def __init__(self, anim, i, n):
        self.anim, self.i = anim, i
        self.f = i / n
        self.s = math.sin(self.f * TAU)
        self.c = math.cos(self.f * TAU)
        self.anda = 1.0 if anim == "walk" else 0.0
        self.prep = {"cast": (0.55, 1.0, 0.92)[i % 3]}.get(anim, 0) if anim == "cast" else 0.0
        self.golpe = (0.7, 1.0, 0.75, 0.3)[i % 4] if anim == "attack" else 0.0
        self.dor = 1.0 if anim in ("hurt", "death") else 0.0
        self.bob = (1.2 if anim == "idle" else 1.8 if anim == "walk" else 0.6) * self.s
        self.fogo = i  # variação de quadro para chamas e brilhos


def olhos(t, pts, cor, nucleo=0xFFFFFF):
    for x, y in pts:
        for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1)):
            t.px(x + dx, y + dy, cor)
        t.px(x, y, nucleo)


def pernas(t, p, cx, y, abre, cor, larg=9, alt=18, pe=None):
    for lado, fase in ((-1, 0), (1, math.pi)):
        passo = math.sin(p.f * TAU + fase) * 5 * p.anda
        sobe = max(0, math.cos(p.f * TAU + fase)) * 4 * p.anda
        x0, x1 = cx + lado * abre, cx + lado * (abre + 1) + passo
        t.pinta(t.m_line([(x0, y), (x0 + passo * 0.3, y + alt * 0.5), (x1, CHAO - 4 - sobe)], larg, larg - 1), cor)
        m = t.m_poly([(x1 - larg * 0.62, CHAO - 5 - sobe), (x1 + larg * 0.55, CHAO - 6 - sobe), (x1 + larg * 0.95, CHAO - sobe), (x1 - larg * 0.7, CHAO - sobe)])
        t.pinta(m, pe or cor, 2)


# --- 1 ------------------------------------------------------------------
def sentinela(t, p):
    ferro, rust, luz = ramp(0x7C7F8C), 0xB4602A, 0xFFB36B
    esc = ramp(0x5A5560)
    b = p.bob
    pernas(t, p, 47, 64, 9, ferro, 12, 20, esc)
    ang = -1.25 * p.prep + 1.05 * p.golpe
    # maça atrás do corpo
    om = (66, 42 + b)
    mao = rot([(80, 56 + b)], ang, *om)[0]
    ponta = rot([(mao[0] + 6, mao[1] - 30)], ang * 0.55, *mao)[0]
    t.pinta(t.m_line([(mao[0] - (ponta[0] - mao[0]) * 0.25, mao[1] - (ponta[1] - mao[1]) * 0.25), ponta], 4), 0x6B4A2C)
    for a in range(8):
        q = a * TAU / 8 + 0.3
        t.pinta(t.m_line([ponta, (ponta[0] + math.cos(q) * 10, ponta[1] + math.sin(q) * 10)], 5, 1.5), ferro, 2)
    m = t.pinta(t.m_oval(*ponta, 7), ferro)
    t.mancha(m, rust, 5, 0.4)
    # saiote e tronco
    m = t.pinta(t.m_poly([(32, 58 + b), (62, 58 + b), (67, 73 + b * 0.4), (56, 70 + b * 0.4), (47, 76 + b * 0.4), (38, 70 + b * 0.4), (28, 73 + b * 0.4)]), esc)
    m = t.pinta(t.m_poly(spline([(28, 36 + b), (47, 29 + b), (66, 36 + b), (63, 56 + b), (47, 63 + b), (31, 56 + b)])), ferro, 5)
    t.mancha(m, rust, 1, 0.34)
    for x in (37, 42, 52, 57):
        t.px(x, 57 + b, luz)
    # núcleo da fornalha
    t.chapa(t.m_oval(47, 47 + b, 7.5), 0x2A1408)
    t.chapa(t.m_oval(47, 47 + b, 5.5 + 0.8 * p.prep), mix(0xFF7A2A, 0xFFE0A0, 0.25 + 0.6 * p.prep))
    for x in (43, 47, 51):
        t.chapa(t.m_line([(x, 41 + b), (x, 53 + b)], 1.4), 0x3A2010)
    # braço da maça
    t.pinta(t.m_line([om, mao], 9, 8), ferro)
    t.pinta(t.m_oval(*mao, 5), esc)
    m = t.pinta(t.m_oval(67, 37 + b, 10, 9), ferro)
    t.mancha(m, rust, 7, 0.4)
    # elmo
    m = t.pinta(t.m_poly([(36, 14 + b), (40, 9 + b), (54, 9 + b), (58, 14 + b), (59, 28 + b), (53, 34 + b), (41, 34 + b), (35, 28 + b)]), ferro, 4)
    t.mancha(m, rust, 3, 0.28)
    t.pinta(t.m_poly([(45, 4 + b), (51, 4 + b), (50, 22 + b), (46, 22 + b)]), rust, 2)
    t.chapa(t.m_poly([(39, 20 + b), (57, 20 + b), (57, 24 + b), (39, 24 + b)]), 0x120805)
    olhos(t, [(43, 21 + b), (52, 21 + b)], luz)
    for y in (27, 30):
        for x in (44, 48, 52):
            t.px(x, y + b, 0x120805)
    # escudo-torre
    ex, ey = 20 + 4 * p.prep - 2 * p.golpe, 53 + b + 2 * p.prep
    m = t.pinta(t.m_poly([(ex - 13, ey - 23), (ex, ey - 27), (ex + 13, ey - 23), (ex + 13, ey + 14), (ex, ey + 27), (ex - 13, ey + 14)]), ferro, 4)
    t.mancha(m, rust, 11, 0.42)
    t.pinta(t.m_line([(ex, ey - 22), (ex, ey + 21)], 4), 0xC08A3E, 2)
    t.pinta(t.m_line([(ex - 10, ey - 6), (ex + 10, ey - 6)], 4), 0xC08A3E, 2)
    t.pinta(t.m_oval(ex, ey - 6, 5), 0xE0A850, 2)
    for dx, dy in ((-10, -19), (10, -19), (-10, 11), (10, 11)):
        t.px(ex + dx, ey + dy, 0xF2D9A0)


# --- 2 ------------------------------------------------------------------
def mares(t, p):
    agua, pele, luz = ramp(0x3B7E98), ramp(0xA9C7CF), 0xBFE9FF
    fundo, manto = ramp(0x24505F), ramp(0x4B6F7D)
    b = p.bob
    # tentáculos
    for k, (x, lx) in enumerate(((22, -13), (34, -8), (62, 9), (74, 14), (47, 0))):
        q = p.f * TAU + k * 1.3
        amp = 5 + 5 * p.prep + 6 * p.golpe
        pts = spline([(40 + k * 3.5, 62), (x, 74 + math.sin(q) * 2), (x + lx * 0.7, 86 + math.cos(q) * 2), (x + lx + math.sin(q) * amp * 0.7, 80 - (12 * p.golpe + 7 * p.prep) + math.cos(q) * amp * 0.5)], False)
        t.pinta(t.m_line(pts, 11, 3), fundo if k % 2 else agua)
        for a in range(6, len(pts) - 3, 5):
            t.px(pts[a][0], pts[a][1] + 2, 0xBFE0E6)
    # cabelo atrás
    q = p.f * TAU
    t.pinta(t.m_poly(spline([(47, 5 + b), (64, 14 + b), (70 + math.sin(q) * 2, 34 + b), (76 + math.sin(q + 1) * 3, 56), (62, 50), (47, 58), (32, 50), (18 - math.sin(q) * 3, 56), (24 - math.sin(q) * 2, 34 + b), (30, 14 + b)])), fundo, 5)
    # vestido de onda
    m = t.pinta(t.m_poly(spline([(38, 34 + b), (56, 34 + b), (60, 50 + b), (74, 74), (62, 82), (47, 78), (32, 82), (20, 74), (34, 50 + b)])), agua, 6)
    for k in range(5):
        y = 58 + k * 5
        t.chapa(t.m_line(spline([(32 - k * 2, y + math.sin(q + k) * 1.5), (41, y + 3), (50, y - math.sin(q + k)), (62 + k * 2, y + 2)], False), 1.3) & m, 0x9FD6E4)
    # braços
    for lado in (-1, 1):
        ex = 47 + lado * 21
        ey = 50 + b - 22 * p.prep - 8 * p.golpe
        mx = 47 + lado * (28 + 4 * p.golpe)
        my = 40 + b - 26 * p.prep + 6 * p.golpe
        t.pinta(t.m_line(spline([(47 + lado * 9, 37 + b), (ex, ey), (mx, my)], False), 6, 4), pele)
        t.pinta(t.m_poly(spline([(47 + lado * 9, 34 + b), (ex + lado * 2, ey - 2), (ex + lado * 1, ey + 9), (47 + lado * 12, 46 + b)])), manto, 3)
        for d in (-0.5, 0.1, 0.7):
            t.chapa(t.m_line([(mx, my), (mx + lado * 5 * math.cos(d), my - 5 * math.sin(d + 0.8))], 1.5), 0xDDF1F4)
        r = 3 + 2.6 * p.prep
        t.chapa(t.m_oval(mx + lado * 3, my - 7, r + 1.5), 0x4FA8C8, 150)
        t.chapa(t.m_oval(mx + lado * 3, my - 7, r), luz)
    # busto, concha e rosto
    t.pinta(t.m_poly(spline([(39, 35 + b), (47, 32 + b), (55, 35 + b), (53, 48 + b), (47, 52 + b), (41, 48 + b)])), manto, 3)
    t.pinta(t.m_oval(47, 41 + b, 3.4), 0xE8E2D0, 2)
    t.pinta(t.m_poly(spline([(39, 16 + b), (47, 12 + b), (55, 16 + b), (54, 27 + b), (47, 34 + b), (40, 27 + b)])), pele, 4)
    t.pinta(t.m_poly(spline([(36, 24 + b), (38, 11 + b), (47, 6 + b), (56, 11 + b), (58, 24 + b), (53, 15 + b), (47, 12 + b), (41, 15 + b)])), fundo, 3)
    for k, h in ((-9, 6), (-5, 10), (0, 13), (5, 10), (9, 6)):  # coroa de coral
        t.pinta(t.m_line([(47 + k, 11 + b + abs(k) * 0.3), (47 + k * 1.35, 11 + b - h + 2)], 3, 1.4), 0xD98A8F, 1)
    olhos(t, [(42, 21 + b), (51, 21 + b)], luz)
    for y in range(24, 29):
        t.px(43, y + b, 0x5FB6D6)
        t.px(52, y + b, 0x5FB6D6)
    if p.prep or p.golpe:
        t.chapa(t.m_oval(47.5, 29 + b, 2, 1.8 + p.prep), 0x18303A)


# --- 3 ------------------------------------------------------------------
def eco(t, p):
    if p.anim != "hurt" and p.anim != "death":
        for k in (2, 1):
            s = Tela(LADO, LADO, MX, MY, t.esc)
            corpo_eco(s, p, k)
            d = int((5 + 5 * p.prep + 6 * p.golpe) * k)
            t.cola(s, int((-d if k % 2 else d) * t.esc), int(math.sin(p.f * TAU + k) * 2 * t.esc), 0.34, 0x8B62E8)
    s = Tela(LADO, LADO, MX, MY, t.esc)
    corpo_eco(s, p, 0)
    t.cola(s)


def corpo_eco(t, p, k):
    manto, dentro, masc = ramp(0x4A3672), ramp(0x231638), ramp(0xE4DCF2)
    b = p.bob * 1.4
    q = p.f * TAU
    barra = [(47 + dx, 84 + (4 if i % 2 else -3) + math.sin(q + i) * 2) for i, dx in enumerate(range(24, -25, -6))]
    t.pinta(t.m_poly([(38, 30 + b), (57, 30 + b), (64, 54 + b)] + barra + [(30, 54 + b)]), manto, 6)
    t.pinta(t.m_poly([(44, 36 + b), (51, 36 + b), (55, 82), (47, 79), (40, 82)]), dentro, 4)
    for x0, x1 in ((36, 27), (59, 68), (33, 33), (62, 60)):
        t.chapa(t.m_line([(x0 + 3 * (1 if x0 < 47 else -1), 44 + b), (x1, 80)], 1.2), 0x33244F)
    t.pinta(t.m_poly(spline([(31, 38 + b), (47, 28 + b), (64, 38 + b), (60, 46 + b), (47, 42 + b), (35, 46 + b)])), manto, 3)
    # capuz e rosto liso
    t.pinta(t.m_poly(spline([(32, 24 + b), (36, 9 + b), (47, 3 + b), (59, 9 + b), (62, 24 + b), (57, 36 + b), (47, 39 + b), (37, 36 + b)])), manto, 4)
    t.chapa(t.m_oval(47.5, 22 + b, 10.5, 13.5), 0x140B22)
    t.pinta(t.m_oval(47.5, 22 + b, 8, 11), masc, 4)
    # rachadura no lugar do rosto
    if p.prep or p.golpe or p.dor:
        for pts in ([(47, 11), (45, 17), (49, 22), (46, 28), (48, 32)], [(49, 22), (54, 19)], [(46, 27), (41, 30)]):
            t.chapa(t.m_line([(x, y + b) for x, y in pts], 1.5), 0xB08CFF)
    else:
        t.chapa(t.m_line([(47, 11 + b), (46, 16 + b), (48, 20 + b)], 1.1), 0x9A86BE)
    # mãos soltas
    for i, (ax, ay) in enumerate(((-29, 40), (30, 40), (-34, 60), (35, 60))):
        ext = 1 + 0.18 * p.golpe
        x = 47 + ax * ext + math.sin(q + i * 1.7) * 2
        y = ay + b + math.cos(q + i * 1.7) * 2.5 - 14 * p.prep * (1 if i < 2 else 0.5) + 6 * p.golpe
        lado = 1 if ax > 0 else -1
        t.pinta(t.m_oval(x, y, 4.6, 4), masc, 2)
        for d in range(4):
            a = -1.1 + d * 0.5
            t.pinta(t.m_line([(x + lado * 2, y - 1), (x + lado * (2 + 8 * math.cos(a)), y + 7.5 * math.sin(a) + 1)], 2.2, 1.2), masc, 1)
        t.chapa(t.m_oval(x - lado * 4, y + 1, 1.8, 3), 0x6D4BC0)


# --- 4 ------------------------------------------------------------------
def tita(t, p):
    a, bz, c = ramp(0x6FB9D8), ramp(0x3F7FA6), ramp(0xB9E6F5)
    b = p.bob
    nuc = mix(0x5FE0FF, 0xFFFFFF, 0.2 + 0.7 * p.prep)

    def caco(pts, cor, veio=True):
        m = t.pinta(t.m_poly(pts), cor, 3, dither=0.05)
        if veio:
            cx = sum(x for x, _ in pts) / len(pts)
            cy = sum(y for _, y in pts) / len(pts)
            t.chapa(t.m_line([pts[0], (cx, cy)], 1) & m, 0xF2FCFF)
            t.chapa(t.m_poly([pts[0], pts[1], (cx, cy)]) & m, 0xFFFFFF, 60)
            t.chapa(t.m_poly([pts[-2], pts[-1], (cx, cy)]) & m, 0x103048, 70)

    for i, lado in enumerate((-1, 1)):
        ps = math.sin(p.f * TAU + i * math.pi) * 4 * p.anda
        sb = max(0, math.cos(p.f * TAU + i * math.pi)) * 4 * p.anda
        x = 47 + lado * 12 + ps
        caco([(47 + lado * 6, 60 + b), (47 + lado * 17, 60 + b), (x + 7, 76 - sb), (x - 7, 77 - sb)], bz)
        caco([(x - 7, 73 - sb), (x + 7, 72 - sb), (x + 10, CHAO - sb), (x - 9, CHAO - sb)], a)
    # estilhaços das costas
    for x, h, i in ((26, 16, -0.5), (36, 7, -0.2), (58, 6, 0.2), (70, 15, 0.55)):
        base = (x * 0.7 + 14, 38 + b)
        caco([(base[0] + 28 * i - 1, h + b), (base[0] + 7, base[1]), (base[0] - 7, base[1] + 3)], bz)
    # tronco
    caco([(28, 32 + b), (46, 25 + b), (48, 64 + b), (35, 60 + b)], a)
    caco([(46, 25 + b), (67, 32 + b), (60, 61 + b), (48, 64 + b)], bz)
    caco([(36, 34 + b), (47, 29 + b), (58, 35 + b), (54, 53 + b), (47, 58 + b), (40, 52 + b)], c, False)
    # núcleo
    t.chapa(t.m_poly([(47, 34 + b), (55, 43 + b), (47, 54 + b), (39, 43 + b)]), 0x174A66)
    t.chapa(t.m_poly([(47, 36.5 + b), (53, 43 + b), (47, 51 + b), (41, 43 + b)]), nuc)
    # braços e punhos
    for i, lado in enumerate((-1, 1)):
        up = -20 * p.prep + (12 * p.golpe)
        bal = math.sin(p.f * TAU + i * math.pi) * 3 * (0.4 + p.anda)
        ox, oy = 47 + lado * 20, 33 + b
        cx, cy = 47 + lado * (31 + 2 * p.prep), 48 + b + up * 0.55
        mx, my = 47 + lado * (32 + 4 * p.golpe), 64 + b + up * 1.6 + bal
        caco([(ox - 9, oy - 8), (ox + 7, oy - 9), (ox + 10, oy + 5), (ox - 4, oy + 9)], c)
        caco([(ox + lado * 1 - 4, oy + 4), (ox + lado * 1 + 5, oy + 3), (cx + 6, cy), (cx - 5, cy + 2)], bz)
        caco([(cx - 7, cy - 3), (cx + 7, cy - 4), (mx + 9, my), (mx + 3, my + 11), (mx - 8, my + 7)], a)
    # cabeça
    caco([(38, 12 + b), (47, 5 + b), (57, 12 + b), (56, 25 + b), (47, 30 + b), (39, 25 + b)], c)
    caco([(41, 10 + b), (38, -1 + b + 3), (46, 8 + b)], a, False)
    caco([(51, 8 + b), (59, 0 + b + 2), (56, 12 + b)], a, False)
    t.chapa(t.m_line([(41, 19 + b), (54, 19 + b)], 3), 0x123448)
    olhos(t, [(43, 18 + b), (51, 18 + b)], nuc)
    # cacos em órbita
    for k in range(5):
        q = p.f * TAU + k * TAU / 5
        r = 40 - 6 * p.prep + 5 * p.golpe
        x, y = 47 + math.cos(q) * r, 40 + math.sin(q) * 12
        if math.sin(q) > -0.2:
            caco([(x, y - 4), (x + 2.5, y), (x, y + 4), (x - 2.5, y)], c, False)


# --- 5 ------------------------------------------------------------------
def corvo(t, p):
    pena, claro, ouro = ramp(0x2A3358), ramp(0x4B5FA8), ramp(0xD9A441)
    raio = 0xA7B4FF
    b = p.bob * 1.5
    aba = p.s * (5 if p.anda else 3) - 16 * p.prep + 12 * p.golpe
    for lado in (-1, 1):  # asas em camadas
        ox, oy = 47 + lado * 10, 36 + b
        for k in range(7):
            a = -0.62 + k * 0.29
            L = (44 - k * 3.2)
            fx = ox + lado * math.cos(a) * L * 0.92
            fy = oy + math.sin(a) * L * 0.85 + aba * (1 - k * 0.11)
            mx, my = ox + lado * math.cos(a) * L * 0.5, oy + math.sin(a) * L * 0.4 + aba * 0.45 - 4
            fx, fy = max(-6, min(101, fx)), max(-8, min(86, fy))
            t.pinta(t.m_line(spline([(ox, oy), (mx, my), (fx, fy)], False), 9.5, 2.5), pena if k % 2 else claro, 2)
        t.pinta(t.m_line(spline([(ox, oy - 2), (ox + lado * 14, oy - 9 + aba * 0.3), (ox + lado * 25, oy - 8 + aba * 0.6)], False), 9, 5), pena, 3)
    for lado in (-1, 1):  # garras
        ps = math.sin(p.f * TAU + lado) * 3 * p.anda
        x = 47 + lado * 7 + ps
        t.pinta(t.m_line([(47 + lado * 6, 68 + b), (x, 82)], 4.5, 3), ouro, 2)
        for d in (-4, 0, 5):
            t.pinta(t.m_line([(x, 82), (x + d, 88)], 2.6, 1.3), ouro, 1)
    t.pinta(t.m_poly([(40, 66 + b), (54, 66 + b), (58, 84 + b * 0.5), (47, 79 + b * 0.5), (36, 84 + b * 0.5)]), pena, 3)  # cauda
    m = t.pinta(t.m_poly(spline([(36, 34 + b), (47, 28 + b), (58, 34 + b), (61, 52 + b), (55, 69 + b), (47, 73 + b), (39, 69 + b), (33, 52 + b)])), pena, 6)
    for y in range(44, 68, 5):
        for x in range(38 + (y // 5 % 2) * 3, 58, 6):
            t.chapa(t.m_line([(x - 2, y + b), (x, y + 2 + b), (x + 2, y + b)], 1.2) & m, 0x5C70B8)
    # gola real
    t.pinta(t.m_poly([(34, 34 + b), (60, 34 + b), (57, 42 + b), (52, 39 + b), (47, 45 + b), (42, 39 + b), (37, 42 + b)]), ouro, 2)
    t.pinta(t.m_oval(47, 38 + b, 2.8), 0x7D8CFF, 1)
    hx, hy = 48 + 3 * p.golpe - 2 * p.prep, 21 + b
    t.pinta(t.m_oval(hx, hy, 11, 10.5), pena, 4)
    for k in (-1, 0, 1):
        t.pinta(t.m_line([(hx - 7, hy + 3 + k * 3), (hx - 15, hy + 6 + k * 5)], 4, 1.4), pena, 1)
    ab = 3.5 * max(p.prep, p.golpe * 0.6)
    t.pinta(t.m_poly([(hx + 6, hy + 2), (hx + 8, hy + 7 + ab), (hx + 21, hy + 8 + ab), (hx + 10, hy + 3)]), ramp(0x8A6B2C), 2)
    t.pinta(t.m_poly(spline([(hx + 5, hy - 5), (hx + 16, hy - 3), (hx + 25, hy + 7 - ab * 0.4), (hx + 15, hy + 4 - ab * 0.3), (hx + 5, hy + 4)])), ouro, 2)
    olhos(t, [(hx + 3, hy - 4)], raio)
    t.px(hx + 5, hy - 5, raio)
    t.pinta(t.m_poly([(hx - 11, hy - 6), (hx - 12, hy - 17), (hx - 6, hy - 12), (hx - 1, hy - 20), (hx + 3, hy - 12), (hx + 9, hy - 16), (hx + 8, hy - 6)]), ouro, 2)
    t.px(hx - 1, hy - 10, 0xE0524F)
    if p.prep or p.golpe:
        rng = np.random.default_rng(p.i + 3)
        for lado in (-1, 1):
            x, y = 47 + lado * 34, 12
            pts = [(x, y)]
            for _ in range(5):
                x += rng.integers(-6, 7)
                y += 8
                pts.append((x, y))
            t.chapa(t.m_line(pts, 2.2), raio)
            t.chapa(t.m_line(pts, 1), 0xFFFFFF)


# --- 6 ------------------------------------------------------------------
def ceifeiro(t, p):
    manto, folha, osso = ramp(0x4E5C34), ramp(0x8FA848), ramp(0xDDD6BC)
    outono, luz = ramp(0xB8642C), 0xE2F5B8
    b = p.bob
    q = p.f * TAU
    ang = -0.75 * p.prep + 1.25 * p.golpe
    piv = (62, 46 + b)
    cabo = rot([(58, 88), (70, 6)], ang, *piv)
    t.pinta(t.m_line(cabo, 4), 0x6A4526, 2)
    topo = cabo[1]
    lam = [(0, -3), (-14, -8), (-32, -3), (-44, 11), (-30, 4), (-14, 2), (0, 5)]
    lam = rot([(topo[0] + x, topo[1] + y) for x, y in lam], ang, *topo)
    m = t.pinta(t.m_poly(spline(lam, True, 6)), ramp(0xBFD0B0), 2)
    t.chapa(t.m_line(lam[3:6], 1.2) & m, 0xF6FFE6)
    # manto de folhas
    barra = [(47 + dx, 87 + (2 if i % 2 else -5) + math.sin(q + i) * 1.5) for i, dx in enumerate(range(26, -27, -6))]
    m = t.pinta(t.m_poly([(37, 34 + b), (57, 34 + b), (66, 56 + b)] + barra + [(28, 56 + b)]), manto, 6)
    rng = np.random.default_rng(6)
    for k in range(34):
        x, y = rng.integers(26, 68), rng.integers(46, 86)
        cor = [folha, outono, ramp(0x6F8A3A), ramp(0xD9A441)][k % 4]
        f = t.m_poly([(x - 3, y), (x, y - 2.4), (x + 3, y), (x, y + 2.4)]) & m
        if f.sum() > 6:
            t.pinta(f, cor, 1)
    t.pinta(t.m_poly([(43, 40 + b), (52, 40 + b), (55, 86), (47, 82), (40, 86)]), ramp(0x26301C), 3)
    # costelas
    for k in range(3):
        t.pinta(t.m_line(spline([(40, 44 + k * 5 + b), (47, 47 + k * 5 + b), (55, 44 + k * 5 + b)], False), 2.4), osso, 1)
    # braços
    mao1 = rot([(63, 48 + b)], ang, *piv)[0]
    mao2 = rot([(60, 66 + b)], ang, *piv)[0]
    t.pinta(t.m_line(spline([(36, 40 + b), (44, 56 + b), mao2], False), 8, 5), manto)
    t.pinta(t.m_line(spline([(58, 38 + b), (68, 42 + b), mao1], False), 8, 5), manto)
    for x, y in (mao1, mao2):
        t.pinta(t.m_oval(x, y, 3.6), osso, 1)
    # ombros de musgo e capuz
    t.pinta(t.m_poly(spline([(29, 42 + b), (37, 32 + b), (47, 30 + b), (58, 32 + b), (66, 42 + b), (56, 44 + b), (47, 40 + b), (38, 44 + b)])), folha, 3)
    # galhada
    for lado in (-1, 1):
        base = (47 + lado * 7, 14 + b)
        ramo = [(base[0] + lado * 9, 8 + b), (base[0] + lado * 14, 1.5 + b + 1)]
        t.pinta(t.m_line([base] + ramo, 3.6, 1.6), 0x8A6238, 1)
        t.pinta(t.m_line([ramo[0], (ramo[0][0] + lado * 9, 9 + b)], 2.6, 1.3), 0x8A6238, 1)
        t.pinta(t.m_line([(base[0] + lado * 4, 11 + b), (base[0] + lado * 3, 3 + b)], 2.6, 1.3), 0x8A6238, 1)
    # crânio de cervo
    t.pinta(t.m_poly(spline([(38, 16 + b), (47, 10 + b), (57, 16 + b), (55, 25 + b), (51, 36 + b), (44, 36 + b), (40, 25 + b)])), osso, 4)
    for x in (42.5, 52):
        t.chapa(t.m_oval(x, 21 + b, 2.8, 3.2), 0x161A0C)
    olhos(t, [(42, 20 + b), (52, 20 + b)], 0xB5F06A, luz)
    t.chapa(t.m_line([(46, 31 + b), (45.5, 34 + b)], 1.2), 0x3A3420)
    t.chapa(t.m_line([(49, 31 + b), (49.5, 34 + b)], 1.2), 0x3A3420)


# --- 7 ------------------------------------------------------------------
def arauto(t, p):
    rocha, lava, osso = ramp(0x5E2A22), ramp(0xFF7A2A), ramp(0x3A2A30)
    q = p.f * TAU
    b = p.bob
    rng = np.random.default_rng(40 + p.i)

    def chama(cx, cy, w, h, n=5):
        for cor, k in ((0xC2321A, 1.0), (0xFF7A2A, 0.74), (0xFFD36A, 0.42)):
            pts = [(cx - w * k, cy)]
            for j in range(n):
                x = cx - w * k + 2 * w * k * (j + 0.5) / n
                alt = h * k * (1 - abs((j + 0.5) / n - 0.5) * 1.2) * (0.75 + 0.45 * rng.random())
                pts += [(x, cy - alt), (cx - w * k + 2 * w * k * (j + 1) / n, cy - alt * 0.35)]
            pts.append((cx, cy + w * 0.45 * k))
            t.chapa(t.m_poly(pts), cor)

    # cauda e asas de brasa
    for lado in (-1, 1):
        for k in range(4):
            a = -0.85 + k * 0.42
            L = 38 - k * 5
            y = 38 + b + math.sin(a) * L - 9 * p.prep + 6 * p.golpe
            t.pinta(t.m_line(spline([(47 + lado * 8, 38 + b), (47 + lado * (8 + L * 0.55), 30 + b + k * 6 - 6 * p.prep), (47 + lado * (8 + math.cos(a) * L), y)], False), 7, 2), osso if k % 2 else rocha, 2)
    chama(47, 24 + b, 17, 24 + 6 * p.prep, 6)
    pernas(t, p, 47, 62, 9, rocha, 11, 22, osso)
    m = t.pinta(t.m_poly(spline([(27, 35 + b), (47, 28 + b), (68, 35 + b), (62, 54 + b), (55, 66 + b), (47, 69 + b), (39, 66 + b), (32, 54 + b)])), rocha, 6)
    brilho = 0xFFB347 if not p.prep else 0xFFE9A0
    for pts in ([(47, 34), (45, 42), (49, 49), (46, 58), (47, 65)], [(45, 42), (36, 39), (32, 44)], [(49, 49), (58, 46), (62, 40)], [(46, 57), (39, 60)], [(47, 55), (55, 60)]):
        c = [(x, y + b) for x, y in pts]
        t.chapa(t.m_line(c, 2.6) & m, 0xC2321A)
        t.chapa(t.m_line(c, 1.3) & m, brilho)
    # espada em chamas
    ang = -1.0 * p.prep + 1.35 * p.golpe
    om = (66, 38 + b)
    mao = rot([(77, 54 + b)], ang, *om)[0]
    pt = rot([(mao[0] + 10, mao[1] - 38)], ang * 0.75, *mao)[0]
    dx, dy = pt[0] - mao[0], pt[1] - mao[1]
    for k in np.linspace(0.25, 1.02, 7):
        x, y = mao[0] + dx * k, mao[1] + dy * k
        t.chapa(t.m_oval(x + rng.integers(-2, 3), y + rng.integers(-3, 1), 6.5 - 3 * k), 0xE8501E)
    t.chapa(t.m_line([(mao[0] + dx * 0.15, mao[1] + dy * 0.15), pt], 6, 2), 0xFF9A3A)
    t.chapa(t.m_line([(mao[0] + dx * 0.15, mao[1] + dy * 0.15), pt], 2.6, 1), 0xFFF3C0)
    t.pinta(t.m_line([(mao[0] - dy * 0.16 + dx * 0.12, mao[1] + dx * 0.16 + dy * 0.12), (mao[0] + dy * 0.16 + dx * 0.12, mao[1] - dx * 0.16 + dy * 0.12)], 4), osso, 1)
    # braços
    t.pinta(t.m_line([om, ((om[0] + mao[0]) / 2 + 3, (om[1] + mao[1]) / 2), mao], 10, 7), rocha)
    esq = (18 - 2 * p.golpe, 55 + b - 24 * p.prep)
    t.pinta(t.m_line(spline([(29, 38 + b), (19, 46 + b - 6 * p.prep), esq], False), 10, 7), rocha)
    if p.prep:
        chama(esq[0], esq[1] - 3, 7, 14, 4)
    for x in (29, 66):
        t.pinta(t.m_oval(x, 36 + b, 8.5, 7.5), osso, 3)
        t.pinta(t.m_line([(x, 32 + b), (x + (5 if x > 47 else -5), 23 + b)], 5, 1.2), osso, 1)
    # cabeça com chifres
    for lado in (-1, 1):
        t.pinta(t.m_line(spline([(47 + lado * 7, 17 + b), (47 + lado * 18, 15 + b), (47 + lado * 19, 3 + b)], False), 6, 1.6), 0xD9C29A, 2)
    t.pinta(t.m_poly(spline([(37, 17 + b), (47, 11 + b), (57, 17 + b), (55, 29 + b), (47, 36 + b), (39, 29 + b)])), rocha, 4)
    t.chapa(t.m_poly([(40, 20 + b), (46, 23 + b), (41, 24 + b)]), 0xFFE9A0)
    t.chapa(t.m_poly([(54, 20 + b), (48, 23 + b), (53, 24 + b)]), 0xFFE9A0)
    ab = 1.6 + 2.4 * max(p.prep, p.golpe)
    t.chapa(t.m_poly([(42, 28 + b), (52, 28 + b), (50, 29 + ab + b), (44, 29 + ab + b)]), 0xFF9A3A)
    for x in (43, 46, 49):
        t.px(x, 28 + b, 0xFFF3D8)


# --- 8 ------------------------------------------------------------------
def colosso(t, p):
    osso, sal, fundo = ramp(0xD6CCB0), ramp(0xF2F0E8), ramp(0x8C8068)
    b = p.bob
    # cristais de sal nas costas
    for x, y, h, i in ((20, 40, 24, -0.5), (31, 32, 29, -0.24), (44, 28, 27, 0), (58, 31, 27, 0.25), (70, 40, 21, 0.5)):
        top = (x + h * i, y - h + b)
        m = t.pinta(t.m_poly([top, (x + 6, y - 2 + b), (x + 5, y + 10 + b), (x - 6, y + 10 + b), (x - 6, y - 3 + b)]), sal, 2)
        t.chapa(t.m_poly([top, (x + 6, y - 2 + b), (x + 5, y + 10 + b), (x + 1, y + 9 + b)]) & m, 0x9FB4C4, 110)
    for i, lado in enumerate((-1, 1)):  # pernas curtas
        ps = math.sin(p.f * TAU + i * math.pi) * 3.5 * p.anda
        sb = max(0, math.cos(p.f * TAU + i * math.pi)) * 3 * p.anda
        x = 47 + lado * 12 + ps
        t.pinta(t.m_line([(47 + lado * 9, 66 + b), (x, 82 - sb)], 9, 8), osso)
        t.pinta(t.m_poly([(x - 8, 82 - sb), (x + 8, 82 - sb), (x + 10, CHAO - sb), (x - 10, CHAO - sb)]), osso, 2)
        for d in (-5, 0, 5):
            t.chapa(t.m_line([(x + d, 85 - sb), (x + d, CHAO - sb)], 1), 0x5A5040)
    # massa do tronco
    t.pinta(t.m_poly(spline([(17, 40 + b), (31, 28 + b), (47, 25 + b), (64, 28 + b), (78, 40 + b), (69, 60 + b), (58, 73 + b), (47, 75 + b), (36, 73 + b), (25, 60 + b)])), fundo, 7)
    t.chapa(t.m_poly(spline([(33, 44 + b), (47, 40 + b), (61, 44 + b), (58, 62 + b), (47, 68 + b), (36, 62 + b)])), 0x2B2430)
    pul = 0.35 + 0.65 * max(p.prep, 0.5 + 0.5 * p.s)
    t.chapa(t.m_oval(47, 54 + b, 6), mix(0x5A3A6A, 0xFFF0B8, pul * 0.55))
    t.chapa(t.m_oval(47, 54 + b, 3.2), mix(0x8A6A9A, 0xFFFBEA, pul))
    t.pinta(t.m_line([(47, 38 + b), (47, 72 + b)], 3.6), osso, 1)
    for k in range(4):
        y = 43 + k * 6.5 + b
        for lado in (-1, 1):
            t.pinta(t.m_line(spline([(47, y), (47 + lado * 11, y - 2), (47 + lado * (17 - k * 1.6), y + 5)], False), 3.4, 2.4), osso, 1)
    # braços enormes
    for i, lado in enumerate((-1, 1)):
        bal = math.sin(p.f * TAU + i * math.pi) * 3 * (0.3 + p.anda)
        ox, oy = 47 + lado * 27, 39 + b
        cx, cy = 47 + lado * 35, 55 + b - 22 * p.prep + 4 * p.golpe
        mx, my = 47 + lado * (33 - 5 * p.golpe), 76 + b * 0.4 - 52 * p.prep + 4 * p.golpe + bal * (1 - p.prep)
        cx, mx = max(4, min(91, cx)), max(6, min(90, mx))
        t.pinta(t.m_line([(ox, oy), (cx, cy)], 9, 7), osso)
        t.pinta(t.m_line([(cx, cy), (mx, my)], 8, 9), osso)
        t.pinta(t.m_oval(cx, cy, 5.4), osso, 2)
        t.pinta(t.m_oval(mx, my + 3, 9.5, 8.5), osso, 3)
        for d in (-5, 0, 5):
            t.chapa(t.m_line([(mx + d, my + 4), (mx + d, my + 10)], 1.2), 0x5A5040)
        t.pinta(t.m_oval(ox, oy - 2, 10, 9), osso, 4)
        t.pinta(t.m_poly([(ox + lado * 2 - 3, oy - 8), (ox + lado * 5, oy - 19), (ox + lado * 4 + 4, oy - 7)]), sal, 1)
    # crânio
    hy = 30 + b + 2 * p.golpe
    t.pinta(t.m_poly(spline([(35, hy - 6), (39, hy - 15), (47, hy - 18), (56, hy - 15), (60, hy - 6), (57, hy + 4), (47, hy + 7), (38, hy + 4)])), osso, 5)
    ab = 5 * max(p.prep, p.golpe)
    t.pinta(t.m_poly([(39, hy + 6 + ab), (56, hy + 6 + ab), (53, hy + 12 + ab), (42, hy + 12 + ab)]), osso, 2)
    t.chapa(t.m_line([(41, hy + 5 + ab * 0.5), (54, hy + 5 + ab * 0.5)], 1.6 + ab * 0.8), 0x1E1820)
    for x in range(41, 56, 3):
        t.px(x, hy + 4, 0xFFFBEA)
        t.px(x + 1, hy + 7 + ab, 0xFFFBEA)
    for x in (42, 53):
        t.chapa(t.m_oval(x, hy - 5, 3.6, 3.8), 0x1A1420)
    olhos(t, [(42, hy - 5), (53, hy - 5)], 0xFFE08A)
    t.chapa(t.m_poly([(47.5, hy - 1), (49.5, hy + 2.4), (45.5, hy + 2.4)]), 0x1A1420)


# --- 9 ------------------------------------------------------------------
def vazio(t, p):
    preto, ouro, capa = ramp(0x2B2140, 1.1), ramp(0xD9A441), ramp(0x3A1F5C)
    q = p.f * TAU
    b = p.bob * 1.8 - 3
    # halo
    r = 24 + 2 * p.prep + 3 * p.golpe
    hal = t.m_oval(47, 24 + b * 0.6, r) & ~t.m_oval(47, 24 + b * 0.6, r - 3.6)
    t.pinta(hal, ouro, 2)
    for k in range(12):
        a = k * TAU / 12 + p.f * TAU / 12
        L = 7 if k % 3 == 0 else 4
        t.pinta(t.m_line([(47 + math.cos(a) * r, 24 + b * 0.6 + math.sin(a) * r), (47 + math.cos(a) * (r + L), 24 + b * 0.6 + math.sin(a) * (r + L))], 3.4, 1), ouro, 1)
    # capa
    barra = [(47 + dx, 84 + (3 if i % 2 else -4) + math.sin(q + i) * 2.5) for i, dx in enumerate(range(28, -29, -7))]
    t.pinta(t.m_poly([(34, 36 + b), (61, 36 + b), (72, 60 + b)] + barra + [(23, 60 + b)]), capa, 6)
    # corpo que se dissolve
    t.pinta(t.m_poly(spline([(38, 38 + b), (47, 35 + b), (57, 38 + b), (56, 58 + b), (53, 72 + b), (47, 87 + b), (42, 72 + b), (38, 58 + b)])), preto, 5)
    t.pinta(t.m_poly([(38, 40 + b), (47, 46 + b), (57, 40 + b), (56, 52 + b), (47, 60 + b), (39, 52 + b)]), ouro, 3)
    t.chapa(t.m_oval(47.5, 50 + b, 3.6 + p.prep), 0x120820)
    t.chapa(t.m_oval(47.5, 50 + b, 1.8 + 1.2 * p.prep), 0xFFE9A0)
    t.pinta(t.m_line([(39, 61 + b), (56, 61 + b)], 3.4), ouro, 1)
    for x in (43, 52):
        t.pinta(t.m_poly([(x - 4, 62 + b), (x + 4, 62 + b), (x + 1, 78 + b), (x - 1, 78 + b)]), ouro, 2)
    # braços
    for lado in (-1, 1):
        ex, ey = 47 + lado * 21, 48 + b - 10 * p.prep
        mx, my = 47 + lado * (27 + 4 * p.golpe), 57 + b - 32 * p.prep - 8 * p.golpe
        t.pinta(t.m_line([(47 + lado * 12, 40 + b), (ex, ey), (mx, my)], 7, 4.5), preto)
        t.pinta(t.m_line([((ex + mx) / 2, (ey + my) / 2), (mx, my)], 6.5, 5.5), ouro, 2)
        t.pinta(t.m_oval(mx, my, 3.4), preto, 1)
        t.pinta(t.m_poly(spline([(47 + lado * 9, 33 + b), (47 + lado * 21, 31 + b), (47 + lado * 26, 38 + b), (47 + lado * 17, 45 + b), (47 + lado * 10, 42 + b)])), ouro, 3)
        t.pinta(t.m_line([(47 + lado * 21, 33 + b), (47 + lado * 28, 24 + b)], 4, 1.2), ouro, 1)
    # cabeça
    t.pinta(t.m_poly(spline([(38, 17 + b), (47, 11 + b), (57, 17 + b), (55, 29 + b), (47, 36 + b), (40, 29 + b)])), preto, 4)
    t.pinta(t.m_poly([(37, 18 + b), (36, 5 + b), (42, 11 + b), (47, 1.5 + b), (53, 11 + b), (59, 5 + b), (58, 18 + b), (47, 15 + b)]), ouro, 2)
    t.chapa(t.m_oval(47.5, 11 + b, 1.8), 0xC86BFF)
    for lado in (-1, 1):
        t.chapa(t.m_line([(47.5 + lado * 2, 24 + b), (47.5 + lado * 6.5, 22 + b)], 2), 0xFFE08A)
    t.chapa(t.m_line([(47.5, 21 + b), (47.5, 33 + b)], 1), 0xD9A441)
    # lâminas em órbita
    for k in range(6):
        a = q / 1.0 * 0.17 * 6 / 6 + k * TAU / 6 + p.f * TAU / 6
        R = 39 + 3 * p.golpe - 5 * p.prep
        x, y = 47 + math.cos(a) * R, 55 + math.sin(a) * 26
        d = a + (math.pi / 2 if not p.golpe else 0)
        ux, uy = math.cos(d), math.sin(d)
        t.pinta(t.m_poly([(x + ux * 7, y + uy * 7), (x - uy * 2.4, y + ux * 2.4), (x - ux * 5, y - uy * 5), (x + uy * 2.4, y - ux * 2.4)]), ouro, 1)


# --- 10 -----------------------------------------------------------------
def coracao(t, p):
    carne, roxo, ouro = ramp(0x8E2E6E), ramp(0x4A2470), ramp(0xD9A441)
    estrela, luz = 0xC86BFF, 0xFFFFFF
    q = p.f * TAU
    puls = 1 + 0.035 * p.s + 0.07 * p.prep - 0.05 * p.golpe
    cy = 48 + p.bob * 0.8 - 2

    def e(x, y):
        return (47 + (x - 47) * puls, cy + (y - 48) * puls)

    # artérias-tentáculo
    for k in range(7):
        a = 0.35 + k * (math.pi - 0.7) / 6
        amp = 4 + 4 * p.prep
        L = 34 + 6 * p.golpe + (k % 2) * 4
        x1, y1 = 47 + math.cos(a) * 18, cy + 10 + math.sin(a) * 12
        x3 = 47 + math.cos(a) * L * 1.05 + math.sin(q + k) * amp
        y3 = min(CHAO, cy + 12 + math.sin(a) * L)
        pts = spline([(47 + math.cos(a) * 10, cy + 8), (x1, y1), ((x1 + x3) / 2 + math.cos(q + k) * amp, (y1 + y3) / 2), (x3, y3)], False)
        t.pinta(t.m_line(pts, 8, 2), roxo if k % 2 else carne, 2)
    # vasos do topo
    for x, dx, w in ((34, -10, 9), (62, 11, 9), (47, 0, 10)):
        t.pinta(t.m_line(spline([e(x, 34), e(x + dx * 0.6, 22), e(x + dx * 1.4, 17)], False), w, w - 2), roxo, 3)
        c = e(x + dx * 1.4, 16)
        t.chapa(t.m_oval(*c, w * 0.32), 0x14081E)
    # corpo
    m = t.pinta(t.m_poly(spline([e(47, 32), e(58, 25), e(73, 29), e(77, 43), e(69, 59), e(56, 71), e(46, 78), e(35, 69), e(23, 57), e(17, 42), e(22, 29), e(36, 25)])), carne, 8)
    for pts in ([(47, 32), (44, 44), (49, 56), (46, 74)], [(44, 44), (32, 40), (24, 45)], [(49, 54), (62, 50), (70, 40)], [(47, 62), (36, 62)], [(62, 50), (62, 60)]):
        c = [e(x, y) for x, y in pts]
        t.chapa(t.m_line(spline(c, False), 3) & m, 0x4A1650)
        t.chapa(t.m_line(spline(c, False), 1.2) & m, estrela)
    # céu dentro da carne
    rng = np.random.default_rng(10)
    for k in range(22):
        x, y = e(rng.integers(22, 74), rng.integers(30, 72))
        if m[int((y + MY) * t.esc), int((x + MX) * t.esc)]:
            t.px(x, y, luz if (k + p.i) % 3 else 0xE6B8FF)
    # olho central
    ox, oy = e(47, 47)
    ab = 6.5 + 2.5 * p.prep - 1.5 * p.golpe - 4 * p.dor
    t.pinta(t.m_oval(ox, oy, 14, ab + 3.5), roxo, 2)
    olho = t.m_oval(ox, oy, 11.5, max(1.5, ab))
    t.pinta(olho, ramp(0xF2E4F8), 3)
    t.chapa(t.m_oval(ox + 2, oy, 5.6) & olho, 0x7A2FC0)
    t.chapa(t.m_oval(ox + 2, oy, 3.8) & olho, estrela)
    t.chapa(t.m_oval(ox + 2, oy, 1.5, 4.6) & olho, 0x12061C)
    t.px(ox - 1, oy - 2, luz)
    # coroa
    bx, by = e(47, 27)
    t.pinta(t.m_poly([(bx - 16, by + 3), (bx - 19, by - 13), (bx - 10, by - 6), (bx - 6, by - 18), (bx, by - 8), (bx + 6, by - 18), (bx + 10, by - 6), (bx + 19, by - 13), (bx + 16, by + 3), (bx, by + 7)]), ouro, 3)
    for dx, dy in ((-19, -14), (-6, -19), (6, -19), (19, -14)):
        t.pinta(t.m_oval(bx + dx, by + dy, 2.3), 0xF2E6FF, 1)
    for dx in (-9, 0, 9):
        t.pinta(t.m_oval(bx + dx, by + 1 + (2 if dx == 0 else 0), 2), 0xC03A5A, 1)
    # estrelas mortas em órbita
    for k in range(4):
        a = q / 4 + k * TAU / 4
        x, y = 47 + math.cos(a) * (41 + 2 * p.golpe), cy - 2 + math.sin(a) * 30
        s = 4.5 + 1.5 * p.prep
        for d in range(2):
            t.chapa(t.m_poly([(x, y - s), (x + 1.3, y), (x, y + s), (x - 1.3, y)] if d else [(x - s, y), (x, y - 1.3), (x + s, y), (x, y + 1.3)]), 0xE6B8FF)
        t.px(x, y, luz)


CHEFES = [sentinela, mares, eco, tita, corvo, ceifeiro, arauto, colosso, vazio, coracao]
BRILHO = [0xFFB36B, 0xBFE9FF, 0xD9C7FF, 0xE0F7FF, 0xA7B4FF, 0xE2F5B8, 0xFFC27A, 0xFFFBEA, 0xFFE08A, 0xE6B8FF]


def quadro(desenha, brilho, anim, i, n, esc):
    t = Tela(LADO, LADO, MX, MY, esc)
    L = t.w
    desenha(t, Pose(anim, 0 if anim in ("hurt", "death") else i, n))
    t.contorno()
    img = t.img
    if anim == "hurt":
        vis = img[..., 3] > 0
        img[vis, :3] = (img[vis, :3] * 0.45 + 255 * 0.55).astype(np.uint8) if i == 0 else img[vis, :3]
        img = np.roll(img, -2 if i == 0 else 1, 1)
    elif anim == "death":
        k = (i + 1) / n
        ruido = np.random.default_rng(9).random((L, L))
        ruido = 0.55 * ruido + 0.45 * (1 - np.mgrid[0:L, 0:L][0] / L)
        vis = img[..., 3] > 0
        corte = 1 - k * 1.05
        some = vis & (ruido > corte)
        brasa = vis & (ruido > corte - 0.09) & ~some
        img[brasa, :3] = brilho >> 16 & 255, brilho >> 8 & 255, brilho & 255
        img[some] = 0
        desce = int(k * k * 10 * esc)
        novo = np.zeros_like(img)
        novo[desce:] = img[: L - desce]
        novo[int((CHAO + MY) * esc) + 1:] = 0
        img = novo
    return Image.fromarray(img, "RGBA")


def folha_chefe(k):
    esc = ESCALA[k]
    L, total = round(LADO * esc), sum(QUADROS.values())
    folha, j = Image.new("RGBA", (L * COLUNAS, L * math.ceil(total / COLUNAS))), 0
    for anim, n in QUADROS.items():
        for i in range(n):
            folha.paste(quadro(CHEFES[k], BRILHO[k], anim, i, n, esc), (j % COLUNAS * L, j // COLUNAS * L))
            j += 1
    folha.quantize(255, dither=Image.Dither.NONE).save(DESTINO / f"chefe-{k + 1}.png", optimize=True)
    return folha


def main():
    DESTINO.mkdir(parents=True, exist_ok=True)
    with ProcessPoolExecutor() as ex:
        folhas = list(ex.map(folha_chefe, range(len(CHEFES))))
    if len(sys.argv) > 1:
        previa = Image.new("RGBA", (1250, 620), (52, 50, 66, 255))
        x = y = 0
        for k, f in enumerate(folhas):
            L = f.width // COLUNAS
            previa.alpha_composite(f.crop((0, 0, L, L)), (k % 5 * 215, k // 5 * 230 + 220 - L if L < 220 else k // 5 * 230))
        previa.save(sys.argv[1])


if __name__ == "__main__":
    main()
