"""Heróis (22 classes, 2 gêneros) e moradores do Vale, com as unidades do Battle for Wesnoth (https://www.wesnoth.org, GPL v2 ou posterior).

Nada é desenhado aqui: cada quadro é um arquivo pronto do Wesnoth. O gerador só tira a sombra que vem no desenho (o jogo já faz a
dele), troca o magenta, que no Wesnoth é a "cor do time", pela cor da classe, e alinha todos pelos pés. O Wesnoth não tem caminhada
para estas unidades: `anda` balança as pernas do quadro parado a partir do quadril (medidas em PERNAS), sem mexer na arma. O Cavaleiro Real
galopa com as patas do cavaleiro comum, que tem o mesmo cavalo e o galope completo. Todos olham para a direita, como os NPCs e os monstros; o jogo espelha.

Uso: python tools/gerar_herois.py [--de CLONE_DO_WESNOTH] [previa.png]
     --de copia do clone para assets/fontes/wesnoth o que faltar
Gera assets/hero/<classe>-<m|f>.png   duas linhas de quadros LADO_W x LADO_H (de frente e de costas): 2 parado, 8 andando e o golpe
     assets/hero/moradores.png        uma linha por morador do Vale e, no fim, a Mestra das Classes; 2 quadros
e escreve HERO_GOLPE (quadros do golpe de cada herói) no game.js. 1 pixel do desenho = 2 do mundo.
"""
import pathlib
import re
import shutil
import sys

import numpy as np
from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parent.parent
FONTE = RAIZ / "assets/fontes/wesnoth"
CLONE = pathlib.Path(sys.argv[sys.argv.index("--de") + 1]) if "--de" in sys.argv else None
LADO_W, LADO_H, PE = 96, 80, 72  # PE: linha do chão no quadro
HTTT, SUL, TDG, U = (f"data/{p}/images/units/" for p in ("campaigns/Heir_To_The_Throne", "campaigns/The_South_Guard", "campaigns/The_Deceivers_Gambit", "core"))

# A rampa de magentas que o Wesnoth troca pela cor do time (data/core/team-colors.cfg)
MAGENTA = [int(c, 16) for c in "F49AC1 3F0016 55002A 690039 7B0045 8C0051 9E005D B10069 C30074 D6007F EC008C EE3D96 EF5BA1 F172AC F287B6 F4ADCD F6C1D9 F8D4E4 FDE9F1".split()]
# cor média, mais clara e mais escura
VERMELHO, ROXO, AZUL, OURO, VERDE, VINHO, CEU, CINZA, LARANJA = (
    ((186, 40, 36), (255, 196, 170), (40, 6, 12)), ((112, 62, 168), (222, 196, 255), (24, 8, 44)), ((46, 98, 196), (196, 228, 255), (8, 18, 60)),
    ((214, 158, 44), (255, 240, 186), (66, 34, 8)), ((62, 142, 66), (206, 244, 176), (8, 36, 22)), ((140, 34, 54), (246, 184, 178), (36, 6, 18)),
    ((66, 150, 190), (214, 246, 255), (10, 38, 62)), ((96, 98, 112), (214, 216, 226), (22, 22, 30)), ((214, 92, 28), (255, 224, 160), (56, 14, 6)))

# herói: (arquivo base, cor da classe, quadros do golpe). Cada classe usa um nível diferente da mesma linha de unidades do Wesnoth:
# as iniciais vestem as unidades mais simples; as terceiras classes, as mais fortes.
ARCO = [f"-attack{i}" for i in range(1, 5)]
HEROIS = {
    # o Noviço, de onde todos partem
    "novice-m": (U + "human-outlaws/footpad", CEU, [f"-melee-{i}" for i in range(1, 5)]),
    "novice-f": (U + "human-outlaws/footpad+female", CEU, [f"-melee-{i}" for i in range(1, 5)]),
    # iniciais
    "vanguard-m": (U + "human-loyalists/sergeant", VERMELHO, [f"-attack-sword-{i}" for i in range(1, 5)]),
    "vanguard-f": (HTTT + "lisar/human-princess", VERMELHO, [f"-attack-{i}" for i in range(1, 7)]),
    "reaper-m": (U + "undead-necromancers/dark-sorcerer", ROXO, ["-attack-staff-1", "-attack-staff-2", "-magic-2"]),
    "reaper-f": (U + "undead-necromancers/dark-sorcerer+female", ROXO, ["-attack-staff-1", "-attack-staff-2", "-magic-2"]),
    "arcanist-m": (U + "human-magi/mage", AZUL, ["-attack-staff1", "-attack-staff2", "-attack-magic2", "-attack-magic1"]),
    "arcanist-f": (U + "human-magi/mage+female", AZUL, ["-attack-staff1", "-attack-staff2", "-attack-magic2", "-attack-magic1"]),
    # segundas
    "paladin-m": (U + "human-loyalists/halberdier", AZUL, ["-pierce-se-1", "-pierce-se-2", "-pierce-se-1"]),
    "paladin-f": (HTTT + "lisar/human-battleprincess", AZUL, [f"-attack-{i}" for i in range(2, 9)]),
    "templar-m": (U + "human-loyalists/lieutenant", OURO, [f"-attack-sword-{i}" for i in range(1, 4)]),
    "templar-f": (U + "human-magi/white-mage+female", OURO, [f"-melee-{i}" for i in range(1, 7)]),
    "hunter-m": (U + "human-outlaws/ranger", VINHO, [f"-sword-attack{i}" for i in range(1, 5)]),
    "hunter-f": (U + "elves-wood/ranger+female", VINHO, ["-sword-1", "-sword-2", "-sword-3", "-sword"]),
    "necromancer-m": (U + "undead-necromancers/necromancer", VERDE, ["-attack-staff-1", "-attack-staff-2", "-magic-1"]),
    "necromancer-f": (U + "undead-necromancers/necromancer+female", VERDE, ["-attack-staff-1", "-attack-staff-2", "-magic-1"]),
    "druid-m": (U + "human-magi/elder-mage", VERDE, ["-melee1", "-melee2", "-ranged2", "-ranged3"]),
    "druid-f": (U + "elves-wood/sorceress", VERDE, ["-melee-attack-1", "-melee-attack-2", "-melee-attack-3", "-melee-attack-1"]),
    "elementalist-m": (U + "human-magi/red-mage", LARANJA, ["-attack-staff-1", "-attack-staff-2", "-attack-magic-2", "-attack-magic-1"]),
    "elementalist-f": (U + "human-magi/red-mage+female", LARANJA, ["-attack-staff-1", "-attack-staff-2", "-attack-magic-2", "-attack-magic-1"]),
    # linhagens que se abrem terminando o Vale (arco) e o Castelo (florete), da 1ª à 3ª classe
    "archer-m": (U + "elves-wood/archer-bow", CEU, ARCO),
    "archer-f": (U + "elves-wood/archer+female-bow", CEU, ARCO),
    "marksman-m": (U + "elves-wood/marksman-bow", LARANJA, ARCO),
    "marksman-f": (U + "elves-wood/marksman+female-bow", LARANJA, ARCO),
    "sharpshooter-m": (U + "elves-wood/sharpshooter-bow", OURO, [*ARCO, "-attack5"]),
    "sharpshooter-f": (U + "elves-wood/sharpshooter+female-bow", OURO, [*ARCO, "-attack5"]),
    "fencer-m": (U + "human-loyalists/fencer", AZUL, [f"-attack-{i}" for i in (2, 5, 6, 7, 8)]),
    "fencer-f": (U + "human-outlaws/thief+female", AZUL, ["-defend-2-1", "-attack", "-attack", "-defend-2-1"]),
    "duelist-m": (U + "human-loyalists/duelist", VERMELHO, ["", "-attack", "-attack", ""]),
    "duelist-f": (U + "elves-wood/hero", VERMELHO, [f"-melee-{i}" for i in range(1, 5)]),
    "swordmaster-m": (U + "human-loyalists/master-at-arms", VINHO, ["-melee-1-1", "-melee-1-2", "-melee-1-3", "-melee-2-2", "-melee-2-3"]),
    "swordmaster-f": (U + "elves-wood/champion", VINHO, [f"-attack-{i}" for i in range(1, 7)]),
    # terceiras
    "royal-m": (U + "human-loyalists/grand-knight/grand-knight", AZUL, [f"-se-attack{i}" for i in "2 4 5 6 7 8".split()]),
    "royal-f": (TDG + "garard/garard", AZUL, [f"-lance{i}" for i in "2 4 5 6 7 8".split()]),
    "marshal-m": (U + "human-loyalists/marshal", OURO, [f"-attack-sword{i}" for i in range(1, 6)]),
    "marshal-f": (U + "human-magi/white-cleric+female", OURO, [f"-mace-{i}" for i in range(1, 5)]),
    "executioner-m": (U + "human-outlaws/assassin", VINHO, ["-melee-1-1", "-melee-1-2", "-melee-2-1", "-melee-2-2"]),
    "executioner-f": (U + "human-outlaws/assassin+female", VINHO, ["-melee-1-1", "-melee-1-2", "-melee-2-1", "-melee-2-2"]),
    "deathlord-m": (U + "undead-necromancers/ancient-lich", ROXO, ["-melee-1", "-melee-2", "-magic-2"]),
    "deathlord-f": (HTTT + "vampire-lady/undead-vampirelady", ROXO, ["-bite-1", "-bite-2", "-bite-3", "-bite-4"]),
    "archdruid-m": (U + "elves-wood/high-lord-magic", VERDE, ["", "-1", "-1", ""]),
    "archdruid-f": (U + "elves-wood/enchantress", VERDE, [f"-melee-{i}" for i in range(1, 7)]),
    "archmage-m": (U + "human-magi/great-mage", AZUL, ["-attack-staff-1", "-attack-staff-2", "-attack-magic-2", "-attack-magic-1"]),
    "archmage-f": (U + "human-magi/great-mage+female", AZUL, ["-attack-staff-1", "-attack-staff-2", "-attack-magic-2", "-attack-magic-1"]),
}
# Montados: quadro maior. O galope usa as patas de horseman-se-run1..8; aqui, quanto o cavalo sai do chão em cada quadro.
MONTADO = (160, 112, 100)
CAVALO, SALTO = U + "human-loyalists/horseman/horseman-se-run", (0, 1, 3, 3, 2, 0, 0, 0)
# Caminhada, em pontos do quadro final: linha do quadril, começo e fim da área das pernas, meio do pé esquerdo e do direito.
# O que está fora da área (arma, cajado, escudo) fica preso ao corpo; a espada do Vanguarda, que cruza as pernas, está em ESPADA.
PERNAS = {
    "novice-m": (57, 39, 62, 42, 57), "novice-f": (57, 39, 62, 42, 57),
    "vanguard-m": (60, 39, 64, 41, 60), "vanguard-f": (60, 38, 64, 41, 60), "reaper-m": (54, 43, 63, 47, 59), "reaper-f": (54, 43, 63, 47, 59),
    "arcanist-m": (57, 37, 60, 41, 56), "arcanist-f": (57, 37, 60, 41, 56), "paladin-m": (59, 39, 67, 41, 62), "paladin-f": (58, 35, 63, 38, 60),
    "templar-m": (60, 36, 64, 39, 60), "templar-f": (60, 36, 57, 40, 53), "hunter-m": (58, 37, 59, 43, 57), "hunter-f": (60, 37, 63, 41, 59),
    "necromancer-m": (50, 26, 61, 42, 56), "necromancer-f": (50, 26, 61, 42, 56), "druid-m": (58, 34, 64, 44, 60), "druid-f": (58, 36, 50, 39, 46),
    "elementalist-m": (60, 41, 62, 45, 58), "elementalist-f": (60, 41, 62, 45, 58), "marshal-m": (61, 37, 63, 40, 58), "marshal-f": (55, 38, 61, 41, 57),
    "executioner-m": (51, 36, 60, 40, 56), "executioner-f": (51, 36, 60, 40, 56), "deathlord-m": (53, 41, 61, 46, 57), "deathlord-f": (56, 48, 66, 53, 62),
    "archdruid-m": (53, 34, 63, 40, 58), "archdruid-f": (54, 43, 63, 49, 57), "archmage-m": (57, 23, 59, 41, 54), "archmage-f": (51, 32, 57, 35, 51),
    "archer-m": (57, 35, 60, 40, 56), "archer-f": (58, 35, 59, 40, 55), "marksman-m": (60, 33, 61, 38, 57), "marksman-f": (60, 33, 60, 38, 56),
    "sharpshooter-m": (60, 34, 62, 39, 57), "sharpshooter-f": (60, 34, 62, 39, 57), "fencer-m": (58, 36, 60, 41, 55), "fencer-f": (57, 36, 60, 41, 55),
    "duelist-m": (58, 37, 59, 42, 55), "duelist-f": (58, 30, 67, 35, 62), "swordmaster-m": (60, 36, 59, 41, 54), "swordmaster-f": (60, 35, 62, 40, 57),
    "paladin-m-costas": (59, 33, 66, 38, 59),
}
ESPADA = {"templar-m": (60, 35.5, -0.1, 3, 66), "marksman-m": (60, 61, -0.2, 3, 65), "marksman-f": (60, 60, -0.2, 3, 65),
          "sharpshooter-m": (60, 61, -1, 3, 69), "sharpshooter-f": (60, 61, -1, 3, 69)}  # linha, x do meio nela, quanto anda por linha, meia largura e última linha
# A ponta da espada entrava na conta do meio dos pés: quanto o corpo volta para o centro
CENTRO = {"duelist-m": 8}
# Moradores do Vale, na ordem de MORADORES em src/game/game.js; os lagartos ficam azuis como o kobold da cidade
MORADORES = {
    "eremita": (HTTT + "delfador/delfador", ROXO), "mercador": (TDG + "saurian-juvenile/juvenile_backpack", OURO), "cavaleiro": (SUL + "infantry-lieutenant", VERMELHO),
    "viking": (U + "dwarves/lord", VERMELHO), "kira": (U + "saurians/augur/augur", VINHO), "pim": (TDG + "saurian-juvenile/juvenile", CEU),
    "boticaria": (HTTT + "alchemist/alchemist", VERDE), "jardineiro": (U + "human-peasants/peasant", VERDE), "ferreiro": (U + "dwarves/runesmith", CINZA),
    "coveiro": (U + "undead-necromancers/adept", CINZA),
    # da cidade: a Mestra das Classes
    "mestra": (U + "human-magi/silver-mage+female", ROXO),
}
# O cajado do Ceifador vira foice: a lâmina é a do Dungeon Crawl (CC0), presa no lugar da caveira do cajado. Em cada quadro: (x, y) da
# ponta do cajado, para onde a lâmina aponta e os retângulos (x0, y0, x1, y1) da caveira e das fitas que saem
FOICE = {
    "deathlord-m": {"": (39, 30, "esq", (30, 18, 43, 29), (30, 28, 36, 43)), "-melee-1": (40, 25, "esq", (32, 14, 44, 24), (25, 23, 36, 36)),
                    "-melee-2": (42, 25, "esq", (35, 14, 47, 24), (26, 22, 39, 34)), "-magic-2": (38, 28, "esq", (30, 15, 42, 27), (30, 26, 35, 41))},
    "necromancer": {"": (72, 36, "dir", (66, 17, 84, 36)), "-attack-staff-1": (62, 27, "dir", (51, 13, 69, 21), (59, 20, 69, 27)),
                    "-attack-staff-2": (79, 54, "baixo", (73, 46, 92, 61)), "-magic-1": (70, 28, "dir", (60, 10, 79, 28))},
    "reaper": {"": (71, 37, "dir", (66, 21, 79, 37)), "-attack-staff-1": (64, 31, "dir", (57, 18, 69, 31)),
               "-attack-staff-2": (77, 55, "baixo", (74, 52, 92, 65)), "-magic-2": (69, 35, "dir", (63, 18, 77, 35))},
}
# De costas. O Wesnoth só tem as costas do cavaleiro e do alabardeiro; nos outros, a silhueta é a mesma e o que muda é o que ela mostra:
# o rosto dá lugar à nuca (cabelo, capuz ou elmo) e o peito, à capa ou às costas do manto. Tudo com as cores do próprio desenho.
# (retângulo da nuca, cor dela, capa: x e y de cima, meia largura, x e y de baixo, meia largura, cor da capa). Cor = rampa ou retângulo de onde tirar os tons.
MUSGO, OLIVA, COURO, PARDO = ((74, 92, 80), (150, 166, 146), (12, 16, 16)), ((112, 108, 62), (178, 170, 112), (26, 24, 14)), ((122, 82, 48), (200, 152, 104), (34, 18, 12)), ((104, 94, 74), (172, 160, 130), (24, 20, 16))
COSTAS = {
    "novice-m": ((41, 31, 58, 46), (44, 32, 54, 38), (49, 45, 8, 49, 58, 9), COURO), "novice-f": ((41, 32, 58, 46), CEU, (49, 45, 8, 49, 58, 9), COURO),
    "vanguard-m": ((43, 32, 57, 42), (42, 34, 46, 40), (49, 40, 9, 49, 63, 12), VERMELHO), "vanguard-f": ((43, 28, 59, 44), (44, 30, 49, 42), (49, 41, 9, 48, 63, 13), VERMELHO),
    "reaper-m": ((45, 28, 61, 44), (46, 30, 56, 36), (53, 42, 10, 52, 66, 12), MUSGO), "reaper-f": ((45, 28, 61, 44), (46, 30, 56, 36), (53, 42, 10, 52, 66, 12), MUSGO),
    "arcanist-m": ((42, 32, 57, 47), (42, 34, 48, 42), (49, 46, 9, 49, 67, 10), COURO), "arcanist-f": ((42, 31, 57, 46), (44, 33, 52, 38), (49, 46, 9, 49, 67, 10), COURO),
    "paladin-f": ((42, 27, 59, 43), (43, 30, 47, 40), (48, 41, 10, 47, 64, 14), AZUL),
    "templar-m": ((44, 32, 56, 42), (43, 28, 52, 33), (50, 41, 9, 50, 62, 12), OURO), "templar-f": ((38, 31, 55, 47), (40, 31, 48, 37), (46, 45, 9, 46, 67, 9), (38, 56, 48, 64)),
    "hunter-m": ((43, 25, 59, 43), (45, 26, 56, 31), (49, 41, 9, 48, 67, 11), OLIVA), "hunter-f": ((42, 34, 59, 46), (44, 36, 47, 43), (49, 43, 9, 48, 64, 12), MUSGO),
    "necromancer-m": ((44, 21, 62, 39), (46, 23, 56, 29), (53, 37, 11, 50, 65, 14), MUSGO), "necromancer-f": ((44, 21, 62, 39), (46, 23, 56, 29), (53, 37, 11, 50, 65, 14), MUSGO),
    "druid-m": ((43, 28, 58, 43), (43, 32, 46, 40), (49, 41, 10, 49, 68, 12), (42, 60, 56, 68)), "druid-f": ((36, 27, 52, 44), (38, 29, 46, 34), (43, 43, 8, 44, 62, 10), VERDE),
    "archer-m": ((42, 29, 56, 44), (46, 30, 53, 35), (49, 43, 8, 48, 57, 9), CEU), "archer-f": ((42, 29, 55, 44), (46, 30, 53, 35), (48, 43, 8, 48, 57, 9), CEU),
    "marksman-m": ((39, 28, 56, 45), (43, 29, 52, 34), (47, 43, 9, 46, 64, 12), LARANJA), "marksman-f": ((38, 28, 55, 45), (42, 29, 51, 34), (46, 43, 9, 45, 64, 12), LARANJA),
    "sharpshooter-m": ((39, 28, 57, 46), (43, 31, 52, 35), (48, 44, 9, 47, 66, 12), OURO), "sharpshooter-f": ((39, 28, 57, 46), (43, 31, 52, 35), (48, 44, 9, 47, 66, 12), OURO),
    "fencer-m": ((35, 30, 55, 47), (39, 32, 51, 37), (46, 46, 8, 46, 62, 11), AZUL), "fencer-f": ((36, 30, 55, 47), (41, 31, 51, 37), (46, 45, 8, 46, 58, 9), AZUL),
    "duelist-m": ((40, 31, 55, 46), (42, 31, 52, 35), (47, 44, 9, 48, 61, 11), VERMELHO), "duelist-f": ((38, 28, 56, 44), (43, 29, 52, 33), (48, 42, 9, 48, 64, 13), VERMELHO),
    "swordmaster-m": ((40, 34, 56, 48), COURO, (49, 46, 9, 48, 63, 11), VINHO), "swordmaster-f": ((39, 27, 56, 45), (43, 28, 52, 31), (48, 43, 10, 48, 65, 14), VINHO),
    "elementalist-m": ((42, 30, 59, 45), (45, 31, 54, 36), (50, 44, 10, 49, 67, 11), COURO), "elementalist-f": ((41, 30, 59, 45), (44, 31, 54, 36), (50, 44, 10, 49, 67, 11), COURO),
    "marshal-m": ((42, 26, 56, 40), (44, 26, 53, 32), (49, 39, 9, 49, 62, 12), OURO), "marshal-f": ((41, 26, 58, 43), (42, 30, 46, 38), (49, 41, 10, 49, 66, 11), (42, 56, 47, 63)),
    "executioner-m": ((42, 37, 56, 43), (44, 31, 52, 33), (48, 41, 8, 48, 58, 9), VINHO), "executioner-f": ((42, 37, 56, 43), (44, 31, 52, 33), (48, 41, 8, 48, 58, 9), VINHO),
    "deathlord-m": ((44, 29, 58, 42), ROXO, (50, 41, 10, 50, 66, 11), ROXO), "deathlord-f": ((49, 29, 66, 47), (50, 32, 55, 42), (58, 46, 7, 57, 68, 10), ROXO),
    "archdruid-m": ((41, 28, 58, 42), (43, 31, 47, 39), (49, 40, 11, 48, 66, 14), VERDE), "archdruid-f": ((43, 26, 62, 43), (45, 28, 50, 38), (53, 42, 8, 53, 60, 10), VERDE),
    "archmage-m": ((39, 26, 55, 42), AZUL, (47, 41, 11, 46, 67, 13), PARDO), "archmage-f": ((37, 25, 54, 41), (38, 26, 50, 31), (45, 40, 9, 45, 67, 11), PARDO),
}
AZULADOS = ("mercador", "kira", "pim")


USADOS = set()


def abre(rel):
    a = FONTE / f"{rel}.png"
    USADOS.add(a)
    if not a.exists() and CLONE:
        a.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(CLONE / f"{rel}.png", a)
    return np.array(Image.open(a).convert("RGBA"))


def sem_sombra(a):
    """A sombra do Wesnoth é escura e meio transparente; o rastro branco das lâminas também é transparente, mas claro."""
    a = a.copy()
    a[(a[..., 3] < 250) & (a[..., :3].max(-1) < 90)] = 0
    a[a[..., 3] < 60] = 0
    return a


def time(a, cor):
    """A mesma conta do Wesnoth: acima da média a cor vai para a clara; abaixo, para a escura."""
    meio, claro, escuro = (np.array(c, float) for c in cor)
    rgb = lambda c: np.array([c >> 16, c >> 8 & 255, c & 255])
    media = rgb(MAGENTA[0]).sum() // 3
    s = a.copy()
    for c in MAGENTA:
        v = rgb(c).sum() // 3
        k = v / media if v <= media else (255 - v) / (255 - media)
        s[(a[..., :3] == rgb(c)).all(-1) & (a[..., 3] > 0), :3] = np.clip(k * meio + (1 - k) * (escuro if v <= media else claro), 0, 255).round()
    return s


def azula(a):
    """Verde de lagarto -> azul de kobold: troca os canais verde e azul onde o verde manda."""
    s, (r, g, b) = a.copy(), (a[..., i].astype(int) for i in range(3))
    m = (g > r + 12) & (g > b + 12)
    s[m] = np.stack([r * 0.45, b * 0.5 + g * 0.45, g, a[..., 3]], -1)[m].clip(0, 255).astype(np.uint8)
    return s


def centro(a):
    """(x do corpo, y do chão) do quadro parado: o meio dos pés."""
    m = a[..., 3] > 200
    pe = np.nonzero(m.any(1))[0].max()
    xs = np.nonzero(m[pe - 9:pe + 1].any(0))[0]
    return (xs.min() + xs.max() + 1) // 2, pe + 1


def quadro(a, cx, cy, tam=(LADO_W, LADO_H, PE)):
    """Põe o desenho no quadro final, com o meio dos pés em (largura / 2, linha do chão). Quadros mais largos do Wesnoth crescem pelos dois lados."""
    w, h, pe = tam
    s = np.zeros((h, w, 4), np.uint8)
    y, x = pe - cy, w // 2 - cx
    ys, xs = np.nonzero(a[..., 3])
    assert ys.min() + y >= 0 and ys.max() + y < h and xs.min() + x >= 0 and xs.max() + x < w, "o desenho não coube no quadro"
    s[ys + y, xs + x] = a[ys, xs]
    return s


def foice(q, x, y, lado, *apaga):
    a = np.array(Image.open(RAIZ / "assets/fontes/dcss/n/weapon/scythe2.png").convert("RGBA"))[:14, :26]
    a[a[..., 3] < 250] = 0
    a = a if lado == "esq" else np.rot90(a[:, ::-1], -1) if lado == "baixo" else a[:, ::-1]
    ys, xs = np.nonzero(a[..., 3])
    a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    h, w = a.shape[:2]
    for x0, y0, x1, y1 in apaga:
        q[y0:y1, x0:x1] = 0
    x, y = {"baixo": (x + 6 - w, y - 3), "dir": (x - 3, y - h + 3), "esq": (x + 3 - w, y - h + 3)}[lado]
    alvo = q[y:y + h, x:x + w]
    a = a[:alvo.shape[0], :alvo.shape[1]]
    alvo[a[..., 3] > 0] = a[a[..., 3] > 0]
    return q


def respira(q):
    """Segundo quadro parado: da cintura para cima, tudo desce 1 pixel."""
    s = q.copy()
    s[1:PE - 14] = q[:PE - 15]
    s[0] = 0
    return s


def ilhas(m):
    """Grupos de pontos ligados (também na diagonal)."""
    falta = {(int(y), int(x)) for y, x in zip(*np.nonzero(m))}
    while falta:
        grupo, fila = [], [falta.pop()]
        while fila:
            y, x = fila.pop()
            grupo.append((y, x))
            for v in [(y + a, x + b) for a in (-1, 0, 1) for b in (-1, 0, 1)]:
                if v in falta:
                    falta.remove(v)
                    fila.append(v)
        yield grupo


def anda(q, nome):
    """Os 8 quadros da caminhada. Cada ponto da área das pernas vai para o lado conforme a distância do quadril e o pé mais perto; o pé que
    avança sai do chão. No meio das pernas o deslocamento muda aos poucos, então nada rasga nem fica com linha de corte."""
    quadril, x0, x1, pe_e, pe_d = PERNAS[nome]
    ys, xs = np.mgrid[0:LADO_H, 0:LADO_W]
    area = (ys >= quadril) & (xs >= x0) & (xs < x1)
    if nome in ESPADA:
        l, x, k, m, fim = ESPADA[nome]
        area &= ~((abs(xs - (x + (ys - l) * k)) < m) & (ys <= fim))
    # sobra pequena do contorno, sem ligação com o corpo, vai junto com a perna
    for ilha in ilhas((q[..., 3] > 0) & ~area):
        if len(ilha) < 24 and min(y for y, _ in ilha) >= quadril - 1:
            for y, x in ilha:
                area[y, x] = True
    corpo, pernas = q.copy(), q.copy()
    corpo[area] = 0
    pernas[~area] = 0
    passo = min(5.0, (pe_d - pe_e) * 0.3)
    peso = np.clip((np.arange(LADO_W) - pe_e - 3) / max(1, pe_d - pe_e - 6), 0, 1)  # 0 = perna esquerda, 1 = direita
    fora = []
    for i in range(8):
        f = 2 * np.pi * i / 8
        vai = passo * np.cos(f)
        dx = vai * (1 - 2 * peso)
        alto = 3 * (max(0, -np.sin(f)) * (1 - peso) + max(0, np.sin(f)) * peso)
        sobe = round(abs(np.sin(f)))
        s = np.zeros_like(q)
        for y in range(quadril - sobe, PE):
            for x in range(LADO_W):
                # de onde vem este ponto: procura a coluna que, deslocada, cai aqui
                melhor = None
                for c in range(max(0, x - 6), min(LADO_W, x + 7)):
                    chao = PE - 1 - alto[c]
                    t = (y - quadril + sobe) / (chao - quadril + sobe)
                    if t > 1.001:
                        continue
                    e = abs(c + dx[c] * t - x)
                    if e <= 0.75 and (melhor is None or e < melhor[0]):
                        melhor = (e, round(quadril + t * (PE - 1 - quadril)), c)
                if melhor and pernas[melhor[1], melhor[2], 3]:
                    s[y, x] = pernas[melhor[1], melhor[2]]
        c = np.roll(corpo, -sobe, 0)
        s[c[..., 3] > 0] = c[c[..., 3] > 0]
        for ilha in ilhas(s[..., 3] > 0):
            if len(ilha) < 7 and min(y for y, _ in ilha) > quadril:
                for y, x in ilha:
                    s[y, x] = 0
        fora.append(s)
    return fora


def rampa(q, cor):
    """Cinco tons, do escuro ao claro: da rampa da classe ou dos pontos do retângulo indicado."""
    if len(cor) == 3:
        meio, claro, escuro = (np.array(c, float) for c in cor)
        return np.array([escuro * 0.8, escuro * 0.5 + meio * 0.36, meio * 0.68, meio * 0.88, meio * 0.76 + claro * 0.2]).clip(0, 255).astype(np.uint8)
    x0, y0, x1, y1 = cor
    c = q[y0:y1, x0:x1].reshape(-1, 4)
    c = c[c[:, 3] > 200][:, :3]
    c = c[np.argsort(c.sum(1))]
    return np.array([c[int((len(c) - 1) * k)] for k in (0.02, 0.14, 0.32, 0.56, 0.84)])


def desvio(q, r, ret):
    """Quanto a cabeça andou do quadro parado `r` para o quadro `q`."""
    x0, y0, x1, y1 = ret
    y0 = max(0, y0 - 4)
    m = r[y0:y1, x0:x1].astype(int)
    vale, melhor = m[..., 3] > 0, None
    for dy in range(-10, 15):
        for dx in range(-14, 15):
            if y0 + dy < 0 or x0 + dx < 0 or y1 + dy > LADO_H or x1 + dx > LADO_W:
                continue
            c = q[y0 + dy:y1 + dy, x0 + dx:x1 + dx].astype(int)
            e = np.abs(c - m)[vale].sum() + 6 * (abs(dx) + abs(dy))
            if melhor is None or e < melhor[0]:
                melhor = (e, dx, dy)
    return melhor[1:]


def costas(q, nome, dx=0, dy=0, vento=0.0, base=None):
    """O mesmo quadro visto por trás. `dx, dy` = quanto a cabeça saiu do lugar; `vento` balança a barra da capa."""
    (x0, y0, x1, y1), cor_n, (xt, yt, wt, xb, yb, wb), cor_c = COSTAS[nome]
    base = q if base is None else base
    nuca, pano, s = rampa(base, cor_n), rampa(base, cor_c), q.copy()
    yt, yb = yt + dy, yb + min(dy, 0) // 2
    for y in range(yt, yb + 1):
        t = (y - yt) / max(1, yb - yt)
        xc = xt + dx + (xb + dx * 0.35 + vento - xt - dx) * t ** 1.3
        w = wt + (wb - wt) * t ** 0.8 - (1.5 if y == yb else 0) + (0 if y > yt + 1 else y - yt - 2)
        for x in range(int(np.ceil(xc - w)), int(np.floor(xc + w)) + 1):
            if not 0 <= x < LADO_W:
                continue
            u = (x - xc) / w
            if y > yb - 2 and y - yb + 1 > np.cos(u * 7.5 + 0.5) + 0.35:
                continue  # barra ondulada, no ritmo das dobras
            borda = abs(x - xc) > w - 1 or y >= yb - 1 + min(1, round(np.cos(u * 7.5 + 0.5) + 0.35))
            luz = 0.56 + 0.3 * np.cos(u * 7.5 + 0.5 + vento * 0.4 * t) - 0.2 * u - 0.12 * t + (0.1 if y < yt + 4 else 0)
            s[y, x, :3] = pano[0] if borda else pano[int(np.clip(luz * 5, 1, 4))]
            s[y, x, 3] = 255
    cheio = q[..., 3] > 200
    dentro = cheio & np.roll(cheio, 1, 0) & np.roll(cheio, -1, 0) & np.roll(cheio, 1, 1) & np.roll(cheio, -1, 1)
    cx, cy, rx, ry = (x0 + x1 - 1) / 2 + dx, (y0 + y1 - 1) / 2 + dy, (x1 - x0) / 2, (y1 - y0) / 2
    for y in range(max(0, y0 + dy), min(LADO_H, y1 + dy)):
        for x in range(max(0, x0 + dx), min(LADO_W, x1 + dx)):
            nx, ny = (x - cx) / rx, (y - cy) / ry
            d = nx * nx + ny * ny
            if d > 1 or not (dentro[y, x] or y > cy + ry * 0.45):
                continue
            luz = 0.64 - 0.3 * nx - 0.32 * ny + 0.13 * np.cos((x - cx) * 1.9 + ny * 1.2)
            s[y, x, :3] = nuca[0] if d > 0.84 and ny > 0.3 else nuca[int(np.clip(luz * 5, 1, 4))]
            s[y, x, 3] = 255
    return s


def salva(linhas, nome):
    im = Image.fromarray(np.concatenate([np.concatenate(l, 1) for l in linhas]))
    im.quantize(128, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(RAIZ / f"assets/hero/{nome}.png", optimize=True)


def galope(a, cor):
    """Cavaleiro e cavalo do quadro parado, com as patas do galope por baixo do manto."""
    def cabeca(b):
        x = np.nonzero(b[..., 3])[1].max()
        return x, np.nonzero(b[:, x - 5:x + 1, 3].any(1))[0].min()

    def fora(b):
        return b[..., 3] > 0

    x, y = cabeca(a)
    cor3 = a[..., :3].astype(int)
    r, g, b = cor3[..., 0], cor3[..., 1], cor3[..., 2]
    linhas = np.arange(a.shape[0])[:, None]
    # tira as patas paradas: abaixo do peito só fica o manto (cor do time e a franja dourada) com o contorno
    manto = fora(a) & (((r > g + 60) & (b > g + 20)) | ((r > 180) & (g > 120) & (b < 110)))
    perto = manto.copy()
    for eixo in (0, 1):
        for k in (1, -1):
            perto |= np.roll(manto, k, eixo)
    corpo = a.copy()
    corpo[(linhas > y + 25) & ~(manto | (perto & (cor3.max(-1) < 90)))] = 0
    corpo[y + 26:, x - 14:] = 0  # pontas da franja que ficariam soltas no ar
    quadros = []
    for i, salto in enumerate(SALTO):
        c = sem_sombra(abre(f"{CAVALO}{i + 1}"))
        cx, cy = cabeca(c)
        k = c[..., :3].astype(int)
        rosa = (k[..., 0] > k[..., 1] + 60) & (k[..., 2] > k[..., 1] + 20)
        cinza = k.max(-1) - k.min(-1) < 24
        lin, col = np.mgrid[0:c.shape[0], 0:c.shape[1]]
        c[(lin < cy + 10) | rosa | (cinza & (k.max(-1) > 50) & (lin < cy + 18))] = 0
        w, h, pe = MONTADO
        s = np.zeros((h, w, 4), np.uint8)
        chao = pe - salto
        # patas: casco no chão; corpo: cabeça do cavalo na altura da do galope, um pouco acima para o manto não arrastar
        py, px = np.nonzero(fora(c))
        dy, dx = chao - 1 - py.max(), w // 2 + 28 - cx
        s[py + dy, px + dx] = c[py, px]
        oy, ox = np.nonzero(fora(corpo))
        s[oy + cy + dy - PATAS - y, ox + w // 2 + 28 - x] = corpo[oy, ox]
        quadros.append(time(s, cor))
    return quadros


PATAS = 7
CAV_NE = U + "human-loyalists/knight/knight-ne-"


def montado(nome):
    """Cavaleiro: o corpo do cavalo fica parado no quadro (pelo manto, que é da cor do time) e quem anda é o jogo."""
    base, cor, golpe = HEROIS[nome]
    manto = [int(c, 16) if isinstance(c, str) else c for c in MAGENTA]

    def poe(rel, sobe=0, puxa=6):
        a = sem_sombra(abre(rel))
        v = (a[..., 0].astype(int) << 16) | (a[..., 1].astype(int) << 8) | a[..., 2]
        ys, xs = np.nonzero(np.isin(v, manto) & (a[..., 3] > 0))
        # só o manto do cavalo: a parte de baixo da cor do time
        k = ys > np.nonzero(a[..., 3] > 200)[0].max() - 34
        return time(quadro(a, round((xs[k].min() + xs[k].max()) / 2) + puxa, centro(a)[1] + sobe, MONTADO), cor)

    def castanho(q):
        # o cavaleiro comum monta um cavalo cinza; o da frente é castanho
        k = q[..., :3].astype(int)
        lin, col = np.mgrid[0:q.shape[0], 0:q.shape[1]]
        m = (k.max(-1) - k.min(-1) < 22) & (q[..., 3] > 0) & ((lin > 68) | ((col > 88) & (lin > 55)))
        v = k.mean(-1)[..., None] / 255
        q[..., :3] = np.where(m[..., None], (np.array([232, 150, 84]) * v * 1.05 + np.array([18, 6, 2])).clip(0, 255), q[..., :3]).astype(np.uint8)
        return q

    frente = [poe(base), poe(base + ("-se-bob1" if nome.endswith("m") else "2")), *galope(sem_sombra(abre(base)), cor), *(poe(base + g) for g in golpe)]
    # as costas são do Wesnoth: o cavaleiro comum visto por trás, com o galope inteiro
    atras = [poe(CAV_NE + "bob1", 0, 0), poe(CAV_NE + "bob3", 0, 0), *(poe(f"{CAV_NE}run{i + 1}", SALTO[i], 0) for i in range(8)), *(poe(f"{CAV_NE}attack{i}", 0, 0) for i in (2, 4, 5, 6, 8, 10))]
    salva([frente, [castanho(q) for q in atras]], nome)
    return len(golpe)


def heroi(nome):
    base, cor, golpe = HEROIS[nome]
    if nome.startswith("royal"):
        return montado(nome)
    a = sem_sombra(abre(base))
    cx, cy = centro(a)
    cx -= CENTRO.get(nome, 0)
    corte = FOICE.get(nome) or FOICE.get(nome[:-2])

    def vira(im, suf=""):
        if nome.startswith("novice"):
            # dois tons do lenço que diferem por um ponto dos da rampa
            for de, para in (((246, 173, 205), (244, 173, 205)), ((250, 213, 229), (248, 212, 228))):
                im[(im[..., :3] == de).all(-1), :3] = para
        if nome == "swordmaster-m":
            im[im[..., 3] < 235] = 0  # o rastro da espada cobria o corpo
        if suf == "-pierce-se-2":
            im[im[..., :3].min(-1) > 235] = 0  # brilho da ponta, que passava da borda do quadro
            im = np.roll(im, -4, 1)
        q = time(quadro(im, cx + (im.shape[1] - a.shape[1]) // 2, cy + (im.shape[0] - a.shape[0]) // 2), cor)
        return foice(q, *corte[suf]) if corte else q

    q = vira(a)
    golpes = [vira(sem_sombra(abre(base + g)), g) for g in golpe]
    frente = [q, respira(q), *anda(q, nome), *golpes]
    if nome == "paladin-m":
        # o alabardeiro tem o próprio golpe visto por trás; sem o brilho da ponta, é a pose das costas
        im = sem_sombra(abre(base + "-pierce-ne"))
        im[(im[..., :3].min(-1) > 235)] = 0
        c = time(quadro(im, *centro(im)), cor)
        atras = [c, respira(c), *anda(c, "paladin-m-costas"), *([c] * len(golpe))]
    else:
        ret = COSTAS[nome][0]
        atras = [costas(q, nome), respira(costas(q, nome)), *(costas(f, nome, 0, -round(abs(np.sin(np.pi * i / 4))), 1.6 * np.cos(np.pi * i / 4), q) for i, f in enumerate(frente[2:10]))]
        atras += [costas(g, nome, *desvio(g, q, ret), 0, q) for g in golpes]
    salva([frente, atras], nome)
    return len(golpe)


def moradores():
    lin = []
    for nome, (base, cor) in MORADORES.items():
        a = sem_sombra(abre(base))
        q = time(quadro(a, *centro(a)), cor)
        q = azula(q) if nome in AZULADOS else q
        lin.append([q, respira(q)])
    salva(lin, "moradores")


def main():
    (RAIZ / "assets/hero").mkdir(exist_ok=True)
    n = {k: heroi(k) for k in HEROIS}
    moradores()
    # tira do acervo o que nenhum herói usa mais
    for f in FONTE.rglob("*.png"):
        f in USADOS or f.unlink()
    if CLONE:
        shutil.copyfile(CLONE / "COPYING", FONTE / "COPYING")
    js = RAIZ / "src/game/game.js"
    s, k = re.subn(r"const HERO_GOLPE = \{.*?\};", "const HERO_GOLPE = { " + ", ".join(f"'{c}': {q}" for c, q in n.items()) + " };", js.read_text(encoding="utf-8"))
    print("HERO_GOLPE", n if k else "não encontrado no game.js")
    js.write_text(s, encoding="utf-8")
    if sys.argv[-1].endswith(".png"):
        P, y = Image.new("RGBA", (1540, 80 * 2 * len(HEROIS) + 140), (74, 92, 74, 255)), 0
        for c in HEROIS:
            im = Image.open(RAIZ / f"assets/hero/{c}.png").convert("RGBA")
            P.alpha_composite(im.crop((0, 0, min(im.width, 1540), im.height)), (0, y))
            y += im.height
        P.crop((0, 0, 1540, y)).save(sys.argv[-1])


if __name__ == "__main__":
    main()
