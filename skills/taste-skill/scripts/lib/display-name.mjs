// display-name.mjs: a dealt display hero whose h1 is the client's name (clean-6b item 6). The hero rule (hero-match,
// references/layout-v4.md) sets a display headline only for the name or four words at most, alone in the hero, so a
// one-word h1 there is the rule kept: copy-headline (consistency.mjs) does not WARN its word count (r23 Nordlicht could
// not clear that WARN).
//   displayName(P) -> true when P.heroScale is "display" and the h1's text is the name: the <title> up to its colon
//                     ("Nordlicht: a reading lamp ..."), or the header's wordmark ("Nordlicht, to the top")
//   P: { h1: { text }, heroScale, title, brand }, the page's facts as consistency.mjs reads them
const norm = (t) => String(t || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, '');
export function displayName(P) {
  if (!P || !P.h1 || String(P.heroScale || '') !== 'display') return false;
  const h = norm(P.h1.text);
  if (!h) return false;
  const names = [String(P.title || '').split(/[:|\u2013\u2014]|\s-\s/)[0], String(P.brand || '').split(',')[0]].map(norm).filter(Boolean);
  return names.includes(h);
}
