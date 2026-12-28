// node tests/workbook-scenes.mjs
// Verify isolation of a plan, its preview and the structural workbook.
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
const source=fileURLToPath(new URL('../skills/taste-skill/',import.meta.url))
const dir=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'book-plans-'))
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
  const brief={offer:'Exhibit an archive of relief prints',reader:'Printmakers',action:'View the selected print',title:'Relief in color',proof:'Inspect the paper surface and compare two impressions',media:'work',views:8,motion:'showcase',
    sections:[['gallery','View the impressions in order','work',4],['action','Make a studio appointment','type',0]]}
  writeFileSync(join(dir,'task.json'),JSON.stringify(brief))
  const preview=JSON.parse(run(['portfolio','task.json','--seed','14','--json']))
  assert(!('designs' in preview))
  assert.deepEqual(preview.pieces,[])
  assert.doesNotMatch(preview.response,/designs\.mjs|--component\b/)
  assert.doesNotMatch(preview.response,/--scene\b|WithResult|Example\.tsx/)
  assert.deepEqual(readdirSync(dir),['task.json'])
  run(['portfolio','task.json','--seed','14'])
  const project=join(dir,'.taste-skill','workbook')
  assert(existsSync(join(project,'plan.txt')))
  assert(!existsSync(join(project,'media')))
  assert.deepEqual(readdirSync(dir).sort(),['.taste-skill','task.json'])
  const html=readFileSync(join(dir,run(['--library'])),'utf8')
  assert(!html.includes('value="live"'))
  assert(!html.includes('--component '))
  assert(html.includes('show-faq-minus'))
  assert(!existsSync(join(dir,'.taste-skill','library','examples')))
} finally {rmSync(dir,{recursive:true,force:true})}
console.log('Workbook preview, export boundaries and structural library OK')
