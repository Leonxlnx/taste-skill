import { withoutComments } from './source-markup.mjs';
// script-tags.mjs: the <script src> tags a page loads, read from its HTML with its comments taken out first: a comment is
// text, never a tag (clean-6b item 6; r23 Feld and Osteria copied the plan, with the starter's <script> lines, into a
// comment of the page, and the gate's script-twice FAILed them on it). gate.mjs reads script-twice and script-module
// from it.
//   scriptTags(html) -> [{ src, mod, key }]   src as written, mod: type="module", key: the path without ./, ? and #;
//                                             local files only (no http:, https: or // address)
export function scriptTags(html) {
  const live = withoutComments(html);
  return [...live.matchAll(/<script\b([^>]*)>/gi)].map((m) => ({ src: (m[1].match(/\bsrc\s*=\s*["']([^"']+)["']/i) || [])[1], mod: /\btype\s*=\s*["']?module/i.test(m[1]) }))
    .filter((t) => t.src && !/^(https?:)?\/\//i.test(t.src)).map((t) => ({ ...t, key: t.src.replace(/^\.\//, '').split(/[?#]/)[0] }));
}
