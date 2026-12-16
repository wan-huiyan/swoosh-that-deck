# Compares every slide of two builds of a deck, so an edit to one slide can't quietly change another.
# Slides are photographed finished (reduced motion), so loops and entrances don't count as changes;
# the slide counter and progress bar are left out.
# Run: uv run --quiet --with playwright --with pillow python3 -I compare.py <last-good.html> <new.html> [--allow 4,7] [--out folder]
#   --allow  the slides you meant to change, numbered as in the new build
#   --out    save a before | after picture of every slide that differs
# Exits 1 if any other slide differs, or if the number of slides changed (slides are compared by position).
import io, pathlib, sys
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

args = sys.argv[1:]
USAGE = 'usage: compare.py <last-good.html> <new.html> [--allow 4,7] [--out folder]'


def opt(name: str) -> str:
    if name not in args:
        return ''
    i = args.index(name)
    if i + 1 >= len(args):
        sys.exit(f'{name} needs a value\n{USAGE}')
    v = args[i + 1]
    del args[i:i + 2]
    return v


allow_text, out = opt('--allow'), opt('--out')
if not all(x.strip().isdigit() for x in allow_text.split(',') if x.strip()):
    sys.exit(f'--allow takes slide numbers, like 4,7\n{USAGE}')
allow = {int(x) for x in allow_text.split(',') if x.strip()}
if len(args) != 2 or not all(pathlib.Path(a).is_file() for a in args):
    sys.exit(USAGE)


def shoot(browser, path: str) -> list:
    ctx = browser.new_context(viewport={'width': 1920, 'height': 1080}, reduced_motion='reduce', color_scheme='light')
    pg = ctx.new_page()
    pg.goto(pathlib.Path(path).resolve().as_uri())
    pg.wait_for_timeout(1800)
    pg.add_style_tag(content='#count,#prog{visibility:hidden!important}')  # these move on every slide when one is added
    shots = []
    for i in range(pg.evaluate("document.querySelectorAll('.slide').length")):
        pg.evaluate(f'window.__deck.go({i})')
        pg.wait_for_timeout(1300)
        shots.append(Image.open(io.BytesIO(pg.screenshot())).convert('RGB'))
    ctx.close()
    return shots


with sync_playwright() as pw:
    b = pw.chromium.launch()
    old, new = shoot(b, args[0]), shoot(b, args[1])
    b.close()
surprise = []
for i, (o, n) in enumerate(zip(old, new), 1):
    box = ImageChops.difference(o, n).point(lambda v: 255 if v > 8 else 0).getbbox()
    if not box:
        continue
    print(f"slide {i}: {'changed, as you said' if i in allow else 'CHANGED'}, inside x {box[0]}-{box[2]}, y {box[1]}-{box[3]}")
    if i not in allow:
        surprise.append(i)
    if out:
        pathlib.Path(out).mkdir(parents=True, exist_ok=True)
        w = Image.new('RGB', (1930, 540), '#888')
        w.paste(o.resize((960, 540)), (0, 0))
        w.paste(n.resize((960, 540)), (970, 0))
        w.save(pathlib.Path(out) / f'slide-{i:02d}.png')
if len(old) != len(new):
    print(f'the old build has {len(old)} slides, the new one {len(new)}: compared the first {min(len(old), len(new))}')
print('\nSAME' if not surprise and len(old) == len(new) else f'\nLOOK AT: {surprise or "the slide count"}')
sys.exit(1 if surprise or len(old) != len(new) else 0)
