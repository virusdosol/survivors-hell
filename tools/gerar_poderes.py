"""Poderes, bônus, almas e itens no chão, no padrão do jogo (1 pixel do desenho = 2 do mundo).

Uso: python tools/gerar_poderes.py [previa.png]
Gera assets/sprites/poderes.png  quadros de 32x32 em 8 colunas, na ordem de PODERES (nome -> primeiro quadro em PODER_FR do game.js)
     assets/sprites/bonus.png    frascos dos bônus momentâneos, na ordem de BONUS (32x32)
     assets/sprites/saque.png    baú do item no chão: linha = raridade (6), colunas = 4 quadros de brilho (32x32)
     assets/sprites/almas.png    alma de chefe: linha = nível (6), colunas = 4 quadros (32x32)
As fontes vêm de assets/fontes/dcss (copiadas por tools/icones_dcss.py, que confere a licença).
"""
import math
import pathlib
import sys

import numpy as np
from PIL import Image

import icones_dcss as dcss
from pixel import Tela, mix, ramp, spline

RAIZ = pathlib.Path(__file__).resolve().parent.parent
E = "e/effect/"


def serie(base, *ns):
    return [E + base + str(n) for n in ns]


# direções: 0 norte e segue no sentido horário, de 45 em 45 graus
PODERES = [
    ("lamina", serie("tomahawk", *range(8))),
    ("cristal", serie("crystal_spear", *range(8))),
    ("gelo", serie("icicle", *range(8))),
    ("dardo", serie("magic_dart", *range(6))),
    ("raio", serie("zap", *range(4))),
    ("brasa", serie("cloud_fire", 0, 1, 2) + [E + "cloud_forest_fire"]),
    ("veneno", serie("cloud_poison", 0, 1, 2)),
    ("frio", serie("cloud_cold", 0, 1, 2)),
    ("espectro", serie("cloud_spectral", 0, 1, 2)),
    ("fenda", serie("cloud_neg", 0, 1, 2)),
    ("tornado", serie("tornado", 1, 2)),
    ("arcano", serie("cloud_magic_trail", 0, 1, 2, 3)),
    ("solar", serie("searing_ray", *range(6))),
    ("estouro", serie("irradiate", *range(4))),
    ("santo", [E + "cloud_yellow_smoke"]),
    ("tempestade", serie("cloud_storm", 1, 2)),
    ("pedra", [E + "rock0"]),
    ("acido", serie("cloud_acid", 0, 1, 2)),
]
P = "n/potion/"
# furia, pressa, barreira, cura, gelo, bomba, ouro, alma
BONUS = [P + "ruby", P + "golden", P + "brilliant_blue", P + "magenta", P + "cyan", P + "orange", P + "yellow", P + "white"]
NIVEIS = [0xB9BCC8, 0x5FD35F, 0x4DA6FF, 0xA855F7, 0xFFA23A, 0xFF4F7B]  # comum a mítico: as mesmas cores dos itens


def fontes():
    return {f for _, l in PODERES for f in l} | set(BONUS)


def quadro(spec):
    a = np.array(Image.open(dcss.FONTES / f"{spec}.png").convert("RGBA").crop((0, 0, 32, 32)))
    a[a[..., 3] < 100] = 0
    a[a[..., 3] > 0, 3] = 255
    return Image.fromarray(a)


def poderes():
    q = [quadro(f) for _, l in PODERES for f in l]
    folha = Image.new("RGBA", (32 * 8, 32 * math.ceil(len(q) / 8)))
    for i, im in enumerate(q):
        folha.paste(im, (i % 8 * 32, i // 8 * 32))
    folha.save(RAIZ / "assets/sprites/poderes.png", optimize=True)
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


def alma(cor, n, i):
    """Chama com rosto; quanto maior o nível, mais línguas de fogo e, no fim, uma coroa."""
    t = Tela(32)
    q = i / 4 * math.tau
    s = lambda k: math.sin(q + k) * 1.6
    pal = ramp(cor)
    alto = 3 - min(n, 3) * 0.4
    t.pinta(t.m_poly(spline([(16 + s(0), alto), (20 + s(1), 10), (26, 16), (26, 23), (21, 29), (16, 30), (11, 29), (6, 23), (6, 16), (11 + s(2), 11)])), pal, 5)
    for k in range(n):
        lado = -1 if k % 2 else 1
        x = 16 + lado * (8 + k // 2 * 2)
        t.pinta(t.m_poly(spline([(x + s(k), 8 + k), (x + 3, 16 + k), (x, 21), (x - 3, 16 + k)])), pal, 2)
    t.pinta(t.m_oval(16, 21, 6.4, 6.8), ramp(mix(cor, 0xFFFFFF, 0.55)), 3, contorno=False)
    for x in (13.2, 18.8):
        t.chapa(t.m_oval(x, 20.5, 1.5, 2.2), 0x1A1024)
    t.chapa(t.m_oval(16, 25, 1.2, 1), 0x1A1024)
    if n >= 4:
        t.pinta(t.m_poly([(10, 14), (9, 7), (13, 10), (16, 5), (19, 10), (23, 7), (22, 14)]), ramp(0xF2C14E), 2)
    t.contorno()
    return t.imagem()


def grade(nome, desenha):
    folha = Image.new("RGBA", (32 * 4, 32 * 6))
    for n, cor in enumerate(NIVEIS):
        for i in range(4):
            folha.paste(desenha(cor, n, i), (i * 32, n * 32))
    folha.save(RAIZ / f"assets/sprites/{nome}.png", optimize=True)
    return folha


def main():
    ims = [poderes(), bonus(), grade("saque", lambda c, n, i: bau(c, i)), grade("almas", alma)]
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
