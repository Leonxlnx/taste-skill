// Test pinned kit exports with two tiny, local fixtures. Never fetch an icon.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';

const root = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'taste-notices-'));
const kit = fileURLToPath(new URL('../skills/taste-skill/', import.meta.url));
const cache = path.join(root,'cache');
const out = path.join(root,'assets','icons');
const read = file => fs.readFileSync(path.join(out,file),'utf8');
const env = { ...process.env, TASTE_SKILL_ICON_CACHE: cache };
const fetchIcons = async (...ids) => {
  const result = await runCheck([path.join(kit,'scripts','icons.mjs'),'fetch',...ids],root,12000,{env});
  assert.equal(result.status,0,result.stderr || result.error);
  return JSON.parse(read('icons-credits.json'));
};
try {
  fs.mkdirSync(cache);
  const line = { body:'<path d="M1 1L12 12"/>' };
  for (const [pkg,icons] of [
    ['lucide@1.2.100',{play:line, ticket:line}],
    ['vscode-icons@1.2.30',{'file-type-pdf2':line}]
  ]) {
    fs.writeFileSync(path.join(cache,'cdn.jsdelivr.net_npm_@iconify-json_'+pkg+'_icons.json'),
      JSON.stringify({ width:24,height:24,icons }));
  }
  const initial = await fetchIcons('ui:ticket','ui:play');
  assert.equal(initial.length,2);
  assert(initial.every(row=>row.notice==='lucide-LICENSE.txt' && /ISC.*MIT/.test(row.licence)));
  assert.match(read('lucide-LICENSE.txt'),/Lucide Icons and Contributors/);
  assert.match(read('lucide-LICENSE.txt'),/Cole Bemis/);
  assert(!fs.existsSync(path.join(out,'vscode-LICENSE.txt')));
  const both = await fetchIcons('pdf','ui:play');
  assert.equal(both.length,3);
  const file = both.find(c=>c.icon==='file:file-type-pdf2');
  assert.equal(file.file,'pdf.svg');
  assert.equal(file.notice,'vscode-LICENSE.txt');
  assert.equal(file.licence,'MIT');
  assert.match(read(file.notice),/vscode-icons Contributors/);
  for (const credit of both) {
    assert.equal(read(credit.notice),fs.readFileSync(path.join(kit,'assets','icons',credit.notice),'utf8'));
    assert.match(read(credit.file),/<svg /);
  }
  console.log('ok - source notices survive incremental kit exports and stay beside the artwork');
} finally {
  fs.rmSync(root,{recursive:true,force:true});
}
