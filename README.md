<h1 align="center">swoosh-that-deck 💨</h1>
<p align="center"><em>A Claude Code skill that gives your HTML slide deck the motion of a hand-built one: slides that swoosh in, letters that rise, numbers that count up, lines that draw themselves.</em></p>

<p align="center">
  <a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/ember.html"><img src="docs/hero.gif" width="880" alt="The ember demo deck for a made-up plant shop: the cover's letters rise and three team badges pop in, the agenda draws its lines, a chapter number fills from the bottom, a terracotta highlight wipes in behind words, three numbers count up, and glowing dots travel along the wires of a diagram."/></a>
  <br/><sub>The first six slides of the demo deck, as they play. <a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/ember.html">Open it and press → yourself</a></sub>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/wan-huiyan/swoosh-that-deck" alt="license"/></a>
  <a href="https://github.com/wan-huiyan/swoosh-that-deck/actions/workflows/test.yml"><img src="https://github.com/wan-huiyan/swoosh-that-deck/actions/workflows/test.yml/badge.svg" alt="tests"/></a>
  <a href="https://claude.com/claude-code"><img src="https://img.shields.io/badge/Claude_Code-skill-orange" alt="Claude Code skill"/></a>
</p>

> **Ask Claude for a deck and the motion comes as plain classes on plain HTML: `class="a" data-a="up"` to rise in,
> `class="kt"` for letters that rise out of a mask, `class="count" data-to="98.5"` to count up. One gesture moves
> exactly one slide, people who asked for less motion get the finished slide, and the whole deck bundles into one
> file you can email.**

<p align="center"><b><a href="#-install">Install</a></b> · <a href="https://wan-huiyan.github.io/swoosh-that-deck/">Try the three themes live</a></p>

## 🚀 Install

```bash
/plugin marketplace add wan-huiyan/swoosh-that-deck
/plugin install swoosh-that-deck@wan-huiyan-swoosh-that-deck
```

<details><summary>Or clone it as a plain skill</summary>

```bash
git clone https://github.com/wan-huiyan/swoosh-that-deck.git /tmp/swoosh-that-deck
cp -r /tmp/swoosh-that-deck/plugins/swoosh-that-deck/skills/swoosh-that-deck ~/.claude/skills/
```
</details>

Then ask Claude something like:

> *"Make an HTML deck from these notes, with the swoosh-that-deck motion, in the neon theme."*
> *"Add count-ups and a self-drawing diagram to slide 6 of my deck."*

## 🎬 What moves

| | Motion | How you ask for it |
|---|---|---|
| 💨 | **Slide changes** that rise in from the bottom while the old slide sinks and dims; an iris wipe for chapter dividers | automatic; `data-wipe` on a slide for the iris |
| 🔤 | **Letters that rise** out of a mask with a small tilt, one by one or word by word | `class="kt"` / `class="kt words"` |
| 🖍️ | **Highlights** that wipe in behind words, or a marker stroke that sweeps under them | `class="hlbox"` / `class="hl"` |
| 🔢 | **Numbers that count up**, keeping prefixes, suffixes and thousands separators | `<span class="count" data-to="1240" data-sep>` |
| ✏️ | **Lines that draw themselves**, with an optional glowing dot that keeps travelling along them | `<path class="draw" data-dot>` |
| 🪜 | **10 entrance styles** (rise, slide, scale, spring, wipe, blur-to-sharp, fade) with one stagger attribute for a whole row | `class="a" data-a="pop"`, `data-stagger="1.6,0.15"` |
| 🔁 | **Auto-cycling sets**: an accordion, a tab selector with a timer underline, a highlight that walks an agenda | `data-cycle data-every="5000"` |
| 🌫️ | **20 components with motion built in**: drifting colour mesh, bar charts that grow, timelines that light up, a hub with orbit rings, endless chip ribbons, a scrolling stack of outlined words | see `SKILL.md` |

Every slide in the demo uses a different mix, so the demo deck is also the catalogue.

## 🎨 Three themes, one attribute

<p align="center"><img src="docs/themes.png" width="880" alt="The same three slides (cover, a statement with a highlight and four cards, and a diagram) in ember: warm charcoal and terracotta; neon: navy, green and yellow with glows; and mono: black and white with light titles and one violet accent."/></p>

`<body data-theme="ember">`, `"neon"` or `"mono"`. Every colour, font weight and glow is a token, so your own brand is
one copied block of variables. The wordmark in the corner is text, or an `<img>` of your logo.

## 🧭 How it works

1. **Start from the demo.** `deck.py new my-deck --theme neon` copies a 13-slide deck that uses every motion. Claude
   rewrites the slides for your content and deletes the ones you don't need.
2. **Follow one rhythm.** Every slide plays in the same order: eyebrow, headline, supporting line, main visual,
   details, then any slow loops. Entrances finish by about 3 seconds, and there are two easing curves, not ten.
3. **Bundle to one file.** `deck.py bundle my-deck/deck.html` inlines the CSS, the script and every local image, so
   the deck survives being emailed or dropped in a chat. Only the fonts load from Google Fonts.
4. **Check it.** `check_deck.py` drives the deck in headless Chromium: bursts of trackpad scroll, a mouse-wheel notch,
   arrow keys and swipes must each move exactly one slide, and with reduced motion on, every element must be visible
   with its final number. `film.py` saves a strip of frames per slide so you can see the entrance, not only trust it.

## ✅ Checks that can fail

```bash
bash scripts/check.sh            # offline: manifests, tools, bundling in all 3 themes, demos up to date
BROWSER=1 bash scripts/check.sh  # + the deck checks in headless Chromium (CI runs this one)
```

The published demos are rebuilt from the kit on every check and compared byte for byte, so a kit change that isn't
in the demos fails CI.

## ⚠️ Limitations

- **HTML only.** No PowerPoint or Google Slides export; the motion is CSS and a small script.
- **A fixed 1920×1080 stage.** The slide scales to the window with black bars; it is not a responsive web page.
  On a phone it works, but small text gets small.
- **Fonts load from Google Fonts**, so a deck opened offline falls back to system fonts. The `mono` theme uses
  Helvetica Neue, which Windows replaces with Arial (no light weight).
- **Not for one long explainer.** For a captioned, step-by-step animation of a mechanism inside one slide, use
  [wiggle-that-diagram](https://github.com/wan-huiyan/wiggle-that-diagram).
- **Motion needs restraint.** The skill tells Claude to keep one hero motion per slide and loops off dense content,
  but it can't stop you adding a marquee to every slide.

## 🧰 Dependencies

| | Needed for | Without it |
|---|---|---|
| Python 3 | `deck.py new` and `deck.py bundle` | Copy `kit/` and `template.html` by hand |
| [Playwright](https://playwright.dev/python/) + Chromium | `check_deck.py`, `film.py` | The deck works; you just can't run the checks |
| Pillow | `film.py` frame strips | Skip the strips and watch the deck yourself |

## 🔗 Related

- [**wiggle-that-diagram**](https://github.com/wan-huiyan/wiggle-that-diagram): a captioned explainer animation to drop inside one slide.
- [**cutify-this**](https://github.com/wan-huiyan/cutify-this): its `inspire-that-deck` skill has ideas for a cute deck (tape, polaroids, a pixel mascot).

## 🙏 Credits

The motion vocabulary was learned by studying a hand-built HTML pitch deck made by colleagues, and rebuilt here as
reusable classes. The demo shop, people and numbers are made up.

## 📜 Version history

- **1.0.0** (Dec 2026): first public release. Three themes, the 13-slide demo, `deck.py`, `check_deck.py`, `film.py`.

## License

[MIT](LICENSE)
