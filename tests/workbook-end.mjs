// node tests/workbook-end.mjs
import assert from 'node:assert/strict'
import { readBrief } from '../skills/taste-skill/assets/workbook/brief.mjs'
import { catalog } from '../skills/taste-skill/assets/workbook/catalog.mjs'
import { fitBlock } from '../skills/taste-skill/assets/workbook/cut.mjs'
import { sequence } from '../skills/taste-skill/assets/workbook/sequence.mjs'
import { blueprint } from '../skills/taste-skill/assets/workbook/guide.mjs'
import { plan } from '../skills/taste-skill/assets/workbook/plan.mjs'

const task={reader:'Shop owner',offer:'Open orders',proof:'Filter orders by date',action:'Download orders',
  title:'Order report', media:'ui',views:1,brand:true,motion:'still'}
const outcomes=[
  ['software','Export visible report after changing the filter','ui',1,/d/],
  ['product','Compare front and reverse of the print','work',2,/n/],
  ['portfolio','Full page credits for the last frame','work',1,/m/],
  ['place','Review two rooms before the booking','photo',2,/n/],
  ['site','Check the opening hours and dates in the schedule','data',1,/[dt]/],
  ['site','Subscribe to the newsletter','type',0,/f/],
  ['site','Write to the author','type',0,/i|a/],
  ['portfolio','Show the four final prints','work',4,/q/],
  ['site','Show the last three shots','film',3,/o/],
  ['product','Inspect a final prototype','model',1,/d/]
]
for(const [kind,goal,source,views,relevant]of outcomes){
  const job=readBrief(kind,{...task,sections:[['end',goal,source,views]],carry:['<private>',0,1]})
  assert.equal(job.parts.length,2)
  assert.equal(sequence(job)[1].phase,'result')
  for(let seed=0;seed<25;seed++){
    const sel=plan(job,{seed})
    const row=sel.entries.at(-1), built=blueprint(job,sel)
    assert.equal(row.role,'end')
    assert.match(row.order,relevant,goal+' '+row.layoutId+' '+row.order)
    assert.equal(built.html.match(/<footer /g)?.length,1)
    assert.match(built.html,/<footer class="wb-region" data-journey="result"/)
    assert.doesNotMatch(built.html+built.css,/<private>/)
    assert.deepEqual(plan(job,{replay:sel.ticket}),sel)
    if(!views)assert.doesNotMatch(row.order,/[dmnoq]/)
    if(views>1)assert.equal(row.order.match(/[mnoq]/g)?.length,views)
  }
}
const solo=readBrief('site',{...task,sections:[['end','Email me']]})
assert.equal(solo.parts.at(-1).views,0)
const plain=readBrief('site',task)
assert.equal(plain.parts.at(-1).role,'end')
assert(!plain.parts.at(-1).finish)
for(const action of ['Download orders','Subscribe to the newsletter','Try the report','Contact form','Compare prices']){
  const job=readBrief('site',{...task,action})
  for(let seed=1;seed<=8;seed++){
    const sel=plan(job,{seed})
    const row=sel.entries.at(-1), built=blueprint(job,sel)
    assert.doesNotMatch(row.order,/[fctrd]/)
    assert.equal(built.response.split(action).length,2)
    assert.equal(row.goal,'Existing routes and credits')
    assert.doesNotMatch(built.html.split('<footer')[1],/<h2 |wb-control|button|group related copy/)
    assert.deepEqual(plan(job,{replay:sel.ticket}),sel)
  }
}
assert.throws(()=>readBrief('site',{...task,sections:[['end','Contact'],['feature','Lost']]}))
assert.throws(()=>readBrief('dashboard',{...task,sections:[['end','Contact']]}))
assert.throws(()=>readBrief('site',{...task,carry:['selection',0,1]}))
assert.equal(readBrief('dashboard',task).parts.length,1)
const all=catalog().layouts.end
const examples=all.filter(row=>['end-imprint','end-branch-hours','end-borrowed-work'].includes(row.id))
assert.equal(examples.length,3)
for(const row of examples){
  const end={role:'end',finish:true,goal:'List credits and sources, opening hours, event dates and the schedule',source:row.media[0],views:row.pictures||0}
  const choice=fitBlock(row,end,task)
  assert(choice?.order.includes('l'),row.id)
}
console.log('Public endings, data, visits, working results, credits, replay and short briefs OK')
