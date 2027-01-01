// Check the documentation sample as a trusted local file with a simulated failed write.
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { runCheck } from './run-check.mjs'

const skill=fileURLToPath(new URL('../skills/taste-skill/',import.meta.url))
const lib=join(skill,'assets/workbook/basket')
const dir=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-basket-'))
try {
  for(const name of ['basket.css','basket.mjs'])copyFileSync(join(lib,name),join(dir,name))
  const script=readFileSync(join(lib,'README.md'),'utf8').replaceAll('\r','').split('\x60\x60\x60js\n')[1].split('\x60\x60\x60')[0]
  writeFileSync(join(dir,'index.html'),'<!doctype html><html lang="en"><title>My selection</title>'+
    '<meta name="viewport" content="width=device-width, initial-scale=1">'+
    '<link rel="stylesheet" href="basket.css"><style>body{padding:10px;font:16px Arial;max-width:530px}#add{padding:14px}</style>'+
    '<button type="button" id="add">Add mug</button> <span id="bag-count"></span><div id="bag-body"></div>'+
    '<script type="module">'+script+'</script></html>')
  const retry=[
    ['tap','#add'],['tap','.wb-basket-save'],['see','.wb-basket-message','Saved on this device'],
    ['tap','.wb-basket-more'],['see','.wb-basket-sum','4,800'],['storage','full'],
    ['tap','.wb-basket-save'],['see','.wb-basket-message','Could not save'],['see','.wb-basket-count','2'],
    ['storage','restore'],['tap','.wb-basket-save'],['reopen'],['see','.wb-basket-count','2'],
    ['see','.wb-basket-variant','Small, ash'],['see','#bag-count','2']
  ]
  const deny=[
    ['storage','blocked'],['tap','#add'],['tap','.wb-basket-save'],
    ['see','.wb-basket-message','Could not save'],['tap','.wb-basket-remove'],
    ['see','.wb-basket-empty'],['tap','.wb-basket-undo'],['see','.wb-basket-count','1'],
    ['storage','restore'],['tap','.wb-basket-save'],['reopen'],['see','.wb-basket-sum','2,400']
  ]
  const fresh=[
    ['tap','#add'],['tap','.wb-basket-save'],['tap','.wb-basket-remove'],['tap','.wb-basket-save'],
    ['see','.wb-basket-message','Saved list removed'],['reopen'],['see','.wb-basket-empty']
  ]
  const tests=[retry,deny,fresh]
  const task=tests.flatMap((rows,i)=>{
    const name='flow-'+i+'.json'
    writeFileSync(join(dir,name),JSON.stringify(rows))
    return ['--task',name]
  })
  const run=await runCheck([join(skill,'scripts/look.mjs'),'index.html','--quick','--json',...task],dir,165000)
  if(run.status!==0) {
    console.error(run.stderr)
    try {console.error(JSON.parse(run.stdout).views.map(v=>v.findings).flat().filter(f=>f.level==='fix').slice(0,5))}catch{}
  }
  assert.equal(run.status,0)
  const {views}=JSON.parse(run.stdout)
  assert.deepEqual(views.map(t=>t.width),[1440,390])
  for(const {tasks} of views) assert.deepEqual(tasks.map(t=>t.completed), tests.map(t=>t.length))
  console.log('PASS basket guide in six local visits, including a failed overwrite, recovery and removal')
} finally {
  rmSync(dir,{recursive:true,force:true,maxRetries:5,retryDelay:200})
}
