#!/usr/bin/env node
// picture-fit: the picture idea fits the brief (fix-33a, r16). Every cued idea only on its cue (bars only for speed,
// launches or deploys); software, and tech with its product UI, deals the screen and a window hero (r16 Fieldnote: a notes
// app dealt bars behind a word, its own mapped hero "the transcript window with tagged moments"; r16 Tracewell: flow
// behind giant type); a product that is no software (r16 Brisa) keeps its photograph. Fixtures: the r16 briefs, two
// seeds each, through start.mjs plan.
//   TASTE_SKILL_TMP=<dir> node tests/picture-fit.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills', 'taste-skill');
const pi = await import(pathToFileURL(path.join(skill, 'scripts', 'picture-idea.mjs')).href);
const hc = await import(pathToFileURL(path.join(skill, 'scripts', 'lib', 'hero-carry.mjs')).href);
const ok = (m) => console.log('ok - ' + m);
const tmp = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmp, { recursive: true });
const env = { ...process.env, TASTE_SKILL_RECENT: 'off' };
const work = fs.mkdtempSync(path.join(tmp, 'picture-fit-'));
const plan = (name, args, sections) => {
  const dir = fs.mkdtempSync(path.join(work, name + '-'));
  const extra = [];
  if (sections) { fs.mkdirSync(path.join(dir, '.taste-skill'), { recursive: true }); fs.writeFileSync(path.join(dir, '.taste-skill', 'sections.txt'), sections.join('\n') + '\n'); extra.push('--section-plan', '.taste-skill/sections.txt', '--sections', String(sections.length)); }
  const out = execFileSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'plan', ...args, ...extra, '--no-record', '--no-recent'], { cwd: dir, encoding: 'utf8', timeout: 240000, env });
  return { out, p: JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill', 'plan.json'), 'utf8')) };
};
const ids = (o) => pi.pictureCandidates(o).map((c) => c.id);

const BRIEF = {
  fieldnote: 'Website for Fieldnote, a notes app for UX researchers. You record or upload interviews, it transcribes them, you tag moments, and it shows which tags come up across all your sessions. Mac app and web, 12 euros a month, teams 10 euros per seat. Researchers should understand the tagging and the pattern view in a minute and download the app.',
  tracewell: 'Website for Tracewell, an open-source tool that shows where a slow web request spends its time across your services, queues and databases. One line to install, works with OpenTelemetry, runs on your own servers. Free for teams; a hosted version from 20 dollars a month. Developers should see a real trace, understand it in a minute, and try it.',
  brisa: 'Website for Brisa, a quiet desk fan with a battery that lasts a working day. Brushless motor at 19 dB, four speeds, turns 90 degrees, charges over USB-C, aluminium body in three colours. 129 euros, shipping in March, pre-orders now. People should see the fan, believe how quiet it is, pick a colour and pre-order.',
};
// r16 Fieldnote's section plan as the plan read it (its hero row: the transcript window)
const FIELDNOTE_ROWS = (hero) => [
  '#hero | beat central-view | what is this and is it for me | the headline over the app | ground page | family hero | width wide | shows ' + hero + ' | built product UI',
  '#record | beat first-step | how does an interview get in | three short steps beside one app window | ground page | family steps | width content | shows the session list with session 4 turning into a transcript | built product UI',
  '#tagging | beat next-step | how do I tag a moment | the app window whose side bar is the tag list | ground page | family split | width content | shows the transcript with the tag picker open on one sentence | built product UI',
  '#patterns | beat result | what do the tags add up to | the pattern view | ground page | family wide-product-view | width wide | shows the pattern view grid of tags across eight sessions | built product UI',
  '#apps | beat price | where does it run | the same moment in a Mac window and a browser tab | ground page | family comparison | width content | shows one tagged moment in the Mac app and in the browser | built product UI',
  '#prices | beat price | what does it cost | the two prices | ground page | family pricing | width reading | shows the two prices of the brief | client brief',
  '#start | beat close | what do I do now | the heading and the download button | ground page | family closing-action | width content | shows the tagged moments of workaround as a stack of cards | built product UI',
];

try {
  // ---------------------------------------------------------------- cues: every cued idea only on its cue
  {
    const fn = ids({ page: 'software', brief: BRIEF.fieldnote, has: 'ui' });
    assert(!fn.some((id) => /^ground (bars|flow|dots)$/.test(id)), 'a notes app names no speed, stream or count, so no shader ground: ' + fn);
    assert(ids({ page: 'software', brief: 'cli that deploys preview builds for every commit' }).includes('ground bars'), 'bars on deploys');
    assert(!ids({ page: 'software', brief: 'a calendar for physiotherapy practices' }).some((id) => /^ground (bars|flow|dots)$/.test(id)), 'a calendar takes no shader');
    assert(!ids({ page: 'product', brief: BRIEF.brisa, has: 'photo' }).includes('photo duotone'), 'a fan sold in three colours takes no duotone on no word');
    ok('every cued idea on its cue: no shader for a notes app or a calendar, bars on deploys, no duotone without its words');
  }
  // ---------------------------------------------------------------- screen first, unless the brief says otherwise
  {
    for (const seed of ['a', 'b', 'c', 'd']) {
      assert.equal(pi.dealPicture({ page: 'software', brief: BRIEF.fieldnote, has: 'ui', sections: 7, seed }).pick.id, 'screen', 'software with its UI deals the screen (seed ' + seed + ')');
      assert.equal(pi.dealPicture({ page: 'software', brief: 'cli that deploys preview builds for every commit', has: 'ui', sections: 7, seed }).pick.id, 'screen', 'a deploy tool with its UI: the screen before bars');
    }
    assert(pi.screenFirst({ page: 'tech', has: '', mappedView: true }), 'a tech hero row that shows a product view');
    assert(!pi.screenFirst({ page: 'tech', has: 'ui', physical: true }), 'a device keeps its own picture, its app no screen hero');
    assert(!pi.screenFirst({ page: 'software', has: 'ui', brief: 'a sync tool for photographers; no screenshots on the site' }), 'the brief says no screenshots');
    assert(!pi.screenFirst({ page: 'software', has: 'command', brief: BRIEF.tracewell }), 'no UI in hand and no product view in the hero row');
    assert.equal(pi.dealPicture({ page: 'software', brief: BRIEF.fieldnote, has: 'ui', sections: 7, seed: 'a', force: 'type wordmark' }).pick.id, 'type wordmark', '--picture still chooses');
    ok('software and tech with the product UI deal the screen; a device, "no screenshots" and --picture deal otherwise');
  }
  // ---------------------------------------------------------------- the r16 briefs through start.mjs plan, two seeds each
  {
    const rows = [];
    for (const seed of ['b74effa138a296fe', 'fit-fieldnote-2']) {
      const { p } = plan('fieldnote', ['--page', 'software', '--trade', 'saas', '--has', 'ui,views:3,steps,plans:2', '--carry', 'steps', '--action', 'link', '--brief', BRIEF.fieldnote, '--seed', seed], FIELDNOTE_ROWS('the transcript window with tagged moments'));
      assert.equal(p.picture.id, 'screen', 'Fieldnote (seed ' + seed + '): the screen, not ' + p.picture.id);
      assert(hc.WINDOW.includes(p.hero), 'Fieldnote (seed ' + seed + '): a window hero, not ' + p.hero);
      rows.push('fieldnote ' + seed.slice(0, 6) + ' ' + p.hero + ' / ' + p.picture.id);
    }
    // (no ui in --has, but the hero row shows the product window: the screen and a window hero all the same)
    {
      const { out, p } = plan('fieldnote-view', ['--page', 'software', '--trade', 'saas', '--has', 'views:3,steps,plans:2', '--carry', 'steps', '--action', 'link', '--brief', BRIEF.fieldnote, '--seed', 'fit-view'], FIELDNOTE_ROWS('the transcript window with tagged moments'));
      assert.equal(p.picture.id, 'screen', 'a hero row that shows the transcript window: the screen, not ' + p.picture.id);
      assert(hc.WINDOW.includes(p.hero), 'a hero row that shows the transcript window: a window hero, not ' + p.hero);
      assert(/^  mapped +the transcript window with tagged moments \(hero/m.test(out), 'the mapped line names the hero row');
      rows.push('fieldnote (hero row only) ' + p.hero + ' / ' + p.picture.id);
    }
    for (const seed of ['e803dd15c332d6e0', 'fit-tracewell-2']) {
      const { p } = plan('tracewell', ['--page', 'software', '--trade', 'devtool', '--has', 'ui,views:2,logos:10,questions,plans:2,command', '--carry', 'words', '--action', 'link', '--sections', '8', '--brief', BRIEF.tracewell, '--seed', seed]);
      assert.equal(p.picture.id, 'screen', 'Tracewell (seed ' + seed + '): the screen, not ' + p.picture.id);
      assert(hc.WINDOW.includes(p.hero), 'Tracewell (seed ' + seed + '): a window hero, not ' + p.hero);
      rows.push('tracewell ' + seed.slice(0, 6) + ' ' + p.hero + ' / ' + p.picture.id);
    }
    for (const seed of ['a32879258fa51fb9', 'fit-brisa-2']) {
      const { p } = plan('brisa', ['--page', 'product', '--trade', 'consumer-product', '--has', 'photo,pictures:1,form', '--carry', 'figures', '--action', 'order', '--brief', BRIEF.brisa, '--seed', seed]);
      assert.equal(p.picture.family, 'photo', 'Brisa (seed ' + seed + '): a product keeps its photograph, not ' + p.picture.id);
      assert.notEqual(p.picture.id, 'photo duotone', 'Brisa (seed ' + seed + '): no duotone on no word');
      assert(!hc.WINDOW.includes(p.hero) || p.hero === 'short-rise', 'Brisa (seed ' + seed + '): no window hero, ' + p.hero);
      rows.push('brisa ' + seed.slice(0, 6) + ' ' + p.hero + ' / ' + p.picture.id);
    }
    ok('r16 briefs, two seeds each: Fieldnote and Tracewell deal the screen in a window hero (also from the hero row alone), Brisa keeps its photograph\n    ' + rows.join('\n    '));
  }
} finally { fs.rmSync(work, { recursive: true, force: true }); }
console.log('picture-fit: all checks passed');
