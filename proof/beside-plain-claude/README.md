# Beside plain Claude, on somebody else's reveal.js talk

24 December 2026. The deck is reveal.js's own 41-slide demo talk (version 5.2.1, by Hakim El Hattab and contributors,
MIT). Fresh agents got the same request, some with this skill and some without:

> "Add motion to this talk where it helps the point of a slide. Don't change my words, my layout, my theme or how the
> keys work."

**Plain Claude won both times: against version 1.11.1, and again against 1.12.0.** It is one talk, but on this evidence a
finished reveal.js talk is better done by Claude without this skill. What the skill is for is a deck built with it, on its
own stage, with scenes and charts. That was not compared here. Version 2.0.0 took the reveal.js part out because of this result.

## Does it need that exact request?

26 December 2026. Six more fresh agents, without the skill, got the same talk and one shorter line each. Nobody marked these decks. The slides that move were
counted by opening every slide in a browser and reading the added code.

| Request | Agents | Words | Slides that got motion |
|---|---|---|---|
| The one above (the four plain decks of the second round, below) | 2 Opus, 2 Sonnet | kept in all four | 6 to 8 of 41 |
| "Add some motion to this talk." | 2 Opus, 2 Sonnet | kept in all four | 10 to 14 of 41 |
| "I am giving this talk next week. Please make it better." | 1 Opus, 1 Sonnet | **rewritten in both**, with slides added and merged | Opus: 17 of 44. Sonnet: none of 37 (one background page it made has moving dots) |

- **"Make it better" is a gamble.** One of the two added motion without being asked, more than any other deck. Both rewrote the talk.
- **Most of the good ideas come without the longer request.** All four "add some motion" decks nudged the arrows without hiding them (one deck missed one of the
  three), let the bullets of the slide that says "No order here" arrive out of order, and brought the slide with the huge words FIT TEXT in from small or from the
  middle. But none of them touched "Transition Styles", which two of the longer-request decks acted out.
- **The longer request mostly holds back.** All four "add some motion" decks also moved the rows of the table and the closing slide, three moved the title slide, and
  one added drawings of its own to three slides. None of that happened with the longer request.

Limits: six decks, one talk. The agents had the author's own standing instructions loaded, as in the second round. Files, in [`short-requests/`](short-requests/):
the four "add some motion" decks open in an unpacked copy of reveal.js 5.2.1. The two "make it better" decks also need `talk-new/` or `talk-assets/`
beside them; the pictures and videos they made for themselves are left out.

## Second round: version 1.12.0, eight decks

Four decks with the skill and four without; in each group two by Claude Opus 5.6 and two by Claude Sonnet 5.6. They were put
in four pairs. Two markers (Claude Opus 5.6) compared each pair from frames and a list of measured facts, without knowing which
deck was which, and with the sides swapped between them.

| Pair | Marker 1 | Marker 2 | How sure, both |
|---|---|---|---|
| Opus, first | plain | plain | leaning |
| Opus, second | plain | plain | clear |
| Sonnet, first | plain | plain | clear |
| Sonnet, second | plain | plain | close to a coin toss |

| | With swoosh-that-deck 1.12.0 | Plain request |
|---|---|---|
| Words, elements, keys | unchanged in all four (`<span>`s added around the arrows) | unchanged in all four |
| Finished slides, reached by key | same as the original in all four | same in all four |
| **A slide opened by its own address, refreshed, or resized while it arrives** | **same as the original in all four** | two decks: one or two slides 8 to 10 px off |
| Printed with `?view=print`, each deck loaded three times | one slide 33 px off in 2 of 12 loads (the original against itself: 1 of 12) | the same slide 33 px off in 3 of 12 loads |
| Printed with `?print-pdf`; reduced motion | fine in all four | fine in all four |
| **Slides that move, and how many act out the slide's point** (both markers gave the same counts) | 5 of 6, 5 of 5, 4 of 6, 5 of 6 | **7 of 8, 6 of 7, 7 of 8, 5 of 6** |
| Slide overview closed again | one deck plays one slide again | two decks play every moving slide again |
| Phone width, where reveal.js scrolls | four slides still move, in all four | four slides move in one deck, none in three |
| Added to the deck | under 1 KB, plus a folder of about 40 KB beside it | 2.8 to 4.2 KB, no folder |

The faults found in 1.11.1 are gone, and the skill's decks had fewer measured faults. They lost on the motion itself:

- **The arrows went missing first.** The kit brings an element in: it is hidden, then it arrives. So an arrow that says "down" was a
  gap for the better part of a second. The plain decks left the arrow in place and nudged it the way it points.
- **The best slide was passed over.** On "Transition Styles", two plain decks let each name perform its own transition: Fade fades,
  Slide slides, Zoom zooms. None of the skill's decks touched that slide. Its advice to move few slides may be part of the reason.
- **The kit has no "grow to fit".** On the "FIT TEXT" slide all four had to write their own rule or make do. In one deck the
  words were nearly full size when they first showed, so it looked like a fade.
- In both Sonnet decks with the skill, the bullets of the unordered list ran over each other on the way in.

Limits: one talk, and the markers were sure in only two of the four pairs. They saw still frames, so they could not judge how
smooth a movement feels. The checks made slide by slide cover 14 of the 41 slides (all the ones that move); words, keys and print
cover them all. A shift or a moving slide counts only if two runs showed it. Headless Chromium only. The builders had the author's own standing instructions
loaded. The agent that measured and wrote this up knew which deck was which. Two of its measurements had to be
corrected. Before any marking, the 33 px print shift was taken out of the facts, because the original talk shows it against itself; it had been seen on
one deck with the skill and two plain ones. Then a first marking was started and stopped before either marker had given a verdict: its facts listed an 80 px shift in
a plain deck (Opus, second) that was only a slide measured before its motion had ended. Two new markers then got the corrected facts. Both corrections
helped the plain side more, and the plain side won, so weigh that.

Files, in [`1.12.0/`](1.12.0/): the eight decks as delivered. To open one, put it in an unpacked copy of reveal.js 5.2.1. The four
with the skill are folders: each also needs a `kit/` folder with `host.css` and `motion.js` from the tag `v1.12.0` beside the deck
(`sonnet-with-2` brings its own changed `motion.js`).

## First round: version 1.11.1, two decks

One agent with this skill (1.11.1) and one without. **Plain Claude won.** The reviewer would hand its version to the talk's author.

| | swoosh-that-deck 1.11.1 | Plain request |
|---|---|---|
| Words, keys, fragments, vertical slides, auto-animate, code, Markdown, speaker notes | unchanged | unchanged |
| Finished slides, reached by key | same, except 0.03% of the cover | same |
| **A slide opened by its own address, or refreshed** | **three slides sat 35 px too high** | same as the original |
| **Printed with `?view=print`** | **one headline cut off at the page edge** | same as the original |
| Printed with `?print-pdf`, reduced motion | fine | fine |
| Slides that move, and whether the motion acts out the slide | 8, of which 4 do; it missed the slide where motion explains most | 6, all of them |
| Slide overview closed again | fine | the slide goes blank and plays again |
| Phone width, where reveal.js scrolls | motion plays | no motion |
| Window resized while a slide arrives | three slides 35 px too high | one slide 9 px too low |
| Added to the deck | 1 KB, plus a 48 KB folder beside it | 2.5 KB, no script |

The skill's own checker passed its version and missed both faults.

### What changed in 1.12.0

| Fault this deck exposed | In 1.12.0 |
|---|---|
| Slides too high after opening by address, refreshing or resizing | Fixed. Each of the 41 slides, opened by its address, sits where the original puts it (measured with a script of its own; the skill's checker opened only the slides that move) |
| `?view=print` cut a headline off | Fixed |
| `deck.py bundle` stopped on a picture named in a code sample, and left the theme out | Fixed. This talk's own files now all go into the one file; its pictures from the web stay links. A slide background that is a local picture or video is not put in, but listed |
| The checker missed all of this | It opened slides by address, resized the window while they arrived, and compared both print views. It failed 1.11.1 on eight points, on a sample deck that was in this repository then |
| reveal.js announced each slide change twice at phone width | Once |
| Motion on slides that didn't need it | The instructions said: on somebody's finished talk, move few slides and leave the rest still |

The second round, above, tested these changes. Version 2.0.0 took the checker, the sample deck and the instructions out again.

### Limits of the first round

- One run per version, one deck, both by Claude Sonnet inside Claude Code with the author's own standing instructions loaded.
- One reviewer (Claude Opus), who knew which version was which. Headless Chromium only: no Safari, Firefox, real phone or projector.

Files: [`plain.html`](plain.html) and [`swoosh-1.11.1.html`](swoosh-1.11.1.html) are the two results as delivered. To open one, put it in
an unpacked copy of reveal.js 5.2.1 (the second also needs the kit folder of 1.11.1, at commit `88b0c94`). [Licence of the talk](reveal.js-LICENSE.txt).
