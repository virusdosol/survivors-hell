"""Heróis (6 classes, 2 gêneros) e moradores do Vale, com as unidades do Battle for Wesnoth (https://www.wesnoth.org, GPL v2 ou posterior).

Nada é desenhado aqui: cada quadro é um arquivo pronto do Wesnoth. O gerador só tira a sombra que vem no desenho (o jogo já faz a
dele), troca o magenta, que no Wesnoth é a "cor do time", pela cor da classe, e alinha todos pelos pés. O Wesnoth não tem caminhada
para estas unidades: `anda` balança as pernas do quadro parado a partir do quadril (medidas em PERNAS), sem mexer na arma. O Paladino
galopa com as patas do cavaleiro comum, que tem o mesmo cavalo e o galope completo. Todos olham para a direita, como os NPCs e os monstros; o jogo espelha.

Uso: python tools/gerar_herois.py [--de CLONE_DO_WESNOTH] [previa.png]
     --de copia do clone para assets/fontes/wesnoth o que faltar
Gera assets/hero/<classe>-<m|f>.png   uma linha de quadros LADO_W x LADO_H: 2 parado, 8 andando e o golpe
     assets/hero/moradores.png        uma linha por morador, 2 quadros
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
VERMELHO, ROXO, AZUL, OURO, VERDE, VINHO, CEU, CINZA = (
    ((186, 40, 36), (255, 196, 170), (40, 6, 12)), ((112, 62, 168), (222, 196, 255), (24, 8, 44)), ((46, 98, 196), (196, 228, 255), (8, 18, 60)),
    ((214, 158, 44), (255, 240, 186), (66, 34, 8)), ((62, 142, 66), (206, 244, 176), (8, 36, 22)), ((140, 34, 54), (246, 184, 178), (36, 6, 18)),
    ((66, 150, 190), (214, 246, 255), (10, 38, 62)), ((96, 98, 112), (214, 216, 226), (22, 22, 30)))

# herói: (arquivo base, cor da classe, quadros do golpe)
HEROIS = {
    "vanguard-m": (U + "human-loyalists/general", VERMELHO, [f"-melee{i}" for i in range(1, 7)]),
    "vanguard-f": (HTTT + "lisar/human-battleprincess", VERMELHO, [f"-attack-{i}" for i in range(2, 9)]),
    "reaper-m": (U + "undead-necromancers/ancient-lich", ROXO, ["-melee-1", "-melee-2", "-magic-2"]),
    "reaper-f": (U + "undead-necromancers/necromancer+female", ROXO, ["-attack-staff-1", "-attack-staff-2", "-magic-1"]),
    "arcanist-m": (U + "human-magi/great-mage", AZUL, ["-attack-staff-1", "-attack-staff-2", "-attack-magic-2", "-attack-magic-1"]),
    "arcanist-f": (U + "human-magi/great-mage+female", AZUL, ["-attack-staff-1", "-attack-staff-2", "-attack-magic-2", "-attack-magic-1"]),
    "templar-m": (U + "human-loyalists/marshal", OURO, [f"-attack-sword{i}" for i in range(1, 6)]),
    "templar-f": (U + "human-magi/white-cleric+female", OURO, [f"-mace-{i}" for i in range(1, 5)]),
    "druid-m": (U + "elves-wood/high-lord-magic", VERDE, ["", "-1", "-1", ""]),
    "druid-f": (U + "elves-wood/enchantress", VERDE, [f"-melee-{i}" for i in range(1, 7)]),
    "hunter-m": (U + "elves-wood/avenger", VINHO, ["-sword-1", "-sword-2", "-sword-3", "-sword"]),
    "hunter-f": (U + "human-outlaws/assassin+female", VINHO, ["-melee-1-1", "-melee-1-2", "-melee-2-1", "-melee-2-2"]),
    "paladin-m": (U + "human-loyalists/grand-knight/grand-knight", AZUL, [f"-se-attack{i}" for i in "2 4 5 6 7 8".split()]),
    "paladin-f": (TDG + "garard/garard", AZUL, [f"-lance{i}" for i in "2 4 5 6 7 8".split()]),
}
# Montados: quadro maior. O galope usa as patas de horseman-se-run1..8; aqui, quanto o cavalo sai do chão em cada quadro.
MONTADO = (160, 112, 100)
CAVALO, SALTO = U + "human-loyalists/horseman/horseman-se-run", (0, 1, 3, 3, 2, 0, 0, 0)
# Caminhada, em pontos do quadro final: linha do quadril, começo e fim da área das pernas, meio do pé esquerdo e do direito.
# O que está fora da área (arma, cajado, escudo) fica preso ao corpo; a espada do Vanguarda, que cruza as pernas, está em ESPADA.
PERNAS = {
    "vanguard-m": (59, 36, 64, 39, 61), "vanguard-f": (57, 36, 63, 38, 59), "reaper-m": (53, 41, 61, 46, 57), "reaper-f": (50, 26, 61, 42, 56),
    "arcanist-m": (57, 23, 59, 41, 54), "arcanist-f": (51, 32, 57, 35, 51), "templar-m": (61, 37, 63, 40, 58), "templar-f": (55, 38, 61, 41, 57),
    "druid-m": (53, 34, 63, 40, 58), "druid-f": (54, 43, 63, 49, 57), "hunter-m": (55, 38, 63, 42, 60), "hunter-f": (51, 36, 60, 40, 56),
}
ESPADA = {"vanguard-m": (60, 41.5, 0.72, 3.2)}  # linha, x do meio nela, quanto anda por linha e meia largura
# Moradores do Vale, na ordem de MORADORES em src/game/game.js; os lagartos ficam azuis como o kobold da cidade
MORADORES = {
    "eremita": (HTTT + "delfador/delfador", ROXO), "mercador": (TDG + "saurian-juvenile/juvenile_backpack", OURO), "cavaleiro": (SUL + "infantry-lieutenant", VERMELHO),
    "viking": (U + "dwarves/lord", VERMELHO), "kira": (U + "saurians/augur/augur", VINHO), "pim": (TDG + "saurian-juvenile/juvenile", CEU),
    "boticaria": (HTTT + "alchemist/alchemist", VERDE), "jardineiro": (U + "human-peasants/peasant", VERDE), "ferreiro": (U + "dwarves/runesmith", CINZA),
    "coveiro": (U + "undead-necromancers/adept", CINZA),
}
# O cajado do Ceifador vira foice: a lâmina é a do Dungeon Crawl (CC0), presa no lugar da caveira do cajado. Em cada quadro: (x, y) da
# ponta do cajado, para onde a lâmina aponta e os retângulos (x0, y0, x1, y1) da caveira e das fitas que saem
FOICE = {
    "reaper-m": {"": (39, 30, "esq", (30, 18, 43, 29), (30, 28, 36, 43)), "-melee-1": (40, 25, "esq", (32, 14, 44, 24), (25, 23, 36, 36)),
                 "-melee-2": (42, 25, "esq", (35, 14, 47, 24), (26, 22, 39, 34)), "-magic-2": (38, 28, "esq", (30, 15, 42, 27), (30, 26, 35, 41))},
    "reaper-f": {"": (72, 36, "dir", (66, 17, 84, 36)), "-attack-staff-1": (62, 27, "dir", (51, 13, 69, 21), (59, 20, 69, 27)),
                 "-attack-staff-2": (79, 54, "baixo", (73, 46, 92, 61)), "-magic-1": (70, 28, "dir", (60, 10, 79, 28))},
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
        l, x, k, m = ESPADA[nome]
        area &= ~(abs(xs - (x + (ys - l) * k)) < m)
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


def montado(nome):
    """Cavaleiro: o corpo do cavalo fica parado no quadro (pelo manto, que é da cor do time) e quem anda é o jogo."""
    base, cor, golpe = HEROIS[nome]
    manto = [int(c, 16) if isinstance(c, str) else c for c in MAGENTA]

    def poe(suf, sobe=0):
        a = sem_sombra(abre(base + suf))
        v = (a[..., 0].astype(int) << 16) | (a[..., 1].astype(int) << 8) | a[..., 2]
        ys, xs = np.nonzero(np.isin(v, manto) & (a[..., 3] > 0))
        # só o manto do cavalo: a parte de baixo da cor do time
        k = ys > np.nonzero(a[..., 3] > 200)[0].max() - 34
        return time(quadro(a, round((xs[k].min() + xs[k].max()) / 2) + 6, centro(a)[1] + sobe, MONTADO), cor)

    salva([[poe(""), poe("-se-bob1" if nome.endswith("m") else "2"), *galope(sem_sombra(abre(base)), cor), *(poe(g) for g in golpe)]], nome)
    return len(golpe)


def heroi(nome):
    base, cor, golpe = HEROIS[nome]
    if nome.startswith("paladin"):
        return montado(nome)
    a = sem_sombra(abre(base))
    cx, cy = centro(a)

    def vira(im, golpe=""):
        q = time(quadro(im, cx + (im.shape[1] - a.shape[1]) // 2, cy + (im.shape[0] - a.shape[0]) // 2), cor)
        return foice(q, *FOICE[nome][golpe]) if nome.startswith("reaper") else q

    q = vira(a)
    salva([[q, respira(q), *anda(q, nome), *(vira(sem_sombra(abre(base + g)), g) for g in golpe)]], nome)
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
        P, y = Image.new("RGBA", (2400, 2600), (74, 92, 74, 255)), 0
        for c in HEROIS:
            im = Image.open(RAIZ / f"assets/hero/{c}.png").convert("RGBA")
            w, h = MONTADO[:2] if c.startswith("paladin") else (LADO_W, LADO_H)
            P.alpha_composite(im.resize((im.width * 1, h), 0), (0, y))
            P.alpha_composite(im.crop((0, 0, w, h)).resize((w * 2, h * 2), 0), (2000 if w > 100 else 1600 + (y // h % 4) * 190, y % 2000))
            y += h
        P.crop((0, 0, 2400, y)).save(sys.argv[-1])


if __name__ == "__main__":
    main()
