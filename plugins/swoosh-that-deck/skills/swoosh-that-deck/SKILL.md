---
name: swoosh-that-deck
version: "1.0.0"
description: >-
  Motion kit for animated HTML slide decks: slide changes that swoosh in, letters that rise,
  highlights that sweep, numbers that count up, lines that draw themselves with travelling dots,
  auto-cycling tabs and accordions, quiet looping decorations, and one gesture = one slide.
  Three themes (ember, neon, mono), one-file bundling, and checks that can fail. Use to build an
  HTML deck with motion or add these motions to one. PowerPoint is not covered; one captioned
  explainer animation inside a slide is wiggle-that-diagram.
metadata:
  short-description: Motion for HTML slide decks
---

# swoosh-that-deck

A motion kit for HTML slide decks. The motions that make a deck feel produced (slides that swoosh in, letters
that rise, numbers that count up, lines that draw themselves) are classes and attributes you put on plain HTML.
Colours are role tokens, so one attribute switches the theme.

**What this skill owns:** how things move. If you also use a skill for slide copy or layout, let it plan the
slides and build them on this kit. Keep cards opaque and the accent colour small (under ~5% of a slide).

## Start a deck

`<skill>` below is this skill's folder (e.g. `~/.claude/skills/swoosh-that-deck`).

```bash
python3 <skill>/tools/deck.py new <folder> [--theme ember|neon|mono]
```
This writes `<folder>/deck.html` (a 13-slide demo, a made-up plant shop's year, that uses every motion — edit or
delete slides) and `<folder>/kit/` (motion.css, motion.js). Write slides in `deck.html`; never edit the kit per deck.

Deliver as **one file** (decks get forwarded):
```bash
python3 <skill>/tools/deck.py bundle <folder>/deck.html
```
→ `deck.single.html` with CSS, JS and every local image (including CSS `url(...)`) inlined as base64. It
lists anything it could not inline. Fonts still load from Google Fonts.

## Themes — `<body data-theme="…">`

| | `ember` (default) | `neon` | `mono` |
|---|---|---|---|
| Colours | warm charcoal `#14110f`, card `#1e1916`, terracotta `#d96a5b`, sand, rose `#ff245b` as progress tip only | navy `#060A14`, green `#1FD17A`, yellow `#FFD23F`, cream | black, charcoal `#1E1E1E`, white, violet `#7C5CFF` |
| Big titles | Inter Tight 800 | Inter Tight 800 | Helvetica Neue **Light 300** |
| Accent words (`<em>`) | Instrument Serif italic, terracotta | Instrument Serif italic, green | violet, same font |
| `.hlbox` | `#b84f42` block wipes in behind the words | green block | violet words + underline sweep (the accent is never a fill) |
| Glow | none — depth from surface steps | glows on dots, hub, rails | glows on dots, hub, rails |
| Chrome | wordmark top-left, section top-right, counter + progress bottom | same as ember | wordmark bottom-left, section top-left, counter top-right |

The wordmark is `<div id="wordmark">Name<span>subtitle</span></div>`; put an `<img>` of your logo inside it
instead if you have one (`deck.py bundle` inlines it). `mono` rules: the accent on 1–3 words per slide only, never
a background; dark slides for cover, dividers and close. For your own brand, copy a `[data-theme=…]` token block
in `motion.css`, rename it, and change the tokens only.

## Slide shell

```html
<section class="slide t-dark grid-bg" data-section="02 · How we work" data-wipe> … </section>
```
- Background: `t-hero` (cover/chapter/close; mesh-ready), `t-dark`, `t-dark2`, `t-light`, `t-white`. Add `grid-bg` for the faded blueprint grid.
- `data-section` fills the chrome label. `data-wipe` = iris opens from the centre when arriving forwards (use on chapter dividers and the close).
- The stage is a fixed 1920×1080 canvas scaled to the window: position with px freely; slide padding is 120px 140px.

## Motion catalogue

Delays: put `style="--d:.6s"` on the element. Everything plays when the slide becomes active (it gets `.in`).

**Slide transitions (automatic)**
| Motion | What it looks like | Timing |
|---|---|---|
| forward | new slide's clip rises from the bottom edge; old slide sinks: moves up 9%, shrinks to .94, dims to 55% | 1s, ease `.7,0,.2,1` |
| back | mirror image (drops from the top) | 1s |
| `data-wipe` | circle iris opens from 50% 55% | 1.2s |

**Entrances** — `class="a" data-a="…"`
| `data-a` | What | Use for |
|---|---|---|
| `up` | rises 70px + fades | default for text, cards, stats |
| `down` / `left` / `right` | slides 60–90px in | side panels, diagram nodes (`left` for sources, `right` for outputs) |
| `scale` | grows from .82 | hubs, frames, screenshots |
| `pop` | springs from .4 with overshoot | people, icons, badges |
| `mask` | wipes in left→right (clip) | single-line titles, agenda items |
| `maskup` | wipes in bottom→top | images, tall blocks |
| `blur` | sharpens from 24px blur, settles from 1.08 | background photos |
| `fade` | opacity only | marquees, ambient layers |

**Type**
| Class | What |
|---|---|
| `.kt` | splits into letters; each rises out of a mask with a 6° tilt, 22ms apart. Headlines up to ~3 lines |
| `.kt.words` | same, word by word, 70ms apart. Long statements |
| `.hlbox` (`--d`) | highlight block wipes in behind the words (mono: underline sweep). Inside `.kt` it moves as one word |
| `.hl` | marker stroke sweeps under the words |
| `<em>` | accent word (colour/serif per theme) |

**Numbers and lines (motion.js)**
| Markup | What |
|---|---|
| `<span class="count" data-to="98.5" data-dec="1" data-pre="£" data-suf="%" data-sep>` | counts up from 0 over 1.8s, ease-out (quartic); starts after the parent's `--d` |
| `<path class="draw" style="--d:1s">` (also `line`, `polyline`) | line draws itself over 1.8s |
| `<path class="draw" data-dot>` / `data-dot="var(--accent-2)"` | + a glowing dot loops along it forever (2.2s), appearing 1s after the line starts |
| `data-stagger="1.6,0.15"` on a parent | sets `--d` on each child: 1.6s, 1.75s, 1.9s… |

**Components with built-in motion**
| Class | What |
|---|---|
| `.mesh` (4 `<i>`) + `.grain` | blurred colour blobs drifting (18–26s loops) under film grain — hero/chapter/close |
| `.pills` (4 `<span>`) | gradient capsules breathing up and down, offset phases |
| `.pix` grid of `<i>` (`.o` `.p` `.e`) | pixel squares spring in one by one |
| `.secnum` + `<span class="fill">` | huge outlined chapter number fills from the bottom |
| `.rail` with `<b></b><i></i>` | progress bar grows left→right while a glowing dot rides its tip (2.2s) |
| `.tl` list | vertical timeline: line draws down, each node flashes as it lights, the last keeps glowing |
| `.bars` rows (`.bx` bar, `.rg` hatched range, `.v` value) | bars grow, range extends .3s later, value fades in; hover glows |
| `.tiles` of `<i>` (`.on` `.mid` `.hot`) | calendar / matrix tiles spring in with a stagger |
| `.hub` + `.orb` | glowing hub with two counter-rotating orbit rings and a breathing core |
| `.node` | glassy box for diagram sources/outputs |
| `.marquee` (+ `.rev`) > `.track` | endless chip ribbon; duplicate the chips once inside the track |
| `.ostack` | column of outlined words scrolling up forever, every 4th filled (close). `.ostack.tilt > .colw` = rotated, waving variant |
| `.live` | pulsing "live" dot |
| `<path class="flowdash">` | dashed line whose dashes march along it forever (1.4s loop) — "data is flowing" |
| `.lift` | card lifts 8px with an accent shadow on hover |
| `.drift` | slow float for screenshots |

**Auto-cycling sets** — `data-cycle data-every="5000"` on a container holding `[data-tab]` items and,
optionally, `[data-panel]` items (matched by order). The active tab gets `.on` and a progress underline timed to
`data-every`; click pauses. `data-wait="2600"` = start with nothing selected, begin after 2.6s.
`data-hover` = hovering a tab selects it. `.nobar` hides the underline.
- `.accord` — accordion: active column widens 1→3.2, its `.bd` rises in after .35s (the "Recurring reports" slide)
- `.seltabs` + `.panels` — vertical selector, panels cross-fade and rise 14px (dashboards gallery)
- `.spot` — highlight one of many: the others dim to 42%, `path[data-panel]` lines glow (agenda)

## Choreography — the rhythm that makes it feel produced

1. **One order per slide:** eyebrow (0–.2s) → headline `.kt` (.15–.35s) → supporting line `up` (.5–1.2s) → main
   visual (.6–1.6s) → details staggered .08–.2s apart → ambient loops last (dots, pulses).
2. **Every slide finishes its entrance by ~3s.** Past that, the audience is waiting.
3. **Two easings only:** `--ease` (.16,1,.3,1 — fast out, long settle) for movement, `--ease2` (.7,0,.2,1 —
   slow-fast-slow) for wipes, rails and drawing; `--spring` only for pops.
4. **Loops are quiet and slow** (5–26s), and only on hero, chapter, close and diagrams — never on dense content.
5. **One hero motion per slide.** A slide with counters doesn't also need a marquee.

## Engine (motion.js) — what not to break

- **One gesture = one slide:** wheel events less than 300ms apart are one gesture and move at
  most one slide; a 50px swipe moves one; arrows, PageUp/Down, Space, Enter, Home/End; `F` fullscreen; `R`
  replays the current slide's entrance. Do not reintroduce a time lockout or free scroll.
- `window.__deck = {go(i), cur(), next(), prev(), onEnter(slide, fn), onLeave(slide, fn)}` — use `onEnter` for
  any custom slide script (dashboards, calculators) so it restarts on each visit and stops on leave.
- Reduced motion: CSS collapses transitions; JS shows final counter values, skips line drawing and travelling
  dots, and stops auto-cycling.
- Never put an inline `opacity` on an element with class `a` — it overrides the fade (use an rgba colour).
- Class names in the kit are global: check a new deck class does not collide with one in `motion.css`
  (`grep -n '^\.<name>' kit/motion.css`). (`.acc` once collided and pushed a slide's content 640px down.)

## Check before sending

```bash
cd <folder>
uv run --quiet --with playwright python3 -I <skill>/tools/check_deck.py deck.single.html
uv run --quiet --with playwright --with pillow python3 -I <skill>/tools/film.py deck.single.html frames 1,2,3 0.15,0.5,1.0,2.0,3.5
```
- `check_deck.py`: wheel bursts, mouse notch, keys and swipes each move exactly one slide; reduced-motion viewers
  see every element with final values. Run it 3 times (timing-based).
- Window size: the checks run at 1920×1080. Also open the deck in a smaller window (e.g. 1280×800): the stage must sit
  centred with even black bars. (CSS grid centring pushes the stage right and down once the window is smaller
  than the stage, so `fit()` centres by hand; keep it that way.)
- `film.py`: one strip of 5 frames per listed slide in `frames/` — look at each strip; a check that passes does
  not prove the slide looks right. Check one dark and one light slide per theme.
- Windows: Helvetica Neue falls back to Arial, which has no Light weight, so `mono` titles show as Regular there.
  If a Windows audience matters, load a light web font (e.g. Inter 300) and set `--sans` on `[data-theme="mono"]`.
- Decks for other people: plain language, no internal jargon; send the bundled single file.

## Recipes (not in the kit — build per deck with `__deck.onEnter`)
- **Agenda that docks into a side menu:** the agenda rail's icons morph (left/top/width/height transitions,
  .9s `--ease2`) into a small floating menu button top-left on later slides; hovering an icon shows a cream tooltip.
- **Live dashboard mock:** an SVG chart card with tabs (`data-cycle`), where each panel's bars `scaleX` in,
  line paths draw, points pop with `--spring`, and annotations rise 10px — all via `el.animate()` in `onEnter`.
- **Hover-to-expand card:** on hover a white card rises (16px, scale .97→1) over the grid with a small animated chart.
- **Dot that travels between nodes:** a career-path / journey diagram where one glowing dot moves (left/top
  transitions, 1s `--ease2`) to whichever node is selected, the node scales to 1.12 and earlier nodes turn accent.
- **Word cloud pop-in:** words positioned absolutely, each springing from scale .3 with its own `--d`; hover
  scales a word to 1.15.
- **Gallery image swap:** the incoming image fades in while settling from scale 1.03 to 1 (1.2s `--ease`).
- **Pricing calculator:** range input with a filled track (`--p`), segmented buttons, and output tiles whose bars
  animate `width` .5s.
