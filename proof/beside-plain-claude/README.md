# Beside plain Claude, on somebody else's reveal.js talk

24 December 2026. The deck is reveal.js's own 41-slide demo talk (version 5.2.1, by Hakim El Hattab and contributors,
MIT). Two fresh agents got the same request, one with this skill (1.11.1) and one without:

> "Add motion to this talk where it helps the point of a slide. Don't change my words, my layout, my theme or how the
> keys work."

**Plain Claude won.** The reviewer would hand its version to the talk's author.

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

## What changed in 1.12.0

| Fault this deck exposed | Now |
|---|---|
| Slides too high after opening by address, refreshing or resizing | Fixed. Each of the 41 slides, opened by its address, sits where the original puts it (measured with a script of its own; the skill's checker opens only the slides that move) |
| `?view=print` cut a headline off | Fixed |
| `deck.py bundle` stopped on a picture named in a code sample, and left the theme out | Fixed. This talk's own files now all go into the one file; its pictures from the web stay links. A slide background that is a local picture or video is not put in, but listed |
| The checker missed all of this | It opens slides by address, resizes the window while they arrive, and compares both print views. It fails 1.11.1 on eight points, on this repository's own sample deck |
| reveal.js announced each slide change twice at phone width | Once |
| Motion on slides that didn't need it | The instructions now say: on somebody's finished talk, move few slides and leave the rest still |

**The comparison has not been run again with 1.12.0.** The faults are fixed and measured; whether the new instructions
pick better slides is not known.

What the skill is for is a deck built with it, on its own stage, with scenes and charts. That was not compared here.

## Limits

- One run per version, one deck, both by Claude Sonnet inside Claude Code with the author's own standing instructions loaded.
- One reviewer (Claude Opus), who knew which version was which. Headless Chromium only: no Safari, Firefox, real phone or projector.

Files: [`plain.html`](plain.html) and [`swoosh-1.11.1.html`](swoosh-1.11.1.html) are the two results as delivered. To open one, put it in
an unpacked copy of reveal.js 5.2.1 (the second also needs the kit folder of 1.11.1). [Licence of the talk](reveal.js-LICENSE.txt).
