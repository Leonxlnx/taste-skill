#!/usr/bin/env node
// copy-lint.mjs reads a letter written as a named character reference (&uuml;, &eacute;, &szlig;, &lstrok;) as that
// letter, so a page that escapes its accents reads like the same page in UTF-8: a German heading keeps its words
// instead of breaking at every umlaut and failing copy-heading-words. No browser.
//   node tests/copy-lint-entities.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const LINT = path.join(ROOT, 'skills', 'taste-skill', 'scripts', 'copy-lint.mjs');
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'copy-lint-entities-'));
// copy-lint exits 1 on any FAIL finding and these pages always have some, so read its JSON whatever the exit code
const lint = (name, html) => {
  const f = path.join(TMP, name);
  fs.writeFileSync(f, html);
  const r = spawnSync(process.execPath, [LINT, f, '--kind', 'product', '--category', 'bread rolls', '--json'], { encoding: 'utf8' });
  try { return JSON.parse(r.stdout).files[0]; } catch { return { words: -1, headings: [], findings: [], error: (r.stderr || '').trim().split('\n').pop() }; }
};
const page = (h1, p) => `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Bakery</title></head><body><main><h1>${h1}</h1><p>${p}</p></main></body></html>\n`;
let failed = 0;
const check = (ok, msg, extra) => { if (ok) console.log('ok - ' + msg); else { failed++; console.error('not ok - ' + msg + (extra ? '\n    ' + extra : '')); } };
const ids = (rep) => rep.findings.map((f) => f.id + ' ' + f.sev).sort();

// 1. German: the escaped page reads like the UTF-8 page, and its 7-word h1 passes copy-heading-words
{
  const plain = lint('de-utf8.html', page('Schöne Brötchen für Ihr Frühstück in München', 'Wir backen jeden Morgen frisch, außer am Sonntag.'));
  const escaped = lint('de-entities.html', page('Sch&ouml;ne Br&ouml;tchen f&uuml;r Ihr Fr&uuml;hst&uuml;ck in M&uuml;nchen', 'Wir backen jeden Morgen frisch, au&szlig;er am Sonntag.'));
  check(escaped.headings[0] === 'Schöne Brötchen für Ihr Frühstück in München', 'German: the h1 keeps its umlauts', JSON.stringify(escaped.headings));
  check(escaped.words === plain.words, `German: the escaped page has the same word count (${plain.words})`, `escaped ${escaped.words}`);
  check(!ids(escaped).some((id) => id.startsWith('copy-heading-words')), 'German: no copy-heading-words finding', JSON.stringify(ids(escaped)));
  check(JSON.stringify(ids(escaped)) === JSON.stringify(ids(plain)), 'German: the same findings as the UTF-8 page', JSON.stringify([ids(plain), ids(escaped)]));
}

// 2. capitals keep their case, and other marks and letters read too (French, Czech, Polish, Danish, Hungarian, Spanish,
// Latvian, Turkish), and so does every letter HTML names on its own rather than as a letter and a mark
{
  const own = { szlig: '\u00df', aelig: '\u00e6', AElig: '\u00c6', oslash: '\u00f8', Oslash: '\u00d8', oelig: '\u0153', OElig: '\u0152',
    eth: '\u00f0', ETH: '\u00d0', thorn: '\u00fe', THORN: '\u00de', lstrok: '\u0142', Lstrok: '\u0141', dstrok: '\u0111', Dstrok: '\u0110',
    hstrok: '\u0127', Hstrok: '\u0126', tstrok: '\u0167', Tstrok: '\u0166', eng: '\u014b', ENG: '\u014a', ijlig: '\u0133', IJlig: '\u0132',
    lmidot: '\u0140', Lmidot: '\u013f', inodot: '\u0131', imath: '\u0131', kgreen: '\u0138', napos: '\u0149', angst: '\u00c5' };
  const escaped = [
    '&Uuml;ber &Eacute;tienne',
    'Caf&eacute; cr&egrave;me &agrave; Montr&eacute;al, &Scaron;koda v &Ccaron;esk&yacute;ch Bud&ecaron;jovic&iacute;ch',
    '&Lstrok;&oacute;d&zacute;, &zdot;&oacute;&lstrok;w i m&aogon;ka, &AElig;bler fra &Aring;rhus, &oslash;l, G&ouml;d&ouml;ll&odblac;',
    'Espa&ntilde;a, Fran&ccedil;ais, h&ocirc;tel, R&imacr;ga, A&gbreve;r&inodot;',
    Object.keys(own).map((n) => `&${n};`).join(' '),
  ];
  const letters = [
    'Über Étienne',
    'Café crème à Montréal, Škoda v Českých Budějovicích',
    'Łódź, żółw i mąka, Æbler fra Århus, øl, Gödöllő',
    'España, Français, hôtel, Rīga, Ağrı',
    Object.values(own).join(' '),
  ];
  const html = (hs) => `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Bakery</title></head><body><main><h1>${hs[0]}</h1>${hs.slice(1).map((h) => `<h2>${h}</h2>`).join('')}</main></body></html>\n`;
  const rep = lint('mixed.html', html(escaped));
  check(JSON.stringify(rep.headings) === JSON.stringify(letters), 'capitals and marks: each heading reads as its letters', JSON.stringify(rep.headings));
  check(rep.words === lint('mixed-utf8.html', html(letters)).words, 'capitals and marks: the same word count as the UTF-8 page', `got ${rep.words}`);
}

// 3. a name that is not a letter still reads as before: a space between words, or its sign
{
  const rep = lint('signs.html', page('Brot&hearts;Kuchen', 'Ab 3&nbsp;&euro; pro St&uuml;ck &rarr; jeden Tag.'));
  check(rep.headings[0] === 'Brot Kuchen', 'a name copy-lint has no entry for, such as &hearts;, still reads as a space', JSON.stringify(rep.headings));
  // these four look like a letter and a mark, but HTML gives them signs: ⊙, ⋅, a combining mark, ◯
  const signs = lint('signs-dot.html', page('Brot&sdot;Kuchen&odot;Torten&xcirc;Kekse&tdot;Tee', 'Ab 3&nbsp;&euro; pro St&uuml;ck.'));
  check(signs.headings[0] === 'Brot Kuchen Torten Kekse Tee', '&sdot;, &odot;, &xcirc; and &tdot; still read as a space', JSON.stringify(signs.headings));
  // HTML has no &Xuml; or &bgrave;, and names of object properties are not names either
  const odd = lint('signs-odd.html', page('Brot&Xuml;Kuchen&bgrave;Torten&toString;Kekse&constructor;Tee', 'Ab 3&nbsp;&euro; pro St&uuml;ck.'));
  check(odd.headings[0] === 'Brot Kuchen Torten Kekse Tee', 'names HTML does not define, and &toString; or &constructor;, read as a space', JSON.stringify(odd.headings));
}

fs.rmSync(TMP, { recursive: true, force: true });
if (failed) { console.error(`${failed} check(s) failed`); process.exit(1); }
console.log('copy-lint entity checks passed');
