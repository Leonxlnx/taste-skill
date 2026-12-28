// node tests/workbook-results.mjs
import assert from 'node:assert/strict'
import {readBrief} from '../skills/taste-skill/assets/workbook/brief.mjs'
import {sequence} from '../skills/taste-skill/assets/workbook/sequence.mjs'
import {resultNote} from '../skills/taste-skill/assets/workbook/closing.mjs'
import {plan} from '../skills/taste-skill/assets/workbook/plan.mjs'
import {blueprint} from '../skills/taste-skill/assets/workbook/guide.mjs'

const task={reader:'Buyer',offer:'Buy prints',proof:'Choose a size',title:'Original prints',action:'Place an order',media:'work',views:1,brand:true,motion:'still'}
const cases=[
  ['contact','type',/chosen work/],['booking','ui',/editable details/],
  ['configurator','work',/distinguishing/],['pricing','type',/rate, units.*calculation/],
  ['action','type',/commits/],['visit','type',/date/],['event','data',/date/],
  ['resource','type',/exact source/],['metrics','type',/contributing/],
  ['compare','ui',/current choice/],['demo','ui',/actual result/],
  ['gallery','work',/exact subject/],['feature','data',/unaffected/]
]
for(const [role,media,check]of cases){
 const job=readBrief('site',{...task,carry:['<chosen>',0,1,2],sections:[
   ['process','Make the print'],[role,'Use it',media],['people','Who made it?']
 ]})
 const path=sequence(job)
 assert.match(path[2].note,check)
 assert.equal(path[2].phase,'result')
 for(const i of [0,1,3,4])assert.equal(resultNote(job,i),'')
 assert.equal(path[3],undefined)
 const build=blueprint(job,plan(job,{seed:12}))
 assert.match(build.response,check)
 assert.equal(build.html.match(/data-journey="result"/g).length,1)
 assert.doesNotMatch(build.html+build.css,/<chosen>/)
}
const book=readBrief('site',{...task,media:'ui',carry:['date',0,1],sections:[['booking','Reserve it']]})
assert.match(resultNote(book,1),/without retyping/)
for(const role of ['end','help','faq','trust','newsletter','careers']) {
  const job=readBrief('site',{...task,carry:['fabric',0,1],sections:[[role,'The chosen swatch']]})
  assert.equal(resultNote(job,1),'')
}
assert.equal(resultNote(readBrief('site',task),1),'')
const desk=readBrief('dashboard',{...task,media:'ui',carry:['trial',0,1],sections:[['workspace','Approve']]})
assert.equal(resultNote(desk,1),'')
// A visual reference can travel with the request without becoming a charge.
const course=readBrief('place',{...task,media:'photo',views:3,offer:'Tuition is €360 per person',
  carry:['<private frame>',0,1],sections:[['pricing','Check tuition and the chosen crop','photo',1],
    ['contact','Review a local application']]})
const source=readBrief('site',{...task,views:2,sections:[['resource','Keep the specific record','ui',1]]})
for(const [job,expected] of [[course,/chosen photograph.*review on line 3/],[source,/exact item.*line 2.*work.*source/]]){
  let pictured=0
  for(let seed=0;seed<12;seed++){
    const draw=plan(job,{seed}),build=blueprint(job,draw)
    if(job===course){
      assert.match(build.response,/only billable quantities.*reference.*fee unchanged/)
      assert.doesNotMatch(build.response,/second choice affects the total/)
    }
    assert.doesNotMatch(build.html+build.css,/private frame|Back to top/)
    if(!draw.entries.at(-1).order.includes('m'))continue
    pictured++
    assert.match(build.response,expected)
    assert.match(build.html,expected)
    assert.match(build.html,/<footer [\s\S]*<figure data-slot="m"/)
  }
  assert(pictured)
}
const copy=readBrief('site',{...task,carry:['selection',0,1],sections:[['end','Copy the draft','ui',1]]})
const built=blueprint(copy,plan(copy,{seed:7}))
assert.match(built.html,/Finish plan line 2 before utility links/)
assert.equal(built.html.match(/data-journey="result"/g).length,1)
assert.match(sequence(readBrief('product',{...task,carry:['quantity',0,1,2],sections:[
  ['pricing','Price the requested quantity'],['action','Confirm the order']]}))[1].note,/billable quantities/)
console.log('Result guidance follows the last authored decision, including earlier results and quiet footers')
