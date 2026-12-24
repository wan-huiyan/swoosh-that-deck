# Adding motion to a reveal.js deck

The deck keeps its own slides, theme, layout, keys, fragments and address bar. The kit only plays each slide's
entrance when reveal.js shows it. This is a smaller set of motions than on the kit's own stage.

```bash
python3 <skill>/tools/deck.py adapt talk.html
```
This copies `kit/host.css` and `kit/motion.js` beside the deck and writes `talk.motion.html`, which is the deck plus
two tags: `host.css` in the head and `motion.js` after the deck's own scripts. `talk.html` is not changed. Then add
classes and attributes to the slides in `talk.motion.html`, as on any kit deck. For chart motions run it with
`--charts`: that adds `charts.css` and `charts.js` too.

## Somebody's finished talk: plain CSS did better

On reveal.js's own demo talk, the only one tested, decks made without this kit won all four blind comparisons with decks made
with it, two of them clearly ([the test](https://github.com/wan-huiyan/swoosh-that-deck/tree/main/proof/beside-plain-claude)). So for a finished talk by somebody else, tell the
person that, and offer a small block of plain CSS instead of the kit. Either way, do what the better decks did (this list has not been tested in turn):

- **Don't hide an arrow or a picture that is already there.** Nudge it the way it points and let it come back. `class="a"` hides it first and
  leaves a gap. List items that arrive one by one may start hidden: there the order is the point.
- **Look for slides that name a movement**, and let the named thing perform it: on a list of transitions, "Fade" fades and "Zoom" zooms.
- **Text about size starts clearly small**, a fifth to a third of its size, and grows. The kit has no motion for this.
- **Look at the frames in the middle**, not only the last one: list items that arrive out of order can run over each other.

### Which slides

The usual rule, "if nothing fits, a plain rise", is for decks you build. On a finished talk:

1. Go through every slide and ask what it says that a movement can act out: an order (items arrive one, two, three),
   no order (they arrive out of order), a direction (the arrow moves the way it points), a size (the headline grows).
   Read the headlines too: a slide about size or movement is easy to pass over.
2. Give motion to those slides only. **Leave every other slide still**, the cover and the last slide included.
3. Leave alone what already moves: auto-animate, fragments, code steps, backgrounds.
4. A table gets one fade for the whole block, never row by row, unless the order of the rows is the point.
5. Tell the author which slides move and why, one line each.

## What works

| Motion | Markup | Note |
|---|---|---|
| entrances and stagger | `class="a" data-a="up"`, `data-stagger` | |
| headline rises word by word | `class="kt words"` | Plain `.kt` (letter by letter) loses the font's kerning, so the finished headline sits a hair differently |
| count-up | `<span class="count" data-to="1240" data-sep>1,240</span>` | Leave the final number as the text: print and reduced motion show it |
| the one number to read | `class="keynum"` | Takes the accent colour, also with reduced motion |
| marker under a phrase | `class="hl"` | |
| line draws itself, dot travels | `<path class="draw" data-dot>` | |
| a number rides its bar | `data-ride` with `charts.js` | The other five chart motions load the same way; they have not been checked on a reveal.js deck |

The accent is the reveal theme's link colour. To change it: `.reveal{--accent:#b84f42}`.

## Not covered

- Scenes, the six themes, the bar and tile components, the mascot, the buddy, films, tricks and auto-cycling sets.
  They need the kit's own stage.
- Slides written in Markdown, or added by script after the page loads: the kit reads the slides once.
- `check_deck.py`, `film.py`, `compare.py`, `motion_diff.py` and `thumbs.py`. They expect the kit's stage.

## Two traps

- `class="a"` on an element that has its own `transform`: in an SVG the kit replaces it, in an inline `style` it wins and
  the element only fades. Put the class on a `<g>` or a `<span style="display:inline-block">` around it. A picture inside
  such a span also needs `max-width:none`, or it shrinks a little.
- Motion inside a `.fragment` plays when the slide arrives, not when the fragment appears.

## Check before sending

```bash
uv run --quiet --with playwright --with pillow python3 -I <skill>/tools/check_reveal.py talk.html talk.motion.html --frames frames.png
python3 <skill>/tools/deck.py bundle talk.motion.html
```
`check_reveal.py` fails if a word changed or any element other than a `<span>` was added, removed or altered, if a finished
slide moved or looks different, if a slide with motion classes does not move, or if the same key presses reach different
slides. It reaches the moving slides by key, by their own address, and with the window resized while they arrive. It also
opens the deck with reduced motion and in both print views (`?print-pdf`, `?view=print`). Lines that start with `----`
are for you to judge: added spans, changed styles, and slides where a video or an animated picture makes the comparison
impossible. Look at `frames.png` too. `bundle` inlines local files; a reveal.js loaded from a CDN stays a link, so that
file needs the network.

Checked with reveal.js 4.6.1, 5.2.1 and 6.0.2 on the made-up sample deck in the repository's `examples/reveal/`
(a `data-ride` chart, one vertical stack, one fragment), and with 5.2.1 on reveal.js's own 41-slide demo deck
([what that found](https://github.com/wan-huiyan/swoosh-that-deck/tree/main/proof/beside-plain-claude)). Not checked:
Safari, Firefox, a real phone or a projector.
