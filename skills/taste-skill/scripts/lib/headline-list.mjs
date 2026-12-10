// headline-list.mjs: a headline is a message, never a list of names (clean-9c item 8; r25 Feld: the h1 "Waldviertel Graz
// Linz", three place names set as door links, passed copy-headline because the lead under it named the client, "the
// hero is three place names, not a message"; r24 Feld: "Library Kindergarten Music school"). consistency.mjs's
// copy-headline FAILs what this names, whatever the lead says.
//   nameList(h1, names) -> '' for a message, else why it is a list: two links or more that are the whole h1 (three words a
//                          link at most), or two words or more, each one capitalised (or a figure), that are not the
//                          client's name (the <title> up to its colon, the header's wordmark)
//   h1: { text, links }   names: the client's names as written
const norm = (t) => String(t || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
export function nameList(h1, names = []) {
  if (!h1 || !h1.text) return '';
  const text = String(h1.text).replace(/\s+/g, ' ').trim(), words = text.split(' ').filter((w) => /[\p{L}\p{N}]/u.test(w));
  if (words.length < 2) return '';
  const own = names.map(norm).filter(Boolean);
  if (own.includes(norm(text))) return '';
  const links = +h1.links || 0;
  if (links >= 2 && words.length <= links * 3) return `${links} links and nothing else, a row of names`;
  if (words.every((w) => /^[\p{Lu}\p{N}]/u.test(w.replace(/^[^\p{L}\p{N}]+/u, '')))) return `${words.length} capitalised words and no other, a list of names`;
  return '';
}
