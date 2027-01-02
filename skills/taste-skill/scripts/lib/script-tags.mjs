// script-tags.mjs: the <script src> tags a page loads, read from its HTML with its comments taken out first: a comment is
// text, never a tag (clean-6b item 6; r23 Feld and Osteria copied the plan, with the starter's <script> lines, into a
// comment of the page, and the gate's script-twice FAILed them on it). gate.mjs reads script-twice and script-module
// from it.
//   scriptTags(html) -> [{ src, mod, key }]   src as written, mod: type="module", key: the path without ./, ? and #;
//                                             local files only (no http:, https: or // address)
const SCRIPT_EL = /<script(?=[\t\n\f\r />])((?:"[^"]*"|'[^']*'|[^>"'])*)>(?:[\s\S]*?<\/script(?=[\t\n\f\r />])[^>]*>)?/gi;
const SRC_ATTR = /\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>\x60]+))/i;
const TYPE_ATTR = /\btype\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>\x60]+))/i;
const pick = (m) => (m ? (m[1] ?? m[2] ?? m[3]) : undefined);

export function scriptTags(html) {
  // Comments and the text content of RCDATA elements (textarea, title) are text, never tags: a literal
  // <script src=...> example there must not start a match that swallows the real script tags after it.
  const live = String(html || '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(textarea|title)(?=[\t\n\f\r />])(?:"[^"]*"|'[^']*'|[^>"'])*>[\s\S]*?<\/\1(?=[\t\n\f\r />])[^>]*>/gi, '');
  return [...live.matchAll(SCRIPT_EL)]
    .map((m) => ({
      src: pick(SRC_ATTR.exec(m[1])),
      mod: (pick(TYPE_ATTR.exec(m[1])) || '').trim().toLowerCase() === 'module',
    }))
    .filter((t) => t.src && !/^(https?:)?\/\//i.test(t.src))
    .map((t) => ({ ...t, key: t.src.replace(/^\.\//, '').split(/[?#]/)[0] }));
}
