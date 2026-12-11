/* swoosh-that-deck · motion.js
   Stage scaling, slide transitions, one-gesture-one-slide navigation, and the JS-driven motions:
   kinetic type split, count-ups, self-drawing SVG lines, travelling dots, staggers, auto-cycling sets.
   Also the pixel mascot drawings and, for themes with modes (cream), the light / dark switch on T.
   API: window.__deck = { go(i), cur(), next(), prev(), onEnter(slideEl, fn), onLeave(slideEl, fn) } */
(() => {
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const stage = document.getElementById('stage');
const slides = [...document.querySelectorAll('.slide')];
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
addEventListener('resize', fit); fit();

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
      if (n.matches('.hl,.hlbox,.nosplit,.count,.pp')) {
        const w = document.createElement('span'); w.className = 'w'; const c = document.createElement('span'); c.className = 'c'; c.style.setProperty('--i', i); i += 4;
        n.replaceWith(w); c.appendChild(n); w.appendChild(c);
      } else walk(n);
    }
  });
  walk(el);
});

/* ---------- count-up: <span class="count" data-to="1250" data-dec="0" data-pre="£" data-suf="k" data-sep> ---------- */
function runCounters(s){
  s.querySelectorAll('.count').forEach(el => {
    const to = parseFloat(el.dataset.to), dec = +(el.dataset.dec || 0), pre = el.dataset.pre || '', suf = el.dataset.suf || '', sep = 'sep' in el.dataset;
    const fmt = v => pre + (sep ? Math.round(v).toLocaleString('en-US') : v.toFixed(dec)) + suf;
    clearTimeout(el._t);
    if (RM) { el.textContent = fmt(to); return; }
    const host = el.closest('.a,[style*="--d"]');
    const delay = host ? (parseFloat(getComputedStyle(host).getPropertyValue('--d')) || 0) * 1000 : 0;
    const dur = +(el.dataset.dur || 1800); let t0 = null;
    el.textContent = fmt(0);
    const tick = t => { if (!t0) t0 = t; const k = Math.min(1, (t - t0) / dur); el.textContent = fmt(to * (1 - Math.pow(1 - k, 4)));
      if (k < 1 && s.classList.contains('in')) requestAnimationFrame(tick); else el.textContent = fmt(to); };
    el._t = setTimeout(() => requestAnimationFrame(tick), delay + 200);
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
if (!RM) document.querySelectorAll('path[data-dot]').forEach((p, i) => {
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
  const every = +(root.dataset.every || 5000), wait = +(root.dataset.wait || 0);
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
    if (RM) { if (start < 0) show(0); root.classList.add('paused'); return; }
    to = setTimeout(() => { if (start < 0 && !hover) show(0); iv = setInterval(() => { if (!hover) show((idx + 1) % tabs.length); }, every); }, wait); });
  leaveFns.push(x => { if (x === s) stop(); });
  show(start);
});

/* ---------- enter / go ---------- */
function enter(s){
  s.classList.remove('in'); void s.offsetWidth;
  requestAnimationFrame(() => requestAnimationFrame(() => { s.classList.add('in'); runCounters(s); runDraw(s); enterFns.forEach(f => f(s)); }));
}
// replay: snap the slide's contents back to their start state with transitions off (otherwise they would
// transition back out and in again within two frames, and barely move), then play the entrance again
function replay(s){
  s.classList.add('noanim'); s.classList.remove('in'); void s.offsetWidth; s.classList.remove('noanim'); enter(s);
}
function go(n, dir){
  if (n < 0 || n >= slides.length || n === cur) return;
  const prev = slides[cur], next = slides[n];
  dir = dir || (n > cur ? 'fwd' : 'back');
  if (prev) { prev.classList.remove('active', 'fwd', 'back', 'wipe'); prev.classList.add('leaving', dir); leaveFns.forEach(f => f(prev));
    setTimeout(() => { if (!prev.classList.contains('active')) prev.classList.remove('leaving', 'fwd', 'back', 'in'); }, 1000); }
  next.classList.remove('leaving', 'fwd', 'back', 'wipe');
  next.classList.add('active', (dir === 'fwd' && next.hasAttribute('data-wipe')) ? 'wipe' : dir);
  cur = n; enter(next);
  if (chrome) chrome.className = isLight(next) ? 'ink' : '';
  if (secEl) secEl.textContent = next.dataset.section || '';
  if (cntEl) cntEl.textContent = String(n + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
  if (fill) fill.style.width = (slides.length > 1 ? n / (slides.length - 1) * 100 : 100) + '%';
  try { history.replaceState(null, '', '#' + (n + 1)); } catch (e) {}
}
const next = () => go(cur + 1, 'fwd'), prev = () => go(cur - 1, 'back');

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

window.__deck = { go: i => go(i), cur: () => cur, next, prev,
  onEnter: (s, f) => enterFns.push(x => { if (x === s) f(s); }), onLeave: (s, f) => leaveFns.push(x => { if (x === s) f(s); }) };
const start = Math.max(0, Math.min(slides.length - 1, (parseInt(location.hash.slice(1)) || 1) - 1));
let started = false; const boot = () => { if (!started) { started = true; go(start, 'fwd'); } };
(document.fonts?.ready || Promise.resolve()).then(boot); setTimeout(boot, 1500);
})();
