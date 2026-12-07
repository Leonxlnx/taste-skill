#!/usr/bin/env node
// Local page targets may carry a query string or fragment (e.g. "app.html?demo#app" or
// "file:///.../app.html?demo#app") so pages that need a state parameter can be checked without
// copying or editing them (#223, point 14b). Literal filenames containing "#" keep working.
//   node tests/local-target-query.mjs             (fast static + CLI checks; runs in CI)
//   node tests/local-target-query.mjs --browser   (also runs headless Chrome through every checker)
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolveLocalTarget, localTargetUrl } from '../skills/taste-skill/scripts/lib/local-target.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const BROWSER = process.argv.includes('--browser');

let failed = 0;
const check = (name, fn) => {
  try {
    fn();
    console.log('ok - ' + name);
  } catch (e) {
    failed++;
    console.error('not ok - ' + name + '\n    ' + (e && e.message ? e.message : String(e)));
  }
};

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'taste-local-target-'));
try {
  const html = `<!doctype html>
<html lang="en" data-type="software">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="page-type" content="software">
  <title>Demo: test app for teams</title>
  <style>
    body { margin: 0; font: 16px/1.5 system-ui, sans-serif; color: #111; background: #fff; }
    main > section { min-height: 100svh; padding: 48px 24px; box-sizing: border-box; }
    h1 { margin: 0 0 16px; font-size: 48px; }
  </style>
</head>
<body>
  <main>
    <section>
      <div id="content">
        <h1 id="h">Empty state</h1>
        <p id="qs"></p>
      </div>
    </section>
  </main>
  <script>
    const loc = location.search + location.hash;
    document.getElementById('qs').textContent = 'LOC=' + loc;
    if (location.search === '?demo' && location.hash === '#app') {
      document.getElementById('h').textContent = 'Populated demo state';
      document.getElementById('content').className = 'wrap';
      for (let i = 0; i < 40; i++) document.getElementById('content').appendChild(document.createElement('span'));
    }
  </script>
</body>
</html>`;

  const appFile = path.join(tmp, 'app.html');
  const hashFile = path.join(tmp, 'v1#draft.html');
  const spaceFile = path.join(tmp, 'my page.html');
  const subDir = path.join(tmp, 'sub');
  fs.mkdirSync(subDir);
  const subIndex = path.join(subDir, 'index.html');
  for (const f of [appFile, hashFile, spaceFile, subIndex]) fs.writeFileSync(f, html);

  check('relative and absolute local paths keep query strings and fragments', () => {
    assert.deepEqual(resolveLocalTarget('app.html?demo', tmp), { file: appFile, suffix: '?demo' });
    assert.deepEqual(resolveLocalTarget('app.html#pricing', tmp), { file: appFile, suffix: '#pricing' });
    assert.deepEqual(resolveLocalTarget('app.html?demo=1&tab=billing#app', tmp), { file: appFile, suffix: '?demo=1&tab=billing#app' });
    assert.deepEqual(resolveLocalTarget(appFile + '?demo#app', tmp), { file: appFile, suffix: '?demo#app' });
    assert.deepEqual(resolveLocalTarget('app.html#foo?bar', tmp), { file: appFile, suffix: '#foo?bar' });
  });

  check('directory targets keep query strings and trailing slash option', () => {
    assert.deepEqual(resolveLocalTarget('sub?demo', tmp), { file: subDir, suffix: '?demo' });
    assert.deepEqual(resolveLocalTarget('sub/?demo#top', tmp), { file: subDir, suffix: '?demo#top' });
    assert.equal(localTargetUrl(5200, subDir, subIndex, '?demo#top'), 'http://127.0.0.1:5200/index.html?demo#top');
    assert.equal(localTargetUrl(5740, subDir, subDir, '?demo'), 'http://127.0.0.1:5740/?demo');
    assert.equal(localTargetUrl(5740, tmp, subDir, '?demo', { dirSlash: true }), 'http://127.0.0.1:5740/sub/?demo');
  });

  check('file:// URLs preserve query strings, fragments and spaces', () => {
    const appUrl = pathToFileURL(appFile).href + '?demo=1#app';
    assert.deepEqual(resolveLocalTarget(appUrl, tmp), { file: appFile, suffix: '?demo=1#app' });
    const spaceUrl = pathToFileURL(spaceFile).href + '?demo#app';
    assert.deepEqual(resolveLocalTarget(spaceUrl, tmp), { file: spaceFile, suffix: '?demo#app' });
    assert.equal(localTargetUrl(5200, tmp, spaceFile, '?demo#app'), 'http://127.0.0.1:5200/my%20page.html?demo#app');
  });

  check('literal filenames with "#" stay intact, with or without a query string', () => {
    assert.deepEqual(resolveLocalTarget('v1#draft.html', tmp), { file: hashFile, suffix: '' });
    assert.equal(localTargetUrl(5200, tmp, hashFile, ''), 'http://127.0.0.1:5200/v1%23draft.html');
    assert.deepEqual(resolveLocalTarget('v1#draft.html?demo#app', tmp), { file: hashFile, suffix: '?demo#app' });
    assert.equal(localTargetUrl(5200, tmp, hashFile, '?demo#app'), 'http://127.0.0.1:5200/v1%23draft.html?demo#app');
  });

  check('bare query/hash and missing files never fall back to a directory', () => {
    const bareQ = resolveLocalTarget('?demo', tmp);
    assert.equal(bareQ.suffix, '');
    assert.ok(!fs.existsSync(bareQ.file));
    const bareH = resolveLocalTarget('#top', tmp);
    assert.equal(bareH.suffix, '');
    assert.ok(!fs.existsSync(bareH.file));
    assert.deepEqual(resolveLocalTarget('missing.html?demo', tmp), { file: path.join(tmp, 'missing.html'), suffix: '?demo' });
  });

  check('Windows extended-length prefix is not split on its "?"', () => {
    const ext = '\\\\?\\C:\\site\\app.html?demo';
    const r = resolveLocalTarget(ext, tmp);
    assert.equal(r.suffix, '?demo');
    assert.ok(r.file.endsWith('app.html') && !r.file.includes('?demo'), `unexpected file: ${r.file}`);
  });

  check('localTargetUrl keeps loopback origin and pathname for every suffix', () => {
    for (const s of ['?demo', '?a=1&b=hello world', '?//evil.example/x', '#//evil.example/x', '?/../../etc/passwd', 'not-a-suffix']) {
      const u = new URL(localTargetUrl(5200, tmp, appFile, s));
      assert.equal(u.origin, 'http://127.0.0.1:5200');
      assert.equal(u.pathname, '/app.html');
    }
    assert.equal(localTargetUrl(5200, tmp, appFile, '?a=hello world#s'), 'http://127.0.0.1:5200/app.html?a=hello%20world#s');
    assert.equal(localTargetUrl(5200, tmp, appFile, 'ignored'), 'http://127.0.0.1:5200/app.html');
  });

  check('gate.mjs --start keeps query/hash on a local page and reads kind from the file', () => {
    const gate = path.join(SKILL, 'scripts', 'gate.mjs');
    const r1 = spawnSync(process.execPath, [gate, '--start', 'app.html?demo#app', '--new'], { cwd: tmp, encoding: 'utf8' });
    assert.equal(r1.status, 0, r1.stdout + r1.stderr);
    const b1 = JSON.parse(fs.readFileSync(path.join(tmp, '.taste-skill', 'build.json'), 'utf8'));
    assert.equal(b1.page, 'app.html?demo#app');
    assert.equal(b1.kind, 'software');

    const r2 = spawnSync(process.execPath, [gate, '--start', pathToFileURL(appFile).href + '?demo#app', '--new'], { cwd: tmp, encoding: 'utf8' });
    assert.equal(r2.status, 0, r2.stdout + r2.stderr);
    const b2 = JSON.parse(fs.readFileSync(path.join(tmp, '.taste-skill', 'build.json'), 'utf8'));
    assert.equal(b2.page, 'app.html?demo#app');
    assert.equal(b2.kind, 'software');
  });

  check('start.mjs deal from a nested folder keeps a query-bearing marker page intact', () => {
    const gate = path.join(SKILL, 'scripts', 'gate.mjs');
    const start = path.join(SKILL, 'scripts', 'start.mjs');
    const parentDir = path.join(tmp, 'nested-parent');
    const siteDir = path.join(parentDir, 'site');
    fs.mkdirSync(siteDir, { recursive: true });
    fs.writeFileSync(path.join(siteDir, 'app.html'), html);
    fs.writeFileSync(path.join(siteDir, 'v1#draft.html'), html);

    const markerPath = path.join(parentDir, '.taste-skill', 'build.json');
    for (const target of ['site/app.html?demo#app', 'site/v1#draft.html?demo#app']) {
      const arm = spawnSync(process.execPath, [gate, '--start', target, '--new'], { cwd: parentDir, encoding: 'utf8' });
      assert.equal(arm.status, 0, arm.stdout + arm.stderr);
      assert.equal(JSON.parse(fs.readFileSync(markerPath, 'utf8')).page, target);

      const deal = spawnSync(process.execPath, [start, 'deal', '--page', 'software', '--trade', 'saas', '--no-recent'], { cwd: siteDir, encoding: 'utf8' });
      assert.equal(deal.status, 0, deal.stdout + deal.stderr);
      const after = JSON.parse(fs.readFileSync(markerPath, 'utf8'));
      assert.equal(after.page, target, `start.mjs deal overwrote ${target} with ${after.page}`);
      assert.ok(!fs.existsSync(path.join(siteDir, '.taste-skill', 'build.json')), 'nested folder should join parent build');
    }

    // A genuinely missing query-bearing target is still treated as stale and updated to the nested folder.
    const armMissing = spawnSync(process.execPath, [gate, '--start', 'site/missing.html?demo#app', '--new'], { cwd: parentDir, encoding: 'utf8' });
    assert.equal(armMissing.status, 0, armMissing.stdout + armMissing.stderr);
    const dealMissing = spawnSync(process.execPath, [start, 'deal', '--page', 'software', '--trade', 'saas', '--no-recent'], { cwd: siteDir, encoding: 'utf8' });
    assert.equal(dealMissing.status, 0, dealMissing.stdout + dealMissing.stderr);
    assert.equal(JSON.parse(fs.readFileSync(markerPath, 'utf8')).page, 'site');
  });

  if (BROWSER) {
    const prof = path.join(tmp, 'profile');
    const appUrl = pathToFileURL(appFile).href + '?demo#app';

    check('browser: consistency.mjs passes ?demo#app for both local path and file:// URL', () => {
      for (const [label, arg] of [['path', 'app.html?demo#app'], ['file-url', appUrl]]) {
        const out = path.join(tmp, 'consistency-' + label);
        const r = spawnSync(process.execPath, [
          path.join(SKILL, 'scripts', 'consistency.mjs'), arg,
          '--quick', '--widths', '390', '--no-sweep', '--profile', prof, '--out', out,
        ], { cwd: tmp, encoding: 'utf8', timeout: 120000 });
        assert.notEqual(r.status, 2, `${label}: ${r.stderr}`);
        const rep = JSON.parse(fs.readFileSync(path.join(out, 'report.json'), 'utf8'));
        assert.equal(rep.page, appFile + '?demo#app', `${label}: report.page`);
        assert.match(rep.url, /^http:\/\/127\.0\.0\.1:\d+\/app\.html\?demo#app$/, `${label}: report.url`);
        const rendered = fs.readFileSync(path.join(out, 'rendered.html'), 'utf8');
        assert.ok(rendered.includes('LOC=?demo#app'), `${label}: rendered DOM missed query/hash`);
        assert.ok(rendered.includes('Populated demo state'), `${label}: rendered DOM missed populated state`);
      }
    });

    check('browser: shoot.mjs passes ?demo#app for both local path and file:// URL', () => {
      for (const [label, arg] of [['path', 'app.html?demo#app'], ['file-url', appUrl]]) {
        const png = path.join(tmp, `shoot-${label}.png`);
        const tiles = path.join(tmp, `tiles-${label}`);
        const r = spawnSync(process.execPath, [
          path.join(SKILL, 'scripts', 'shoot.mjs'), '--url', arg,
          '--w', '390', '--out', png, '--tiles', tiles, '--profile', prof,
        ], { cwd: tmp, encoding: 'utf8', timeout: 120000 });
        assert.equal(r.status, 0, `${label}: ${r.stdout}\n${r.stderr}`);
        assert.ok(fs.existsSync(png), `${label}: png missing`);
        const sj = JSON.parse(fs.readFileSync(path.join(tiles, 'sections.json'), 'utf8'));
        assert.match(sj.url, /^http:\/\/127\.0\.0\.1:\d+\/app\.html\?demo#app$/, `${label}: sections.json url`);
      }
    });

    check('browser: perf.mjs passes ?demo#app for both local path and file:// URL', () => {
      for (const [label, arg] of [['path', 'app.html?demo#app'], ['file-url', appUrl]]) {
        const jsonOut = path.join(tmp, `perf-${label}.json`);
        const r = spawnSync(process.execPath, [
          path.join(SKILL, 'scripts', 'perf.mjs'), arg,
          '--w', '390', '--runs', '1', '--json', jsonOut, '--profile', prof,
        ], { cwd: tmp, encoding: 'utf8', timeout: 120000 });
        assert.ok(fs.existsSync(jsonOut), `${label}: perf json missing (exit ${r.status}): ${r.stderr}`);
        const pj = JSON.parse(fs.readFileSync(jsonOut, 'utf8'));
        assert.equal(pj.page, arg);
        const broken = pj.results[0].rows.find((row) => row.name === 'broken requests');
        assert.equal(broken && broken.value, 0, `${label}: broken requests`);
        const height = pj.results[0].rows.find((row) => row.name === 'page height');
        const domCount = Number((String(height && height.note).match(/DOM (\d+) nodes/) || [])[1] || 0);
        assert.ok(domCount >= 45, `${label}: expected populated DOM (>=45 nodes), got ${domCount}`);
      }
    });

    check('browser: assets/layout/check.mjs passes ?demo#app for both local path and file:// URL', () => {
      for (const [label, arg] of [['path', 'app.html?demo#app'], ['file-url', appUrl]]) {
        const r = spawnSync(process.execPath, [
          path.join(SKILL, 'assets', 'layout', 'check.mjs'), '--url', arg,
          '--sizes', '390x844', '--json', '--profile', prof,
        ], { cwd: tmp, encoding: 'utf8', timeout: 120000 });
        assert.notEqual(r.status, 2, `${label}: ${r.stderr}`);
        const parsed = JSON.parse(r.stdout);
        assert.ok(Array.isArray(parsed) && parsed.length === 1, `${label}: expected one viewport report`);
        assert.ok(!(parsed[0].findings || []).some((f) => f.rule === 'container'), `${label}: .wrap missing (query/hash not received)`);
      }
    });

    check('browser: gate.mjs --quick checks armed app.html?demo#app with its query/hash intact', () => {
      const r = spawnSync(process.execPath, [path.join(SKILL, 'scripts', 'gate.mjs'), '--quick'], { cwd: tmp, encoding: 'utf8', timeout: 180000 });
      assert.ok(r.stdout.includes('gate: checking app.html?demo#app (software)'), r.stdout + r.stderr);
      const rendered = fs.readFileSync(path.join(tmp, '.taste-skill', 'gate', 'consistency', 'rendered.html'), 'utf8');
      assert.ok(rendered.includes('LOC=?demo#app'), 'gate rendered DOM missed query/hash');
      assert.ok(rendered.includes('Populated demo state'), 'gate rendered DOM missed populated state');
    });
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 3 });
}

if (failed) {
  console.error(`${failed} check(s) failed`);
  process.exit(1);
}
console.log('local page targets keep query strings and fragments');
