#!/usr/bin/env node
/*
  story-motion.mjs - the page's motion against its story (references/story.md, The turn; references/motion.md, The peak).

    node scripts/story-motion.mjs <page.html> [--json]

  Reads the page and the plan beside it (.taste-skill/plan.json) and WARNs:
    big-beat   the plan's big moment names no beat of the page's story (a plan from before the turn was dealt, or a
               big moment moved off the turn): the one big moment shows the story's turn, with the client's own content
    big-many   the page holds more than one big moment: two scenes, a scene and a big kit section, or two big kit
               sections (data-big-scene, data-pattern of a kit section that holds its stage)
  The gate runs the same checks (storyMotionChecks) and lists them with its WARNs.
*/
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return null; } };

// the kit sections that hold their stage (assets/sections/manifest.json "big": true)
function bigKits() {
  const m = readJson(path.join(SKILL, 'assets', 'sections', 'manifest.json'));
  const all = Array.isArray(m) ? m : Array.isArray(m?.sections) ? m.sections : [];
  return new Set(all.filter(x => x && x.big && x.id).map(x => x.id));
}

// the big moments a page holds: every distinct scene (data-big-scene) and every section built from a big kit section
export function bigMoments(html, kits = bigKits()) {
  const src = String(html || '').replace(/<!--[\s\S]*?-->/g, '').replace(/<template\b[\s\S]*?<\/template>/gi, '');
  const out = [];
  for (const m of src.matchAll(/<[a-z][\w-]*\b[^>]*\sdata-big-scene\s*=\s*["']([^"']+)["'][^>]*>/gi)) out.push({ kind: 'scene', id: m[1] });
  for (const m of src.matchAll(/<section\b[^>]*\sdata-pattern\s*=\s*["']([^"']+)["'][^>]*>/gi)) if (kits.has(m[1])) out.push({ kind: 'kit', id: m[1] });
  for (const m of src.matchAll(/<section\b[^>]*\sclass\s*=\s*["'][^"']*\b(sec-[\w-]+)\b[^"']*["'][^>]*>/gi)) if (kits.has(m[1]) && !out.some(x => x.id === m[1])) out.push({ kind: 'kit', id: m[1] });
  const seen = new Set();
  return out.filter(x => !seen.has(x.kind + x.id) && seen.add(x.kind + x.id));
}

// plan: plan.json; stories: library/stories.json; html: the page
export function storyMotionFindings({ plan, html, stories = readJson(path.join(SKILL, 'library', 'stories.json')) || [] }) {
  const warns = [];
  const story = plan?.story ? stories.find(s => s.id === plan.story) : null;
  const big = plan?.big;
  if (plan && big) {
    const beats = new Set((story?.beats || []).map(b => b.id));
    if (!big.beat || (beats.size && !beats.has(big.beat))) {
      const turn = plan.turn || story?.turn || {};
      warns.push({ check: 'big-beat', where: (big.row || big.id || 'the big moment'),
        msg: `the plan's big moment (${big.kind || 'part'} ${big.id || 'own'}${big.row ? ' on ' + big.row : ''}) names no beat of the story ${plan.story || '(none)'}${big.beat ? ` ("${big.beat}" is none of its beats)` : ''}, so it moves only to be seen`,
        fix: `make the big moment the story's turn${turn.beat ? ` (${turn.beat}${turn.row ? ' on ' + turn.row : ''}, a ${(turn.kinds || turn.shows || ['change'])[0]})` : ''}: write Turn: #<id> | <kind> | <what changes> in .taste-skill/copy.md and run start.mjs plan --redeal (references/story.md, The turn)`, widths: [] });
    }
  }
  if (html != null) {
    const found = bigMoments(html);
    if (found.length > 1) warns.push({ check: 'big-many', where: found.map(x => x.id).join(', '),
      msg: `the page holds ${found.length} big moments (${found.map(x => x.kind + ' ' + x.id).join(', ')}); a page has one, the story's turn, and everything else is the floor`,
      fix: 'keep the one the plan\'s big moment line names, on the turn\'s row; build the others as ordinary sections with reveals (references/motion.md, The peak)', widths: [] });
  }
  return warns;
}

// the gate's call: the page's html and its .taste-skill folder
export function storyMotionChecks(html, dot) {
  const plan = dot ? readJson(path.join(dot, 'plan.json')) : null;
  if (plan && plan.version && plan.version !== '2.5.4') return [];
  return storyMotionFindings({ plan, html });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const file = process.argv.slice(2).find(a => !a.startsWith('--'));
  if (!file) { console.error('usage: node scripts/story-motion.mjs <page.html> [--json]'); process.exit(2); }
  const html = fs.readFileSync(file, 'utf8');
  let dot = null;
  for (let d = path.dirname(path.resolve(file)), i = 0; i < 3; i++, d = path.dirname(d)) { const t = path.join(d, '.taste-skill'); if (fs.existsSync(t)) { dot = t; break; } }
  const warns = storyMotionChecks(html, dot);
  if (process.argv.includes('--json')) console.log(JSON.stringify({ warns }));
  else if (!warns.length) console.log('story-motion: the big moment names its beat; one big moment on the page');
  else for (const w of warns) console.log(`WARN ${w.check} ${w.where}: ${w.msg}\n  fix: ${w.fix}`);
}
