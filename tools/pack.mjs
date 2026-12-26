#!/usr/bin/env node
// Maintainer build. No install or network. Write two standalone skill ZIPs in the current folder's
// ignored .taste-skill directory. An allowlist keeps private studies and optional kits out.
import { readFileSync } from 'node:fs';
import { crc32, deflateRawSync } from 'node:zlib';
import { smallerText } from './pack-text.mjs';
import { groupScripts } from './pack-groups.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeFile } from '../skills/taste-skill/scripts/lib/files.mjs';

const args = process.argv.slice(2);
const usage = 'Usage: node tools/pack.mjs [--demos]\nWrite both skill ZIPs under .taste-skill/ here. Add --demos to include a separate example ZIP.';
if (args.length === 1 && ['--help', '-h'].includes(args[0])) {
  console.log(usage);
  process.exit(0);
}
if (args.length > 1 || (args.length && args[0] !== '--demos')) {
  console.error(usage);
  process.exit(2);
}

// Omit whole developer comments from the standalone archive only. Keep
// line numbers, the CLI help block, source notices and template text.
// The pack test checks every changed line separately with the JS parser.
function portableSource(source) {
  if (/[\r\u2028\u2029]|\\\n|\\\x60/.test(source)) return source;
  if (/^[ \t]*(?:\/\/|\/\*|\*).*(?:©|copyright|notice|spdx|licen[sc]e|@|\bcredits?\s*[:=]|attribution)/mi.test(source)) return source;
  let template = false, block = false;
  return source.split('\n').map(line => {
    if (!template && !block && /^[ \t]*\/\//.test(line) && !/\/\*|\*\//.test(line)) return '';
    if (!template && line.includes('/*')) block = true;
    if (block && line.includes('*/')) block = false;
    if (line.split('\x60').length % 2 === 0) template = !template;
    return line;
  }).join('\n');
}

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n');
const version = JSON.parse(read('.codex-plugin/plugin.json')).version;
const skill = file => read('skills/taste-skill/' + file);
const copy = read('skills/taste-copywriting/SKILL.md');
const entries = new Map([
  ['SKILL.md', skill('SKILL.md')
    .replace(/^hooks:\n[\s\S]*?(?=^---$)/m, '')
    .replace(/ In this kit, try `photos\.mjs search .*?\(references\/photos\.md\)\./, '')
    .replace(/ In this kit, see .*?\(assets\/strip\/README\.md\) for a burst or contact sheet\./, '')
    .replace(/ In this kit, compare \[three proofs\].*?paragraph, action and name\./, '')
    .replace(' For print sizes use a [fixed wall](assets/mat/README.md).', '')
    .replace(/ For an existing 2\.5 kit build .*?\(references\/kit\.md\) instead\./, '')],
  ['references/writing.md', skill('references/writing.md')],
  ['LICENSE', read('LICENSE')]
]);
if (/^hooks:|identity\.mjs|photos\.mjs|assets\/(?:identity|mat|strip|continuity|prints|layers|contours|panels|solid)\/|references\/(?:kit|photos|type-elements)\.md/m.test(entries.get('SKILL.md'))) throw Error('Check the portable instructions.');
// Install the chosen directions offline. Leave the older kit and the field
// studies in the repository. New families need a deliberate addition here.
for (const family of [
  'photographic', 'print', 'space', 'objects', 'type', 'index', 'signal', 'character', 'workspace', 'operations'
]) {
  const file = 'subskills/' + family + '/SKILL.md';
  entries.set(file, skill(file));
}
for (const file of [
  'library/directions.json', 'library/styles.json',
  'scripts/glyph.mjs', 'assets/glyphs/heroicons.json', 'assets/glyphs/LICENSE.txt', 'scripts/mount.mjs', 'scripts/skyline.mjs',
  'scripts/face.mjs', 'scripts/material.mjs', 'scripts/lib/net.mjs', 'assets/glyphs/brands.json', 'assets/photos/sets.json',
  'scripts/direct.mjs', 'scripts/look.mjs', 'scripts/style.mjs', 'scripts/lib/series.mjs', 'scripts/lib/progression.mjs', 'scripts/lib/page-action.mjs', 'scripts/lib/stage.mjs',
  'subskills/character/drawing.md', 'scripts/mascot.mjs',
  ...['source', 'rig', 'svg', 'player', 'stage', 'studio', 'rive', 'routes',
    'flight', 'swim', 'metal', 'forest', 'fold', 'marks'].map(s => 'scripts/lib/mascot-' + s + '.mjs'),
  'scripts/poster.mjs', 'assets/poster/anybody/OFL.txt',
  ...['source', 'words', 'fit', 'engine', 'page', 'studio'].map(s => 'scripts/lib/poster-' + s + '.mjs'),
  'scripts/paint.mjs', 'scripts/lib/paint-engine.mjs', 'scripts/lib/paint-roles.mjs',
  'scripts/lib/paint-contrast.mjs', 'scripts/lib/paint-css.mjs', 'scripts/lib/paint-source.mjs', 'scripts/lib/paint-board.mjs',
  'scripts/ink.mjs', ...['screen','source','board'].map(s => 'scripts/lib/ink-' + s + '.mjs'),
  'scripts/lib/page-finish.mjs', 'scripts/lib/page-draw.mjs', 'scripts/lib/end-layout.mjs', 'scripts/lib/mapfold.mjs',
  'scripts/lib/halftone.mjs',
  'scripts/lib/planes.mjs',
  'scripts/lib/ridge.mjs', 'scripts/lib/crossing.mjs', 'scripts/lib/art-brief.mjs', 'scripts/lib/set-print.mjs',
  'scripts/lib/grounds.mjs', 'scripts/lib/contexts.mjs', 'scripts/lib/look-crop.mjs', 'scripts/lib/look-divisions.mjs', 'scripts/lib/look-demo.mjs',
  'scripts/pigment.mjs', 'scripts/lib/pigment.mjs', 'scripts/lib/look-space.mjs',
  'scripts/lib/look-dock.mjs', 'scripts/lib/look-clipboard.mjs',
  'scripts/lib/timed-work.mjs',
  'scripts/lib/artwork.mjs', 'scripts/lib/editing.mjs', 'scripts/lib/departures.mjs', 'scripts/lib/question.mjs', 'scripts/lib/samples.mjs', 'scripts/lib/situation.mjs', 'scripts/lib/purpose.mjs', 'scripts/lib/rollout.mjs',
  'scripts/lib/passage.mjs',
  'scripts/lib/lathe.mjs',
  'scripts/lib/field.mjs',
  'scripts/lib/arc.mjs',
  'scripts/lib/intertitle.mjs',
  'scripts/lib/dial.mjs',
  'scripts/lib/drawer.mjs',
  'scripts/lib/album.mjs', 'scripts/lib/assembly.mjs', 'scripts/lib/transfer.mjs', 'scripts/lib/style-offer.mjs',
  'scripts/relief.mjs', 'scripts/lib/relief-view.mjs',
  'scripts/score.mjs', 'scripts/lib/score-read.mjs', 'scripts/lib/score-player.mjs',
  'scripts/aperture.mjs', 'scripts/lib/aperture-command.mjs', 'scripts/lib/aperture-mask.mjs', 'scripts/lib/aperture-plate.mjs', 'scripts/lib/aperture-studio.mjs',
  ...['source', 'optics', 'motion', 'css', 'layout', 'arrival'].map(s => 'scripts/lib/light-' + s + '.mjs'),
  'scripts/lib/exchange.mjs', 'scripts/peek.mjs', 'scripts/reply.mjs', 'scripts/lib/finish-note.mjs',
  'scripts/bento.mjs', 'scripts/lib/bento-grid.mjs',
  'scripts/lib/optics.mjs', 'scripts/lib/lens-sheet.mjs',
  'scripts/gradient.mjs', 'scripts/lib/gradient-engine.mjs', 'scripts/lib/gradient-board.mjs',
  'scripts/layout.mjs', 'scripts/lib/layout-engine.mjs', 'scripts/lib/layout-board.mjs',
  'scripts/cast.mjs', ...['shape','light','motion','source','board'].map(s => 'scripts/lib/cast-' + s + '.mjs'),
  'scripts/sign.mjs', ...['glyphs','draw','source','motion','board','profile','ruler','stamp'].map(s => 'scripts/lib/sign-' + s + '.mjs'),
  'scripts/rates.mjs', 'scripts/lib/rates-model.mjs', 'scripts/lib/rates-view.mjs', 'scripts/lib/rates-css.mjs',
  'scripts/intervals.mjs', 'assets/intervals/plot.css', 'assets/intervals/play.js', 'assets/intervals/case.css',
  'scripts/button.mjs', 'scripts/lib/button-source.mjs', 'scripts/lib/button-board.mjs',
  'scripts/lib/button-actions.mjs', 'scripts/lib/button-layout.mjs', 'scripts/lib/button-shapes.mjs', 'scripts/lib/button-fit.mjs', 'scripts/lib/button-ink.mjs',
  'scripts/lib/lettering.mjs','scripts/lib/lettering-files.mjs', 'scripts/lib/lettering-ink.mjs', 'scripts/lib/lettering-stack.mjs',
  'scripts/lib/lettering-lines.mjs',
  'scripts/lib/sheet-source.mjs', 'scripts/lib/sheet-board.mjs',
  'scripts/lib/words-fit.mjs', 'scripts/lib/words-board.mjs', 'scripts/lib/words-source.mjs',
  'assets/paper/paper.css', 'assets/paper/paper.js', 'assets/fan/fan.js', 'assets/flap/flap.js',
  'assets/spread/open.js', 'assets/spread/book.css', 'assets/spread/README.md',
  'scripts/lib/navigation.mjs',
  'scripts/lib/frame-engine.mjs', 'scripts/lib/frame-sites.mjs', 'scripts/lib/frame-desk.mjs',
  'scripts/lib/style-random.mjs', 'scripts/lib/style-type.mjs', 'scripts/lib/style-picture.mjs',
  'scripts/lib/style-catalogue.mjs', 'scripts/lib/style-history.mjs',
  'scripts/lib/style-folders.mjs', 'scripts/lib/style-export.mjs',
  'scripts/lib/editor-head.mjs',
  'scripts/lib/carry.mjs', 'scripts/lib/carry-route.mjs', 'scripts/lib/carry-sample.mjs',
  'scripts/wrap.mjs', 'scripts/lib/cylinder.mjs', 'scripts/lib/shelf.mjs',
  'scripts/lib/kinetic.mjs', 'scripts/lib/screen.mjs', 'scripts/gallery.mjs', 'scripts/lib/gallery-page.mjs', 'scripts/lib/gallery-play.mjs', 'scripts/lib/gallery-through.mjs',
  'scripts/story.mjs', 'scripts/lib/story-sequence.mjs', 'scripts/lib/story-shift.mjs',
  'scripts/lib/story-routes.mjs', 'scripts/lib/story-board.mjs', 'scripts/lib/story-art.mjs', 'scripts/lib/scene.mjs',
  'scripts/lib/pairing.mjs', 'scripts/lib/pairing-art.mjs', 'scripts/lib/pairing-style.mjs',
  'scripts/lib/closing.mjs', 'scripts/lib/closing-art.mjs', 'scripts/lib/closing-style.mjs',
  'scripts/lib/theatre.mjs', 'scripts/lib/trail.mjs',
  'scripts/lib/look-pages.mjs',
  'scripts/lib/journey.mjs', 'scripts/lib/evidence.mjs', 'scripts/lib/continuation.mjs', 'scripts/lib/subjects.mjs', 'scripts/lib/approach.mjs', 'scripts/lib/surface.mjs', 'scripts/lib/surface-water.mjs',
  'scripts/lib/chapter.mjs', 'scripts/lib/illustrated.mjs', 'scripts/lib/photo-link.mjs', 'scripts/lib/chapter-art.mjs', 'scripts/lib/chapter-stage.mjs',
  'scripts/lib/scene-plan.mjs', 'scripts/lib/picture-motion.mjs', 'scripts/lib/refraction.mjs',
  ...['browser', 'deadline', 'files', 'help', 'look-assets', 'look-balance', 'look-finish', 'look-prose', 'look-flow', 'look-motion', 'look-page', 'look-report', 'look-reflow', 'look-task', 'proc', 'serve'].map(s => 'scripts/lib/' + s + '.mjs')
]) {
  let source = skill(file);
  if (file.endsWith('.mjs')) source = portableSource(source);
  if (file.endsWith('.json')) source = JSON.stringify(JSON.parse(source)) + '\n';
  entries.set(file, source);
}

// Keep each local font with its notice. Preserve WOFF2 bytes exactly.
for (const slug of ['figtree', 'familjen-grotesk', 'instrument-sans', 'public-sans']) {
  const folder = 'assets/fonts/' + slug + '/';
  for (const file of ['font.css', 'OFL.txt']) entries.set(folder + file, skill(folder + file));
  const file = folder + 'latin.woff2';
  entries.set(file, readFileSync(path.join(root, 'skills/taste-skill', file)));
}

// The existing variable poster face also serves the wide and condensed
// headings. Ship its bytes only once.
for (const slug of ['anton', 'bricolage-grotesque', 'newsreader', 'tenor-sans', 'jost']) {
  const folder = 'assets/lettering/' + slug + '/';
  entries.set(folder + 'OFL.txt', skill(folder + 'OFL.txt'));
  const file = folder + 'latin.woff2';
  entries.set(file, readFileSync(path.join(root, 'skills/taste-skill', file)));
}
const displayFace = 'assets/poster/anybody/latin.woff2';
entries.set(displayFace, readFileSync(path.join(root, 'skills/taste-skill', displayFace)));

// ZIP32, one top-level folder, LF text, no platform-specific timestamps or external attributes.
// Fixed 1980-01-01. Small inputs permit a single write through the skill's checked file API.
groupScripts(entries);

const u16 = n => { const b = Buffer.alloc(2); b.writeUInt16LE(n); return b; };
const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
function pack(entries, name = entries.get('SKILL.md')?.match(/^name: ([a-z0-9-]+)$/m)?.[1]) {
  if (!name || !/^[a-z0-9-]+$/.test(name) || !/^\d+\.\d+\.\d+$/.test(version)) throw Error('Check the skill name and package version.');
  const local = [], central = [];
  let offset = 0, bytes = 0;
  for (const [file, value] of entries) {
    const raw = Buffer.from(value);
    // Both candidates are ZIP method 8. Keep fonts on zlib's normal path.
    const stream = deflateRawSync(raw, { level: 9 });
    const zipped = typeof value === 'string' ? smallerText(raw, stream) : stream;
    const filename = Buffer.from(name + '/' + file);
    const meta = [
      u16(20), u16(0x800), u16(8), u16(0), u16(33), u32(crc32(raw)),
      u32(zipped.length), u32(raw.length), u16(filename.length), u16(0)
    ];
    const record = Buffer.concat([u32(0x04034b50), ...meta, filename, zipped]);
    local.push(record);
    central.push(Buffer.concat([
      u32(0x02014b50), u16(20), ...meta, u16(0), u16(0), u16(0), u32(0), u32(offset), filename
    ]));
    offset += record.length;
    bytes += raw.length;
  }
  const index = Buffer.concat(central);
  const archive = Buffer.concat([
    ...local, index, u32(0x06054b50), u16(0), u16(0), u16(entries.size), u16(entries.size), u32(index.length), u32(offset), u16(0)
  ]);
  const file = path.join('.taste-skill', name + '-' + version + '.zip');
  writeFile(file, archive);
  console.log(file + ' (' + entries.size + ' files, ' + bytes + ' bytes, ' + archive.length + ' compressed)');
}

pack(entries);
pack(new Map([['SKILL.md', copy], ['LICENSE', entries.get('LICENSE')]]));

// Attach two self-contained pages to a release without shipping the repository.
// Only the two checked-in examples use this path. Preserve literal JS and CSS bytes.
if (args[0] === '--demos') {
  const fonts = 'assets/fonts/public-sans/';
  const terms = entries.get('LICENSE') + '\n' + entries.get(fonts + 'OFL.txt');
  const data = entries.get(fonts + 'latin.woff2').toString('base64');
  const face = entries.get(fonts + 'font.css')
    .replace('See OFL.txt.', 'See license above.')
    .replace('./latin.woff2', 'data:font/woff2;base64,' + data);
  const pages = new Map();
  for (const slug of ['ink-club', 'orbit']) {
    const source = file => read('examples/v2.6/' + slug + '/' + file);
    const style = '/*!\n' + terms + '*/\n' + face + source('style.css');
    const script = source('app.js');
    if (terms.includes('*/') || /<\/style/i.test(style) || /<\/script|<!--/i.test(script)) {
      throw Error('Check the inline assets for ' + slug);
    }
    const page = source('index.html')
      .replace('<link rel="stylesheet" href="../../../skills/taste-skill/assets/fonts/public-sans/font.css">', '')
      .replace('<link rel="stylesheet" href="style.css">', () => '<style>\n' + style + '</style>')
      .replace('<script defer src="app.js"></script>', '')
      .replace('</body>', () => '<script>\n' + script + '</script>\n</body>');
    if (!page.includes(style) || !page.includes(script) || /<(?:link|script)\b[^>]*(?:src|href)=/i.test(page)) {
      throw Error('Check the standalone markup for ' + slug);
    }
    pages.set(slug + '.html', page);
  }
  pack(pages, 'taste-demos');
}
