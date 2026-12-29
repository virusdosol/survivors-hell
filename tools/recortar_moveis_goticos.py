"""Móveis e objetos do Castelo, recortados dos fundos góticos que já estão em assets/aventura/gotico (CC0, Ansimuz).

O pacote pinta tudo sobre preto: aqui o preto de fora vira transparente e a peça ganha luz. Nada é desenhado.
Uso: python tools/recortar_moveis_goticos.py [previa.png]
Gera assets/aventura/gotico/moveis.png (células de 136x112; a ordem de PECAS é a de MOVEL em src/game/castelo.js).
"""
import pathlib
import sys
from collections import deque

import numpy as np
from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parent.parent / "assets/aventura/gotico"
LARG, ALT = 136, 112
# nome: (folha, caixa, luz). Sem luz = a peça já tem transparência própria.
PECAS = {
    "anjo": ("fundo-nobre", (299, 69, 357, 138), 2.5),
    "lampiao": ("fundo-nobre", (130, 78, 154, 117), 1.9),
    "vela": ("fundo-nobre", (274, 212, 288, 246), 2.2),
    "portao": ("fundo-nobre", (308, 220, 350, 271), 2.4),
    "arco": ("fundo-nobre", (371, 220, 414, 271), 2.4),
    "caveiras": ("fundo-nobre", (77, 190, 97, 262), 2.4),
    "ossos": ("fundo-nobre", (17, 190, 144, 272), 2.4),
    "janela": ("fundo-nobre", (216, 66, 248, 119), 1.9),
    "lustre": ("fundo-nobre", (58, 0, 114, 58), 2.0),
    "poste": ("objetos", (190, 0, 225, 108), None),
    "caixote": ("objetos", (93, 40, 166, 108), None),
    "carroca": ("objetos", (0, 33, 93, 108), None),
    "barril": ("objetos", (166, 60, 190, 108), None),
}


def solta(im, luz):
    a = np.array(im.convert("RGB")).astype(float)
    escuro = a.max(-1) < 15
    h, w = escuro.shape
    fora = np.zeros((h, w), bool)
    fila = deque([(y, x) for x in range(w) for y in (0, h - 1)] + [(y, x) for y in range(h) for x in (0, w - 1)])
    while fila:
        y, x = fila.popleft()
        if 0 <= y < h and 0 <= x < w and not fora[y, x] and escuro[y, x]:
            fora[y, x] = True
            fila.extend(((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)))
    claro = a.max(-1, keepdims=True) > 150  # a chama já é clara: só o metal e a pedra ganham luz
    a = np.where(claro, a, np.clip(a * luz + (10, 6, 16), 0, 235))
    return Image.fromarray(np.dstack([a, np.where(fora, 0, 255)]).astype(np.uint8), "RGBA")


def main():
    f = Image.new("RGBA", (LARG * len(PECAS), ALT))
    for i, (nome, (folha, caixa, luz)) in enumerate(PECAS.items()):
        im = Image.open(RAIZ / f"{folha}.png").convert("RGBA").crop(caixa)
        im = solta(im, luz) if luz else im
        im = im.crop(im.getbbox())
        f.paste(im, (i * LARG + (LARG - im.width) // 2, ALT - im.height))
        print(nome, im.size)
    f.save(RAIZ / "moveis.png", optimize=True)
    if len(sys.argv) > 1:
        p = Image.new("RGBA", f.size, (60, 56, 74, 255))
        p.alpha_composite(f)
        p.resize((p.width * 2, p.height * 2), 0).save(sys.argv[1])


if __name__ == "__main__":
    main()
