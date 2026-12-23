/* tricks.js: seven more motions for the kit. Load it after motion.js, with tricks.css. Everything here is plain markup too:
     [data-sort]    scene: a mixed crowd of real items flies into its groups
     .race          scene: two bars start together, one finishes N times sooner, and the big number lands in the slide
     .journey       scene: one dot carries on along the same line from slide to slide
     .pick          a dot you can drag along a scale; the matching card lights up and stays lit
     .plus          a bar for "before", then exactly N% more (CSS only)
     #prog          the progress bar can be dragged, with a picture of each slide (pictures: tools/thumbs.py; off: data-noscrub)
   Backgrounds that move are in films.js. Scenes play going forwards or on R; back, print and reduced motion show the finished slide. */
(() => {
  const D = window.__deck; if (!D || D.tricks) return; D.tricks = true;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, NS = 'http://www.w3.org/2000/svg';
  const all = (q, e = document) => [...e.querySelectorAll(q)], clamp = x => Math.max(0, Math.min(1, x)), OUT = 'cubic-bezier(.16,1,.3,1)', INOUT = 'cubic-bezier(.7,0,.2,1)';
  const lost = e => e.pointerType === 'mouse' && !e.buttons;          // the button came up outside the window: stop dragging
  const inout = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const add = (p, tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; e.setAttribute('aria-hidden', 'true'); p.append(e); return e; };
  const each = (q, fn) => all(q).forEach(e => { try { fn(e); } catch (x) { console.error('tricks.js: ' + q + ' could not be set up', e, x); } });          // one bad slide does not stop the rest
  const esc = t => { const e = document.createElement('i'); e.textContent = t || ''; return e.innerHTML; };

  /* [data-sort]: each child is a group: one [data-label] and any number of .a items */
  each('[data-sort]', el => D.scene(el.closest('.slide'), k => {
    const [X, Y, W, H] = k.box(el), groups = [...el.children], items = []; let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    groups.forEach((g, c) => all('.a:not([data-label])', g).forEach((e, i) => items.push({ e, c, i, r: rnd() })));
    items.sort((a, b) => a.r - b.r);
    const n = items.length, cols = Math.max(3, Math.round(Math.sqrt(n * W / H / 2.2))), rows = Math.ceil(n / cols), step = Math.min(16, 800 / n), per = Math.min(180, 900 / groups.length);
    items.forEach((o, j) => { o.t0 = 250 + j * step; o.go = 1850 + o.c * per + o.i * step; });
    const T = Math.max(...items.map(o => o.go)) + 1100, at = (x, y, z) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${z.toFixed(3)})`;
    items.forEach((o, j) => {
      const [x, y, w, h] = k.box(o.e), cw = W / cols, ch = H / rows, z = Math.min(1.25, cw * .92 / w, ch * .86 / h);
      const dx = X + cw * (j % cols + .5) + (rnd() - .5) * cw * .1 - x - w / 2, dy = Y + ch * (Math.floor(j / cols) + .5) + (rnd() - .5) * ch * .16 - y - h / 2;
      k.an(o.e, [{ opacity: 0, transform: at(dx, dy + 30, z * .5), offset: 0 }, { opacity: 0, transform: at(dx, dy + 30, z * .5), offset: o.t0 / T, easing: OUT },
        { opacity: 1, transform: at(dx, dy, z), offset: (o.t0 + 520) / T, easing: 'linear' }, { opacity: 1, transform: at(dx * .985, dy - 5, z), offset: o.go / T, easing: INOUT },
        { opacity: 1, transform: 'none', offset: (o.go + 1000) / T }, { opacity: 1, transform: 'none', offset: 1 }], { duration: T, easing: 'linear' });
    });
    groups.forEach((g, c) => { all('[data-label]', g).forEach(e => k.an(e, [{ opacity: 0, clipPath: 'inset(0 100% 0 0)', transform: 'none' }, { opacity: 1, clipPath: 'inset(0 0 0 0)', transform: 'none' }], { duration: 800, delay: 2100 + c * per }));
      k.an(g, [{ borderColor: 'transparent' }, {}], { duration: 700, delay: 2100 + c * per }); });
    k.at(T, k.end);
  }));

  /* .race: a direct child of the slide. The slide itself must state the number too; the scene lands on it (data-into, or the first .count) */
  each('.race', el => { const s = el.closest('.slide'), d = el.dataset, times = Math.max(1.05, +d.times || 2), into = (d.into && s.querySelector(d.into)) || s.querySelector('.count'); el.setAttribute('aria-hidden', 'true');
    if (!into) { console.warn('tricks.js: .race found no number to land on (data-into)'); return; }
    el.innerHTML = `<div class="r-bg"></div><p class="r-pre">${esc(d.pre)}</p><p class="r-n">${esc((d.times || '2') + (d.suf ?? 'x'))}</p><p class="r-post">${esc(d.post)}</p><div class="r-lane"><span>${esc(d.fast)}</span><i><b></b></i></div><div class="r-lane r-slow"><span>${esc(d.slow)}</span><i><b></b></i></div>`;
    const [bg, num] = ['.r-bg', '.r-n'].map(q => el.querySelector(q)), [fast, slow] = all('b', el);
    for (let e = into; e && e !== s; e = e.parentElement) e.removeAttribute('data-late');          // it is on screen when the scene ends: it must not count up again
    D.scene(s, k => { const T0 = 1200, RUN = +d.ms || 4400, END = T0 + RUN + 500, cs = getComputedStyle(s);
      bg.style.backgroundColor = /^rgba\(.*, 0\)$/.test(cs.backgroundColor) ? '#000' : cs.backgroundColor; bg.style.backgroundImage = cs.backgroundImage;
      all('.r-lane', el).forEach((e, i) => k.an(e, [{ opacity: 0, translate: '0 40px' }, { opacity: 1, translate: '0 0' }], { duration: 700, delay: 300 + i * 100 }));
      k.style(fast, '--p', 0); k.style(slow, '--p', 0);
      k.frame(ms => { const p = clamp((ms - T0) / RUN); slow.style.setProperty('--p', p); fast.style.setProperty('--p', clamp(p * times)); return p < 1; });
      all('p', el).forEach((e, i) => k.an(e, [{ opacity: 0, translate: '0 60px' }, { opacity: 1, translate: '0 0' }], { duration: 800, delay: T0 + RUN / times + 60 + i * 90 }));
      k.at(END, () => { k.entrance(); all('.count', s).forEach(c => (c === into || into.contains(c)) && c._done?.());
        const a = k.box(num), z = k.box(into), sc = parseFloat(getComputedStyle(into).fontSize) / parseFloat(getComputedStyle(num).fontSize);
        k.an(num, [{ transform: 'none' }, { transform: `translate(${z[0] - a[0]}px,${z[1] + z[3] / 2 - a[1] - a[3] * sc / 2}px) scale(${sc})` }], { duration: 950, easing: INOUT });
        all('.r-pre,.r-post,.r-lane', el).forEach(e => k.an(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 350 })); k.an(bg, [{ opacity: 1 }, { opacity: 0 }], { duration: 800, easing: INOUT });
        for (let e = into; e && e !== s; e = e.parentElement) if (e.classList.contains('a')) k.an(e, [{ opacity: 1, transform: 'none' }, { opacity: 1, transform: 'none' }], { duration: 10 });
        k.an(into, [{ visibility: 'hidden' }, { visibility: 'hidden' }], { duration: 950, fill: 'forwards' }); });
      k.at(END + 960, () => { k.an(into, [{ visibility: 'visible' }, { visibility: 'visible' }], { duration: 10 }); k.an(el, [{ opacity: 0 }, { opacity: 0 }], { duration: 10 }); });
      k.at(END + 2700, k.end); }, { cover: true }); });

  /* .journey: <svg class="journey" data-stops="15 35 55 75" data-at="2"><path d="…"/></svg>, the same path on every slide of the journey.
     Stops are % of the line's length; the dot arrives from the stop before. On the way back the line draws itself again. */
  each('svg.journey', svg => { const s = svg.closest('.slide'), p = svg.querySelector('path'), L = p.getTotalLength(), len = (svg.dataset.stops || '').trim().split(/[\s,]+/).map(x => L * x / 100), i = Math.max(1, Math.min(len.length, +svg.dataset.at || 1)) - 1, to = len[i], from = i ? len[i - 1] : 0;
    if (!svg.dataset.stops) throw new Error('data-stops is missing'); if (+svg.dataset.at > len.length) console.warn('tricks.js: .journey has no stop ' + svg.dataset.at);
    svg.setAttribute('aria-hidden', 'true'); const mk = (cls, l) => { const c = document.createElementNS(NS, 'circle'), q = p.getPointAtLength(l); c.setAttribute('class', cls); c.setAttribute('cx', q.x); c.setAttribute('cy', q.y); svg.append(c); return c; };
    p.classList.add('j-line'); const on = p.cloneNode(); on.setAttribute('class', 'j-on'); p.after(on); len.forEach((l, j) => j !== i && mk(j < i ? 'j-past' : 'j-next', l));
    const ring = mk('j-ring', to), dot = mk('j-dot', to), set = l => { const q = p.getPointAtLength(l); dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y); on.style.strokeDasharray = `${l} ${L}`; }; set(to);
    D.scene(s, k => { const T0 = 750, RUN = 1250; set(from); k.an(dot, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 250 });
      k.frame(ms => { const u = inout(clamp((ms - T0) / RUN)); set(from + (to - from) * u); return u < 1; });
      k.at(T0 + RUN + 60, () => { set(to); svg.classList.add('arrived'); k.end(); }); });
    D.onEnter(s, () => { svg.classList.remove('arrived'); set(to); if (RM || s.classList.contains('scene-on')) return; on.animate([{ strokeDasharray: `0 ${L}` }, { strokeDasharray: `${to} ${L}` }], { duration: 1500, delay: 350, easing: INOUT, fill: 'backwards' }); });
    D.onLeave(s, () => { svg.classList.remove('arrived'); set(to); }); addEventListener('beforeprint', () => set(to)); });          // motion.js has just stopped the scene midway

  /* .pick: <div class="pick" data-from="Short" data-to="Long"><div class="pick-row"> cards </div></div>. Mouse, finger, or Tab then the arrow keys */
  each('.pick', el => { const s = el.closest('.slide'), row = el.querySelector('.pick-row'), cards = [...row.children], d = el.dataset;
    const box = add(el, 'div', 'pick-rail a', `<div class="p-ends"><span>${esc(d.from)}</span><span>${esc(d.to)}</span></div><div class="p-line"></div>`), line = box.querySelector('.p-line'); box.dataset.a = 'fade'; box.style.setProperty('--d', '1.1s'); box.removeAttribute('aria-hidden');
    const nodes = cards.map(() => add(line, 'span', 'p-node')), dot = add(line, 'i', 'p-dot'), grab = add(line, 'div', 'p-grab'); grab.removeAttribute('aria-hidden'); grab.tabIndex = 0;
    for (const [a, v] of Object.entries({ role: 'slider', 'aria-label': `${d.from || ''} to ${d.to || ''}`, 'aria-valuemin': 1, 'aria-valuemax': cards.length, 'aria-valuenow': 1 })) grab.setAttribute(a, v);
    const mid = c => { let x = c.offsetWidth / 2; for (let e = c; e && e !== el; e = e.offsetParent) x += e.offsetLeft; for (let e = line; e && e !== el; e = e.offsetParent) x -= e.offsetLeft; return x; };
    const place = x => { dot.style.translate = `${x}px 0`; }, light = n => { cards.forEach((c, j) => c.classList.toggle('picked', j === n)); nodes.forEach((c, j) => c.classList.toggle('picked', j === n)); };
    let held = -1, drag = false, hint = 0;
    const hold = n => { held = n; el.classList.toggle('held', n >= 0); light(n); grab.setAttribute('aria-valuenow', Math.max(1, n + 1)); grab.setAttribute('aria-valuetext', n < 0 ? 'nothing chosen yet' : (cards[n].querySelector('h2,h3,h4,b') || cards[n]).textContent.trim()); };
    const near = x => cards.reduce((b, c, j) => Math.abs(mid(c) - x) < Math.abs(mid(cards[b]) - x) ? j : b, 0), quiet = () => { clearTimeout(hint); box.classList.remove('hint'); };
    const move = e => { const r = line.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width) * line.offsetWidth; place(x); hold(near(x)); };
    const drop = () => { if (!drag) return; drag = false; grab.blur(); box.classList.remove('dragging'); void dot.offsetWidth; place(mid(cards[held])); };          // blur: the arrow keys turn pages again
    grab.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); quiet(); drag = true; box.classList.add('dragging'); try { grab.setPointerCapture(e.pointerId); } catch {} move(e); });
    grab.addEventListener('pointermove', e => { if (drag) lost(e) ? drop() : move(e); }); addEventListener('blur', drop); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => grab.addEventListener(t, drop));
    ['touchstart', 'touchmove', 'touchend'].forEach(t => grab.addEventListener(t, e => { e.stopPropagation(); if (e.cancelable) e.preventDefault(); }, { passive: false }));   // a drag here is not a swipe
    grab.addEventListener('keydown', e => { const n = { ArrowRight: 1, ArrowUp: 1, PageUp: 1, ArrowLeft: -1, ArrowDown: -1, PageDown: -1, Home: -99, End: 99 }[e.key]; if (!n) return; e.preventDefault(); e.stopPropagation(); quiet(); hold(Math.max(0, Math.min(cards.length - 1, n === -99 || (held < 0 && n === 1) ? 0 : held < 0 ? cards.length - 1 : held + n))); place(mid(cards[held])); });
    const reset = () => { quiet(); drag = false; grab.blur(); box.classList.remove('dragging'); hold(-1); nodes.forEach((e, j) => { e.style.left = `${mid(cards[j])}px`; }); place(0); };
    D.onEnter(s, () => { reset(); if (!RM) hint = setTimeout(() => box.classList.add('hint'), 2600); }); D.onLeave(s, reset); reset(); });

  /* the progress bar: drag the dot, or rest the mouse on it, to see which slide you would land on */
  const prog = document.getElementById('prog'), fill = prog?.querySelector('.fill'), slides = all('.slide'), N = slides.length, COLS = 6;
  if (!fill || N < 2 || 'noscrub' in prog.dataset) return;
  const tick = add(prog, 'div', 'p-tick'), peek = add(prog, 'div', 'p-peek', '<p><b></b><span></span></p>'), hit = add(prog, 'div', 'p-hit'), sheet = document.getElementById('thumbs'), num = peek.querySelector('b'), name = peek.querySelector('span');
  if (sheet) { const pic = document.createElement('i'); sheet.hidden = false; pic.append(sheet); peek.prepend(pic); }
  const names = slides.map(s => { const h = all('h1,h2,.kt', s).find(e => !e.closest('.opener')), c = h && h.cloneNode(true); c?.querySelectorAll('br').forEach(b => b.replaceWith(' ')); c?.querySelectorAll('.count').forEach(e => { const d = e.dataset, v = +d.to; e.textContent = (d.pre || '') + ('sep' in d ? Math.round(v).toLocaleString('en-US') : v.toFixed(+(d.dec || 0))) + (d.suf || ''); }); return (s.dataset.peek || h?.getAttribute('aria-label') || c?.textContent || s.dataset.section || '').replace(/\s+/g, ' ').trim(); });
  const aria = n => { hit.setAttribute('aria-valuenow', n + 1); hit.setAttribute('aria-valuetext', `Slide ${n + 1}: ${names[n]}`); };
  hit.removeAttribute('aria-hidden'); hit.tabIndex = 0; for (const [a, v] of Object.entries({ role: 'slider', 'aria-label': 'Go to slide', 'aria-valuemin': 1, 'aria-valuemax': N })) hit.setAttribute(a, v);
  slides.forEach((s, i) => D.onEnter(s, () => aria(i)));
  let drag = false, at = -1, id = null, off = 0; const frac = e => { const r = prog.getBoundingClientRect(); return clamp((e.clientX - off - r.left) / r.width); };
  const tell = (type, e, go) => prog.dispatchEvent(new CustomEvent('scrub', { detail: { type, x: e?.clientX, n: at, go } }));          // buddy.js listens
  const show = f => { const n = Math.round(f * (N - 1)), w = prog.offsetWidth, x = drag ? f * w : n / (N - 1) * w, L = prog.offsetLeft;
    if (n !== at) { at = n; if (sheet) sheet.style.transform = `translate(${-(n % COLS) * 430}px,${-Math.floor(n / COLS) * 241.667}px)`; num.textContent = n + 1; name.textContent = names[n]; }
    tick.style.transform = `translateX(${n / (N - 1) * w}px)`; peek.style.transform = `translateX(${Math.max(240 - L, Math.min(1680 - L, x))}px)`; if (drag) fill.style.width = f * 100 + '%'; prog.classList.add('hot'); };
  const hide = () => { prog.classList.remove('hot'); at = -1; tell('leave'); };
  const end = go => { if (!drag) return; const n = at; drag = false; off = 0; tell('end', null, go && n >= 0 && n !== D.cur()); hit.blur(); prog.classList.remove('drag'); fill.style.transition = ''; try { hit.releasePointerCapture(id); } catch {} if (go && n >= 0 && n !== D.cur()) D.go(n); else fill.style.width = D.cur() / (N - 1) * 100 + '%'; hide(); };
  hit.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); drag = true; id = e.pointerId; try { hit.setPointerCapture(id); } catch {} prog.classList.add('drag'); fill.style.transition = 'none'; const g = e.target.closest('.p-grip')?.getBoundingClientRect(); off = g ? e.clientX - g.left - g.width / 2 : 0; show(frac(e)); tell('start', e); });
  hit.addEventListener('pointermove', e => { if (drag && e.pointerId === id && lost(e)) end(false); else if (drag ? e.pointerId === id : e.pointerType === 'mouse') { show(frac(e)); tell(drag ? 'move' : 'hover', e); } }); hit.addEventListener('lostpointercapture', () => end(false));
  hit.addEventListener('pointerup', e => e.pointerId === id && end(true)); hit.addEventListener('pointercancel', () => end(false)); hit.addEventListener('pointerleave', () => drag || hide());
  addEventListener('blur', () => { end(false); hide(); });
  addEventListener('keydown', e => { if (!drag) return; e.stopImmediatePropagation(); e.preventDefault(); if (e.key === 'Escape') end(false); }, true);
  addEventListener('wheel', e => { if (drag) { e.stopImmediatePropagation(); e.preventDefault(); } }, { capture: true, passive: false });
  ['touchstart', 'touchmove', 'touchend'].forEach(t => hit.addEventListener(t, e => { e.stopPropagation(); if (e.cancelable) e.preventDefault(); }, { passive: false }));
})();
