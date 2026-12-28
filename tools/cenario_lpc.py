"""Ladrilhos calmos do LPC (https://github.com/ElizaWy/LPC, OGA-BY 3.0), usados pelos geradores de cenário.

Uso: python tools/cenario_lpc.py --de <clone do ElizaWy/LPC>   copia as folhas usadas para assets/fontes/lpc-cenario
Nada é desenhado aqui: os geradores só recortam estes ladrilhos e trocam a cor de cada tema.
"""
import functools
import pathlib
import shutil
import sys

import numpy as np
from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parent.parent
FONTES = RAIZ / "assets/fontes/lpc-cenario"
FOLHAS = {"terreno": "Terrain/terrain_summer.png", "laje": "Structure/Floor/Tile C.png", "quadra": "Structure/Floor/Tile B.png", "mosaico": "Structure/Floor/Tile A.png",
          "espinha": "Structure/Floor/Herringbone A.png", "muralha": "Structure/Walls/Jagged Stone Walls.png", "tijolo": "Structure/Walls/Brick Wall A.png",
          "arv_verao": "Terrain/trees_summer.png", "arv_outono": "Terrain/trees_autumn.png", "plantas": "Terrain/plants_summer.png", "plantas_outono": "Terrain/plants_autumn.png",
          "tapete": "Structure/Floor/Floral Carpet A.png", "pilar": "Structure/Pillars/Stone Pillar A.png", "bau": "Objects/Furniture/Chest.png", "caixa": "Objects/Furniture/Crate.png",
          "barril": "Objects/Furniture/Barrel.png", "bigorna": "Objects/Furniture/Smithing/Anvils.png", "caldeirao": "Objects/Furniture/Cauldron.png", "vaso": "Objects/Furniture/Planter.png",
          "jarros": "Objects/Furniture/Vase-Studies.png", "lobo": "Objects/Furniture/Wolf Stone.png", "rochas": "Terrain/Rocks, Grasslands.png", "luzes": "Objects/Small Items/Lighting, Table.png",
          "chafariz": "Structure/Misc/Fountain A.png", "quadros": "Structure/Signs/Sign Backgrounds A.png", "emblemas": "Structure/Signs/Sign Icons A.png"}
# ladrilho: folha e as células de 32x32 que servem de variação
CELULAS = {
    "relva": ("terreno", [(1, 1), (1, 1), (1, 1), (3, 2), (4, 2), (5, 2)]),
    "terra": ("terreno", [(3, 3), (4, 3), (5, 3), (3, 3), (4, 3), (5, 3)]),
    "areia": ("terreno", [(3, 5), (3, 5), (4, 5), (3, 5), (5, 5), (3, 5)]),
    "agua": ("terreno", [(1, 10), (1, 10)]),
    "laje": ("laje", [(1, 4), (1, 5), (1, 4), (1, 5), (1, 4), (0, 4)]),
    "quadra": ("quadra", [(1, 2)]),
    "mosaico": ("mosaico", [(0, 3)]),
    "espinha": ("espinha", [(0, 1)]),
    "muralha": ("muralha", [(0, 1), (1, 1), (2, 1)]),
    "tijolo": ("tijolo", [(0, 1), (1, 1), (2, 1)]),
}


@functools.lru_cache(None)
def folha(nome):
    return np.array(Image.open(FONTES / f"{nome}.png").convert("RGBA"))


def celula(nome, x, y):
    return folha(nome)[y * 32:y * 32 + 32, x * 32:x * 32 + 32].astype(float)


@functools.lru_cache(None)
def meio(nome):
    """Cor média do ladrilho em cinza: a mesma para todas as variações, para não virar xadrez."""
    f, cel = CELULAS[nome]
    return float(np.mean([celula(f, *c)[..., :3] @ [0.3, 0.59, 0.11] for c in cel]))


def pinta(a, media, cor, forca):
    """Mesmo desenho, na cor pedida; `forca` = quanto do contraste original fica."""
    luz = (a[..., :3] @ [0.3, 0.59, 0.11] - media) * forca
    cor = np.array(cor, float)
    out = a.copy()
    out[..., :3] = (cor + luz[..., None] * (0.55 + 0.45 * cor / max(cor.max(), 1))).clip(0, 255)
    return out


def ladrilho(nome, i, cor, forca=0.6):
    f, cel = CELULAS[nome]
    a = pinta(celula(f, *cel[i % len(cel)]), meio(nome), cor, forca)
    a[..., 3] = 255
    return a.astype(np.uint8)


def objeto(folha_, x, y, w, h):
    """Recorta um objeto inteiro (árvore, moita) sem as sobras em volta."""
    im = Image.fromarray(folha(folha_)[y:y + h, x:x + w])
    return im.crop(im.getbbox())


def franja(cor, forca=0.6):
    """Beira do gramado em quatro ladrilhos: canto de fora, beira deitada, beira em pé e canto de dentro.
    Cada quarto de 16x16 já está no seu lugar, então quem monta o mapa escolhe quarto por quarto."""
    fora = pinta(folha("terreno")[0:96, 0:96].astype(float), meio("relva"), cor, forca)
    dentro = pinta(folha("terreno")[96:192, 0:96].astype(float), meio("relva"), cor, forca)
    out = np.zeros((32, 128, 4))
    for qy in (0, 1):
        for qx in (0, 1):
            pega = lambda b, cx, cy: b[cy * 32 + qy * 16:cy * 32 + qy * 16 + 16, cx * 32 + qx * 16:cx * 32 + qx * 16 + 16]
            for k, q in enumerate((pega(fora, qx * 2, qy * 2), pega(fora, 1, qy * 2), pega(fora, qx * 2, 1), pega(dentro, 2 - qx * 2, 2 - qy * 2))):
                out[qy * 16:qy * 16 + 16, k * 32 + qx * 16:k * 32 + qx * 16 + 16] = q
    return out.astype(np.uint8)


if __name__ == "__main__":
    FONTES.mkdir(parents=True, exist_ok=True)
    clone = pathlib.Path(sys.argv[sys.argv.index("--de") + 1])
    for n, rel in FOLHAS.items():
        shutil.copyfile(clone / rel, FONTES / f"{n}.png")
    (FONTES / "CREDITOS.txt").write_text("\n\n".join(f"== {p} ==\n" + (clone / p / "Credits.txt").read_text(encoding="utf-8", errors="replace") for p in ("Terrain", "Structure/Floor", "Structure/Walls", "Structure/Pillars", "Structure/Misc", "Structure/Signs", "Objects/Small Items", "Objects/Furniture", "Objects/Furniture/Smithing") if (clone / p / "Credits.txt").exists()), encoding="utf-8")
