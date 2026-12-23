#!/usr/bin/env node
// Windows-only coverage for install.sh (#234). Under Git Bash on Windows the installer must:
//   1. link a skill as a real reparse point (PowerShell LinkType SymbolicLink or Junction), never a silent copy;
//   2. re-link over a stale link whose target inside the repo has moved, and on a normal re-run (no quiet skip);
//   3. fall back to a directory junction (`mklink /J`) when `ln -s` fails, with LinkType Junction;
//   4. remove only the link on --uninstall and leave the source skill in place.
// Runs in the windows-latest CI job; skips on other systems.
//   node tests/install-windows.mjs
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

if (process.platform !== 'win32') {
  console.log('install-windows: skipped on non-Windows (runs on windows-latest)');
  process.exit(0);
}

const gitBash = () => {
  try {
    const exe = join(execFileSync('git', ['--exec-path'], { encoding: 'utf8' }).trim(), '..', '..', '..', 'bin', 'bash.exe');
    if (existsSync(exe)) return exe;
  } catch { /* below */ }
  console.error('This check needs Git Bash (Git for Windows) on Windows.');
  process.exit(2);
};
const bash = gitBash();
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fixture = mkdtempSync(join(tmpdir(), 'taste-install-windows-'));
const installer = join(fixture, 'install.sh');
const skills = join(fixture, 'skills');
const designName = 'design-taste-frontend';

function run(args, home, { env = {}, prefix = null } = {}) {
  const argv = prefix
    ? ['-c', 'PATH="$1:$PATH"; shift; exec "$@"', 'shim', prefix, bash, installer, ...args]
    : [installer, ...args];
  return spawnSync(bash, argv, { encoding: 'utf8', windowsHide: true, env: { ...process.env, HOME: home, ...env } });
}
function runOk(args, home, options) {
  const r = run(args, home, options);
  assert.equal(r.status, 0, `${args.join(' ')}: ${r.stdout}${r.stderr}${r.error || ''}`);
  return r.stdout + r.stderr;
}

// Read the reparse point type with PowerShell, which tells SymbolicLink / Junction / '' (a plain copied folder) apart.
function linkInfo(link) {
  const script = '$i = Get-Item -LiteralPath $env:TASTE_LINK; Write-Output ("type=" + $i.LinkType); Write-Output ("target=" + (@($i.Target) -join "|"))';
  const r = spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', script], { encoding: 'utf8', windowsHide: true, env: { ...process.env, TASTE_LINK: link } });
  assert.equal(r.status, 0, r.stderr || String(r.error));
  return {
    type: (/^type=(.*)$/m.exec(r.stdout)?.[1] || '').trim(),
    target: (/^target=(.*)$/m.exec(r.stdout)?.[1] || '').trim(),
  };
}
function assertReparse(link, allowed, where) {
  assert.ok(lstatSync(link).isSymbolicLink(), `${where}: Node does not see a link at ${link}`);
  const info = linkInfo(link);
  assert.ok(allowed.includes(info.type), `${where}: PowerShell LinkType is ${JSON.stringify(info.type)} (${info.target}), expected ${allowed.join(' or ')}`);
  return info;
}

try {
  copyFileSync(join(root, 'install.sh'), installer);
  const oldSkill = join(skills, 'stale-folder'), currentSkill = join(skills, 'current-folder');
  mkdirSync(oldSkill, { recursive: true });
  writeFileSync(join(oldSkill, 'SKILL.md'), '---\nname: design-taste-frontend\ndescription: Test fixture\n---\n');
  writeFileSync(join(oldSkill, 'marker.txt'), 'old');

  // 1. A normal install under Git Bash is a reparse point and --list reads the frontmatter name.
  const home = join(fixture, 'home'); mkdirSync(home);
  assert.match(runOk(['--list'], home), /^design-taste-frontend\s+skills\/stale-folder/m);
  let out = runOk(['--codex'], home);
  assert.match(out, /linked/); assert.doesNotMatch(out, /skip/);
  const link = join(home, '.codex', 'skills', designName);
  assertReparse(link, ['SymbolicLink', 'Junction'], 'first install');
  assert.equal(readFileSync(join(link, 'marker.txt'), 'utf8'), 'old');
  console.log('ok - install.sh creates a real link on Windows (PowerShell LinkType is SymbolicLink or Junction, not a copy)');

  // 2. A stale link whose target inside the repo moved is removed and re-linked; a second run re-links too.
  renameSync(oldSkill, currentSkill);
  writeFileSync(join(currentSkill, 'marker.txt'), 'new');
  out = runOk(['--codex'], home);
  assert.match(out, /linked/); assert.doesNotMatch(out, /skip/);
  assertReparse(link, ['SymbolicLink', 'Junction'], 'stale-target re-link');
  assert.equal(readFileSync(join(link, 'marker.txt'), 'utf8'), 'new');
  assert.ok(realpathSync.native(link).toLowerCase().endsWith('current-folder'), 'the link does not resolve to the moved skill: ' + realpathSync.native(link));
  out = runOk(['--codex'], home);
  assert.match(out, /linked/); assert.doesNotMatch(out, /skip/);
  assert.equal(readFileSync(join(link, 'marker.txt'), 'utf8'), 'new');
  console.log('ok - a stale in-repo target and a repeated install both re-link to the current skill folder');

  // 3. With `ln -s` forced to fail, the MINGW branch falls back to `mklink /J` and produces a Junction.
  const home2 = join(fixture, 'home-junction'); mkdirSync(home2);
  const shim = join(fixture, 'shim'); mkdirSync(shim);
  const shimLn = join(shim, 'ln');
  writeFileSync(shimLn, '#!/bin/sh\necho "ln: forced failure for the junction fallback test" >&2\nexit 1\n');
  execFileSync(bash, ['-c', 'chmod +x "$1"', 'shim', shimLn]);
  const shimPosix = execFileSync(bash, ['-c', 'cygpath -u "$1"', 'shim', shim], { encoding: 'utf8' }).trim();
  assert.ok(shimPosix.startsWith('/'), 'cygpath -u gave no POSIX path: ' + shimPosix);
  out = runOk(['--codex'], home2, { prefix: shimPosix });
  assert.match(out, /linked/); assert.doesNotMatch(out, /skip|error/);
  const jlink = join(home2, '.codex', 'skills', designName);
  assertReparse(jlink, ['Junction'], 'forced mklink /J fallback');
  assert.equal(readFileSync(join(jlink, 'marker.txt'), 'utf8'), 'new');
  console.log('ok - the Windows junction fallback (mklink /J) runs when ln -s fails and produces a Junction');

  // 4. Uninstall removes the link (symlink or junction) and leaves the source skill and other skills alone.
  out = runOk(['--codex', '--uninstall'], home);
  assert.match(out, /removed/);
  assert.ok(!existsSync(link), 'uninstall left the link behind');
  assert.deepEqual(readdirSync(join(home, '.codex', 'skills')), []);
  out = runOk(['--codex', '--uninstall'], home2);
  assert.match(out, /removed/);
  assert.ok(!existsSync(jlink), 'uninstall left the junction behind');
  assert.deepEqual(readdirSync(join(home2, '.codex', 'skills')), []);
  assert.equal(readFileSync(join(currentSkill, 'marker.txt'), 'utf8'), 'new');
  console.log('ok - uninstall removes the Windows link or junction and keeps the skill folder');
} finally {
  rmSync(fixture, { recursive: true, force: true, maxRetries: 3 });
}
console.log('install-windows: all passed');
