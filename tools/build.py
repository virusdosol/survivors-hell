#!/usr/bin/env python3
"""Gera jogar.html (arquivo único, dá duplo clique e joga) e atualiza a versão do sw.js (jogo instalado).

Lê dev.html e embute vendor/phaser.min.js, src/styles/style.css, src/game/game.js (com os módulos que ele importa) e as imagens citadas.
Cada imagem entra uma vez só, em WebP sem perda (quando fica menor que o PNG); só o logotipo e o ícone, que são
pinturas, têm perda. O código é compactado.

Uso: python tools/build.py   (requer Pillow; a compactação usa o esbuild via npx e é pulada se não houver Node)
"""
import base64, hashlib, io, pathlib, re, shutil, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
html = (ROOT / "dev.html").read_text(encoding="utf-8")
css = (ROOT / "src/styles/style.css").read_text(encoding="utf-8")


MODULOS = {}  # nome → código, na ordem em que têm de ser definidos


def junta(caminho):
    """Código do arquivo sem os `import`. Cada módulo importado entra em `MODULOS` uma vez só, fechado numa função."""
    def troca(m):
        filho = caminho.parent / m[2]
        nome = "modulo_" + re.sub(r"\W", "_", filho.stem)
        if nome not in MODULOS:
            codigo = junta(filho)
            # tudo o que algum arquivo do jogo importa dele
            nomes = sorted({n.strip() for a in ROOT.glob("src/game/*.js") for l in re.findall(r'^import \{([^}]*)\} from "\./' + re.escape(filho.name) + '";', a.read_text(encoding="utf-8"), re.M) for n in l.split(",")})
            MODULOS[nome] = f"const {nome} = (() => {{\n{re.sub('^export ', '', codigo, flags=re.M)}\nreturn {{ {', '.join(nomes)} }};\n}})();\n"
        return f"const {{{m[1]}}} = {nome};\n"
    return re.sub(r'^import \{([^}]*)\} from "(\./[\w-]+\.js)";\n', troca, caminho.read_text(encoding="utf-8"), flags=re.M)


js = junta(ROOT / "src/game/game.js")
js = "".join(MODULOS.values()) + js
assert not re.search(r"^(import|export) ", js, re.M)



# imagens já convertidas, pelo conteúdo: só o que mudou é convertido de novo
CACHE = pathlib.Path(tempfile.gettempdir()) / "survivors-build"
CACHE.mkdir(exist_ok=True)


def imagem(rel):
    """Data URI da imagem: WebP sem perda, com os mesmos pixels, ou o arquivo original se for menor."""
    dados = (ROOT / rel).read_bytes()
    guardada = CACHE / f"{hashlib.sha256(dados).hexdigest()[:24]}{PINTURAS.get(rel, '')}.txt"
    if guardada.exists():
        return guardada.read_text()
    uri = converte(rel, dados)
    guardada.write_text(uri)
    return uri


# Pinturas (não são pixel art): WebP com perda, na qualidade em que não se vê diferença.
PINTURAS = {"assets/ui/logo.png": 90, "assets/ui/icon-512.png": 86}


def converte(rel, dados):
    if rel in PINTURAS:
        saida = io.BytesIO()
        Image.open(io.BytesIO(dados)).convert("RGBA").save(saida, "WEBP", quality=PINTURAS[rel], alpha_quality=95, method=6)
        return "data:image/webp;base64," + base64.b64encode(saida.getvalue()).decode("ascii")
    mime = "image/jpeg" if rel.endswith(".jpg") else "image/png"
    if mime == "image/png":
        original = Image.open(io.BytesIO(dados)).convert("RGBA")
        saida = io.BytesIO()
        original.save(saida, "WEBP", lossless=True, quality=100, method=6, exact=True)
        assert Image.open(saida).convert("RGBA").tobytes() == original.tobytes(), f"WebP mudou os pixels de {rel}"
        if len(saida.getvalue()) < len(dados):
            dados, mime = saida.getvalue(), "image/webp"
    return f"data:{mime};base64," + base64.b64encode(dados).decode("ascii")


def compacta(codigo, tipo):
    npx = shutil.which("npx")
    if npx:
        r = subprocess.run([npx, "-y", "esbuild@0.28.2", "--minify", "--charset=utf8", f"--loader={tipo}"],
                           input=codigo, capture_output=True, encoding="utf-8")
        if r.returncode == 0:
            return r.stdout
    print(f"AVISO: esbuild indisponível; o {tipo} foi sem compactar")
    return codigo


# Embute todo PNG de assets/ que o código referencia. Cada um vira uma constante usada em todos os lugares.
# Os caminhos mais longos vão primeiro, para um não ser trocado dentro de outro.
constantes = []
citadas = sorted(set(re.findall(r"assets/[\w/.-]+\.(?:png|jpg)", re.sub(r"^\s*//.*$", "", js, flags=re.M))), key=lambda r: (-len(r), r))
for rel in citadas:
    if not (ROOT / rel).exists():
        raise SystemExit(f"ERRO: o código referencia {rel}, mas o arquivo não existe. Adicione o PNG em assets/.")
with ThreadPoolExecutor() as ex:
    uris = list(ex.map(imagem, citadas))
for i, rel in enumerate(citadas):
    nome = f"__IMG{i}"
    js = re.sub("([\"'])" + re.escape(rel) + r"\1", nome, js)  # o caminho sozinho entre aspas
    js = js.replace(rel, "${" + nome + "}")  # dentro de um template
    constantes.append(f"const {nome}=`{uris[i]}`;")
js = "\n".join(constantes) + "\n" + compacta(js, "js")
assert "</script" not in js.lower()

# Embute as fontes e as peças do HUD citadas no CSS.
for rel in sorted(set(re.findall(r"\.\./\.\./(assets/fonts/[\w.-]+\.woff2)", css))):
    css = css.replace("../../" + rel, "data:font/woff2;base64," + base64.b64encode((ROOT / rel).read_bytes()).decode("ascii"))

for rel in sorted(set(re.findall(r"\.\./\.\./(assets/ui/[\w.-]+\.png)", css))):
    css = css.replace("../../" + rel, "data:image/png;base64," + base64.b64encode((ROOT / rel).read_bytes()).decode("ascii"))

css = compacta(css, "css")

html = html.replace(
    '<link rel="stylesheet" href="src/styles/style.css">',
    "<style>" + css + "</style>",
)
phaser = (ROOT / "vendor/phaser.min.js").read_text(encoding="utf-8")
assert "</script" not in phaser.lower()
html = html.replace(
    '<script src="vendor/phaser.min.js"></script>\n  <script type="module" src="src/game/game.js"></script>',
    "<script>" + phaser + "</script>\n  <script type=\"module\">" + js + "</script>",
)
assert "vendor/phaser" not in html and "src/game/game.js" not in html
# Versão do jogo instalado: muda só quando o jogo, o manifesto ou os ícones mudam.
h = hashlib.sha256(html.encode("utf-8"))
for f in [ROOT / "app.webmanifest", *sorted((ROOT / "assets/app").glob("*.png"))]:
    h.update(f.read_bytes())
sw = ROOT / "sw.js"
novo, n = re.subn(r'const VERSAO = "[^"]*"', f'const VERSAO = "{h.hexdigest()[:12]}"', sw.read_text(encoding="utf-8"))
assert n == 1
sw.write_text(novo, encoding="utf-8")
# O jogo leva a própria versão: a tela de entrada compara com a do sw.js do site e oferece "Atualizar".
assert html.count("<title>") == 1
html = html.replace("<title>", f'<script>window.VERSAO_JOGO = "{h.hexdigest()[:12]}"</script>\n    <title>')
(ROOT / "jogar.html").write_text(html, encoding="utf-8")
print("jogar.html gerado:", len(html), "bytes")
