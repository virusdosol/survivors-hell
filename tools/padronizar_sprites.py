"""Deixa todos os monstros no mesmo padrão e grava uma folha por monstro em assets/monsters/padrao/.

Uso: python tools/padronizar_sprites.py [previa.png]

O padrão: 1 pixel do desenho = 2 pixels do mundo (igual ao herói), contorno externo de 1 pixel na
mesma cor, sem sombra embutida (o jogo desenha uma só para todos), pés na mesma linha, cor sem neon.
Também reescreve a tabela MON_ANIMS entre os marcadores <padrao> do game.js.
"""
import pathlib
import multiprocessing
import statistics
import sys

import numpy as np
from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parent.parent
TINTA = (17, 11, 24)  # contorno
SOMBRA_RPG = (0x53, 0x45, 0x45)  # sombra embutida nos pacotes Tiny RPG
COLUNAS = 10
M, L = "assets/monsters/", "assets/fontes/luizmelo/"


def rpg(nome, esc, n_atk, **k):
    a = {"idle": (f"{M}{nome}-idle.png", 0, 5, 6), "walk": (f"{M}{nome}-walk.png", 0, 7, 9),
         "attack": (f"{M}{nome}-attack.png", 0, n_atk, 14), "hurt": None, "death": (f"{M}{nome}-death.png", 0, 3, 8)}
    return dict(cel=100, esc=esc, anims=a, **k)


def luiz(nome, esc, walk, **k):
    p = lambda an, fim, fps: (f"{L}{nome}-{an}.png", 0, fim, fps)
    return dict(cel=150, esc=esc, anims={"idle": p("idle", 3, 6), "walk": p("walk", walk, 10 if walk > 3 else 7),
                                         "attack": p("attack", 7, 14), "hurt": p("hurt", 3, 14), "death": p("death", 3, 8)}, **k)


# esc = fator de tamanho do desenho; cor = (saturação, brilho); voa = altura do voo em pixels do desenho
MONSTROS = {
    "orc": rpg("orc", 1.4, 5),
    "blood": rpg("blood", 1.15, 7, cor=(0.9, 1.1)),
    "demon": rpg("demon", 1.3, 6, cor=(0.95, 1.2)),
    "soldier": rpg("soldier", 1.3, 5),
    "goblin": luiz("goblin", 0.72, 7, cor=(0.95, 1.15)),
    "mushroom": luiz("mushroom", 0.72, 7),
    "skeleton": luiz("skeleton", 0.62, 3, cor=(1.0, 1.15)),
    "flyingeye": dict(cel=150, esc=0.85, voa=9, cor=(0.95, 1.2), anims={
        "idle": (f"{L}flyingeye-walk.png", 0, 7, 8), "walk": (f"{L}flyingeye-walk.png", 0, 7, 12), "attack": (f"{L}flyingeye-attack.png", 0, 7, 14),
        "hurt": (f"{L}flyingeye-hurt.png", 0, 3, 14), "death": (f"{L}flyingeye-death.png", 0, 3, 8)}),
    "slime": dict(cel=156, esc=0.85, cor=(0.68, 0.9), anims={
        "idle": (f"{M}slime-idle.png", 0, 13, 8), "walk": (f"{M}slime-walk.png", 0, 5, 9), "attack": (f"{M}slime-attack.png", 0, 18, 22),
        "hurt": (f"{M}slime-hurt.png", 0, 2, 12), "death": (f"{M}slime-death.png", 0, 10, 12)}),
    "mimic": dict(cel=146, esc=0.85, cor=(1.15, 0.95), anims={
        "idle": (f"{M}mimic-walk.png", 0, 2, 4), "walk": (f"{M}mimic-walk.png", 0, 5, 9), "attack": (f"{M}mimic-attack.png", 0, 13, 16),
        "hurt": (f"{M}mimic-hurt.png", 0, 2, 12), "death": (f"{M}mimic-death.png", 0, 5, 10)}),
    "rat": dict(cel=70, esc=0.72, cor=(0.9, 1.25), anims={
        "idle": (f"{M}rat-idle.png", 0, 9, 7), "walk": (f"{M}rat-run.png", 0, 7, 13), "attack": (f"{M}rat-attack.png", 0, 11, 16),
        "hurt": (f"{M}rat-hurt.png", 0, 2, 12), "death": (f"{M}rat-death.png", 0, 5, 10)}),
    "bat": dict(cel=87, esc=0.68, voa=11, cor=(0.85, 1.6), anims={
        "idle": (f"{M}bat-fly.png", 0, 10, 12), "walk": (f"{M}bat-fly.png", 0, 10, 14), "attack": (f"{M}bat-attack.png", 0, 10, 16),
        "hurt": (f"{M}bat-hurt.png", 0, 2, 12), "death": (f"{M}bat-death.png", 0, 3, 8)}),
    "mimicboss": dict(cel=146, esc=1.0, cor=(1.15, 0.95), anims={
        "idle": (f"{M}mimicboss-idle.png", 0, 8, 6), "walk": (f"{M}mimicboss-idle.png", 0, 8, 8), "attack": (f"{M}mimicboss-attack.png", 0, 12, 12),
        "hurt": (f"{M}mimicboss-transform.png", 0, 3, 16), "death": (f"{M}mimicboss-transform.png", 0, 6, 9)}),
}


def vizinhos(m):
    """Pixels encostados (4 lados) em m."""
    v = np.zeros_like(m)
    v[1:] |= m[:-1]
    v[:-1] |= m[1:]
    v[:, 1:] |= m[:, :-1]
    v[:, :-1] |= m[:, 1:]
    return v


def descasca(a, limite, voltas):
    """Tira o contorno escuro externo, camada por camada; o contorno padrão é refeito depois."""
    a = a.copy()
    for _ in range(voltas):
        cheio = a[..., 3] > 0
        borda = cheio & vizinhos(np.pad(~cheio, 1, constant_values=True))[1:-1, 1:-1]
        tira = borda & (a[..., :3].max(-1) <= limite)
        if not tira.any():
            break
        a[tira] = 0
    return a


def contorno(a):
    """Contorno externo de 1 pixel."""
    a = np.pad(a, ((1, 1), (1, 1), (0, 0)))
    cheio = a[..., 3] > 0
    a[vizinhos(cheio) & ~cheio] = (*TINTA, 255)
    return a


def epx(a):
    """Scale2x: dobra o desenho sem borrar nem serrilhar as diagonais."""
    h, w = a.shape[:2]
    p = np.pad(a, ((1, 1), (1, 1), (0, 0)))
    c, n, s, o, l = p[1:-1, 1:-1], p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]
    ig = lambda x, y: (x == y).all(-1)
    r = np.zeros((h * 2, w * 2, 4), a.dtype)
    for (i, j), v, x, vo, xo in (((0, 0), n, o, s, l), ((0, 1), n, l, s, o), ((1, 0), s, o, n, l), ((1, 1), s, l, n, o)):
        q = c.copy()
        usa = ig(v, x) & ~ig(v, xo) & ~ig(x, vo)
        q[usa] = v[usa]
        r[i::2, j::2] = q
    return r


def redimensiona(a, esc):
    """Muda o tamanho mantendo pixels cheios: cada pixel novo fica com a cor mais votada da sua área."""
    if esc == 1:
        return a
    g = epx(epx(a))
    k, (h, w) = 4 / esc, a.shape[:2]
    H, W = round(h * esc), round(w * esc)
    out = np.zeros((H, W, 4), np.uint8)
    cheio = np.nonzero(a[..., 3])
    if not len(cheio[0]):
        return out
    y0, y1, x0, x1 = (int(v * esc) for v in (cheio[0].min() - 2, cheio[0].max() + 3, cheio[1].min() - 2, cheio[1].max() + 3))
    for y in range(max(0, y0), min(H, y1 + 1)):
        for x in range(max(0, x0), min(W, x1 + 1)):
            b = g[int(y * k):max(int((y + 1) * k), int(y * k) + 1), int(x * k):max(int((x + 1) * k), int(x * k) + 1)].reshape(-1, 4)
            c = b[b[:, 3] > 0]
            if len(c) * 2 >= max(1, len(b)) and len(c):
                cores, q = np.unique(c[:, :3], axis=0, return_counts=True)
                out[y, x] = (*cores[q.argmax()], 255)
    return out


def tinge(a, sat, luz):
    f = a[..., :3].astype(float)
    cinza = (f @ [0.3, 0.59, 0.11])[..., None]
    f = (cinza + (f - cinza) * sat) * luz
    a[..., :3] = np.clip(f, 0, 255)
    a[a[..., 3] == 0] = 0
    return a


def quadro(im, i, m):
    c = m["cel"]
    a = np.array(im.crop((i % (im.width // c) * c, 0, (i % (im.width // c) + 1) * c, c)))
    a[a[..., 3] < 128] = 0
    a[a[..., 3] > 0, 3] = 255
    a[(a[..., :3] == SOMBRA_RPG).all(-1)] = 0
    if c == 100:  # tinta que sobrou da sombra: a que não encosta em nenhuma cor
        cor = (a[..., 3] > 0) & (a[..., :3].max(-1) > 14)
        a[~(cor | vizinhos(cor))] = 0
    a = descasca(a, 34 if c == 100 else 14, 1)
    return a


def caixa(a):
    ys, xs = np.nonzero(a[..., 3])
    return (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1) if len(xs) else None


def monta(nome, m):
    sat, luz = m.get("cor", (1, 1))
    esc, todos, anims = m["esc"], [], {}
    centro = None
    for an, v in m["anims"].items():
        if v is None:  # golpe sofrido sem arte própria: recua o corpo dois passos
            ini = anims["idle"][0]
            qs = [(np.roll(todos[ini][0], -d, axis=1), todos[ini][1]) for d in (3, 2, 1)]
            fps = 14
        else:
            arq, a0, a1, fps = v
            im = Image.open(RAIZ / arq).convert("RGBA")
            qs = [quadro(im, i, m) for i in range(a0, a1 + 1)]
            cx = [caixa(q) for q in qs if caixa(q)]
            pe = statistics.median(b[3] for b in cx)
            if centro is None:
                centro = m["cel"] / 2 if m["cel"] == 100 else statistics.median((b[0] + b[2]) / 2 for b in cx)
            qs = [(tinge(redimensiona(q, esc), sat, luz), pe * esc) for q in qs]
        anims[an] = (len(todos), len(todos) + len(qs) - 1, fps)
        todos += qs
    cx = [(caixa(q), pe) for q, pe in todos if caixa(q)]
    meio = centro * esc
    lado = int(max(max(meio - b[0], b[2] - meio) for b, _ in cx)) + 3
    alto = int(max(pe - b[1] for b, pe in cx)) + 3
    baixo = max(0, int(max(b[3] - pe for b, pe in cx))) + 2
    fw, fh, voa = lado * 2, alto + baixo, m.get("voa", 0)
    folha = Image.new("RGBA", (fw * min(COLUNAS, len(todos)), fh * -(-len(todos) // COLUNAS)))
    for i, (q, pe) in enumerate(todos):
        b = caixa(q)
        if not b:
            continue
        t = contorno(q[b[1]:b[3], b[0]:b[2]])
        folha.paste(Image.fromarray(t), (i % COLUNAS * fw + round(b[0] - meio + lado) - 1, i // COLUNAS * fh + round(b[1] - pe) + alto - 1))
    folha = folha.quantize(63, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).convert("RGBA") if len(folha.getcolors(1 << 20)) > 64 else folha
    folha.save(RAIZ / f"{M}padrao/{nome}.png", optimize=True)
    alt = statistics.median(b[3] - b[1] for b, _ in cx[: anims["walk"][1] + 1])
    larg = statistics.median(b[2] - b[0] for b, _ in cx[: anims["walk"][1] + 1])
    return dict(fw=fw, fh=fh, pe=alto, voa=voa, alt=int(alt) + 2, larg=int(larg) + 2, anims=anims, folha=folha)


def main():
    linhas = []
    with multiprocessing.Pool() as pool:
        feitos = dict(zip(MONSTROS, pool.starmap(monta, MONSTROS.items())))
    for nome, r in feitos.items():
        an = ", ".join(f"{k}: [{a}, {b}, {f}]" for k, (a, b, f) in r["anims"].items())
        linhas.append(f"  {nome}: folhaPadrao(`{M}padrao/{nome}.png`, {r['fw']}, {r['fh']}, {r['pe']}, {r['voa']}, {r['alt']}, {r['larg']}, {{ {an} }}),")
        print(f"{nome:10} quadro {r['fw']}x{r['fh']}  corpo {r['larg']}x{r['alt']}  {r['folha'].size}")
    jogo = RAIZ / "src/game/game.js"
    s = jogo.read_text(encoding="utf-8")
    a, b = "  // <padrao> gerado por tools/padronizar_sprites.py\n", "  // </padrao>\n"
    if a in s:
        i, j = s.index(a) + len(a), s.index(b)
        jogo.write_text(s[:i] + "\n".join(linhas) + "\n" + s[j:], encoding="utf-8")
    else:
        print("game.js sem os marcadores <padrao>:\n" + "\n".join(linhas))
    if len(sys.argv) > 1:
        heroi = Image.open(RAIZ / "assets/hero/idle-down.png").convert("RGBA").crop((0, 0, 96, 80))
        P = Image.new("RGBA", (1500, 110 * len(feitos)), (52, 50, 62, 255))
        for y, (nome, r) in enumerate(feitos.items()):
            f, x = r["folha"], 100
            P.alpha_composite(heroi.resize((192, 160), 0).crop((40, 40, 150, 130)), (0, y * 110 + 10))
            for a0, a1, _ in r["anims"].values():
                for i in dict.fromkeys((a0, (a0 + a1) // 2, a1)):
                    q = f.crop((i % COLUNAS * r["fw"], i // COLUNAS * r["fh"], (i % COLUNAS + 1) * r["fw"], (i // COLUNAS + 1) * r["fh"]))
                    bb = q.getbbox()
                    if not bb or x > 1380:
                        continue
                    q = q.crop((bb[0], 0, bb[2], q.height)).resize(((bb[2] - bb[0]) * 2, q.height * 2), 0)
                    topo = y * 110 + 98 - (r["pe"] + r["voa"]) * 2
                    P.alpha_composite(q.crop((0, max(0, -topo), q.width, q.height)), (x, max(0, topo)))
                    x += q.width + 8
        P.save(sys.argv[1])


if __name__ == "__main__":
    main()
