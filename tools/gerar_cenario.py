"""Peças da cidade e projéteis no padrão do jogo (1 pixel do desenho = 2 do mundo).

Uso: python tools/gerar_cenario.py [previa.png]
Gera assets/city/portais.png (10 portais de chefe: linha 0 aberto, linha 1 trancado),
assets/city/portal.png, assets/city/poste.png, assets/city/chao.png, assets/sprites/tiros.png e assets/exp/santa.png (a santa preta da expedição).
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


# lugares da cidade em células de 32 (os mesmos pontos de CITY_MAP no game.js)
PRACA, LUGARES = (16, 16.5), [(16, 6), (7, 16), (25, 16), (9.5, 24), (22.5, 24), (16, 22)]
CID_W, CID_H = 50, 50
# trilha que sai da cidade para leste e a clareira da porta do labirinto
TRILHA, CLAREIRA = [(19, 19), (25, 20.6), (31, 20.6), (35.5, 18), (39, 16.5)], (42.5, 15.5)


# as trilhas das duas aventuras, que saem da ponta sul da praça: bosque claro do Vale e estrada de sangue do Castelo
TRILHA_V, CLAREIRA_V = [(15, 21.6), (13, 27), (12.4, 31), (12.2, 40), (11, 43), (8, 43.2)], (8, 41.6)
TRILHA_C, CLAREIRA_C = [(17, 21.6), (21, 26.4), (25, 30), (30.5, 33.5), (35, 37)], (37.5, 40.4)


def dist(x, y, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    k = min(1, max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy or 1)))
    return np.hypot(x - a[0] - dx * k, y - a[1] - dy * k)


def mapa_cidade():
    """Praça redonda com uma avenida para cada lugar e, à parte, uma trilha até a clareira da porta.
    + calçada, : terra, . mato, # muro, * pedra gasta da clareira."""
    tipo = [[" "] * (CID_W + 2) for _ in range(CID_H + 2)]
    rng = np.random.default_rng(3)
    manchas = rng.uniform(3, 29, (9, 2))
    gasto = rng.random((CID_H, CID_W))
    for y in range(CID_H):
        for x in range(CID_W):
            u, v = x + 0.5, y + 0.5
            cidade, clareira = np.hypot(u - 16, v - 16), np.hypot(u - CLAREIRA[0], v - CLAREIRA[1])
            trilha = min(dist(u, v, a, b) for a, b in zip(TRILHA, TRILHA[1:]))
            clar_v, clar_c = np.hypot(u - CLAREIRA_V[0], v - CLAREIRA_V[1]), np.hypot(u - CLAREIRA_C[0], v - CLAREIRA_C[1])
            perto_v, perto_c = (min(dist(u, v, a, b) for a, b in zip(t, t[1:])) for t in (TRILHA_V, TRILHA_C))
            c = " "
            if cidade <= 13.7:
                praca = np.hypot(u - PRACA[0], v - PRACA[1])
                via = min(min(dist(u, v, PRACA, l) for l in LUGARES), min(np.hypot(u - l[0], v - l[1]) - 1.3 for l in LUGARES) + 0.9)
                if praca < 5 or via < 1:
                    c = "+"
                elif praca < 5.8 or via < 1.8 or trilha < 1 or min(np.hypot(u - a, v - b) for a, b in manchas) < 1.5:
                    c = ":"
                else:
                    c = "."
                if perto_v < 1.1 and v > 22:
                    c = "V"
                if perto_c < 1.1 and v > 22:
                    c = "C"
            elif clar_v < 6 or perto_v < 2.4:
                c = "V" if perto_v < 0.9 or clar_v < 1.9 or 3.4 < clar_v < 4.4 and gasto[y, x] < 0.8 else "v"
            elif clar_c < 6 or perto_c < 2.4:
                c = "C" if (perto_c < 1 or clar_c < 4.2) and gasto[y, x] < 0.93 else "c"
            elif clareira < 5.7:
                # círculo de pedras gastas em volta da porta
                c = "*" if (clareira < 1.6 or 3 < clareira < 4.1) and gasto[y, x] < 0.85 else ":" if clareira < 4.6 else "."
            elif trilha < 2.1:
                c = ("*" if gasto[y, x] < 0.35 else ":") if trilha < 0.9 else ":" if trilha < 1.3 and gasto[y, x] < 0.6 else "."
            elif clar_v < 6.9 or perto_v < 3.3:
                c = "%"
            elif clar_c < 6.9 or perto_c < 3.3:
                c = "&"
            elif cidade <= 14.6 or clareira < 6.6 or trilha < 3:
                c = "#"
            tipo[y + 1][x + 1] = c
    return tipo


def chao():
    """Chão da cidade montado com os ladrilhos do jogo, a 1 pixel = 2 do mundo."""
    from gerar_arenas import do_jogo

    pos, pega = do_jogo()
    lad = {k: [np.array(pega(*p)) for p in v] for k, v in pos.items()}
    tipo = mapa_cidade()
    out = np.zeros((CID_H * 16, CID_W * 16, 4), np.uint8)
    rng = np.random.default_rng(7)
    sorte = rng.integers(0, 1000, (CID_H, CID_W))
    ter = Image.open(RAIZ / "assets/aventura/terreno.png").convert("RGBA")
    ter = [np.array(ter.crop((i * 32, 0, i * 32 + 32, 32))) for i in range(8)]
    sangue = [np.array(Image.open(dcss.FONTES / f"d/floor/{n}.png").convert("RGBA")) for n in ("cobble_blood1", "cobble_blood6", "cobble_blood10")]
    for y in range(CID_H):
        for x in range(CID_W):
            t = tipo[y + 1][x + 1]
            if t == " ":
                continue
            if t in "VvCc%&":
                s = sorte[y // 2, x // 2]
                corte = lambda im: im[y % 2 * 16:y % 2 * 16 + 16, x % 2 * 16:x % 2 * 16 + 16].copy()
                q = corte(ter[0 if s % 100 < 70 else 1 + s % 3]) if t in "Vv" else corte(sangue[s % 3])
                f = q[..., :3].astype(float)
                if t == "V":
                    l = corte(ter[4 + s % 2])
                    f = l[..., :3].astype(float)
                if t in "%&":
                    f = np.array(Image.fromarray(lad["borda"][0]).resize((16, 16), Image.Resampling.BOX))[..., :3].astype(float) * ([0.62, 0.74, 0.42] if t == "%" else [0.62, 0.36, 0.4])
                elif t in "Vv":
                    f *= [0.66, 0.78, 0.74]
                else:
                    f *= [1.45, 0.84, 0.92] if t == "C" else [0.5, 0.34, 0.42]
                q[..., :3] = f
                q[..., 3] = 255
                out[y * 16:y * 16 + 16, x * 16:x * 16 + 16] = q
                continue
            if t == "#":
                q = np.array(Image.fromarray(lad["borda"][0]).resize((16, 16), Image.Resampling.BOX))
            else:
                # cada ladrilho de 32 cobre 2x2 células, para o desenho continuar de uma para a outra
                l = lad[{"+": "pedra", "*": "pedra", ":": "terra", ".": "grama"}[t]]
                s = sorte[y // 2, x // 2]
                q = l[s % len(l)][y % 2 * 16:y % 2 * 16 + 16, x % 2 * 16:x % 2 * 16 + 16].copy()
                f = q[..., :3].astype(float)
                if tipo[y][x + 1] != t and t not in "+*":  # beira de cima mais escura: o calçamento fica acima da terra
                    f[:2] *= 0.6
                if t == "+":
                    f *= 0.86
                    if tipo[y + 2][x + 1] != "+":
                        f[-2:] *= 0.55
                if t == "*":
                    f = f * [0.5, 0.47, 0.6]
                    f[-1:] *= 0.5
                q[..., :3] = f
            # a luz da cidade vai sumindo pela trilha
            longe = min(1, max(0, (x - 28) / 9))
            q[..., :3] = (q[..., :3] * (1 - longe * np.array([0.38, 0.42, 0.22]))).astype(np.uint8)
            q[..., 3] = 255
            out[y * 16:y * 16 + 16, x * 16:x * 16 + 16] = q
    im = Image.fromarray(out)
    im.save(RAIZ / "assets/city/chao.png", optimize=True)
    return im


def santa_preta():
    """Santa da expedição: a mesma estátua da cidade em pedra preta, com brilho frio só nas quinas."""
    a = np.array(Image.open(RAIZ / "assets/sprites/statueImg.png").convert("RGBA"))
    luz = a[..., :3] @ np.array([0.3, 0.59, 0.11])
    tons = np.array([(6, 5, 9), (13, 12, 17), (21, 20, 27), (31, 30, 39), (45, 44, 56), (72, 71, 88)], np.uint8)
    a[..., :3] = tons[np.digitize(luz, (58, 82, 104, 124, 139))]
    im = Image.fromarray(a)
    im.save(RAIZ / "assets/exp/santa.png", optimize=True)
    return im


def main():
    santa_preta()
    ims = [portais(), portal(), poste(), tiros()]
    c = chao()
    if "--chao" in sys.argv:
        c.resize((c.width * 2, c.height * 2), 0).save(sys.argv[-1])
        return
    print([i.size for i in ims])
    if len(sys.argv) > 1:
        P = Image.new("RGBA", (1140, 480), (52, 50, 62, 255))
        for im, xy in zip(ims, ((0, 0), (0, 250), (320, 250), (420, 290))):
            P.alpha_composite(im.resize((im.width * 2, im.height * 2), 0), xy)
        P.save(sys.argv[1])


if __name__ == "__main__":
    main()
