// node tests/workbook-sections.mjs
// Test a real decision and the same decision without media. Neither path
// may borrow a feature or an illustration from an unrelated section.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {catalog} from '../skills/taste-skill/assets/workbook/catalog.mjs'
import {sectionNames,section} from '../skills/taste-skill/assets/workbook/sections.mjs'
import {readBrief} from '../skills/taste-skill/assets/workbook/brief.mjs'
import {plan} from '../skills/taste-skill/assets/workbook/plan.mjs'
import {blueprint} from '../skills/taste-skill/assets/workbook/guide.mjs'
const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/workbook.mjs',import.meta.url))
const run=(...args)=>spawnSync(process.execPath,[cli,'--roles',...args],{encoding:'utf8',windowsHide:true,timeout:120000})
const listed=run('--json')
assert.equal(listed.status,0,listed.stderr)
const manifest=JSON.parse(listed.stdout)
assert.equal(manifest.length,Object.keys(catalog().layouts).length)
assert.equal(new Set(manifest.map(r=>r.role)).size,manifest.length)
assert.equal(manifest.find(r=>r.role==='feature').layouts,100)
assert(manifest.every(r=>r.layouts>=50&&r.title))
assert.equal(run('--json','--library').status,1)
assert.equal(run('product').status,1)
const jobs={
  testimonial:["Read a collection of verified customer reviews","type"],
  integration:["Browse the list of supported integrations","ui"],
  compare:["Compare two alternatives on features and cost","type"],
  demo:["Test a working preview and compare two revisions","ui"],
  usecase:["Choose work examples by industry","ui"],
  story:["Read the story of the studio from its archive","photo"],
  casework:["Browse finished projects with their outcomes","work"],
  metrics:["Compare results in the metrics report","data"],
  customers:["Browse a collection of verified partner marks","type"],
  contact:["Contact the studio to ask about dates","type"],
  resource:["Find a guide in the list of articles","type"],
  service:["Choose a service from the available options","type"],
  collection:["Browse the collection and compare products","photo"],
  configurator:["Choose a size and see the price change","photo"],
  event:["Find dates and prices in the weekly schedule","type"],
  trust:["Check the list of available privacy controls","type"],
  newsletter:["Subscribe to the newsletter by email","type"],
  careers:["Find open jobs by city","type"],
  roadmap:["Read the latest product updates","type"],
  booking:["Choose dates and check availability and the total","type"],
}
const task={reader:'A new visitor',offer:'Open workshops',proof:'Look through the schedule',action:'Visit',media:'type',views:0,brand:true,motion:'still'}
for(const role of ['constructor','__proto__','toString','../pricing',' Contact ']){
  assert.equal(section(role),null)
  assert.throws(()=>readBrief('site',{...task,sections:[[role,'Open the item']]}))
}
let checked=0
const weak=[]
for(const role of sectionNames){
  const [goal,source]=jobs[role]
  const family=catalog().layouts[role]
  assert.equal(family.length,manifest.find(r=>r.role===role).layouts)
  const ids=new Set(family.map(r=>r.id))
  const atPhone=new Set(),atDesktop=new Set()
  for(const material of new Set([source,'type'])){
    const count=material==='type'?0:material==='photo'||material==='work'?3:1
    const site=readBrief('site',{...task,sections:[[role,goal,material,count]]})
    for(let seed=0;seed<16;seed++){
      const draw=plan(site,{seed})
      const row=draw.entries[1]
      assert.equal(row.role,role)
      if(!ids.has(row.layoutId)){weak.push(role+' missing a matching layout for '+material);break}
      assert([...row.order].filter(k=>'mnoqd'.includes(k)).length<=count,row.layoutId)
      assert([...row.order].some(k=>section(role).pieces.includes(k)),row.layoutId)
      if(material===source){atPhone.add(row.phone);atDesktop.add(row.shape)}
      if(!seed){
        const {html,response}=blueprint(site,draw)
        assert(response.includes(section(role).tip))
        assert(html.includes('data-grid="'+row.id+'"'))
        assert.deepEqual(plan(site,{replay:draw.ticket}),draw)
      }
      checked++
    }
  }
  if(atDesktop.size<3||atPhone.size<2)weak.push(role+' has '+atDesktop.size+' layouts and '+atPhone.size+' phone orders')
}
assert.deepEqual(weak,[])
console.log('Verified',sectionNames.length,'specialized sections and',checked,'material fits')
