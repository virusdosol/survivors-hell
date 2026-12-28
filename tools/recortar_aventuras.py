"""Folhas das aventuras (Vale das Runas e Castelo Carmesim), montadas só com arte que o projeto já tem.

Nada é desenhado aqui: as peças são recortadas de assets/sprites/city-scene.png (cena antiga da cidade), dos muros
`pack-wall-*` e do acervo CC0 em assets/fontes/dcss, e no máximo tingidas para mudar o clima.

Uso: python tools/recortar_aventuras.py [previa.png]
Gera assets/aventura/pecas.png     (células de 48x48; a ordem de PECAS vira AV_FR em src/game/aventura.js)
     assets/aventura/grandes.png   (células de 112x144: árvore em três climas, arco e anel de pedra)
     assets/aventura/terreno.png   (32x32; linha = clima; colunas em COLUNAS)
     assets/aventura/arcos.png     (os dois portais da cidade, 64x64)
1 pixel do desenho = 2 do mundo.
"""
import pathlib
import re
import sys
from collections import deque

import numpy as np
from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parent.parent
CENA = np.array(Image.open(RAIZ / "assets/sprites/city-scene.png").convert("RGBA")).astype(int)
DCSS = RAIZ / "assets/fontes/dcss"
GRAMA = np.array((135, 139, 26))

# nome: (caixa na cena, modo). "linha" para no contorno escuro; "grama" tira a grama; "cor" tira a grama lisa e o que for de pedra.
RECORTES = {
    "jarra": ((731, 190, 760, 222), "linha"), "anfora": ((770, 222, 797, 261), "linha"),
    "barril": ((543, 540, 577, 582), "linha"), "caixote": ((805, 533, 842, 582), "linha"), "bau": ((619, 675, 657, 712), "linha"),
    "pedraviva": ((382, 660, 413, 718), "linha"), "pedrarruna": ((446, 738, 478, 781), "linha"), "letreiro": ((638, 456, 670, 490), "grama"),
    "arbusto": ((799, 581, 843, 618), "cor"), "moita": ((884, 360, 916, 384), "cor"), "lapide": ((734, 986, 767, 1030), "linha"),
    "bloco": ((561, 182, 598, 234), "linha"), "rochedo": ((590, 279, 652, 316), "grama"),
    "pedra": ((783, 282, 811, 306), "linha"), "porta": ((650, 893, 690, 939), "linha"), "coluna": ((557, 314, 592, 393), "linha"),
    "caixao": ((935, 856, 970, 918), "linha"),
}


def maior(m):
    """Só o maior pedaço ligado da máscara: descarta sobras do que estava ao lado na cena."""
    h, w = m.shape
    visto = np.zeros_like(m)
    melhor = []
    for y0, x0 in zip(*np.nonzero(m)):
        if visto[y0, x0]:
            continue
        fila, peca = deque([(y0, x0)]), []
        visto[y0, x0] = True
        while fila:
            y, x = fila.popleft()
            peca.append((y, x))
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    v, u = y + dy, x + dx
                    if 0 <= v < h and 0 <= u < w and m[v, u] and not visto[v, u]:
                        visto[v, u] = True
                        fila.append((v, u))
        if len(peca) > len(melhor):
            melhor = peca
    s = np.zeros_like(m)
    for y, x in melhor:
        s[y, x] = True
    return s


def recorta(caixa, modo):
    x0, y0, x1, y1 = caixa
    q = CENA[y0:y1, x0:x1].copy()
    h, w = q.shape[:2]
    r, g, b = q[..., 0], q[..., 1], q[..., 2]
    if modo == "linha":
        passa = ~((r < 125) & (r > g * 1.32))
    elif modo == "grama":
        passa = (np.abs(q[..., :3] - GRAMA).max(-1) < 30) | (g - b > 60) & (g >= r - 8)
    else:
        passa = (np.abs(q[..., :3] - GRAMA).max(-1) < 10) | (np.abs(r - g) < 14) & (b > 60)
    fora = np.zeros((h, w), bool)
    fila = deque([(y, x) for x in range(w) for y in (0, h - 1)] + [(y, x) for y in range(h) for x in (0, w - 1)])
    while fila:
        y, x = fila.popleft()
        if not (0 <= y < h and 0 <= x < w) or fora[y, x] or not passa[y, x]:
            continue
        fora[y, x] = True
        fila.extend(((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)))
    # fiapos do contorno de um muro vizinho saem: fica o que cabe num quadrado de 3x3, mais 1 pixel de borda
    m = ~fora
    viz = lambda k, op: op.reduce([np.roll(np.pad(k, 1), (dy, dx), (0, 1))[1:-1, 1:-1] for dy in (-1, 0, 1) for dx in (-1, 0, 1)])
    miolo = viz(viz(m, np.logical_and), np.logical_or)
    m &= viz(miolo, np.logical_or)
    q[~maior(m), 3] = 0
    im = Image.fromarray(q.astype(np.uint8))
    return im.crop(im.getbbox())


def tinge(im, cor, forca=1.0, luz=1.0):
    """Puxa a imagem para `cor`, mantendo as luzes e sombras do original."""
    a = np.array(im.convert("RGBA")).astype(float)
    cinza = a[..., :3] @ (0.3, 0.59, 0.11)
    alvo = cinza[..., None] / 128 * np.array([cor >> 16, cor >> 8 & 255, cor & 255])
    a[..., :3] = np.clip((a[..., :3] * (1 - forca) + alvo * forca) * luz, 0, 255)
    return Image.fromarray(a.astype(np.uint8))


def acervo(rel):
    im = Image.open(DCSS / f"{rel}.png").convert("RGBA")
    return im.crop(im.getbbox())


def pecas():
    p = {k: recorta(*v) for k, v in RECORTES.items()}
    gemas = {n: acervo(f"n/wand/{n}") for n in ("gem_gold", "gem_copper")}
    p["bloco"] = p["bloco"].crop((0, 0, p["bloco"].width, 46))
    laje = Image.fromarray(CENA[654:668, 511:525].astype(np.uint8)).resize((28, 28), 0)
    p |= {
        "alavanca0": gemas["gem_gold"].transpose(Image.Transpose.FLIP_LEFT_RIGHT),
        "alavanca1": gemas["gem_copper"],
        "placa0": tinge(laje, 0x9A8F80, 0.5, 0.8),
        "placa1": tinge(laje, 0x5FC0E8, 0.6, 1.05),
        "chave": acervo("n/rod/rod06"),
        "chavechefe": acervo("n/rod/rod08"),
        "runa0": acervo("n/misc/runes/rune_swamp"),
        "runa1": acervo("n/misc/runes/rune_shoals"),
        "runa2": acervo("n/misc/runes/rune_cerebov"),
        "lanterna": acervo("n/misc/misc_lantern"),
        "fragmento": tinge(acervo("n/misc/runes/rune_abyss"), 0xF05A6A, 0.6, 1.2),
        "marco0": tinge(acervo("d/gateways/starry_portal"), 0x808890, 0.8),
        "marco1": tinge(acervo("d/gateways/starry_portal"), 0x5AD8E8, 0.8, 1.6),
        "altar0": tinge(acervo("d/altars/zin"), 0x8088A0, 0.7, 0.8),
        "altar1": acervo("d/altars/zin"),
        "porta1": acervo("d/doors/runed_door"),
        "porta2": tinge(acervo("d/doors/runed_door"), 0xC03A4A, 0.6, 1.15),
        "porta3": tinge(acervo("d/doors/runed_door"), 0x8A8FE0, 0.6, 1.2),
        "toco": tinge(p["moita"].crop((0, p["moita"].height - 8, p["moita"].width, p["moita"].height)), 0x6E7A20, 0.3, 0.8),
        "espinho": tinge(p["arbusto"], 0x8A4A7A, 0.8, 0.95),
        "arbusto1": tinge(p["arbusto"], 0x4E9A80, 0.7),
        "arbusto2": tinge(p["arbusto"], 0x9A7048, 0.8),
        "moita1": tinge(p["moita"], 0x4E9A80, 0.7),
        "moita2": tinge(p["moita"], 0x9A7048, 0.8),
        "reliquia0": acervo("n/misc/runes/rune_elven"),
        "reliquia1": acervo("n/misc/runes/rune_gloorx_vloq"),
        "reliquia2": acervo("n/misc/runes/rune_tomb"),
        "cubo": acervo("d/altars/generic"),
    }
    n = len(p)
    f = Image.new("RGBA", (48 * 10, 48 * -(-n // 10)))
    for i, im in enumerate(p.values()):
        if im.height > 48:
            im = im.crop((0, im.height - 48, im.width, im.height)) if im.height < 60 else im.resize((round(im.width * 48 / im.height), 48), 0)
        f.paste(im, (i % 10 * 48 + (48 - im.width) // 2, i // 10 * 48 + 48 - im.height))
    f.save(RAIZ / "assets/aventura/pecas.png", optimize=True)
    js = RAIZ / "src/game/aventura.js"
    if js.exists():
        s, k = re.subn(r"const AV_FR = \{.*?\};", "const AV_FR = { " + ", ".join(f"{a}: {i}" for i, a in enumerate(p)) + " };", js.read_text(encoding="utf-8"), flags=re.S)
        assert k == 1
        js.write_text(s, encoding="utf-8")
    return f


def grandes():
    arv = arvore()
    q = [arv, tinge(arv, 0x4E9A80, 0.75), tinge(arv, 0x8A5A40, 0.85), recorta((620, 60, 717, 133), "linha")]
    f = Image.new("RGBA", (112 * len(q), 144))
    for i, im in enumerate(q):
        f.paste(im, (i * 112 + (112 - im.width) // 2, 144 - im.height))
    f.save(RAIZ / "assets/aventura/grandes.png", optimize=True)
    return f


def arvore():
    """A árvore do canto de cima da cena: atrás dela só há o fundo cinza e um pouco de grama."""
    x0, y0, x1, y1 = 168, 358, 263, 496
    q = CENA[y0:y1, x0:x1].copy()
    r, g, b = q[..., 0], q[..., 1], q[..., 2]
    fundo = (np.abs(r - g) < 9) & (np.abs(g - b) < 12) & (r < 90)
    h, w = r.shape
    yy, xx = np.mgrid[:h, :w]
    tronco = (yy > 96) & ((np.abs(xx - 46) > 8) | (yy > 134) | (np.abs(q[..., :3] - GRAMA).max(-1) < 40))
    q[fundo | tronco, 3] = 0
    q[~maior(q[..., 3] > 0), 3] = 0
    im = Image.fromarray(q.astype(np.uint8))
    return im.crop(im.getbbox())


# clima: (tinta, força, luz) do gramado, do caminho e do muro
CLIMAS = [
    ((0x808A20, 0, 1), (0x808080, 0, 1), (0x808080, 0, 1)),                  # 0 campo
    ((0x3E7A66, 0.75, 0.9), (0x6A8078, 0.6, 0.9), (0x5A7A70, 0.6, 0.85)),    # 1 brejo
    ((0x7A5648, 0.85, 0.8), (0x8A6A5C, 0.6, 0.8), (0x8A5848, 0.7, 0.75)),    # 2 terra queimada
    ((0xC8A868, 0.85, 1.1), (0xA8906A, 0.6, 1), (0xB09068, 0.6, 1)),         # 3 praia
]
COLUNAS = "0-3 chão · 4-5 caminho · 6 topo do muro · 7 frente do muro · 8 borda de cima · 9 borda da esquerda"


def terreno():
    cena = lambda x, y, w=32, h=32: Image.fromarray(CENA[y:y + h, x:x + w].astype(np.uint8))
    # janelas de grama sem nada em cima, das mais lisas para as mais floridas
    c = CENA[..., :3]
    ok = (np.abs(c - GRAMA).max(-1) < 46) & (c[..., 1] >= c[..., 0] - 8) & (c[..., 1] - c[..., 2] > 60)
    acha = []
    for y in range(120, 1040, 4):
        for x in range(170, 1010, 4):
            j = ok[y:y + 32, x:x + 32]
            if j.all() and np.abs(c[y:y + 32, x:x + 32][[0, -1]] - GRAMA).max() < 12 and np.abs(c[y:y + 32, x:x + 32][:, [0, -1]] - GRAMA).max() < 12:
                acha.append((np.abs(c[y:y + 32, x:x + 32] - GRAMA).mean(), x, y))
    acha.sort()
    print(len(acha), "janelas de grama")
    chao = [cena(x, y) for _, x, y in (acha[0], acha[len(acha) // 2], acha[-len(acha) // 4], acha[-1])]
    laje = [cena(511, 653), cena(692, 253)]
    cap, corpo = (Image.open(RAIZ / f"assets/sprites/pack-wall-{n}.png").convert("RGBA") for n in ("cap", "body"))
    frente = Image.new("RGBA", (32, 32))
    frente.paste(cap.crop((32, 0, 64, 14)), (0, 0))
    frente.paste(corpo.crop((32, 4, 64, 22)), (0, 14))
    frente = tinge(frente, 0x808080, 0)
    cima = Image.new("RGBA", (32, 32))
    cima.paste(Image.open(RAIZ / "assets/sprites/pack-wall-base.png").convert("RGBA").crop((32, 1, 64, 9)), (0, 0))
    lado = Image.new("RGBA", (32, 32))
    lado.paste(cena(287, 560, 7, 32), (0, 0))
    f = Image.new("RGBA", (32 * 10, 32 * len(CLIMAS)))
    for l, (tg, tc, tm) in enumerate(CLIMAS):
        topo = tinge(tinge(chao[0], *tg), 0x404A20, 0.25, 0.72)
        for k, im in enumerate([*(tinge(q, *tg) for q in chao), *(tinge(q, *tc) for q in laje), topo, tinge(frente, *tm), tinge(cima, *tm), tinge(lado, *tm)]):
            f.paste(im, (k * 32, l * 32))
    f.save(RAIZ / "assets/aventura/terreno.png", optimize=True)
    return f


def arcos():
    f = Image.new("RGBA", (128, 64))
    for i, n in enumerate(("enter_snake", "return_vestibule")):
        im = acervo(f"d/gateways/{n}")
        im = im.resize((im.width * 2, im.height * 2), 0)
        f.paste(im, (i * 64 + (64 - im.width) // 2, 64 - im.height))
    f.save(RAIZ / "assets/aventura/arcos.png", optimize=True)
    return f


if __name__ == "__main__":
    ims = [pecas(), grandes(), terreno(), arcos()]
    print([i.size for i in ims])
    if len(sys.argv) > 1:
        P = Image.new("RGBA", (1440, 1500), (110, 70, 130, 255))
        y = 0
        for im, e in zip(ims, (3, 2, 3, 2)):
            q = im.resize((im.width * e, im.height * e), 0)
            P.alpha_composite(q, (0, y))
            y += q.height + 8
        P.save(sys.argv[1])
