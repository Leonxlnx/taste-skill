// The decks of the page's frame parts, the nav, the footer and the close (assets/parts/manifest.json, whose "fields"
// say what an entry needs): the kit's first forms there, then every entry of assets/parts/parts-<builder>.json beside it
// ({ "parts": [ ... ] }, the fragments in name order; an id already read wins), then the kit's finished close-cta
// sections (lib/kit-manifest.mjs, manifest form close-cta) as closes. start.mjs plan deals one of each that fits the
// page, evenly (each entry's weight, 1 unless it says), away from this folder's last ones; the gate reads the built one
// back (frameMatches, consistency.mjs). A new part joins by its demo file and its entry, nothing else.
import fs from 'node:fs';
import path from 'node:path';
import { kitManifest, SKILL_DIR } from './kit-manifest.mjs';

export const PARTS = ['nav', 'footer', 'close'];
const KINDS = new Set(['software', 'gaming', 'tech', 'product', 'service', 'place']);
const kindOf = k => (k === 'studio' || k === 'editorial' ? 'service' : k);
const readJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };

export function partsFiles(skill = SKILL_DIR) {
  const dir = path.join(skill, 'assets', 'parts');
  let names = [];
  try { names = fs.readdirSync(dir).filter(f => /^parts-[\w.-]+\.json$/i.test(f)).sort(); } catch { /* no folder */ }
  return [path.join(dir, 'manifest.json'), ...names.map(f => path.join(dir, f))];
}
// every part entry, checked for the fields the deck needs (an entry without them is left out and named in skipped)
export function partsDeck(skill = SKILL_DIR) {
  const out = [], seen = new Set(), skipped = [];
  const add = (e, from) => {
    if (!e || typeof e.id !== 'string' || seen.has(e.id)) return;
    const kinds = (Array.isArray(e.kinds) ? e.kinds : []).map(kindOf).filter(k => KINDS.has(k));
    if (!PARTS.includes(e.part) || typeof e.file !== 'string' || !kinds.length) { skipped.push(e.id + ' (' + from + ')'); return; }
    // a part its entry marks held, with the reason, stays out of the deal until it passes the gate as dealt (as a hero)
    if (typeof e.held === 'string' && e.held) { seen.add(e.id); (skipped.held ||= []).push(e.id); return; }
    seen.add(e.id);
    out.push({ ...e, kinds: [...new Set(kinds)], needs: e.needs && typeof e.needs === 'object' ? e.needs : {}, weight: Number.isFinite(e.weight) && e.weight > 0 ? e.weight : 1,
      match: typeof e.match === 'string' && e.match.trim() ? e.match : '[data-part="' + e.id + '"]', starter: e.file === 'assets/starter.html' });
  };
  // (a fragment is { "parts": [...] } or the bare array, as a section builder's manifest-*.json may be)
  for (const f of partsFiles(skill)) { const j = readJson(f); for (const e of Array.isArray(j) ? j : Array.isArray(j?.parts) ? j.parts : []) add(e, path.basename(f)); }
  for (const m of kitManifest(skill)) if (m.form === 'close-cta' && !m.id.startsWith('hero-')) {
    const photos = Number(m.needs?.photos) || 0;
    add({ id: m.id, part: 'close', file: m.file || 'assets/sections/' + m.id + '.html', kinds: m.kinds, needs: photos ? { pictures: photos } : {}, motion: m.motion || [], summary: m.summary || '', match: '[data-pattern="' + m.id + '"]', kit: true }, 'sections manifest');
  }
  return Object.assign(out, { skipped });
}
// a close with a picture slot: the starter's split and photo closes and any deck entry that needs photographs (a kit
// close with a photograph, tpl-1's picture closes); deck: partsDeck()
export function closeHasPicture(id, deck) {
  if (['close-split', 'close-photo'].includes(id)) return true;
  const n = deck.find(e => e.id === id)?.needs || {};
  return Number(n.pictures ?? n.photos) > 0;
}
// page: { kind, temper, pictures (how many of the client's photographs), carry (a Set or undefined), action, logo, street,
//   command (the brief writes an install command out: briefCommand) }
export const briefCommand = words => /`[^`\n]{3,}`|\b(?:npm|npx|pnpm|yarn|bun|pip3?|pipx|uv|brew|cargo|go|gem|apt(?:-get)?|curl|wget|docker|helm|kubectl|composer|dotnet|winget)\s+(?:i|install|add|get|run|tool|-[a-zA-Z]+)\b/.test(String(words || ''));
export function partFits(e, page) {
  if (!e.kinds.includes(kindOf(page.kind))) return false;
  if (Array.isArray(e.tempers) && e.tempers.length && !e.tempers.includes(page.temper || 'quiet')) return false;
  const n = e.needs || {};
  const pics = Number(n.pictures ?? n.photos) || 0;
  if (pics && (page.pictures < pics || (page.carry && !page.carry.has('photos')))) return false;
  if (n.form && !(['order', 'booking', 'contact'].includes(page.action) || !page.action)) return false;
  if (n.logo && !page.logo) return false;
  if (n.address && !page.street) return false;
  // (a close built around an install command needs the command itself in the brief: r15 Tracewell invented one)
  if (n.command && !page.command) return false;
  return true;
}
// one entry of the list, weighted, away from the recent ids (the last half of the list's length, three at most) while
// another is left; rand: a seeded generator
// shared: the parts other builds on this machine were dealt lately (recent.mjs): they wait behind fresh ones too
export function dealPart(list, { rand = Math.random, recent = [], shared = [] } = {}) {
  if (!list.length) return null;
  const n = Math.min(3, Math.max(1, Math.floor(list.length / 2)));
  const last = recent.slice(-n);
  const own = list.filter(e => !last.includes(e.id)), fresh = own.filter(e => !shared.includes(e.id));
  const pool = fresh.length ? fresh : own.length ? own : list;
  let t = rand() * pool.reduce((s, e) => s + e.weight, 0);
  for (const e of pool) if ((t -= e.weight) < 0) return e;
  return pool[pool.length - 1];
}
// what the gate reads from the built page: the parts that are no class of the kit's first forms (those consistency.mjs
// reads by their classes), each with the selector that marks it
export const frameMatches = (skill = SKILL_DIR) => partsDeck(skill).filter(e => !e.starter).map(e => ({ id: e.id, part: e.part, match: e.match }));
