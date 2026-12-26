// Phone widths shot into the same tiles folder must not overwrite each other (#257 item 6).
// Offline: pure tile naming and report merging, plus a real-directory replay of shoot.mjs's
// clean-then-write loop. No browser, no network.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { tileView, tileName, staleTile, mergeSections } from '../skills/taste-skill/scripts/lib/shoot-tiles.mjs';

// 1. view names: desktop keeps its documented name, every phone width gets its own key
assert.equal(tileView(1440), 'desktop');
assert.equal(tileView(390), 'mobile-390');
assert.equal(tileView(320), 'mobile-320');
assert.equal(tileView(375), 'mobile-375');
assert.equal(tileView(390.4), 'mobile-390');
assert.equal(tileView(390.6), 'mobile-391');
for (const width of [600, 768, 1024, 1280, NaN, Infinity, -1, 0]) assert.equal(tileView(width), null);

// 2. tile names: desktop paths used by gate.mjs and the guides must be byte-identical
assert.equal(tileName('desktop', 1, 0), 'desktop-sec-01-a.jpg');
assert.equal(tileName('desktop', 1, 1), 'desktop-sec-01-b.jpg');
assert.equal(tileName('desktop', 12, 7), 'desktop-sec-12-h.jpg');
assert.equal(tileName('mobile-390', 1, 0), 'mobile-390-sec-01-a.jpg');
assert.equal(tileName('mobile-320', 3, 2), 'mobile-320-sec-03-c.jpg');

// 3. stale cleanup: only the current view's tiles and the legacy mobile-sec-* names
const desktopStale = staleTile('desktop');
assert(desktopStale.test('desktop-sec-01-a.jpg'));
assert(desktopStale.test('desktop-sec-12-h.jpg'));
for (const f of ['mobile-sec-01-a.jpg', 'mobile-390-sec-01-a.jpg', 'mobile-320-sec-01-a.jpg', 'sections.json', 'desktop-sec-1-a.jpg', 'desktop-sec-01-a.png'])
  assert(!desktopStale.test(f), 'desktop cleanup must not remove ' + f);

const phoneStale = staleTile('mobile-320');
for (const f of ['mobile-320-sec-01-a.jpg', 'mobile-sec-01-a.jpg', 'mobile-sec-12-h.jpg'])
  assert(phoneStale.test(f), 'mobile-320 cleanup should remove ' + f);
for (const f of ['mobile-390-sec-01-a.jpg', 'desktop-sec-01-a.jpg', 'sections.json', 'mobile-320-sec-01-a.png'])
  assert(!phoneStale.test(f), 'mobile-320 cleanup must not remove ' + f);

// 4. sections.json merging: desktop and each phone width coexist for the same page
const pageKey = u => { try { const x = new URL(u); return (/^(127\.0\.0\.1|localhost|\[::1\])$/.test(x.hostname) ? 'local' : x.protocol + '//' + x.host) + x.pathname + x.search; } catch { return String(u); } };
const url = 'http://127.0.0.1:5301/index.html';
const shot = (width, height) => ({ width, height, navH: 0, scrollHeight: 2000, screens: 2, sections: [{ n: 1, tiles: [{ file: tileName(tileView(width), 1, 0) }] }], consoleErrors: [] });
let report = mergeSections(null, shot(1440, 900), url, 'desktop', pageKey);
assert.deepEqual(Object.keys(report.views), ['desktop']);
report = mergeSections(report, shot(390, 844), 'http://127.0.0.1:5309/index.html', 'mobile-390', pageKey);
assert.deepEqual(Object.keys(report.views), ['desktop', 'mobile-390']);
report = mergeSections(report, shot(320, 780), 'http://127.0.0.1:5312/index.html', 'mobile-320', pageKey);
assert.deepEqual(Object.keys(report.views), ['desktop', 'mobile-390', 'mobile-320']);
assert.equal(report.views['mobile-390'].sections[0].tiles[0].file, 'mobile-390-sec-01-a.jpg');
// re-shooting one width replaces only that width, including when the port changes
report = mergeSections(report, shot(390, 844), 'http://127.0.0.1:5318/index.html', 'mobile-390', pageKey);
assert.equal(report.views['mobile-320'].width, 320);
assert.equal(report.views.desktop.width, 1440);
// a different page starts a fresh report
report = mergeSections(report, shot(390, 844), 'http://127.0.0.1:5318/other.html', 'mobile-390', pageKey);
assert.deepEqual(Object.keys(report.views), ['mobile-390']);
// the legacy unqualified mobile key is dropped once a phone width replaces its files
const legacy = { url, views: { desktop: shot(1440, 900), mobile: shot(390, 844) } };
report = mergeSections(legacy, shot(320, 780), url, 'mobile-320', pageKey);
assert.deepEqual(Object.keys(report.views), ['desktop', 'mobile-320']);
const legacyDesktop = { url, views: { mobile: shot(390, 844) } };
report = mergeSections(legacyDesktop, shot(1440, 900), url, 'desktop', pageKey);
assert.deepEqual(Object.keys(report.views), ['mobile', 'desktop']);

// 5. replay shoot.mjs's clean-then-write loop across three widths in one folder
const root = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'taste-shoot-tiles-'));
try {
  const dir = path.join(root, 'tiles');
  fs.mkdirSync(dir);
  // a folder left by an older version of the skill
  fs.writeFileSync(path.join(dir, 'mobile-sec-01-a.jpg'), 'legacy');
  fs.writeFileSync(path.join(dir, 'sections.json'), JSON.stringify({ url, views: { mobile: shot(390, 844) } }));
  const run = (width, height) => {
    const view = tileView(width);
    const stale = staleTile(view);
    for (const f of fs.readdirSync(dir)) if (stale.test(f)) fs.unlinkSync(path.join(dir, f));
    const files = [tileName(view, 1, 0), tileName(view, 2, 0)];
    for (const f of files) fs.writeFileSync(path.join(dir, f), String(width));
    const jf = path.join(dir, 'sections.json');
    const existing = fs.existsSync(jf) ? JSON.parse(fs.readFileSync(jf, 'utf8')) : null;
    const merged = mergeSections(existing, { ...shot(width, height), sections: [{ n: 1, tiles: [{ file: files[0] }] }] }, url, view, pageKey);
    fs.writeFileSync(jf, JSON.stringify(merged));
    return view;
  };
  assert.equal(run(320, 780), 'mobile-320');
  assert.equal(run(390, 844), 'mobile-390');
  assert.equal(run(1440, 900), 'desktop');
  assert.deepEqual(fs.readdirSync(dir).sort(), [
    'desktop-sec-01-a.jpg', 'desktop-sec-02-a.jpg',
    'mobile-320-sec-01-a.jpg', 'mobile-320-sec-02-a.jpg',
    'mobile-390-sec-01-a.jpg', 'mobile-390-sec-02-a.jpg',
    'sections.json'
  ]);
  const final = JSON.parse(fs.readFileSync(path.join(dir, 'sections.json'), 'utf8'));
  assert.deepEqual(Object.keys(final.views).sort(), ['desktop', 'mobile-320', 'mobile-390']);
  // re-shoot 320: only its own tiles change, 390 and desktop stay intact
  run(320, 780);
  assert.equal(fs.readFileSync(path.join(dir, 'mobile-390-sec-01-a.jpg'), 'utf8'), '390');
  assert.equal(fs.readFileSync(path.join(dir, 'desktop-sec-01-a.jpg'), 'utf8'), '1440');
  assert.equal(fs.readFileSync(path.join(dir, 'mobile-320-sec-01-a.jpg'), 'utf8'), '320');
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
console.log('ok - phone tile names and sections.json keep every width apart');
