"""Arte do Castelo Carmesim, tirada de dois pacotes CC0 do Ansimuz enviados pelo dono: "Legacy Collection" e "GothicVania Town".

Nada é desenhado aqui: os quadros são juntados em folhas, virados para a direita quando preciso, e os ladrilhos trocam de cor por ala.

Uso: python -I tools/gerar_gotico.py --legacy <pasta do Legacy Collection> --town <pasta do GothicVania-town-files> [previa.png]
Gera assets/aventura/gotico/<bicho>.png e src/game/castelo-bichos.js (medidas e animações)
     assets/aventura/gotico/ladrilhos.png   (uma linha de blocos de 32x32 por ala; colunas em BLOCOS)
     assets/aventura/gotico/fundo-*.png     (camadas do fundo, como vieram)
     assets/aventura/gotico/objetos.png     (carroça, caixotes, barril, poste e placa do portão)
1 pixel do desenho = 2 do mundo.
"""
import argparse
import json
import pathlib
import re

from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "assets/aventura/gotico"
ESQ, DIR = 1, 0  # para que lado o original olha

FX = ("fx", "Explosions and Magic/EnemyDeath/Sprites")
# bicho: (lado, escala [comum, chefe], voo, {animação: (pasta, quadros ou None, por segundo)}). A morte é o clarão do pacote.
P = "Gothicvania/Characters/"
BICHOS = {
    "olhorubro": (DIR, (2, 3.5), 10, {"idle": (P + "flying-eye-demon/Sprites", None, 10)}),
    "espectro": (DIR, (2, 3.5), 8, {"idle": (P + "enemy-ghost/Sprites/Particles", None, 9)}),
    "corvo": (ESQ, (2, 3), 10, {"idle": (P + "crow/Sprites/fly", None, 9)}),
    "lobisomem": (DIR, (2, 3.5), 0, {"idle": (P + "WereWolf/Sprites/Idle", None, 7), "walk": (P + "WereWolf/Sprites/run", None, 11), "attack": (P + "WereWolf/Sprites/jump", None, 8), "hurt": (P + "WereWolf/Sprites/fall", [0], 8)}),
    "ogro": (ESQ, (2, 3), 0, {"idle": (P + "Ogre/Sprites/Idle", None, 6), "walk": (P + "Ogre/Sprites/walk", None, 8), "attack": (P + "Ogre/Sprites/Attack", None, 13), "hurt": (P + "Ogre/Sprites/Attack", [1], 8)}),
    "cao": (ESQ, (2, 4), 0, {"idle": (P + "Hell-Hound-Files/Sprites/Idle", None, 9), "walk": (P + "Hell-Hound-Files/Sprites/Run", None, 12), "attack": (P + "Hell-Hound-Files/Sprites/Jump", None, 12)}),
    "sapo": (DIR, (1.5, 3.5), 0, {"idle": (P + "mutant-toad/Sprites/idle", None, 6), "walk": (P + "mutant-toad/Sprites/jump", None, 7), "attack": (P + "mutant-toad/Sprites/attack", None, 7)}),
    "encapuzado": (DIR, (2, 3.5), 0, {"idle": (P + "death/Sprites/walk", [0, 1], 3), "walk": (P + "death/Sprites/walk", None, 8), "attack": (P + "death/Sprites/walk", [3, 4], 5)}),
    "ceifador": (ESQ, (2, 3.5), 0, {"idle": (P + "Ghost-Files/Sprites/Idle", None, 8), "walk": (P + "Ghost-Files/Sprites/Chase", None, 9), "cast": (P + "Ghost-Files/Sprites/Shriek", None, 8), "attack": (P + "Ghost-Files/Sprites/Shriek", [1, 2, 3, 2, 3], 11), "hurt": (P + "Ghost-Files/Sprites/Idle", [0], 8), "death": (P + "Ghost-Files/Sprites/Vanish", None, 9)}),
    "anciao": (ESQ, (1, 1.5), 0, {"idle": (P + "demon-Files/Sprites/Idle", None, 8), "cast": (P + "demon-Files/Sprites/DemonAttack", [0, 1, 2, 3, 4], 9), "attack": (P + "demon-Files/Sprites/DemonAttack", [5, 6, 7, 8, 9, 10, 11], 12)}),
    "conde": (DIR, (2, 3), 0, {"idle": (P + "Terrible Knight/Sprites/Idle", None, 6), "walk": (P + "Terrible Knight/Sprites/Run", None, 10), "cast": (P + "Terrible Knight/Sprites/AttackUp", None, 8), "attack": (P + "Terrible Knight/Sprites/SwordSlash", None, 12), "hurt": (P + "Terrible Knight/Sprites/Hurt", None, 8)}),
    "ferarubra": (ESQ, (2, 2.75), 0, {"idle": (P + "Hell-Beast-Files/Idle/Sprites", None, 8), "cast": (P + "Hell-Beast-Files/Burn/Sprites", [0, 1, 2], 7), "attack": (P + "Hell-Beast-Files/Breath/Sprites", None, 9), "death": (P + "Hell-Beast-Files/Burn/Sprites", None, 8)}),
}
GENTE = {"velho": ("oldman-idle", 6), "chapeu": ("hat-man-idle", 5), "moca": ("woman-idle", 6), "ferreiro": ("bearded-idle", 5)}
BLOCOS = ["topo", "base", "esq", "dir", "meio", "plataforma"]
# Cor de cada ala: do escuro ao claro, trocada pela luz do pixel original. A 5 é a caverna e fica como veio.
ALAS = {
    1: [(14, 10, 12), (70, 40, 34), (138, 88, 58), (222, 168, 106)],
    2: [(13, 10, 18), (58, 46, 74), (112, 94, 128), (196, 176, 202)],
    3: [(12, 12, 14), (72, 50, 34), (134, 104, 66), (214, 184, 124)],
    4: [(9, 12, 20), (42, 56, 86), (86, 110, 148), (172, 198, 222)],
    5: None,
    6: [(15, 6, 11), (82, 24, 36), (142, 52, 56), (228, 132, 106)],
}
FUNDOS = {
    "nobre": "Gothic-Castle-Files/PNG/layers/gothic-castle-background.png", "vitral": "Old-dark-Castle-tileset-Files/PNG/old-dark-castle-interior-background.png",
    "gruta": "caverns-files-web/layers/back-walls.png", "cristais": "caverns-files-web/layers/background.png",
    "sangue": "treasure-hoard-platform/PNG/background.png", "ouro": "treasure-hoard-platform/PNG/gold.png", "ouro2": "treasure-hoard-platform/PNG/back-gold.png",
    "nuvens": "Gothic-Horror-Files/PNG/layers/clouds.png", "vila": "Gothic-Horror-Files/PNG/layers/town.png",
}
num = lambda f: [int(x) for x in re.findall(r"\d+", f.stem)] or [0]


def quadros(pasta, quais):
    fs = sorted((f for f in pasta.glob("*.png") if not f.name.startswith(".")), key=num)
    assert fs, pasta
    ims = [Image.open(f).convert("RGBA") for f in fs]
    return [ims[i] for i in quais] if quais else ims


def folha(anims, base, vira):
    """Junta as animações numa folha só: todos os quadros com os pés na mesma linha e o corpo no meio. Devolve (imagem, medidas, faixas)."""
    ref = quadros(base / anims["idle"][0], None)
    todos, faixas = [], {}
    feitas = {}
    for an, (pasta, quais, fps) in anims.items():
        igual = feitas.setdefault((pasta, tuple(quais or ())), an)
        if igual != an:
            faixas[an] = faixas[igual][:2] + [fps]
            continue
        fx = pasta == FX[1]
        grupo = quadros(base / pasta, None)
        chao = max(q.getbbox()[3] for q in grupo if q.getbbox())
        faixas[an] = [len(todos), len(todos) + len(quais or grupo) - 1, fps]
        # o corpo fica no meio do quadro original; o demônio e o clarão têm quadro próprio
        dx = CENTRO.get(pasta, 0)
        for q in quadros(base / pasta, quais):
            if vira and not fx:
                q = q.transpose(Image.FLIP_LEFT_RIGHT)
            cx = q.width // 2 + (-dx if vira else dx)
            b = q.getbbox() or (cx, chao - 1, cx + 1, chao)
            todos.append((q.crop(b), b[0] - cx, b[1] - chao))
    meia = max(max(-x, x + q.width) for q, x, _ in todos) + 1
    alto = max(-y for _, _, y in todos) + 1
    sobra = max(0, max(y + q.height for q, _, y in todos)) + 1
    w, h = meia * 2, alto + sobra
    cols = max(1, min(len(todos), 2048 // w))
    im = Image.new("RGBA", (cols * w, -(-len(todos) // cols) * h))
    for i, (q, x, y) in enumerate(todos):
        im.alpha_composite(q, (i % cols * w + meia + x, i // cols * h + alto + y))
    bs = [q.getbbox() for q in ref if q.getbbox()]
    return im, {"fw": w, "fh": h, "pe": alto, "alt": round(sum(b[3] - b[1] for b in bs) / len(bs)), "larg": round(sum(b[2] - b[0] for b in bs) / len(bs))}, faixas


# Quanto o meio do corpo se afasta do meio do quadro original, em pixels.
CENTRO = {}


def tinge(im, rampa):
    if not rampa:
        return im
    px = im.copy()
    d = px.load()
    for y in range(px.height):
        for x in range(px.width):
            r, g, b, a = d[x, y]
            t = min(1, (0.35 * r + 0.5 * g + 0.15 * b) / 165) * 3
            i = min(2, int(t))
            d[x, y] = tuple(round(p + (q - p) * (t - i)) for p, q in zip(rampa[i], rampa[i + 1])) + (a,)
    return px


def ladrilhos(amb):
    cast = Image.open(amb / "Gothic-Castle-Files/PNG/layers/gothic-castle-tileset.png").convert("RGBA")
    gruta = Image.open(amb / "caverns-files-web/layers/tiles.png").convert("RGBA")
    horror = Image.open(amb / "Gothic-Horror-Files/PNG/layers/tiles.png").convert("RGBA")
    c = lambda im, x, y, w=32, h=32: im.crop((x, y, x + w, y + h))
    escuro = lambda im, k: Image.blend(im, Image.new("RGBA", im.size, (8, 6, 11, 255)), k)
    # beiral: ponta esquerda, dois meios e ponta direita, 16x16 cada
    beiral = Image.new("RGBA", (32, 32))
    for i, x in enumerate((48, 64)):
        beiral.alpha_composite(c(horror, x, 16, 16, 16), (i * 16, 0))
    beiral.alpha_composite(c(horror, 32, 16, 16, 16), (0, 16))
    beiral.alpha_composite(c(horror, 96, 16, 16, 16), (16, 16))
    pedra = {"topo": c(cast, 240, 192), "base": c(cast, 240, 96), "esq": c(cast, 288, 144), "dir": c(cast, 192, 144)}
    pedra["meio"] = escuro(c(cast, 240, 192), 0.72)
    breu = c(gruta, 224, 32)
    rocha = {k: breu.copy() for k in ("topo", "base", "esq", "dir", "meio")}
    rocha["topo"].alpha_composite(c(gruta, 208, 144, 32, 16))
    rocha["base"].alpha_composite(c(gruta, 208, 80, 32, 16), (0, 16))
    rocha["esq"].alpha_composite(c(gruta, 112, 32, 16, 32))
    rocha["dir"].alpha_composite(c(gruta, 368, 32, 16, 32), (16, 0))
    rocha["meio"] = c(gruta, 128, 32)
    im = Image.new("RGBA", (32 * len(BLOCOS), 32 * len(ALAS)))
    for a, rampa in ALAS.items():
        for i, k in enumerate(BLOCOS):
            q = beiral if k == "plataforma" else (pedra if rampa else rocha)[k]
            im.paste(tinge(q, rampa or (ALAS[2] if k == "plataforma" else None)), (i * 32, (a - 1) * 32))
    return im


def grava(im, nome):
    """Paleta só quando não perde nenhuma cor."""
    cores = im.getcolors(256)
    im.save(SAIDA / nome, optimize=True)
    return cores and len(cores)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--legacy", required=True, type=pathlib.Path)
    ap.add_argument("--town", required=True, type=pathlib.Path)
    ap.add_argument("previa", nargs="?")
    o = ap.parse_args()
    base = next(p for p in (o.legacy / "Assets", o.legacy) if (p / "Gothicvania").is_dir())
    SAIDA.mkdir(parents=True, exist_ok=True)
    js = {}
    for nome, (vira, porte, voa, anims) in BICHOS.items():
        anims = {**anims}
        for k, v in (("walk", anims["idle"]), ("attack", anims["idle"]), ("hurt", (anims["idle"][0], [0], 8)), ("death", (FX[1], None, 16))):
            anims.setdefault(k, v)
        im, med, faixas = folha(anims, base, vira)
        grava(im, f"{nome}.png")
        js[nome] = {"file": f"assets/aventura/gotico/{nome}.png", **med, "voa": voa, "esc": porte, "anims": faixas}
        print(nome, im.size, med)
    gente = {}
    for nome, (pasta, fps) in GENTE.items():
        im, med, faixas = folha({"idle": (pasta, None, fps)}, o.town / "PNG/sprites", False)
        grava(im, f"{nome}.png")
        gente[nome] = {"file": f"assets/aventura/gotico/{nome}.png", **med, "n": faixas["idle"][1], "fps": fps}
        print(nome, im.size, med)
    lin = lambda d: "{\n" + "".join(f"  {k}: {json.dumps(v)},\n" for k, v in d.items()) + "}"
    (RAIZ / "src/game/castelo-bichos.js").write_text(
        "// Gerado por tools/gerar_gotico.py: folhas e medidas dos inimigos e moradores do Castelo. Não edite à mão.\n"
        "// `pe` é a linha dos pés, `alt` e `larg` a medida do corpo (pixels do desenho), `esc` a escala no mundo [comum, chefe];\n// animação = [primeiro quadro, último, por segundo].\n"
        f"export const BICHOS = {lin(js)};\nexport const GENTE = {lin(gente)};\n", encoding="utf-8")
    amb = base / "Gothicvania/Environments"
    grava(ladrilhos(amb), "ladrilhos.png")
    for k, f in FUNDOS.items():
        im = Image.open(amb / f).convert("RGBA")
        grava(im.crop((480, 0, 960, 304)) if k == "vitral" else im, f"fundo-{k}.png")
    camadas = o.town / "PNG/environment/layers"
    grava(Image.open(camadas / "background.png").convert("RGBA"), "fundo-ceu.png")
    grava(Image.open(camadas / "middleground.png").convert("RGBA"), "fundo-cidade.png")
    objs = [Image.open(o.town / f"PNG/environment/props-sliced/{n}.png").convert("RGBA") for n in ("wagon", "crate-stack", "barrel", "street-lamp")]
    im = Image.new("RGBA", (sum(q.width for q in objs), max(q.height for q in objs)))
    x = 0
    for q in objs:
        im.alpha_composite(q, (x, im.height - q.height))
        print("objeto", x, q.size)
        x += q.width
    grava(im, "objetos.png")
    if o.previa:
        fs = sorted(SAIDA.glob("*.png"))
        ims = [Image.open(f).convert("RGBA") for f in fs if not f.name.startswith("fundo")]
        pv = Image.new("RGB", (2050, sum(i.height + 6 for i in ims)), (90, 90, 104))
        y = 0
        for i in ims:
            pv.paste(i, (0, y), i)
            y += i.height + 6
        pv.save(o.previa)


if __name__ == "__main__":
    main()
