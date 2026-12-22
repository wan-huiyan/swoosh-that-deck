#!/usr/bin/env python3
"""motion_diff.py <deck.html>            what really moves on each slide, read from the browser
motion_diff.py <old.html> <new.html>   every slide that moves LESS than it did, and what it gained instead

Run it after a redesign, before anyone says "we lost the nice animation". A LESS line is not always a fault (a slow zoom swapped for a film
shows up too): look at each one. It samples the first 1.5 s going forwards, then again going back. Slides are matched by number.
"""
import json, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from playwright.sync_api import sync_playwright

JS = r"""([i, from]) => new Promise(done => { const s = document.querySelectorAll('.slide')[i], seen = {}, t0 = performance.now();
  const name = e => (e.className.baseVal ?? e.className ?? '').toString().split(' ').filter(c => c && !['a', 'in'].includes(c)).slice(0, 2).join('.') || e.tagName.toLowerCase();
  const look = () => s.getAnimations({ subtree: true }).forEach(a => { const e = a.effect?.target; if (!e) return;
    const k = a.effect.getComputedTiming().endTime === Infinity ? 'loops: ' + (a.animationName || 'script') : a instanceof CSSTransition ? (['transform', 'clip-path'].includes(a.transitionProperty) ? 'entrances' : null) : 'plays: ' + (a.animationName || 'script');
    if (k) ((seen[k] ??= {})[name(e)] ??= new Set).add(e); });
  i === 0 && from === 'forwards' ? __deck.replay() : __deck.go(i);          // nothing comes before slide 1: R plays its way in
  (function f() { look(); if (performance.now() - t0 < 1500) return setTimeout(f, 60);
    const o = {}; for (const k in seen) o[k] = Object.fromEntries(Object.entries(seen[k]).map(([n, v]) => [n, v.size]));
    const c = q => s.querySelectorAll(q).length;
    done({ moves: o, films: [...s.querySelectorAll('video')].filter(v => !v.paused).length, canvases: c('canvas'), 'count-ups': c('.count'), 'self-drawing lines': c('.draw'), 'travelling dots': c('[data-dot]'),
      'cycling sets': c('[data-cycle]'), 'hover or click parts': c('[data-rowlight],.lift,button,.pick'), scenes: s.dataset.scene === '' ? 1 : 0 }); })(); })"""

def census(path):
  with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1920, 'height': 1080}, color_scheme='light')
    page.goto(Path(path).resolve().as_uri()); page.wait_for_timeout(1200)
    n = page.evaluate("document.querySelectorAll('.slide').length"); out = {}
    page.evaluate('__deck.go(0)'); page.wait_for_timeout(200)
    for way, order in (('forwards', range(n)), ('going back', range(n - 2, -1, -1))):
        for i in order: out[i + 1, way] = page.evaluate(JS, [i, way])
    b.close()
    return n, out

def less(a, b):
    L, M = [], []
    total = lambda o: sum(o['moves'].get('entrances', {}).values())
    if total(b) < total(a) * .8: L.append(f'entrances {total(a)} -> {total(b)}')
    for k in sorted(set(a['moves']) | set(b['moves'])):
        if k == 'entrances': continue
        x, y = a['moves'].get(k, {}), b['moves'].get(k, {})
        L += [f'{k} on {n} {c} -> {y.get(n, 0)}' for n, c in x.items() if y.get(n, 0) < c]
        M += [f'{k} on {n}' for n, c in y.items() if x.get(n, 0) < c]
    for k in a:
        if k != 'moves' and b[k] < a[k]: L.append(f'{k} {a[k]} -> {b[k]}')
        if k != 'moves' and b[k] > a[k]: M.append(f'{k} {a[k]} -> {b[k]}')
    return L, M

def main(files):
    with ProcessPoolExecutor(2) as pool: R = list(pool.map(census, files))      # both decks at once, one browser each
    if len(R) == 1:
        for (i, way), o in R[0][1].items():
            if way == 'forwards': print(f'{i:3d}', json.dumps({k: v for k, v in o.items() if v}, ensure_ascii=False))
        return
    (n0, A), (n1, B) = R; hits = 0
    if n0 != n1: print(f'{n0} slides before, {n1} now: slides are matched by number, so check the pairs')
    for key in A:
        if key in B:
            L, M = less(A[key], B[key])
            if L: hits += 1; print(f'slide {key[0]}, {key[1]}\n  LESS: ' + '; '.join(L) + ('\n  MORE: ' + '; '.join(M) if M else ''))
    print(f'{hits} places move less than before' if hits else 'no slide moves less than before')


if __name__ == '__main__':
    if len(sys.argv) not in (2, 3): sys.exit(__doc__)
    main(sys.argv[1:])
