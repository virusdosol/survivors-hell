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


# ---- Cidade ----
# Tudo é medido em blocos de 32 pixels (64 no mundo) a partir do centro da praça e é simétrico.
# Os mesmos números estão em CITY_MAP, no game.js.
BL_W, BL_H, BL_CX, BL_CY = 34, 32, 17, 16
MUNDOS = {"vale": (-12, 0), "castelo": (12, 0), "labirinto": (0, -11), "expedicao": (0, 11)}
PATIOS = {"treinador": (-6, -5, (118, 54, 48)), "mercador": (6, -5, (126, 92, 44)), "banco": (-6, 5, (48, 74, 112)), "tecela": (6, 5, (88, 54, 112))}
# cor da avenida e do mato em volta de cada mundo
VIA = {"vale": (88, 112, 88), "castelo": (112, 62, 66), "labirinto": (74, 84, 112), "expedicao": (98, 80, 124)}
MATO = {"cidade": (44, 58, 52), "vale": (48, 74, 52), "castelo": (60, 38, 44), "labirinto": (40, 48, 62), "expedicao": (50, 44, 66)}


def oito(u, v, r, corte):
    """Dentro do octógono de raio r?"""
    return abs(u) <= r and abs(v) <= r and abs(u) + abs(v) <= corte


def bloco(i, j):
    """(piso, dono) do bloco, ou None fora da cidade."""
    u, v = i + 0.5 - BL_CX, j + 0.5 - BL_CY
    if oito(u, v, 4, 5):
        borda = not all(oito(u + a, v + b, 4, 5) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        return ("borda" if borda else "centro" if oito(u, v, 2, 2) else "praca"), "cidade"
    for m, (x, y) in MUNDOS.items():
        a, b = u - x, v - y
        via = abs(v) < 1 and 4 < abs(u) <= abs(x) and u * x > 0 if x else abs(u) < 1 and 4 < abs(v) <= abs(y) and v * y > 0
        if via or oito(a, b, 3, 3):
            return "via", m
        if oito(a, b, 4, 6):
            return "mato", m
    for x, y, _ in PATIOS.values():
        if abs(u - x) < 2 and abs(v - y) < 2:
            return "patio", "cidade"
    if 3 <= abs(u) <= 4 and 3 <= abs(v) <= 4 or 2 <= abs(u) <= 4 and 3 <= abs(v) <= 4:
        return "praca", "cidade"
    if abs(u) <= 9 and abs(v) <= 8 and abs(u) + abs(v) <= 15:
        return "mato", "cidade"
    return None


def chao():
    """Chão da cidade com os ladrilhos do LPC, a 1 pixel = 2 do mundo. O que tem alfa 255 é chão; muro e
    encosta ficam com 249, e o jogo não deixa pisar neles (maskPoint)."""
    import cenario_lpc as lpc

    W, H = BL_W * 32, BL_H * 32
    b = {(i, j): bloco(i, j) for j in range(BL_H) for i in range(BL_W)}
    piso = {"praca": ("laje", (106, 100, 104), 0.55), "borda": ("espinha", (84, 74, 82), 0.6), "centro": ("mosaico", (92, 84, 92), 0.5), "patio": ("quadra", (88, 80, 84), 0.5)}
    out = np.zeros((H, W, 4))
    sorte = np.random.default_rng(7).integers(0, 1000, (BL_H, BL_W))
    for (i, j), t in b.items():
        if not t:
            continue
        nome, dono = t
        q = lpc.ladrilho("relva", sorte[j, i], MATO[dono], 0.5) if nome == "mato" else lpc.ladrilho("laje", sorte[j, i], VIA[dono], 0.55) if nome == "via" else lpc.ladrilho(piso[nome][0], sorte[j, i], *piso[nome][1:])
        q = q.astype(float)
        viz = lambda a, c: b.get((i + a, j + c))
        if nome != "mato":
            # meio-fio claro em cima e sombra embaixo: o calçamento fica acima do mato
            if viz(0, 1) and viz(0, 1)[0] == "mato": q[-3:, :, :3] *= 0.5
            if viz(0, -1) and viz(0, -1)[0] == "mato": q[:2, :, :3] *= 1.3
            for d, f in ((-1, slice(0, 1)), (1, slice(31, 32))):
                if viz(d, 0) and viz(d, 0)[0] == "mato": q[:, f, :3] *= 0.7
        out[j * 32:j * 32 + 32, i * 32:i * 32 + 32] = q
    # um tapete em cada pátio
    for x, y, cor in PATIOS.values():
        t = lpc.folha("tapete")[288:384, 32:128].astype(float)
        cx, cy = (BL_CX + x) * 32, (BL_CY + y) * 32
        ouro = (t[..., 0] - t[..., 2])[..., None] > 60
        tinta = lpc.pinta(t, 96, cor, 0.8)
        t[..., :3] = np.where(ouro, t[..., :3] * 0.8, tinta[..., :3])
        out[cy - 48:cy + 48, cx - 48:cx + 48] = t
        out[cy + 48:cy + 50, cx - 48:cx + 48, :3] *= 0.55
    # muro de meio bloco em volta e a encosta embaixo: a cidade fica no alto de um penhasco
    dentro = np.kron(np.array([[bool(b[i, j]) for i in range(BL_W)] for j in range(BL_H)]), np.ones((2, 2), bool))
    p = np.pad(dentro, 1)
    muro = ~dentro & np.any([p[1 + a:p.shape[0] - 1 + a, 1 + c:p.shape[1] - 1 + c] for a in (-1, 0, 1) for c in (-1, 0, 1)], 0)
    for y, x in zip(*np.nonzero(muro)):
        t = lpc.ladrilho("muralha", 1, (78, 72, 84), 0.8)[y % 2 * 16:y % 2 * 16 + 16, x % 2 * 16:x % 2 * 16 + 16].astype(float)
        acima = y > 0 and (muro[y - 1, x] or dentro[y - 1, x])
        if not acima: t[:3, :, :3] = t[:3, :, :3] * 0.4 + 78
        t[..., 3] = 249
        out[y * 16:y * 16 + 16, x * 16:x * 16 + 16] = t
        if y + 1 < dentro.shape[0] and dentro[y + 1, x]:
            out[y * 16 + 16:y * 16 + 20, x * 16:x * 16 + 16, :3] *= 0.6
        for k in (1, 2):
            if y + k < dentro.shape[0] and not dentro[y + k, x] and not muro[y + k, x] and not any(muro[y + m, x] or dentro[y + m, x] for m in range(1, k + 1)):
                e = lpc.ladrilho("muralha", 1, (46, 42, 54), 0.6)[(y + k) % 2 * 16:(y + k) % 2 * 16 + 16, x % 2 * 16:x % 2 * 16 + 16].astype(float)
                e[..., :3] *= np.linspace(1 - 0.45 * (k - 1), 0.55 - 0.45 * (k - 1), 16)[:, None, None]
                e[..., 3] = 249
                out[(y + k) * 16:(y + k) * 16 + 16, x * 16:x * 16 + 16] = e
    im = Image.fromarray(out.clip(0, 255).astype(np.uint8))
    im.save(RAIZ / "assets/city/chao.png", optimize=True)
    return im


# móveis dos pátios, na ordem de MOVEIS do game.js: folha do LPC e o recorte (x, y, largura, altura)
MOVEIS = [("pilar", 192, 96, 32, 96), ("pilar", 0, 96, 32, 96), ("vaso", 64, 0, 32, 96), ("bau", 0, 0, 32, 32), ("bau", 0, 32, 32, 32), ("caixa", 0, 32, 32, 32), ("barril", 96, 0, 64, 64), ("bigorna", 64, 0, 64, 32),
          *(("caldeirao", 0, 32 * i, 32, 32) for i in (1, 2, 3, 4))]


def moveis():
    import cenario_lpc as lpc

    f = Image.new("RGBA", (64 * len(MOVEIS), 96))
    for i, m in enumerate(MOVEIS):
        im = lpc.objeto(*m)
        f.paste(im, (i * 64 + (64 - im.width) // 2, 96 - im.height))
    f.save(RAIZ / "assets/city/moveis.png", optimize=True)
    return f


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
    c, m = chao(), moveis()
    if "--chao" in sys.argv:
        c.alpha_composite(m, (0, 0))
        c.save(sys.argv[-1])
        return
    print([i.size for i in ims])
    if len(sys.argv) > 1:
        P = Image.new("RGBA", (1140, 480), (52, 50, 62, 255))
        for im, xy in zip(ims, ((0, 0), (0, 250), (320, 250), (420, 290))):
            P.alpha_composite(im.resize((im.width * 2, im.height * 2), 0), xy)
        P.save(sys.argv[1])


if __name__ == "__main__":
    main()
