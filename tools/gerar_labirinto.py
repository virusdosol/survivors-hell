"""Labirinto dos chefes: mapa, ladrilhos e os dois portões grandes.

Uso: python tools/gerar_labirinto.py [previa.png]
Gera assets/maze/ladrilhos.png  32x32: 0-5 chão, 6-7 chão do salão, 8-11 parede, 12-13 parede com nicho, 14-15 topo, 16-17 parede do salão
     assets/maze/portoes.png    96x96: 0 portão do chefe 10 aberto, 1 trancado
     assets/maze/porta.png      48x48: porta do labirinto na clareira, 4 quadros com as runas acendendo
     assets/maze/braseiro.png   40x48: 4 quadros
     assets/maze/becos.png      48x48: 6 enfeites dos becos sem saída
     assets/bosses/totem.png    48x64: totem que protege os chefes
     assets/city/tecela.png     48x48: NPC que funde almas
e reescreve o bloco <labirinto> do game.js (LAB_MAPA: # parede, . chão, , salão, 1-9 e X portões, S entrada, b braseiro, o ossada,
C o Calado, p as quatro piras da missão da 3ª classe, na ordem de PIRAS em limiar.js).
"""
import pathlib
import random
import sys

import numpy as np
from PIL import Image

import icones_dcss as dcss
import cenario_lpc as lpc
from gerar_cenario import cadeado, centra
from padronizar_sprites import contorno, redimensiona, tinge
from pixel import Tela, ramp

RAIZ = pathlib.Path(__file__).resolve().parent.parent
WL = "d/wall/"
NICHO = [WL + "catacombs3", WL + "catacombs7"]
FINAL, PORTA = "d/gateways/enter_abyss1", "d/doors/runed_door"
BRASEIRO = [f"e/mon/statues/guardian-eyeclosed-flame{i}" for i in (1, 2, 3, 4)]
NPC = "e/mon/deep_elf_death_mage"
TOTEM = "e/mon/statues/orange_crystal_statue"
# enfeites dos becos sem saída (letra o do mapa)
BECO = [f"d/{x}" for x in ("altars/kikubaaqudgha", "vaults/sarcophagus_sealed", "statues/statue_wraith", "statues/crumbled_column_4", "statues/crumbled_column_6", "statues/statue_imp")]
CW, CH = 17, 11  # celas do labirinto; cada cela tem 2x2 ladrilhos de chão e 1 de parede


def fontes():
    return set(NICHO + [FINAL, PORTA, NPC, TOTEM] + BRASEIRO + BECO)


def distancias(liga, ini):
    dist, fila = {ini: 0}, [ini]
    for c in fila:
        for v in liga[c]:
            if v not in dist:
                dist[v] = dist[c] + 1
                fila.append(v)
    return dist


def gera(seed):
    """Árvore de caminhos em profundidade, com voltas a mais para confundir. Devolve None se não servir."""
    r = random.Random(seed)
    ini = (CW // 2, CH - 1)
    liga, visto, pilha = {(x, y): set() for x in range(CW) for y in range(CH)}, {ini}, [ini]
    while pilha:
        x, y = pilha[-1] if r.random() < 0.8 else r.choice(pilha)
        viz = [(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if (x + dx, y + dy) in liga and (x + dx, y + dy) not in visto]
        if not viz:
            pilha.remove((x, y))
            continue
        v = r.choice(viz)
        liga[(x, y)].add(v), liga[v].add((x, y))
        visto.add(v), pilha.append(v)
    dist = distancias(liga, ini)
    # o salão do chefe final fica no alto, atrás da cela de cima mais distante
    fim = max((c for c in liga if c[1] == 0 and abs(c[0] - CW // 2) <= 1), key=dist.get)
    if dist[fim] < 38 or (ini[0], ini[1] - 1) in liga[ini]:
        return None
    # voltas: paredes derrubadas entre corredores que estavam longe um do outro, sem gastar becos
    voltas = 0
    pares = [((x, y), (x + dx, y + dy)) for x, y in liga for dx, dy in ((1, 0), (0, 1)) if (x + dx, y + dy) in liga]
    r.shuffle(pares)
    for a, b in pares:
        if voltas == 14:
            break
        if b in liga[a] or len(liga[a]) != 2 or len(liga[b]) != 2 or fim in (a, b) or distancias(liga, a)[b] < 10:
            continue
        liga[a].add(b), liga[b].add(a)
        voltas += 1
    dist = distancias(liga, ini)
    becos = sorted((c for c in liga if len(liga[c]) == 1 and c not in (ini, fim)), key=dist.get)
    bons = [c for c in becos if (c[0], c[1] - 1) not in liga[c]]
    if len(bons) < 14 or not 32 <= dist[fim] <= 60:
        return None  # a porta de saída precisa de parede atrás
    # portões: becos cada vez mais fundos e longe uns dos outros; o que sobra é beco sem saída de verdade
    postos = []
    for k in range(9):
        alvo = 7 + (dist[fim] - 1 - 7) * k / 8
        livres = [c for c in bons if all(abs(c[0] - a) + abs(c[1] - b) > 3 for a, b in postos) and (not postos or dist[c] > dist[postos[-1]]) and dist[c] < dist[fim]]
        if not livres:
            return None
        c = min(livres, key=lambda c: abs(dist[c] - alvo))
        if abs(dist[c] - alvo) > 9:
            return None
        postos.append(c)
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
    for k, (x, y) in enumerate(postos):
        m[y * 3 + 1 + H0][x * 3 + 2] = str(k + 1)
    m[ini[1] * 3 + 1 + H0][ini[0] * 3 + 2] = "S"
    m[ini[1] * 3 + 1 + H0][ini[0] * 3 + 1] = "."
    # ossadas nos becos vazios e braseiros espalhados, inclusive em alguns becos, para enganar
    vazios = [c for c in becos if c not in postos]
    for x, y in vazios:
        m[y * 3 + 1 + H0 + r.randrange(2)][x * 3 + 1 + r.randrange(2)] = "o"
    luz = []
    for (x, y) in sorted(liga, key=lambda c: r.random()):
        if (x, y - 1) in liga[(x, y)] or (x, y) in postos or (x, y) in (ini, fim) or any(abs(x - a) + abs(y - b) <= 3 for a, b in luz):
            continue
        luz.append((x, y))
        for i in range(2):
            for j in range(2):
                m[y * 3 + 1 + H0 + j][x * 3 + 1 + i] = "."
        m[y * 3 + 1 + H0][x * 3 + 1] = "b"
    return ["".join(l) for l in m], dist[fim], [dist[c] for c in postos], len(vazios), voltas


def mapa():
    melhor, nota = None, -1
    for s in range(12000):
        g = gera(s)
        n = g and g[3] + 2 * g[4] + g[1] / 2
        if g and n > nota:
            melhor, nota = g, n
    print(f"caminho até o fim: {melhor[1]} celas; portões: {melhor[2]}; becos vazios: {melhor[3]}; voltas: {melhor[4]}")
    return melhor[0]


def nicho(spec):
    """Nicho de ossos (Dungeon Crawl), na cor da parede."""
    f = np.array(abre(spec))[:32, :32, :3].astype(float)
    cinza = f @ [0.3, 0.59, 0.11]
    f = cinza[..., None] + (f - cinza[..., None]) * 0.5
    return Image.fromarray((np.array([74, 66, 76]) + (f * 74 / cinza.mean() - 74) * 0.55).clip(0, 255).astype(np.uint8))


def ladrilhos():
    q = lambda nome, i, cor, f: Image.fromarray(lpc.ladrilho(nome, i, cor, f))
    fila = [q("laje", i, (54, 50, 58), 0.5) for i in range(6)] + [q("espinha", i, (74, 48, 58), 0.5) for i in range(2)]
    fila += [q("muralha", i, (92, 84, 94), 0.8) for i in range(4)] + [nicho(s) for s in NICHO]
    fila += [q("muralha", i, (22, 18, 28), 0.25) for i in range(2)] + [q("muralha", i, (96, 58, 66), 0.8) for i in range(2)]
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
    folha = Image.new("RGBA", (96 * 2, 96))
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
    folha.save(RAIZ / "assets/maze/portoes.png", optimize=True)
    return folha


def porta():
    """Porta velha de madeira num arco de pedra; as runas azuis do desenho viram violeta e pulsam."""
    a = redimensiona(abre(PORTA), 1.35)
    f = a[..., :3].astype(float)
    runa = (a[..., 3] > 0) & (f[..., 2] > f[..., 0] * 1.25) & (f[..., 2] > 90)
    f = np.where(runa[..., None], f, f * [0.72, 0.66, 0.85])
    folha = Image.new("RGBA", (48 * 4, 48))
    for i, k in enumerate((0.35, 0.6, 0.85, 1.1)):
        q = a.copy()
        luz = f[..., 2:3] / 255
        q[..., :3] = np.where(runa[..., None], np.clip(luz * [205, 130, 255] * k + 25 * k, 0, 255), f)
        folha.paste(Image.fromarray(centra(contorno(q), 48, 48)), (i * 48, 0))
    folha.save(RAIZ / "assets/maze/porta.png", optimize=True)
    return folha


def braseiro():
    folha = Image.new("RGBA", (40 * 4, 48))
    for i, s in enumerate(BRASEIRO):
        folha.paste(Image.fromarray(centra(contorno(redimensiona(abre(s), 1.35)), 40, 48)), (i * 40, 0))
    folha.save(RAIZ / "assets/maze/braseiro.png", optimize=True)
    return folha


def becos():
    folha = Image.new("RGBA", (48 * len(BECO), 48))
    for i, s in enumerate(BECO):
        a = redimensiona(abre(s), 1.15)
        folha.paste(Image.fromarray(centra(contorno(tinge(a, 0.35, 0.8)), 48, 48)), (i * 48, 0))
    folha.save(RAIZ / "assets/maze/becos.png", optimize=True)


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
    totem(), becos(), porta()
    m = [list(x) for x in mapa()]
    # becos da missão da 3ª classe: o Calado e as piras da Espada, da Folha, do Sangue e do Véu (as mesmas posições de LAB.piras)
    for letra, c, l in (("C", 26, 26), ("p", 11, 12), ("p", 49, 12), ("p", 4, 33), ("p", 50, 38)):
        assert m[l][c] == "o", f"não há beco em {c},{l}: escolha outro para {letra} e ajuste LAB em game.js"
        m[l][c] = letra
    m = ["".join(x) for x in m]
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
