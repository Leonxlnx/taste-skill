// Check the small distribution in isolation. No projects are installed and no browser is started.
// Node 22+, no third-party modules. Test the actual bytes and entry points consumers receive.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { inflateRawSync, deflateRawSync, crc32 } from 'node:zlib';
import { smallerText } from '../tools/pack-text.mjs';
import { originals, chargeUnits } from './pack-groups.mjs';
import { checkMaterial } from './material.mjs';
import { checkPigment } from './pigment-cli.mjs';
import { checkFaces } from './face.mjs';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
const repo = fileURLToPath(new URL('../', import.meta.url));
// Exercise the alternative encoder even when zlib would win. Include no
// back-references, the longest match and a reference exactly 32 KiB away.
const bytes256=Buffer.from(Array.from({length:256},(_,i)=>i));
// Repeated prefixes of increasing length force the match cache to grow.
const stair=Buffer.concat(Array.from({length:128},(_,i)=>
  Buffer.concat([bytes256.subarray(0,i+3),Buffer.from([255])])));
const limit=Buffer.alloc(65536);
for(let at=0;at<limit.length;at+=stair.length)stair.copy(limit,at);
for(const raw of [bytes256,Buffer.alloc(4097,0x41),Buffer.concat([bytes256,Buffer.alloc(32768-256,0xff),bytes256]),limit]){
  const trial=smallerText(raw,Buffer.alloc(raw.length*2));
  assert.deepEqual(inflateRawSync(trial),raw);
  const stream=deflateRawSync(raw,{level:9}),best=smallerText(raw,stream);
  assert(best.length<=stream.length);
  assert.deepEqual(inflateRawSync(best),raw);
  if(raw===limit)assert(best.equals(smallerText(raw,stream)),'repeatable match prices');
}
const root = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'taste-portable-'));
const run = (script, ...args) => {
  const r = spawnSync(process.execPath, [script, ...args], { cwd: root, windowsHide: true, encoding: 'utf8', timeout: 30000 });
  assert.equal(r.status, 0, r.stderr || String(r.error));
  return r.stdout;
};
// Keep a changed archive from turning into a line diff of a million integers.
function sameBytes(file,expected){
  const actual=fs.readFileSync(file);
  if(actual.equals(expected))return;
  const index=actual.findIndex((byte,i)=>expected[i]!==byte);
  assert.fail(path.basename(file)+' changed at offset '+(index<0?actual.length:index)+
    ' ('+expected.length+' then '+actual.length+' bytes)');
}
try {
  const pack = path.join(repo, 'tools', 'pack.mjs');
  for (const flag of ['--help', '-h']) assert.match(run(pack, flag), /Usage:.*--demos/);
  for (const args of [['--demo'], ['name'], ['--demos', '--bad'], ['--help', '--demos']]) {
    const r = spawnSync(process.execPath, [pack, ...args], { cwd: root, windowsHide: true, encoding: 'utf8', timeout: 5000 });
    assert.equal(r.status, 2);
    assert.match(r.stderr, /Usage:.*--demos/);
  }
  assert.deepEqual(fs.readdirSync(root), [], 'help and invalid options must leave the project alone');
  run(pack);
  const version = JSON.parse(fs.readFileSync(path.join(repo, '.codex-plugin/plugin.json'))).version;
  const name = 'design-taste-frontend';
  const file = path.join(root, '.taste-skill', name + '-' + version + '.zip');
  const copyFile = path.join(root, '.taste-skill', 'taste-copywriting-' + version + '.zip');
  const bytes = fs.readFileSync(file), standalone = fs.readFileSync(copyFile);
  // Preserve the original 200 kB budget including all four fonts. Track
  // optional, progressively loaded resources separately in the same archive.
  let pageDraw = 0;
  let subjects = 0, approach = 0;
  let apertureCommand = 0;
  let finishReview = 0;
  let prose = 0;
  let crossing = 0;
  let artBrief = 0;
  let illustrated = 0;
  let photoLink = 0;
  let setPrint = 0, grounds = 0, contexts = 0;
  let evidence = 0, continuation = 0, layoutsEnd = 0;
  let refraction = 0, finish = 0, balance = 0, scores = 0, mapfold = 0, halftone = 0, planes = 0, ridge = 0, passage = 0, lathe = 0, field = 0, arc = 0, drawer = 0, album = 0, assembly = 0, transfer = 0, relief = 0, shortlist = 0, plates = 0, endings = 0, journeys = 0, surfaces = 0, flow = 0, chapters = 0, cameras = 0, through = 0, kinetic = 0, shelves = 0, wraps = 0, screens = 0, gallery = 0, scenes = 0, styles = 0, layouts = 0, gradients = 0, frames = 0, stories = 0, colors = 0, figures = 0, posters = 0, carry = 0, words = 0, paper = 0, aperture = 0, fan = 0, letters = 0, buttons = 0, press = 0, casts = 0, nav = 0, faces = 0, stack = 0, swaps = 0, optics = 0, sheet = 0, phrases = 0, fit = 0, detail = 0, gestures = 0, rates = 0, reflow = 0, signs = 0, signBoard = 0, arrival = 0, curves = 0, ink = 0, stamp = 0;
  // Optional checks travel with the ZIP. Keep every earlier ceiling below
  // and account for both headers as well as payload in each new file.
  const optional = new Map([
    ['scripts/lib/samples.mjs', 3450],
    ['scripts/lib/situation.mjs', 4900],
    ['scripts/lib/series.mjs', 4600],
    ['scripts/lib/progression.mjs', 1600],
    ['scripts/lib/page-action.mjs', 5300],
    ['scripts/lib/stage.mjs', 7900],
    ['scripts/lib/artwork.mjs', 1390],
    ['scripts/lib/editing.mjs', 1920],
    ['scripts/peek.mjs', 3200],
    ['scripts/reply.mjs', 4500],
    ['scripts/lib/finish-note.mjs', 5100],
    ['scripts/lib/exchange.mjs', 3850],
    ['scripts/bento.mjs', 3000],
    ['scripts/lib/bento-grid.mjs', 5350],
    ['scripts/lib/optics.mjs', 2150],
    ['scripts/lib/lens-sheet.mjs', 1430],
    ['scripts/material.mjs', 5200],
    ['scripts/face.mjs', 3700],
    ['scripts/lib/net.mjs', 2200],
    ['assets/glyphs/brands.json', 3650],
    ['assets/glyphs/providers.json', 1100],
    ['assets/glyphs/LobeHub-MIT.txt', 855],
    ['assets/photos/sets.json', 1500],
    ['scripts/lib/look-crop.mjs', 1600],
    ['scripts/lib/look-divisions.mjs', 2400],
    ['scripts/lib/look-demo.mjs', 4300],
    ['scripts/lib/pigment.mjs', 2650],
    ['scripts/pigment.mjs', 1170],
    ['scripts/lib/look-space.mjs', 2520],
    ['scripts/lib/look-dock.mjs', 2050],
    ['scripts/lib/look-clipboard.mjs', 700],
    ['scripts/lib/timed-work.mjs', 2800],
    ['scripts/lib/departures.mjs', 1200],
    ['scripts/lib/question.mjs', 1770],
    ['scripts/lib/purpose.mjs', 2680],
    ['scripts/lib/rollout.mjs', 1490],
    ['scripts/lib/intertitle.mjs', 4790],
    ['scripts/lib/dial.mjs', 5900],
    ['scripts/intervals.mjs', 3650],
    ['scripts/mount.mjs', 2150],
    ['scripts/skyline.mjs', 3060],
    ['assets/intervals/plot.css', 2370],
    ['assets/intervals/play.js', 2140],
    ['assets/intervals/case.css', 4400],
    ['scripts/lib/theatre.mjs', 1950],
    ['scripts/lib/trail.mjs', 1800],
    ['assets/flap/flap.js', 2500],
    ['assets/spread/open.js', 2450],
    ['assets/spread/book.css', 1550],
    ['assets/spread/README.md', 1000],
    ['scripts/lib/look-pages.mjs', 1550],
    ['assets/glyphs/heroicons.json', 6500],
    ['assets/glyphs/LICENSE.txt', 1100],
    ['scripts/glyph.mjs', 2100]
  ]);
  const sizes = new Map();
  const total = [...optional.values()].reduce((sum, size) => sum + size, 1005180);
  assert(bytes.length < total && bytes.length < 1024 * 1024, 'check the total installed download, '+bytes.length+' bytes');
  run(pack);
  sameBytes(file,bytes);
  sameBytes(copyFile,standalone);
  assert(standalone.length < 4096);
  const sourceFor = file => fs.readFileSync(path.join(repo, 'skills/taste-skill', file), 'utf8').replace(/\r\n/g, '\n');
  let saved = 0;
  function extract(bytes, prefix) {
    const end = bytes.length - 22;
    const count = bytes.readUInt16LE(end + 10);
    let pointer = bytes.readUInt32LE(end + 16);
    assert.equal(bytes.readUInt32LE(end), 0x06054b50);
    assert.equal(pointer + bytes.readUInt32LE(end + 12), end);
    const entries = new Set(), costs = new Map(), code = new Map();
    for (let i = 0; i < count; i++) {
      assert.equal(bytes.readUInt32LE(pointer), 0x02014b50);
      const len = bytes.readUInt16LE(pointer + 28);
      const offset = bytes.readUInt32LE(pointer + 42);
      const filename = bytes.subarray(pointer + 46, pointer + 46 + len).toString('utf8');
      assert(filename.startsWith(prefix + '/'));
      assert.match(filename.slice(prefix.length), /^\/(?:[\w-]+\/)*[\w-]+(?:\.[\w-]+)?$/);
      assert(!entries.has(filename));
      entries.add(filename);
      const relative = filename.slice(prefix.length + 1);
      assert.equal(bytes.readUInt32LE(offset), 0x04034b50);
      assert.equal(bytes.subarray(offset + 30, offset + 30 + len).toString(), filename);
      const start = offset + 30 + len;
      const raw = inflateRawSync(bytes.subarray(start, start + bytes.readUInt32LE(pointer + 20)));
      assert.equal(raw.length, bytes.readUInt32LE(pointer + 24));
      assert.equal(crc32(raw), bytes.readUInt32LE(pointer + 16));
      if (prefix === name) {
        costs.set(relative, 76 + 2 * len + bytes.readUInt32LE(pointer + 20));
        if (relative.endsWith('.mjs')) code.set(relative, raw.toString('utf8'));
      }
      const dest = path.join(root, filename);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, raw);
      pointer += 46 + len;
    }
    assert.equal(pointer, end);
    if (prefix !== name) return entries;
    saved = chargeUnits(costs, code, sourceFor, name);
    assert.equal([...costs.values()].reduce((sum, size) => sum + size, 22), bytes.length + saved);
    for (const [relative, size] of costs) {
      if (optional.has(relative))
        sizes.set(relative, size);
      if (relative==='scripts/lib/style-offer.mjs')
        shortlist += size;
      else if (/^(?:subskills\/|library\/styles\.json$|scripts\/(?:lib\/)?style(?:-[a-z]+)?\.mjs$)/.test(relative))
        styles += size;
      if (/^scripts\/(?:lib\/)?layout(?:-[a-z]+)?\.mjs$/.test(relative))
        layouts += size;
      if (/^scripts\/(?:lib\/)?gradient(?:-[a-z]+)?\.mjs$/.test(relative))
        gradients += size;
      if (/^scripts\/lib\/frame-[a-z]+\.mjs$/.test(relative))
        frames += size;
      if (['scripts/wrap.mjs', 'scripts/lib/cylinder.mjs'].includes(relative))
        wraps += size;
      if (relative === 'scripts/lib/shelf.mjs')
        shelves += size;
      if (relative === 'scripts/lib/refraction.mjs')
        refraction += size;
      if (/^scripts\/(?:lib\/)?gallery(?:-page|-play)?\.mjs$/.test(relative))
        gallery += size;
      if (relative === 'scripts/lib/gallery-through.mjs')
        through += size;
      if (relative === 'scripts/lib/kinetic.mjs')
        kinetic += size;
      if (relative === 'scripts/lib/screen.mjs')
        screens += size;
      if (/^scripts\/lib\/surface(?:-water)?\.mjs$/.test(relative))
        surfaces += size;
      if (/^scripts\/lib\/closing(?:-[a-z]+)?\.mjs$/.test(relative))
        endings += size;
      if (/^scripts\/(?:lib\/)?score(?:-[a-z]+)?\.mjs$/.test(relative))
        scores += size;
      if (/^scripts\/lib\/pairing(?:-[a-z]+)?\.mjs$/.test(relative))
        plates += size;
      if (['scripts/relief.mjs','scripts/lib/relief-view.mjs'].includes(relative))
        relief += size;
      if (relative === 'scripts/lib/look-balance.mjs')
        balance += size;
      if (relative === 'scripts/lib/continuation.mjs')
        continuation += size;
      if (relative === 'scripts/lib/evidence.mjs')
        evidence += size;
      if (relative === 'scripts/lib/page-draw.mjs')
        pageDraw += size;
      if (relative === 'scripts/lib/subjects.mjs')
        subjects += size;
      if (relative === 'scripts/lib/approach.mjs')
        approach += size;
      if (relative === 'scripts/lib/aperture-command.mjs')
        apertureCommand += size;
      if (relative === 'scripts/lib/look-finish.mjs')
        finishReview += size;
      if (relative === 'scripts/lib/look-prose.mjs')
        prose += size;
      if (relative === 'scripts/lib/crossing.mjs')
        crossing += size;
      if (relative === 'scripts/lib/art-brief.mjs')
        artBrief += size;
      if (relative === 'scripts/lib/illustrated.mjs')
        illustrated += size;
      if (relative === 'scripts/lib/photo-link.mjs')
        photoLink += size;
      if (relative === 'scripts/lib/contexts.mjs')
        contexts += size;
      if (relative === 'scripts/lib/grounds.mjs')
        grounds += size;
      if (relative === 'scripts/lib/set-print.mjs')
        setPrint += size;
      if (relative === 'scripts/lib/end-layout.mjs')
        layoutsEnd += size;
      if (relative === 'scripts/lib/page-finish.mjs')
        finish += size;
      if (relative === 'scripts/lib/mapfold.mjs')
        mapfold += size;
      if (relative === 'scripts/lib/halftone.mjs')
        halftone += size;
      if (relative === 'scripts/lib/planes.mjs')
        planes += size;
      if (relative === 'scripts/lib/ridge.mjs')
        ridge += size;
      if (relative === 'scripts/lib/passage.mjs')
        passage += size;
      if (relative === 'scripts/lib/lathe.mjs')
        lathe += size;
      if (relative === 'scripts/lib/field.mjs')
        field += size;
      if (relative === 'scripts/lib/arc.mjs')
        arc += size;
      if (relative === 'scripts/lib/drawer.mjs')
        drawer += size;
      if (relative === 'scripts/lib/album.mjs')
        album += size;
      if (relative === 'scripts/lib/assembly.mjs')
        assembly += size;
      if (relative === 'scripts/lib/transfer.mjs')
        transfer += size;
      if (relative === 'scripts/lib/journey.mjs')
        journeys += size;
      if (relative === 'scripts/lib/look-flow.mjs')
        flow += size;
      if (/^scripts\/lib\/chapter(?:-[a-z]+)?\.mjs$/.test(relative))
        chapters += size;
      if (/^scripts\/lib\/(?:scene-plan|picture-motion)\.mjs$/.test(relative))
        cameras += size;
      if (relative === 'scripts/lib/scene.mjs')
        scenes += size;
      if (/^scripts\/(?:lib\/)?story(?:-[a-z]+)?\.mjs$/.test(relative))
        stories += size;
      if (/^scripts\/(?:lib\/)?paint(?:-[a-z]+)?\.mjs$/.test(relative))
        colors += size;
      if (/^scripts\/(?:lib\/)?mascot(?:-[a-z]+)?\.mjs$/.test(relative))
        figures += size;
      if (/^(?:assets\/poster\/|scripts\/(?:lib\/)?poster(?:-[a-z]+)?\.mjs$)/.test(relative))
        posters += size;
      if (/^scripts\/lib\/carry(?:-[a-z]+)?\.mjs$/.test(relative))
        carry += size;
      if (/^scripts\/(?:button|lib\/button-(?:board|source))\.mjs$/.test(relative))
        press += size;
      if (/^scripts\/(?:cast|lib\/cast-[a-z]+)\.mjs$/.test(relative))
        casts += size;
      if (/^scripts\/lib\/button-(?:shapes|fit)\.mjs$/.test(relative))
        buttons += size;
      if (/^scripts\/(?:rates|lib\/rates-[a-z]+)\.mjs$/.test(relative))
        rates += size;
      if (/^scripts\/(?:ink|lib\/ink-(?:screen|source|board))\.mjs$/.test(relative))
        ink += size;
      if (/^scripts\/(?:sign|lib\/sign-[a-z]+)\.mjs$/.test(relative))
        signs += size;
      if (/^scripts\/lib\/sign-(?:profile|ruler)\.mjs$/.test(relative))
        curves += size;
      if (relative === 'scripts/lib/sign-stamp.mjs')
        stamp += size;
      if (relative === 'scripts/lib/sign-board.mjs')
        signBoard += size;
      if (relative === 'scripts/lib/look-reflow.mjs')
        reflow += size;
      if (relative === 'scripts/lib/light-arrival.mjs')
        arrival += size;
      if (relative === 'scripts/lib/light-layout.mjs')
        detail += size;
      if (relative === 'scripts/lib/button-actions.mjs')
        gestures += size;
      if (relative === 'scripts/lib/button-layout.mjs')
        fit += size;
      if (relative === 'scripts/lib/lettering-lines.mjs')
        phrases += size;
      else if (/^(?:assets\/lettering\/|scripts\/lib\/lettering(?:-[a-z]+)?\.mjs$)/.test(relative))
        letters += size;
      if (relative === 'scripts/lib/button-ink.mjs')
        swaps += size;
      if (relative === 'scripts/lib/lettering-stack.mjs')
        stack += size;
      if (/^assets\/lettering\/(?:tenor-sans|jost)\//.test(relative))
        faces += size;
      if (/^scripts\/lib\/words-[a-z]+\.mjs$/.test(relative))
        words += size;
      if (/^scripts\/lib\/light-(?:source|optics|motion|css)\.mjs$/.test(relative))
        optics += size;
      if (/^scripts\/lib\/sheet-(?:source|board)\.mjs$/.test(relative))
        sheet += size;
      if (/^assets\/paper\/paper\.(js|css)$/.test(relative))
        paper += size;
      if (relative === 'scripts/lib/navigation.mjs')
        nav += size;
      if (relative === 'assets/fan/fan.js')
        fan += size;
      if (/^scripts\/(?:lib\/)?aperture(?:-(?:mask|plate|studio))?\.mjs$/.test(relative))
        aperture += size;
    }
    return entries;
  }
  const entries = extract(bytes, name);
  assert(cameras > 0 && cameras < 6000, 'single-picture studies and selection, ' + cameras + ' bytes');
  assert(chapters > 0 && chapters < 12000, 'linked sections and artwork, '+chapters+' bytes');
  assert(flow > 0 && flow < 2000, 'page surface review, '+flow+' bytes');
  assert(surfaces > 0 && surfaces < 7000, 'light and shadow studies, '+surfaces+' bytes');
  assert(journeys > 0 && journeys < 6000, 'subject-specific paths, '+journeys+' bytes');
  assert(endings > 0 && endings < 9000, 'page endings, '+endings+' bytes');
  assert(plates > 0 && plates < 9000, 'serving study, '+plates+' bytes');
  assert(scores > 0 && scores < 11000, 'sound sculpture and analysis, '+scores+' bytes');
  assert(shortlist > 0 && shortlist < 2600, 'evidence for the layout draw, '+shortlist+' bytes');
  assert(transfer>0 && transfer<5500,'linked values, '+transfer+' bytes');
  assert(relief>0 && relief<13000,'terrain with local samples, '+relief+' bytes');
  assert(assembly>0 && assembly<2500,'connected sections, '+assembly+' bytes');
  assert(album>0 && album<7500,'printed spread, '+album+' bytes');
  assert(drawer>0 && drawer<9000,'index drawer, '+drawer+' bytes');
  assert(arc>0 && arc<5300,'curved screen, '+arc+' bytes');
  assert(field>0 && field<5200,'photo field, '+field+' bytes');
  assert(lathe>0 && lathe<9000,'bottle turn, '+lathe+' bytes');
  assert(passage>0 && passage<6000,'room passage, '+passage+' bytes');
  assert(ridge>0 && ridge<5200,'mountain illustration, '+ridge+' bytes');
  assert(planes>0 && planes<6200,'field extraction, '+planes+' bytes');
  assert(halftone>0 && halftone<3900,'halftone camera, '+halftone+' bytes');
  assert(mapfold>0 && mapfold<3900,'folding the panorama, '+mapfold+' bytes');
  assert(finish>0 && finish<3000,'footer and page guidance, '+finish+' bytes');
  assert(balance>0 && balance<2000,'column review, '+balance+' bytes');
  assert(evidence>0 && evidence<6000,'story edits from the brief, '+evidence+' bytes');
  assert(continuation>0 && continuation<3800,'additional questions, '+continuation+' bytes');
  assert(layoutsEnd>0 && layoutsEnd<4200,'footer compositions, '+layoutsEnd+' bytes');
  assert(pageDraw>0 && pageDraw<1800,'page comparisons, '+pageDraw+' bytes');
  assert(subjects>0 && subjects<3900,'publications and visits, '+subjects+' bytes');
  assert(approach>0 && approach<3300,'entrances to a body of work, '+approach+' bytes');
  assert(finishReview>0 && finishReview<2300,'finished page reviews, '+finishReview+' bytes');
  // Count the optional CLI and replay module in both the total and the
  // existing 19 kB aperture allowance. Keep older groups independent.
  assert(apertureCommand>0 && apertureCommand<1580,'aperture options, '+apertureCommand+' bytes');
  assert(prose>0 && prose<2250,'copy review, '+prose+' bytes');
  assert(crossing>0 && crossing<5900,'waterfront drawings, '+crossing+' bytes');
  assert(artBrief>0 && artBrief<3550,'art drawn from the task, '+artBrief+' bytes');
  assert(illustrated>0 && illustrated<6580,'illustrated transitions, '+illustrated+' bytes');
  assert(photoLink>0 && photoLink<2000,'linked photos, '+photoLink+' bytes');
  assert(setPrint>0 && setPrint<4100,'timetable artwork, '+setPrint+' bytes');
  assert(grounds>0&&grounds<1650,'color across a page, '+grounds+' bytes');
  assert(contexts>0&&contexts<3200,'subject context, '+contexts+' bytes');
  let original=bytes.length + saved;
  for (const [file, limit] of optional) {
    const size=sizes.get(file);
    assert(size>0 && size<limit, file+' installed size '+size);
    original-=size;
  }
  assert(original<1005180,'archive before optional checks and icons');
  const beforeContexts=original-contexts;
  assert(beforeContexts<1001980,'archive before subject context');
  const beforeSetPrint=beforeContexts-grounds-setPrint;
  assert(beforeSetPrint<997880,'archive before timetable artwork');
  const beforePhotoLink=beforeSetPrint-photoLink;
  assert(beforePhotoLink<995880,'archive before linked photos');
  const beforeIllustrated=beforePhotoLink-illustrated;
  assert(beforeIllustrated<989300,'archive before illustrated transitions');
  const beforeArtBrief=beforeIllustrated-artBrief;
  assert(beforeArtBrief<985750,'archive before art drawn from the task');
  const beforeCrossing=beforeArtBrief-crossing;
  assert(beforeCrossing<979850,'archive before waterfront drawings');
  const beforeProse=beforeCrossing-prose;
  assert(beforeProse<977600,'archive before copy review');
  const beforeCommand=beforeProse-apertureCommand;
  const beforeFinishReview=beforeCommand-finishReview;
  assert(beforeFinishReview<975300,'archive before finished page reviews');
  const beforeSubjects=beforeFinishReview-subjects-approach;
  assert(beforeSubjects<968100,'archive before publications and visits');
  const beforePageDraw=beforeSubjects-pageDraw;
  assert(beforePageDraw<966300,'archive before page comparisons');
  const beforeLayoutsEnd=beforePageDraw-layoutsEnd;
  assert(beforeLayoutsEnd<962100,'archive before footer compositions');
  const beforeEvidence=beforeLayoutsEnd-evidence-continuation;
  assert(beforeEvidence<952300,'archive before story edits');
  const beforeMapfold=beforeEvidence-finish-balance-mapfold;
  assert(beforeMapfold<948400,'archive before folding the panorama');
  const beforeHalftone=beforeMapfold-halftone;
  assert(beforeHalftone<948400,'archive before halftone camera');
  const beforePlanes=beforeHalftone-planes;
  assert(beforePlanes<942200,'archive before field extraction');
  const beforeRidge=beforePlanes-ridge;
  assert(beforeRidge<937000,'archive before mountain illustration');
  const beforePassage=beforeRidge-passage;
  assert(beforePassage<931000,'archive before room passage');
  const beforeLathe=beforePassage-lathe;
  assert(beforeLathe<922000,'archive before bottle turn');
  const beforeField=beforeLathe-field;
  assert(beforeField<916800,'archive before photo field');
  const beforeArc=beforeField-arc;
  assert(beforeArc<911500,'archive before curved screen');
  const beforeDrawer=beforeArc-drawer;
  assert(beforeDrawer<902500,'archive before index drawer');
  const beforeAlbum=beforeDrawer-album;
  assert(beforeAlbum<895000,'archive before printed spread');
  const beforeAssembly=beforeAlbum-assembly;
  assert(beforeAssembly<892500,'archive before connected sections');
  const beforeRelief=beforeAssembly-relief;
  assert(beforeRelief<879500,'archive before terrain');
  const beforeTransfer=beforeRelief-transfer;
  assert(beforeTransfer<874000,'archive before linked values');
  const beforeAudio = beforeTransfer - scores - shortlist;
  assert(beforeAudio < 863000, 'archive before sound');
  const beforeTable = beforeAudio - plates;
  assert(beforeTable < 854000, 'archive before serving study');
  const beforeEndings = beforeTable - endings;
  assert(beforeEndings < 845000, 'archive before page endings');
  const beforeJourneys = beforeEndings - journeys;
  assert(beforeJourneys - surfaces < 838000, 'archive before light and shadow studies');
  assert(beforeJourneys - surfaces - flow < 836000, 'archive before page surface review');
  const beforeChapters = beforeJourneys - surfaces - flow - chapters;
  assert(beforeChapters < 824000, 'archive before linked sections, '+beforeChapters+' bytes');
  const beforeCameras = beforeChapters - cameras;
  assert(beforeCameras < 818000, 'archive before single-picture studies, '+beforeCameras+' bytes');
  assert(scenes > 0 && scenes < 8500, 'interactive stills, ' + scenes + ' bytes');
  assert(refraction > 0 && refraction < 4500, 'opt-in water surface, ' + refraction + ' bytes');
  assert(gallery > 0 && gallery < 10000, 'photo gallery, ' + gallery + ' bytes');
  assert(through > 0 && through < 2800, 'scroll through type, ' + through + ' bytes');
  assert(kinetic > 0 && kinetic < 7000, 'kinetic posters, ' + kinetic + ' bytes');
  assert(beforeCameras - through - kinetic < 811000, 'archive before kinetic posters');
  assert(shelves > 0 && shelves < 5500, 'product selection, ' + shelves + ' bytes');
  assert(beforeCameras - through - kinetic - shelves < 805500, 'archive before the product selection');
  assert(wraps > 0 && wraps < 8000, 'interactive packaging, ' + wraps + ' bytes');
  assert(beforeCameras - through - kinetic - shelves - wraps < 797500, 'archive before interactive packaging');
  assert(screens > 0 && screens < 5000, 'fitted app screenshot, ' + screens + ' bytes');
  assert(beforeCameras - through - kinetic - shelves - wraps - screens < 792500, 'archive before screenshot placement');
  assert(beforeCameras - through - kinetic - shelves - wraps - screens - gallery < 782500, 'archive before the gallery');
  const previous = beforeCameras - through - kinetic - shelves - wraps - scenes - refraction - gallery - screens;
  assert(previous < 769500, 'archive before interactive stills, ' + previous + ' bytes');
  assert(styles > 0 && styles+shortlist < 40000, 'style selector, library and ten guides');
  assert(layouts > 0 && layouts < 18000, 'offline photo layout workbench, ' + layouts + ' bytes');
  assert(gradients > 0 && gradients < 14000, 'offline gradient tool, ' + gradients + ' bytes');
  assert(frames > 0 && frames < 20000, 'responsive starts, ' + frames + ' bytes');
  assert(stories > 0 && stories < 36000, 'storyboard and motion, ' + stories + ' bytes');
  assert(colors > 0 && colors < 18000, 'page colors and offline sampler, ' + colors + ' bytes');
  assert(figures > 0 && figures < 36000, 'drawings, motion editor and Rive source, ' + figures + ' bytes');
  assert(posters > 0 && posters < 82000, 'display face and offline press, ' + posters + ' bytes');
  assert(carry > 0 && carry < 10000, 'movement between sections, ' + carry + ' bytes');
  assert(words > 0 && words < 13000, 'word fitting and offline previews, ' + words + ' bytes');
  assert(fan > 0 && fan < 2200, 'optional sample fan, ' + fan + ' bytes');
  assert(paper > 0 && paper < 5600, 'linked prints and panorama, ' + paper + ' bytes');
  assert(aperture > 0 && aperture + apertureCommand < 19000, 'optional photo masks and editor, ' + (aperture + apertureCommand) + ' bytes');
  assert(faces > 0 && faces < 51000, 'Tenor Sans, Jost and notices, ' + faces + ' bytes');
  assert(stack > 0 && stack < 2150, 'fitting a two-line title, ' + stack + ' bytes');
  assert(letters > faces + stack && letters - faces - stack < 96000, 'other headline fonts, licenses and styles, ' + (letters-faces-stack) + ' bytes');
  assert(curves > 0 && curves < 5500, 'opt-in lettering contour and ruler, ' + curves + ' bytes');
  assert(previous - ink - stamp - curves < 749000, 'archive before the lettering contour');
  assert(arrival > 0 && arrival < 4500, 'optional scroll into a second graphic, ' + arrival + ' bytes');
  assert(previous - ink - stamp - arrival - curves < 744500, 'archive before the second graphic');
  assert(optics > 0 && optics < 8500, 'optional generated light studies, ' + optics + ' bytes');
  assert(sheet > 0 && sheet < 6500, 'optional opening comparison, ' + sheet + ' bytes');
  assert(phrases > 0 && phrases < 2050, 'short phrase trials, ' + phrases + ' bytes');
  assert(fit > 0 && fit < 1200, 'public action fit, ' + fit + ' bytes');
  assert(detail > 0 && detail < 1700, 'art-specific composition, ' + detail + ' bytes');
  assert(gestures > 0 && gestures + buttons < 7900, 'button selection and all gestures, ' + (buttons+gestures) + ' bytes');
  assert(rates > 0 && rates < 10000, 'optional comparison of rates, ' + rates + ' bytes');
  assert(ink > 0 && ink < 15000, 'optional two-ink screens and editor, ' + ink + ' bytes');
  assert(previous - ink - stamp < 754500, 'archive before two-ink artwork');
  assert(signBoard > 0 && signBoard < 7500, 'wordmark editor, ' + signBoard + ' bytes');
  assert(stamp > 0 && stamp < 4400, 'hand-drawn mixed-case paths, ' + stamp + ' bytes');
  assert(previous - ink - arrival - stamp - curves - signBoard < 737000, 'archive before the wordmark editor');
  assert(signs > signBoard + curves + stamp && signs - signBoard - curves - stamp < 15500, 'three capital alphabets and responsive wordmarks, ' + (signs-signBoard-curves-stamp) + ' bytes');
  assert(previous - ink - arrival - signs < 721500, 'archive before wordmarks');
  assert(reflow > 0 && reflow < 3100, 'larger type check, ' + reflow + ' bytes');
  assert(previous - ink - arrival - signs - reflow < 718400, 'archive before reflow review');
  assert(previous - ink - arrival - signs - reflow - rates < 708400, 'archive before rates');
  assert(previous - ink - arrival - signs - reflow - rates - detail - gestures < 704800, 'archive before art-specific composition');
  const prior = previous - ink - arrival - signs - reflow - rates - optics - sheet - phrases - fit - detail - gestures;
  assert(prior < 688600, 'archive without light, comparison, phrases and action tools, '+prior+' bytes');
  assert(prior - faces < 637600, 'archive without Tenor Sans and Jost');
  assert(swaps > 0 && swaps < 1350, 'paired button backgrounds, ' + swaps + ' bytes');
  assert(buttons > 0 && buttons < 6000, 'button selection and interactions, ' + buttons + ' bytes');
  assert(press > 0 && press < 12000, 'standalone button editor, ' + press + ' bytes');
  assert(casts > 0 && casts < 25000, 'optional cast letters and editor, ' + casts + ' bytes');
  assert(nav > 0 && nav < 4100, 'optional mobile menu, ' + nav + ' bytes');
  assert(prior - faces - nav - casts < 612600, 'archive without cast lettering');
  assert(prior - faces - nav - casts - press < 600600, 'archive without the standalone button editor');
  const base = prior - nav - letters - swaps - buttons - press - casts;
  assert(base < 498600, 'archive without headline and button tools, ' + base + ' bytes');
  assert(base - aperture < 479600, 'archive without aperture, ' + (base-aperture) + ' bytes');
  assert(base - aperture - paper < 474000, 'archive without the paper component');
  assert(base - aperture - paper - words < 461000, 'archive excluding paper and the optional word proof');
  const core = base - styles - layouts - gradients - frames - stories - colors - figures - posters - carry - words - paper - aperture - fan;
  assert(core < 200000, 'core including fonts and entry guide, ' + core + ' bytes');
  const extra = extract(standalone, 'taste-copywriting');
  assert.deepEqual(extra, new Set(['taste-copywriting/SKILL.md', 'taste-copywriting/LICENSE']));
  const count = entries.size;
  const skill = path.join(root, name);
  const fn = f => path.join(skill, 'scripts', f + '.mjs');
  const prompt = fs.readFileSync(path.join(skill, 'SKILL.md'), 'utf8');
  assert.match(prompt, /^---\nname: design-taste-frontend\n/);
  assert(!/^hooks:|references\/kit\.md/m.test(prompt));
  assert(!/photos\.mjs|references\/photos\.md/.test(prompt));
  assert(!/assets\/(?:mat|strip|continuity|prints|layers|contours|panels|solid)\/|references\/type-elements\.md/.test(prompt));
  assert(prompt.length < 7000);
  assert(prompt.includes('](references/writing.md)'));
  const writing = fs.readFileSync(path.join(skill, 'references/writing.md'), 'utf8');
  const source = fs.readFileSync(path.join(repo, 'skills/taste-copywriting/SKILL.md'), 'utf8').replace(/\r\n/g, '\n');
  assert.equal(fs.readFileSync(path.join(root, 'taste-copywriting/SKILL.md'), 'utf8'), source);
  assert.deepEqual(fs.readFileSync(path.join(root, 'taste-copywriting/LICENSE')), fs.readFileSync(path.join(skill, 'LICENSE')));
  assert.match(source, /^---\nname: taste-copywriting\n/);
  assert.match(writing, /^# Taste Copywriting\n/);
  assert.equal(writing, source.slice(source.indexOf('# Taste Copywriting\n')),
    'Keep references/writing.md identical to the standalone writing guide without its frontmatter.');
  assert(writing.length < 3200);
  // A single-skill install gets only skills/taste-skill, without its sibling.
  assert(sourceFor('SKILL.md').includes('](references/writing.md)'));
  assert(sourceFor('SKILL.md').includes('photos.mjs search --series'));
  assert(sourceFor('SKILL.md').includes('](assets/strip/README.md)'));
  assert(sourceFor('SKILL.md').includes('](assets/continuity/README.md)'));
  assert(sourceFor('SKILL.md').includes('](assets/prints/README.md)'));
  for (const id of ['exhibit','typeset','units']) {
    assert(sourceFor('SKILL.md').includes('](assets/'+id+'/README.md)'));
    assert(!prompt.includes(id+'.mjs'));
  }
  assert(!prompt.includes('identity.mjs'));
  assert(!prompt.includes('--studio')&&!prompt.includes('start.css'));
  assert(!prompt.includes('assets/identity/'));
  assert(!prompt.includes('paper.mjs'));
  assert(!prompt.includes('contour.mjs'));
  assert(!prompt.includes('panels.mjs'));
  assert(!prompt.includes('solid.mjs'));
  assert(!prompt.includes('decal.mjs'));
  assert(sourceFor('SKILL.md').includes('](assets/contours/README.md)'));
  assert(sourceFor('SKILL.md').includes('](assets/panels/README.md)'));
  assert(sourceFor('SKILL.md').includes('](assets/solid/README.md)'));
  assert(sourceFor('SKILL.md').includes('](assets/prints/placement.md)'));
  assert(!prompt.includes('layers.mjs'));
  assert(sourceFor('SKILL.md').includes('](assets/layers/README.md)'));
  assert(sourceFor('SKILL.md').includes('](assets/mat/README.md)'));
  assert(sourceFor('SKILL.md').includes('](references/type-elements.md)'));
  assert.equal(writing, sourceFor('references/writing.md'));
  assert.match(run(fn('material')),/\bcurl\b/);
  assert.match(run(fn('material'),'--help'),/\bsheet\.jpg\b/);
  await checkMaterial(skill,root);
  await checkFaces(skill,root);
  {
    // Reconstruct the exact selected SVG files in group order from
    // heroicons@2.2.0, package/24/outline/. No network or npm install.
    const groups = JSON.parse(fs.readFileSync(path.join(skill, 'assets/glyphs/heroicons.json'), 'utf8'));
    const hash = createHash('sha256');
    const names = new Set();
    for (const set of Object.values(groups)) for (const [id, paths] of Object.entries(set)) {
      if (names.size === 72) assert.equal(hash.copy().digest('hex'),
        '79be3b17b6cabf166645ec59dcc2fe7b6541a4ebc9d3847e01405ac5ee91c45b');
      assert.match(id, /^[a-z][a-z0-9-]*$/);
      assert(!names.has(id));
      names.add(id);
      hash.update('<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true" data-slot="icon">\n');
      for (const d of paths) hash.update('  <path stroke-linecap="round" stroke-linejoin="round" d="' + d + '"/>\n');
      hash.update('</svg>\n');
    }
    assert.equal(names.size, 80);
    assert.equal(hash.digest('hex'), '5d1f7363ac6e9255e0ba962a443805b710152190aaec130214d1c54e8de0ed80');
    assert(!fs.existsSync(path.join(skill, 'assets/glyphs/extra.json')));
    assert.equal(run(fn('glyph'), '--find', 'book-open').trim(), 'book-open');
    const notice = fs.readFileSync(path.join(skill, 'assets/glyphs/LICENSE.txt'), 'utf8');
    assert.equal(createHash('sha256').update(notice.slice(notice.indexOf('MIT License'))).digest('hex'),
      '60e0b68c0f35c078eef3a5d29419d0b03ff84ec1df9c3f9d6e39a519a5ae7985');
    const dir = path.join(root,'.taste-skill','glyphs');
    const listing = run(fn('glyph'));
    assert([...names].every(id => listing.split(/\s+/).includes(id)));
    assert(!fs.existsSync(dir));
    for (const bad of ['../foo', 'constructor', 'x">', '--all']) {
      const call = spawnSync(process.execPath,[fn('glyph'),'play',bad],{cwd:root,windowsHide:true,timeout:10000});
      assert.equal(call.status,2);
      assert(!fs.existsSync(dir));
    }
    run(fn('glyph'), ...names);
    const read = f => fs.readFileSync(path.join(dir,f),'utf8');
    assert.equal(read('glyphs.svg').split('<symbol ').length-1,names.size);
    run(fn('glyph'), 'ticket','pause','ticket');
    for (const leaf of ['glyphs.svg','inline.html','Glyph.tsx']) {
      const markup = read(leaf);
      assert(markup.includes(notice.trim()) && markup.includes('currentColor'));
      assert(markup.includes('"pause"') && markup.includes('"ticket"'));
      assert(!markup.includes('"play"'));
      assert.doesNotMatch(markup, /<script|href=|onload=|dangerouslySetInnerHTML/i);
    }
    assert.equal(read('inline.html').split('aria-hidden="true"').length-1,2);
    assert.equal(read('glyphs.svg').split('<symbol ').length-1,2);
    assert.match(read('Glyph.tsx'),/name: keyof typeof paths/);
  }
  assert(entries.has(name + '/LICENSE'));
  assert.equal(fs.readFileSync(path.join(skill, 'assets/flap/flap.js'), 'utf8'), sourceFor('assets/flap/flap.js'));
  for (const leaf of ['open.js', 'book.css', 'README.md']) {
    const file = 'assets/spread/' + leaf;
    assert.equal(fs.readFileSync(path.join(skill, file), 'utf8'), sourceFor(file));
  }
  for (const asset of ['case.css','plot.css','play.js']) {
    const interval = 'assets/intervals/'+asset;
    assert.equal(fs.readFileSync(path.join(skill,interval),'utf8'),sourceFor(interval));
  }
  // Verify complete module bodies, including helpers inside another file.
  const modules=new Map();
  for (const entry of entries) {
    const file = entry.slice(name.length + 1);
    if (!/\.(?:mjs|json)$/.test(file)) continue;
    const shipped = fs.readFileSync(path.join(skill, file), 'utf8');
    if (file.endsWith('.json')) assert.deepEqual(JSON.parse(shipped), JSON.parse(sourceFor(file)));
    else modules.set(file,shipped);
  }
  // The size budget must never silently change executable code or strip CLI help.
  const probes=[];
  const shippedModules=originals(modules,sourceFor);
  for (const [file,shipped] of shippedModules) {
    const original=sourceFor(file);
    if (original !== shipped) {
      // Verify each executable byte against the checked-in source, including
      // any apparent line comments inside strings and block delimiters.
      assert.doesNotMatch(original, /[\r\u2028\u2029]|\\\n|\\\x60/);
      assert.doesNotMatch(original, /^[ \t]*(?:\/\/|\/\*|\*).*(?:©|copyright|notice|spdx|licen[sc]e|@|\bcredits?\s*[:=]|attribution)/mi);
      assert.deepEqual(shipped.match(/\/\*[\s\S]*?\*\//g), original.match(/\/\*[\s\S]*?\*\//g), file+' block comments');
      const full = original.split('\n'), lines = shipped.split('\n');
      // In an actual comment the parser ignores this marker. Inside a
      // multiline template its invalid interpolation must fail the module parse.
      const probe = full.slice();
      assert.equal(lines.length, full.length, file);
      for (let i = 0; i < full.length; i++) {
        if (lines[i] === full[i]) continue;
        probe[i] = '//${0+}';
        assert.equal(lines[i], '', file);
        assert(full[i].trimStart().startsWith('//'), file);
        assert(!full[i].includes('/*') && !full[i].includes('*/'), file);
      }
      probes.push([file,probe.join('\n')]);
    }
  }
  // One Node process, one independent module parse per file. No linking,
  // imports or evaluation. Starting a process per file swamps slow laptops.
  assert(probes.length>0);
  const parseModules=`
    import assert from 'node:assert/strict';
    import {readFileSync} from 'node:fs';
    import {SourceTextModule} from 'node:vm';
    const parse=(src,id)=>new SourceTextModule(src,{identifier:id});
    const marker='//\x24{0+}';
    parse(marker,'control.mjs');
    assert.throws(()=>parse('const a=\x60'+marker+'\x60','literal.mjs'),SyntaxError);
    for(const [file,text] of JSON.parse(readFileSync(0,'utf8'))){
      try{parse(text,file)}catch(error){console.error(file);throw error}
    }
  `;
  const parsed = spawnSync(process.execPath,['--experimental-vm-modules','--input-type=module','-e',parseModules],{
    cwd:root,windowsHide:true,input:JSON.stringify(probes),encoding:'utf8',timeout:30000
  });
  if(parsed.error)throw parsed.error;
  assert.equal(parsed.status,0,'Unsafe comment change: '+parsed.stderr);
  // The optional, offline examples stay separate from the installable skills.
  const demos = path.join(root, '.taste-skill', 'taste-demos-' + version + '.zip');
  assert(!fs.existsSync(demos));
  run(pack, '--demos');
  sameBytes(file,bytes);
  sameBytes(copyFile,standalone);
  const examples = fs.readFileSync(demos);
  run(pack, '--demos');
  sameBytes(demos,examples);
  assert.deepEqual(extract(examples, 'taste-demos'), new Set(['taste-demos/orbit.html', 'taste-demos/ink-club.html']));
  for (const slug of ['orbit', 'ink-club']) {
    const html = fs.readFileSync(path.join(root, 'taste-demos', slug + '.html'), 'utf8');
    const example = f => fs.readFileSync(path.join(repo, 'examples/v2.6', slug, f), 'utf8').replace(/\r\n/g, '\n');
    assert(html.includes('<script>\n' + example('app.js') + '</script>\n</body>'));
    assert(html.includes(example('style.css') + '</style>'));
    assert(html.includes(fs.readFileSync(path.join(skill, 'LICENSE'), 'utf8')));
    assert(html.includes(sourceFor('assets/fonts/public-sans/OFL.txt')));
    const face = html.match(/data:font\/woff2;base64,([A-Za-z0-9+/=]+)/);
    assert.deepEqual(Buffer.from(face[1], 'base64'), fs.readFileSync(path.join(skill, 'assets/fonts/public-sans/latin.woff2')));
    assert.doesNotMatch(html, /<(?:link|script|img|iframe)\b[^>]*(?:href|src)\s*=/i);
  }
  const inkStudio = JSON.parse(run(fn('ink'), '--editor', '--json'));
  assert.equal(inkStudio.folder,'.taste-skill/ink/studio');
  assert.match(fs.readFileSync(path.join(root,inkStudio.folder,'index.html'),'utf8'), /Two inks/);
  const sign = JSON.parse(run(fn('sign'), 'Haus August', '--cut', 'arch', '--motion', '--json'));
  assert.equal(sign.folder,'.taste-skill/sign/arch');
  for(const key of ['sign.css','sign.html','wide.svg','narrow.svg','proof.html','sign.js','index.html'])
    assert(fs.statSync(path.join(root,sign.folder,key)).size>0);
  assert.match(fs.readFileSync(path.join(root,sign.folder,'sign.html'),'utf8'), /Haus August/);
  const exampleRates = JSON.parse(run(fn('rates'), '--example', '--json'));
  assert.equal(exampleRates.folder,'.taste-skill/rates');
  assert.deepEqual(new Set(exampleRates.files), new Set(['index.html','rates.html','rates.css','rates.js']));
  assert.match(fs.readFileSync(path.join(root,exampleRates.folder,'index.html'),'utf8'), /Sample bookings/);
  const score = JSON.parse(run(fn('intervals'), '--example', '--recorder', '--json'));
  assert.equal(score.folder,'.taste-skill/intervals');
  const intervalFile = ext => fs.readFileSync(path.join(root,score.folder,'intervals.'+ext),'utf8');
  assert.match(intervalFile('html'), /<taste-intervals class="tsi-case"/);
  assert.equal(intervalFile('css'),sourceFor('assets/intervals/plot.css')+sourceFor('assets/intervals/case.css'));
  assert.equal(intervalFile('js'),sourceFor('assets/intervals/play.js'));
  const choices = new Set();
  for (let n = 0; n < 4; n++) {
    const { type } = JSON.parse(run(fn('direct'), 'site', 'concert', '--json', '--type', '--variant', String(n)));
    assert.match(type.folder, /^assets\/fonts\/[a-z-]+$/);
    choices.add(type.family);
    const folder = path.join(skill, type.folder);
    for (const file of ['font.css', 'OFL.txt', 'latin.woff2']) assert(entries.has([name, type.folder, file].join('/')));
    const face = fs.readFileSync(path.join(folder, 'latin.woff2'));
    assert.deepEqual(face, fs.readFileSync(path.join(repo, 'skills/taste-skill', type.folder, 'latin.woff2')));
    assert.equal(face.toString('ascii', 0, 4), 'wOF2');
    const css = fs.readFileSync(path.join(folder, 'font.css'), 'utf8');
    assert(css.includes('font-family: "' + type.family + '"') && css.includes('./latin.woff2'));
    assert(!css.includes('http'));
    const license = fs.readFileSync(path.join(folder, 'OFL.txt'), 'utf8');
    assert(license.includes('Copyright') && license.includes('SIL OPEN FONT LICENSE Version 1.1'));
  }
  assert.equal(choices.size, 4);
  for (const [role,folder] of [['condensed','poster/anybody'],['poster','lettering/anton'],
      ['contrast','lettering/tenor-sans'],['geometric','lettering/jost'],
      ['serif','lettering/newsreader'],['rounded','lettering/bricolage-grotesque']]) {
    const [pick] = JSON.parse(run(fn('style'), 'site', 'Summer concert', '--type', '--start', '--json',
      '--seed', '18', '--from', 'broadside', '--display', role)).picks;
    assert.equal(pick.type.display.role,role);
    const dir = path.join(root,pick.start.folder);
    const css = fs.readFileSync(path.join(dir,'font.css'),'utf8');
    assert(css.includes('font-family: "' + pick.type.display.family + '"'));
    const bytes = fs.readFileSync(path.join(skill,'assets',folder,'latin.woff2'));
    assert.equal(bytes.toString('ascii', 0, 4), 'wOF2');
    assert.deepEqual(bytes,fs.readFileSync(path.join(repo,'skills/taste-skill/assets',folder,'latin.woff2')));
    assert(css.includes(bytes.toString('base64')));
    const license = sourceFor('assets/' + folder + '/OFL.txt');
    assert.equal(fs.readFileSync(path.join(skill,'assets',folder,'OFL.txt'),'utf8'),license);
    assert(license.includes('Copyright') && license.includes('SIL OPEN FONT LICENSE Version 1.1'));
    assert.equal(fs.readFileSync(path.join(dir,'OFL.txt'),'utf8'),sourceFor(pick.type.folder + '/OFL.txt') + '\n\n' + license);
  }
  assert(entries.has(name + '/scripts/lib/look-assets.mjs'));
  assert(entries.has(name + '/scripts/lib/look-motion.mjs'));
  for (const [, ref] of prompt.matchAll(/\]\(([^)]+)\)/g)) assert(entries.has(name + '/' + ref), ref);
  for (const [, ref] of prompt.matchAll(/<skill>\/([\w./-]+\.(?:mjs|md|json))/g)) assert(entries.has(name + '/' + ref), ref);
  assert.equal(JSON.parse(run(fn('direct'), 'dashboard', 'investigate traffic sources', '--json')).id, 'investigate');
  const families = new Set(JSON.parse(sourceFor('library/styles.json')).map(row => row.family));
  for (const family of families) {
    const file = 'subskills/' + family + '/SKILL.md';
    assert(entries.has(name + '/' + file));
    assert.equal(fs.readFileSync(path.join(skill, file), 'utf8'), sourceFor(file));
  }
  const picked = JSON.parse(run(fn('style'), 'portfolio', 'Photo editor', '--media', 'photo',
    '--seed', '18', '--from', 'horizon', '--count', '5', '--start', '--json')).picks;
  assert.equal(new Set(picked.map(p => p.position)).size, 5);
  assert(picked.every(row => entries.has(name + '/' + row.guide)));
  for (const {start,button} of picked) {
    assert(button);
    assert.match(fs.readFileSync(path.join(root,start.folder,'menu.css'),'utf8'), /ts-routes/);
    assert.match(fs.readFileSync(path.join(root,start.folder,'menu.js'),'utf8'), /popoverTargetElement/);
    const openingSheet=fs.readFileSync(path.join(root,start.folder,'opening.css'),'utf8');
    const focus=':is(:where(.ts-horizon > .action > .ts-button),.ts-main-'+button+'):focus-visible';
    assert(openingSheet.includes(focus));
    assert.match(openingSheet.split(focus)[1].split('}')[0],/outline:\s*2px solid/);
    assert.match(fs.readFileSync(path.join(root,start.folder,'opening.html'),'utf8'), /class="ts-horizon"/);
    assert.match(fs.readFileSync(path.join(root,start.folder,'opening.css'),'utf8'), /@media/);
  }
  const action = JSON.parse(run(fn('button'), 'Book tickets', '--href', '#seats', '--json'));
  assert.equal(action.style,'ticket');
  const pressFile = file => fs.readFileSync(path.join(root,action.folder,file),'utf8');
  assert.equal(pressFile('button.html'),'<a class="ts-button" href="#seats">Book tickets</a>\n');
  assert.match(pressFile('button.css'), /mask-composite: intersect/);
  assert.match(pressFile('index.html'), /Button press/);
  const wipe = JSON.parse(run(fn('button'), 'Watch the film', '--style', 'iris', '--json'));
  const readWipe = file => fs.readFileSync(path.join(root,wipe.folder,file),'utf8');
  assert.match(readWipe('button.css'), /background-clip: text;/);
  assert.match(readWipe('button.html'), /<span>Watch the film<\/span>/);
  const spread = JSON.parse(run(fn('style'), 'portfolio', 'Book of prints', '--media', 'work',
    '--seed', '18', '--from', 'foldout', '--start', '--json')).picks[0].start;
  for (const asset of ['paper.js','paper.css']) {
    const src = sourceFor('assets/paper/' + asset);
    assert.equal(fs.readFileSync(path.join(root,spread.folder,asset),'utf8'),src);
    assert.equal(fs.readFileSync(path.join(skill,'assets/paper',asset),'utf8'),src);
    assert(!fs.existsSync(path.join(root,picked[0].start.folder,asset)));
  }
  const fanStart = JSON.parse(run(fn('style'), 'site', 'Five photo prints', '--media', 'photo',
    '--seed', '18', '--from', 'sampler', '--start', '--json')).picks[0].start;
  const fanCode = sourceFor('assets/fan/fan.js');
  assert.equal(fs.readFileSync(path.join(root,fanStart.folder,'fan.js'),'utf8'),fanCode);
  assert.equal(fs.readFileSync(path.join(skill,'assets/fan/fan.js'),'utf8'),fanCode);
  assert(!fs.existsSync(path.join(root,spread.folder,'fan.js')));
  const story = JSON.parse(run(fn('style'), 'dashboard', 'investigate traffic sources',
    '--seed', '18', '--from', 'folio', '--story', '--gsap', '--json')).picks[0].story;
  assert.equal(story.steps, 4);
  assert.match(fs.readFileSync(path.join(root,story.folder,'index.html'),'utf8'), /Storyboard/);
  assert.match(fs.readFileSync(path.join(root,story.folder,'transition.js'),'utf8'), /gsap\.to/);
  const ridgeDir=run(fn('skyline'),'cape','--exact','0,41','54,28','100,34').trim();
  const ridgeFile=ext=>fs.readFileSync(path.join(root,ridgeDir,'skyline.'+ext),'utf8');
  assert.match(ridgeFile('css'),/data-sky="cape"[^\n]*position:sticky/);
  assert(ridgeFile('js').includes('[[0,41],[54,28],[100,34]]'));
  const projection = ['hall', '800x500', '360x540', '92,41,231,69,223,399,98,422'];
  assert.equal(run(fn('mount'), ...projection), run(path.join(repo,'skills/taste-skill/scripts/mount.mjs'), ...projection));
  for (const cli of ['look', 'direct', 'style', 'button', 'glyph', 'cast', 'sign', 'rates', 'intervals', 'mount', 'skyline', 'layout', 'aperture', 'gradient', 'paint', 'story', 'mascot', 'poster']) {
    const sourceFile = path.join(repo, 'skills/taste-skill/scripts', cli + '.mjs');
    assert.equal(run(fn(cli), '--help'), run(sourceFile, '--help'));
  }
  // Consumers run layout.mjs directly. Its internal engine ships in look-assets.
  assert(fs.existsSync(fn('layout')));
  for (const id of ['engine','board']) assert(shippedModules.has('scripts/lib/layout-'+id+'.mjs'), 'layout-'+id);
  assert.match(run(fn('wrap'), '--help'), /--form tin[\s\S]*--shelf/);
  assert(entries.has(name + '/scripts/lib/shelf.mjs'));
  assert.match(run(fn('gallery'), '--help'), /captions.json/);
  const scene = JSON.parse(run(fn('style'), 'portfolio', 'photography for print', '--media', 'photo',
    '--seed', '18', '--from', 'horizon', '--story', '--scene', 'cut', '--json')).picks[0].story;
  assert.equal(scene.scene, 'cut');
  for (const ext of ['css', 'js', 'html']) assert(fs.existsSync(path.join(root, scene.folder, 'scene.' + ext)));
  const water = JSON.parse(run(fn('story'), 'site', 'sentence', '--scene', 'ripple', '--seed', '18', '--json'));
  assert.equal(water.scene, 'ripple');
  assert.match(fs.readFileSync(path.join(root,water.folder,'scene.js'),'utf8'), /function refraction/);
  // A chapter can occupy the same stop as an automatic carry. Check the
  // explicit request on a seed that would otherwise yield to the chapter.
  const sub = JSON.parse(run(fn('story'), 'site', 'sentence', '--seed', '0', '--carry', '--json'));
  assert.match(sub.cue, /carry-template\.html/);
  assert.match(fs.readFileSync(path.join(root, sub.folder, 'carry.js'), 'utf8'), /function sweep/);
  for (const id of ['source','board']) assert(fs.existsSync(fn('lib/sheet-'+id)));
  // The light-source group contains optics, CSS and layout as module members.
  for (const id of ['source','optics','css','motion','layout','arrival']) assert(shippedModules.has('scripts/lib/light-'+id+'.mjs'), 'light-'+id);
  const shade = JSON.parse(run(fn('gradient'), '121319,da8241,ecc386', '--at', 'low-left', '--seed', '86', '--json'));
  assert(shade.views.phone.safe.contrast >= 4.5);
  const study = JSON.parse(run(fn('gradient'), '121319,da8241,ecc386', '--sheet', '--seed', '86', '--name', 'shapes', '--json'));
  assert.equal(new Set(study.order.flat()).size,16);
  fs.writeFileSync(path.join(root,'cards.json'), '\uFEFF'+JSON.stringify(Array.from({length:4},(_,i)=>
    ({title:'Run <'+i+'>',value:String(i+1),unit:'min'}))));
  assert.match(run(fn('peek'),'--help'),/--focus/);
  const states = JSON.parse(run(fn('reply'),'Save 1 file','Save 2 files','--json'));
  assert.equal(states.count,2);
  assert.match(fs.readFileSync(path.join(root,states.folder,'reply.mjs'),'utf8'),/^export const tasteReply=/);
  const grid = JSON.parse(run(fn('bento'), '--items', 'cards.json', '--even', '--json'));
  assert.deepEqual(grid.rows,['aaaaaabbbbbb','ccccccdddddd']);
  const tiles = fs.readFileSync(path.join(root,grid.folder,'bento.html'),'utf8');
  assert.equal((tiles.match(/<li>/g)||[]).length,4);
  assert.match(tiles,/Run &#60;0&#62;/);
  assert.match(tiles,/<small>min<\/small>/);
  assert.match(fs.readFileSync(path.join(root,grid.folder,'bento.css'),'utf8'),/@container ts-bento/);
  const figure = JSON.parse(run(fn('mascot'), '--from', 'hoopoe', '--seed', '18', '--rive', '--tap', '--json'));
  assert.equal(figure.id, 'hoopoe');
  assert(entries.has(name + '/subskills/character/drawing.md'));
  assert.match(fs.readFileSync(path.join(root,figure.folder,'index.html'),'utf8'), /Motion studio/);
  assert.match(fs.readFileSync(path.join(root,figure.folder,'rive','scene.rml'),'utf8'), /StateMachine name="Reaction"/);
  for (const leaf of ['latin.woff2','OFL.txt']) {
    const rel='assets/poster/anybody/'+leaf;
    assert(entries.has(name+'/'+rel));
    if(leaf.endsWith('.txt'))assert.equal(fs.readFileSync(path.join(skill,rel),'utf8'),sourceFor(rel));
    else assert.deepEqual(fs.readFileSync(path.join(skill,rel)),fs.readFileSync(path.join(repo,'skills/taste-skill',rel)));
  }
  checkPigment(fn('pigment'));
  assert.match(run(fn('paint'), '--help'), /--mode/);
  assert.match(run(fn('layout'), '--help'), /--keep/);
  assert.match(run(fn('look'), '--help'), /--against/);
  const incomplete = spawnSync(process.execPath, [fn('look'), 'not-a-file'], { cwd: root, encoding: 'utf8', windowsHide: true, timeout: 15000 });
  assert.equal(incomplete.status, 2, 'look loads all its libraries and reaches validation');
  assert.match(incomplete.stderr, /^look: incomplete/);
  console.log('ok - portable skill, ' + count + ' entries, ' + bytes.length + ' bytes, standalone copywriting ' + standalone.length + ' bytes, CLIs load in isolation');
} finally {
  fs.rmSync(root, { recursive: true, force: true, maxRetries: 3 });
}
