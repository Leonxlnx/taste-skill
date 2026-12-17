#!/usr/bin/env node
// copy-lint.mjs reads sentences and headings in any script (PR #214, the Unicode part): a sentence may start with Ö,
// Ж or an Arabic letter and end with the Arabic question mark (؟), and a heading's shape keeps its own letters, so the
// example under a finding is its own sentence, copy-rhythm counts the sentences of a Russian or Arabic draft, and two
// pages that share a heading in German or Russian are told as such. No browser.
//   node tests/copy-lint-unicode.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const LINT = path.join(ROOT, 'skills', 'taste-skill', 'scripts', 'copy-lint.mjs');
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'copy-lint-unicode-'));
const lint = (...files) => {
  const r = spawnSync(process.execPath, [LINT, ...files.map(([name, text]) => { const f = path.join(TMP, name); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); return f; }), '--json'], { encoding: 'utf8' });
  try { return JSON.parse(r.stdout); } catch { return { files: [], cross: { shared: [] }, error: (r.stderr || '').trim().split('\n').pop() }; }
};
let failed = 0;
const check = (ok, msg, extra) => { if (ok) console.log('ok - ' + msg); else { failed++; console.error('not ok - ' + msg + (extra ? '\n    ' + extra : '')); } };
const findings = (rep, id) => (rep.files[0]?.findings || []).filter((f) => f.id === id);

// 1. the sentence around a hit: German sentences that start with Ö and Ä are sentences of their own
{
  const rep = lint(['de.md', 'Öffnungszeiten stehen unten auf der Seite. Öffnen Sie die Tür seamless mit Ihrer Karte. Ärger mit dem Schloss gibt es nie.\n']);
  const hit = findings(rep, 'copy-slop-word').flatMap((f) => f.hits || []).find((h) => /seamless/i.test(h.match));
  check(hit && hit.sentence === 'Öffnen Sie die Tür seamless mit Ihrer Karte.', 'German: the example is the sentence that holds the word', JSON.stringify(hit || rep.error || null));
}

// 2. copy-rhythm counts the sentences of a Russian and an Arabic draft (16 each)
const ru = ['Мы печём хлеб каждое утро.', 'Тесто стоит всю ночь.', 'Печь греется с пяти часов.', 'Первый хлеб готов к семи.', 'Ржаной хлеб пахнет тмином.', 'Белый хлеб мягкий и лёгкий.', 'Булочки выходят к восьми.', 'Кофе варим в турке.', 'Чай заваривают в чайнике.', 'Столы стоят у окна.', 'Летом открыта терраса.', 'Детям дают маленький хлеб.', 'Заказы принимаем по телефону.', 'Торты печём к праздникам.', 'Хлеб остаётся до вечера.', 'Вечером мы закрываемся в шесть.'];
const ar = ['نخبز الخبز كل صباح.', 'يرتاح العجين طوال الليل.', 'يسخن الفرن من الساعة الخامسة.', 'الخبز الأول جاهز في السابعة.', 'هل تريد خبزا ساخنا؟', 'الخبز الأسمر برائحة الكمون.', 'الخبز الأبيض طري وخفيف.', 'الكعك جاهز في الثامنة.', 'نحضر القهوة على النار.', 'هل تحب الشاي بالنعناع؟', 'الطاولات قرب النافذة.', 'في الصيف نفتح الشرفة.', 'نأخذ الطلبات بالهاتف.', 'نخبز الكعك للأعياد.', 'يبقى الخبز حتى المساء.', 'نغلق في السادسة مساء.'];
for (const [lang, sents] of [['Russian', ru], ['Arabic', ar]]) {
  const rep = lint([lang + '.md', sents.join(' ') + '\n']);
  const rhythm = findings(rep, 'copy-rhythm').find((f) => f.sev === 'INFO');
  check(rhythm && /^16 sentences\b/.test(rhythm.msg), `${lang}: copy-rhythm counts 16 sentences`, rhythm ? rhythm.msg : 'no copy-rhythm (' + (rep.error || 'the draft read as fewer than 15 sentences') + ')');
}

// 3. a heading shared by two pages keeps its own letters (German) and is found at all (Russian)
{
  const de = '## Öffnungszeiten für Gäste heute\n\nDie Bäckerei öffnet jeden Morgen um sieben Uhr.\n';
  const rep = lint(['a/index.md', de], ['b/index.md', de]);
  const shared = rep.cross?.shared || [];
  check(shared.some((s) => s.startsWith('"öffnungszeiten für gäste" in 2 files')), 'German: the shared heading is told in its own letters', JSON.stringify(shared));
  const r2 = '## Свежий хлеб каждое утро\n\nПекарня открывается в семь часов утра.\n';
  const rep2 = lint(['c/index.md', r2], ['d/index.md', r2]);
  check((rep2.cross?.shared || []).some((s) => s.startsWith('"свежий хлеб каждое" in 2 files')), 'Russian: the shared heading is found', JSON.stringify(rep2.cross?.shared || []));
}

// The Arabic phrase rule keeps a separate sentence for each hit, with or without a kasra.
{
  const sentences = ['ارتقِ بأعمالك اليوم.', 'ارتق بأعمالك غدا.'];
  const rep = lint(['phrases.md', ['متى نبدأ؟', ...sentences, 'نفتح في السادسة.'].join(' ')]);
  const hits = findings(rep, 'copy-arabic-slop-calque').filter(f => f.sev === 'FAIL').flatMap(f => f.hits);
  check(hits.length === 2 && hits.every((h, i) => h.sentence === sentences[i]), 'Arabic: both spellings report their own sentence', JSON.stringify(hits));
}

fs.rmSync(TMP, { recursive: true, force: true });
if (failed) { console.error(`${failed} check(s) failed`); process.exit(1); }
console.log('copy-lint Unicode checks passed');
