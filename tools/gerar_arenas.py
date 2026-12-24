"""Cenários das arenas (um por chefe, mais o campo inicial) e efeitos, no padrão do jogo.

Uso: python tools/gerar_arenas.py [previa.png]   (--mapa só imprime o mapa ARENA_MAPA do game.js)
Gera assets/exp/arenas.png    linha = tema; colunas: 0-5 chão, 6-8 remendo, 9-11 caminho, 12-13 margem, 14-15 muro (32x32)
     assets/exp/adornos.png   linha = tema; 3 enfeites por tema (52x52, apoiados embaixo)
     assets/sprites/efeitos.png  0-3 nuvem de explosão (clara: o jogo tinge), 4-6 fogo, 7-8 gelo (32x32)
As fontes vêm de assets/fontes/dcss (copiadas por tools/icones_dcss.py, que confere a licença).
"""
import pathlib
import sys

import numpy as np
from PIL import Image

import icones_dcss as dcss
from gerar_cenario import centra
from padronizar_sprites import contorno, redimensiona

RAIZ = pathlib.Path(__file__).resolve().parent.parent
FL, WL, ST, TR = "d/floor/", "d/wall/", "d/statues/", "d/trees/"


def serie(base, *ns):
    return [base + str(n) for n in ns]


# tema: chão (6), remendo (3), caminho (3), margem (2), muro (2), enfeites (3), brilho do chão, saturação
TEMAS = [
    # 0 Campos Sombrios
    (["g/grama"] * 6, ["g/terra"] * 3, ["g/pedra"] * 3, ["g/lava"] * 2, ["g/borda"] * 2, [ST + "crumbled_column_1", TR + "tree1_red", ST + "crumbled_column_4"], 0, 1),
    # 1 Sentinela de Ferro Oxidado
    (serie(FL + "rect_gray", 0, 1, 2, 3, 0, 1), serie(FL + "etched", 0, 2, 4), serie(FL + "pebble_brown", 0, 3, 6), serie(FL + "labyrinth", 0, 2), serie(WL + "lab-metal", 0, 2),
     ["d/vaults/statue_iron_golem", ST + "statue_sword", ST + "crumbled_column_3"], 44, 0.8),
    # 2 Mãe das Marés Cinzentas
    (serie(FL + "crystal_floor", 0, 1, 2, 0, 1, 3), serie(FL + "green_bones0", 1, 3, 5), serie(FL + "sand", 1, 2, 5), ["d/water/deep_water", "d/water/deep_water2"], serie(WL + "shoals_wall", 1, 3),
     [ST + "statue_mermaid", "d/blue_fountain", ST + "statue_snail"], 44, 0.6),
    # 3 Eco Sem Rosto
    (serie(FL + "marble_floor", 1, 2, 3, 4, 5, 6), serie(FL + "tomb", 0, 1, 2), serie(FL + "white_marble", 0, 2, 5), ["d/water/ink_full"] * 2, serie(WL + "marble_wall", 1, 4),
     [ST + "statue_wraith", ST + "crumbled_column_1", ST + "statue_twins"], 40, 0.55),
    # 4 Titã de Vidro Quebrado
    (serie(FL + "frozen", 0, 1, 3, 4, 5, 6), serie(FL + "ice", 0, 1, 2), serie(FL + "crystal_floor", 3, 4, 5), serie(FL + "ice", 2, 3), [WL + "crystal_wall_lightblue", WL + "crystal_wall_lightcyan"],
     [ST + "statue_orb@7CC4E8", ST + "statue_triangle@9BE3FF", ST + "crumbled_column_2@8FB8D8"], 50, 0.6),
    # 5 Rei-Corvo das Tempestades
    (serie(FL + "black_cobalt0", 1, 2, 3, 4, 5, 6), serie(FL + "mesh", 0, 1, 2), serie(FL + "tomb", 0, 1, 3), serie(FL + "black_cobalt", 10, 12), serie(WL + "cobalt_stone0", 1, 3),
     [ST + "statue_tengu", ST + "statue_angel", ST + "crumbled_column_3"], 40, 0.7),
    # 6 Ceifeiro das Estações Perdidas
    (serie(FL + "lair", 0, 1, 2, 3, 4, 5), serie(FL + "moss", 0, 1, 2), serie(FL + "limestone", 0, 3, 5), serie(FL + "swamp", 0, 2), serie(WL + "brick_brown-vines", 1, 3),
     [TR + "tree1_yellow", TR + "tree2_red", TR + "mangrove2"], 42, 0.65),
    # 7 Arauto das Brasas Eternas
    (serie(FL + "volcanic_floor", 0, 1, 2, 3, 4, 5), serie(FL + "floor_nerves", 0, 2, 4), serie(FL + "cobble_blood", 1, 6, 10), ["g/lava"] * 2, serie(WL + "hell0", 1, 4),
     [ST + "statue_cerebov", ST + "statue_iron", ST + "orcish_idol"], 40, 0.6),
    # 8 Colosso de Sal e Ossos
    (serie(FL + "sandstone_floor", 0, 1, 2, 3, 5, 7), serie(FL + "mud", 0, 1, 2), serie(FL + "sand", 1, 5, 7), ["d/water/liquefaction1", "d/water/liquefaction2"], serie(WL + "catacombs", 0, 3),
     ["d/vaults/sarcophagus_sealed", ST + "statue_orb_guardian", ST + "crumbled_column_5"], 56, 0.35),
    # 9 Senhor do Vazio Dourado
    (serie(FL + "crypt_domino_", "1a", "2a", "3a", "4a", "5a", "6a"), serie(FL + "orc", 0, 4, 6), serie(FL + "limestone", 0, 1, 7), ["d/water/ink_full"] * 2, serie(WL + "sandstone_wall", 0, 4),
     ["d/vaults/golden_statue_1", "d/vaults/golden_statue_2", ST + "crumbled_column_1@D9A441"], 38, 0.7),
    # 10 Coração Coroado de Estrelas Mortas
    (serie(FL + "demonic_red", 1, 2, 4, 5, 1, 2), serie(FL + "cage", 0, 2, 4), serie(FL + "tomb", 0, 1, 3), ["d/water/ink_full"] * 2, serie(WL + "hell0", 7, 9),
     [ST + "statue_demonic_bust", ST + "statue_hydra", ST + "statue_dragon"], 40, 0.55),
]
# brilho médio de cada função no chão: 0 chão (vem do tema), depois remendo, caminho, margem e muro
ALVO = {"remendo": 1.18, "caminho": 92, "margem": 62, "muro": 78}
FX = ["e/effect/cloud_fire0", "e/effect/cloud_fire1", "e/effect/cloud_fire2", "e/effect/cloud_grey_smoke",
      "e/effect/flame0", "e/effect/flame1", "e/effect/flame2", "e/effect/frost0", "e/effect/frost1"]


def fontes():
    """Tudo que este gerador lê do Dungeon Crawl."""
    return {dcss.arquivo(s) for t in TEMAS for l in t[:6] for s in l if s[0] != "g"} | set(FX)


def abre(spec):
    return Image.open(dcss.FONTES / f"{spec}.png").convert("RGBA")


def ladrilho(spec, sat, alvo, var):
    f = np.array(abre(spec))[:32, :32, :3].astype(float)
    cinza = f @ [0.3, 0.59, 0.11]
    m = max(cinza.mean(), 1)
    f = cinza[..., None] + (f - cinza[..., None]) * sat
    if alvo:
        # aproxima do brilho pedido e segura o contraste, para o chão não brigar com os monstros
        f = alvo + (f * alvo / m - alvo) * min(1, var / max(cinza.std() * alvo / m, 1))
    return Image.fromarray(np.dstack([f.clip(0, 255), np.full((32, 32), 255)]).astype(np.uint8))


def do_jogo():
    """Ladrilhos que o jogo já tinha, reduzidos de 65 para 32 pixels."""
    im = Image.open(RAIZ / "assets/exp/exp-ground.png").convert("RGBA")
    pega = lambda x, y: im.crop((x * 65, y * 65, x * 65 + 65, y * 65 + 65)).resize((32, 32), Image.Resampling.BOX)
    return {"grama": [(25, 16), (26, 17), (10, 13), (8, 9), (6, 12), (7, 15)], "terra": [(12, 6), (14, 5), (24, 6)],
            "pedra": [(18, 15), (19, 16), (20, 17)], "lava": [(18, 1), (19, 1)], "borda": [(19, 0), (20, 0)]}, pega


def arenas():
    folha = Image.new("RGBA", (32 * 16, 32 * len(TEMAS)))
    pos, pega = do_jogo()
    for y, (chao, rem, cam, mar, mur, _, luz, sat) in enumerate(TEMAS):
        x = 0
        for nome, lista in (("chao", chao), ("remendo", rem), ("caminho", cam), ("margem", mar), ("muro", mur)):
            for i, spec in enumerate(lista):
                if spec[0] == "g":
                    q = pega(*pos[spec[2:]][i % len(pos[spec[2:]])])
                else:
                    alvo = luz if nome == "chao" else luz * ALVO[nome] if nome == "remendo" else ALVO[nome]
                    vazio = "ink" in spec
                    q = ladrilho(spec, 0.5 if vazio else sat if nome != "margem" else 0.85, 24 if vazio else alvo, 9 if nome == "chao" else 13 if nome == "remendo" else 24)
                folha.paste(q, (x * 32, y * 32))
                x += 1
    folha.convert("RGB").quantize(256, dither=Image.Dither.NONE).save(RAIZ / "assets/exp/arenas.png", optimize=True)
    return folha


def adornos():
    folha = Image.new("RGBA", (52 * 3, 52 * len(TEMAS)))
    for y, t in enumerate(TEMAS):
        for x, spec in enumerate(t[5]):
            a = dcss.tinge(dcss.limpa(abre(dcss.arquivo(spec))), spec)
            a = contorno(redimensiona(a, 1.5))
            folha.paste(Image.fromarray(centra(a, 52, 52)), (x * 52, y * 52))
    folha.save(RAIZ / "assets/exp/adornos.png", optimize=True)
    return folha


def efeitos():
    folha = Image.new("RGBA", (32 * len(FX), 32))
    for i, spec in enumerate(FX):
        a = np.array(abre(spec))
        a[a[..., 3] < 100] = 0
        a[a[..., 3] > 0, 3] = 255
        if i < 4:
            v = a[..., :3].astype(float).max(-1)
            v = 120 + 135 * (v / v.max()) ** 1.4
            a[..., :3] = np.where(a[..., 3:] > 0, v[..., None], 0)
        folha.paste(Image.fromarray(a), (i * 32, 0))
    folha.save(RAIZ / "assets/sprites/efeitos.png", optimize=True)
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
    a, d, e = arenas(), adornos(), efeitos()
    print(a.size, d.size, e.size)
    if len(sys.argv) > 1:
        P = Image.new("RGBA", (1000, 1190), (60, 58, 70, 255))
        P.paste(a.resize((512, 352), 0).resize((1024 * 5 // 8, 704), 0), (0, 0))
        P.alpha_composite(d.resize((d.width * 2, d.height * 2), 0), (660, 0))
        P.alpha_composite(e.resize((e.width * 2, 64), 0), (0, 1100))
        P.paste(a, (0, 720))
        P.save(sys.argv[1])


if __name__ == "__main__":
    main()
