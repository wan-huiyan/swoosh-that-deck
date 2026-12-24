#!/usr/bin/env python3
"""Write a copy of the sample deck with one motion taken out, to show what motion_diff.py catches.

Usage (from the repo root):
    python3 examples/motion-diff/redesign.py /tmp/redesigned.html
    uv run --quiet --with playwright python3 plugins/swoosh-that-deck/skills/swoosh-that-deck/tools/motion_diff.py \
        docs/demo/cream.html /tmp/redesigned.html

The change: on slide 5 the "Plants sold" number is typed in, so it no longer counts up. The finished slide
reads the same, which is why it is easy to miss.
"""
import sys
from pathlib import Path

OLD = '<span class="count" data-to="1240" data-sep>0</span>'
NEW = '<span>1,240</span>'

if len(sys.argv) != 2:
    sys.exit(__doc__)
deck = (Path(__file__).resolve().parents[2] / 'docs' / 'demo' / 'cream.html').read_text(encoding='utf-8')
if deck.count(OLD) != 1:
    sys.exit(f'expected the count-up exactly once in docs/demo/cream.html, found {deck.count(OLD)}')
Path(sys.argv[1]).write_text(deck.replace(OLD, NEW), encoding='utf-8')
