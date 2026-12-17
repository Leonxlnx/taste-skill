// lib/study-measure.mjs: what the study of the strongest sites measured, as the plan deals it and the gate holds a page
// to it (references/picture-idea.md). The word budget formula lives here so start.mjs plan and the gate share it; the
// static scroll-many check counts the page's held scroll experiences. The browser measures (picture cover, words,
// scale) are scripts/study-checks.mjs. The gate imports this from lib/ (a copied skill carries lib/ whole).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return null; } };

/* words: about 40 a section in main (nav and footer not counted), eight sections' worth at most; the screens a page of
   n sections runs. The studied pages say about 290 words over 7.5 screens; round 14 said 447 over 9.4. A section runs
   0.85 to 1.4 screens, about 1.1 (clean-5 item 4, the calm sites: Snøhetta 0.85, Cursor 1.0, Linear, Whitney and Koto
   1.1, Resend 1.25, Mugaritz 1.3); the one held stage is the exception, 2 to 4 screens (about 3, clean-4): it adds
   scroll, not words. held: the page has a held stage (its row is one of the n). */
export const SECTION_SCREENS = [0.85, 1.4], HELD_SCREENS = [2, 4];
export function wordBudget(sections, { held = false } = {}) {
  const n = Math.max(3, Number(sections) || 7);
  const plain = held ? n - 1 : n;
  const screens = Math.round((plain * 1.1 + (held ? 3 : 0)) * 2) / 2;
  const target = Math.round(Math.max(4, Math.min(8, n)) * 40 / 10) * 10;
  return { screens, target, lo: Math.round(target * 0.925 / 10) * 10, hi: Math.round(target * 1.2125 / 10) * 10, warn: Math.round(target * 1.25), held: !!held };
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
   the screen (data-architecture), a pinned Three.js track (data-three-track). One section is one scroll experience
   (fix-42 item 5, r20 Halde: <html data-architecture="pinned-chapter"> held #glazes, and the pinned three piece was
   that same #glazes): experiences in one section are told once, their names joined with " + " (where: the section).
   An architecture named on <html>, <body> or a wrapper lives in its held stage ([data-ar-track]) */
export function scrollExperiences(html, { held = heldArchitectures(), kits = bigKits() } = {}) {
  const src = String(html || '').replace(/<!--[\s\S]*?-->/g, (c) => ' '.repeat(c.length)).replace(/<template\b[\s\S]*?<\/template>/gi, (c) => ' '.repeat(c.length));
  // the section a tag at index i stands in: the last <section> opened before it and not closed between (sections do
  // not nest in the kit's pages), else none; its id for the message
  const opens = [...src.matchAll(/<section\b[^>]*>/gi)].map((m) => ({ at: m.index, id: (m[0].match(/\sid\s*=\s*["']([^"']+)/i) || [])[1] || '' }));
  const sectionAt = (i) => { let o = null; for (const x of opens) { if (x.at > i) break; o = x; } if (!o) return null; return src.slice(o.at, i).search(/<\/section\s*>/i) >= 0 ? null : o; };
  const out = [];
  const add = (kind, id, at) => {
    if (out.some((x) => x.kind === kind && x.id === id)) return;
    const sec = at == null ? null : sectionAt(at);
    const same = sec && out.find((x) => x.sec && x.sec.at === sec.at);
    if (same) { if (!same.parts.some((p) => p.kind === kind && p.id === id)) same.parts.push({ kind, id }); return; }
    out.push({ kind, id, sec, parts: [{ kind, id }] });
  };
  for (const m of src.matchAll(/<[a-z][\w-]*\b[^>]*\sdata-big-scene\s*=\s*["']([^"']+)["'][^>]*>/gi)) add('scene', m[1], m.index);
  for (const m of src.matchAll(/<section\b[^>]*\sdata-pattern\s*=\s*["']([^"']+)["'][^>]*>/gi)) if (kits.has(m[1])) add('kit section', m[1], m.index);
  for (const m of src.matchAll(/<([a-z][\w-]*)\b[^>]*\sdata-architecture\s*=\s*["']([^"']+)["'][^>]*>/gi)) {
    if (!held.has(m[2])) continue;
    // on a section: that section; on the page or a wrapper: its first held stage
    const track = /^section$/i.test(m[1]) ? null : src.slice(m.index).search(/<[a-z][\w-]*\b[^>]*\sdata-ar-track\b/i);
    add('architecture', m[2], track == null ? m.index : track >= 0 ? m.index + track : null);
  }
  let i = 0;
  // the piece is named on the track or on the host inside it
  for (const m of src.matchAll(/<[a-z][\w-]*\b([^>]*)\sdata-three-track\b[^>]*>/gi)) { const id = (src.slice(m.index, m.index + 3000).match(/\sdata-three\s*=\s*["']([^"']+)/) || [])[1]; add('pinned three', id || 'track ' + (++i), m.index); }
  return out.map((x) => ({ kind: x.parts.map((p) => p.kind).join(' + '), id: x.parts.map((p) => p.id).join(' + '), section: x.sec ? (x.sec.id ? '#' + x.sec.id : 'section') : '', kinds: x.parts.map((p) => p.kind) }));
}

/* the gate's static study check: scroll-many (WARN), two held scroll experiences where one of them is an architecture
   or a pinned three piece (two scenes, or a scene and a big kit section, are big-many's) */
export function studyStaticChecks(html) {
  const found = scrollExperiences(html);
  if (found.length < 2 || !found.some((x) => x.kinds.includes('architecture') || x.kinds.includes('pinned three'))) return [];
  return [{ check: 'scroll-many', where: found.map((x) => x.id).join(', '),
    msg: `the page holds ${found.length} big scroll experiences (${found.map((x) => x.kind + ' ' + x.id + (x.section && x.kinds.length > 1 ? ' on ' + x.section : '')).join(', ')}); a page has one, on the story's turn`,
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
