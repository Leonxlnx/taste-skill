// node tests/workbook-motion.mjs
// Explicit lookup must not change the brief's strict automatic trigger gate.
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { search, phrases } from '../skills/taste-skill/assets/workbook/motion-search.mjs'
import { trackSource } from '../skills/taste-skill/assets/workbook/track-source.mjs'
import { catalog } from '../skills/taste-skill/assets/workbook/catalog.mjs'
import { needs } from '../skills/taste-skill/assets/workbook/intent.mjs'
import { compileMotion } from '../skills/taste-skill/assets/workbook/timeline.mjs'

const read=f=>readFileSync(new URL('../skills/taste-skill/assets/workbook/'+f,import.meta.url),'utf8')
const all=Object.values(catalog().motion).flat()
const known=Object.keys(needs()).sort()
const aliases=Object.keys(JSON.parse(read('search-terms.json')))
assert(aliases.every(id=>known.includes(id)))
assert.deepEqual(Object.keys(phrases()).sort(),known)
const runtime=read('timeline.mjs'), adapter=read('mount.txt')
const checkId='respond-clipboard-receipt'
assert.equal(search('copy link')[0].id,checkId)
assert.equal(search('Link kopieren')[0].id,checkId)
assert(search('FAQ','toggle').some(r=>r.id==='show-faq-minus'))
assert.equal(search('npm package asteroid bazooka').length,0)
assert.throws(()=>search('','toggle'))
assert.throws(()=>search('a','auto'))
assert.throws(()=>search('abc'.repeat(65)))
for(const row of all) {
  const item=search(row.id,row.event)[0]
  assert.equal(item?.id,row.id)
  assert.equal(item.total,compileMotion(row).total)
  const code=trackSource(row,runtime,adapter)
  assert(code.includes('export const recipe = {')&&code.includes('export function mount('))
  assert(!code.includes('</script')&&!/^\s*import\s*(?:\(|\{|\*|['"a-z])/im.test(code),row.id)
}
console.log(all.length+' tracks found, individually exportable and validated')
const temp=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'book-motion-'))
const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/workbook.mjs',import.meta.url))
const run=(args,success=true)=>{
  const p=spawnSync(process.execPath,[cli,...args],{cwd:temp,windowsHide:true,encoding:'utf8',timeout:120000})
  if(p.error)throw p.error
  assert.equal(p.status,success?0:1,p.stderr||p.stdout?.slice(0,200))
  return p.stdout.trim()
}
try {
  assert.equal(JSON.parse(run(['--find','copy link','--json']))[0].id,checkId)
  assert(run(['--find','FAQ','--event','toggle']).includes('show-faq-minus'))
  run(['--track','../source'],false)
  run(['--track',Object.values(catalog().type)[0][0].id],false)
  run(['--event','toggle'],false)
  run(['--find','faq','--component','disclose'],false)
  run(['--track',checkId,'--json'],false)
  assert.deepEqual(readdirSync(temp),[])
  const file=run(['--track','show-faq-minus'])
  assert.equal(file,'.taste-skill/motion/show-faq-minus.mjs')
  assert.equal(readFileSync(join(temp,file.replace(/\.mjs$/,'.d.mts')),'utf8'),read('timeline.d.mts')+'\n'+read('mount.d.mts'))
  const {mount,recipe}=await import(pathToFileURL(join(temp,file)))
  assert.equal(recipe.id,'show-faq-minus')
  const track=all.find(t=>t.id===recipe.id)
  assert.equal(readFileSync(join(temp,file),'utf8'),trackSource(track,runtime,adapter))
  let calls=0,cancels=0
  const fake=()=>({animate(){calls++;return {pause(){},play(){},cancel(){cancels++}}}})
  const nodes=Array.from({length:3},fake)
  const lookup=Object.keys(recipe.actors).map(k=>'[data-motion="'+k+'"]')
  const root={querySelectorAll:s=>[nodes[lookup.indexOf(s)]]}
  assert.equal(mount(null),null)
  assert.equal(mount({querySelectorAll:()=>[]}),null)
  assert.equal(mount({querySelectorAll:()=>[fake(),fake()]}),null)
  assert.equal(mount({querySelectorAll:()=>[nodes[0]]}),null)
  assert.equal(mount({querySelectorAll:()=>[{}]}),null)
  assert.equal(calls,0)
  const one=mount(root,{initial:1})
  assert(one)
  one.play(false)
  const two=mount(root)
  assert(two)
  assert.equal(calls,6)
  assert.equal(cancels,3)
  one.destroy()
  two.seek(.4);two.play(true)
  two.destroy();two.destroy()
  assert.equal(cancels,6)
  assert.equal(run(['--track','show-faq-minus']),'.taste-skill/motion-2/show-faq-minus.mjs')
} finally {rmSync(temp,{recursive:true,force:true})}
console.log('Motion search, no-write behavior, standalone mount, missing actors, replacement and teardown OK')
