"""Cenários das arenas (um por chefe, mais o campo inicial) no padrão do jogo.

Uso: python tools/gerar_arenas.py [previa.png]   (--mapa só imprime o mapa ARENA_MAPA do game.js)
Gera assets/exp/arenas.png    linha = tema; colunas: 0-5 chão, 6-8 remendo, 9-11 caminho, 12-13 margem, 14-15 muro, 16-19 beira do chão (32x32)
     assets/exp/adornos.png   linha = tema; 3 enfeites por tema (52x52, apoiados embaixo); nas duas últimas, os da cidade
Os ladrilhos vêm do LPC (tools/cenario_lpc.py); os enfeites, de assets/fontes/dcss (copiados por tools/icones_dcss.py, que confere a licença).
"""
import pathlib
import sys

import numpy as np
from PIL import Image

import cenario_lpc as lpc
import icones_dcss as dcss
from gerar_cenario import centra
from padronizar_sprites import contorno, redimensiona

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ST, TR = "d/statues/", "d/trees/"


# tema: chão, remendo, caminho, margem e muro (ladrilho do LPC e cor), enfeites (3).
# Chão de "relva", "terra" ou "areia" ganha beira irregular sobre o remendo; o de pedra termina reto.
TEMAS = [
    # 0 Campos Sombrios
    (("relva", (50, 62, 54)), ("terra", (66, 54, 48)), ("laje", (104, 98, 98)), ("agua", (150, 52, 24)), ("muralha", (84, 78, 86)), [ST + "crumbled_column_1", TR + "tree1_red", ST + "crumbled_column_4"]),
    # 1 Sentinela de Ferro Oxidado
    (("laje", (58, 56, 60)), ("terra", (74, 52, 40)), ("espinha", (102, 78, 62)), ("agua", (112, 58, 28)), ("tijolo", (92, 70, 60)), ["d/vaults/statue_iron_golem", ST + "statue_sword", ST + "crumbled_column_3"]),
    # 2 Mãe das Marés Cinzentas
    (("areia", (70, 84, 88)), ("terra", (52, 66, 72)), ("laje", (104, 120, 122)), ("agua", (26, 78, 98)), ("muralha", (74, 92, 98)), [ST + "statue_mermaid", "d/blue_fountain", ST + "statue_snail"]),
    # 3 Eco Sem Rosto
    (("quadra", (56, 54, 66)), ("mosaico", (46, 44, 56)), ("laje", (112, 108, 122)), ("agua", (22, 20, 34)), ("tijolo", (82, 78, 94)), [ST + "statue_wraith", ST + "crumbled_column_1", ST + "statue_twins"]),
    # 4 Titã de Vidro Quebrado
    (("areia", (96, 118, 136)), ("areia", (74, 96, 118)), ("laje", (134, 158, 174)), ("agua", (40, 98, 140)), ("muralha", (96, 132, 158)), [ST + "statue_orb@7CC4E8", ST + "statue_triangle@9BE3FF", ST + "crumbled_column_2@8FB8D8"]),
    # 5 Rei-Corvo das Tempestades
    (("laje", (48, 52, 72)), ("terra", (42, 44, 58)), ("espinha", (86, 92, 122)), ("agua", (24, 28, 58)), ("muralha", (66, 72, 104)), [ST + "statue_tengu", ST + "statue_angel", ST + "crumbled_column_3"]),
    # 6 Ceifeiro das Estações Perdidas
    (("relva", (74, 66, 40)), ("terra", (74, 54, 40)), ("laje", (112, 100, 80)), ("agua", (52, 66, 44)), ("tijolo", (94, 76, 58)), [TR + "tree1_yellow", TR + "tree2_red", TR + "mangrove2"]),
    # 7 Arauto das Brasas Eternas
    (("terra", (62, 46, 46)), ("terra", (84, 48, 38)), ("laje", (104, 76, 70)), ("agua", (184, 66, 22)), ("muralha", (92, 56, 50)), [ST + "statue_cerebov", ST + "statue_iron", ST + "orcish_idol"]),
    # 8 Colosso de Sal e Ossos
    (("areia", (112, 102, 86)), ("areia", (92, 82, 70)), ("laje", (142, 132, 114)), ("agua", (86, 76, 62)), ("muralha", (122, 112, 96)), ["d/vaults/sarcophagus_sealed", ST + "statue_orb_guardian", ST + "crumbled_column_5"]),
    # 9 Senhor do Vazio Dourado
    (("mosaico", (54, 46, 44)), ("terra", (48, 40, 40)), ("laje", (138, 112, 62)), ("agua", (22, 18, 26)), ("tijolo", (112, 88, 50)), ["d/vaults/golden_statue_1", "d/vaults/golden_statue_2", ST + "crumbled_column_1@D9A441"]),
    # 10 Coração Coroado de Estrelas Mortas
    (("laje", (62, 36, 46)), ("terra", (48, 30, 42)), ("espinha", (104, 62, 78)), ("agua", (24, 14, 30)), ("tijolo", (92, 46, 58)), [ST + "statue_demonic_bust", ST + "statue_hydra", ST + "statue_dragon"]),
]
# quanto do contraste do desenho fica: chão discreto, para não brigar com os monstros
FORCA = {"relva": 0.5, "terra": 0.4, "areia": 0.45, "agua": 0.8, "laje": 0.55, "quadra": 0.4, "mosaico": 0.4, "espinha": 0.6, "muralha": 0.8, "tijolo": 0.7}
QTD = (6, 3, 3, 2, 2)  # variações de cada função na folha
# enfeites só da cidade: quadros 33 a 36 de adornos.png
CIDADE = [TR + "tree1_red@8E2F2A", TR + "tree2_red@6E2436", TR + "mangrove1@5B4660", "d/blood_fountain"]


def fontes():
    """Tudo que este gerador lê do Dungeon Crawl."""
    return {dcss.arquivo(s) for l in (*(t[5] for t in TEMAS), CIDADE) for s in l}


def abre(spec):
    return Image.open(dcss.FONTES / f"{spec}.png").convert("RGBA")


def arenas():
    folha = Image.new("RGBA", (32 * 20, 32 * len(TEMAS)))
    for y, tema in enumerate(TEMAS):
        x = 0
        for (nome, cor), n in zip(tema[:5], QTD):
            for i in range(n):
                folha.paste(Image.fromarray(lpc.ladrilho(nome, i, cor, FORCA[nome])), (x * 32, y * 32))
                x += 1
        folha.paste(Image.fromarray(lpc.franja(tema[0][1])), (512, y * 32))
    folha.save(RAIZ / "assets/exp/arenas.png", optimize=True)
    return folha


def adornos():
    linhas = [t[5] for t in TEMAS] + [CIDADE[:3], CIDADE[3:]]
    folha = Image.new("RGBA", (52 * 3, 52 * len(linhas)))
    for y, l in enumerate(linhas):
        for x, spec in enumerate(l):
            a = dcss.tinge(dcss.limpa(abre(dcss.arquivo(spec))), spec)
            a = contorno(redimensiona(a, 1.5))
            folha.paste(Image.fromarray(centra(a, 52, 52)), (x * 52, y * 52))
    folha.save(RAIZ / "assets/exp/adornos.png", optimize=True)
    return folha


def mapa():
    """Função de cada célula do chão original: # muro, ~ margem, + caminho, : remendo, . chão."""
    im = np.array(Image.open(RAIZ / "assets/exp/exp-ground.png").convert("RGBA")).astype(float)
    linhas = []
    for y in range(32):
        l = ""
        for x in range(40):
            c = im[y * 65 + 8:y * 65 + 57, x * 65 + 8:x * 65 + 57]
            r, g, b = c[..., :3].reshape(-1, 3).mean(0)
            if c[..., 3].mean() < 128 or r + g + b < 9:
                l += " "
            elif r + g + b > 330:
                l += "#" if borda(im, x, y) else "+"
            else:
                l += "~" if r > 85 and r > b * 2.2 else ":" if r > b * 1.25 else "."
        linhas.append(l)
    return linhas


def borda(im, x, y):
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, 1), (1, -1), (-1, -1)):
        u, v = x + dx, y + dy
        if not (0 <= u < 40 and 0 <= v < 32) or im[v * 65 + 32, u * 65 + 32, 3] < 128 or im[v * 65 + 20:v * 65 + 45, u * 65 + 20:u * 65 + 45, :3].mean() < 3:
            return True
    return False


def main():
    if "--mapa" in sys.argv:
        print("\n".join(mapa()))
        return
    a, d = arenas(), adornos()
    print(a.size, d.size)
    if len(sys.argv) > 1:
        P = Image.new("RGBA", (1000, 1190), (60, 58, 70, 255))
        P.paste(a.resize((512, 352), 0).resize((1024 * 5 // 8, 704), 0), (0, 0))
        P.alpha_composite(d.resize((d.width * 2, d.height * 2), 0), (660, 0))
        P.paste(a, (0, 720))
        P.save(sys.argv[1])


if __name__ == "__main__":
    main()
