// node tests/workbook-openings.mjs
import assert from 'node:assert/strict'
import {readBrief} from '../skills/taste-skill/assets/workbook/brief.mjs'
import {relationship,openings} from '../skills/taste-skill/assets/workbook/opening.mjs'
import {template,layoutCSS} from '../skills/taste-skill/assets/workbook/grid.mjs'
import {plan} from '../skills/taste-skill/assets/workbook/plan.mjs'
import {trace} from '../skills/taste-skill/assets/workbook/record.mjs'
import {blueprint} from '../skills/taste-skill/assets/workbook/guide.mjs'

const options=['i/m','m/i','d/i','iii/mmn','dd/hi','imm','mmi','i'].map((wide,i)=>({
  id:'open-'+i,layoutId:'open-'+i,wide,phone:wide,back:i===7?'m':undefined,
  paired:i===5||i===6,order:[...new Set(wide.replaceAll('/',''))].join(''),rank:1
}))
const work={source:'ui',goal:'Choose a revision',views:1}
const only=openings([options[0]],{...work,source:'photo'},{title:'A garden at noon'})
assert.equal(new Set(only.map(relationship)).size,1)
assert.deepEqual(options.map(relationship),['stack','stack','stack','stack','stack','split','split','field'])
const operational=openings([...options,{...options[0],order:'icd',wide:'i/c/d',phone:'i/c/d'}],work,{title:'See revisions'})
for(const reading of ['nest','edit']){
  const row=operational.find(t=>t.reading===reading)
  assert(row)
  assert.equal(relationship(row),'work')
  assert.equal(row.paired,false)
  const html=template(row,'title',['    <p>Inline condition</p>'])
  assert.match(html,/data-slot="d" class="wb-work"[^]*class="wb-task"[^]*<h1[^]*<\/h1>[^]*<\/div>[^]*Inline condition/)
  assert.equal((html.match(/<h1/g)||[]).length,1)
  assert.equal((html.match(/data-slot="c"/g)||[]).length,Number(reading==='edit'))
  assert(!html.includes('group related copy or action here'))
  assert(layoutCSS([row]).includes(row.id))
  assert(!template(row,'chapter').includes('wb-task'))
}
const term='A short project draft'
const brief=readBrief('software',{offer:'A writer for the browser',reader:'Writers',title:term,
  proof:'Choose a revision and edit the selected line',media:'ui',views:1,action:'Try a draft'})
const recent=[],outcomes=[]
for(let seed=10;seed<34;seed++){
  const result=plan(brief,{seed,recent}),head=result.entries[0]
  assert.equal(relationship(head),head.relationship)
  if(head.relationship==='work'){
    const page=blueprint(brief,result)
    assert(page.html.includes('class="wb-task"')&&page.css.includes(' > .wb-work'))
    assert(page.proof.fit.px<=672)
  }
  assert.deepEqual(plan(brief,{seed:928,replay:result.ticket}),result)
  outcomes.push(head.relationship)
  recent.push(trace(result.entries,result.type))
}
assert(outcomes.includes('work'))
assert(outcomes.includes('stack'))
assert(outcomes.every((t,i)=>!i||outcomes[i-1]!==t),outcomes.join('/'))
for(const media of ['photo','work','film']){
  const page=readBrief('site',{offer:'Behind the camera',reader:'Visitors',proof:'Choose the opening photograph',
    action:'See the images',media,views:1})
  for(let seed=0;seed<8;seed++)assert.notEqual(plan(page,{seed}).entries[0].relationship,'work')
}
console.log('Real opening groups, one vote per geometry, repetition, replay and honest materials OK')
