// lib/study-measure.mjs: what the study of the strongest sites measured, as the plan deals it and the gate holds a page
// to it (references/picture-idea.md). The word budget formula lives here so start.mjs plan and the gate share it; the
// static scroll-many check counts the page's held scroll experiences. The browser measures (picture cover, words,
// scale) are scripts/study-checks.mjs. The gate imports this from lib/ (a copied skill carries lib/ whole).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return null; } };

/* words: about 40 a screen in main (nav and footer not counted); the screens a page of n sections aims at.
   The studied pages say about 290 words over 7.5 screens; round 14 said 447 over 9.4. A screen a section, 4 to 8: a
   held stage adds scroll, not words. */
export function wordBudget(sections) {
  const n = Math.max(3, Number(sections) || 7);
  const screens = Math.max(4, Math.min(8, n));
  const target = Math.round(screens * 40 / 10) * 10;
  return { screens, target, lo: Math.round(screens * 37 / 10) * 10, hi: Math.round(screens * 48.5 / 10) * 10, warn: Math.round(target * 1.25) };
}

// the architectures that hold the screen (assets/architecture/index.json "holds": true)
function heldArchitectures() {
  const all = readJson(path.join(SKILL, 'assets', 'architecture', 'index.json'));
  return new Set((Array.isArray(all) ? all : []).filter((a) => a && a.holds).map((a) => a.id));
}
// the kit sections that hold their stage (assets/sections/manifest.json "big": true)
function bigKits() {
  const m = readJson(path.join(SKILL, 'assets', 'sections', 'manifest.json'));
  const all = Array.isArray(m) ? m : Array.isArray(m?.sections) ? m.sections : [];
  return new Set(all.filter((x) => x && x.big && x.id).map((x) => x.id));
}

/* the held scroll experiences a page builds: a scene (data-big-scene), a big kit section, an architecture that holds
   the screen (data-architecture), a pinned Three.js track (data-three-track) */
export function scrollExperiences(html, { held = heldArchitectures(), kits = bigKits() } = {}) {
  const src = String(html || '').replace(/<!--[\s\S]*?-->/g, '').replace(/<template\b[\s\S]*?<\/template>/gi, '');
  const out = [];
  const add = (kind, id) => { if (!out.some((x) => x.kind === kind && x.id === id)) out.push({ kind, id }); };
  for (const m of src.matchAll(/<[a-z][\w-]*\b[^>]*\sdata-big-scene\s*=\s*["']([^"']+)["'][^>]*>/gi)) add('scene', m[1]);
  for (const m of src.matchAll(/<section\b[^>]*\sdata-pattern\s*=\s*["']([^"']+)["'][^>]*>/gi)) if (kits.has(m[1])) add('kit section', m[1]);
  for (const m of src.matchAll(/<[a-z][\w-]*\b[^>]*\sdata-architecture\s*=\s*["']([^"']+)["'][^>]*>/gi)) if (held.has(m[1])) add('architecture', m[1]);
  let i = 0;
  // the piece is named on the track or on the host inside it
  for (const m of src.matchAll(/<[a-z][\w-]*\b([^>]*)\sdata-three-track\b[^>]*>/gi)) { const id = (src.slice(m.index, m.index + 3000).match(/\sdata-three\s*=\s*["']([^"']+)/) || [])[1]; add('pinned three', id || 'track ' + (++i)); }
  return out;
}

/* the gate's static study check: scroll-many (WARN), two held scroll experiences where one of them is an architecture
   or a pinned three piece (two scenes, or a scene and a big kit section, are big-many's) */
export function studyStaticChecks(html) {
  const found = scrollExperiences(html);
  if (found.length < 2 || !found.some((x) => x.kind === 'architecture' || x.kind === 'pinned three')) return [];
  return [{ check: 'scroll-many', where: found.map((x) => x.id).join(', '),
    msg: `the page holds ${found.length} big scroll experiences (${found.map((x) => x.kind + ' ' + x.id).join(', ')}); a page has one, on the story's turn`,
    fix: 'keep the one the plan\'s architecture and big moment lines name (a held architecture takes the big moment\'s place); build the others as plain sections. If both must stay, say why in the report', widths: [] }];
}

// the plan's word budget for the page in this folder (plan.json "words"), else null
export function planWords(pageFile) {
  if (!pageFile) return null;
  for (const dir of [path.dirname(pageFile), path.dirname(path.dirname(pageFile))]) {
    const p = readJson(path.join(dir, '.taste-skill', 'plan.json'));
    if (p && p.words && Number(p.words.warn)) return p.words;
  }
  return null;
}
