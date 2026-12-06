// The dealt scene's held stage, as the kit ships it (r11 Pebble, Tempo, Ostra: a type-only scene, the dot that becomes
// a full stop, the letter that floods the ground, failed the picture and air checks by design and every builder waived
// them). A section that holds a kit scene (data-big-scene="<id>" with assets/scenes/<id>/meta.json) is that scene's
// stage: the scene is its picture, its held screen is its height, its ground runs to its foot. There, and only there,
// the checks below turn from FAIL to WARN, with the reason in the message. A builder's own scene id, a section beside
// the scene or any other check keeps its FAIL.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const STAGE_CHECKS = new Set(['no-visual', 'empty-band', 'empty-area', 'one-section', 'cramped', 'section-height']);
const SKILL = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const isKitScene = id => /^[a-z0-9-]+$/.test(id) && fs.existsSync(path.join(SKILL, 'assets', 'scenes', id, 'meta.json'));
// the kit sections that hold their stage (assets/sections/manifest.json big: true): the page's big moment as the kit
// ships it, a type-only stage among them (the giant word sequence), so the same checks are a WARN there (fix-20: the
// expressive demo's night hours)
let bigKit = null;
const isBigKit = id => {
  if (!bigKit) { try { const m = JSON.parse(fs.readFileSync(path.join(SKILL, 'assets', 'sections', 'manifest.json'), 'utf8')); bigKit = new Set((Array.isArray(m) ? m : m.sections || []).filter(x => x && x.big).map(x => x.id)); } catch { bigKit = new Set(); } }
  return bigKit.has(id);
};

// the ids of the sections that hold a kit scene (the section itself, or one inside it), from the page source
export function sceneSections(html) {
  const src = String(html || '').replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, '');
  const out = [];
  const opens = [...src.matchAll(/<section\b([^>]*)>/gi)];
  opens.forEach((m, i) => {
    const id = (m[1].match(/\sid\s*=\s*["']?([\w-]+)/i) || [])[1];
    const upto = i + 1 < opens.length ? opens[i + 1].index : src.length;
    const scene = (src.slice(m.index, upto).match(/\sdata-big-scene\s*=\s*["']?([\w-]+)/i) || [])[1];
    const pattern = (m[1].match(/\sdata-pattern\s*=\s*["']?([\w-]+)/i) || [])[1];
    if (id && scene && isKitScene(scene)) out.push({ id, scene });
    else if (id && pattern && isBigKit(pattern)) out.push({ id, scene: pattern });
  });
  return out;
}

// findings of one width (or all): a stage check on a kit scene's section becomes a WARN, the others stay as they are
export function sceneStage(findings, html) {
  const secs = sceneSections(html);
  if (!secs.length) return findings;
  return findings.map(f => {
    if (f.sev !== 'FAIL' || !STAGE_CHECKS.has(f.check)) return f;
    const where = String(f.sel || f.where || '');
    // a section the finding names is a scene's stage (an empty band beside a scene: the scene's cut to its ground)
    const hit = where.split(/\s+\/\s+/).map(w => secs.find(s => new RegExp('#' + s.id + '(?![\\w-])').test(w))).find(Boolean);
    if (!hit) return f;
    return { ...f, sev: 'WARN', msg: f.msg + ` (the stage of the dealt scene ${hit.scene}, held as the kit ships it: a WARN there)` };
  });
}
