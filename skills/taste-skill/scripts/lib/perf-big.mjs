// perf-big: the dealt 3D big piece's own JS budget (fix-39 item 3c). A plan that deals a three kit as its big piece
// (plan.json big.id names a folder of assets/three with a piece.js) loads three.js (about 675 KiB parsed), kit.js
// (about 79 KiB) and the piece. kit.js imports three.js only when a piece mounts, so the runtime loads lazily and only
// where the piece runs (a phone that shows the stills loads none of it). Those files count in the piece's own budget;
// perf.mjs's JS line holds the rest of the page to the floor. A page that loads three.js eagerly (a <script src>, a
// modulepreload, a static import in the page) gets no such budget: every byte counts on the JS line.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const THREE_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'assets', 'three');
// [warn above, fail above] KiB, parsed: three.js, kit.js and the largest kit piece with room for the piece's own data
export const BIG3_KB = [850, 950];

// the kit's three pieces (the folders of assets/three that hold a piece.js)
export function threeKits(dir = THREE_DIR) {
  try { return fs.readdirSync(dir).filter((d) => !d.startsWith('_') && fs.existsSync(path.join(dir, d, 'piece.js'))); } catch { return []; }
}

// the dealt big piece's id from the page's plan, when it is one of the kit's three pieces: big.id, else the second
// piece a place is dealt for its route scene (big.also.id, deal-39: the hero stays a photograph)
export function planBigThree(pageFile, kits = threeKits()) {
  try {
    const plan = JSON.parse(fs.readFileSync(path.join(path.dirname(pageFile), '.taste-skill', 'plan.json'), 'utf8'));
    const big = (plan && plan.big) || {};
    return [big.id, big.also && big.also.id].find((id) => id && kits.includes(id)) || null;
  } catch { return null; }
}

// the big piece's own files among the page's scripts: js = [{ url, bytes }] (parsed bytes), html = the page's source
export function bigPieceJs(js, { bigId, html = '' }) {
  if (!bigId) return null;
  const esc = bigId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const own = [/\/three\/vendor\/three[\w.-]*\.js(?:[?#]|$)/i, /\/three\/kit\.js(?:[?#]|$)/i, new RegExp(`/three/${esc}/piece\\.js(?:[?#]|$)`, 'i')];
  const files = js.filter((r) => own.some((re) => re.test(r.url)));
  const eager = /<script\b[^>]*\bsrc=["'][^"']*three\/vendor\/three|<link\b[^>]*modulepreload[^>]*three\/vendor\/three|<link\b[^>]*three\/vendor\/three[^>]*modulepreload|\bimport\s+(?:[\w*{}\s,]+\s+from\s+)?["'][^"']*three\/vendor\/three/i.test(html);
  return { bigId, files, bytes: files.reduce((a, r) => a + (r.bytes || 0), 0), lazy: !eager };
}
