// Check the public CLI separately. JSON and invalid inputs must leave no files.
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { pigment } from '../skills/taste-skill/scripts/lib/pigment.mjs';

export function checkPigment(file) {
  const cwd=mkdtempSync(join(tmpdir(),'taste-pigment-'));
  const invoke=(args,ok=true)=>{
    const x=spawnSync(process.execPath,[file,...args],{cwd,encoding:'utf8',timeout:60000});
    if(x.error) throw x.error;
    assert.equal(x.status,ok?0:1,x.stderr||x.stdout);
    return x.stdout;
  };
  try {
    assert.match(invoke(['--help']),/ts-inverse/);
    const colors=['FEDCBA','212223','ffd700','--alt','383630'];
    const expected=pigment({paper:'#fedcba',ink:'#212223',accent:'#ffd700',alt:'#383630'});
    const {base,alternate}=JSON.parse(invoke([...colors,'--json']));
    assert.deepEqual(base,expected.base);
    assert.deepEqual(alternate,expected.alternate);
    for(const args of [[],['121212'],['abc','000000'],['white','000000'],[...colors,'defabc'],[...colors,'--wrong'],['--alt','','000000','ffffff']])
      assert.equal(invoke(args,false),'');
    assert.deepEqual(readdirSync(cwd),[]);
    assert.match(invoke(colors),/\/proof\/pigment\.css/);
    assert.match(invoke(['eeeeee','dddddd']),/adjusted from #dddddd/);
    const dest=join(cwd,'.taste-skill/pigment');
    assert.equal(readFileSync(join(dest,'proof/pigment.css'),'utf8'),expected.css);
    assert.equal(readFileSync(join(dest,'proof-2/pigment.css'),'utf8'),pigment({paper:'#eeeeee',ink:'#dddddd'}).css);
  } finally { rmSync(cwd,{recursive:true,force:true}) }
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  checkPigment(fileURLToPath(new URL('../skills/taste-skill/scripts/pigment.mjs',import.meta.url)));
  console.log('ok - accepts only literal swatches and writes to fresh folders');
}
