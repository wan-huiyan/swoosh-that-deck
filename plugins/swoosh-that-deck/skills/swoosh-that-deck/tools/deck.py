#!/usr/bin/env python3
"""swoosh-that-deck deck tool.

  deck.py new <folder> [--theme scrapbook|quest|cream|ember|neon|mono]        a blank two-slide deck + the kit, for your own layout
  deck.py catalogue <folder> [--theme scrapbook|quest|cream|ember|neon|mono]  the 32-slide catalogue: every motion working, to watch and copy from
  deck.py adapt <reveal.js deck.html> [--charts]  copy what a reveal.js deck needs into kit/ beside it and write <deck>.motion.html
                                             with the two tags added (four with --charts); then put the motion classes on your slides
  deck.py bundle <deck.html> [out.html]     inline every local stylesheet, script, font and image
                                             -> one self-contained file to forward (default: <deck>.single.html)
"""
import base64, mimetypes, re, shutil, sys
from html.parser import HTMLParser
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
THEMES = ('scrapbook', 'quest', 'cream', 'ember', 'neon', 'mono')
# themes with the pixel mascot in the wordmark, their own fonts and a tab icon
SOFT = ('cream', 'scrapbook', 'quest')
# who walks along the progress bar in each of them (kit/buddy.js); the plain themes keep the dot
BUDDIES = {'cream': 'calendar', 'scrapbook': 'heart', 'quest': 'star'}
GOOGLE_FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
                '<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500;600;700;800;900&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">')
# cream's type (Cabinet Grotesk titles, Satoshi text) comes from Fontshare, and its wordmark carries the pixel mascot.
# One link per font: asked for both in one link, Fontshare sent Switzer instead of Satoshi (Dec 2026)
CREAM_FONTS = ('<link rel="preconnect" href="https://api.fontshare.com" crossorigin>\n'
               '<link href="https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@700,800&display=swap" rel="stylesheet">\n'
               '<link href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700&display=swap" rel="stylesheet">')
_G = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
THEME_FONTS = {
    'cream': CREAM_FONTS,
    # scrapbook: handwritten Caveat titles, Atkinson Hyperlegible text
    'scrapbook': _G + '<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Atkinson+Hyperlegible:wght@400;700&display=swap" rel="stylesheet">',
    # quest: Nunito titles and text, Silkscreen for the small pixel labels
    'quest': _G + '<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Silkscreen&display=swap" rel="stylesheet">',
}
# a 16px-friendly tab icon per soft theme, drawn from its main motif (cutify-that-tab style: thick outline, big eyes)
def _icon(svg):
    return '<link rel="icon" href="data:image/svg+xml,' + svg.replace('<', '%3C').replace('>', '%3E').replace('#', '%23').replace('"', "'") + '">'
THEME_ICONS = {
    'cream': _icon('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="6" width="26" height="23" rx="5" fill="#fffaf5" stroke="#2b201b" stroke-width="2.5"/><path d="M3 12h26" stroke="#2b201b" stroke-width="2.5"/><rect x="3" y="6" width="26" height="6" rx="3" fill="#d96a5b"/><circle cx="12" cy="19" r="2" fill="#2b201b"/><circle cx="20" cy="19" r="2" fill="#2b201b"/><path d="M13 24q3 2 6 0" stroke="#2b201b" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'),
    'scrapbook': _icon('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 28s-12-7-12-15a6.5 6.5 0 0 1 12-3.5A6.5 6.5 0 0 1 28 13c0 8-12 15-12 15z" fill="#ee8fa6" stroke="#3b2a38" stroke-width="2.5" stroke-linejoin="round"/><circle cx="12" cy="15" r="2" fill="#3b2a38"/><circle cx="20" cy="15" r="2" fill="#3b2a38"/><path d="M14 19q2 1.6 4 0" stroke="#3b2a38" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'),
    'quest': _icon('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges"><rect width="32" height="32" rx="7" fill="#2b2a55"/><g transform="translate(3 4) scale(2.6)"><path d="M4 0h1v1h-1zM5 0h1v1h-1zM4 1h1v1h-1zM5 1h1v1h-1zM3 2h1v1h-1zM4 2h1v1h-1zM5 2h1v1h-1zM6 2h1v1h-1zM0 3h1v1h-1zM1 3h1v1h-1zM2 3h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM5 3h1v1h-1zM6 3h1v1h-1zM7 3h1v1h-1zM8 3h1v1h-1zM9 3h1v1h-1zM1 4h1v1h-1zM2 4h1v1h-1zM3 4h1v1h-1zM4 4h1v1h-1zM5 4h1v1h-1zM6 4h1v1h-1zM7 4h1v1h-1zM8 4h1v1h-1zM2 5h1v1h-1zM3 5h1v1h-1zM4 5h1v1h-1zM5 5h1v1h-1zM6 5h1v1h-1zM7 5h1v1h-1zM2 6h1v1h-1zM3 6h1v1h-1zM4 6h1v1h-1zM5 6h1v1h-1zM6 6h1v1h-1zM7 6h1v1h-1zM1 7h1v1h-1zM2 7h1v1h-1zM3 7h1v1h-1zM6 7h1v1h-1zM7 7h1v1h-1zM8 7h1v1h-1zM1 8h1v1h-1zM2 8h1v1h-1zM7 8h1v1h-1zM8 8h1v1h-1z" fill="#ffd36e" stroke="#ffd36e" stroke-width=".08"/><rect x="3.5" y="4" width=".9" height="1.2" fill="#2a2540"/><rect x="5.6" y="4" width=".9" height="1.2" fill="#2a2540"/></g></svg>'),
}


def new(folder: Path, theme: str, source: str = 'shell.html'):
    if theme not in THEMES:
        sys.exit(f'unknown theme {theme!r}: use ' + ', '.join(THEMES))
    folder.mkdir(parents=True, exist_ok=True)
    (folder / 'kit').mkdir(exist_ok=True)
    for f in ('motion.css', 'motion.js', 'tricks.css', 'tricks.js', 'charts.css', 'charts.js', 'films.js', 'buddy.js'):
        shutil.copy(SKILL / 'kit' / f, folder / 'kit' / f)
    html = (SKILL / 'kit' / source).read_text()
    html = html.replace('data-theme="ember"', f'data-theme="{theme}"', 1)
    if theme in SOFT:
        assert GOOGLE_FONTS in html, 'font links in the kit page changed: update GOOGLE_FONTS in deck.py'
        html = html.replace(GOOGLE_FONTS, THEME_FONTS[theme] + '\n' + THEME_ICONS[theme], 1)
        html = html.replace('<div id="prog">', f'<div id="prog" data-buddy="{BUDDIES[theme]}">', 1)
        html = html.replace('<div id="wordmark">', '<div id="wordmark"><svg class="mascot" aria-hidden="true"><use href="#m-happy"/></svg>', 1)
    out = folder / 'deck.html'
    if out.exists():
        sys.exit(f'{out} exists; not overwriting')
    out.write_text(html)
    print(out)


def adapt(deck: Path, charts: bool = False):
    """A reveal.js deck keeps its own slides: add the motion kit's tags (host mode, see kit/motion.js)."""
    html = deck.read_text()
    if not re.search(r"""class=(["'])(?:[^"']* )?reveal(?: [^"']*)?\1""", html) or '</body>' not in html:
        sys.exit(f'{deck}: no <div class="reveal"> and </body>, so this is not a reveal.js deck I can add to')
    out = deck.with_name(deck.stem + '.motion.html')
    if out.exists():
        sys.exit(f'{out} exists; not overwriting')
    kit = deck.parent / 'kit'
    kit.mkdir(exist_ok=True)
    files = ['host.css', 'motion.js'] + (['charts.css', 'charts.js'] if charts else [])
    for f in files:
        shutil.copy(SKILL / 'kit' / f, kit / f)
    head, tail = html.rsplit('</body>', 1)
    link = ''.join(f'<link rel="stylesheet" href="kit/{f}">\n' for f in files if f.endswith('.css'))
    head = head.replace('</head>', link + '</head>', 1) if '</head>' in head else head + link  # </head> is optional in HTML
    out.write_text(head + ''.join(f'<script src="kit/{f}"></script>\n' for f in files if f.endswith('.js')) + '</body>' + tail)
    print(out)


def data_uri(p: Path):
    mime = mimetypes.guess_type(p.name)[0] or 'application/octet-stream'
    return f'data:{mime};base64,{base64.b64encode(p.read_bytes()).decode()}'


LOCAL = r'(?!data:|https?:|//|#|%23)'
PICTURES = r'\.(?:png|jpe?g|gif|svg|webp)'
FONT_FACE = r'@font-face\s*\{[^}]*\}'
IMPORT = r'@import\s+(?:url\([^)]*\)|"[^"]*"|\'[^\']*\')[^;]*;'


def css_urls(css: str, folder: Path):
    """Local pictures and fonts in url(...), looked up from the folder the stylesheet is in."""
    def inline(text, kinds):
        def url(m):  # no quotes around it: this can sit inside a style="..." attribute
            p = folder / m.group(1)
            return f'url({data_uri(p)})' if p.is_file() else m.group(0)
        return re.sub(r'url\(["\']?' + LOCAL + r'([^"\')]+' + kinds + r')["\']?\)', url, text)
    # a font offered as woff goes in once; its .ttf and .eot are for older browsers
    css = re.sub(FONT_FACE, lambda m: inline(m.group(0), r'\.woff2?' if re.search(r'\.woff2?\b', m.group(0)) else r'\.(?:ttf|otf)'), css)
    return inline(css, PICTURES)


def asked(css: str):
    """What a stylesheet still asks for from this folder."""
    css = re.sub(FONT_FACE, lambda m: re.sub(r'url\([^)]*\.(?:eot|ttf|svg)\b[^)]*\)', '', m.group(0)) if 'data:font/woff' in m.group(0) else m.group(0), css)
    return re.findall(r'url\(["\']?' + LOCAL + r'([^"\')]+)["\']?\)', css) + re.findall(r'@import\s+["\']' + LOCAL + r'([^"\']+)["\']', css)


def css_text(p: Path):
    """A stylesheet with the local ones it imports, and their pictures and fonts, inside it."""
    def imported(m):
        q = p.parent / m.group(1)
        return css_text(q) if q.is_file() else m.group(0)
    css = re.sub(r'@import\s+(?:url\()?["\']?' + LOCAL + r'([^"\')\s;]+\.css)["\']?\)?\s*;', imported, p.read_text())
    # an @import after a rule is ignored, so the ones from the web go back to the top
    web = re.findall(IMPORT, css)
    return css_urls('\n'.join(web + ['']) + re.sub(IMPORT, '', css) if web else css, p.parent)


class Refs(HTMLParser):
    """Local files the page still asks for. Code samples and scripts are text to a parser, so they are not counted."""
    def __init__(self, html):
        super().__init__(); self.found, self.style = [], False; self.feed(html)
    def handle_starttag(self, tag, attrs):
        self.style = tag == 'style'
        for k, v in attrs:
            if v and k == 'style': self.found += asked(v)
            elif v and (k in ('src', 'data-src', 'poster', 'href') or k.startswith('data-background') and re.search(r'\.\w{2,5}$', v)) \
                    and not re.match(r'data:|https?:|//|#|\?|mailto:|javascript:', v):
                self.found.append(v)
    def handle_endtag(self, tag): self.style = False
    def handle_data(self, data):
        if self.style: self.found += asked(data)


def bundle(deck: Path, out: Path):
    base, left = deck.parent, []

    def css(m):
        a = dict(re.findall(r'([\w-]+)="([^"]*)"', m.group(0)))
        href = a.get('href', '')
        if a.get('rel') != 'stylesheet' or re.match(r'https?:|//', href) or not (base / href).is_file():
            return m.group(0)
        keep = ''.join(f' {k}="{a[k]}"' for k in ('id', 'media') if k in a)
        return f'<style{keep}>\n' + css_text(base / href) + '\n</style>'

    def pictures(text, script=False):
        def img(m):
            p = base / m.group(2)
            if p.is_file(): return f'{m.group(1)}"{data_uri(p)}"'
            if script: left.append(m.group(2))  # the page's own missing files are found by Refs
            return m.group(0)
        return re.sub(r'(src=)"' + LOCAL + r'([^"]+' + PICTURES + r')"', img, text)

    def js(m):  # "</script" inside a script would end it early
        p = base / m.group(1)
        return '<script>\n' + re.sub(r'</(script)', r'<\\/\1', pictures(p.read_text(), True), flags=re.I) + '\n</script>' if p.is_file() else m.group(0)

    # only local files are inlined; a stylesheet or script from the web (a CDN) stays a link
    html = css_urls(pictures(deck.read_text()), base)
    html = re.sub(r'<link\b[^>]*>', css, html)
    html = re.sub(r'<script src="(?!https?:|//)([^"]+\.js)"></script>', js, html)
    out.write_text(html)
    left = list(dict.fromkeys(Refs(html).found + left))
    print(out, f'{out.stat().st_size / 1e6:.1f} MB', '| unresolved local refs:', left or 'none')


if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) >= 2 and a[0] in ('new', 'catalogue'):
        new(Path(a[1]), a[a.index('--theme') + 1] if '--theme' in a else 'scrapbook',
            'shell.html' if a[0] == 'new' else 'catalogue.html')
    elif len(a) >= 2 and a[0] == 'adapt':
        adapt(Path(a[1]), '--charts' in a)
    elif len(a) >= 2 and a[0] == 'bundle':
        d = Path(a[1])
        bundle(d, Path(a[2]) if len(a) > 2 else d.with_name(d.stem + '.single.html'))
    else:
        sys.exit(__doc__)
