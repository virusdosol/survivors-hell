#!/usr/bin/env python3
"""Fatia uma sheet em células (grade fixa) e remove o fundo magenta (#FF00FF).

Uso:
  python slice_sheet.py sheet.png --cols 4 --rows 4 --out pasta/ --prefix piso
  python slice_sheet.py sheet.png --cell 128x160 --out pasta/ --prefix portal

Saída: pasta/piso_r0_c0.png, ... (com transparência) e um atlas 'piso_map.json'
com a posição de cada célula, para o código achar cada sprite.
"""
import argparse, json, pathlib
from PIL import Image

def key_out(im, tol=24):
    im = im.convert('RGBA'); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if abs(r - 255) <= tol and g <= tol and abs(b - 255) <= tol:
                px[x, y] = (0, 0, 0, 0)
    return im

ap = argparse.ArgumentParser()
ap.add_argument('sheet'); ap.add_argument('--cols', type=int); ap.add_argument('--rows', type=int)
ap.add_argument('--cell'); ap.add_argument('--out', default='slices'); ap.add_argument('--prefix', default='s')
a = ap.parse_args()
im = Image.open(a.sheet).convert('RGBA')
if a.cell:
    cw, ch = map(int, a.cell.lower().split('x')); cols = im.width // cw; rows = im.height // ch
else:
    cols, rows = a.cols, a.rows; cw, ch = im.width // cols, im.height // rows
out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
meta = {'cell': [cw, ch], 'cols': cols, 'rows': rows, 'items': []}
for r in range(rows):
    for c in range(cols):
        cell = im.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch))
        cell = key_out(cell)
        name = f'{a.prefix}_r{r}_c{c}.png'
        cell.save(out / name)
        meta['items'].append({'file': name, 'row': r, 'col': c})
json.dump(meta, open(out / f'{a.prefix}_map.json', 'w'), indent=2)
print(f'{len(meta["items"])} células em {out}')
