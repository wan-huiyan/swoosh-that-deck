#!/usr/bin/env python3
"""swoosh-that-deck deck tool.

  deck.py new <folder> [--theme ember|neon|mono|cream]        a blank two-slide deck + the kit, for your own layout
  deck.py catalogue <folder> [--theme ember|neon|mono|cream]  the 14-slide catalogue: every motion working, to watch and copy from
  deck.py bundle <deck.html> [out.html]     inline motion.css, motion.js and every local image as base64
                                             -> one self-contained file to forward (default: <deck>.single.html)
"""
import base64, mimetypes, re, shutil, sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
THEMES = ('ember', 'neon', 'mono', 'cream')
GOOGLE_FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
                '<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500;600;700;800;900&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">')
# cream's type (Cabinet Grotesk titles, Satoshi text) comes from Fontshare, and its wordmark carries the pixel mascot.
# One link per font: asked for both in one link, Fontshare sent Switzer instead of Satoshi (Dec 2026)
CREAM_FONTS = ('<link rel="preconnect" href="https://api.fontshare.com" crossorigin>\n'
               '<link href="https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@700,800&display=swap" rel="stylesheet">\n'
               '<link href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700&display=swap" rel="stylesheet">')


def new(folder: Path, theme: str, source: str = 'shell.html'):
    if theme not in THEMES:
        sys.exit(f'unknown theme {theme!r}: use ' + ', '.join(THEMES))
    folder.mkdir(parents=True, exist_ok=True)
    (folder / 'kit').mkdir(exist_ok=True)
    for f in ('motion.css', 'motion.js'):
        shutil.copy(SKILL / 'kit' / f, folder / 'kit' / f)
    html = (SKILL / 'kit' / source).read_text()
    html = html.replace('data-theme="ember"', f'data-theme="{theme}"', 1)
    if theme == 'cream':
        assert GOOGLE_FONTS in html, 'font links in the kit page changed: update GOOGLE_FONTS in deck.py'
        html = html.replace(GOOGLE_FONTS, CREAM_FONTS, 1)
        html = html.replace('<div id="wordmark">', '<div id="wordmark"><svg class="mascot" aria-hidden="true"><use href="#m-happy"/></svg>', 1)
    out = folder / 'deck.html'
    if out.exists():
        sys.exit(f'{out} exists; not overwriting')
    out.write_text(html)
    print(out)


def bundle(deck: Path, out: Path):
    base = deck.parent
    html = deck.read_text()

    def css(m):
        return '<style>\n' + (base / m.group(1)).read_text() + '\n</style>'

    def js(m):
        return '<script>\n' + (base / m.group(1)).read_text() + '\n</script>'

    def img(m):
        src = m.group(2)
        if src.startswith(('data:', 'http:', 'https:')):
            return m.group(0)
        p = base / src
        mime = mimetypes.guess_type(p.name)[0] or 'application/octet-stream'
        return f'{m.group(1)}"data:{mime};base64,{base64.b64encode(p.read_bytes()).decode()}"'

    html = re.sub(r'<link rel="stylesheet" href="([^"]+\.css)">', css, html)
    html = re.sub(r'<script src="([^"]+\.js)"></script>', js, html)
    html = re.sub(r'(src=)"([^"]+\.(?:png|jpe?g|gif|svg|webp))"', img, html)

    def cssurl(m):
        src = m.group(1)
        p = base / src
        if not p.exists():
            return m.group(0)
        mime = mimetypes.guess_type(p.name)[0] or 'application/octet-stream'
        return f'url("data:{mime};base64,{base64.b64encode(p.read_bytes()).decode()}")'

    html = re.sub(r'url\(["\']?(?!data:|https?:|#)([^"\')]+\.(?:png|jpe?g|gif|svg|webp|woff2?))["\']?\)', cssurl, html)
    out.write_text(html)
    left = re.findall(r'(?:src|href)="(?!data:|https?:|#)([^"]+)"', html)
    left += re.findall(r'url\(["\']?(?!data:|https?:|#|%23)([^"\')]+)["\']?\)', html)
    print(out, f'{out.stat().st_size / 1e6:.1f} MB', '| unresolved local refs:', left or 'none')


if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) >= 2 and a[0] in ('new', 'catalogue'):
        new(Path(a[1]), a[a.index('--theme') + 1] if '--theme' in a else 'ember',
            'shell.html' if a[0] == 'new' else 'catalogue.html')
    elif len(a) >= 2 and a[0] == 'bundle':
        d = Path(a[1])
        bundle(d, Path(a[2]) if len(a) > 2 else d.with_name(d.stem + '.single.html'))
    else:
        sys.exit(__doc__)
