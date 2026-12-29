"""Folhas das aventuras (Vale das Runas e Castelo Carmesim), montadas só com arte que o projeto já tem.

Nada é desenhado aqui: as peças são recortadas de assets/sprites/city-scene.png (cena antiga da cidade), dos muros
`pack-wall-*` e do acervo CC0 em assets/fontes/dcss, e no máximo tingidas para mudar o clima.

Uso: python tools/recortar_aventuras.py [previa.png]
Gera assets/aventura/pecas.png     (células de 64x64; a ordem de PECAS vira AV_FR em src/game/aventura.js)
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
from PIL import Image, ImageDraw

import cenario_lpc as lpc

RAIZ = pathlib.Path(__file__).resolve().parent.parent
CENA = np.array(Image.open(RAIZ / "assets/sprites/city-scene.png").convert("RGBA")).astype(int)
DCSS = RAIZ / "assets/fontes/dcss"
GRAMA = np.array((135, 139, 26))

# nome: (caixa na cena, modo). "linha" para no contorno escuro; "grama" tira a grama; "cor" tira a grama lisa e o que for de pedra.
RECORTES = {"letreiro": ((638, 456, 670, 490), "grama")}
# nome: folha do LPC (tools/cenario_lpc.py) e recorte. São peças inteiras: nada de recortar objeto pintado sobre o chão.
INTEIRAS = {
    "jarra": ("jarros", 0, 256, 32, 64), "anfora": ("jarros", 0, 128, 32, 60), "barril": ("barril", 0, 0, 32, 64), "bloco": ("caixa", 0, 32, 32, 32),
    "pedrarruna": ("rochas", 64, 0, 64, 64), "monolito": ("rochas", 64, 0, 64, 64), "rochedo": ("rochas", 128, 96, 40, 32), "pedra": ("rochas", 64, 96, 64, 32), "lanterna": ("luzes", 0, 32, 32, 32),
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


# Runas do futhark antigo: riscos numa grade de 4 x 6.
RISCOS = {
    "algiz": [(2, 0, 2, 6), (0, 0, 2, 3), (4, 0, 2, 3)],
    "raido": [(0, 0, 0, 6), (0, 0, 4, 1), (4, 1, 0, 3), (0, 3, 4, 6)],
    "othala": [(2, 0, 4, 2), (4, 2, 0, 6), (2, 0, 0, 2), (0, 2, 4, 6)],
    "ansuz": [(1, 0, 1, 6), (1, 0, 4, 2), (1, 2, 4, 4)],
    "tiwaz": [(2, 0, 2, 6), (2, 0, 0, 2), (2, 0, 4, 2)],
    "dagaz": [(0, 0, 0, 6), (4, 0, 4, 6), (0, 0, 4, 6), (4, 0, 0, 6)],
    "sowilo": [(4, 0, 0, 2), (0, 2, 4, 4), (4, 4, 0, 6)],
}


# As seis pedras que cantam: runa e cor do traço.
CANTOS = [("raido", (255, 176, 92)), ("othala", (150, 236, 110)), ("ansuz", (120, 200, 255)), ("tiwaz", (255, 120, 120)), ("dagaz", (255, 232, 120)), ("sowilo", (214, 150, 255))]


def grava(rocha, runa, cor=(120, 232, 255), dx=0, dy=0):
    """Grava uma runa na rocha do LPC: sulco escuro, traço aceso e um pouco de brilho na pedra em volta."""
    r = np.array(rocha.convert("RGBA")).astype(float)
    h, w = r.shape[:2]
    m = Image.new("L", (w, h))
    p = ImageDraw.Draw(m)
    x0, y0 = w // 2 - 6 + dx, h // 2 - 11 + dy
    for a, b, c, d in RISCOS[runa]:
        p.line([x0 + a * 3, y0 + b * 4, x0 + c * 3, y0 + d * 4], fill=255, width=2)
    traco = np.array(m) > 0
    viz = lambda k: np.logical_or.reduce([np.roll(k, d, (0, 1)) for d in ((0, 0), (0, 1), (1, 0), (0, -1), (-1, 0))])
    borda, dentro = viz(traco) & ~traco, r[..., 3] > 0
    aura = viz(viz(viz(borda))) & ~borda & ~traco
    for k, forca, tom in ((aura, 0.26, cor), (borda, 0.75, (12, 34, 58)), (traco, 1, cor)):
        k = k & dentro
        r[k, :3] = r[k, :3] * (1 - forca) + np.array(tom) * forca
    return Image.fromarray(np.clip(r, 0, 255).astype(np.uint8))


def pecas():
    p = {k: recorta(*v) for k, v in RECORTES.items()} | {k: lpc.objeto(*v) for k, v in INTEIRAS.items()}
    gemas = {n: acervo(f"n/wand/{n}") for n in ("gem_gold", "gem_copper")}
    moita, seca = lpc.objeto("plantas", 0, 0, 32, 32), lpc.objeto("plantas_outono", 0, 32, 32, 32)
    capim, folha = lpc.objeto("plantas", 32, 0, 32, 32), lpc.objeto("plantas_outono", 32, 32, 32, 32)
    p["arbusto"], p["moita"] = moita, capim
    p["pedrarruna"] = grava(p["pedrarruna"], "algiz", dx=1, dy=3)
    laje, quadro, runa = lpc.objeto("quadros", 0, 0, 32, 32), lpc.objeto("quadros", 32, 0, 32, 32), acervo("n/misc/runes/generic")
    espada = lpc.objeto("emblemas", 0, 0, 32, 32)
    quadro.alpha_composite(espada, ((quadro.width - espada.width) // 2, (quadro.height - espada.height) // 2))
    p |= {
        "alavanca0": gemas["gem_gold"].transpose(Image.Transpose.FLIP_LEFT_RIGHT),
        "alavanca1": gemas["gem_copper"],
        "placa0": tinge(laje, 0x9A8F80, 0.5, 0.8),
        "placa1": tinge(laje, 0x5FC0E8, 0.6, 1.05),
        "chave": acervo("n/rod/rod06"),
        "chavechefe": acervo("n/rod/rod08"),
        "runa0": tinge(runa, 0x5AC86A, 0.7, 1.1),
        "runa1": tinge(runa, 0x5AA8F0, 0.7, 1.1),
        "runa2": tinge(runa, 0xF0683A, 0.7, 1.1),
        "fragmento": tinge(acervo("n/misc/runes/rune_abyss"), 0xF05A6A, 0.6, 1.2),
        "marco0": tinge(acervo("d/gateways/starry_portal"), 0x808890, 0.8),
        "marco1": tinge(acervo("d/gateways/starry_portal"), 0x5AD8E8, 0.8, 1.6),
        "quadro": quadro,
        "lapide": tinge(acervo("d/altars/okawaru"), 0x8C8898, 0.6, 0.8),
        "caixao": tinge(acervo("d/vaults/sarcophagus_sealed"), 0x9A94A4, 0.7),
        "porta1": acervo("d/doors/runed_door"),
        "porta2": tinge(acervo("d/doors/runed_door"), 0xC03A4A, 0.6, 1.15),
        "porta3": tinge(acervo("d/doors/runed_door"), 0x8A8FE0, 0.6, 1.2),
        "toco": tinge(p["moita"].crop((0, p["moita"].height - 8, p["moita"].width, p["moita"].height)), 0x6E7A20, 0.3, 0.8),
        "espinho": tinge(p["arbusto"], 0x8A4A7A, 0.8, 0.95),
        "arbusto1": tinge(p["arbusto"], 0x4E9A80, 0.6),
        "arbusto2": seca,
        "moita1": tinge(p["moita"], 0x4E9A80, 0.6),
        "moita2": folha,
        "reliquia0": acervo("n/misc/runes/rune_elven"),
        "reliquia1": acervo("n/misc/runes/rune_gloorx_vloq"),
        "reliquia2": acervo("n/misc/runes/rune_tomb"),
        "cubo": acervo("d/altars/generic"),
        **{f"canto{i}": grava(lpc.objeto("rochas", 64, 0, 64, 64).resize((36, 48), 0), r, c, dx=1, dy=2) for i, (r, c) in enumerate(CANTOS)},
        "prisma": acervo("d/statues/statue_triangle"),
        "orbe": acervo("d/statues/statue_orb"),
        "cristal": acervo("e/mon/statues/orange_crystal_statue"),
        "altar": acervo("d/altars/sif_muna"),
        "mesa": acervo("d/altars/nemelex3"),
        "arbusto4": tinge(p["arbusto"], 0xC8DCEC, 0.85, 1.25),
        "moita4": tinge(p["moita"], 0xC8DCEC, 0.8, 1.2),
        "arbusto5": tinge(p["arbusto"], 0xB0A050, 0.6),
        "moita5": tinge(p["moita"], 0xC0A048, 0.65),
        "arbusto6": tinge(p["arbusto"], 0x8A6AD0, 0.75),
        "moita6": tinge(p["moita"], 0x8A6AD0, 0.75),
        "caco": tinge(acervo("n/misc/runes/rune_elven"), 0x7AE0F0, 0.7, 1.2),
    }
    n = len(p)
    f = Image.new("RGBA", (64 * 10, 64 * -(-n // 10)))
    for i, (k, im) in enumerate(p.items()):
        assert im.width <= 64 and im.height <= 64, (k, im.size)  # peça maior que a célula sairia cortada
        f.paste(im, (i % 10 * 64 + (64 - im.width) // 2, i // 10 * 64 + 64 - im.height))
    f.save(RAIZ / "assets/aventura/pecas.png", optimize=True)
    js = RAIZ / "src/game/aventura.js"
    if js.exists():
        s, k = re.subn(r"const AV_FR = \{.*?\};", "const AV_FR = { " + ", ".join(f"{a}: {i}" for i, a in enumerate(p)) + " };", js.read_text(encoding="utf-8"), flags=re.S)
        assert k == 1
        js.write_text(s, encoding="utf-8")
    return f


# árvores do LPC: 0 a 2 = clima do Vale, 3 = chafariz, 4 em diante = cidade
ARVORES = [("arv_verao", 320, 0), ("arv_verao", 416, 352), ("arv_outono", 320, 0), None, ("arv_outono", 416, 96), ("arv_outono", 0, 256), ("arv_verao", 320, 256), ("arv_outono", 320, 256)]


def grandes():
    q = [lpc.objeto("chafariz", 0, 0, 64, 96) if a is None else lpc.objeto(*a, 96, 142) for a in ARVORES]
    f = Image.new("RGBA", (112 * len(q), 144))
    for i, im in enumerate(q):
        f.paste(im, (i * 112 + (112 - im.width) // 2, 144 - im.height))
    f.save(RAIZ / "assets/aventura/grandes.png", optimize=True)
    return f


# clima: cor do gramado (LPC); tinta, força e luz do muro
CLIMAS = [
    (("relva", (84, 122, 62)), (132, 128, 116), (0x808080, 0, 1)),                 # 0 campo
    (("relva", (54, 92, 78)), (104, 120, 112), (0x5A7A70, 0.6, 0.85)),             # 1 brejo
    (("terra", (96, 66, 52)), (124, 98, 84), (0x8A5848, 0.7, 0.75)),               # 2 terra queimada
    (("areia", (198, 170, 118)), (160, 140, 112), (0xB09068, 0.6, 1)),             # 3 praia
    (("areia", (206, 220, 234)), (150, 168, 188), (0x8AA4C4, 0.7, 1.05)),          # 4 neve
    (("areia", (206, 146, 84)), (170, 126, 86), (0xB07040, 0.7, 0.95)),            # 5 deserto
    (("relva", (66, 58, 104)), (110, 100, 146), (0x6A5A9A, 0.7, 0.85)),            # 6 noite
]
COLUNAS = "0-3 chão · 4-5 caminho · 6 topo do muro · 7 frente do muro · 8 borda de cima · 9 borda da esquerda"


def terreno():
    cena = lambda x, y, w=32, h=32: Image.fromarray(CENA[y:y + h, x:x + w].astype(np.uint8))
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
    for l, ((piso, cor), laje, tm) in enumerate(CLIMAS):
        lad = lambda n, i, c, k: Image.fromarray(lpc.ladrilho(n, i, c, k))
        chao = [lad(piso, i, cor, 0.6) for i in ((0, 3, 4, 5) if piso == "relva" else (0, 1, 2, 4))]
        topo = lad(piso, 0, [c * 0.62 for c in cor], 0.4)
        for k, im in enumerate([*chao, *(lad("laje", i, laje, 0.6) for i in (0, 5)), topo, tinge(frente, *tm), tinge(cima, *tm), tinge(lado, *tm)]):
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
