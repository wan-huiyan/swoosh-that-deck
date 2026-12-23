#!/usr/bin/env node
/* The buddy drawings live in cutify-this (adopt-that-buddy/examples/buddy.js). A deck is one self-contained file, so kit/buddy.js carries a copy.
 *   node scripts/sync_core.mjs            copy the newest block from GitHub, and write down which commit it came from
 *   node scripts/sync_core.mjs --check    offline: exit 1 if the copy here was edited by hand
 *   node scripts/sync_core.mjs --live     exit 1 if the copy differs from cutify-this as it is now, exit 2 if GitHub can't be reached
 * After a copy: bash scripts/check.sh says what else to update (the lists of names in SKILL.md, the three demos). */
import fs from 'node:fs'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url';
const REPO = 'wan-huiyan/cutify-this', FILE = 'plugins/adopt-that-buddy/skills/adopt-that-buddy/examples/buddy.js';
const at = p => fileURLToPath(new URL('../' + p, import.meta.url)), TO = at('plugins/swoosh-that-deck/skills/swoosh-that-deck/kit/buddy.js'), PIN = at('scripts/buddy_core.json');
const A = '  /* ---- buddy core:', Z = '/* ---- end of buddy core ---- */', sha = s => createHash('sha256').update(s).digest('hex'), stop = (code, msg) => { console.error(msg); process.exit(code); };
const cut = s => { const i = s.indexOf(A), j = s.indexOf(Z); if (i < 0 || j < i) stop(1, 'no buddy core block'); return [s.slice(0, i), s.slice(i, j + Z.length), s.slice(j + Z.length)]; };
const get = async url => { const r = await fetch(url, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(r.status + ' ' + url); return r.text(); };
const newest = async () => { try { const commit = JSON.parse(await get(`https://api.github.com/repos/${REPO}/commits?per_page=1&path=${FILE}`))[0].sha; return { commit, core: cut(await get(`https://raw.githubusercontent.com/${REPO}/${commit}/${FILE}`))[1] }; }
  catch (e) { stop(2, 'could not read cutify-this on GitHub, so nothing was compared: ' + e.message); } };
const [head, here, tail] = cut(fs.readFileSync(TO, 'utf8')), arg = process.argv[2];
if (arg === '--check') { const pin = JSON.parse(fs.readFileSync(PIN, 'utf8')); if (sha(here) !== pin.sha256) stop(1, `the buddy core in kit/buddy.js is not the one from cutify-this ${pin.commit.slice(0, 7)}. Change it there, then: node scripts/sync_core.mjs`); console.log(`buddy core: same as cutify-this ${pin.commit.slice(0, 7)}`); }
else if (arg === '--live') { const { commit, core } = await newest(); if (core !== here) stop(1, `cutify-this has a different buddy core (${commit.slice(0, 7)}): node scripts/sync_core.mjs`); console.log(`buddy core: both copies are the same (cutify-this ${commit.slice(0, 7)})`); }
else if (arg) stop(1, 'use --check, --live or nothing');
else { const { commit, core } = await newest(); fs.writeFileSync(TO, head + core + tail); fs.writeFileSync(PIN, JSON.stringify({ from: `${REPO}/${FILE}`, commit, sha256: sha(core) }, null, 2) + '\n'); console.log(core === here ? 'already the same' : `copied from cutify-this ${commit.slice(0, 7)}`); }
