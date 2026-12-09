#!/usr/bin/env node
// fix-39 deal item 5: a software page whose big piece, the screen, stands in the hero never opens on a centred headline
// above a boxed window (centred, short-rise), also when collage and live-demo are the recent heroes (r19 Tracewell: the
// often centred hero took the pool); the screen treatment the plan prints is one the dealt template holds
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills', 'taste-skill');
const tmp = path.join(process.env.TASTE_SKILL_TMP || path.join(root, '.tmp'), 'screen-hero');
fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
const ok = (m) => console.log('ok - ' + m);
const deal = path.join(skill, 'assets', 'layout', 'deal.mjs');
const env = { ...process.env, TASTE_SKILL_RECENT: 'off' };
const seen = new Set();
for (const recent of [[], ['collage'], ['collage', 'live-demo'], ['live-demo', 'collage']]) {
  for (let i = 0; i < 8; i++) {
    const hist = path.join(tmp, 'h-' + recent.join('-') + '-' + i + '.json');
    fs.writeFileSync(hist, JSON.stringify({ heroes: recent }));
    const out = execFileSync(process.execPath, [deal, '--type', 'software', '--kind', 'software', '--has', 'ui', '--temper', 'quiet', '--picture', 'screen', '--big', 'screen', '--history', hist, '--no-record', '--json', '--seed', 'sh' + i + recent.join('')], { encoding: 'utf8', env, cwd: tmp });
    const r = JSON.parse(out);
    assert(!r.noHero, 'a screen hero is dealt');
    assert(r.hero.id !== 'short-rise', 'the screen in the hero is never a boxed window under a short headline: ' + r.hero.id + ' (recent ' + recent.join(',') + ')');
    seen.add(r.hero.id);
  }
}
ok('screen in the hero: dealt ' + [...seen].join(', ') + ', never short-rise, with collage and live-demo recent too');
const sd = await import(pathToFileURL(path.join(skill, 'scripts', 'scene-deal.mjs')).href);
for (let i = 0; i < 12; i++) {
  const b = sd.dealBig({ page: 'software', seed: 'tr' + i, brandOk: true, heroId: 'live-demo', picture: { id: 'screen', family: 'screen' }, heroRow: '#top' });
  assert(/edge to edge/.test(b.how) && ['--p-inv-bg', '--p-accent'].includes(b.heroGround), 'live-demo takes the edge-to-edge treatment on the dark or brand ground: ' + b.how);
}
for (let i = 0; i < 12; i++) {
  const b = sd.dealBig({ page: 'software', seed: 'tc' + i, brandOk: true, heroId: 'centred', picture: { id: 'screen', family: 'screen' }, heroRow: '#top' });
  assert(/tilted back into depth/.test(b.how) && b.heroGround === '--p-inv-bg', 'centred takes only the tilted screen on the dark ground: ' + b.how);
}
ok('live-demo prints the edge-to-edge screen on the dark or the brand ground; centred only the tilted screen on the dark ground (r19 Tracewell: a flat screen on the brand ground under a centred headline); collage keeps all four');
