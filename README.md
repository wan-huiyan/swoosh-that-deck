<h1 align="center">swoosh-that-deck 💨</h1>
<p align="center"><em>A Claude Code skill that gives your HTML slides motion that carries their point.</em></p>

<p align="center"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/cream.html#15"><img src="docs/readme/crowd.gif" width="640" alt="Grey dots scattered on a cream slide gather into two bars, then sort themselves into terracotta regulars and sand first-time buyers."/></a></p>

In Claude Code, type these two lines, one at a time:

```bash
/plugin marketplace add wan-huiyan/swoosh-that-deck
```

```bash
/plugin install swoosh-that-deck@wan-huiyan-swoosh-that-deck
```

**It also catches a lost animation.** `motion_diff.py` compares a deck before and after a redesign and names each slide
that moves less than it did. Here one number on slide 5 of the [sample deck](docs/demo/cream.html) was typed in where
it used to count up, so the finished slide reads the same ([the script that makes the copy](examples/motion-diff/redesign.py), [its output](examples/motion-diff/output.txt)):

```text
slide 5, forwards
  LESS: count-ups 3 -> 2
slide 5, going back
  LESS: count-ups 3 -> 2
2 places move less than before
```

<p align="center"><b><a href="docs/effects.md">See the effects move</a> · <a href="https://wan-huiyan.github.io/swoosh-that-deck/">Open the motion catalogue</a> · <a href="#-install">Other ways to install</a></b></p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/wan-huiyan/swoosh-that-deck" alt="license"/></a>
  <a href="https://github.com/wan-huiyan/swoosh-that-deck/actions/workflows/test.yml"><img src="https://github.com/wan-huiyan/swoosh-that-deck/actions/workflows/test.yml/badge.svg" alt="tests"/></a>
  <a href="https://claude.com/claude-code"><img src="https://img.shields.io/badge/Claude_Code-skill-orange" alt="Claude Code skill"/></a>
</p>

> **You design the slides; swoosh-that-deck gives Claude the motion that makes each one land: the number counts
> up, the flow draws itself, the phrase that matters gets its highlight, and nothing moves just to move.**

For people whose HTML slides are built by Claude and who present them live. You say what each slide has to say; Claude
picks motion that shows it, and browser checks fail if a gesture skips a slide or a slide ends unfinished.

**Where it works:** the full kit draws slides on a fixed 1920×1080 stage that scales to the window, so a deck built as a
web page has to be moved onto that stage first. A [reveal.js](https://revealjs.com) deck can keep its own slides and
get a smaller set: entrances, rising headlines, count-ups, highlights, drawn lines and bars that ride up
([what works and what does not](plugins/swoosh-that-deck/skills/swoosh-that-deck/references/reveal.md)).
For somebody's finished reveal.js talk, though, [ask Claude without this skill](proof/beside-plain-claude/): on the one talk we tested, that did better.

<p align="center"><img src="docs/readme/reveal-before-after.png" width="100%" alt="Two slides of a plain reveal.js deck at 0.25, 0.8, 1.5 and 4.5 seconds after arriving. Without the kit each slide is finished at once. With the kit the three boxes of a process arrive in turn with the lines drawing between them, and three chart bars grow with their numbers riding on top. At 4.5 seconds both versions look the same."/></p>

The [made-up sample deck](examples/reveal/) before and after. It was written for this test. Only classes, attributes,
a few `<span>`s and the kit's own links were added: every word and every other element is as before. The check that made this
picture also fails if a finished slide has something out of place or the same keys reach a different slide:

```bash
S=plugins/swoosh-that-deck/skills/swoosh-that-deck
uv run --quiet --with playwright --with pillow python3 -I $S/tools/check_reveal.py examples/reveal/before.html examples/reveal/after.html
```

## 🎯 Motion chosen by what the slide says

Most deck animation is decoration: everything flies in from the left because it can. Here the motion comes from the
slide's point. Claude reads what each slide is saying and picks from this table:

| The slide's point is… | What moves |
|---|---|
| one number | it counts up from zero, keeping its sign, unit and separators |
| one phrase | a highlight wipes in behind it, or a marker sweeps under it, after the headline lands |
| things flowing from A to B | the lines draw themselves, then dots keep travelling along them |
| a sequence of steps or dates | a rail grows left to right; the timeline lights one node at a time |
| sizes or durations | bars grow from zero, and a hatched range extends after |
| a set of equal items | they rise one after another, in reading order |
| several options | an accordion, tabs with a timer underline, or a highlight walking a list, one at a time |
| a new chapter | an iris opens from the centre; a big outlined number fills from the bottom |
| a dense table or a lot of text | almost nothing: the block fades in once, and the row under the mouse lights up |
| one plain-spoken line ("so were the ferns") | a pixel mascot springs up and says it in a speech bubble |
| a figure that moved | it counts from last year's value to this year's |
| "17 in every 100 people" | a hundred small figures, and 17 light up one by one |
| many things that fall into a few groups | the names arrive as one mixed crowd, then each flies to its group |
| "this one is bigger", in a chart | each number rides the end of its bar and counts in step with it |
| "it got there sooner" | a dot rides the tip of each line as it draws, so you see when they part |
| "34 of 100, against 12" | two blocks of 100 light up side by side, and one stops early |
| how far apart two values are | the second dot slides out from the first, counting as it goes |
| a table, or a total from its parts | the columns fill one at a time; the parts spring in, then the sum counts up |
| "8x faster" | two bars race at the real ratio, and the number lands in its place |
| "24% more" | a bar for before, then exactly 24% more grows on its end |
| one journey across several slides | a dot carries on along the same line from slide to slide |
| a choice along a scale | a dot you drag; the matching card lights up and stays lit |
| how far along are we, and how should this slide feel? | a small character walks the progress bar and wears the slide's mood |
| a mood: a cover, a chapter, one big line | a moving background drawn in code |

Each of these is a class or an attribute on plain HTML (`class="count" data-to="1240"`, `<path class="draw" data-dot>`),
so your words and pictures stay yours, and so does your layout on the 1920×1080 stage.

Most of these are shown moving in [docs/effects.md](docs/effects.md), and all of them in
[the motion catalogue](https://wan-huiyan.github.io/swoosh-that-deck/).

## 🎬 Scenes, for the two or three slides that carry the finding

New in 1.3.0. A scene acts the point out for a few seconds, then leaves the finished slide. Pressing next skips it, going
back doesn't replay it, and anyone with reduced motion gets the finished slide straight away.

The first six clips in [the effects page](docs/effects.md) are scenes, and so are the crowd of names, the race and the travelling dot below them
(new in 1.7.0).

## 🎼 Five rules that make it feel produced

1. **One order on every slide:** eyebrow, headline, supporting line, main visual, details, then any slow loops.
2. **Done by about 3 seconds.** Past that, the room is waiting for the slide instead of reading it. A scene takes 3 to 6,
   which is why a deck gets two or three of them.
3. **Two easing curves, not ten:** a fast-out, long-settle curve for movement, a slow-fast-slow one for wipes and
   lines, and a spring only for things that pop.
4. **Loops are quiet and slow** (5 to 26 seconds), and only on covers, chapters, closes and diagrams.
5. **One hero motion per slide.** A slide whose numbers count up doesn't also need a ribbon scrolling past.

## 🕹️ What's underneath

| | |
|---|---|
| 🖱️ **One gesture, one slide** | A trackpad flick, a mouse-wheel notch, an arrow key or a swipe moves exactly one slide, never three. `R` replays a slide's entrance, `F` goes fullscreen, `T` switches light and dark in `scrapbook`, `quest` and `cream`. Space or Enter on a button you've tabbed to presses it and leaves the deck where it is; after a mouse click they move the deck as usual. |
| 🫥 **Reduced motion** | Viewers who asked their system for less motion get each slide finished: numbers at their final value, lines drawn, no travelling dots, nothing cycling. |
| 📦 **One file to send** | `deck.py bundle` inlines the CSS, the script and every image, so the deck survives being emailed or dropped in a chat. |
| 🎨 **Motion follows your colours** | Every colour, weight and glow is a token. Three soft palettes are shown in [the clips](docs/effects.md) (`scrapbook`, `quest`, `cream`); three plainer ones (`ember`, `neon`, `mono`) stay in the kit. Your own look is one copied block of variables. |
| 📒 **`scrapbook` and 🌙 `quest`** | `scrapbook`: peach paper, handwritten Caveat titles, washi tape on cards, dot-paper backgrounds and a heart riding the progress bar. `quest`: a night sky, Nunito titles with pixel-font labels, twinkling stars and a pixel star on the progress bar. Both use small rounded tags instead of spaced capitals, and each has its own tab icon. |
| ☀️ **`cream`, light and dark** | Warm cream slides with terracotta, friendly display type (Cabinet Grotesk over Satoshi) and a pixel calendar mascot in the corner. `T` turns the cream slides dark brown and back; it follows the system until you switch. |
| 📐 **A fixed stage** | Slides are drawn on a 1920×1080 stage that scales to any window with even bars, so nothing reflows between your laptop and the projector. |

## 🚀 Install

The two commands at the top install it as a plugin.

<details><summary>Or clone it as a plain skill</summary>

```bash
git clone --depth 1 https://github.com/wan-huiyan/swoosh-that-deck.git /tmp/swoosh-that-deck
mkdir -p ~/.claude/skills && cp -R /tmp/swoosh-that-deck/plugins/swoosh-that-deck/skills/swoosh-that-deck ~/.claude/skills/swoosh-that-deck
```
</details>

## 💬 Using it

> *"Add swoosh motion to my deck at `talk/deck.html`."* (a reveal.js deck keeps its slides)
> *"Turn these notes into an HTML deck. Design the slides first, then add the motion."*
> *"Slide 6 is about how orders flow to the warehouse. Make the flow draw itself."*

For a new deck, Claude starts from a blank page with the stage and script wired up (`deck.py new`), not from a
finished deck with the words swapped. The [motion catalogue](https://wan-huiyan.github.io/swoosh-that-deck/) is
there to watch every motion working and copy its markup; each of its slides is labelled with the motions on it.

## ✅ Checks that can fail

```bash
bash scripts/check.sh            # offline: manifests, tools, bundling, catalogues up to date
BROWSER=1 bash scripts/check.sh  # + the deck checks in headless Chromium, two decks at a time (CI: one machine per deck); needs playwright and pillow
```

The deck check scrolls, flicks, presses keys and swipes, and fails if any gesture moves more or less than one
slide. It plays every scene, skips it, replays it, and fails if one doesn't end on the finished slide. Then it turns
reduced motion on and fails if any element is hidden or any number short of its final value.
`film.py` saves a strip of frames per slide, because a passing check doesn't prove a slide looks right, and `compare.py`
names every slide that differs from your last good build, because editing one slide can quietly break another.
`motion_diff.py` names every slide that moves less than it used to, so a redesign can't quietly lose an animation.

## ⚠️ Limitations

- **HTML only.** No PowerPoint or Google Slides; the motion is CSS and a small script.
- **Slides live on a fixed stage.** A deck built as a scrolling web page has to be moved onto the 1920×1080 stage
  first. The one exception is reveal.js, which gets a smaller set of motions: no scenes, themes, mascot, buddy or films,
  and no Markdown slides. On reveal.js's own demo talk, [plain Claude did better](proof/beside-plain-claude/) than version 1.11.1, and
  then better than 1.12.0: two blind markers preferred it in all four pairs of decks, though one pair was close to a coin toss.
- **Fonts load from Google Fonts** (Fontshare for `cream`), so a deck opened offline falls back to system fonts.
  `mono` uses Helvetica Neue, which Windows swaps for Arial (no light weight).
- **A 16:9 deck is small on a phone held upright** (about a fifth of full size). For reading on a phone, send a
  scrolling page alongside the deck.
- **One explainer, step by step, inside a slide** is a different job: use
  [wiggle-that-diagram](https://github.com/wan-huiyan/wiggle-that-diagram).
- **Restraint is a rule, not a lock.** The skill tells Claude one hero motion per slide, but it can't stop a person
  adding a marquee to every slide.

## 🧰 Dependencies

| | Needed for | Without it |
|---|---|---|
| Python 3 | `deck.py new`, `catalogue`, `bundle` | Copy `kit/` and `shell.html` by hand |
| [Playwright](https://playwright.dev/python/) + Chromium | `check_deck.py`, `film.py`, `compare.py`, `motion_diff.py`, `thumbs.py` | The deck works; you just can't run the checks |
| Pillow | `film.py` frame strips, `compare.py`, `thumbs.py`, `check_reveal.py` | Watch the deck yourself instead |

## 🔗 Related

- [**wiggle-that-diagram**](https://github.com/wan-huiyan/wiggle-that-diagram): a captioned explainer animation to drop inside one slide.
- [**cutify-this**](https://github.com/wan-huiyan/cutify-this): its `inspire-that-deck` skill has ideas for a cute deck.

## 🙏 Credits

The motion vocabulary was learned by studying a hand-built HTML pitch deck made by colleagues, and rebuilt here as
reusable classes. The plant shop in the catalogue, its people and its numbers are made up.

## 📜 Version history

- **1.12.2** (Dec 2026): the test on somebody else's reveal.js talk, [run again with 1.12.0](proof/beside-plain-claude/): plain Claude won all four pairs, two of
  them clearly. The README
  and the skill now say so, and `references/reveal.md` lists what the plain decks did better. No change to the kit.
- **1.12.1** (Dec 2026): the ◐ ← → buttons at the bottom right can be seen on light slides. They were white on nearly clear white; now they are
  solid, in each theme's own dark colour, with a light edge that shows on dark slides and on the black around the slide. They also show when you
  tab to them. `check_deck.py` measures them on every slide colour, in light and dark. Decks already built don't change: bundle them again with the
  new `kit/motion.css`.
- **1.12.0** (Dec 2026): fixes for reveal.js decks, found by [a test on somebody else's talk](proof/beside-plain-claude/) that this skill lost to plain Claude.
  Slides no longer sit too high after a refresh, a link to a slide or a window resize, and `?view=print` prints correctly. `deck.py bundle` now copes with
  file names in code samples, theme links with an `id`, stylesheets that import others, and pictures in a `style` attribute. `check_reveal.py` now opens slides by
  address, resizes the window and compares both print views, so it fails on the old faults. `adapt` copies the chart files
  only with `--charts`. New advice for a finished talk: move few slides. Decks on the kit's own stage behave as before.
- **1.11.1** (Dec 2026): the `sign` a progress-bar buddy holds no longer covers an eye, on any of the 40 characters, and long words stay on
  the board. With a sign the bar stops a little sooner, so the sign stays clear of the slide counter. Decks already built don't change.
- **1.11.0** (Dec 2026): add motion to a reveal.js deck without rebuilding it (`deck.py adapt`, `kit/host.css`,
  `check_reveal.py`): entrances, rising words, count-ups, the key number, highlights, drawn lines and chart motions;
  no scenes or themes there. `deck.py bundle` now leaves CDN links alone instead of stopping on them.
- **1.10.0** (Dec 2026): the progress-bar buddy can be any of 40 characters (it was 8), in clothes you choose with `data-wear`, with four new faces
  (`wink`, `shy`, `grumpy`, `cool`). The drawings are a checked copy of the ones in [cutify-this](https://github.com/wan-huiyan/cutify-this). Every old name still
  works. A bundled deck grows by 29 KB (10 KB zipped). Decks already built don't change.
- **1.9.0** (Dec 2026): a buddy on the progress bar (`buddy.js`): eight characters that walk when the slide changes, dangle when dragged and
  change face as the deck goes on, or per slide with `data-mood`. On by default in the three soft themes (delete `data-buddy` for the dot).
  Decks already built don't change.
- **1.8.0** (Dec 2026): six chart motions (`charts.js`, `charts.css`; catalogue slides 27 to 31): numbers that ride their bars, a dot on the tip of a line
  as it draws, blocks of 100 side by side, a gap that opens, a table that fills by column, and a sum that builds. Each comes with why it works and
  when to leave it out. Decks already built don't change.
- **1.7.0** (Dec 2026): three more scenes (a crowd of real names that sorts itself, a race, one dot that travels from slide to slide), a dot
  you can drag along a scale, a "24% more" bar, a progress bar you can drag with a picture of each slide, and fifteen moving backgrounds
  drawn in code. New tools: `motion_diff.py` (did a redesign lose any motion?) and `thumbs.py`. Decks already built don't change.
- **1.6.0** (Dec 2026): two new themes, `scrapbook` (now the default) and `quest`, with their own fonts, tab icons, and a heart
  or star riding the progress bar. The soft themes (`scrapbook`, `quest`, `cream`) swap the corporate-deck pieces for their
  own: rounded tags instead of spaced capitals, dot paper or stars instead of a grid, solid instead of outlined numbers.
  New status pieces (`.bento`, `.ptile`, `.pchip`, `.pcal`, `.ask`, `.pnote`) on catalogue slide 20. The demos and README
  clips now show the soft themes only; `ember`, `neon` and `mono` stay in the kit.
- **1.5.1** (Dec 2026): the key number now eases into its peak and out again, step by step, so it swells and settles
  instead of popping and fading.
- **1.5.0** (Dec 2026): `.keynum` marks the one number to read. After the bars grow and the counts land, it grows 12%, flashes amber
  and settles back in the accent colour, so the eye lands on it last. Reduced motion keeps the accent colour only.
- **1.4.1** (Dec 2026): the `cream` theme loads each font with its own link. Asked for both in one link, Fontshare sent the wrong
  body font. To fix a deck you already made, split its Fontshare link into one link per font.
- **1.4.0** (Dec 2026): `data-rowlight` lights up the row under the mouse in any table, grid or list, so a presenter can point at
  one row of many. Bar charts already did this; tables now can too.
- **1.3.0** (Dec 2026): scenes. Five that act out a finding before the slide settles (`.opener`, `.crowd`, `.split data-full`,
  `.lanes`, `data-stage`), and `__deck.scene` to write your own. Smaller pieces: counters that start from an earlier
  value (`data-from`), `.split` bars, `.people` crowds, a `.seg` switch that can show itself once (`data-once`), a `.nudge`
  ring, and a logo pair for light and dark slides. `compare.py` names the slides an edit changed, and the deck check now
  tests every scene. The catalogue has 20 slides; the first 13 look exactly as before.
- **1.2.0** (Dec 2026): a fourth theme, `cream`: warm cream and terracotta, Cabinet Grotesk titles over Satoshi,
  a light / dark switch on `T` (or the ◐ button), and a pixel calendar mascot in the wordmark. New pieces for every
  theme: `.says` (the mascot springs up and a speech bubble rises after) and `.pp` (a tiny drawing in a pill inside a
  headline). Space or Enter on a button you've tabbed to now presses it instead of also moving the deck, and a mouse click on a
  button gives the keys back to the deck. The deck check no
  longer fails a correct counter that starts with a typographic minus (`data-pre="−"`). The catalogue has 14 slides.
- **1.1.1** (Dec 2026): cards with a hover lift (`class="card lift a"`) now play their entrance and stagger; before,
  the hover rule replaced the entrance and they appeared at once.
- **1.1.0** (Dec 2026): motion first. `deck.py new` gives a blank deck to design on; the old demo is now the motion
  catalogue (`deck.py catalogue`), with each slide labelled by its motions. `R` now really replays an entrance
  (before, most elements barely moved). The deck check handles decks shorter than five slides.
- **1.0.0** (Dec 2026): first public release.

## License

[MIT](LICENSE)
