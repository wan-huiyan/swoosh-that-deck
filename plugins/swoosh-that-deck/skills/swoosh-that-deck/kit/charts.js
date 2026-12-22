/* charts.js: chart motions. Load it after motion.js, with charts.css. You draw the finished chart (SVG or HTML); these attributes say how it arrives.
     data-ride="up|right"  on a <g> or <div>: its first child is the bar, which grows; the rest ride its end, and their number counts in step with it
     data-tip              on a path.draw: a dot rides the tip while the line draws, then is gone
     data-gap              on a <g>: its first child is a <line> from A to B. Class "from" stays at A; everything else slides out from A to B
     .hundred data-n       draws 100 dots and lights data-n of them; a [data-num] inside counts them as they light
     data-fill             on a <table>: the cells pop in, one column at a time
     data-build            on a row: its children spring in one by one, and the last one counts up to the total
   All start at the element's --d. Every motion ends on the chart exactly as you wrote it, and is undone when the slide is left or replayed.
   Reduced motion and print show the finished chart. */
(() => {
  const D = window.__deck; if (!D || D.charts) return; D.charts = true;
  const all = (q, e = document) => [...e.querySelectorAll(q)], NS = 'http://www.w3.org/2000/svg';
  const OUT = 'cubic-bezier(.16,1,.3,1)', INOUT = 'cubic-bezier(.7,0,.2,1)', SPRING = 'cubic-bezier(.34,1.56,.64,1)', LIGHT = 38;

  all('.hundred').forEach(h => { const n = Math.round(+h.dataset.n || 0); let o = '';
    for (let i = 0; i < 100; i++) o += `<circle cx="${i % 10 * 30 + 15}" cy="${Math.floor(i / 10) * 30 + 15}" r="10"${i < n ? ' class="on"' : ''}/>`;
    h.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 300 300" role="img" aria-label="${n} in 100">${o}</svg>`); });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const start = (e, or = .4) => { const d = parseFloat(getComputedStyle(e).getPropertyValue('--d')); return isNaN(d) ? or : d; };
  const attr = (e, a) => parseFloat(e.getAttribute(a)) || 0;
  const numberIn = e => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n, m; while ((n = w.nextNode())) if ((m = n.data.match(/^(\D*)(\d[\d,]*(?:\.\d+)?)([^]*)$/))) return { n, m, v: parseFloat(m[2].replace(/,/g, '')), dec: (m[2].split('.')[1] || '').length }; };
  const origin = (e, o) => { if (e instanceof SVGElement) e.style.transformBox = 'fill-box'; e.style.transformOrigin = o; return e; };

  function kit() {
    const A = [], undo = [];
    const k = {
      an(e, frames, ms, at, easing = OUT) { const a = e.animate(frames, { duration: ms, delay: at * 1000, easing, fill: 'backwards' }); A.push(a); return a; },
      fade: (e, at, ms = 250) => k.an(e, [{ opacity: 0 }, {}], ms, at, 'linear'),
      pop: (e, at, ms = 520) => { origin(e, '50% 50%'); k.an(e, [{ scale: 0 }, { scale: 1 }], ms, at, SPRING); k.fade(e, at, 150); },
      // the number follows the animation it belongs to, so it never says more than the bar shows; then the text you wrote goes back
      count(e, a, from = 0) { const f = numberIn(e); if (!f) return; const { n, m, v, dec } = f, text = n.data; let on = true;
        const back = () => { if (on) { on = false; n.data = text; } }; undo.push(back); a.addEventListener('finish', back);
        const tick = () => { if (!on) return; const x = from + (v - from) * Math.max(0, Math.min(1, a.effect.getComputedTiming().progress ?? 0));
          n.data = m[1] + (m[2].includes(',') ? Math.round(x).toLocaleString('en-US') : x.toFixed(dec)) + m[3]; requestAnimationFrame(tick); };
        tick(); },
      stop() { A.splice(0).forEach(a => a.cancel()); undo.splice(0).forEach(f => f()); }, undo
    };
    return k;
  }

  const PLAY = {
    '[data-ride]': (g, k) => { const [bar, ...rest] = g.children, up = g.dataset.ride !== 'right', at = start(g), ms = +(g.dataset.dur || 850), svg = bar instanceof SVGElement;
      const size = svg ? attr(bar, up ? 'height' : 'width') : up ? bar.offsetHeight : bar.offsetWidth;
      const a = k.an(origin(bar, up ? '50% 100%' : '0% 50%'), [{ scale: up ? '1 0' : '0 1' }, { scale: '1 1' }], ms, at);
      rest.forEach(e => { k.an(e, [{ translate: up ? `0 ${size}px` : `${-size}px 0` }, { translate: '0 0' }], ms, at); k.fade(e, at); k.count(e, a); }); },
    'path[data-tip]': (p, k) => { const c = document.createElementNS(NS, 'circle'), d = start(p, .2) || .2, ms = +(p.dataset.dur || 1800);
      c.setAttribute('r', p.dataset.r || 13); c.setAttribute('class', 'tip-dot'); c.setAttribute('aria-hidden', 'true'); c.style.fill = getComputedStyle(p).stroke;
      c.style.offsetPath = `path("${p.getAttribute('d')}")`; c.style.offsetRotate = '0deg'; p.after(c); k.undo.push(() => c.remove());
      k.an(c, [{ offsetDistance: '0%' }, { offsetDistance: '100%' }], ms, d, INOUT).effect.updateTiming({ fill: 'both' });
      k.an(c, [{ opacity: 0 }, { opacity: 0 }], d * 1000, 0, 'linear'); k.an(c, [{ scale: 1 }, { scale: 0 }], 300, d + ms / 1000).addEventListener('finish', () => c.remove()); },
    '[data-gap]': (g, k) => { const [line, ...rest] = g.children, near = g.querySelector('circle.from'), dx = (near ? attr(near, 'cx') : attr(line, 'x1')) - attr(line, 'x2'), at = start(g), ms = +(g.dataset.dur || 850), was = all('text.from', g).map(numberIn)[0];
      const a = k.an(origin(line, dx < 0 ? '0% 50%' : '100% 50%'), [{ scale: '0 1' }, { scale: '1 1' }], ms, at); k.fade(line, at, 60);
      rest.forEach(e => { if (e.classList.contains('from')) return k.fade(e, Math.max(0, at - .3)); k.an(e, [{ translate: dx + 'px 0' }, { translate: '0 0' }], ms, at); k.fade(e, at); if (e.tagName === 'text') k.count(e, a, was ? was.v : 0); }); },
    '.hundred': (h, k) => { const lit = all('.on', h), at = start(h, .8), num = h.querySelector('[data-num]'), idle = getComputedStyle(h.querySelector('circle:not(.on)') || h).fill;
      lit.forEach((c, i) => { origin(c, '50% 50%'); const hue = getComputedStyle(c).fill; k.an(c, [{ fill: idle, scale: 1 }, { fill: hue, scale: 1.7, offset: .35 }, { fill: hue, scale: 1 }], 420, at + i * LIGHT / 1000); });
      if (num) k.count(num, k.an(num, [{ outlineColor: 'transparent' }, { outlineColor: 'transparent' }], Math.max(1, lit.length) * LIGHT, at, 'linear')); },
    'table[data-fill]': (t, k) => { const at = start(t, .8); all('tr', t).filter(r => r.querySelector('td')).forEach((r, y) => all('td', r).forEach((c, x) => k.pop(c.children.length === 1 ? c.firstElementChild : c, at + x * .32 + y * .04))); },
    '[data-build]': (row, k) => { const c = [...row.children], at = start(row, 1.5); c.forEach((e, i) => { const t = at + i * .14 + (i === c.length - 1 ? .12 : 0); k.pop(e, t); if (i === c.length - 1) k.count(e, k.an(e, [{ outlineColor: 'transparent' }, { outlineColor: 'transparent' }], 650, t)); }); }
  };

  const bySlide = new Map();
  for (const [q, play] of Object.entries(PLAY)) all(q).forEach(e => { const s = e.closest('.slide'); if (s) bySlide.set(s, [...(bySlide.get(s) || []), [e, play]]); });
  const kits = [];
  bySlide.forEach((parts, s) => { const k = kit(); kits.push(k);
    D.onEnter(s, () => { k.stop(); parts.forEach(([e, play]) => { try { play(e, k); } catch (x) { console.error('charts.js: this chart could not be animated', e, x); } }); });
    D.onLeave(s, k.stop); });
  addEventListener('beforeprint', () => kits.forEach(k => k.stop()));          // the text you wrote, not a number half way up
})();
