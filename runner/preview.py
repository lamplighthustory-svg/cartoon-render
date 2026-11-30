# Cloud preview: renders still frames listed in job/preview.json and tiles them into out/preview_sheet.jpg
# job/preview.json = {"page": "ep02/index.html?p=p0", "times": [0.5, 3.1, ...]}
import json, pathlib, sys, time
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
import functools, http.server, threading
ROOT0 = pathlib.Path(__file__).resolve().parent.parent
def open_page(p, page):   # same as render_chunk.open_page (that module exits on import)
    h = functools.partial(type('Q', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *a: None}), directory=str(ROOT0 / 'site'))
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h); threading.Thread(target=s.serve_forever, daemon=True).start()
    b = p.chromium.launch(args=['--no-sandbox']); pg = b.new_page(viewport={'width': 1920, 'height': 1080}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto(f'http://127.0.0.1:{s.server_address[1]}/' + page); pg.wait_for_function('window.ready === true', timeout=60000)
    return b, pg, errs
ROOT = pathlib.Path(__file__).resolve().parent.parent
cfg = json.load(open(ROOT / 'job' / 'preview.json', encoding='utf-8-sig')); out = ROOT / 'out'; out.mkdir(exist_ok=True)
tiles = []
with sync_playwright() as p:
    b, pg, errs = open_page(p, cfg['page'])
    for t in cfg['times']:
        pg.evaluate(f'render({t})'); f = out / f'still_{t:06.2f}.jpg'; f.write_bytes(pg.screenshot(type='jpeg', quality=88))
        im = Image.open(f).convert('RGB').resize((480, 270)); ImageDraw.Draw(im).text((6, 4), f'{t:.1f}', fill='yellow'); tiles.append(im)
    b.close()
C = 4; sh = Image.new('RGB', (480 * C, 270 * ((len(tiles) + C - 1) // C)))
for i, im in enumerate(tiles): sh.paste(im, ((i % C) * 480, (i // C) * 270))
sh.save(out / 'preview_sheet.jpg', quality=85); print('page errors:', errs[:5]); (out / 'errors.txt').write_text(chr(10).join(errs))
