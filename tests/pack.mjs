// Check the small distribution in isolation. No projects are installed and no browser is started.
// Node 22+, no third-party modules. Test the actual bytes and entry points consumers receive.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { inflateRawSync, crc32 } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const repo = fileURLToPath(new URL('../', import.meta.url));
const root = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'taste-portable-'));
const run = (script, ...args) => {
  const r = spawnSync(process.execPath, [script, ...args], { cwd: root, windowsHide: true, encoding: 'utf8', timeout: 30000 });
  assert.equal(r.status, 0, r.stderr || String(r.error));
  return r.stdout;
};
try {
  const pack = path.join(repo, 'tools', 'pack.mjs');
  run(pack);
  const version = JSON.parse(fs.readFileSync(path.join(repo, '.codex-plugin/plugin.json'))).version;
  const name = 'design-taste-frontend';
  const file = path.join(root, '.taste-skill', name + '-' + version + '.zip');
  const bytes = fs.readFileSync(file);
  assert(bytes.length < 200000, 'keep the portable skill small');
  run(pack);
  assert.deepEqual(fs.readFileSync(file), bytes, 'non-reproducible archive');
  const end = bytes.length - 22;
  const count = bytes.readUInt16LE(end + 10);
  let pointer = bytes.readUInt32LE(end + 16);
  assert.equal(bytes.readUInt32LE(end), 0x06054b50);
  assert.equal(pointer + bytes.readUInt32LE(end + 12), end);
  const entries = new Set();
  for (let i = 0; i < count; i++) {
    assert.equal(bytes.readUInt32LE(pointer), 0x02014b50);
    const len = bytes.readUInt16LE(pointer + 28);
    const offset = bytes.readUInt32LE(pointer + 42);
    const filename = bytes.subarray(pointer + 46, pointer + 46 + len).toString('utf8');
    assert.match(filename, /^design-taste-frontend\/(?:[\w-]+\/)*[\w-]+(?:\.[\w-]+)?$/);
    assert(!entries.has(filename));
    entries.add(filename);
    assert.equal(bytes.readUInt32LE(offset), 0x04034b50);
    assert.equal(bytes.subarray(offset + 30, offset + 30 + len).toString(), filename);
    const start = offset + 30 + len;
    const raw = inflateRawSync(bytes.subarray(start, start + bytes.readUInt32LE(pointer + 20)));
    assert.equal(raw.length, bytes.readUInt32LE(pointer + 24));
    assert.equal(crc32(raw), bytes.readUInt32LE(pointer + 16));
    const dest = path.join(root, filename);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, raw);
    pointer += 46 + len;
  }
  assert.equal(pointer, end);
  const skill = path.join(root, name);
  const fn = f => path.join(skill, 'scripts', f + '.mjs');
  const prompt = fs.readFileSync(path.join(skill, 'SKILL.md'), 'utf8');
  assert.match(prompt, /^---\nname: design-taste-frontend\n/);
  assert(!/^hooks:|references\/kit\.md/m.test(prompt));
  assert(prompt.length < 7000);
  assert(entries.has(name + '/LICENSE'));
  assert(entries.has(name + '/scripts/lib/look-assets.mjs'));
  assert(entries.has(name + '/scripts/lib/look-motion.mjs'));
  for (const [, ref] of prompt.matchAll(/\]\(([^)]+)\)/g)) assert(entries.has(name + '/' + ref), ref);
  for (const [, ref] of prompt.matchAll(/<skill>\/([\w./-]+\.(?:mjs|md|json))/g)) assert(entries.has(name + '/' + ref), ref);
  assert.equal(JSON.parse(run(fn('direct'), 'dashboard', 'investigate traffic sources', '--json')).id, 'investigate');
  assert.match(run(fn('look'), '--help'), /--against/);
  const incomplete = spawnSync(process.execPath, [fn('look'), 'not-a-file'], { cwd: root, encoding: 'utf8', windowsHide: true, timeout: 15000 });
  assert.equal(incomplete.status, 2, 'look loads all its libraries and reaches validation');
  assert.match(incomplete.stderr, /^look: incomplete/);
  console.log('ok - portable skill, ' + count + ' entries, ' + bytes.length + ' bytes, both CLIs load in isolation');
} finally {
  fs.rmSync(root, { recursive: true, force: true, maxRetries: 3 });
}
