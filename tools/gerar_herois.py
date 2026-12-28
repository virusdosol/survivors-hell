"""Heróis (6 classes, 2 gêneros) e moradores do Vale, vestidos com as peças do Liberated Pixel Cup (LPC).

Nada é desenhado aqui: cada personagem é uma pilha de folhas prontas do gerador LPC (corpo, roupa, cabelo, arma), só com a
troca de paleta que o próprio LPC define. As folhas usadas ficam em assets/fontes/lpc e os créditos saem em CREDITOS-LPC.md.

Uso: python tools/gerar_herois.py [--de PASTA_DO_CLONE_LPC] [previa.png]
     --de copia do clone de github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator o que faltar
Gera assets/hero/<classe>-<m|f>.png       10 colunas x 4 direções de 64x64: 2 parado, 8 andando
     assets/hero/<classe>-<m|f>-atk.png   golpe: quadros x 4 direções, no tamanho de HERO_ATK (que este gerador escreve no game.js)
     assets/hero/moradores.png            uma linha por morador, 2 quadros de 64x64
Direções, de cima para baixo: up, left, down, right (a ordem do LPC). 1 pixel do desenho = 2 do mundo.
"""
import json
import pathlib
import re
import shutil
import sys

import numpy as np
from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parent.parent
LPC = RAIZ / "assets/fontes/lpc"
CLONE = pathlib.Path(sys.argv[sys.argv.index("--de") + 1]) if "--de" in sys.argv else None
CREDITOS = {}


def arquivo(rel):
    """Caminho local da peça; o que faltar vem do clone."""
    a = LPC / rel
    if not a.exists() and CLONE and (CLONE / rel).exists():
        a.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(CLONE / rel, a)
    return a if a.exists() else None


def definicao(nome):
    """Acha a definição pelo nome do arquivo, em qualquer pasta."""
    for base in (LPC, CLONE):
        if base:
            achou = sorted((base / "sheet_definitions").rglob(f"{nome}.json"))
            if achou:
                return json.loads(arquivo(str(achou[0].relative_to(base))).read_text(encoding="utf-8"))
    raise SystemExit(f"peça desconhecida: {nome}")


def paleta(material, cor):
    """Cor da paleta do material; se não houver, procura nas outras."""
    for m in (material, "cloth", "metal", "body", "hair", "wood"):
        d = json.loads(arquivo(f"palette_definitions/{m}/{m}_ulpc.json").read_text())
        if cor in d:
            break
    return [tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) for c in d[cor]]


BASE = {"cloth": "white", "body": "light", "hair": "orange", "metal": "steel", "wood": "maple", "eye": "blue"}


def repinta(a, regra, cor):
    """Troca a paleta de base da peça pela cor pedida: `cor` ou `material.cor`."""
    material = regra["material"]
    de = paleta(material, regra.get("base", BASE[material]).split(".")[-1])
    m, c = cor.split(".") if "." in cor else (material, cor)
    para = paleta(m, c)
    s = a.copy()
    for x, y in zip(de, para):
        s[(np.abs(a[..., :3].astype(int) - x).max(-1) <= 1) & (a[..., 3] > 0), :3] = y
    return s


def folha(camada, sexo, anim, cor, cru):
    pasta = camada.get(sexo) or camada.get("male") or camada.get("female")
    if camada.get("custom_animation"):
        if camada["custom_animation"] != f"{anim}_oversize":
            return None, 64
        nomes, n = [f"{cru}.png", *(f"{c}.png" for c in cor[:1])], 192
    else:
        nomes, n = [f"{anim}/{cru}.png", f"{anim}.png"], 64
    for x in nomes:
        f = arquivo(f"spritesheets/{pasta}{x}".replace("//", "/"))
        if f:
            return np.array(Image.open(f).convert("RGBA")), n
    return None, n


def monta(pecas, sexo, anim, colunas):
    """Empilha as peças num quadro 192x192 por célula, na ordem de profundidade do LPC."""
    camadas = []
    for i, (nome, *cor) in enumerate(pecas):
        d = definicao(nome)
        for c in d["credits"]:
            CREDITOS.setdefault(c["file"], c)
        cru = cor[0] if cor and cor[0] in d.get("variants", []) else (d.get("variants") or [""])[0]
        for k in range(1, 9):
            cam = d.get(f"layer_{k}")
            if not cam:
                continue
            a, n = folha(cam, sexo, anim, cor, cru)
            if a is None:
                continue
            r = d.get("recolors")
            if r and cor:
                for regra, c in zip([r] if "material" in r else [r[x] for x in sorted(r)], cor):
                    a = repinta(a, regra, c)
            camadas.append((cam["zPos"], i, a, n))
    # a arma grande do ataque substitui a pequena da mesma peça
    grandes = {i for _, i, _, n in camadas if n == 192}
    out = np.zeros((4, colunas, 192, 192, 4), np.uint8)
    for z, i, a, n in sorted(camadas, key=lambda c: (c[0], c[1])):
        if n == 64 and i in grandes:
            continue
        o = (192 - n) // 2
        for y in range(4):
            for x in range(colunas):
                q = a[y * n:y * n + n, x * n:x * n + n]
                if q.shape[:2] != (n, n):
                    continue
                alvo = out[y, x, o:o + n, o:o + n]
                m = q[..., 3] > 127
                alvo[m] = q[m]
                alvo[m, 3] = 255
    return out


def respira(q):
    """Segundo quadro parado: do peito para cima, tudo desce 1 pixel."""
    s, h = q.copy(), 64 + 42
    s[1:h] = q[:h - 1]
    s[0] = 0
    return s


def cola(quadros, w, h, dy=0):
    """quadros[lin][col] de 192x192 -> folha com células w x h, alinhadas pelo centro."""
    l, c = len(quadros), max(len(x) for x in quadros)
    f = np.zeros((l * h, c * w, 4), np.uint8)
    for y, lin in enumerate(quadros):
        for x, q in enumerate(lin):
            f[y * h:y * h + h, x * w:x * w + w] = q[96 - h // 2 + dy:96 - h // 2 + dy + h, 96 - w // 2:96 - w // 2 + w]
    return Image.fromarray(f)


def salva(im, nome):
    im.quantize(128, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(RAIZ / f"assets/hero/{nome}.png", optimize=True)


def gente(sexo, pele, cabelo, cor_cabelo, *roupa, olhos="brown", cabeca=None):
    return [("body", pele), (cabeca or f"heads_human_{sexo}", pele, olhos), *([(cabelo, cor_cabelo)] if cabelo else []), *roupa]


M, F = "male", "female"
# classe: (animação de ataque, quadros usados, {gênero: peças})
HEROIS = {
    "vanguard": ("slash", 6, {
        M: gente(M, "light", "hair_messy1", "chestnut", ("torso_armour_plate", "steel"), ("arms_armour", "steel"), ("shoulders_pauldrons", "steel"), ("legs_armour", "steel"), ("feet_armour", "iron"), ("cape_solid", "orange"), ("weapon_sword_longsword",)),
        F: gente(F, "light", "hair_ponytail", "ginger", ("torso_armour_plate", "steel"), ("arms_armour", "steel"), ("shoulders_pauldrons", "steel"), ("legs_armour", "steel"), ("feet_armour", "iron"), ("cape_solid", "orange"), ("weapon_sword_longsword",)),
    }),
    "reaper": ("slash", 6, {
        M: gente(M, "light", None, None, ("torso_clothes_longsleeve", "purple"), ("legs_pants", "charcoal"), ("feet_boots_basic", "black"), ("belt_leather", "black"), ("cape_tattered", "black"), ("hat_hood_cloth", "black"), ("weapon_polearm_scythe",), olhos="purple"),
        F: gente(F, "light", "hair_long_straight", "white", ("torso_clothes_longsleeve", "purple"), ("legs_skirts_plain", "black"), ("feet_boots_basic", "black"), ("belt_leather", "black"), ("cape_tattered", "black"), ("weapon_polearm_scythe",), olhos="purple"),
    }),
    "arcanist": ("spellcast", 7, {
        M: gente(M, "light", "hair_parted", "white", ("torso_clothes_longsleeve", "blue"), ("legs_pants", "navy"), ("feet_boots_basic", "brown"), ("belt_sash", "sky"), ("cape_solid", "navy"), ("hat_magic_wizard", "blue"), ("weapon_magic_simple",), olhos="blue"),
        F: gente(F, "light", "hair_long", "blonde", ("torso_clothes_robe", "blue"), ("feet_boots_basic", "brown"), ("belt_sash", "sky"), ("hat_magic_wizard", "blue"), ("weapon_magic_simple",), olhos="blue"),
    }),
    "templar": ("slash", 6, {
        M: gente(M, "bronze", "hair_buzzcut", "black", ("torso_chainmail", "gray"), ("torso_jacket_tabard", "white"), ("cape_solid", "white"), ("arms_armour", "gold"), ("shoulders_pauldrons", "gold"), ("legs_armour", "steel"), ("feet_armour", "gold"), ("weapon_sword_longsword",)),
        F: gente(F, "bronze", "hair_bob", "black", ("torso_chainmail", "gray"), ("torso_jacket_tabard", "white"), ("cape_solid", "white"), ("arms_armour", "gold"), ("shoulders_pauldrons", "gold"), ("legs_armour", "steel"), ("feet_armour", "gold"), ("weapon_sword_longsword",)),
    }),
    "druid": ("thrust", 8, {
        M: gente(M, "olive", "hair_long", "dark_brown", ("torso_clothes_longsleeve", "forest"), ("legs_pants", "walnut"), ("feet_boots_basic", "brown"), ("belt_leather", "brown"), ("cape_solid", "green"), ("head_horns_curled", "cloth.tan"), ("weapon_magic_gnarled",), olhos="green"),
        F: gente(F, "olive", "hair_braid", "redhead", ("torso_clothes_longsleeve", "forest"), ("legs_skirts_plain", "walnut"), ("feet_boots_basic", "brown"), ("belt_leather", "brown"), ("cape_solid", "green"), ("head_horns_curled", "cloth.tan"), ("weapon_magic_gnarled",), olhos="green"),
    }),
    "hunter": ("slash", 6, {
        M: gente(M, "amber", "hair_bedhead", "raven", ("torso_clothes_longsleeve", "maroon"), ("torso_armour_leather", "leather"), ("legs_pants", "charcoal"), ("feet_boots_basic", "leather"), ("arms_bracers", "leather"), ("hat_cap_leather", "maroon"), ("hat_cap_leather_feather", "white"), ("weapon_blunt_flail",)),
        F: gente(F, "amber", "hair_high_ponytail", "raven", ("torso_clothes_longsleeve", "maroon"), ("torso_armour_leather", "leather"), ("legs_pants", "charcoal"), ("feet_boots_basic", "leather"), ("arms_bracers", "leather"), ("hat_cap_leather", "maroon"), ("hat_cap_leather_feather", "white"), ("weapon_blunt_flail",)),
    }),
}


# Moradores do Vale, na ordem de MORADORES em src/game/vale-historia.js: (gênero, peças)
VELHO = "heads_human_male_elderly"
MORADORES = {
    "eremita": (M, gente(M, "light", "hair_long", "white", ("beards_winter", "white"), ("torso_clothes_longsleeve", "brown"), ("legs_pants", "walnut"), ("feet_sandals", "brown"), ("cape_solid", "walnut"), ("belt_leather", "brown"), ("weapon_magic_gnarled",), cabeca=VELHO)),
    "mercador": (M, gente(M, "blue", None, None, ("torso_clothes_longsleeve", "yellow"), ("torso_clothes_vest", "maroon"), ("legs_pants", "brown"), ("feet_boots_basic", "leather"), ("belt_leather", "brown"), ("hat_cap_leather", "maroon"), cabeca="heads_lizard_male")),
    "cavaleiro": (F, gente(F, "light", "hair_long_straight", "blonde", ("torso_armour_plate", "silver"), ("arms_armour", "silver"), ("shoulders_pauldrons", "silver"), ("legs_armour", "silver"), ("feet_armour", "silver"), ("cape_solid", "red"), ("shield_crusader",), olhos="blue")),
    "viking": (M, gente(M, "light", "hair_long", "carrot", ("beards_medium", "carrot"), ("torso_clothes_longsleeve", "slate"), ("torso_armour_leather", "leather"), ("legs_pants", "brown"), ("feet_boots_basic", "leather"), ("hat_helmet_horned", "steel"), olhos="blue")),
    "kira": (F, gente(F, "blue", None, None, ("torso_clothes_longsleeve", "rose"), ("legs_skirts_plain", "maroon"), ("torso_aprons_apron", "white"), ("feet_shoes_basic", "brown"), cabeca="heads_lizard_female")),
    "pim": (F, gente(F, "blue", None, None, ("torso_clothes_longsleeve", "sky"), ("legs_pants", "navy"), cabeca="heads_lizard_female")),
    "boticaria": (F, gente(F, "bronze", "hair_braid", "dark_brown", ("torso_clothes_longsleeve", "forest"), ("legs_skirts_plain", "forest"), ("cape_solid", "green"), ("belt_leather", "leather"), ("feet_boots_basic", "brown"), ("hat_hood_cloth", "green"), olhos="green")),
    "jardineiro": (M, gente(M, "amber", None, None, ("beards_mustache", "gray"), ("torso_clothes_longsleeve", "white"), ("torso_aprons_overalls", "green"), ("legs_pants", "green"), ("feet_boots_basic", "brown"), ("hat_magic_wizard", "tan"))),
    "ferreiro": (M, gente(M, "bronze", "hair_buzzcut", "black", ("beards_beard", "black"), ("torso_clothes_longsleeve", "charcoal"), ("torso_aprons_apron_full", "leather"), ("legs_pants", "brown"), ("feet_boots_basic", "black"), ("arms_gloves", "leather"), ("weapon_blunt_mace",))),
    "coveiro": (M, gente(M, "light", None, None, ("torso_clothes_longsleeve", "charcoal"), ("legs_pants", "black"), ("feet_boots_basic", "black"), ("cape_solid", "charcoal"), ("hat_hood_cloth", "gray"), cabeca="heads_human_male_gaunt")),
}


def moradores():
    lin = []
    for sexo, pecas in MORADORES.values():
        q = monta(pecas, sexo, "walk", 1)[2, 0]
        lin.append([q, respira(q)])
    salva(cola(lin, 64, 64), "moradores")


def creditos():
    """Autores e licenças das peças usadas, tirados das próprias definições do LPC."""
    l = ["# Créditos das artes LPC", "",
         "Heróis e moradores (`assets/hero/`) usam peças do Liberated Pixel Cup, montadas e recoloridas por `tools/gerar_herois.py`.",
         "As folhas originais estão em `assets/fontes/lpc/`. As imagens geradas seguem a mesma licença: **CC-BY-SA 3.0** (http://creativecommons.org/licenses/by-sa/3.0/).",
         "Origem: https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator", ""]
    for f, c in sorted(CREDITOS.items()):
        l += [f"## {f}", f"- Autores: {', '.join(c['authors'])}", f"- Licenças: {', '.join(c['licenses'])}", *(f"- {u}" for u in c["urls"]), ""]
    (RAIZ / "CREDITOS-LPC.md").write_text("\n".join(l), encoding="utf-8")
    print(len({a for c in CREDITOS.values() for a in c["authors"]}), "autores;", sorted({x for c in CREDITOS.values() for x in c["licenses"]}))
    ruins = [f for f, c in CREDITOS.items() if not any(x.startswith(("CC0", "CC-BY", "OGA-BY")) for x in c["licenses"])]
    assert not ruins, ruins


def heroi(cls, sexo):
    atk, n, quem = HEROIS[cls]
    a = monta(quem[sexo], sexo, "walk", 9)
    salva(cola([[a[d, 0], respira(a[d, 0]), *a[d, 1:]] for d in range(4)], 64, 64), f"{cls}-{sexo[0]}")
    return monta(quem[sexo], sexo, atk, n)


def golpes(cls, folhas):
    """Recorta o golpe no menor quadro que serve aos dois gêneros, sem tirar o herói do centro."""
    ys, xs = np.nonzero(np.concatenate(list(folhas.values()))[..., 3].max((0, 1)))
    w, h = (int(2 * -(-max(96 - v.min(), v.max() + 1 - 96) // 4) * 4) for v in (xs, ys))
    for sexo, b in folhas.items():
        salva(cola([list(b[d]) for d in range(4)], w, h), f"{cls}-{sexo[0]}-atk")
    return [w, h, HEROIS[cls][1]]


def main():
    (RAIZ / "assets/hero").mkdir(exist_ok=True)
    tam = {c: golpes(c, {s: heroi(c, s) for s in (M, F)}) for c in HEROIS}
    js = RAIZ / "src/game/game.js"
    s, k = re.subn(r"const HERO_ATK = \{.*?\};", "const HERO_ATK = { " + ", ".join(f"{c}: {t}" for c, t in tam.items()) + " };", js.read_text(encoding="utf-8"))
    assert k == 1
    js.write_text(s, encoding="utf-8")
    print(tam)
    moradores()
    creditos()
    if sys.argv[-1].endswith(".png"):
        ims = [Image.open(RAIZ / f"assets/hero/{c}-{s}{k}.png").convert("RGBA") for c in HEROIS for s in "mf" for k in ("", "-atk")]
        y = 0
        P_ = Image.new("RGBA", (640 + 168 * 8, 6 * 2 * 140), (74, 78, 74, 255))
        for i in range(0, len(ims), 2):
            P_.alpha_composite(ims[i].crop((0, 64, 640, 192)), (0, y))
            P_.alpha_composite(ims[i + 1].crop((0, ims[i + 1].height // 4, ims[i + 1].width, ims[i + 1].height // 2)), (640, y + 16))
            y += 140
        m = Image.open(RAIZ / "assets/hero/moradores.png").convert("RGBA")
        for i in range(m.height // 64):
            P_.alpha_composite(m.crop((0, i * 64, 64, i * 64 + 64)).resize((128, 128), 0), (1330 + i % 5 * 128, 1100 + i // 5 * 140))
        P_.save(sys.argv[-1])


if __name__ == "__main__":
    main()
