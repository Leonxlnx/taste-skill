// node tests/workbook-openings.mjs
import assert from 'node:assert/strict'
import {readBrief} from '../skills/taste-skill/assets/workbook/brief.mjs'
import {relationship,openings,openingWeight,stageCSS} from '../skills/taste-skill/assets/workbook/opening.mjs'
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
const wall={goal:'View the prints',source:'work',views:4}
const page={title:'Edition of four'}
const cover=openings(options,wall,page).find(t=>t.reading==='contact')
assert(cover)
assert.equal(cover.order,'imno')
assert(!cover.paired)
assert.equal(relationship(cover),'contact')
assert.equal((template(cover,'title').match(/<figure/g)||[]).length,3)
assert(stageCSS(cover).includes('--wb-focus-point'))
assert(layoutCSS([cover]).includes('"m m m m m m n n"'))
for(const change of [{source:'ui'},{source:'data'},{source:'film'},{views:2},{views:1}]){
  assert(!openings(options,{...wall,...change},page).some(t=>t.reading==='contact'))
}
assert(!openings(options,wall,{title:'long '.repeat(15)}).some(t=>t.reading==='contact'))
const flank={reading:'around'}
assert(openingWeight(flank,wall)<openingWeight(cover,wall))
for(const goal of ['View the original resolution','Reuse the original charge','See the old price','Open a version','Book two days']){
  assert(openingWeight(flank,{...wall,views:2,goal})<.3,goal)
}
assert.equal(openingWeight(flank,{...wall,views:2,goal:'Original and revision'}),1)
assert.equal(openingWeight(flank,{...wall,views:2,goal:'Compare both prints'}),1)
assert.equal(openingWeight(flank,{...wall,views:2,goal:'Zwei Ansichten vergleichen'}),1)
const brochure=readBrief('site',{...page,offer:'Prints from a gallery',reader:'Collectors',proof:'Look at these four engravings',action:'Zoom in',media:'work',views:4})
let edition
for(let seed=0;seed<64&&!edition;seed++){
  const result=plan(brochure,{seed})
  if(result.entries[0].reading==='contact')edition=result
}
assert(edition)
assert.deepEqual(plan(brochure,{replay:edition.ticket}),edition)
const spread=blueprint(brochure,edition)
assert.match(spread.html,/data-opening="contact"/)
assert.match(spread.css,/object-fit: var\(--wb-fit, cover\)/)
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
