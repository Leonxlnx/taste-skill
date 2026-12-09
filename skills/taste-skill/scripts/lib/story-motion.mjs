// lib/story-motion.mjs: the page's motion against its story (references/story.md, The turn). The gate imports it from
// lib/ (a copied skill carries lib/ whole); scripts/story-motion.mjs is its command line. A skill without the manifest
// or stories.json reads them as empty and WARNs nothing it cannot know.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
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
  // the held stage: plan.moment (v2.5.5; plan.big is now the big piece, { id, row, how }), or an older plan's big when it
  // is the held stage (it carries kind or hold)
  const big = plan?.moment || (plan?.big && (plan.big.kind || plan.big.hold) && typeof plan.big.how !== 'string' ? plan.big : null);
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

