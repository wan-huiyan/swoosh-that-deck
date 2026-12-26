---
name: swoosh-that-deck
version: "2.0.1"
description: >-
  Motion for HTML slide decks, chosen by what each slide has to say: a number counts up, a process
  draws itself, a flow gets dots travelling along it, the key phrase gets a highlight, slides swoosh
  in, letters rise, and one gesture moves one slide. For the two or three slides that carry the finding,
  a scene acts it out first: a crowd sorts itself into bars, a figure fills the screen and shrinks into
  its chart. You design the slides; this adds the motion
  (classes and attributes on plain HTML) with choreography rules, reduced motion, one-file bundling
  and checks that can fail. Slides sit on the kit's own 1920×1080 stage. Six themes: three soft ones (scrapbook, the default; quest; cream) with a light /
  dark switch, a pixel mascot that says a slide's point, a buddy with moods and clothes that walks the progress bar and a tab icon each, and three plain ones. Use to build an HTML deck with motion, or to add motion to one that can move onto that stage. Not for an existing reveal.js talk (Claude without this skill did better there). PowerPoint is
  not covered; one captioned explainer animation inside a slide is wiggle-that-diagram.
metadata:
  short-description: Motion for HTML slide decks
---

# swoosh-that-deck

Motion for HTML slide decks. The words and pictures are yours, and so is the layout, on a fixed 1920×1080 stage that
scales to the window. This skill adds
the motion that makes a deck feel produced, as classes and attributes on plain HTML, and the rules for using it
so that every movement carries a point and nothing moves just to move.

**Not a template.** Don't start from the catalogue deck and swap its words. Design each slide for its content
first, then pick motion for it with the table below. The catalogue (`kit/catalogue.html`) exists to watch every
motion working and copy the markup, the way you'd flip through a swatch book.

## Pick the motion by what the slide says

| The slide's point is… | Motion | Markup |
|---|---|---|
| one number ("1,240 plants", "+4.5%") | it counts up from zero, keeping its sign, unit and separators | `<span class="count" data-to="1240" data-sep>` |
| the one number to read in a table or chart full of them | it shows in the accent; after the bars and counts land it grows, flashes and settles, so the eye lands on it last | `<span class="keynum">22.7%</span>` |
| a figure that moved ("31.5% last year, 46% now") | it counts from the old value to the new one | `<span class="count" data-from="31.5" data-to="46">` |
| "17 in every 100 people" | 100 small figures, 17 of them light up one by one | `<div class="people" data-n="17">` |
| "the fair comparison is this one" | a switch starts on the misleading view and moves to the fair one by itself, once | `data-cycle data-once="3"` with `.seg` and `.panels` |
| one phrase that matters most | a highlight wipes in behind it, or a marker sweeps under it | `class="hlbox"` / `class="hl"` with a `--d` after the headline |
| a headline the room should read first | letters (or words, for long lines) rise out of a mask | `class="kt"` / `class="kt words"` |
| things flowing from A to B | the lines draw themselves, then dots keep travelling along them | `<path class="draw" data-dot>`; `class="flowdash"` for a marching dash |
| a sequence of steps or dates | a rail grows left to right; timeline nodes light one by one | `.rail`, `.tl` with `data-stagger` |
| comparing sizes or durations | bars grow from zero, a hatched range extends after | `.bars` rows |
| a set of equal items | they rise in one after another, left to right | `class="a" data-a="up"` + `data-stagger="1.6,0.15"` on the row |
| several options, one at a time | an accordion, tabs with a timer underline, or a highlight walking a list | `data-cycle data-every="5000"` |
| a new chapter | an iris opens from the centre; a big outlined number fills from the bottom | `data-wipe` on the slide, `.secnum` |
| a dense table or a lot of text | almost nothing: one fade-in for the block, and the row under the mouse lights up | `class="a" data-a="fade"`; `data-rowlight` on the rows |
| one plain-spoken line, the slide's point in a few words | the pixel mascot springs up and a speech bubble rises after | `<div class="says"><svg class="mascot"><use href="#m-happy"/></svg><div class="bubble">…</div></div>` |
| "this one is bigger", in a chart | each number rides the end of its bar and counts in step with it | `data-ride` (see "Chart motions") |
| "it got there sooner" | a dot rides the tip of each line as it draws, so the room sees when they part | `<path class="draw" data-tip>` |
| "34 of 100, against 12" | two blocks of 100 light up side by side | `.hundred data-n="34"`, twice |
| how far apart two values are | the second dot slides out from the first, its number counting from one to the other | `data-gap` |
| a table read stage by stage, or a total from its parts | the cells pop in column by column; the parts spring in, then the sum counts up | `data-fill`, `data-build` |
| many things that fall into a few groups | the names arrive as one mixed crowd, then fly to their groups | `data-sort` (see "More tricks") |
| "8x faster" | two bars race; one finishes 8 times sooner | `.race data-times="8"` |
| the same journey across several slides | one dot carries on along the same line | `svg.journey data-stops data-at` |
| a choice along a scale | a dot the presenter drags; the matching card stays lit | `.pick` |
| a headline about something you can picture | a tiny drawing in a pill rides inside the headline and rises with its word | `<span class="pp"><svg>…</svg></span>` inside the `.kt` |

**The two or three slides that carry the finding can get a scene**: a few seconds that act it out before the slide
settles. See "Scenes" below.

If a slide's point isn't in the table, the default is a plain rise (`data-a="up"`) in reading order. One hero
motion per slide; the rest is the quiet entrance (see Choreography).

**Want a cute object on the slide, not only motion?** A stamp on a decision, a sticky note, torn paper for a quote, a character holding the
number, a jar that fills: this kit has none of them. Look in the gallery of its companion skill `inspire-that-deck`
(https://wan-huiyan.github.io/cutify-this/plugins/inspire-that-deck/skills/inspire-that-deck/examples/gallery.html; install:
`/plugin marketplace add wan-huiyan/cutify-this`, `/plugin install inspire-that-deck@wan-huiyan-cutify-this`). Three things to know:
- Wrap the piece and scope its CSS to the wrapper (`.piece{ … }`). The kit has its own `.card`, which cuts off anything hanging over its edge, and
  its own `.fill`.
- Start the piece's entrance when its slide has the class `in`, and stop it when the class goes, so going back replays it.
- A `.count` inside a piece works, but give it `font-size:inherit`. The piece is that slide's hero motion: add no second one.
Worked example with five pieces: https://wan-huiyan.github.io/cutify-this/site/slides/bake-sale.html

## Add the kit to a deck

`<skill>` below is this skill's folder (e.g. `~/.claude/skills/swoosh-that-deck`).

```bash
python3 <skill>/tools/deck.py new <folder> [--theme scrapbook|quest|cream|ember|neon|mono]  # a blank two-slide deck + kit/
python3 <skill>/tools/deck.py catalogue <folder> [--theme scrapbook|quest|cream|ember|neon|mono]  # every motion working, to copy from
```
`new` writes `<folder>/deck.html` (a cover and one empty slide, with the stage, chrome and script wired up) and
`<folder>/kit/` (motion, tricks and films). Build your slides in `deck.html`; never edit the kit per deck.

**An existing reveal.js talk, the user's own or somebody else's:** don't use this kit, and don't move the talk onto the stage. In a blind test, a small block of plain CSS
or script did better than this kit ([the test](https://github.com/wan-huiyan/swoosh-that-deck/tree/main/proof/beside-plain-claude)). Tell the person that, then write that block. Leave the words, the
layout, the theme and the keys alone, and respect reduced motion and print. What the better decks did (this list has not been tested in turn):

- **Give motion only to the slides a movement can act out**: an order, a direction, a size. Leave the others still, and what already moves too.
- **Don't hide an arrow or a picture that is already there.** Nudge it the way it points and let it come back.
- **Look for slides that name a movement**, and let the named thing perform it: on a list of transitions, "Fade" fades and "Zoom" zooms.
- **Text about size starts clearly small**, a fifth to a third of its size, and grows.
- **Look at the frames in the middle**, not only the last one: items that arrive out of order can run over each other.

**Any other existing HTML deck:** the kit needs each slide as `<section class="slide …">` inside
`<div id="viewport"><div id="stage">`, drawn on a fixed 1920×1080 stage (absolute px are fine), plus the
`#chrome` block and `<script src="kit/motion.js">` at the end; copy those from `kit/shell.html`. A deck built as a
scrolling web page has to be moved onto the stage first.

Deliver as **one file** (decks get forwarded):
```bash
python3 <skill>/tools/deck.py bundle <folder>/deck.html
```
→ `deck.single.html` with CSS, JS and every local image (including CSS `url(...)`) inlined as base64. It
lists anything it could not inline. Fonts still load from Google Fonts (`cream`: from Fontshare; `deck.py` swaps the
links for each theme).

## Themes — `<body data-theme="…">` (colour tokens, so motion follows your palette)

**The soft themes** (`scrapbook` default, `quest`, `cream`) share their own pieces in place of the corporate-deck
ones: small labels are sentence-case tags with a dot (not spaced capitals behind a rule), backgrounds are dot paper or
stars (not a blueprint grid), chapter numbers and word stacks are solid (not outlined), the slide counter is a pill,
and each has a tab icon (`deck.py` adds it). All three switch light / dark on **T**.

| | `scrapbook` (default) | `quest` |
|---|---|---|
| Colours | peach desk `#f4e3da`, paper `#fffaf3`, plum dark slides `#3b2a38`, rose `#ee8fa6` (text on light: `#b8476a`), lilac `#cdb8ee`, butter `#fbe3a0` | night `#1a1931` / `#2b2a55`, lilac light slides `#f5f0fb`, gold `#ffd36e`, pink `#f7a9c4` (text on light: `#b0436d`) |
| Type | Caveat 700 titles (handwritten) over Atkinson Hyperlegible | Nunito 900 titles and text, Silkscreen for small labels |
| Extras | washi tape on light cards, a heart with a face walking the progress bar, hearts and sparkles drifting on covers | twinkling star backgrounds, a star with a face on the progress bar, pixel stars drifting on covers |

`check.sh` fails if scrapbook or quest reuses a colour from ember, neon or mono.

The plain themes stay in the kit for decks that need them:

| | `ember` | `neon` | `mono` | `cream` |
|---|---|---|---|---|
| Colours | warm charcoal `#14110f`, card `#1e1916`, terracotta `#d96a5b`, sand, rose `#ff245b` as progress tip only | navy `#060A14`, green `#1FD17A`, yellow `#FFD23F`, cream | black, charcoal `#1E1E1E`, white, violet `#7C5CFF` | cream `#f6efe8` light slides, dark brown `#14110f` dark slides, terracotta `#d96a5b`; white text on the accent uses `#b84f42` |
| Big titles | Inter Tight 800 | Inter Tight 800 | Helvetica Neue **Light 300** | Cabinet Grotesk 800 over Satoshi text (Fontshare) |
| Accent words (`<em>`) | Instrument Serif italic, terracotta | Instrument Serif italic, green | violet, same font | terracotta, same font |
| `.hlbox` | `#b84f42` block wipes in behind the words | green block | violet words + underline sweep (the accent is never a fill) | `#b84f42` block, as ember |
| Glow | none — depth from surface steps | glows on dots, hub, rails | glows on dots, hub, rails | none, as ember; cards are opaque surfaces |
| Chrome | wordmark top-left, section top-right, counter + progress bottom | same as ember | wordmark bottom-left, section top-left, counter top-right | as ember, with the pixel mascot in the wordmark |
| Light / dark | — | — | — | **T** or the ◐ button: the cream slides turn dark brown and back; dark slides stay dark. Follows the system until switched; the choice is kept in that browser. |

The wordmark is `<div id="wordmark">Name<span>subtitle</span></div>`; put an `<img>` of your logo inside it
instead if you have one (`deck.py bundle` inlines it). A logo with a light and a dark version: put both in, the one for
dark slides with `class="for-dark"`, the one for light slides with `class="for-light"`. `mono` rules: the accent on 1–3 words per slide only, never
a background; dark slides for cover, dividers and close. For your own brand, copy a `[data-theme=…]` token block
in `motion.css`, rename it, and change the tokens only. A brand that wants light and dark: copy cream's block and
its two dark-mode blocks (`--modes:1` turns the switch on).

**cream, used well.** It is the friendliest theme, so the fun goes in the layout, the type and the drawings, and
the words stay plain and the numbers exact. The mascot says at most one line per slide, and not on every slide;
a picture pill appears once in a headline, not in every one. Give each light-slide surface the tokens
(`var(--surface)`, `var(--surface-2)`, `var(--sunk)`, `var(--line-strong)`), never a fixed `#fff`, so it turns
dark with the slide. Look at the deck in both modes before sending it.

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
| `<span class="count" data-to="98.5" data-dec="1" data-pre="£" data-suf="%" data-sep>` | counts up from 0 over 1.8s, ease-out (quartic); starts after the parent's `--d`. `data-from="48"` starts from an earlier value instead of 0 |
| `<span class="keynum">…</span>` around a number (or on the `.count` itself) | **key number:** the one figure to read. It shows in the accent colour; once the numbers have landed it swells 12%, flashes `--key-flash` (amber on the warm themes, the second accent on the others) and settles back, so the eye lands on it last. `style="--kd:1.6s"` waits longer, for a second key number after the first. One or two per slide; leave the rest of the figures in the plain text colour |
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
| `.says` > `svg.mascot` + `.bubble` | the pixel mascot springs up (`--spring`, from `--d`), then the speech bubble rises .35s later. On a dark slide the bubble turns dark |
| `svg.mascot` with `<use href="#m-happy">` (`#m-hmm`, `#m-wow`) | a little pixel calendar with three moods; motion.js adds the drawings when a deck uses one. Its outline follows the text colour, its top the accent (`--mascot-top` to change it) |
| `.pp` | picture pill: a small drawing (any inline `<svg>`) in a soft accent pill, sized to the headline; inside `.kt` it rises as one word |
| `<path class="flowdash">` | dashed line whose dashes march along it forever (1.4s loop) — "data is flowing" |
| `.split` > `<span style="--w:64%"><b>…</b></span>` (up to three) | one bar divided into its parts, which wipe in left to right; the second is hatched so the parts differ by more than colour |
| `.people data-n="17"` (`data-of="100"`) | draws a crowd of small figures and lights up `data-n` of them one by one, from the bottom row |
| `.seg` of `<button data-tab>` | a pill-shaped two-way switch |
| `.nudge` on a control | a soft ring pulses three times to say "press me"; the first click ends it |
| `.lift` | card lifts 8px with an accent shadow on hover |
| `data-rowlight` on whatever holds the rows (a `<tbody>`, a grid table, a list) | the row under the mouse lights up: its first cell turns accent, the row gets a soft tint, anything in it marked `.lit` glows. Header rows take class `hd`. Use it on every table or chart of 5 rows or more, so the presenter can point at a row; `.bars` has it built in. If you rebuild a `.bars` chart as a table, put it back with this |
| `.drift` | slow float for screenshots |

**Auto-cycling sets** — `data-cycle data-every="5000"` on a container holding `[data-tab]` items and,
optionally, `[data-panel]` items (matched by order). The active tab gets `.on` and a progress underline timed to
`data-every`; click pauses. `data-wait="2600"` = start with nothing selected, begin after 2.6s.
`data-hover` = hovering a tab selects it. `.nobar` hides the underline. `data-once="3"` = don't cycle: show the first
option, move to the second after 3s, and stay there (the switch demonstrates itself, then it's the viewer's).
- `.accord` — accordion: active column widens 1→3.2, its `.bd` rises in after .35s (the "Recurring reports" slide)
- `.seltabs` + `.panels` — vertical selector, panels cross-fade and rise 14px (dashboards gallery)
- `.spot` — highlight one of many: the others dim to 42%, `path[data-panel]` lines glow (agenda)

**Status pieces** (from a call-prep deck; catalogue slide 20): `.bento` holds one `.ptile.big` lead tile beside
four `.ptile`s; `.pnum` is a tile's big number (a `.count` inside it counts up); `.pchip.c-done` / `.c-todo` / `.c-open` /
`.c-warn` is a status chip; `.pcal` is a row of day chips that spring in (`.used` filled, `.same` outlined); `.ask` is the
question to raise on the call; `.pnote` a quiet note. Light slides; colours come from the theme.

## Scenes — for the two or three slides that carry the finding

A scene acts out the slide's point for a few seconds, then leaves the finished slide. It plays when you arrive
forwards and on `R`, never on the way back; pressing next skips it; print and reduced motion get the finished slide.

| The finding | Scene | Markup |
|---|---|---|
| a new chapter starts | a giant outlined number fills a dark screen beside the chapter's title, then a circle closes into the slide's small heading (3s) | `<div class="opener"><div class="no">2</div><p class="eyebrow acc">…</p><h2 class="h-xl">…</h2></div>` first in the slide; it closes into the slide's `.eyebrow` (or `data-into="selector"`) |
| "the mix changed": who is in each group | a crowd of grey dots gathers into the bars, then sorts itself by colour (4.5s) | `<div class="crowd" data-per="10" data-key="One dot is 10 plants">` around rows (`.crow`) that hold a `.split data-n="1240"` |
| one part explains most of a total | the total fills the whole screen, its parts take their share, then it all shrinks into the slide's bar (5s) | `.split data-full data-whole="18%" data-whole-label="…"`, each part with `data-big="12" data-label="…"` |
| "it happened earlier, not more": timing across two or more rows | one clock runs along every row and pauses on the cut-off date, so the room sees who has changed by then (6s) | `<div class="lanes" data-cut="55" data-cut-label="Stocktake">` with `<div class="lane" data-at="76" data-before="…" data-after="…" data-note="…">Last year</div>`; positions are % of the time axis |
| a ranking the room should take in one item at a time | each card takes the middle of the slide, then goes to its place (1.2s each) | `data-stage` on the row of cards: last card first, building to the first; `data-stage="forward"` starts from the first |

`[data-late]` on an `.a` element makes it wait for the scene to end (the total, the takeaway line, the source note).

**Using them well**
- **One scene per slide** (with two, neither plays and the deck check fails). A chapter that opens on a crowd is two slides:
  the opener's, then the crowd's.
- **Two or three in a deck, and never two in a row** (a chapter's opener aside). If every slide performs, none of them is the finding.
- **The finished slide says everything the scene says.** People jump to a slide, print it, or get it without motion.
- **Let the size match the evidence.** A full-screen moment tells the room "this is big"; don't give it to a group of
  12 people or a difference you'd call small in words.
- **Leave room for the labels.** A `.split` part under about 12% has no room for its words: say it in the line below
  instead. A `.lanes` change in the first 14% of the axis loses its "before" label.
- **Grey until it means something.** In a crowd, colour arrives only when each dot is in its group.
- **Draw the numbers you have.** `data-n`, `--w` and `data-at` come from the data; a dot stands for a stated count.
- **Rehearse the pause.** It's 3 to 6 seconds in which the presenter lets the slide talk. Cut the scene if they'd talk over it.

**Your own scene:** `__deck.scene(slide, play, {cover})` after `motion.js` loads. Start everything through `k`, and leaving
the slide stops all of it:
```js
__deck.scene(document.querySelector('#map'), k => {
  k.an(k.s.querySelector('.van'), [{ transform: 'translateX(-600px)' }, { transform: 'none' }], { duration: 1800, delay: 600 });
  k.at(2600, k.end);            // always finish with k.end
});
```
`k.at(ms, fn)` timer · `k.an(el, keyframes, options)` animation · `k.frame(ms => …)` every frame, until it returns `false` · `k.box(el)` its place on the
stage · `k.style(el, prop, value)` a style that is undone after. `{cover:true}` is for a layer over the whole slide: the slide
stays in its start state until `k.entrance()`. Style the layer under `.scene-on` in CSS, so it's hidden the rest of the time.

## More tricks: `tricks.js`, `tricks.css` and `films.js`

`new` puts all three in `kit/`. A blank deck already loads `tricks.js`; add `<script src="kit/films.js"></script>` after it for a film.

| The slide's point is… | What happens | Markup |
|---|---|---|
| "these many things are really four groups" | **sort** (scene, about 4s): the real names or logos arrive as one mixed crowd, then each flies to its own group | `<div data-sort>` holding one element per group: a `<b data-label class="a" data-a="mask">` and any number of `.a` items (`.sort-items > span.a` gives pills) |
| "up to 8x faster" | **race** (scene, 9s): two bars start together, one finishes 8 times sooner, the big number appears and lands in its place on the slide | `<div class="race" data-times="8" data-pre="Up to" data-post="faster than by hand" data-fast="Label printer" data-slow="By hand"></div>` first in the slide; it lands on the slide's first `.count` (or `data-into="selector"`) |
| the same journey runs through several slides | **journey** (scene, 2s): one dot carries on along the same line from slide to slide; going back, the line draws itself again | the same `<svg class="journey" viewBox="0 0 1920 1080" data-stops="12 34 58 80" data-at="2"><path d="…"/></svg>` on each slide, with the next `data-at`; stops are % of the line's length |
| "how much of this do you want?" | **pick**: a dot the presenter drags along a scale; the matching card lights up and stays lit, the others dim | `<div class="pick" data-from="One visit" data-to="All year"><div class="pick-row"> cards </div></div>` |
| "+24%" | **plus**: a bar for before, then exactly 24% more grows on its end | `<i class="plus" style="--by:24;--d:.6s"></i>` |
| a slide that is mostly mood: cover, chapter, one big line | **film**: a background drawn live in code, so there is no video file to carry | `<canvas data-film="flow" style="opacity:.45" aria-hidden="true"></canvas>` first in the slide, the content in a `.z` |

**The progress bar can be dragged** in every deck that loads `tricks.js`: rest the mouse on it or drag the dot, and it names the slide you
would land on. For a picture of that slide too, run `thumbs.py` after the last edit, then bundle. `data-noscrub` on `#prog` turns it off;
`data-peek="…"` on a slide changes the name shown.

**A buddy on the bar** (`buddy.js`, loaded after `tricks.js`): a little character stands where the dot was, in the clothes you give it.
`<div id="prog" data-buddy="fox" data-wear="scarf, coffee">`. `deck.py` sets a character for the soft themes (cream: calendar, scrapbook: heart,
quest: star), undressed; change `data-buddy`, or delete it for the plain dot, which the plain themes keep.

| | Names |
|---|---|
| **Characters** (40) | animals `cat` `bunny` `chick` `frog` `bear` `panda` `fox` `shiba` `hamster` `koala` `pig` `capybara` `penguin` `sheep` `axolotl` `octopus` `bee` `dino` `unicorn` · food `strawberry` `avocado` `toast` `onigiri` `boba` `egg` `mushroom` `pudding` · things `ghost` `calendar` `heart` `mug` `letter` `bulb` `robot` · sky `star` `cloud` `moon` `sun` · plants `cactus` `sprout` |
| **Wear** (21) | on the head `crown` `party` `beanie` `beret` `straw` `chef` `grad` `wizard` `santa` `antlers` `halo` `leaf` · by the ear `bow` `flower` · on the face `glasses` `shades` `hearts` · neck `scarf` `bowtie` `bell` · ears `headphones` |
| **Hold** (11) | `balloon` `flag` `coffee` `magnifier` `pencil` `umbrella` `gift` `daisy` `wand` `mail` `sign` (its words: `data-sign="Hello"`, up to 6 letters) |
| **Faces** (13) | `sleepy` `happy` `focus` `hmm` `worried` `sad` `wow` `love` `party` `wink` `shy` `grumpy` `cool` |

- **Pick one that belongs to the talk:** `bulb` for ideas, `mug` for a morning update, `sprout` for growth, a client's own animal. One character for the whole deck.
- **One thing to wear and one to hold is plenty.** At 76px a third is clutter. Two hats land on top of each other. A hat you choose replaces the party hat on the last slide.
- A misspelt name gives a cat, or no clothes, with a warning in the console; `check_deck.py` fails on it.

| When | What it does |
|---|---|
| the slide changes | it walks there, looking the way it goes, then stands still |
| picked up and dragged | it dangles and swings behind the hand, and tries on the face of each slide it passes |
| pulled fast / shaken / let go / clicked | whee / dizzy / a squash as it lands / a pat (hearts) |
| nothing | it blinks now and then. Only the sleeper on the cover has a loop (its z's) |

Its face: asleep on the first slide, happy, focused past half way, heart-eyed near the end, a party on the last. **Set the ones that matter by hand:**
`data-mood="…"` on the slide, any of the 13 faces above.
- **Match the news.** A grin over "some old results may be wrong" undoes the slide. Bad news gets `worried`, an open question `hmm`, a surprise `wow`.
- **A last slide that asks for a decision or lists what's unchecked** may want `focus` or `happy` instead of the party.
- **Leave it off** for a client's own brand, a formal board deck, or news that hurts somebody (job cuts, an incident). When unsure, ask.
- With a buddy on, the counter moves down beside the bar and the bar ends before it, so the buddy never covers the number.
- **Adding it to an older deck:** copy this version's `tricks.js` too. With an older one the buddy walks but can't be picked up, and nothing warns you.
- **A deck that already has a buddy** needs only the new `buddy.js` for the new characters and clothes. Every old name still works.
- `check_deck.py` picks it up, drops it, presses Escape and pats it in any deck that has one.

**The fifteen films:** `strata` `topo` `synapse` `roots` `murmur` `ripple` `crowd` `startrails` `attractor` `flow` `cloud` `windows` `weave`
`streams` `orbits`. Pick one that means something on that slide (`streams` where many things join, `orbits` where parts turn around a centre)
and use each film once in a deck: repeated backgrounds are what make a long deck feel the same. `data-x`, `data-y` (0 to 1) move the centre of
`murmur`, `startrails`, `attractor`, `cloud` and `orbits`; the others fill the slide. Films are
white on dark slides and dark on light ones, stop when the slide is left, and stand still for reduced motion and print.

**Using them well**
- **Sort real things.** The names must be on the finished slide too, readable without the scene. Past about 40 items they get too small.
- **A race is a claim.** `data-times` drives both the number and the bars, so the bars can't exaggerate it. Keep "up to" if the source says "up to".
- **Sort, race and journey are scenes**, so the rules above hold: one per slide, two or three in a deck. A journey counts as one, however many slides it crosses.
- **Say the pick aloud.** Nobody expects to drag a slide; a ring pulses on the dot three times as a hint. It also works with a finger, or Tab and the arrow keys.

**Building your own drag control** (each of these went wrong once):
- After a drag, take the focus off the handle (`grab.blur()`), or the next arrow key moves the dot instead of the deck.
- While something is held, ignore hover, or the choice changes as the mouse leaves.
- Stop touch events on the handle from reaching the deck, or a drag also counts as a swipe.
- Reduced motion switches transitions off with `!important`: move things with a property you set, not with an animation that has to run.

## Chart motions: `charts.js` and `charts.css`

For slides whose point is a comparison. You draw the finished chart yourself, in SVG or HTML; an attribute says how it arrives. The number
is always tied to the shape: half way through, it says what the bar shows at that moment. These are examples to borrow from, one part at a time,
not a set to use whole. `new` puts both files in `kit/` and a blank deck loads them.

| The slide's point is… | What happens | Why it works | Leave it out when | Markup |
|---|---|---|---|---|
| "this one is bigger" | **ride**: the bar grows and its number rides the end, counting in step | the eye follows one thing, and lands on the figure | there are more than about 12 bars: let them grow without counting (`.bars`) | `<g data-ride="up"><rect/><text>46</text></g>`, or `<div data-ride="right"><i style="width:450px"></i><b>412</b></div>`: the bar first, then what rides it |
| "it got there sooner" | **tip**: a dot rides the tip of the line while it draws; start the second line .3s later and the two race | the room sees *when* the lines part, which a finished chart hides | the lines cross many times, or timing isn't the point | `<path class="draw" data-tip>` |
| "34 of 100, against 12" | **hundred**: blocks of 100 dots light up side by side while the numbers count | both start together; one stops early, and the wait for the other is the difference | the share is under 1 in 100, or the groups are tiny: say "3 of 14" instead | `<div class="hundred" data-n="34"><p><b data-num>34</b> in 100 who…</p></div>`, one per group |
| "how far apart are these two?" | **gap**: the second dot slides out from the first and its number counts from one value to the other | the distance gets drawn, not only the two ends | the first value isn't a fair starting point for the second | `<g data-gap><line x1 x2/><circle class="from"/><text class="from">17</text><circle/><text>44</text></g>`: the line first |
| a table read stage by stage | **fill**: the cells pop in one column at a time | it sets the reading order without a word | people will look things up in it: use one fade | `<table data-fill>` |
| "here is how we got to 7.0" | **build**: the parts spring in one by one, then the total counts up | the sum is worked in front of the room | there are more than about five parts | `<div data-build><span>1.0</span><i>+</i>…<b>7.0</b></div>` |

`--d` on the element sets when it starts, `data-dur` (ms) how long it takes. Colours: `.hue` for the one that matters and `.dim` for the rest
(bars and dots), `.s-hue` and `.s-dim` for lines; `.plot` on the `<svg>` sets the text. Catalogue slides 27 to 31.

**Using them well**
- **Colour one thing.** Everything else is `.dim`. If two bars are both the point, the slide has two points.
- **Start the ones being compared together**, and stagger the rest by .1 to .2s. Starting them far apart hides the comparison.
- **Draw the honest finished chart first**, with bars from zero. The motion ends on exactly what you wrote, so reduced motion, print and going back all show it.
- **A shaded band goes in before the lines** (`class="a" data-a="mask"`), so the room knows where to look when they cross it.
- **Say what it isn't.** A gap that opens on screen feels like cause and effect. If it's only a pattern, write that on the slide.

## Choreography — the rhythm that makes it feel produced

1. **One order per slide:** eyebrow (0–.2s) → headline `.kt` (.15–.35s) → supporting line `up` (.5–1.2s) → main
   visual (.6–1.6s) → details staggered .08–.2s apart → the key number pulses once the counts land → ambient loops last (dots, pulses).
2. **Every slide finishes its entrance by ~3s.** Past that, the audience is waiting. A scene is the one exception, which is
   why a deck gets two or three.
3. **Two easings only:** `--ease` (.16,1,.3,1 — fast out, long settle) for movement, `--ease2` (.7,0,.2,1 —
   slow-fast-slow) for wipes, rails and drawing; `--spring` only for pops.
4. **Loops are quiet and slow** (5–26s), and only on hero, chapter, close and diagrams — never on dense content.
5. **One hero motion per slide.** A slide with counters doesn't also need a marquee.

## Engine (motion.js) — what not to break

- **One gesture = one slide:** wheel events less than 300ms apart are one gesture and move at
  most one slide; a 50px swipe moves one; arrows, PageUp/Down, Space, Enter, Home/End; `F` fullscreen; `R`
  replays the current slide's entrance; `T` switches light and dark in a theme with `--modes:1` (cream). Do not
  reintroduce a time lockout or free scroll.
- Space or Enter on a button or link you've tabbed to presses it and does not also move the deck, so a switch or
  tab set inside a slide works from the keyboard. A mouse click on a button leaves no focus behind, so a presenter
  who clicked one can still press Space to go on. Arrow keys always move the deck.
- `window.__deck = {go(i), cur(), next(), prev(), replay(), onEnter(slide, fn), onLeave(slide, fn), scene(slide, play)}` — use `onEnter` for
  any custom slide script (dashboards, calculators) so it restarts on each visit and stops on leave.
- Reduced motion: CSS collapses transitions; JS shows final counter values, skips line drawing and travelling
  dots, and stops auto-cycling.
- Never put an inline `opacity` on an element with class `a` — it overrides the fade (use an rgba colour).
- Class names in the kit are global: check a new deck class does not collide with one in `motion.css`
  (`grep -n '^\.<name>' kit/motion.css`). (`.acc` once collided and pushed a slide's content 640px down.)
- **Check it against the rest of the deck too:** `grep -c '<name>' deck.html` must be 0 before you add it. In a deck built
  over several days, short names such as `.row2`, `.st` or `.r` clash, and it is often a *different* slide that breaks.
  Name new classes after the slide (`.prices-card`), then compare every slide with the last good build (below).

## Check before sending

```bash
cd <folder>
uv run --quiet --with playwright python3 -I <skill>/tools/check_deck.py deck.single.html
uv run --quiet --with playwright --with pillow python3 -I <skill>/tools/film.py deck.single.html frames 1,2,3 0.15,0.5,1.0,2.0,3.5
uv run --quiet --with playwright --with pillow python3 -I <skill>/tools/compare.py last-good.html deck.single.html --allow 4
uv run --quiet --with playwright python3 -I <skill>/tools/motion_diff.py last-good.html deck.single.html
uv run --quiet --with playwright --with pillow python3 -I <skill>/tools/thumbs.py deck.html   # last, then bundle again
```
- `check_deck.py`: wheel bursts, mouse notch, keys and swipes each move exactly one slide; every scene plays, can be
  skipped, and ends on the finished slide; reduced-motion viewers see every element with final values; the ◐ ← → buttons
  can be seen on every slide colour, light and dark, and on the black around the slide. Run it 3 times (timing-based).
- `compare.py`: photographs every finished slide of two builds and names the ones that differ. Keep the last good
  `deck.single.html` and run it after each edit: `--allow` lists the slides you meant to change, `--out` saves before | after
  pictures. One edited slide can break another through a shared class name.
- `motion_diff.py`: run it after a redesign. It plays both decks and names every slide that now moves less than it did, going forwards
  and going back (about two minutes for 32 slides). Going back is where motion gets lost: a scene only plays forwards, so if it replaced a line
  that drew itself, the way back is left with nothing. A slow zoom swapped for a film is listed too; look at each line and decide.
- A check that fails once and passes on a rerun is usually a stalled test browser (a 0.7s wait can take 5s on a busy machine). Rerun it alone
  before touching the deck.
- Window size: the picture checks run at 1920×1080; `check_deck.py` uses 1440×900 and 390×844 but does not judge how a slide looks. Also open the deck in a smaller window (e.g. 1280×800): the stage must sit
  centred with even black bars. (CSS grid centring pushes the stage right and down once the window is smaller
  than the stage, so `fit()` centres by hand; keep it that way.)
- `film.py`: one strip of 5 frames per listed slide in `frames/` (for a scene, spread the times over its length) — look at each strip; a check that passes does
  not prove the slide looks right. Check one dark and one light slide per theme, and a cream deck in both modes.
- Text that fits by eye can still run into the counter and progress bar along the bottom (ember, neon, cream):
  on each slide, the lowest element should end above the top of `#count`, or 150px from the bottom of the stage when a buddy walks the bar (the tallest hat reaches 142, 146 in mono). Measure it in the browser rather than
  judging from a thumbnail.
- Windows: Helvetica Neue falls back to Arial, which has no Light weight, so `mono` titles show as Regular there.
  If a Windows audience matters, load a light web font (e.g. Inter 300) and set `--sans` on `[data-theme="mono"]`.
- Decks for other people: plain language, no internal jargon; send the bundled single file.
- Phones: a 1920×1080 stage on a phone held upright shows at about a fifth of its size. If people will read the
  deck on a phone, send a scrolling page of the same content with it.

## Recipes (not in the kit — build per deck with `__deck.onEnter`)
- **Agenda that docks into a side menu:** the agenda rail's icons morph (left/top/width/height transitions,
  .9s `--ease2`) into a small floating menu button top-left on later slides; hovering an icon shows a cream tooltip.
- **Live dashboard mock:** an SVG chart card with tabs (`data-cycle`), where each panel's bars `scaleX` in,
  line paths draw, points pop with `--spring`, and annotations rise 10px — all via `el.animate()` in `onEnter`.
- **A picture that acts itself out:** the icon pops, its dashed path wipes towards where it is going, then the next icon pops; a flag's pole grows, then
  the flag wipes out from it. Use it for "who goes where", with the counts rolling up last.
- **One burst of confetti:** about 26 small pieces in the theme's colours, 2 s, once, on the closing slide only, and only for news worth it.
- **Hover-to-expand card:** on hover a white card rises (16px, scale .97→1) over the grid with a small animated chart.
- **Dot that travels between nodes:** a career-path / journey diagram where one glowing dot moves (left/top
  transitions, 1s `--ease2`) to whichever node is selected, the node scales to 1.12 and earlier nodes turn accent.
- **Word cloud pop-in:** words positioned absolutely, each springing from scale .3 with its own `--d`; hover
  scales a word to 1.15.
- **Gallery image swap:** the incoming image fades in while settling from scale 1.03 to 1 (1.2s `--ease`).
- **Pricing calculator:** range input with a filled track (`--p`), segmented buttons, and output tiles whose bars
  animate `width` .5s.
- **Living still:** make a photo breathe without a video. Cut it into two or three layers (background, person, hair), and move each a few pixels
  along a slow noise field in a small WebGL shader, with the edges pinned so nothing tears. Hair needs its own layer: moved together
  with the face it looks like jelly. Show the plain photo for reduced motion and print.
- **Dotted world map with pins:** put a dot wherever a grid point falls on land (Natural Earth's land shapes are public domain), fade the dots in from
  one side, then drop the pins one by one from the real list of places, west to east.
