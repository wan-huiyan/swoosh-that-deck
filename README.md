<h1 align="center">swoosh-that-deck 💨</h1>
<p align="center"><em>A Claude Code skill that gives your HTML slides motion that carries their point.</em></p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/wan-huiyan/swoosh-that-deck" alt="license"/></a>
  <a href="https://github.com/wan-huiyan/swoosh-that-deck/actions/workflows/test.yml"><img src="https://github.com/wan-huiyan/swoosh-that-deck/actions/workflows/test.yml/badge.svg" alt="tests"/></a>
  <a href="https://claude.com/claude-code"><img src="https://img.shields.io/badge/Claude_Code-skill-orange" alt="Claude Code skill"/></a>
</p>

> **You design the slides; swoosh-that-deck gives Claude the motion that makes each one land: the number counts
> up, the flow draws itself, the phrase that matters gets its highlight, and nothing moves just to move.**

<p align="center"><b><a href="#-install">Install</a> · <a href="#-more-effects-moving">More effects, moving</a> · <a href="https://wan-huiyan.github.io/swoosh-that-deck/">Open the motion catalogue</a></b></p>

<table>
<tr>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/cream.html#15"><img src="docs/readme/crowd.gif" width="100%" alt="Grey dots scattered on a cream slide gather into two bars, then sort themselves into terracotta regulars and sand first-time buyers."/></a><br/><sub><b>The mix changed</b>: a crowd gathers into the bars, then sorts itself</sub></td>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/scrapbook.html#16"><img src="docs/readme/split.gif" width="100%" alt="18% fills the whole screen in handwritten type, a pink 12 takes two thirds of it, then everything shrinks into one bar on the slide."/></a><br/><sub><b>One part explains most of it</b>: it fills the screen, then shrinks into the bar</sub></td>
</tr>
<tr>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/quest.html#17"><img src="docs/readme/lanes.gif" width="100%" alt="A clock line runs along two rows on a night-blue slide, pauses on the stocktake date while two notes pop in, then runs on in gold."/></a><br/><sub><b>Earlier, not fewer</b>: one clock runs along both years and pauses on the date</sub></td>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/cream.html#18"><img src="docs/readme/stage.gif" width="100%" alt="Four cards take the middle of the slide one at a time, small figures light up in each, and each goes to its place in the row."/></a><br/><sub><b>One at a time</b>: each card takes the stage while its people light up</sub></td>
</tr>
<tr>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/quest.html#14"><img src="docs/readme/opener.gif" width="100%" alt="A giant solid 2 fills with gold beside the words Who came back, then a circle closes into the heading of the next slide."/></a><br/><sub><b>A chapter opens</b>, then closes into the slide’s own heading</sub></td>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/scrapbook.html#19"><img src="docs/readme/switch.gif" width="100%" alt="On a paper-white slide, a switch moves by itself from Same date to Same weekday, and minus 22% becomes plus 4%."/></a><br/><sub><b>A switch shows itself once</b>: the misleading view, then the fair one</sub></td>
</tr>
</table>
<p align="center"><b>🐱 Forty characters for the progress bar, and clothes</b></p>

<table>
<tr>
<td colspan="2" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/scrapbook.html"><img src="docs/readme/buddy.gif" width="100%" alt="A pink heart sleeps at the start of the progress bar, wakes and walks when the slide changes, dangles from the pointer while the name of each slide shows above it, squeezes its eyes shut when pulled fast, gets dizzy when shaken, and lands."/></a><br/><sub><b>A buddy instead of a dot</b>: it walks from slide to slide. Pick it up, pull it fast, shake it, let it go</sub></td>
</tr>
<tr>
<td colspan="2" align="center" valign="top"><img src="docs/readme/buddies.gif" width="100%" alt="Forty small characters in five rows, from a cat and a capybara to a boba tea and a robot, get dressed in hats, scarves and glasses, then go through their faces together: happy, heart-eyed, surprised, partying and asleep."/><br/><sub><b>Forty to choose from, 21 things to wear and 11 to hold</b>: <code>data-buddy="fox" data-wear="scarf, coffee"</code>. Set the face for a slide with <code>data-mood="worried"</code></sub></td>
</tr>
</table>
<p align="center"><b>📊 Charts that show the comparison</b></p>

<table>
<tr>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/scrapbook.html#27"><img src="docs/readme/ride.gif" width="100%" alt="Columns and rows grow on a peach slide, each number riding the end of its bar and counting up with it."/></a><br/><sub><b>Numbers that ride their bars</b>: each one counts in step with its bar</sub></td>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/quest.html#28"><img src="docs/readme/tip.gif" width="100%" alt="On a night-blue slide a shaded band wipes in, then two lines draw across it with a dot on each tip."/></a><br/><sub><b>Who gets there sooner</b>: a dot on the tip of each line, over the weeks that matter</sub></td>
</tr>
<tr>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/cream.html#29"><img src="docs/readme/hundred.gif" width="100%" alt="Two blocks of 100 dots light up side by side; one stops at 12, the other carries on to 34."/></a><br/><sub><b>34 of 100, against 12</b>: two hundreds light up together, and one stops early</sub></td>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/scrapbook.html#30"><img src="docs/readme/gap.gif" width="100%" alt="On each row a second dot slides out from the first, and its number counts from one value to the other."/></a><br/><sub><b>A gap that opens</b>: the second dot slides out from the first</sub></td>
</tr>
</table>
<p align="center"><b>🪄 Sort, race, journey, pick, a draggable bar and moving backgrounds</b></p>

<table>
<tr>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/scrapbook.html#21"><img src="docs/readme/sort.gif" width="100%" alt="Thirty plant names in one mixed crowd fly into four labelled groups."/></a><br/><sub><b>These are really four groups</b>: real names in one crowd, then each flies to its own</sub></td>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/quest.html#22"><img src="docs/readme/race.gif" width="100%" alt="On a night-blue slide two bars start together; the label printer finishes eight times sooner, a gold 8x appears large and shrinks into the slide."/></a><br/><sub><b>8x faster</b>: two bars race at the real ratio, then the number lands</sub></td>
</tr>
<tr>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/cream.html#23"><img src="docs/readme/journey.gif" width="100%" alt="A terracotta dot moves along a line to the next stop; on the next slide it carries on from there."/></a><br/><sub><b>One dot, slide to slide</b>: the same journey carries on across slides</sub></td>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/cream.html#25"><img src="docs/readme/pick.gif" width="100%" alt="A dot is dragged along a scale from One visit to All year; the nearest card lights up and the others dim."/></a><br/><sub><b>A dot you can drag</b>: the matching card lights up and stays lit</sub></td>
</tr>
<tr>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/quest.html#8"><img src="docs/readme/scrub.gif" width="100%" alt="The star on the progress bar is dragged and a small picture of each slide shows above it."/></a><br/><sub><b>A progress bar you can drag</b>: it names each slide, and shows its picture once you've run <code>thumbs.py</code></sub></td>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/quest.html#26"><img src="docs/readme/films.gif" width="100%" alt="Five moving backgrounds in turn: a flock, a current, orbits, contour lines and a tower lighting up."/></a><br/><sub><b>Fifteen moving backgrounds</b>: drawn in code, so there is no video file to carry</sub></td>
</tr>
</table>

<p align="center"><b>▶ Play the live demo:</b> <a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/scrapbook.html#14">scrapbook</a> · <a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/quest.html#14">quest</a> · <a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/cream.html#14">cream</a><br/><sub>Each clip is the kit running on a made-up deck. Click one to open that slide live and press R to replay it.</sub></p>

For people whose HTML slides are built by Claude and who present them live. You say what each slide has to say; Claude
picks motion that shows it, and browser checks fail if a gesture skips a slide or a slide ends unfinished.

## 🎟️ Better together: inspire-that-deck

<p align="center"><a href="https://wan-huiyan.github.io/cutify-this/site/slides/bake-sale.html"><img src="docs/readme/bake-sale.gif" width="760" alt="A made-up slide deck about a bake sale. A penguin pops up behind a sign while its number counts to 90; chicks queue up as a bar chart; a customer's words arrive on torn paper and two of them are highlighted; an Agreed stamp lands on the decision; a job is ticked off. A small heart walks along the progress bar"/></a>
<br/><sub>The penguin, the chicks, the torn paper and the stamp are from <a href="https://github.com/wan-huiyan/cutify-this/tree/main/plugins/inspire-that-deck">inspire-that-deck</a>. The counting, the highlight, the headlines and the progress bar are from here. <a href="https://wan-huiyan.github.io/cutify-this/site/slides/bake-sale.html">Open the deck →</a></sub></p>

**[inspire-that-deck](https://github.com/wan-huiyan/cutify-this/tree/main/plugins/inspire-that-deck) picks what goes on the slide; swoosh-that-deck makes it
move.** It has 27 cute pieces, each with when to use it and when to skip it. Each skill works without the other.

```bash
/plugin marketplace add wan-huiyan/cutify-this
/plugin install inspire-that-deck@wan-huiyan-cutify-this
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

Most of these are moving in the clips on this page, and all of them are in
[the motion catalogue](https://wan-huiyan.github.io/swoosh-that-deck/).

<table>
<tr>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/scrapbook.html#5"><img src="docs/readme/swoosh.gif" width="100%" alt="A paper slide sinks and dims as the next slide rises from the bottom, then its three handwritten numbers count up."/></a><br/><sub><b>Slides swoosh in</b>: the next one rises while this one sinks and dims</sub></td>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/quest.html#1"><img src="docs/readme/letters.gif" width="100%" alt="On a night-sky cover with twinkling stars, the title rises letter by letter and three pills spring up beside it."/></a><br/><sub><b>Letters rise</b> out of a mask, then the faces spring in</sub></td>
</tr>
<tr>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/scrapbook.html#4"><img src="docs/readme/highlight.gif" width="100%" alt="A handwritten headline rises word by word, then a rose block wipes in behind its last words and four taped cards rise in."/></a><br/><sub><b>The phrase that matters gets the highlight</b>, after the headline lands</sub></td>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/quest.html#5"><img src="docs/readme/countup.gif" width="100%" alt="On a lilac slide, three figures count up from zero under pixel-font labels."/></a><br/><sub><b>Numbers count up</b>, keeping units and thousands separators</sub></td>
</tr>
<tr>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/scrapbook.html#6"><img src="docs/readme/flow.gif" width="100%" alt="On a plum diagram, two sources slide in, wires draw to a potting bench, and pink dots travel along them."/></a><br/><sub><b>Flows draw themselves</b>, then dots keep travelling along them</sub></td>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/quest.html#7"><img src="docs/readme/timeline.gif" width="100%" alt="A rail grows left to right with a gold dot riding its tip, steps rise under it, and timeline points light one by one."/></a><br/><sub><b>Steps light up in order</b>: a rail grows, then a timeline</sub></td>
</tr>
<tr>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/scrapbook.html#8"><img src="docs/readme/bars.gif" width="100%" alt="On a plum slide, seven pink bars grow from zero with striped ranges and a calendar of day tiles springs in."/></a><br/><sub><b>Bars grow from zero</b>; the month's tiles spring in</sub></td>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/quest.html#3"><img src="docs/readme/iris.gif" width="100%" alt="A chapter slide opens as a circle from the centre, pixel squares spring in, and a giant gold 01 fills from the bottom."/></a><br/><sub><b>Chapters open with an iris</b>; the big number fills from below</sub></td>
</tr>
<tr>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/cream.html#13"><img src="docs/readme/said.gif" width="100%" alt="A cream slide rises in: its headline carries a small sun drawn in a pill, minus 18% counts up, then a pixel calendar mascot springs up and a speech bubble rises beside it."/></a><br/><sub><b>A mascot says the point</b>; a tiny picture rides in the headline</sub></td>
<td width="50%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/cream.html#4"><img src="docs/readme/modes.gif" width="100%" alt="A cream slide with a highlighted headline and four cards turns dark brown when T is pressed, then back to cream."/></a><br/><sub><b>Light and dark on T</b>, in the cream theme</sub></td>
</tr>
</table>

## 🎬 Scenes, for the two or three slides that carry the finding

A scene acts the point out for a few seconds, then leaves the finished slide. Pressing next skips it, going
back doesn't replay it, and anyone with reduced motion gets the finished slide straight away.

The first six clips at the top of this page are scenes, and so are the crowd of names, the race and the travelling dot below them.

## ✨ More effects, moving

Eighteen more, on top of the clips above. Click one to open a slide that uses it, live.

### Hover and click

<table>
<tr>
<td width="33%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/cream.html#8"><img src="docs/readme/rowlight.gif" width="100%" alt="A pointer moves down a table of six plants; the row under it gets a soft tint, its name turns terracotta and its bar glows."/></a><br/><sub><b>The row under the mouse lights up</b>: in any table, grid or list</sub></td>
<td width="33%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/quest.html#8"><img src="docs/readme/barhover.gif" width="100%" alt="A pointer moves down seven gold bars; the one under it lights up and its label turns gold."/></a><br/><sub><b>Bars glow</b>: as the mouse runs down them</sub></td>
<td width="33%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/quest.html#4"><img src="docs/readme/lift.gif" width="100%" alt="A pointer crosses four cards and each one rises as it passes."/></a><br/><sub><b>Cards lift</b>: when you point at them</sub></td>
</tr>
<tr>
<td width="33%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/scrapbook.html#9"><img src="docs/readme/accordion.gif" width="100%" alt="A pointer clicks three columns in turn; each widens and shows its text while the others narrow."/></a><br/><sub><b>Columns open</b>: one at a time, on a timer or a click</sub></td>
<td width="33%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/cream.html#10"><img src="docs/readme/tabs.gif" width="100%" alt="Three tabs take turns by themselves; a line fills under the active one and its panel fades in."/></a><br/><sub><b>Tabs take turns</b>: with a line that counts down</sub></td>
<td width="33%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/quest.html#19"><img src="docs/readme/nudge.gif" width="100%" alt="A soft ring pulses around the second half of a switch, then the switch moves and minus 22% becomes plus 4%."/></a><br/><sub><b>A ring says press me</b>: and stops after the first click</sub></td>
</tr>
</table>

### Arriving

<table>
<tr>
<td width="33%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/quest.html#5"><img src="docs/readme/entrances.gif" width="100%" alt="Eight labelled cards arrive one after another, each in its own way: up, down, left, right, scale, pop, mask and blur."/></a><br/><sub><b>Eight ways in</b>: rise, drop, slide, grow, spring, wipe, sharpen</sub></td>
<td width="33%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/scrapbook.html#2"><img src="docs/readme/agenda.gif" width="100%" alt="Lines run from a rail to four agenda items in handwritten type, then a highlight walks down them one by one."/></a><br/><sub><b>An agenda draws itself</b>: then lights one item at a time</sub></td>
<td width="33%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/cream.html#12"><img src="docs/readme/marker.gif" width="100%" alt="A large headline rises, a terracotta marker stroke sweeps under one word, and a frame wipes up below."/></a><br/><sub><b>A marker sweeps</b>: under the words that matter</sub></td>
</tr>
<tr>
<td width="33%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/quest.html#8"><img src="docs/readme/tiles.gif" width="100%" alt="Twenty-one day tiles spring in one after another, with two of them highlighted in gold and pink."/></a><br/><sub><b>Tiles spring in</b>: one by one, for days or a grid</sub></td>
<td width="33%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/cream.html#18"><img src="docs/readme/people.gif" width="100%" alt="A hundred small grey figures; seventeen turn terracotta one by one, then the line 17 in 100 came back rises."/></a><br/><sub><b>17 in every 100</b>: light up one by one</sub></td>
<td width="33%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/scrapbook.html#5"><img src="docs/readme/back.gif" width="100%" alt="A slide sinks away as the previous paper slide drops in from the top."/></a><br/><sub><b>Going back</b>: drops the last slide in from the top</sub></td>
</tr>
</table>

### Always moving, quietly

<table>
<tr>
<td width="33%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/scrapbook.html#1"><img src="docs/readme/mesh.gif" width="100%" alt="Pink, lilac and butter clouds drift slowly behind a cover while hearts and sparkles float up."/></a><br/><sub><b>Covers drift</b>: colour clouds and breathing pills</sub></td>
<td width="33%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/quest.html#6"><img src="docs/readme/orbit.gif" width="100%" alt="A hub with two gold dots circling it, wired to three outputs on a starry slide."/></a><br/><sub><b>A hub turns</b>: with dots arriving along its wires</sub></td>
<td width="33%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/quest.html#12"><img src="docs/readme/livedash.gif" width="100%" alt="Gold dashes march from a box called Till to one called Shop report, above a pulsing dot marked Live."/></a><br/><sub><b>Data on the move</b>: marching dashes and a live dot</sub></td>
</tr>
<tr>
<td width="33%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/quest.html#11"><img src="docs/readme/marquee.gif" width="100%" alt="Two rows of rounded labels scroll past each other in opposite directions."/></a><br/><sub><b>Ribbons scroll</b>: in opposite directions</sub></td>
<td width="33%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/scrapbook.html#32"><img src="docs/readme/stack.gif" width="100%" alt="The word thanks repeats in a tall scrolling column in handwritten type, with hearts floating up behind it."/></a><br/><sub><b>A word column scrolls</b>: for the last slide</sub></td>
<td width="33%" align="center" valign="top"><a href="https://wan-huiyan.github.io/swoosh-that-deck/demo/cream.html#13"><img src="docs/readme/moods.gif" width="100%" alt="Three pixel calendars with faces spring up: happy, hmm and wow."/></a><br/><sub><b>A mascot with moods</b>: happy, hmm and wow</sub></td>
</tr>
</table>

Hover effects need a mouse, so nothing important hides behind them: on a touchscreen the slide is already complete.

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
| 🎨 **Motion follows your colours** | Every colour, weight and glow is a token. Three soft palettes are shown in the clips above (`scrapbook`, `quest`, `cream`); three plainer ones (`ember`, `neon`, `mono`) stay in the kit. Your own look is one copied block of variables. |
| 📒 **`scrapbook` and 🌙 `quest`** | `scrapbook`: peach paper, handwritten Caveat titles, washi tape on cards, dot-paper backgrounds and a heart riding the progress bar. `quest`: a night sky, Nunito titles with pixel-font labels, twinkling stars and a pixel star on the progress bar. Both use small rounded tags instead of spaced capitals, and each has its own tab icon. |
| ☀️ **`cream`, light and dark** | Warm cream slides with terracotta, friendly display type (Cabinet Grotesk over Satoshi) and a pixel calendar mascot in the corner. `T` turns the cream slides dark brown and back; it follows the system until you switch. |
| 📐 **A fixed stage** | Slides are drawn on a 1920×1080 stage that scales to any window with even bars, so nothing reflows between your laptop and the projector. |

## 🚀 Install

In Claude Code, type these two lines, one at a time:

```bash
/plugin marketplace add wan-huiyan/swoosh-that-deck
```

```bash
/plugin install swoosh-that-deck@wan-huiyan-swoosh-that-deck
```

<details><summary>Or clone it as a plain skill</summary>

```bash
git clone --depth 1 https://github.com/wan-huiyan/swoosh-that-deck.git /tmp/swoosh-that-deck
mkdir -p ~/.claude/skills && cp -R /tmp/swoosh-that-deck/plugins/swoosh-that-deck/skills/swoosh-that-deck ~/.claude/skills/swoosh-that-deck
```
</details>

## 🔌 Where it works, and reveal.js

It is for decks you build with it. The kit draws slides on a fixed 1920×1080 stage that scales to the window, so a deck built
as a web page has to be moved onto that stage first.

**A finished [reveal.js](https://revealjs.com) talk? Don't use this skill. Ask Claude this:**

> Add motion to this talk where it helps the point of a slide. Don't change my words, my layout, my theme or how the keys work.

On the one talk we tested, Claude with only that request [beat Claude with this skill in all four pairs of decks](proof/beside-plain-claude/), two of them clearly. Say what to
leave alone: with only "make it better", both decks we tried had their words rewritten. "Add some motion to this talk" kept the words in all four, but moved more slides (10 to 14, against 6 to 8).

## 💬 Using it

> *"Add swoosh motion to my deck at `talk/deck.html`."*
>
> *"Turn these notes into an HTML deck. Design the slides first, then add the motion."*
>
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

## ⚠️ Limitations

- **HTML only.** No PowerPoint or Google Slides; the motion is CSS and a small script.
- **Slides live on a fixed stage.** A deck built as a scrolling web page has to be moved onto the 1920×1080 stage
  first. Versions 1.11.0 to 1.12.2 could also add motion to a reveal.js deck; that part [lost to plain Claude](proof/beside-plain-claude/) and is gone.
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
| Pillow | `film.py` frame strips, `compare.py`, `thumbs.py` | Watch the deck yourself instead |

## 🔗 Related

- [**wiggle-that-diagram**](https://github.com/wan-huiyan/wiggle-that-diagram): a captioned explainer animation to drop inside one slide.
- [**cutify-this**](https://github.com/wan-huiyan/cutify-this): cute things for pages, tabs, READMEs and apps, and inspire-that-deck (above).

## 🙏 Credits

The motion vocabulary was learned by studying a hand-built HTML pitch deck made by colleagues, and rebuilt here as
reusable classes. The plant shop in the catalogue, its people and its numbers are made up.

## 📜 Version history

- **2.0.1** (Dec 2026): the skill now points to its companion, [inspire-that-deck](https://github.com/wan-huiyan/cutify-this/tree/main/plugins/inspire-that-deck), for a stamp, a sticky
  note or a character with a sign, and says how to use the two together. No change to the kit.
- **2.0.0** (Dec 2026): the reveal.js part is gone (`deck.py adapt`, `kit/host.css`, `check_reveal.py`, `references/reveal.md`), because
  plain Claude [did better without it](proof/beside-plain-claude/). The README gives the request that won. Everything for decks on the kit's own stage is as
  before, and decks already built don't change. If you need the old part, it is in the tag `v1.12.2`.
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
