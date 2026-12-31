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

// Brazilian Portuguese stock lines: each one is a finding, and plain sentences that share their words are not.
{
  const stock = [
    'Em um mercado cada vez mais competitivo, sua marca precisa de presença.',
    'No mundo acelerado de hoje, ninguém tem tempo a perder.',
    'Desbloqueie o potencial da sua equipe.',
    'Libere todo o potencial do seu negócio.',
    'Leve o seu negócio para o próximo nível.',
    'Eleve sua marca a um novo patamar.',
    'Não é só um café, é uma experiência.',
    'Mais do que uma padaria, somos uma família.',
    'Somos mais do que uma agência, somos uma parceira.',
    'O futuro da contabilidade chegou.',
    'O futuro do varejo é agora',
    'Diga adeus às planilhas.',
    'Mergulhe neste universo de sabores.',
    'Soluções completas para a sua empresa.',
    'Tudo na palma da sua mão.',
    'Agende em apenas alguns cliques.',
    'Não procure mais: a sua casa está aqui.',
  ];
  const plain = [
    'O mercado de hoje fecha às 14h.',
    'O Mercado Municipal abre cada vez mais cedo.',
    'Libere o acesso do entregador pela portaria.',
    'Leve o casaco para o próximo passeio.',
    'O elevador leva o visitante ao próximo andar.',
    'O curso não é só para professores, mas também para estagiários.',
    'A entrada não é pela frente, é pela lateral.',
    'O prazo não é uma semana, é uma tarde.',
    'O futuro do prédio será decidido em março.',
    'Ela disse adeus à cidade em 1998.',
    'Mergulhe o saquinho em água quente por três minutos.',
    'A solução completa para o exercício 3 está na página 40.',
    'O filhote cabe na palma da mão.',
    'O mouse registra dois cliques por segundo.',
    'Agende em poucos cliques.',
    'Não procure mais o recibo, ele está no caixa.',
    'Reservar mais do que um quarto é uma opção para famílias de seis pessoas.',
    'Para mais do que um quarto, é uma boa ideia ligar antes.',
    'O futuro do prédio chegou a ser discutido pela prefeitura em março.',
    'O futuro do parque chegou à Câmara em março.',
    'O futuro do terreno é agora responsabilidade da prefeitura.',
    'A escada rolante leva o visitante ao próximo nível.',
    'Libere o poder especial ao vencer a fase 3.',
    'Soluções completas para os exercícios estão na página 40.',
    'Se já achou o recibo, não procure mais.',
  ];
  const hits = (list) => findings(lint(['pt.md', list.join('\n\n') + '\n']), 'copy-portuguese-stock').flatMap((f) => f.hits || []);
  const found = hits(stock);
  check(found.length === stock.length, `Portuguese: ${stock.length} stock lines are found`, JSON.stringify(found.map((h) => h.match)));
  const wrong = hits(plain);
  check(wrong.length === 0, 'Portuguese: plain sentences pass', JSON.stringify(wrong));
}

fs.rmSync(TMP, { recursive: true, force: true });
if (failed) { console.error(`${failed} check(s) failed`); process.exit(1); }
console.log('copy-lint Unicode checks passed');
