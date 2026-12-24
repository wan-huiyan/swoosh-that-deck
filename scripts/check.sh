#!/usr/bin/env bash
# check.sh - every check for swoosh-that-deck, one line each.
#
#   bash scripts/check.sh            offline checks (python3, node)
#   BROWSER=1 bash scripts/check.sh  also runs the deck checks in headless Chromium (needs: pip install playwright
#                                    && playwright install chromium)
#   BROWSER=1 DECKS="cream quest" bash scripts/check.sh  only these decks in the browser (CI gives each its own machine)
#
# Prints PASS / FAIL per check, then a total. Exits 1 if anything failed.
set -u
ROOT=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd); cd "$ROOT" || exit 2
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
PY=${PYTHON:-python3}; export PYTHONDONTWRITEBYTECODE=1
S=plugins/swoosh-that-deck/skills/swoosh-that-deck
PASSED=0; FAILED=0
pass() { printf 'PASS  %s\n' "$1"; PASSED=$((PASSED + 1)); }
fail() { printf 'FAIL  %s\n' "$1"; FAILED=$((FAILED + 1)); [ -n "${2:-}" ] && printf '%s\n' "$2" | sed 's/^/        /' | head -12; return 0; }
check() { local name=$1; shift; local out; out=$("$@" 2>&1); local rc=$?
  if [ $rc -eq 0 ]; then pass "$name"; else fail "$name" "exit $rc: $(printf '%s\n' "$out" | tail -8)"; fi; }

for f in motion tricks buddy charts films; do check "node --check kit/$f.js" node --check $S/kit/$f.js; done
check "every Python tool compiles" "$PY" -c 'import sys; [compile(open(f).read(), f, "exec") for f in sys.argv[1:]]' $S/tools/*.py

versions() { "$PY" - <<'PY'
import json, re, sys
m = json.load(open('.claude-plugin/marketplace.json'))
p = json.load(open('plugins/swoosh-that-deck/.claude-plugin/plugin.json'))
s = open('plugins/swoosh-that-deck/skills/swoosh-that-deck/SKILL.md').read()
sv = re.search(r'^version:\s*"?([^"\s]+)', s, re.M).group(1)
sn = re.search(r'^name:\s*(\S+)', s, re.M).group(1)
errs = []
if not (m['plugins'][0]['version'] == p['version'] == sv): errs.append(f"versions: marketplace {m['plugins'][0]['version']}, plugin.json {p['version']}, SKILL.md {sv}")
if not (m['plugins'][0]['name'] == p['name'] == sn): errs.append('plugin name differs between marketplace.json, plugin.json and SKILL.md')
if m['plugins'][0]['source'] != './plugins/' + p['name']: errs.append('marketplace source must be ./plugins/<name>')
sys.exit('; '.join(errs) or 0)
PY
}
check "manifests agree (name, version, source path)" versions

check "the buddy core is the one from cutify-this (scripts/sync_core.mjs)" node scripts/sync_core.mjs --check

# every character, face, piece of clothing and prop draws; the first eight names still work; SKILL.md lists exactly what the kit has
buddy_names() { node - "$S/kit/buddy.js" "$S/SKILL.md" <<'JS'
const fs = require('fs'), [, , kit, skill] = process.argv, src = fs.readFileSync(kit, 'utf8'), md = fs.readFileSync(skill, 'utf8'), errs = [];
const core = src.slice(src.indexOf('  /* ---- buddy core:'), src.indexOf('/* ---- end of buddy core ---- */'));
const { LOOKS, MOODS, WEAR, HOLD, still, wearing } = new Function(core + '\nreturn { LOOKS, MOODS, WEAR, HOLD, still, wearing };')();
for (const n of ['cat', 'bunny', 'chick', 'frog', 'ghost', 'calendar', 'heart', 'star']) if (!Object.hasOwn(LOOKS, n)) errs.push('gone since 1.9.0: ' + n);
for (const n in LOOKS) { for (const mood of MOODS) if (/undefined|NaN/.test(still(n, { mood }))) errs.push(`${n} ${mood} draws badly`);
  for (const w of [...Object.keys(WEAR), ...Object.keys(HOLD)]) { const d = wearing(LOOKS[n], [w], 'Hi'), all = d.front + d.hold + d.back; if (!all || /undefined|NaN/.test(all)) errs.push(`${n} in ${w} draws badly`); } }
for (const [label, names] of Object.entries({ Characters: Object.keys(LOOKS), Faces: MOODS.filter(m => m !== 'whee' && m !== 'dizzy'), Wear: Object.keys(WEAR), Hold: Object.keys(HOLD) })) {
  const row = md.split('\n').find(l => l.startsWith(`| **${label}** (${names.length}) |`)); if (!row) { errs.push(`SKILL.md has no "${label} (${names.length})" row`); continue; }
  const said = [...row.matchAll(/`([a-z]+)`/g)].map(m => m[1]), odd = [...names.filter(n => !said.includes(n)), ...said.filter(n => !names.includes(n))]; if (odd.length) errs.push(`SKILL.md ${label}: ${odd.join(', ')}`); }
if (errs.length) { console.log(errs.slice(0, 7).join('\n')); process.exit(1); }
JS
}
check "every buddy draws every face and all its clothes, the 1.9.0 names still work, and SKILL.md lists them all" buddy_names

new_and_bundle() { local th rc=0
  "$PY" $S/tools/deck.py new "$TMP/blank" --theme neon >/dev/null || return 1
  grep -q 'data-theme="neon"' "$TMP/blank/deck.html" || { echo "blank deck: theme not set"; return 1; }
  [ "$(grep -c '<section class="slide' "$TMP/blank/deck.html")" = 2 ] || { echo "blank deck should have 2 slides"; return 1; }
  out=$("$PY" $S/tools/deck.py bundle "$TMP/blank/deck.html") || return 1
  case $out in *"unresolved local refs: none"*) ;; *) echo "$out"; rc=1;; esac
  for th in ember neon mono cream scrapbook quest; do
    "$PY" $S/tools/deck.py catalogue "$TMP/$th" --theme $th >/dev/null || return 1
    # ember is dressed up here, so the browser checks also see a buddy in clothes; neon and mono keep the plain dot
    [ $th != ember ] || "$PY" -c 'import sys; p = sys.argv[1]; s = open(p).read(); assert s.count("<div id=\"prog\">") == 1; open(p, "w").write(s.replace("<div id=\"prog\">", "<div id=\"prog\" data-buddy=\"capybara\" data-wear=\"wizard, scarf, flag\">"))' "$TMP/$th/deck.html" || return 1
    grep -q "data-theme=\"$th\"" "$TMP/$th/deck.html" || { echo "$th: theme not set"; return 1; }
    out=$("$PY" $S/tools/deck.py bundle "$TMP/$th/deck.html") || return 1
    case $out in *"unresolved local refs: none"*) ;; *) echo "$out"; rc=1;; esac
  done
  # cream swaps in its own fonts (Fontshare) and puts the pixel mascot in the wordmark; the others keep Google Fonts
  grep -q 'api.fontshare.com' "$TMP/cream/deck.html" && ! grep -q 'fonts.googleapis.com' "$TMP/cream/deck.html" || { echo "cream: fonts not swapped"; return 1; }
  # one link per font: Fontshare can send the wrong font when one link asks for two
  grep -q 'f\[\]=cabinet-grotesk@' "$TMP/cream/deck.html" && grep -q 'f\[\]=satoshi@' "$TMP/cream/deck.html" && ! grep -q 'f\[\]=.*f\[\]=' "$TMP/cream/deck.html" || { echo "cream: each font needs its own link"; return 1; }
  grep -q '<div id="wordmark"><svg class="mascot"' "$TMP/cream/deck.html" || { echo "cream: no mascot in the wordmark"; return 1; }
  grep -q 'fonts.googleapis.com' "$TMP/ember/deck.html" && ! grep -q '<div id="wordmark"><svg' "$TMP/ember/deck.html" || { echo "ember: cream setup leaked into another theme"; return 1; }
  # scrapbook and quest: their own Google fonts, the mascot, and every soft theme gets its own tab icon
  for th in scrapbook quest; do
    grep -q '<div id="wordmark"><svg class="mascot"' "$TMP/$th/deck.html" || { echo "$th: no mascot in the wordmark"; return 1; }
    ! grep -q 'Inter+Tight' "$TMP/$th/deck.html" || { echo "$th: still loads the default fonts"; return 1; }
  done
  grep -q 'family=Caveat' "$TMP/scrapbook/deck.html" && grep -q 'family=Silkscreen' "$TMP/quest/deck.html" || { echo "scrapbook/quest: theme fonts missing"; return 1; }
  for th in cream scrapbook quest; do grep -q 'rel="icon"' "$TMP/$th/deck.html" || { echo "$th: no tab icon"; return 1; }; done
  [ "$(for th in cream scrapbook quest; do grep -o 'rel="icon" href="[^"]*"' "$TMP/$th/deck.html"; done | sort -u | wc -l | tr -d ' ')" = 3 ] || { echo "soft themes must each have a different tab icon"; return 1; }
  return $rc; }
check "deck.py new (blank) and catalogue in all 6 themes bundle with nothing unresolved" new_and_bundle

demos_fresh() { local th; for th in scrapbook quest cream; do cmp -s "$TMP/$th/deck.single.html" docs/demo/$th.html || { echo "docs/demo/$th.html is stale: rebuild it with deck.py catalogue + bundle"; return 1; }; done; }
check "published catalogues match a fresh build byte for byte" demos_fresh
check "the README's motion_diff example still applies to the sample deck" "$PY" examples/motion-diff/redesign.py "$TMP/redesigned.html"

no_retired_demos() { local th; for th in ember neon mono; do [ ! -e docs/demo/$th.html ] || { echo "docs/demo/$th.html: ember, neon and mono are kept in the kit but not shown in the demos"; return 1; }; grep -q "demo/$th.html" README.md docs/effects.md docs/index.html && { echo "README, docs/effects.md or docs/index.html links demo/$th.html"; return 1; }; done; return 0; }
check "ember, neon and mono stay out of the demos and README links" no_retired_demos

# host mode: a reveal.js deck keeps its own slides and gets the motion (examples/reveal: before.html is the made-up deck as written)
R=examples/reveal
check "reveal.js sample: the added-to deck has the same elements and words as the original" "$PY" $S/tools/check_reveal.py $R/before.html $R/after.html --offline

adapt_and_bundle() { local out f
  cp $R/before.html "$TMP/talk.html"
  "$PY" $S/tools/deck.py adapt "$TMP/talk.html" >/dev/null || return 1
  grep -q 'href="kit/host.css"' "$TMP/talk.motion.html" && grep -q 'src="kit/motion.js"' "$TMP/talk.motion.html" || { echo "adapt: tags not added"; return 1; }
  for f in host.css motion.js; do cmp -s $S/kit/$f "$TMP/kit/$f" || { echo "adapt: kit/$f not copied"; return 1; }; done
  cmp -s $R/before.html "$TMP/talk.html" || { echo "adapt changed the original"; return 1; }
  out=$("$PY" $S/tools/deck.py bundle "$TMP/talk.motion.html") || { echo "$out"; return 1; }
  case $out in *"unresolved local refs: none"*) ;; *) echo "$out"; return 1;; esac
  grep -q 'src="https://cdn.jsdelivr.net/npm/reveal.js' "$TMP/talk.motion.single.html" || { echo "bundle: the CDN link is gone"; return 1; }
  grep -q 'kit-on' "$TMP/talk.motion.single.html" || { echo "bundle: kit not inlined"; return 1; }
  [ ! -e "$TMP/kit/charts.js" ] || { echo "adapt copied the chart files without --charts"; return 1; }
  cp $R/before.html "$TMP/charts.html"; "$PY" $S/tools/deck.py adapt "$TMP/charts.html" --charts >/dev/null && grep -q 'src="kit/charts.js"' "$TMP/charts.motion.html" && [ -e "$TMP/kit/charts.css" ] || { echo "adapt --charts: chart files not added"; return 1; }
  printf "<title>t</title><body><div class='reveal has-dark'></div></body>" > "$TMP/short.html"
  "$PY" $S/tools/deck.py adapt "$TMP/short.html" >/dev/null && grep -q 'href="kit/host.css"' "$TMP/short.motion.html" || { echo "adapt: no stylesheet added to a deck without </head>"; return 1; }
  printf '<html><head></head><body><div class="reveal-notes"></div></body></html>' > "$TMP/notes.html"
  ! "$PY" $S/tools/deck.py adapt "$TMP/notes.html" >/dev/null 2>&1 || { echo "adapt took class reveal-notes for a reveal.js deck"; return 1; }
  printf '<html><head></head><body><section class="slide">x</section></body></html>' > "$TMP/plain.html"
  ! "$PY" $S/tools/deck.py adapt "$TMP/plain.html" >/dev/null 2>&1 || { echo "adapt accepted a deck that is not reveal.js"; return 1; }; }
check "deck.py adapt adds the kit to a reveal.js deck, and bundle leaves its CDN links alone" adapt_and_bundle

# a talk like other people's: a theme link with an id, a theme that imports its fonts, a file name in a code sample, "</script>" in a script
hard_bundle() { local d="$TMP/hard" out; mkdir -p "$d/theme/fonts"
  printf 'f' > "$d/theme/fonts/a.woff"; printf '@font-face{font-family:A;src:url("a.eot");src:url("a.woff")}' > "$d/theme/fonts/f.css"
  printf '@import url(./fonts/f.css);\nbody{color:red}' > "$d/theme/t.css"; printf 'var s="<script>1</script>";window.ran=1;' > "$d/p.js"
  printf '<html><head><link rel="stylesheet" href="theme/t.css" id="theme"></head><body><pre><code>&lt;img src="image.png"&gt;</code></pre><a href="?x=1">x</a><script src="p.js"></script></body></html>' > "$d/talk.html"
  out=$("$PY" $S/tools/deck.py bundle "$d/talk.html") || { echo "$out"; return 1; }
  case $out in *"unresolved local refs: none"*) ;; *) echo "$out"; return 1;; esac
  grep -q '<style id="theme">' "$d/talk.single.html" && grep -q 'color:red' "$d/talk.single.html" || { echo "bundle: theme not inlined"; return 1; }
  grep -q 'data:font/woff;base64,Zg==' "$d/talk.single.html" || { echo "bundle: the theme's font is missing"; return 1; }
  [ "$(grep -o '</script>' "$d/talk.single.html" | wc -l | tr -d ' ')" = 1 ] || { echo "bundle: a script that writes </script> ends early"; return 1; }
  printf '<html><head><style>@font-face{font-family:B;src:url(b.ttf)}</style></head><body><section data-background-image="sky.png"></section><p style="background:url(wall.png)"></p><img src="gone.png"><script src="q.js"></script></body></html>' > "$d/miss.html"
  printf "var h='<img src=\"far.png\"><img src=\"dot.png\">'" > "$d/q.js"; printf 'g' > "$d/dot.png"
  out=$("$PY" $S/tools/deck.py bundle "$d/miss.html"); case $out in *"['b.ttf', 'sky.png', 'wall.png', 'gone.png', 'far.png']"*) ;; *) echo "bundle does not name missing files: $out"; return 1;; esac
  # a web font imported after a local file, a font that is only a .ttf, a picture in a style attribute and one written by a script
  printf '@import url(./fonts/f.css);\n@import url("https://fonts.googleapis.com/css2?family=X:wght@400;700&display=swap");\nbody{color:red}' > "$d/theme/w.css"; cp "$d/dot.png" "$d/b.ttf"
  printf '<html><head><link rel="stylesheet" href="theme/w.css"><style>@font-face{font-family:B;src:url(b.ttf)}</style></head><body><p style="background:url('"'dot.png'"')"></p><script src="r.js"></script></body></html>' > "$d/web.html"
  printf "var h='<img src=\"dot.png\">'" > "$d/r.js"
  out=$("$PY" $S/tools/deck.py bundle "$d/web.html"); case $out in *"unresolved local refs: none"*) ;; *) echo "$out"; return 1;; esac
  "$PY" - "$d/web.single.html" <<'PY3'
import re, sys
from html.parser import HTMLParser
h = open(sys.argv[1]).read(); css = re.search(r'<style>\n(.*?)</style>', h, re.S).group(1); bad = []
if not css.lstrip().startswith('@import url("https://fonts.googleapis.com/css2?family=X:wght@400;700&display=swap");'): bad.append('the web import is not first, so browsers ignore it')
if h.count('data:font/ttf') != 1: bad.append('a font that is only a .ttf is not inlined')
if '<img src="data:image/png;base64,Zw==">' not in h: bad.append('a picture written by a script is not inlined')
class P(HTMLParser):
    def handle_starttag(self, tag, attrs):
        if tag == 'p' and attrs != [('style', 'background:url(data:image/png;base64,Zw==)')]: bad.append(f'a style attribute is broken: {attrs}')
P().feed(h); sys.exit('; '.join(bad) or 0)
PY3
  }
check "deck.py bundle copes with code samples, theme links with an id, imported stylesheets and scripts that write </script>" hard_bundle

every_theme_defined() { local th; for th in ember neon mono cream scrapbook quest; do grep -q "\[data-theme=\"$th\"\]{" $S/kit/motion.css || { echo "no token block for $th"; return 1; }; done; }
check "motion.css defines a token block for every theme" every_theme_defined

own_palettes() { "$PY" - "$S/kit/motion.css" <<'PY2'
import re, sys
css = open(sys.argv[1]).read()
def block(th):
    m = re.search(r'(?:^|\n)(?::root, )?\[data-theme="' + th + r'"\]\{(.*?)\n\}', css, re.S)
    return m.group(1) if m else sys.exit(f'no token block for {th}')
hexes = lambda t: {h.lower() for h in re.findall(r'#[0-9a-fA-F]{6}\b', t)}
corporate = hexes(block('mono') + block('neon') + block('ember'))
bad = {th: sorted(hexes(block(th)) & corporate) for th in ('scrapbook', 'quest')}
bad = {k: v for k, v in bad.items() if v}
sys.exit(f'colours shared with ember/neon/mono: {bad}' if bad else 0)
PY2
}
check "scrapbook and quest share no colour with ember, neon or mono" own_palettes

ALL_DECKS="blank ember neon mono cream scrapbook quest reveal"
ci_covers_all() { local m; m=$(sed -n 's/^ *deck: \[\(.*\)\]$/\1/p' .github/workflows/test.yml | tr -d ','); [ "$m" = "$ALL_DECKS" ] || { echo "test.yml checks [$m], but the decks are [$ALL_DECKS]"; return 1; }; }
check "CI checks every deck in the browser" ci_covers_all

# two decks at a time: they don't depend on each other, and more would upset the timing they measure
deck_result() { cat "$TMP/$1.log"; return "$(cat "$TMP/$1.rc")"; }
# "reveal" is not one of the kit's decks: it is the sample reveal.js deck with the kit added (loads reveal.js from a CDN)
browser_check() { if [ "$1" = reveal ]; then "$PY" $S/tools/check_reveal.py $R/before.html $R/after.html
  else "$PY" $S/tools/check_deck.py "$TMP/$1/deck.single.html"; fi; }
if [ "${BROWSER:-0}" = 1 ]; then
  set -- ${DECKS:-$ALL_DECKS}
  while [ $# -gt 0 ]; do
    pair="$1 ${2:-}"; shift; [ $# -gt 0 ] && shift
    for d in $pair; do ( browser_check "$d" >"$TMP/$d.log" 2>&1; echo $? >"$TMP/$d.rc" ) & done; wait
    for d in $pair; do
      if [ "$d" = reveal ]; then check "reveal.js sample in Chromium: gains motion; slides, keys, reduced motion and print unchanged" deck_result "$d"
      else check "deck checks in Chromium: $d (one gesture = one slide, reduced motion)" deck_result "$d"; fi
    done
  done
fi

echo
if [ $FAILED -gt 0 ]; then echo "$PASSED checks passed, $FAILED FAILED"; exit 1; fi
echo "$PASSED checks passed"
