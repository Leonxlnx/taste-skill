// Exercise the installed interface as well as the timing, geometry and scroll maths.
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, readdirSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { handoff, transitions } from '../skills/taste-skill/assets/workbook/transitions.mjs'
import './workbook-transition-crossing.mjs'
import './workbook-transition-preview.mjs'
import './workbook-transition-focus.mjs'

const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/workbook.mjs',import.meta.url))
const cwd=mkdtempSync(join(tmpdir(),'taste-transitions-'))
function call(ok,...args){
  const run=spawnSync(process.execPath,[cli,...args],{cwd,encoding:'utf8',timeout:15000})
  assert.equal(run.status,ok?0:1,run.stderr||args.join(' '))
  return run.stdout.trim()
}
try {
  assert.deepEqual(JSON.parse(call(true,'--transitions','--json')),transitions())
  assert.match(call(true,'--transitions'),/emphasis/)
  for(const name of ['../travel','../focus','constructor','toString','__proto__','FOCUS','preview/','data:text',''])call(false,'--transition',name)
  for(const tail of [['--scenes'],['--event','act'],['--find','word'],['--json'],['file'],['--transitions']])
    call(false,'--transition','emphasis',...tail)
  assert.deepEqual(readdirSync(cwd),[])
  const destinations=new Set()
  for(const {name}of transitions()){
    const doc=call(true,'--transition',name)
    assert.ok(!destinations.has(doc))
    destinations.add(doc)
    assert.match(doc,/README\.md$/)
    const folder=join(cwd,dirname(doc))
    for(const file of readdirSync(folder)){
      const source=new URL('../skills/taste-skill/assets/workbook/transitions/'+name+'/'+file,import.meta.url)
      assert.deepEqual(readFileSync(join(folder,file)),readFileSync(source))
    }
    const names=readdirSync(folder)
    assert.ok(names.includes('README.md')&&names.some(f=>f.endsWith('.mjs'))&&names.some(f=>f.endsWith('.d.mts')))
    for(const file of names.filter(f=>f.endsWith('.mjs'))){
      const exports=await import(new URL('../skills/taste-skill/assets/workbook/transitions/'+name+'/'+file,import.meta.url))
      assert.ok(Object.keys(exports).length>0)
    }
    assert.ok(!destinations.has(call(true,'--transition',name)))
  }
} finally {rmSync(cwd,{recursive:true,force:true})}
const example={parts:[{source:'photo'},{source:'work'},{source:'ui'},{source:'photo'}],motion:'normal',carry:{rows:[0,1,3]},kind:'portfolio'}
assert.match(handoff(example),/line 1 explains line 2/)
for(const opts of [{kind:'dashboard'},{motion:'still'},{motion:'calm'},{carry:null},{carry:{rows:[1,2]}},{carry:{rows:[0,3]}}])
  assert.equal(handoff({...example,...opts}),'')
console.log('Transition export, name isolation, dry run and material fit OK')
