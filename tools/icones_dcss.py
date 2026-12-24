"""Ícones vindos do Dungeon Crawl Stone Soup (CC0), limpos e no padrão do jogo.

Os arquivos originais usados ficam em assets/fontes/dcss/. Para trazer outros:
    git clone --depth 1 https://github.com/crawl/tiles
    python tools/icones_dcss.py caminho/do/clone
Cada entrada é `arquivo` ou `arquivo@RRGGBB` (tinge tudo) ou `arquivo#RRGGBB` (tinge só o metal).
"""
import pathlib
import re
import shutil
import sys

import numpy as np
from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parent.parent
FONTES = RAIZ / "assets/fontes/dcss"
TINTA = (17, 11, 24)
ORIGEM = {"n": "releases/Nov-2015/item/", "a": "releases/Ancient/Oct-5-2010/item/", "u": "releases/Nov-2015/UNUSED/",
          "d": "releases/Nov-2015/dngn/", "e": "releases/Nov-2015/"}
W, H, R = "n/weapon/", "n/armour/headgear/", "n/armour/"
AW, UW, X = "a/weapon/", "u/weapons/", "n/weapon/artefact/"
AR, AH, T = "a/armour/", "a/armour/headgear/", "n/armour/artefact/"

# ordem: 0 inicial, 1-10 loja, 11-15 queda de horda, 16-25 chefe
ESPADAS = [AW + "long_sword1",
           W + "long_sword1", W + "greatsword1", UW + "long_sword6", UW + "falchion7", AW + "greatsword1",
           UW + "claymore3", UW + "katana1", X + "spwpn_sword_of_cerebov", UW + "long_sword7", W + "long_sword3",
           AW + "orcish_short_sword", AW + "short_sword2", W + "scimitar1", W + "triple_sword", W + "greatsword3",
           UW + "ancient_sword", X + "urand_octopus_king@4FB8D8", X + "urand_arc_blade", X + "urand_plutonium@7FD4F4", X + "urand_jihad",
           X + "urand_morg", X + "urand_flaming_death", X + "urand_undeadhunter", UW + "golden_sword", UW + "claymore_blessed"]
FOICES = [AW + "scythe1",
          W + "scythe1", UW + "bardiche4", W + "scythe2", W + "scythe1#57B8A4", AW + "scythe2#F0CC5C",
          W + "scythe2#A07CF0", X + "spwpn_scythe_of_curses", W + "scythe3", X + "urand_finisher#A8E0FF", X + "spwpn_scythe_of_curses#F0CC5C",
          UW + "halberd4", UW + "bardiche5", AW + "scythe2", X + "spwpn_glaive_of_prune", W + "scythe3@F0B040",
          W + "scythe1#C8743C", UW + "spiked_flail3", X + "urand_finisher", X + "urand_gyre", AW + "scythe2#6C86F0",
          W + "scythe3@9CC060", X + "spwpn_scythe_of_curses#F0642C", X + "urand_finisher#E8DCB8", AW + "scythe1#E0AC48", X + "urand_finisher#D864E0"]
CAJADOS = [W + "quarterstaff",
           "n/staff/staff04", "n/staff/staff02", "n/staff/staff07", "n/staff/staff08", "n/staff/staff01",
           "n/rod/rod07", "n/rod/rod06", "n/staff/staff09", "n/wand/gem_silver", "n/rod/rod08",
           "n/wand/gem_wood", "n/wand/gem_copper", "n/wand/gem_iron", "n/wand/gem_ivory", "n/wand/gem_gold",
           "n/rod/rod09", "n/wand/gem_glass", "n/staff/staff00", "n/wand/gem_plastic", "n/rod/rod04",
           "n/staff/staff05", X + "urand_firestarter", X + "spwpn_sceptre_of_torment", X + "spwpn_sceptre_of_asmodeus", "n/staff/staff03"]
AMULETOS_SAGRADOS = ["n/amulet/" + k for k in ("ring_cyan", "celtic_blue", "celtic_yellow", "stone2_green", "stone3_green",
                                               "stone3_magenta", "eye_cyan", "crystal_red", "stone1_pink", "celtic_red")]
# acessórios: 1-6 loja, 7-11 queda de horda
LIVROS = ["n/book/" + k for k in ("light_brown", "metal_blue", "artefact/velvet", "artefact/bookmark", "metal_cyan", "yellow", "tan", "parchment", "light_blue", "purple", "plaid")]
COLARES = ["n/amulet/" + k for k in ("cylinder_gray", "crystal_white", "cameo_blue", "eye_magenta", "stone2_blue", "penta_orange",
                                     "bone_gray", "crystal_green", "stone1_cyan", "ring_red", "face1_gold")]
TALISMAS = ["n/misc/runes/" + k for k in ("generic", "rune_dis", "rune_elven", "rune_gloorx_vloq", "rune_cocytus", "rune_tomb",
                                          "rune_tartarus", "rune_swamp", "rune_shoals", "rune_abyss", "rune_cerebov")]
# 0 couro, 1 ferro, 2-11 elmo, 12-21 capuz, 22-31 chapéu, 32-36 queda, 37-46 chefe
CAPUZ = T + "urand_alchemist"
ELMOS = [H + "elven_leather_helm", H + "helmet1",
         H + "helmet5", H + "helmet3", H + "helmet4", AH + "helmet2_etched", H + "helmet_art3",
         H + "helmet_ego1", AH + "helmet1_visored#6C60B0", H + "helmet_art1", AH + "helmet3", H + "helmet_ego2",
         CAPUZ + "@A08868", CAPUZ + "@7C8CA0", CAPUZ + "@E0D8C8", CAPUZ + "@4CC0A8", CAPUZ + "@5688F0",
         CAPUZ, CAPUZ + "@4A4474", CAPUZ + "@F0642C", CAPUZ + "@BFE4FF", CAPUZ + "@F4CC50",
         H + "hat1@A07850", H + "hat1", AH + "wizard_hat1", AH + "wizard_hat2", H + "hat2",
         H + "hat3", T + "urand_pondering", H + "hat2@F0642C", H + "hat1@C8ECFF", T + "urand_high_council",
         H + "helmet1@B09470", H + "helmet2", H + "helmet_ego3", H + "helmet_art2", H + "helmet_ego4",
         H + "helmet3@C87840", "a/armour/artefact/urand_dyrovepreva", AH + "helmet1_visored@B89CFF", T + "urand_dyrovepreva@B0E8FF", H + "helmet_art3@6C80E8",
         CAPUZ + "@8CBC50", H + "helmet_art1@FF7A30", "n/misc/misc_lantern", T + "urand_eternal_torment", T + "urand_dyrovepreva@D868E0"]
# 0 couro, 1 malha, 2-11 armadura, 12-21 peitoral, 22-31 couraça, 32-36 queda, 37-46 chefe
ARMADURAS = [R + "leather_armour1", AR + "ring_mail1",
             AR + "ring_mail2", AR + "banded_mail1", R + "scale_mail1@C8D0E0", R + "scale_mail2", AR + "banded_mail2",
             R + "ring_mail3", AR + "plate_mail1", R + "scale_mail3", R + "quicksilver_dragon_scale_mail", R + "gold_dragon_armour",
             AR + "orcish_leather_armor", AR + "orcish_platemail", AR + "elven_scalemail", R + "ring_mail1", AR + "scale_mail2",
             R + "mottled_dragon_armour", R + "shadow_dragon_scale_mail", R + "robe_ego1", R + "silver_dragon_scale_mail", AR + "plate_mail2",
             AR + "elven_leather_armor", AR + "dwarven_ringmail", AR + "elven_ringmail", R + "swamp_dragon_armour", R + "ring_mail2",
             R + "blue_dragon_scale_mail", R + "plate1#8478C8", T + "urand_flash", R + "ice_dragon_armour", R + "pearl_dragon_armour",
             AR + "orcish_ringmail", R + "scale_mail1", AR + "splint_mail1", AR + "splint_mail2", T + "urand_dragonskin",
             AR + "plate_mail1@C87840", T + "urand_faerie", R + "robe_art2", AR + "crystal_plate_mail@B0E8FF", T + "urand_night",
             R + "robe_art1", T + "urand_salamander", AR + "crystal_plate_mail@F0E4C8", T + "urand_misfortune", T + "urand_orange_crystal@D868E0"]
PORTAIS = ["d/gateways/" + k for k in ("enter_dis1", "enter_pandemonium", "starry_portal", "transit_pandemonium", "enter_cocytus1",
                                       "enter_snake", "enter_gehenna1", "enter_crypt", "return_zot", "enter_abyss1")]

TIROS = ["e/effect/magic_dart0", "e/effect/magic_dart1", "e/effect/magic_dart2", "e/effect/magic_dart5"]

# ícones dos poderes da expedição, na ordem de PODERES do game.js
PODERES_IC = ["e/gui/spells/" + k for k in ("transmutation/blade_hands", "fire/ring_of_flames", "ice/freeze", "air/chain_lightning", "fire/fire_storm",
                                             "earth/lehudibs_crystal_spear", "poison/poisonous_cloud", "conjuration/magic_dart", "air/tornado", "necromancy/regeneration",
                                             "translocation/gravitas", "necromancy/deaths_door")]


def quadradinho(spec):
    """Ícone de magia: tira a moldura cinza e escurece o fundo preto para o tom do HUD."""
    a = np.array(Image.open(FONTES / f"{spec}.png").convert("RGBA").crop((0, 0, 32, 32)))
    a[:3] = a[-3:] = 0
    a[:, :3] = a[:, -3:] = 0
    preto = (a[..., 3] > 0) & (a[..., :3].max(-1) < 14)
    a[preto] = (24, 18, 36, 255)
    return Image.fromarray(a)


def arquivo(spec):
    return re.split("[@#]", spec)[0]


def limpa(im):
    """Tira a sombra preta projetada e refaz o contorno de 1 pixel."""
    a = np.array(im.convert("RGBA"))
    a[a[..., 3] < 128] = 0
    a[a[..., 3] > 0, 3] = 255
    while True:
        cheio = np.pad(a[..., 3] > 0, 1)
        fora = ~cheio
        perto = (fora[:-2, 1:-1] | fora[2:, 1:-1] | fora[1:-1, :-2] | fora[1:-1, 2:])
        tira = perto & cheio[1:-1, 1:-1] & (a[..., :3].max(-1) <= 8)
        if not tira.any():
            return a
        a[tira] = 0


def tinge(a, spec):
    m = re.search("([@#])([0-9A-F]{6})$", spec)
    if not m:
        return a
    cor = np.array([int(m[2][i:i + 2], 16) for i in (0, 2, 4)], float)
    f = a[..., :3].astype(float)
    luz = (f @ [0.3, 0.59, 0.11]) / 255
    alvo = m[1] == "@"
    sel = a[..., 3] > 0 if alvo else (a[..., 3] > 0) & (f.max(-1) - f.min(-1) < 46)
    ref = np.percentile(luz[sel], 78) if sel.any() else 1
    k = (luz / max(ref, 0.2)).clip(0, 1.35)[..., None]
    novo = np.where(k <= 1, cor * k, cor + (255 - cor) * (k - 1) * 1.8)
    a[..., :3] = np.where(sel[..., None], (novo * 0.86 + f * 0.14).clip(0, 255), f)
    return a


def icone(spec, lado=32):
    """Desenho limpo, centralizado e contornado em lado x lado."""
    a = tinge(limpa(Image.open(FONTES / (arquivo(spec) + ".png"))), spec)
    ys, xs = np.nonzero(a[..., 3])
    a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    h, w = a.shape[:2]
    b = np.zeros((lado + 2, lado + 2, 4), np.uint8)
    y, x = (lado + 2 - h) // 2, (lado + 2 - w) // 2
    b[y:y + h, x:x + w] = a
    cheio = b[..., 3] > 0
    v = np.zeros_like(cheio)
    v[1:] |= cheio[:-1]
    v[:-1] |= cheio[1:]
    v[:, 1:] |= cheio[:, :-1]
    v[:, :-1] |= cheio[:, 1:]
    b[v & ~cheio] = (*TINTA, 255)
    return Image.fromarray(b[1:-1, 1:-1])


def main():
    clone = pathlib.Path(sys.argv[1])
    proibidos = set(re.findall(r"[\w.-]+\.png", (clone / "TILES_UNDER_UNKNOWN_LICENSE.md").read_text()))
    usados = {arquivo(s) for l in (ESPADAS, FOICES, CAJADOS, AMULETOS_SAGRADOS, LIVROS, COLARES, TALISMAS, ELMOS, ARMADURAS, PORTAIS, TIROS) for s in l}
    import gerar_arenas, gerar_labirinto, gerar_poderes  # cenários, efeitos, portões e poderes
    usados |= gerar_arenas.fontes() | gerar_labirinto.fontes() | gerar_poderes.fontes() | set(PODERES_IC)
    faltam = []
    for u in sorted(usados):
        de = clone / ORIGEM[u[0]] / (u[2:] + ".png")
        assert de.name not in proibidos, f"licença incerta: {u}"
        if not de.exists():
            faltam.append(u)
            continue
        para = FONTES / (u + ".png")
        para.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(de, para)
    assert not faltam, f"não achei: {faltam}"
    print(len(usados), "arquivos copiados, nenhum com licença incerta")


if __name__ == "__main__":
    main()
