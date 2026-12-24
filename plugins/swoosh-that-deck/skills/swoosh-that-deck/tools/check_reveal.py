#!/usr/bin/env python3
# Checks a reveal.js deck that had the kit added (host mode): it keeps its own slides, keys and print view, and only gains motion.
# Slides are reached three ways: by key, by their own address, and with the window resized while they arrive.
# Give it the deck as its author wrote it and the same deck with the kit added.
# Run:  python3 check_reveal.py before.html after.html --offline      the edit itself: same elements and same words
#       uv run --quiet --with playwright --with pillow python3 -I check_reveal.py before.html after.html [--frames out.png]
# A deck that loads reveal.js from a CDN needs the network. Run it 3 times (timing-based).
import io, sys, pathlib
from html.parser import HTMLParser

args = [a for a in sys.argv[1:] if not a.startswith('--')]
frames_to = args.pop() if '--frames' in sys.argv else None
before, after = (pathlib.Path(a).resolve() for a in args)
fails = []
def ok(cond, label):
    print('PASS' if cond else 'FAIL', label)
    if not cond: fails.append(label)


class Shape(HTMLParser):
    """Every element with its attributes, and every word, leaving out what adding motion is allowed to add."""
    def __init__(self, path):
        super().__init__(); self.tags, self.words, self.spans, self.styles = [], [], 0, []
        self.feed(path.read_text())
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if '/kit/' in '/' + (a.get('href') or a.get('src') or ''): return
        if tag == 'span': self.spans += 1; return
        # --d and other custom properties set the kit's timing; any other style is the author's
        self.styles.append((tag, ';'.join(x.strip() for x in (a.get('style') or '').split(';') if x.strip() and not x.strip().startswith('--'))))
        self.tags.append((tag, sorted((k, v) for k, v in a.items() if k not in ('class', 'style') and not k.startswith('data-'))))
    def handle_data(self, data): self.words += data.split()

b, a = Shape(before), Shape(after)
ok(a.tags == b.tags, f'the added-to deck has the same elements as the original ({len(b.tags)} and {len(a.tags)}; only kit tags, class, style, data- and spans differ)')
ok(a.words == b.words, f'and the same words ({len(b.words)})')
if a.spans != b.spans: print(f'----  {a.spans - b.spans} span(s) added')
if len(a.styles) == len(b.styles):
    for x, y in zip(b.styles, a.styles):
        if x != y: print(f'----  <{x[0]}> style changed from "{x[1]}" to "{y[1]}": make sure you meant it')

if '--offline' not in sys.argv:
    from PIL import Image, ImageChops
    from playwright.sync_api import sync_playwright
    SIZE = {'width': 1280, 'height': 720}
    # the travelling dot loops for ever and is meant to be extra, so it is left out of pictures and layout comparisons
    HIDE_DOT = '.dot{visibility:hidden!important} .controls,.progress{display:none!important}'
    BOXES = """()=>[...Reveal.getCurrentSlide().querySelectorAll('*')].filter(e=>e.tagName!=='SPAN'&&e.tagName!=='animateMotion'
        &&!e.classList.contains('dot')&&!e.querySelector(':scope>.dot'))
        .map(e=>{const r=e.getBoundingClientRect();return [e.tagName,r.x,r.y,r.width,r.height]})"""
    PAGES = BOXES.replace('Reveal.getCurrentSlide()', "document.querySelector('.reveal .slides')")
    def load(br, path, query='', **kw):
        pg = br.new_page(viewport=SIZE, **kw); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(path.as_uri() + query, timeout=90000); pg.wait_for_function('window.Reveal && Reveal.isReady()', timeout=20000)
        pg.add_style_tag(content=HIDE_DOT); pg.wait_for_timeout(300)
        return pg, errs
    def shot(pg): return Image.open(io.BytesIO(pg.screenshot())).convert('RGB')
    def differ(x, y):
        d = ImageChops.difference(x, y).convert('L').point(lambda v: 255 if v > 24 else 0)
        return d.histogram()[255] / (d.width * d.height)
    NEAR = 1.5  # px: the key number's own box is about 1 px shorter than plain bold text, with the words in the same place
    def loose(x, y): return round(max((max(abs(p - q) for p, q in zip(i[1:], j[1:])) for i, j in zip(x, y)), default=0), 1) if [i[0] for i in x] == [j[0] for j in y] else 999

    MOVES = '.a,.kt,.count,.draw,.hl,[data-ride],[data-tip],[data-gap],.hundred,table[data-fill],[data-build]'
    with sync_playwright() as pw:
        br = pw.chromium.launch()
        (p0, e0), (p1, e1) = load(br, before), load(br, after)
        where = p0.evaluate("Reveal.getSlides().map(s=>{const i=Reveal.getIndices(s);return [i.h,i.v||0]})")
        ok(p1.evaluate("Reveal.getSlides().length") == len(where), f'reveal sees the same {len(where)} slides')
        ok(p1.evaluate("document.querySelector('.reveal').classList.contains('kit-on')"), 'the kit is on')
        def visit(n):  # both decks arrive on slide n from its neighbour, so that slide 1 plays too
            (h, v), other = where[n], where[(n + 1) % len(where)]
            for p in (p0, p1): p.evaluate(f'Reveal.slide({other[0]},{other[1]},-1)')
            p0.wait_for_timeout(1100)
            for p in (p0, p1): p.evaluate(f'Reveal.slide({h},{v},-1)')
        # finished, with reveal's own slide transition as the author left it
        for n in range(len(where)):
            visit(n); p1.wait_for_timeout(5500); end0, end1 = shot(p0), shot(p1); L = f'slide {n + 1}:'
            gap = loose(p0.evaluate(BOXES), p1.evaluate(BOXES))
            ok(gap <= NEAR, L + f' finished, every element is where the author put it (largest shift {gap} px)')
            accent = p1.evaluate("!!Reveal.getCurrentSlide().querySelector('.keynum,.hl')")
            d, limit = differ(end0, end1), .01 if accent else .002
            # a video or an animated picture differs from itself a moment later, so it can't be compared: say so instead of failing
            own = differ(end0, shot(p0)) if d >= limit else 0
            if own >= limit: print(f'----  {L} something on it moves in the original too ({own:.2%} of pixels change by themselves), so look at this one yourself')
            else: ok(d < limit, L + f' finished, it looks like the original ({d:.2%} of pixels differ{", the key number takes the accent colour" if accent else ""})')
        # moving: reveal's own transition off, so whatever still changes after arriving is the kit's, on a slow machine too
        for p in (p0, p1): p.evaluate("Reveal.configure({transition:'none',backgroundTransition:'none'})")
        moving = []
        for n in range(len(where)):
            visit(n); p1.wait_for_timeout(700); mid1, mid0 = shot(p1), shot(p0)
            p1.wait_for_timeout(4500)
            moved, still = differ(mid1, shot(p1)), differ(mid0, shot(p0))
            has = p1.evaluate('q=>!!Reveal.getCurrentSlide().querySelector(q)', MOVES)
            if has:
                moving.append(n)
                # one short line drawing itself changes well under 0.1% of the picture; a slide where nothing moves changes none
                ok(moved > still + .0002, f'slide {n + 1}: moves with the kit (0.7 s frame against finished: {moved:.2%} of pixels, {still:.2%} without the kit)')
            else: print(f'----  slide {n + 1}: no motion classes on it')
        ok(not e0 and not e1, f'no page errors {(e0 + e1)[:2]}')

        # opened by its own address (a link, or a refresh), and resized while it arrives: reveal measures the slide again both times
        for k in range(0, len(moving), 4):
            one = p0.evaluate('+!!Reveal.getConfig().hashOneBasedIndex')  # some decks count slides from 1 in the address
            both = [(n, [load(br, d, query=f'#/{where[n][0] + one}/{where[n][1] + one}') for d in (before, after)]) for n in moving[k:k + 4]]
            some = [(n, x[0], y[0]) for n, (x, y) in both]
            p0.wait_for_timeout(5500)
            for n, x, y in some:
                at = [p.evaluate('(i=>[i.h,i.v||0])(Reveal.getIndices())') for p in (x, y)]
                ok(at == [where[n]] * 2, f'slide {n + 1}: its address opens it in both decks')
            opened = {n: loose(x.evaluate(BOXES), y.evaluate(BOXES)) for n, x, y in some}
            for n, x, y in some:
                (h, v), other = where[n], where[(n + 1) % len(where)]
                for p in (x, y): p.evaluate("Reveal.configure({transition:'none',backgroundTransition:'none'})"); p.evaluate(f'Reveal.slide({other[0]},{other[1]},-1)')
                x.wait_for_timeout(1100)
                for p in (x, y): p.evaluate(f'Reveal.slide({h},{v},-1)')
                x.wait_for_timeout(250)
                for p in (x, y): p.set_viewport_size({'width': 1240, 'height': 700})
            p0.wait_for_timeout(5500)
            for n, x, y in some:
                ok(opened[n] <= NEAR, f'slide {n + 1}: opened by its address, every element is where the author put it (largest shift {opened[n]} px)')
                gap = loose(x.evaluate(BOXES), y.evaluate(BOXES))
                ok(gap <= NEAR, f'slide {n + 1}: window resized while it arrives, the same (largest shift {gap} px)')
                x.close(); y.close()
            errs = [e for _, xy in both for _, es in xy for e in es]
            ok(not errs, f'no page errors when opened by address {errs[:2]}')

        if frames_to and moving:  # original (top row of each pair) and with the kit, at four times after arriving
            from PIL import ImageDraw
            T, cells = (250, 800, 1500, 4500), []
            for n in (moving if len(moving) < 3 else [moving[len(moving) // 3], moving[-1]]):
                h, v = where[n]
                for p in (p0, p1):
                    p.evaluate('Reveal.slide(0,0,-1)'); p.wait_for_timeout(1100); p.evaluate(f'Reveal.slide({h},{v},-1)')
                    at, row = 0, []
                    for t in T:
                        p.wait_for_timeout(t - at); at = t; row.append(shot(p).resize((400, 225)))
                    cells.append(row)
            sheet = Image.new('RGB', (90 + 4 * 404, 24 + len(cells) * 229 + 12), '#333'); d = ImageDraw.Draw(sheet)
            for i, t in enumerate(T): d.text((90 + i * 404 + 4, 6), f'{t / 1000:g} s after arriving', fill='#fff')
            for r, row in enumerate(cells):
                y = 24 + r * 229 + (r // 2) * 12
                d.text((8, y + 105), ('original', 'with kit')[r % 2], fill='#fff')
                for i, im in enumerate(row): sheet.paste(im, (90 + i * 404, y))
            sheet.save(frames_to, optimize=True); print('frames ->', frames_to)

        # the deck's own keys: Space to the end and arrows back must walk the same slides and fragments as in the original
        walk = []
        for p in (p0, p1):
            p.evaluate('Reveal.slide(0,0,-1)'); p.wait_for_timeout(1200)
            state = lambda: tuple(p.evaluate('(i=>[i.h,i.v,i.f??-1])(Reveal.getIndices())'))
            seen = [state()]
            def press(key):
                p.evaluate("document.activeElement?.tagName==='IFRAME'&&document.activeElement.blur()")  # an embedded page can take the keys
                p.keyboard.press(key); p.wait_for_timeout(350); seen.append(state())
                return seen[-1] != seen[-2]
            def hold(key):  # until nothing changes, or a deck that loops is back where it was
                run = {seen[-1]}
                while press(key) and seen[-1] not in run: run.add(seen[-1])
                return run
            ends = tuple(where[-1]) in {s[:2] for s in hold('Space')}
            if not ends: print(f'----  Space stopped on slide {seen[-1][0]}/{seen[-1][1]}, before the last one')
            hold('ArrowUp'); hold('ArrowLeft'); walk.append(seen)
        ok(ends and walk[0] == walk[1], f'{len(walk[0]) - 1} key presses walk the same {len(set(walk[0]))} states in both decks')
        # reveal's overview shows every slide at once: each must be finished there
        p1.evaluate('Reveal.slide(0,0,-1); Reveal.toggleOverview(true)'); p1.wait_for_timeout(300)
        left = p1.evaluate("[...document.querySelectorAll('.reveal .a,.reveal .kt .c')].filter(e=>+getComputedStyle(e).opacity<.99).length")
        ok(not left, f'overview: every slide finished ({left} elements still hidden)')
        p1.close()

        # reduced motion and print: nothing hidden, nothing moving, final numbers
        STATE = """()=>{const all=[...document.querySelectorAll('.reveal .a,.reveal .kt .c')];return {on:!!document.querySelector('.kit-on'),
            hidden:all.filter(e=>{const c=getComputedStyle(e);return +c.opacity<.99||c.transform!=='none'}).length,
            counts:[...document.querySelectorAll('.count')].map(e=>[e.textContent.trim(),e.dataset.to]),dots:document.querySelectorAll('animateMotion').length}}"""
        # a counter is finished when its text, without sign, prefix and separators, starts with its data-to
        def final(counts): return all(t.replace(',', '').lstrip('+\u2212-\u2248\u00a3$\u20ac~ ').startswith(str(abs(float(to))).rstrip('0').rstrip('.')) for t, to in counts)
        p2, e2 = load(br, after, reduced_motion='reduce')
        r = p2.evaluate(STATE)
        ok(not r['on'] and not r['hidden'] and not r['dots'] and final(r['counts']), f'reduced motion: nothing hidden or moving, final numbers ({r})')
        p2.evaluate("Reveal.configure({transition:'none',backgroundTransition:'none'})"); p2.wait_for_timeout(300)
        p2.evaluate(f'Reveal.slide({where[-1][0]},{where[-1][1]})'); p2.wait_for_timeout(700); m = shot(p2); p2.wait_for_timeout(1500)
        ok(differ(m, shot(p2)) < .001 and not e2, f'reduced motion: a slide is finished when it arrives ({e2[:2]})')
        p2.close()
        for q in ('?print-pdf', '?view=print'):  # the same view: the second address came with reveal.js 5
            (p3, _), (p4, e4) = load(br, before, query=q), load(br, after, query=q)
            p4.wait_for_timeout(2000); r, gap = p4.evaluate(STATE), loose(p3.evaluate(PAGES), p4.evaluate(PAGES))
            ok(not r['on'] and not r['hidden'] and final(r['counts']) and not e4, f'{q}: every page finished ({r}) {e4[:2]}')
            ok(gap <= NEAR, f'{q}: every element is where the author put it (largest shift {gap} px)')
            p3.close(); p4.close()

        br.close()

print('\nALL PASS' if not fails else f'\n{len(fails)} FAIL: {fails}')
sys.exit(1 if fails else 0)
