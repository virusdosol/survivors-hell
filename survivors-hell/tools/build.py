#!/usr/bin/env python3
"""Gera jogar.html (arquivo único, dá duplo clique e joga).

Lê dev.html, embute vendor/phaser.min.js, src/styles/style.css e src/game/game.js e troca os caminhos
assets/sprites/*.png pelos data URIs correspondentes.

Uso: python tools/build.py
"""
import base64, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
asset_map = json.loads((ROOT / "tools/asset-map.json").read_text(encoding="utf-8"))
# asset_map: {data_uri_original: "assets/sprites/x.png"} -> inverso para voltar
reverse = {}
for data_uri, rel in asset_map.items():
    png = (ROOT / rel).read_bytes()
    reverse[rel] = "data:image/png;base64," + base64.b64encode(png).decode("ascii")

html = (ROOT / "dev.html").read_text(encoding="utf-8")
css = (ROOT / "src/styles/style.css").read_text(encoding="utf-8")
js = (ROOT / "src/game/game.js").read_text(encoding="utf-8")

for rel, uri in reverse.items():
    js = js.replace(rel, uri)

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
