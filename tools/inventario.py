#!/usr/bin/env python3
"""Gera docs/INVENTARIO.md a partir de src/game/game.js (engenharia reversa automática)."""
import re, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
js = (ROOT / "src/game/game.js").read_text(encoding="utf-8")
# ignora o Phaser embutido: começa no código do jogo
g = js

def uniq(xs):
    return sorted(set(xs), key=lambda x: x.lower())

scenes = uniq(re.findall(r"super\(\{\s*key:\s*`(\w+)`", g))
textures = uniq(re.findall(r"this\.load\.(?:image|spritesheet)\(`(\w+)`", g))
anims = uniq(re.findall(r"anims\.create\(\{\s*key:\s*`([\w-]+)`", g))
keys = uniq(re.findall(r"`(UP,DOWN,LEFT,RIGHT,SPACE|W,A,S,D,SPACE,Q,ESC)`", g))
# textos em português (interface)
texts = [t for t in re.findall(r"`([^`\n]{3,120})`", g)
         if (re.search(r"[áéíóúâêôãõçÁÉÍÓÚÃÕÇ]", t) or (t[:1].isupper() and " " in t)) and not re.search(r"[(){};=<>]|\$\{", t)]
texts = uniq([t for t in texts if "${" not in t or True])
# nomes de itens/melhorias: campos name:`...`
names = uniq(re.findall(r"name:\s*`([^`]+)`", g))
rarities = uniq(re.findall(r"rarity:\s*`(\w+)`", g))

out = ["# Inventário do jogo (gerado automaticamente)", "",
       "Gerado por `tools/inventario.py` a partir de `src/game/game.js`.",
       "Não edite à mão: rode o script de novo depois de mudar o código.", "",
       "## Cenas", *[f"- `{s}`" for s in scenes], "",
       f"## Texturas e spritesheets ({len(textures)})", *[f"- `{t}`" for t in textures], "",
       f"## Animações ({len(anims)})", *[f"- `{a}`" for a in anims], "",
       "## Controles", *[f"- `{k}`" for k in keys], "",
       f"## Nomes de itens, melhorias e entidades ({len(names)})", *[f"- {n}" for n in names], "",
       f"## Raridades", *[f"- `{r}`" for r in rarities], "",
       f"## Textos da interface ({len(texts)})", *[f"- {t}" for t in texts], ""]
(ROOT / "docs/INVENTARIO.md").write_text("\n".join(out), encoding="utf-8")
print("INVENTARIO.md:", len(scenes), "cenas,", len(textures), "texturas,", len(anims), "anims,", len(names), "nomes,", len(texts), "textos")
