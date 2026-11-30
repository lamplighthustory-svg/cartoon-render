# Cloud preview: renders still frames listed in job/preview.json and tiles them into out/preview_sheet.jpg
# job/preview.json = {"page": "ep02/index.html?p=p0", "times": [0.5, 3.1, ...]}
import json, pathlib, sys, time
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import render_chunk as rc
ROOT = pathlib.Path(__file__).resolve().parent.parent
cfg = json.load(open(ROOT / 'job' / 'preview.json', encoding='utf-8-sig')); out = ROOT / 'out'; out.mkdir(exist_ok=True)
tiles = []
with sync_playwright() as p:
    b, pg, errs = rc.open_page(p, cfg['page'])
    for t in cfg['times']:
        pg.evaluate(f'render({t})'); f = out / f'still_{t:06.2f}.jpg'; f.write_bytes(pg.screenshot(type='jpeg', quality=88))
        im = Image.open(f).convert('RGB').resize((480, 270)); ImageDraw.Draw(im).text((6, 4), f'{t:.1f}', fill='yellow'); tiles.append(im)
    b.close()
C = 4; sh = Image.new('RGB', (480 * C, 270 * ((len(tiles) + C - 1) // C)))
for i, im in enumerate(tiles): sh.paste(im, ((i % C) * 480, (i // C) * 270))
sh.save(out / 'preview_sheet.jpg', quality=85); print('page errors:', errs[:5])
