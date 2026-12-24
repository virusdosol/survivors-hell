#!/usr/bin/env python3
"""Gera jogar.html (arquivo único, dá duplo clique e joga).

Lê dev.html, embute vendor/phaser.min.js, src/styles/style.css e src/game/game.js e troca os caminhos
assets/sprites/*.png pelos data URIs correspondentes.

Uso: python tools/build.py
"""
import base64, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
html = (ROOT / "dev.html").read_text(encoding="utf-8")
css = (ROOT / "src/styles/style.css").read_text(encoding="utf-8")
js = (ROOT / "src/game/game.js").read_text(encoding="utf-8")

# Embute todo PNG de assets/ que o código referencia (sprites e monstros).
for rel in sorted(set(re.findall(r"assets/[\w/.-]+\.(?:png|jpg)", js))):
    if not (ROOT / rel).exists():
        raise SystemExit(f"ERRO: o código referencia {rel}, mas o arquivo não existe. Adicione o PNG em assets/.")
    png = (ROOT / rel).read_bytes()
    mime = "image/jpeg" if rel.endswith(".jpg") else "image/png"
    js = js.replace(rel, f"data:{mime};base64," + base64.b64encode(png).decode("ascii"))

# Embute as fontes e as peças do HUD citadas no CSS.
for rel in sorted(set(re.findall(r"\.\./\.\./(assets/fonts/[\w.-]+\.woff2)", css))):
    css = css.replace("../../" + rel, "data:font/woff2;base64," + base64.b64encode((ROOT / rel).read_bytes()).decode("ascii"))

for rel in sorted(set(re.findall(r"\.\./\.\./(assets/ui/[\w.-]+\.png)", css))):
    css = css.replace("../../" + rel, "data:image/png;base64," + base64.b64encode((ROOT / rel).read_bytes()).decode("ascii"))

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
(ROOT / "jogar.html").write_text(html, encoding="utf-8")
print("jogar.html gerado:", len(html), "bytes")
