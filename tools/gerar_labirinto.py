"""Labirinto dos chefes: mapa, ladrilhos e os dois portões grandes.

Uso: python tools/gerar_labirinto.py [previa.png]
Gera assets/maze/ladrilhos.png  32x32: 0-5 chão, 6-7 chão do salão, 8-11 parede, 12-13 parede com nicho, 14-15 topo, 16-17 parede do salão
     assets/maze/portoes.png    96x96: 0 portão do chefe 10 aberto, 1 trancado, 2 porta do labirinto (praça)
     assets/maze/braseiro.png   40x48: 4 quadros
     assets/bosses/totem.png    48x64: totem que protege os chefes
     assets/city/tecela.png     48x48: NPC que funde almas
e reescreve o bloco <labirinto> do game.js (LAB_MAPA: # parede, . chão, , salão, 1-9 e X portões, S entrada, b braseiro).
"""
import pathlib
import random
import sys

import numpy as np
from PIL import Image

import icones_dcss as dcss
from gerar_arenas import ladrilho
from gerar_cenario import cadeado, centra
from padronizar_sprites import contorno, redimensiona, tinge
from pixel import Tela, ramp

RAIZ = pathlib.Path(__file__).resolve().parent.parent
FL, WL = "d/floor/", "d/wall/"
CHAO = [FL + f"rect_gray{i}" for i in (0, 1, 2, 3, 0, 1)]
SALAO = [FL + "tomb0", FL + "tomb1"]
PAREDE = [WL + f"catacombs{i}" for i in (0, 1, 10, 12)]
NICHO = [WL + "catacombs3", WL + "catacombs7"]
SALAO_P = [WL + "hell07", WL + "hell08"]
FINAL, PORTA = "d/gateways/enter_abyss1", "d/gateways/enter_tartarus1"
BRASEIRO = [f"e/mon/statues/guardian-eyeclosed-flame{i}" for i in (1, 2, 3, 4)]
NPC = "e/mon/deep_elf_death_mage"
TOTEM = "e/mon/statues/orange_crystal_statue"
CW, CH = 9, 6  # celas do labirinto; cada cela tem 2x2 ladrilhos de chão e 1 de parede


def fontes():
    return set(CHAO + SALAO + PAREDE + NICHO + SALAO_P + [FINAL, PORTA, NPC, TOTEM] + BRASEIRO)


def gera(seed):
    """Árvore de caminhos por busca em profundidade; devolve o mapa ou None se não couberem os 9 portões."""
    r = random.Random(seed)
    ini = (CW // 2, CH - 1)
    liga, visto, pilha = {(x, y): set() for x in range(CW) for y in range(CH)}, {ini}, [ini]
    while pilha:
        x, y = pilha[-1] if r.random() < 0.7 else r.choice(pilha)
        viz = [(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if (x + dx, y + dy) in liga and (x + dx, y + dy) not in visto]
        if not viz:
            pilha.remove((x, y))
            continue
        v = r.choice(viz)
        liga[(x, y)].add(v), liga[v].add((x, y))
        visto.add(v), pilha.append(v)
    dist, fila = {ini: 0}, [ini]
    for c in fila:
        for v in liga[c]:
            if v not in dist:
                dist[v] = dist[c] + 1
                fila.append(v)
    # o salão do chefe final fica no alto, atrás da cela de cima mais distante
    fim = max((c for c in liga if c[1] == 0 and abs(c[0] - CW // 2) <= 1), key=dist.get)
    becos = sorted((c for c in liga if len(liga[c]) == 1 and c not in (ini, fim)), key=dist.get)
    bons = [c for c in becos if (c[0], c[1] - 1) not in liga[c]]
    if len(bons) != 9 or len(becos) != 9 or dist[fim] < 12 or dist[bons[0]] < 2:
        return None
    H0 = 7  # altura do salão, com a parede
    W, H = CW * 3 + 1, CH * 3 + 1 + H0
    m = [["#"] * W for _ in range(H)]
    for (x, y), vs in liga.items():
        X, Y = x * 3 + 1, y * 3 + 1 + H0
        for i in range(2):
            for j in range(2):
                m[Y + j][X + i] = "."
        for u, v in vs:
            if u > x:
                m[Y][X + 2] = m[Y + 1][X + 2] = "."
            if v > y:
                m[Y + 2][X] = m[Y + 2][X + 1] = "."
    cx = W // 2
    for y in range(2, H0 - 1):
        for x in range(cx - 6, cx + 6):
            m[y][x] = ","
    X = fim[0] * 3 + 1
    for y in range(H0 - 1, H0 + 1):
        m[y][X] = m[y][X + 1] = ","
    m[2][cx] = "X"
    for x in (cx - 5, cx + 4):
        m[2][x] = "b"
        m[H0 - 2][x] = "b"
    for k, (x, y) in enumerate(bons):
        m[y * 3 + 1 + H0][x * 3 + 2] = str(k + 1)
    m[ini[1] * 3 + 2 + H0][ini[0] * 3 + 2] = "S"
    # braseiros em celas de passagem, longe uns dos outros
    postos = []
    for (x, y) in sorted(liga, key=lambda c: r.random()):
        if len(liga[(x, y)]) >= 2 and (x, y - 1) not in liga[(x, y)] and (x, y) != fim and all(abs(x - a) + abs(y - b) > 2 for a, b in postos):
            postos.append((x, y))
            m[y * 3 + 1 + H0][x * 3 + 1] = "b"
    return ["".join(l) for l in m], dist[fim], [dist[c] for c in bons]


def mapa():
    melhor = None
    for s in range(6000):
        g = gera(s)
        if g and (melhor is None or g[1] > melhor[1]):
            melhor = g
    print("caminho até o fim:", melhor[1], "celas; portões:", melhor[2])
    return melhor[0]


def ladrilhos():
    fila = [ladrilho(s, 0.7, 52, 10) for s in CHAO] + [ladrilho(s, 0.8, 62, 14) for s in SALAO] + [ladrilho(s, 0.75, 88, 26) for s in PAREDE]
    fila += [ladrilho(s, 0.75, 84, 26) for s in NICHO] + [ladrilho(s, 0.5, 20, 7) for s in PAREDE[:2]] + [ladrilho(s, 0.55, 74, 26) for s in SALAO_P]
    folha = Image.new("RGB", (32 * len(fila), 32))
    for i, q in enumerate(fila):
        a = np.array(q.convert("RGB")).astype(float)
        if 8 <= i < 14 or i >= 16:  # parede vista de frente: borda clara em cima, sombra embaixo
            a[:3] = a[:3] * 0.5 + 75
            a[3] *= 0.4
            a[-5:] *= np.linspace(0.8, 0.35, 5)[:, None, None]
        folha.paste(Image.fromarray(a.clip(0, 255).astype(np.uint8)), (i * 32, 0))
    folha.quantize(200, dither=Image.Dither.NONE).save(RAIZ / "assets/maze/ladrilhos.png", optimize=True)
    return folha


def abre(spec):
    return dcss.limpa(Image.open(dcss.FONTES / f"{spec}.png"))


def degraus(larg, cor, n=3):
    t = Tela(96)
    for k in range(n):
        L = larg / 2 - k * 5
        t.pinta(t.m_poly([(48 - L, 95 - k * 5), (48 + L, 95 - k * 5), (48 + L - 2, 88 - k * 5), (48 - L + 2, 88 - k * 5)]), cor, 2)
    return t.img


def junta(fundo, a, sobe):
    q = centra(contorno(a), 96, 96 - sobe)
    m = q[..., 3] > 0
    fundo[: 96 - sobe][m] = q[m]
    return fundo


def portoes():
    folha = Image.new("RGBA", (96 * 3, 96))
    final = redimensiona(abre(FINAL), 2.6)
    aberto = junta(degraus(92, ramp(0x4A3A5C), 2), final, 7)
    folha.paste(Image.fromarray(aberto), (0, 0))
    fech = tinge(aberto.copy(), 0.35, 0.8)
    peq = np.zeros((48, 48, 4), np.uint8)
    cad = cadeado(peq)[20:42, 14:34]
    cad = redimensiona(cad.copy(), 1.6)
    y, x = 44, 48 - cad.shape[1] // 2
    k = cad[..., 3] > 0
    fech[y:y + cad.shape[0], x:x + cad.shape[1]][k] = cad[k]
    folha.paste(Image.fromarray(fech), (96, 0))
    porta = junta(degraus(96, ramp(0x8A8578)), redimensiona(abre(PORTA), 2.4), 14)
    folha.paste(Image.fromarray(porta), (192, 0))
    folha.save(RAIZ / "assets/maze/portoes.png", optimize=True)
    return folha


def braseiro():
    folha = Image.new("RGBA", (40 * 4, 48))
    for i, s in enumerate(BRASEIRO):
        folha.paste(Image.fromarray(centra(contorno(redimensiona(abre(s), 1.35)), 40, 48)), (i * 40, 0))
    folha.save(RAIZ / "assets/maze/braseiro.png", optimize=True)
    return folha


def tecela():
    """NPC que funde almas: um desenho parado, contornado no padrão."""
    im = Image.fromarray(centra(contorno(redimensiona(abre(NPC), 1.35)), 48, 48))
    im.save(RAIZ / "assets/city/tecela.png", optimize=True)
    return im


def totem():
    im = Image.fromarray(centra(contorno(redimensiona(abre(TOTEM), 1.6)), 48, 64))
    im.save(RAIZ / "assets/bosses/totem.png", optimize=True)


def main():
    (RAIZ / "assets/maze").mkdir(exist_ok=True)
    l, p, b, n = ladrilhos(), portoes(), braseiro(), tecela()
    totem()
    m = mapa()
    print("\n".join(m))
    js = RAIZ / "src/game/game.js"
    s = js.read_text(encoding="utf-8")
    a, z = "// <labirinto> gerado por tools/gerar_labirinto.py\n", "// </labirinto>"
    if a in s:
        s = s[: s.index(a) + len(a)] + "const LAB_MAPA = [\n" + "".join(f"  `{x}`,\n" for x in m) + "];\n" + s[s.index(z):]
        js.write_text(s, encoding="utf-8")
    if len(sys.argv) > 1:
        P = Image.new("RGBA", (1160, 500), (52, 50, 62, 255))
        P.paste(l.resize((l.width * 2, 64), 0), (0, 0))
        P.alpha_composite(p.resize((p.width * 3, p.height * 3), 0), (0, 80))
        P.alpha_composite(b.resize((b.width * 2, b.height * 2), 0), (0, 390))
        P.alpha_composite(n.resize((144, 144), 0), (900, 100))
        P.save(sys.argv[1])


if __name__ == "__main__":
    main()
