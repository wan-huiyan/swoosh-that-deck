/* swoosh-that-deck · motion.js
   Stage scaling, slide transitions, one-gesture-one-slide navigation, and the JS-driven motions:
   kinetic type split, count-ups, key-number highlights, self-drawing SVG lines, travelling dots, staggers, auto-cycling sets.
   Also the pixel mascot drawings and, for themes with modes (cream), the light / dark switch on T.
   Scenes (a few seconds that act out a slide's finding, then settle into the slide): .opener, .crowd,
   .split[data-full], .lanes, [data-stage], or your own with __deck.scene.
   API: window.__deck = { go(i), cur(), next(), prev(), replay(), onEnter(slideEl, fn), onLeave(slideEl, fn),
   scene(slideEl, play, { cover }) }
   Host mode: on a reveal.js deck (a .reveal element and no #stage) reveal keeps its layout, keys and URL, and the kit only
   plays each slide's entrance when reveal shows it. Load host.css instead of motion.css. No scenes there. */
(() => {
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const stage = document.getElementById('stage');
const reveal = !stage && document.querySelector('.reveal'); // host mode, see the end of this file's header
// reveal's print view, by address or by the deck's own settings: nothing should move
const PRINT = !!reveal && (/print-pdf|[?&]view=print\b/i.test(location.search) || window.Reveal?.getConfig?.()?.view === 'print');
const slides = reveal ? [...reveal.querySelectorAll('.slides section')].filter(s => !s.querySelector('section'))
  : [...document.querySelectorAll('.slide')];
const chrome = document.getElementById('chrome');
const $ = id => document.getElementById(id);
const secEl = $('section'), cntEl = $('count'), fill = document.querySelector('#prog .fill');
const enterFns = [], leaveFns = [];
let cur = -1;

const isLight = s => s.classList.contains('t-light') || s.classList.contains('t-white');
slides.forEach(s => { if (!isLight(s)) s.classList.add('dk'); });

/* ---------- pixel mascot: <svg class="mascot"><use href="#m-happy"/></svg>; moods m-happy, m-hmm, m-wow ---------- */
// a little pixel calendar: its outline follows the text colour (so it shows on dark and light slides), the face stays dark
// on its light page; the drawings are added once, only when the deck uses them
if (document.querySelector('use[href^="#m-"]') && !document.getElementById('m-happy')) {
  const px = (r, f) => r.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${f ? ` style="fill:${f}"` : ''}/>`).join('');
  const body = px([[1, 2, 14, 13]], 'var(--mascot-ink,currentColor)') + px([[2, 3, 12, 11]], 'var(--mascot-page,#fffaf5)') +
    px([[2, 3, 12, 3]], 'var(--mascot-top,var(--accent))') + px([[3, 4, 2, 1]], 'rgba(255,255,255,.45)') +
    px([[4, 1, 1, 3], [11, 1, 1, 3]], 'var(--mascot-ink,currentColor)') + px([[4, 10, 1, 1], [11, 10, 1, 1]], '#f0a090');
  const face = { happy: [[5, 7, 1, 2], [10, 7, 1, 2], [6, 11, 1, 1], [9, 11, 1, 1], [7, 12, 2, 1]],
                 hmm: [[5, 8, 1, 1], [10, 7, 1, 2], [9, 6, 3, 1], [6, 12, 3, 1], [9, 11, 1, 1]],
                 wow: [[5, 7, 1, 2], [10, 7, 1, 2], [7, 10, 2, 1], [6, 11, 1, 2], [9, 11, 1, 2], [7, 13, 2, 1]] };
  const sym = Object.entries(face).map(([k, r]) => `<symbol id="m-${k}" viewBox="0 0 16 16"><g shape-rendering="crispEdges">${body}<g style="fill:var(--mascot-face,#2b201b)">${px(r)}</g></g></symbol>`).join('');
  const sp = document.createElementNS(NS, 'svg');
  sp.setAttribute('aria-hidden', 'true'); sp.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  sp.innerHTML = sym; document.body.prepend(sp);
}

/* ---------- light / dark: a theme that sets --modes:1 (cream) switches with T or the ◐ button ---------- */
// follows the system until switched; the choice is kept in this browser when storage allows
let flipMode = null;
if (getComputedStyle(document.body).getPropertyValue('--modes').trim() === '1') {
  const root = document.documentElement, KEY = 'swoosh-that-deck-mode';
  try { const m = localStorage.getItem(KEY); if (m === 'light' || m === 'dark') root.dataset.mode = m; } catch (e) {}
  flipMode = () => {
    const dark = root.dataset.mode ? root.dataset.mode === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.mode = dark ? 'light' : 'dark';
    try { localStorage.setItem(KEY, root.dataset.mode); } catch (e) {}
  };
  $('bmode')?.addEventListener('click', flipMode);
} else $('bmode')?.remove();

/* ---------- scale the 1920×1080 stage to the window ---------- */
// scale from the top-left corner, then centre by hand: grid centring breaks once the window is smaller than the stage
function fit(){ const k = Math.min(innerWidth / 1920, innerHeight / 1080);
  stage.style.transform = `translate(${(innerWidth - 1920 * k) / 2}px, ${(innerHeight - 1080 * k) / 2}px) scale(${k})`; }
if (!reveal) { addEventListener('resize', fit); fit(); }

/* ---------- staggers: data-stagger="base,step" sets --d on each child ---------- */
document.querySelectorAll('[data-stagger]').forEach(p => {
  const [b, st] = p.dataset.stagger.split(',').map(Number);
  [...p.children].forEach((c, i) => c.style.setProperty('--d', (b + i * st).toFixed(3) + 's'));
});

/* ---------- kinetic type: split .kt into letters (or words with .kt.words), keeping inline markup ---------- */
document.querySelectorAll('.kt').forEach(el => {
  let i = 0; const words = el.classList.contains('words');
  const mk = (txt) => { const w = document.createElement('span'); w.className = 'w'; const c = document.createElement('span'); c.className = 'c'; c.style.setProperty('--i', i++); c.textContent = txt; w.appendChild(c); return w; };
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(tok => {
        if (!tok) return;
        if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(' ')); return; }
        if (words) frag.appendChild(mk(tok));
        else { const w = document.createElement('span'); w.className = 'w';
          [...tok].forEach(ch => { const c = document.createElement('span'); c.className = 'c'; c.style.setProperty('--i', i++); c.textContent = ch; w.appendChild(c); });
          frag.appendChild(w); }
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1 && n.tagName !== 'BR') {
      // highlight boxes, counters, picture pills and .nosplit move as one piece
      if (n.matches('.hl,.hlbox,.nosplit,.count,.keynum,.pp')) {
        const w = document.createElement('span'); w.className = 'w'; const c = document.createElement('span'); c.className = 'c'; c.style.setProperty('--i', i); i += 4;
        n.replaceWith(w); c.appendChild(n); w.appendChild(c);
      } else walk(n);
    }
  });
  walk(el);
});

/* ---------- count-up: <span class="count" data-to="1250" data-dec="0" data-pre="£" data-suf="k" data-sep> ---------- */
// data-from="48.4" starts from an earlier value instead of zero; late = only the counters that waited for a scene
function runCounters(s, late){
  s.querySelectorAll('.count').forEach(el => {
    if (late !== undefined && !!el.closest('[data-late]') !== late) return;
    const from = parseFloat(el.dataset.from || 0), to = parseFloat(el.dataset.to), dec = +(el.dataset.dec || 0), pre = el.dataset.pre || '', suf = el.dataset.suf || '', sep = 'sep' in el.dataset;
    const fmt = v => pre + (sep ? Math.round(v).toLocaleString('en-US') : v.toFixed(dec)) + suf;
    const run = el._run = {}; // a newer run, or finishing early, stops this one
    el._done = () => { el._run = null; el.textContent = fmt(to); };
    clearTimeout(el._t);
    if (RM) { el.textContent = fmt(to); return; }
    const host = el.closest('.a,[style*="--d"]');
    const delay = host ? (parseFloat(getComputedStyle(host).getPropertyValue('--d')) || 0) * 1000 : 0;
    const dur = +(el.dataset.dur || 1800); let t0 = null;
    el.textContent = fmt(from);
    const tick = t => { if (el._run !== run) return; if (!t0) t0 = t; const k = Math.min(1, (t - t0) / dur); el.textContent = fmt(from + (to - from) * (1 - Math.pow(1 - k, 4)));
      if (k < 1 && s.classList.contains('in')) requestAnimationFrame(tick); else el.textContent = fmt(to); };
    el._t = setTimeout(() => requestAnimationFrame(tick), delay + 200);
  });
}

/* ---------- key number: <span class="keynum">22.7%</span>, the one figure the slide is about ---------- */
// It already shows in the accent colour. Once the slide's numbers have landed (a .count on or inside it finishes,
// otherwise 0.9 s after its --d), it grows 12%, flashes --key-flash and settles back: the eye lands on it last.
// style="--kd:1.6s" waits that much longer, for a second key number after the first. One or two per slide.
function runKeys(s, late){
  s.querySelectorAll('.keynum').forEach(el => {
    if (late !== undefined && !!el.closest('[data-late]') !== late) return;
    el.getAnimations().forEach(a => a.cancel());
    if (RM) return; // the accent colour alone marks it
    const cs = getComputedStyle(el), cnt = el.matches('.count') ? el : el.querySelector('.count');
    const wait = (parseFloat(cs.getPropertyValue('--d')) || 0) * 1000 + (cnt ? 200 + +(cnt.dataset.dur || 1800) : 900) + 300 + (parseFloat(cs.getPropertyValue('--kd')) || 0) * 1000;
    const E = 'cubic-bezier(.22,.7,.2,1)'; // eased per step, as a CSS keyframe animation is: a slow swell to the peak at 40%, then a slow settle
    el.animate([{ transform: 'scale(1)', easing: E }, { transform: 'scale(1.12)', color: cs.getPropertyValue('--key-flash').trim() || '#e8a33d', offset: .4, easing: E }, { transform: 'scale(1)' }],
      { duration: 1600, delay: wait });
  });
}

/* ---------- self-drawing svg lines: path.draw / line.draw, delay from --d ---------- */
function runDraw(s){
  s.querySelectorAll('path.draw, line.draw, polyline.draw, circle.draw').forEach(p => {
    const L = p.getTotalLength ? p.getTotalLength() : 0; if (!L) return;
    p.getAnimations().forEach(a => a.cancel());
    if (RM) { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; return; }
    const d = parseFloat(getComputedStyle(p).getPropertyValue('--d')) || .2;
    p.style.strokeDasharray = L;
    p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: +(p.dataset.dur || 1800), delay: d * 1000, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'both' });
  });
}

/* ---------- travelling dots: <path data-dot> gets a glowing dot that loops along it, appearing after the line draws ---------- */
if (!RM && !PRINT) document.querySelectorAll('path[data-dot]').forEach((p, i) => {
  const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'a');
  g.style.setProperty('--d', ((parseFloat(p.style.getPropertyValue('--d')) || .2) + 1) + 's');
  const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', p.dataset.r || 4.5); c.setAttribute('class', 'dot');
  if (p.dataset.dot) c.style.fill = p.dataset.dot;
  const m = document.createElementNS(NS, 'animateMotion');
  m.setAttribute('dur', p.dataset.dotDur || '2.2s'); m.setAttribute('repeatCount', 'indefinite');
  m.setAttribute('path', p.getAttribute('d')); m.setAttribute('begin', (-(i * .41)).toFixed(2) + 's');
  c.appendChild(m); g.appendChild(c); p.after(g);
});

/* ---------- auto-cycling sets: [data-cycle data-every=ms] with [data-tab] items and optional [data-panel]s ---------- */
document.querySelectorAll('[data-cycle]').forEach(root => {
  const tabs = [...root.querySelectorAll('[data-tab]')], panels = [...root.querySelectorAll('[data-panel]')];
  const every = +(root.dataset.every || 5000), wait = +(root.dataset.wait || 0), once = 'once' in root.dataset ? (parseFloat(root.dataset.once) || 3) * 1000 : 0;
  if (once) root.classList.add('nobar'); // data-once="3": a switch that moves to its second option by itself, once
  let idx = -1, iv = null, to = null, hover = false;
  root.style.setProperty('--dur', every + 'ms');
  const show = i => { idx = i; root.classList.toggle('has-on', i >= 0);
    tabs.forEach((t, k) => { t.classList.remove('on'); if (k === i) { void t.offsetWidth; t.classList.add('on'); } });
    panels.forEach((p, k) => p.classList.toggle('on', k === i)); };
  const stop = () => { clearInterval(iv); clearTimeout(to); };
  tabs.forEach((t, k) => {
    t.addEventListener('click', e => { e.stopPropagation(); root.classList.add('paused'); stop(); show(k); });
    if ('hover' in root.dataset) { t.addEventListener('mouseenter', () => { hover = true; show(k); }); t.addEventListener('mouseleave', () => { hover = false; }); }
  });
  const s = root.closest('.slide');
  const start = wait > 0 ? -1 : 0;
  enterFns.push(x => { if (x !== s) return; root.classList.remove('paused'); stop(); show(start);
    if (RM) { if (once) show(1); else if (start < 0) show(0); root.classList.add('paused'); return; }
    if (once) { to = setTimeout(() => show(1), once); return; }
    to = setTimeout(() => { if (start < 0 && !hover) show(0); iv = setInterval(() => { if (!hover) show((idx + 1) % tabs.length); }, every); }, wait); });
  leaveFns.push(x => { if (x === s) stop(); });
  show(start);
});

/* ---------- scenes: a few seconds that act out the finding, then settle into the finished slide ---------- */
// scene(slide, play, { cover }): play(k) starts everything through k, so leaving the slide stops all of it.
//   k.at(ms, fn)        a timer                    k.an(el, keyframes, options)   an animation (fill both, --ease)
//   k.frame(fn(ms))     every frame until fn returns false             k.box(el)  [x, y, w, h] on the 1920×1080 slide
//   k.entrance()        cover scenes only: play the slide's own entrance, under the scene
//   k.chrome(x)         'dark' | 'light' (the slide colour under the logo and counter) or 'hide'
//   k.end()             done: the slide is left exactly as it looks without the scene
// One scene per slide: with two, neither plays and the slide just shows finished (with a console warning).
// The slide has .scene-on while it plays. [data-late] elements wait for the end, then enter with their own --d.
const EASE = 'cubic-bezier(.16,1,.3,1)', EASE2 = 'cubic-bezier(.7,0,.2,1)';
const scenes = new Map(); let live = null;
function scene(s, play, { cover = false } = {}){
  if (reveal) return console.warn('swoosh: scenes need the kit\u2019s own 1920\u00d71080 stage, so they do not play in a reveal.js deck.');
  if ('scene' in s.dataset) { scenes.delete(s); s.dataset.scene = 'clash'; console.warn(`swoosh: slide ${slides.indexOf(s) + 1} has more than one scene, so none of them plays. Keep one.`); return; }
  scenes.set(s, { play, cover }); s.dataset.scene = '';
}
// finish whatever is moving on a slide: the scene, entrances, lines and counters all jump to their end
function settle(s){
  entering++; s.classList.remove('scene-on');
  if (live) live.end(); else if (!s.classList.contains('in')) begin(s);
  s.getAnimations({ subtree: true }).forEach(a => { if (a.effect.getComputedTiming().endTime !== Infinity) a.finish(); });
  s.querySelectorAll('.count').forEach(el => el._done?.());
}
function playScene(s, sc){
  const T = [], A = [], undo = []; let entered = !sc.cover;
  const me = { stop(){ T.forEach(clearTimeout); A.forEach(a => a.cancel()); undo.forEach(f => f());
    s.classList.remove('scene-on', 'scene-set'); if (chrome) chrome.style.opacity = ''; if (live === me) live = null; } };
  const k = { s,
    at: (ms, f) => { T.push(setTimeout(f, ms)); },
    an: (el, frames, o) => { const a = el.animate(frames, { fill: 'both', easing: EASE, ...o }); A.push(a); return a; },
    frame: f => { const t0 = performance.now(), step = n => { if (live === me && f(Math.max(0, n - t0)) !== false) requestAnimationFrame(step); }; requestAnimationFrame(step); },
    box: el => { let x = 0, y = 0, e = el; while (e && e !== s) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return [x, y, el.offsetWidth, el.offsetHeight]; },
    style: (el, prop, v) => { el.style.setProperty(prop, v); undo.push(() => el.style.removeProperty(prop)); },
    entrance: () => { if (!entered) { entered = true; begin(s, false); } },
    chrome: x => { if (!chrome) return; if (x === 'hide') chrome.style.opacity = 0; else { chrome.style.opacity = ''; chrome.className = x === 'light' ? 'ink' : ''; } },
    end: () => { if (live !== me) return; me.stop(); if (chrome) chrome.className = isLight(s) ? 'ink' : ''; if (!entered) { entered = true; begin(s, false); } runCounters(s, true); runKeys(s, true); } };
  me.end = k.end; live = me; sc.play(k);
}
const mkEl = (cls, txt, tag = 'div') => { const e = document.createElement(tag); e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };

/* .opener: a full-screen chapter number and title, which close into the slide's small heading (its .eyebrow, or data-into="selector") */
document.querySelectorAll('.opener').forEach(o => { const s = o.closest('.slide'), no = o.querySelector('.no'); o.setAttribute('aria-hidden', 'true');
  const fill = no && no.appendChild(mkEl('fill', no.textContent, 'span'));
  const into = o.dataset.into ? s.querySelector(o.dataset.into) : [...s.querySelectorAll('.eyebrow')].find(e => !o.contains(e));
  scene(s, k => { k.chrome('dark');
    if (no) { k.an(no, [{ transform: 'translateY(160px)' }, { transform: 'none' }], { duration: 1500, delay: 100 });
      k.an(fill, [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 1200, delay: 350, easing: EASE2 }); }
    [...o.children].filter(e => e !== no).forEach((e, i) => k.an(e, [{ opacity: 0, transform: 'translateX(-60px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 450 + i * 150 }));
    const [x, y, , h] = into ? k.box(into) : [140, 120, 0, 24], at = `${x + 30}px ${y + h / 2}px`;
    k.at(2300, () => { k.entrance(); k.an(o, [{ clipPath: `circle(2200px at ${at})` }, { clipPath: `circle(0px at ${at})` }], { duration: 900, easing: EASE2 }); });
    k.at(2850, () => k.chrome(isLight(s) ? 'light' : 'dark')); k.at(3250, k.end); }, { cover: true }); });

/* .split[data-full]: the bar fills the whole screen, its parts take their share, then it shrinks into its place */
document.querySelectorAll('.split[data-full]').forEach(bar => { const s = bar.closest('.slide'), parts = [...bar.children], n = parts.length;
  const full = s.appendChild(mkEl('full')); full.setAttribute('aria-hidden', 'true');
  const big = (v, l) => { const d = mkEl('fig'); d.append(mkEl('', v || '', 'b'), mkEl('', l || '', 'span')); return d; };
  const whole = full.appendChild(big(bar.dataset.whole, bar.dataset.wholeLabel));
  // panels from the last part (it is the background) to the first; each is as wide as everything up to its own end
  const panels = parts.map((p, i) => { const e = mkEl('pt p' + (i + 1)); e.appendChild(big(p.dataset.big, p.dataset.label)); full.prepend(e); return e; });
  full.insertBefore(whole, panels[n - 1].nextSibling); // on the last part, under the ones that wipe over it
  scene(s, k => { k.chrome('hide');
    const W = bar.offsetWidth, ends = parts.map(p => (p.offsetLeft + p.offsetWidth) / W), starts = parts.map(p => p.offsetLeft / W); ends[n - 1] = 1;
    const fit = (d, avail) => { const b = d.firstChild; d.style.display = avail < 150 ? 'none' : ''; b.style.fontSize = ''; const f = parseFloat(getComputedStyle(b).fontSize), w = b.offsetWidth; if (w > avail) b.style.fontSize = Math.max(60, f * avail / w) + 'px'; };
    whole.className = 'fig p' + n; fit(whole, 1640);
    panels.forEach((p, i) => { const f = p.firstChild, l = starts[i] * 1920 + (i ? 60 : 140), a = (ends[i] * 1920 - l) - 50; p.style.width = ends[i] * 1920 + 'px'; f.style.left = l + 'px'; f.style.width = a + 'px'; fit(f, a); });
    k.an(whole, [{ opacity: 0, transform: 'translateY(120px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 350 });
    panels.forEach((p, i) => { if (i === n - 1) return k.an(p.firstChild, [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 1600 + (n - 1) * 800 });
      k.an(p, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: `inset(0 0 0 ${starts[i] * 1920}px)` }], { duration: 1100, delay: 1600 + i * 800, easing: EASE2 }); });
    k.an(whole, [{ visibility: 'visible' }, { visibility: 'hidden' }], { duration: 1, delay: 1600 + (n - 1) * 800 + 250 });
    const t = 3100 + (n - 1) * 800;
    k.at(t, () => { k.entrance(); const [x, y, w, h] = k.box(bar), o = { duration: 950, easing: EASE2 };
      k.an(full, [{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: `inset(${y}px ${1920 - x - w}px ${1080 - y - h}px ${x}px round 12px)` }], o);
      panels.forEach((p, i) => { if (i < n - 1) { k.an(p, [{ width: ends[i] * 1920 + 'px', clipPath: `inset(0 0 0 ${starts[i] * 1920}px)` }, { width: x + w * ends[i] + 'px', clipPath: `inset(0 0 0 ${x + w * starts[i]}px)` }], o); }
        k.an(p.firstChild, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 }); }); });
    k.at(t + 750, () => k.chrome(isLight(s) ? 'light' : 'dark'));
    k.at(t + 1000, () => k.an(full, [{ opacity: 1 }, { opacity: 0 }], { duration: 250 })); k.at(t + 1300, k.end); }, { cover: true }); });

/* .crowd: dots (one per data-per things) gather into the .split bars inside it, then sort themselves into the parts */
document.querySelectorAll('.crowd').forEach(cr => { const s = cr.closest('.slide'), per = +(cr.dataset.per || 1), bars = [...cr.querySelectorAll('.split[data-n]')];
  const cv = s.appendChild(mkEl('crowd-cv', undefined, 'canvas')), key = s.appendChild(mkEl('crowd-key', cr.dataset.key || '', 'p')); cv.width = 1920; cv.height = 1080;
  cv.setAttribute('aria-hidden', 'true'); key.setAttribute('aria-hidden', 'true');
  scene(s, k => { const g = cv.getContext('2d'), dots = []; let seed = 7;
    const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const rgb = c => { g.fillStyle = c; const h = g.fillStyle; return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); };
    const tok = (el, name) => getComputedStyle(el).getPropertyValue(name).trim(), GREY = rgb(tok(cr, '--dot-idle'));
    const [cx, cy, cw, ch] = k.box(cr), free = cy + ch + 30 < 800 ? [cy + ch + 30, 920] : [cy, cy + ch]; // the crowd waits in the room below the bars
    bars.forEach(bar => { const [x, y, w, h] = k.box(bar), n = Math.round(+bar.dataset.n / per), rows = 5, cols = Math.ceil(n / rows), r = Math.max(2, Math.min(h / rows, w / cols) * .38);
      const cuts = [...bar.children].map(p => [(p.offsetLeft + p.offsetWidth) / w * n, rgb(tok(p, '--pc'))]), mix = [...Array(n).keys()].sort(() => R() - .5);
      const slot = i => [x + (Math.floor(i / rows) + .5) * w / cols, y + (i % rows + .5) * h / rows];
      for (let i = 0; i < n; i++) dots.push({ a: [cx + 8 + R() * (cw - 16), free[0] + R() * (free[1] - free[0])], b: slot(mix[i]), c: slot(i), to: (cuts.find(c => i < c[0] - .01) || cuts[cuts.length - 1])[1], d: R() * 450, r }); });
    const ez = t => t <= 0 ? 0 : t >= 1 ? 1 : t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    // grey until sorted: a colour only means something once each dot is in its group
    k.frame(t => { g.clearRect(0, 0, 1920, 1080);
      for (const p of dots) { const u = ez((t - 1100 - p.d) / 900), v = ez((t - 2500 - p.d * .6) / 800), dr = (1 - u) * 14;
        const x = p.a[0] + (p.b[0] - p.a[0]) * u + (p.c[0] - p.b[0]) * v + Math.sin(t / 700 + p.d) * dr, y = p.a[1] + (p.b[1] - p.a[1]) * u + (p.c[1] - p.b[1]) * v + Math.cos(t / 800 + p.d) * dr;
        g.globalAlpha = Math.min(1, Math.max(0, (t - 250 - p.d) / 350)) * (t > 3900 ? Math.max(0, 1 - (t - 3900) / 450) : 1);
        g.fillStyle = `rgb(${GREY.map((c, i) => Math.round(c + (p.to[i] - c) * v))})`; g.beginPath(); g.arc(x, y, p.r + (1 - u) * 2.5, 0, 7); g.fill(); }
      return t < 4400; });
    k.an(key, [{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .9 }, { opacity: 0 }], { duration: 3900, delay: 300, easing: 'linear' });
    k.at(3850, () => s.classList.add('scene-set')); k.at(4450, k.end); }); });

/* .lanes: one clock runs along every lane and pauses on the cut-off date, so the room sees who has changed by then.
   <div class="lanes" data-cut="55" data-cut-label="Stocktake"><div class="lane" data-at="78" data-before="Nursery" data-after="On the shelf" data-note="not yet">Last year</div>…
   data-at and data-cut are % of the time axis; motion.js builds the drawing */
document.querySelectorAll('.lanes').forEach(L => { const s = L.closest('.slide'), cut = +L.dataset.cut, lanes = [...L.querySelectorAll('.lane')];
  lanes.forEach(l => { const at = +l.dataset.at, name = mkEl('nm'), tk = mkEl('trk'); name.append(...l.childNodes); l.classList.toggle('near-start', at < 14); l.classList.toggle('near-end', at > 84); l.append(name, tk); l.style.setProperty('--at', at + '%');
    tk.append(mkEl('bf'), mkEl('af'), mkEl('dm'), mkEl('was', l.dataset.before), mkEl('now', l.dataset.after));
    const nt = tk.appendChild(mkEl('nt' + (at > cut ? ' l' : ''), l.dataset.note)); nt.style.setProperty('--cut', cut + '%'); });
  const ax = L.appendChild(mkEl('ax')), cl = ax.appendChild(mkEl('cut')), clk = ax.appendChild(mkEl('clk')); cl.style.left = cut + '%'; cl.append(mkEl('', L.dataset.cutLabel, 'span')); clk.setAttribute('aria-hidden', 'true');
  scene(s, k => { const ST = 900, RUN = 3000, HOLD = 1300, time = x => ST + x / 100 * RUN + (x > cut ? HOLD : 0), total = time(100);
    // keyframes that follow the clock from lane position a to b, holding still while the clock pauses
    const run = (el, f, a, b) => { const K = [[0, a], [time(a), a]]; if (a < cut && b > cut) K.push([time(cut), cut], [time(cut) + HOLD, cut]); K.push([time(b), b], [total, b]);
      k.an(el, K.map(([t, x]) => ({ ...f(x), offset: Math.min(1, t / total) })), { duration: total, easing: 'linear' }); };
    run(clk, x => ({ left: x + '%' }), 0, 100); k.an(clk, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: total });
    k.an(cl, [{ clipPath: 'inset(0 -400px 100% -400px)' }, { clipPath: 'inset(-80px -400px 0 -400px)' }], { duration: 450, delay: time(cut) - 400 });
    lanes.forEach(l => { const q = c => l.querySelector('.' + c), at = +l.dataset.at, t = time(at);
      run(q('bf'), x => ({ clipPath: `inset(-20px ${at ? 100 - x / at * 100 : 0}% -20px 0)` }), 0, at); run(q('af'), x => ({ clipPath: `inset(-20px ${at < 100 ? 100 - (x - at) / (100 - at) * 100 : 0}% -20px 0)` }), at, 100);
      k.an(q('dm'), [{ transform: 'rotate(45deg) scale(0)' }, { transform: 'rotate(45deg) scale(1.7)' }, { transform: 'rotate(45deg) scale(1)' }], { duration: 500, delay: t - 100 });
      k.an(q('now'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 450, delay: t });
      k.an(q('nt'), [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.25)', offset: .3 }, { opacity: 1, transform: 'scale(1.25)', offset: .8 }, { opacity: 1, transform: 'none' }], { duration: HOLD, delay: time(cut) + 50 }); });
    k.at(total + 400, k.end); }); });

/* [data-stage] on a row: each child takes the middle of the slide in turn, then goes to its place. Last child first
   (the story builds to the first); data-stage="forward" starts from the first */
document.querySelectorAll('[data-stage]').forEach(row => scene(row.closest('.slide'), k => { const c = [...row.children], order = row.dataset.stage === 'forward' ? c : [...c].reverse(), STEP = 1200;
  order.forEach((e, o) => { const [x, y, w, h] = k.box(e), t = 900 + o * STEP, top = k.box(row)[1], sc = Math.min(1.38, (960 - top) / h, 1640 / w), dx = 960 - x - w / 2, dy = top + h * sc / 2 - y - h / 2, mid = `translate(${dx}px,${dy}px) scale(${sc})`;
    k.style(e, '--pd', (t + 250) / 1000 + 's'); k.style(e, 'z-index', 10 + o);
    k.an(e, [{ opacity: 0, transform: `translate(${dx}px,${dy + 260}px) scale(${sc * .87})`, easing: EASE }, { opacity: 1, transform: mid, offset: .32, easing: 'linear' }, { opacity: 1, transform: mid, offset: .68, easing: EASE2 }, { opacity: 1, transform: 'none' }], { duration: 1350, delay: t, easing: 'linear' }); });
  k.at(900 + (c.length - 1) * STEP + 1400, k.end); }));

/* .people: <div class="people" data-n="17" data-of="100"></div> draws the crowd; data-n of them light up one by one, from the bottom row */
document.querySelectorAll('.people').forEach(p => { const of = +(p.dataset.of || 100), n = +p.dataset.n, rows = Math.ceil(of / 10); let o = '';
  for (let i = 0; i < of; i++) { const x = i % 10 * 30 + 14, y = (rows - 1 - Math.floor(i / 10)) * 24 + 7, c = i + 1 <= n ? 'on' : i < n ? 'on part' : '';
    o += `<g class="${c}" style="--i:${i}"><circle cx="${x}" cy="${y}" r="4.6"/><path d="M${x - 6.4} ${y + 14}v-3.6a6.4 5.6 0 0 1 12.8 0v3.6z"/></g>`; }
  p.innerHTML = `<svg viewBox="0 0 298 ${rows * 24}" role="img" aria-label="${n} in ${of}">${o}</svg>`; });

/* .nudge: a soft ring on a control nobody has pressed yet; the first click ends it */
document.querySelectorAll('.nudge').forEach(b => b.addEventListener('click', () => b.classList.remove('nudge')));

/* ---------- enter / go ---------- */
let entering = 0;
const begin = (s, late) => { s.classList.add('in'); runCounters(s, late); runDraw(s); runKeys(s, late); enterFns.forEach(f => f(s)); };
// a scene plays when you arrive forwards or press R, never on the way back and never under reduced motion
function enter(s, dir){
  live?.stop();
  const my = ++entering, sc = !RM && dir !== 'back' && scenes.get(s);
  slides.forEach(x => x.classList.remove('scene-on'));
  s.classList.remove('in'); s.classList.toggle('scene-on', !!sc); void s.offsetWidth;
  requestAnimationFrame(() => requestAnimationFrame(() => { if (my !== entering) return; // already moved on
    if (!sc) return begin(s);
    if (!sc.cover) begin(s, false);
    playScene(s, sc); }));
}
// replay: snap the slide's contents back to their start state with transitions off (otherwise they would
// transition back out and in again within two frames, and barely move), then play the entrance again
function replay(s){
  s.classList.add('noanim'); s.classList.remove('in'); void s.offsetWidth; s.classList.remove('noanim'); enter(s);
}
function go(n, dir){
  if (n < 0 || n >= slides.length || n === cur) return;
  const prev = slides[cur], next = slides[n];
  if (live) settle(prev); // leaving mid-scene: the finished slide is what sinks away, not an empty one
  dir = dir || (n > cur ? 'fwd' : 'back');
  if (prev) { prev.classList.remove('active', 'fwd', 'back', 'wipe'); prev.classList.add('leaving', dir); leaveFns.forEach(f => f(prev));
    setTimeout(() => { if (!prev.classList.contains('active')) prev.classList.remove('leaving', 'fwd', 'back', 'in'); }, 1000); }
  next.classList.remove('leaving', 'fwd', 'back', 'wipe');
  next.classList.add('active', (dir === 'fwd' && next.hasAttribute('data-wipe')) ? 'wipe' : dir);
  cur = n;
  if (chrome) chrome.className = isLight(next) ? 'ink' : '';
  if (secEl) secEl.textContent = next.dataset.section || '';
  if (cntEl) cntEl.textContent = String(n + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
  if (fill) fill.style.width = (slides.length > 1 ? n / (slides.length - 1) * 100 : 100) + '%';
  try { history.replaceState(null, '', '#' + (n + 1)); } catch (e) {}
  enter(next, dir);
}
const next = () => go(cur + 1, 'fwd'), prev = () => go(cur - 1, 'back');

/* ---------- host mode: play each slide's entrance when reveal.js shows it ---------- */
// With reduced motion or in reveal's print view nothing is wired up and .kit-on is never set, so host.css hides nothing.
if (reveal) {
  slides.forEach(s => s.classList.add('slide')); // charts.js finds a chart's slide by this class
  window.__deck = { onEnter: (s, f) => enterFns.push(x => { if (x === s) f(s); }), onLeave: (s, f) => leaveFns.push(x => { if (x === s) f(s); }) };
  if (RM || PRINT) return;
  reveal.classList.add('kit-on');
  // reveal centres a slide by its scroll height, and measures it again whenever the page loads or the window is resized. Elements
  // still pushed down for their entrance would count, and the slide would sit too high. So a slide always reports its finished
  // height: its own box, which ignores movement, plus whatever stuck out of that box when it was last measured finished
  const tall = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollHeight').get, over = new Map();
  const rest = s => { s.classList.add('noanim'); s.classList.remove('in'); void s.offsetWidth; s.classList.remove('noanim'); }; // the start state, at once
  // this deck: only the slides whose entrance starts lower need it; the others are left to reveal (fit text is sized late)
  slides.filter(s => s.querySelector('.a[data-a=up]')).forEach(s => Object.defineProperty(s, 'scrollHeight', { configurable: true, get(){
    if (!s.classList.contains('in')) { s.classList.add('noanim', 'in'); over.set(s, tall.call(s) - s.offsetHeight); rest(s); }
    return s.offsetHeight + (over.get(s) || 0);
  } }));
  let shown = null;
  const show = s => {
    if (!s || s === shown) return;
    const prev = shown, my = ++entering; shown = s;
    if (prev) { leaveFns.forEach(f => f(prev)); setTimeout(() => { if (prev !== shown) prev.classList.remove('in'); }, 1000); }
    rest(s); void s.scrollHeight;
    requestAnimationFrame(() => requestAnimationFrame(() => { if (my === entering) begin(s); }));
  };
  // reveal marks the current slide, and the vertical stack around it, with .present
  const current = () => slides.find(s => s.classList.contains('present') && !s.parentElement.matches('section:not(.present)'));
  reveal.addEventListener('ready', e => show(e.currentSlide));
  reveal.addEventListener('slidechanged', e => show(e.currentSlide));
  if (reveal.classList.contains('ready')) show(current());
  addEventListener('beforeprint', () => shown?.querySelectorAll('.count').forEach(el => el._done?.()));
  return;
}

/* ---------- input: one gesture = one slide ---------- */
addEventListener('keydown', e => {
  if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  // Space and Enter on a button or link you've tabbed to press it and don't also move the deck (a mouse click gives
  // the focus back to the deck, below, so a presenter who clicked a button can still press Space to go on)
  if ((e.key === ' ' || e.key === 'Enter') && e.target?.closest?.('button,a[href],[role="button"]')) return;
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); next(); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); prev(); }
  else if (e.key === 'Home') go(0); else if (e.key === 'End') go(slides.length - 1);
  else if (e.key.toLowerCase() === 'f') { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.(); }
  else if (e.key.toLowerCase() === 'r') replay(slides[cur]); // replay this slide's entrance
  else if (e.key.toLowerCase() === 't' && flipMode && !e.metaKey && !e.ctrlKey) flipMode(); // light / dark
});
// wheel / trackpad: events less than 300 ms apart are one gesture (momentum included) and move at most one slide
let lastWheel = 0, used = false;
addEventListener('wheel', e => {
  e.preventDefault();
  const now = performance.now(); if (now - lastWheel > 300) used = false; lastWheel = now;
  if (used) return;
  const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
  const d = (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * unit;
  if (Math.abs(d) < 4) return;
  used = true; d > 0 ? next() : prev();
}, { passive: false });
// touch: a 50 px swipe, either axis, moves one slide
let t0 = null;
addEventListener('touchstart', e => { t0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
addEventListener('touchmove', e => { e.preventDefault(); }, { passive: false });
addEventListener('touchend', e => { if (!t0) return; const t = e.changedTouches[0], dx = t.clientX - t0[0], dy = t.clientY - t0[1]; t0 = null;
  const d = Math.abs(dx) > Math.abs(dy) ? dx : dy; if (Math.abs(d) > 50) (d < 0 ? next : prev)(); });
// a mouse click on any button leaves no focus behind (detail > 0 means a real click, not Enter or Space)
addEventListener('click', e => { if (e.detail > 0) e.target.closest?.('button,[role="button"]')?.blur(); }, true);
document.getElementById('bnext')?.addEventListener('click', next);
document.getElementById('bprev')?.addEventListener('click', prev);
addEventListener('hashchange', () => { const n = (parseInt(location.hash.slice(1)) || 1) - 1; if (n !== cur) go(Math.max(0, Math.min(slides.length - 1, n))); });

// printing catches the slide finished, whatever was still moving
addEventListener('beforeprint', () => { if (slides[cur]) settle(slides[cur]); });

window.__deck = { go: i => go(i), cur: () => cur, next, prev, scene, replay: () => replay(slides[cur]),
  onEnter: (s, f) => enterFns.push(x => { if (x === s) f(s); }), onLeave: (s, f) => leaveFns.push(x => { if (x === s) f(s); }) };
const start = Math.max(0, Math.min(slides.length - 1, (parseInt(location.hash.slice(1)) || 1) - 1));
let started = false; const boot = () => { if (!started) { started = true; go(start, 'fwd'); } };
// wait for the whole page, so scripts after this one can register their scenes before the first slide plays
const dom = document.readyState === 'loading' ? new Promise(r => addEventListener('DOMContentLoaded', r)) : Promise.resolve();
Promise.all([dom, document.fonts?.ready]).then(boot); dom.then(() => setTimeout(boot, 1500));
})();
