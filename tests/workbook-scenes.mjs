// node tests/workbook-scenes.mjs
// Test optional layout hints and the boundary between planning and source export.
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { recommendDesigns } from '../skills/taste-skill/assets/designs/recommend.mjs'
import { readDesigns } from '../skills/taste-skill/assets/designs/library.mjs'

const source=fileURLToPath(new URL('../skills/taste-skill/',import.meta.url))
const {items}=readDesigns()
const named=new Map(items.map(item=>[item.id,item]))
const cases=[
  ['half-turn','Browse four posters in a 3D carousel','work',4],
  ['half-turn','Plakate im Karussell drehen','photo',4],
  ['gyre-of-posters','Bilder im Kreis als 3D Galerie','photo',3],
  ['proof-table','Compare all the covers together on a tilted grid','work',4],
  ['paper-updraft','Send a trail of cards out from the pointer','photo',3],
  ['sea-of-questions','Surround a question with small photos','photo',3],
  ['longest-day-june','Set the large headline behind the photos','work',3],
  ['summer-drift','Scatter family photos across the field','photo',4],
  ['concertina-folio','Fold the pictures into a concertina','work',3],
  ['ruler-index','Open the vertical menu','type',0],
  ['dew-tally','Count the fraction in filled dots','data',1],
  ['fold-paris','Explore the building from a street corner','photo',1],
  ['folio-concertina','Unfold a concertina headline','type',0],
  ['optic-cylinder','Move a lens over the headline','type',0],
  ['sprout-spectrum','Transition between both photos using concentric rings','photo',2],
  ['foliage-register','Animate a nested frame reveal','ui',2]
]
function suggest(goals,motion='normal',kind='site'){
  return recommendDesigns({kind,motion,parts:goals.map(([,goal,source,views])=>({role:'feature',goal,source,views}))})
}
for(const row of cases){
  const [id,goal,source,views]=row
  const hint=suggest([row])[0]
  assert.equal(hint?.id,id,goal)
  assert.equal(hint.kind,named.get(id).kind)
  assert.equal(hint.index,0)
  assert(!hint.layout||named.get(hint.layout)?.parts.includes(id))
  for(const key of hint.parts)assert(named.has(key),key)
  for(const level of ['still','calm'])assert.deepEqual(suggest([row],level),[])
  assert.deepEqual(suggest([row],'normal','dashboard'),[])
  assert.deepEqual(suggest([[id,'Avoid '+goal,source,views]]),[])
  assert.deepEqual(suggest([[id,'Kein '+goal,source,views]]),[])
  assert.deepEqual(suggest([[id,goal,'model',views]]),[])
}
assert.equal(suggest(cases).length,1)
const extras=suggest([cases[0],cases[1],cases[2],cases[3]],'showcase')
assert.deepEqual(extras.map(r=>r.id),['half-turn','gyre-of-posters'])
assert.deepEqual(suggest([['','Browse posters in a carousel','work',1]]),[])
assert.deepEqual(suggest([['','Compare prices on the seating chart','ui',3]]),[])
assert.deepEqual(suggest([['','Draft a poster for the archive','work',4]]),[])
assert.deepEqual(suggest([['','Edit a single line of text','type',0]]),[])

const dir=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'book-designs-'))
function run(tail,ok=true) {
  const cmd=join(source,'scripts/workbook.mjs')
  const result=spawnSync(process.execPath,[cmd,...tail],{cwd:dir,windowsHide:true,encoding:'utf8',timeout:150000})
  if(result.error)throw result.error
  assert.equal(result.status,ok?0:1,result.stderr||result.stdout)
  return result.stdout.trim()
}
try {
  assert.doesNotMatch(run(['--help']),/--scene\b|--scenes\b/)
  for(const args of [['--scenes'],['--scene','gesture'],['--scenes','--find','move tabs'],['--components','--scenes']])run(args,false)
  assert.deepEqual(readdirSync(dir),[])
  const brief={offer:'Exhibit an archive of relief prints',reader:'Printmakers',action:'View the selected print',title:'Relief in color',proof:cases[0][1],media:'work',views:8,motion:'showcase',
    sections:[['gallery','Organize the newest posters on a grid','work',4],['action','Make a studio appointment','type',0]]}
  writeFileSync(join(dir,'task.json'),JSON.stringify(brief))
  const preview=JSON.parse(run(['portfolio','task.json','--seed','14','--json']))
  assert.deepEqual(preview.designs.map(d=>d.id),['half-turn','proof-table'])
  assert.deepEqual(preview.pieces,[])
  assert.match(preview.response,/designs\.mjs --show half-turn/)
  assert.match(preview.response,/radial-proofbook/)
  assert.doesNotMatch(preview.response,/--scene\b|WithResult|Example\.tsx/)
  assert.deepEqual(readdirSync(dir),['task.json'])
  run(['portfolio','task.json','--seed','14'])
  const project=join(dir,'.taste-skill','workbook')
  assert(existsSync(join(project,'plan.txt')))
  assert(!existsSync(join(project,'half-turn')))
  assert(!existsSync(join(project,'media')))
  assert(!existsSync(join(dir,'half-turn')))
  const html=readFileSync(join(dir,run(['--library'])),'utf8')
  assert(!html.includes('value="live"'))
  assert(!html.includes('--component '))
  assert(html.includes('show-faq-minus'))
  assert(!existsSync(join(dir,'.taste-skill','library','examples')))
} finally {rmSync(dir,{recursive:true,force:true})}
console.log('Material checks, restrained suggestions, application opt-out and no unsolicited source export OK')
