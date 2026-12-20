#!/usr/bin/env node
// The shell installer must use the frontmatter name with both Unix and Windows
// checkout line endings, rather than silently using the skill folder's name.
// The awk on Linux, macOS and WSL keeps the carriage return of a CRLF line (the
// awk of Git for Windows drops it), so the CRLF cases matter there. It also links
// the skill into a scratch HOME for Claude Code and Codex and removes it again.
//   node tests/install.mjs
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// On Windows a bare `bash` is often the WSL launcher, which cannot open a Windows path: use Git Bash
const gitBash = () => {
  try {
    const exe = join(execFileSync('git', ['--exec-path'], { encoding: 'utf8' }).trim(), '..', '..', '..', 'bin', 'bash.exe');
    if (existsSync(exe)) return exe;
  } catch {}
  console.error('This check needs Git Bash (Git for Windows) on Windows.');
  process.exit(2);
};
const bash = process.platform === 'win32' ? gitBash() : 'bash';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fixture = mkdtempSync(join(tmpdir(), 'taste-install-'));
const home = join(fixture, 'home');
const run = (...args) => execFileSync(bash, [join(fixture, 'install.sh'), ...args], { encoding: 'utf8', env: { ...process.env, HOME: home } });
try {
  copyFileSync(join(root, 'install.sh'), join(fixture, 'install.sh'));
  function rejected(options, pattern) {
    const p = spawnSync(bash, [join(fixture, 'install.sh'), ...options], {
      encoding: 'utf8', windowsHide: true, env: { ...process.env, HOME: home }
    });
    assert.equal(p.status, 1, p.stdout + p.stderr);
    assert.match(p.stderr, pattern);
  }
  const skill = join(fixture, 'skills', 'different-folder');
  mkdirSync(skill, { recursive: true });
  mkdirSync(home);
  // what an install must hold: the worked examples, the craft (references, the gallery and every pair), the close look
  // and the crude checks, the sub-skills; SECURITY.md ships beside the skill at the repository's root
  const pairs = readdirSync(join(root, 'skills', 'taste-skill', 'assets', 'craft', 'pairs')).filter((f) => f.endsWith('.html')).map((f) => 'assets/craft/pairs/' + f);
  assert.ok(pairs.length >= 22, `assets/craft/pairs holds ${pairs.length} pairs`);
  assert.ok(existsSync(join(root, 'SECURITY.md')), 'SECURITY.md is missing at the repository root');
  const shipped = ['assets/own/index.html', 'assets/own/index.fragment.html', 'library/ideas.json', 'references/compose.md',
    'references/craft.md', 'references/craft-checklist.json', 'assets/craft/index.html', ...pairs, 'scripts/inspect.mjs', 'scripts/craft-checks.mjs',
    ...['mascot','illustrate','brand-mark','data-picture','image-direction'].map(name => 'subskills/' + name + '/SKILL.md')];
  for (const file of shipped) {
    mkdirSync(dirname(join(skill, file)), { recursive: true });
    copyFileSync(join(root, 'skills', 'taste-skill', file), join(skill, file));
  }
  const writeSkill = (name, newline) => writeFileSync(join(skill, 'SKILL.md'), ['---', `name: ${name}`, 'description: Test fixture', '---', ''].join(newline));
  for (const newline of ['\n', '\r\n']) {
    for (const name of ['design-taste-frontend', '"design-taste-frontend"', "'design-taste-frontend'"]) {
      writeSkill(name, newline);
      const output = run('--list', 'design-taste-frontend');
      assert.match(output, /^design-taste-frontend\s+skills\/different-folder\n$/);
      assert.ok(!output.includes('\r'));
    }
  }
  console.log('ok - installer reads unquoted and quoted skill names with LF and CRLF');

  // a real install from a CRLF checkout: one link per agent, named after the frontmatter, then removed again
  writeSkill('design-taste-frontend', '\r\n');
  run('--all-agents');
  const agents = [join(home, '.claude', 'skills'), join(home, '.codex', 'skills')];
  for (const dir of agents) {
    for (const file of shipped) assert.ok(existsSync(join(dir, 'design-taste-frontend', file)), 'Missing installed ' + file);
    assert.deepEqual(readdirSync(dir), ['design-taste-frontend'], `${dir} holds the wrong links`);
    assert.ok(lstatSync(join(dir, 'design-taste-frontend')).isSymbolicLink(), `${dir}/design-taste-frontend is not a link`);
  }
  run('--all-agents', '--uninstall');
  for (const dir of agents) assert.deepEqual(readdirSync(dir), [], `${dir} still holds a link after --uninstall`);
  assert.ok(existsSync(join(skill, 'SKILL.md')), '--uninstall removed the skill folder itself');
  console.log('ok - installer links a CRLF skill into Claude Code and Codex under its name and unlinks it');
  const copy = join(fixture, 'skills', 'short');
  mkdirSync(copy);
  writeFileSync(join(copy, 'SKILL.md'), '---\nname: taste-copywriting\n---\n');
  const designName = 'design-taste-frontend', copyName = 'taste-copywriting';
  rejected(['--all-agents', copyName, 'unknown'], /no skill named/);
  for (const dir of agents) assert.deepEqual(readdirSync(dir), []);
  run('--all-agents');
  rejected(['--all-agents', '--uninstall', copyName, 'unknown'], /no skill named/);
  for (const dir of agents) assert.deepEqual(readdirSync(dir), [designName, copyName]);
  run('--uninstall', copyName);
  assert.deepEqual(readdirSync(agents[0]), [designName]);
  assert.deepEqual(readdirSync(agents[1]), [designName, copyName]);
  run('--codex', '--uninstall', designName);
  assert.deepEqual(readdirSync(agents[1]), [copyName]);
  run('--all-agents', '--uninstall');
  for (const dir of agents) assert.deepEqual(readdirSync(dir), []);
  console.log('ok - validate filters first, remove only the chosen names in the chosen agents');

  // Git Bash can use a junction even where Node can create symlinks.
  symlinkSync(skill, join(agents[1], designName), process.platform === 'win32' ? 'junction' : 'dir');
  run('--codex', '--uninstall', designName);
  assert.deepEqual(readdirSync(agents[1]), []);
  assert(existsSync(join(skill, 'SKILL.md')));
  // A substring or a regex matching an install name is still a different skill.
  for (const name of ['frontend', 'design.taste.frontend']) {
    const dir = join(agents[0], name);
    mkdirSync(dir);
    writeFileSync(join(dir, 'SKILL.md'), 'local');
  }
  run('--uninstall');
  assert.deepEqual(readdirSync(agents[0]).sort(), ['design.taste.frontend', 'frontend']);
  // Protect other checkouts and real folders, even if they use the same name.
  const other = join(fixture, 'another copy');
  mkdirSync(other);
  writeFileSync(join(other, 'SKILL.md'), 'mine');
  const original = join(agents[0], designName), linked = join(agents[0], copyName);
  mkdirSync(original);
  writeFileSync(join(original, 'SKILL.md'), 'local');
  symlinkSync(other, linked, process.platform === 'win32' ? 'junction' : 'dir');
  rejected([], /skip/);
  rejected(['--uninstall'], /left/);
  assert.equal(readFileSync(join(original, 'SKILL.md'), 'utf8'), 'local');
  assert.equal(readFileSync(join(linked, 'SKILL.md'), 'utf8'), 'mine');
  assert(lstatSync(linked).isSymbolicLink());
  // An invalid name in a checkout cannot create a path outside the target.
  writeFileSync(join(copy, 'SKILL.md'), '---\nname: ../extra\n---\n');
  rejected(['--codex'], /invalid or duplicate/);
  assert.deepEqual(readdirSync(agents[1]), []);
  assert(!existsSync(join(home, '.codex', 'extra')));
  console.log('ok - leave real folders and foreign links alone and reject paths as install names');

  // Run the real scripts through the installed link, including a usage error that needs no browser.
  const env = { ...process.env, HOME: home, TASTE_SKILL_RECENT: 'off' };
  execFileSync(bash, [join(root, 'install.sh'), '--codex', designName], { env });
  assert.ok(lstatSync(join(agents[1], designName)).isSymbolicLink());
  const scripts = join(agents[1], designName, 'scripts');
  writeFileSync(join(home, 'page.html'), '<section data-big-scene="one"></section><section data-big-scene="two"></section>');
  const commands = [
    ['library', 'search', '--limit', '1'],
    ['architecture', 'list', '--json'],
    ['openings', 'list', '--json'],
    ['move-deal', 'facts', '--brief', 'demo', '--json'],
    ['picture-idea', 'deal', '--page', 'product', '--brief', 'demo', '--seed', '1', '--json'],
    ['story-motion', 'page.html', '--json'],
    ['inspect'],
  ];
  const options = { cwd: home, env, encoding: 'utf8', timeout: 30000 };
  for (const [name, ...args] of commands) {
    const runCli = dir => spawnSync(process.execPath, [join(dir, name + '.mjs'), ...args], options);
    const direct = runCli(join(root, 'skills', 'taste-skill', 'scripts'));
    const linked = runCli(scripts);
    assert.equal(direct.status, name === 'inspect' ? 1 : 0, name + ': ' + direct.stderr);
    assert.ok(name === 'inspect' ? direct.stderr.includes('usage:') : direct.stdout.length, name);
    assert.equal(linked.status, direct.status, name + ': ' + linked.stderr);
    assert.equal(linked.stdout, direct.stdout, name + ' stdout');
    assert.equal(linked.stderr, direct.stderr, name + ' stderr');
  }
  console.log('ok - installed scripts match direct output and exit status');

  const imports = commands.map(([name]) => `import './.codex/skills/${designName}/scripts/${name}.mjs';`);
  writeFileSync(join(home, 'imports.mjs'), [...imports, "console.log('loaded');"].join('\n'));
  assert.equal(execFileSync(process.execPath, ['imports.mjs'], options).trim(), 'loaded');
  console.log('ok - importing the installed scripts leaves their commands idle');
} finally {
  rmSync(fixture, { recursive: true, force: true });
}
