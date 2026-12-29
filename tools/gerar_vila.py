"""Casas do Vale: monta as peças do Free Village Tileset Sampler (Voxmill) e grava em src/game/vila-arte.js.

A licença deixa usar e adaptar no jogo, mas proíbe redistribuir as artes soltas. Por isso o pacote não fica no repositório
e a folha entra só como dado do código, igual acontece no jogar.html. Para refazer, baixe o pacote em
https://voxmill.itch.io/free-village-tileset-sampler e rode: python tools/gerar_vila.py --de <pasta extraída>
Quadros de 80x88, com a base no pé: 0 e 1 casas, 2 cabana, 3 poço, 4 a 9 fumaça.
"""
import base64, io, pathlib, sys
from PIL import Image

W, H = 80, 88
RAIZ = pathlib.Path(__file__).resolve().parent.parent


def main(pasta):
    base = next(pathlib.Path(pasta).rglob("1x/Buildings")).parent
    abre = lambda nome: Image.open(next(base.rglob(nome + ".png"))).convert("RGBA")

    def casa(meio, porta, chamine):
        im = Image.new("RGBA", (W, H))
        cols = ["left", "mid", "mid", "mid", "right"]
        for i, lado in enumerate(cols):
            nome = "window" if i in meio else lado
            im.alpha_composite(abre(f"wall_plaster_{nome}"), (i * 16, H - 32))
            im.alpha_composite(abre("wall_plaster_base" + ("" if lado == "mid" else f"_{lado}")), (i * 16, H - 16))
        im.alpha_composite(abre("door_wood"), (porta * 16, H - 32))
        for j, linha in enumerate(("top", "mid", "bottom")):
            for i, lado in enumerate(cols):
                nome = {"mid": lado if lado != "mid" else "mid"}.get(linha, linha if lado == "mid" else f"{linha}_{lado}")
                im.alpha_composite(abre(f"roof_tile_{nome}"), (i * 16, H - 79 + j * 16))
        im.alpha_composite(abre("chimney_brick"), (chamine * 16, H - 85))
        return im

    def solto(nome):
        a, im = abre(nome), Image.new("RGBA", (W, H))
        im.alpha_composite(a, ((W - a.width) // 2, H - a.height))
        return im

    quadros = [casa((1,), 3, 1), casa((2, 3), 1, 3), solto("house_thatch_small"), solto("well_stone_roof")]
    fumaca = abre("chimney_smoke_anim_strip6")
    for i in range(6):
        im = Image.new("RGBA", (W, H))
        im.alpha_composite(fumaca.crop((i * 16, 0, i * 16 + 16, 24)), ((W - 16) // 2, H - 24))
        quadros.append(im)
    folha = Image.new("RGBA", (W * len(quadros), H))
    for i, q in enumerate(quadros):
        folha.paste(q, (i * W, 0))
    b = io.BytesIO()
    folha.save(b, "WEBP", lossless=True, quality=100, method=6)
    (RAIZ / "src/game/vila-arte.js").write_text(
        "// Casas, poço e fumaça do Vale. Gerado por tools/gerar_vila.py; não edite à mão.\n"
        "// Arte de Voxmill (https://voxmill.itch.io), para uso neste jogo. A licença proíbe redistribuir as artes soltas.\n"
        f'export const VILA_ARTE = "data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}";\n', encoding="utf-8")
    print("src/game/vila-arte.js:", len(b.getvalue()), "bytes,", len(quadros), "quadros")
    return folha


if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] != "--de":
        sys.exit(__doc__)
    folha = main(sys.argv[2])
    len(sys.argv) > 3 and folha.save(sys.argv[3])
