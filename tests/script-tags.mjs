// Tests for lib/script-tags.mjs: HTML comments, unquoted/quoted src, exact type=module matching, and inline script bodies.
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { scriptTags } = await import(pathToFileURL(path.join(ROOT, 'skills/taste-skill/scripts/lib/script-tags.mjs')).href);

// 1. Existing behavior: comments ignored, real loads counted
const commented = '<!-- <script type="module" src="assets/a.js"></script> --><script type="module" src="assets/a.js"></script><script src="./assets/b.js?v=1#top" defer></script><script src="https://cdn.example.com/x.js"></script>';
assert.deepEqual(scriptTags(commented), [
  { src: 'assets/a.js', mod: true, key: 'assets/a.js' },
  { src: './assets/b.js?v=1#top', mod: false, key: 'assets/b.js' },
]);

// 2. Unquoted src attribute (valid HTML5) must be recognized
assert.deepEqual(scriptTags('<script src=assets/app.js type=module></script>'), [
  { src: 'assets/app.js', mod: true, key: 'assets/app.js' },
]);

// 3. Quoted src containing the opposite quote must not truncate
assert.deepEqual(scriptTags('<script src="assets/o\'reilly.js"></script>'), [
  { src: "assets/o'reilly.js", mod: false, key: "assets/o'reilly.js" },
]);

// 4. type="module-shim" or type="modules" must NOT be treated as type="module"
assert.deepEqual(scriptTags('<script type="module-shim" src="assets/a.js"></script><script type="modules" src="assets/b.js"></script>'), [
  { src: 'assets/a.js', mod: false, key: 'assets/a.js' },
  { src: 'assets/b.js', mod: false, key: 'assets/b.js' },
]);

// 5. Inline <script> body containing a "<script src=...>" string must not be reported as a loaded tag
const inline = '<script>const snippet = \'<script src="assets/a.js"><\\/script>\';</script><script type="module" src="assets/a.js"></script>';
assert.deepEqual(scriptTags(inline), [
  { src: 'assets/a.js', mod: true, key: 'assets/a.js' },
]);

// 6. A literal <script src=...> example inside <textarea> or <title> is text and must not hide the real loads after it
const rcdata = '<textarea><script src="assets/example.js"></textarea>\n<script src="assets/app.js"></script>\n<script src="assets/app.js"></script><title><script src="assets/t.js"></title><script type="module" src="assets/m.js"></script>';
assert.deepEqual(scriptTags(rcdata), [
  { src: 'assets/app.js', mod: false, key: 'assets/app.js' },
  { src: 'assets/app.js', mod: false, key: 'assets/app.js' },
  { src: 'assets/m.js', mod: true, key: 'assets/m.js' },
]);

console.log('ok - script-tags tests passed');
