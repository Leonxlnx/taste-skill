// node tests/glyph.mjs
// Recreate the upstream 24/outline SVG byte strings. Compare the sorted
// set with heroicons-2.2.0.tgz, excluding the differently drawn bold.svg.
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { heroicons } from '../skills/taste-skill/scripts/glyph.mjs';

const read=file=>JSON.parse(readFileSync(new URL('../skills/taste-skill/assets/glyphs/'+file,import.meta.url)));
const common=Object.values(read('heroicons.json')).flatMap(group=>Object.keys(group));
const more=Object.keys(read('extra.json'));
const names=[...common,...more].sort();
assert.equal(common.length,80);
assert.equal(more.length,243);
assert.equal(new Set(names).size,323);
const {paths,selected,notice}=heroicons(names);
const hash=createHash('sha256');
for(const name of names){
  assert.match(name,/^[a-z][a-z0-9-]*$/);
  hash.update('<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true" data-slot="icon">\n');
  for(const d of selected[name]){
    assert(paths(name).includes('d="'+d+'"'));
    hash.update('  <path stroke-linecap="round" stroke-linejoin="round" d="'+d+'"/>\n');
  }
  hash.update('</svg>\n');
}
assert.equal(hash.digest('hex'),'568be1aa7efb5e48fe5512efcf0314602552fc1c16d039ac4f9fe7eae9d2d8b7');
assert.match(notice,/MIT License/);
assert.match(notice,/Tailwind Labs/);
assert.throws(()=>heroicons(['document','x"><script>','x-mark','../key']),e=>
  /Unknown icon at 2, 4/.test(e.message)&&!e.message.includes('script')&&!e.message.includes('key'));
console.log('ok - 323 local outline icons preserve the original path data and notice');
