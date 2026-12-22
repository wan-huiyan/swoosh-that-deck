#!/usr/bin/env python3
"""thumbs.py <folder>/deck.html : photograph every finished slide into kit/thumbs.webp, for the picture above the progress bar.

Adds <img id="thumbs"> to the deck the first time. Run it again after editing slides, then bundle. Needs playwright and pillow:
  uv run --with playwright --with pillow python3 -I thumbs.py <folder>/deck.html
"""
import io, re, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

deck = Path(sys.argv[1]).resolve(); bar = re.search(r'<div\b[^>]*\bid="prog"[^>]*>', deck.read_text())
if not bar: sys.exit('no <div id="prog"> in the deck: nothing to show the pictures on')
if 'data-noscrub' in bar[0]: sys.exit('data-noscrub is set on #prog: the pictures would never show')
COLS, W, H = 6, 516, 290
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={'width': 1920, 'height': 1080}, reduced_motion='reduce', color_scheme='light')
    g.goto(deck.as_uri()); g.wait_for_timeout(1500); g.add_style_tag(content='#chrome,.nav{display:none!important}')
    n = g.evaluate("document.querySelectorAll('.slide').length"); sheet = Image.new('RGB', (COLS * W, -(-n // COLS) * H))
    for i in range(n):
        g.evaluate(f'__deck.go({i})'); g.wait_for_timeout(450)
        im = Image.open(io.BytesIO(g.screenshot())).convert('RGB'); lo, hi = im.convert('L').getextrema()
        if hi - lo < 40: sys.exit(f'slide {i + 1} photographed blank: not saved')
        sheet.paste(im.resize((W, H), Image.LANCZOS), (i % COLS * W, i // COLS * H))
    b.close()
out = deck.parent / 'kit' / 'thumbs.webp'; sheet.save(out, quality=80, method=6)
html = deck.read_text()
if 'id="thumbs"' not in html:
    deck.write_text(html.replace(bar[0], '<img id="thumbs" src="kit/thumbs.webp" alt="" hidden>' + bar[0], 1))
print(f'{n} slides, {out.stat().st_size // 1024} KB: {out}')
