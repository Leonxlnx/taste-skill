// node tests/workbook-decisions.mjs
// A list, caption or configuration hint must not replace the thing
// someone came to see. These use the actual planner and page templates.
import assert from 'node:assert/strict'
import {readBrief} from '../skills/taste-skill/assets/workbook/brief.mjs'
import {blueprint} from '../skills/taste-skill/assets/workbook/guide.mjs'
import {plan} from '../skills/taste-skill/assets/workbook/plan.mjs'
import {part} from '../skills/taste-skill/assets/workbook/grid.mjs'
import {sequence} from '../skills/taste-skill/assets/workbook/sequence.mjs'

const task={reader:'Contributor',offer:'Code review',proof:'Inspect a patch',action:'Install',
  media:'ui',views:1,brand:true,motion:'still'}
const site=(sections,other={})=>readBrief('software',{...task,sections,...other})
const tabs=site([
  ['feature','Trace one sentence to the original passage'],
  ['gallery','See three dated photographs','photo',3],
  ['configurator','Decide which tabs to include','ui',3],
  ['compare','Find the claims that disappear','ui',2],
  ['trust','Which questions are still open?','type',0],
  ['resource','Inspect the three references','data',3],
  ['end','Copy the revised answer','ui',1]
],{carry:['Kept tabs',0,1,2,3,4,5,6,7]})
const path=sequence(tabs)
assert.deepEqual(path.flatMap((t,i)=>t.joined?[i]:[]),[4])
assert.equal(path.at(-1).phase,'result')
assert.equal(path.filter(t=>t.phase==='follow').length,6)
const template=blueprint(tabs,plan(tabs,{seed:12}))
assert.equal(template.html.match(/data-journey=/g).length,8)
assert.equal(template.html.match(/wb-follow/g).length,1)
assert.match(template.response,/5\. with 4 +compare/)
assert.doesNotMatch(template.response,/availability and total|[Tt]ake away|Share the preceding frame/)
const steps=site([['feature','Explain the action'],['process','Review the change'],
  ['proof','Read the result'],['story','Find the origin','photo',1],
  ['compare','Compare versions','ui',2]],{carry:['Selection',0,1,2,3,4,5]})
assert.deepEqual(sequence(steps).flatMap((t,i)=>t.joined?[i]:[]),[3])
const tickets=site([['event','Termin wählen'],['booking','Plätze auswählen'],
  ['gallery','Bilder der Bühne','photo',2],['story','Entstehung des Stücks','work',1]],
  {carry:['Termin',0,1,2,3,4]})
assert.deepEqual(sequence(tickets).flatMap((t,i)=>t.joined?[i]:[]),[2])
const compare=site([['demo','Inspect a single edit'],['compare','Compare before and after','ui',2],
  ['configurator','Choose a size and see the price change','photo',1],
  ['casework','Browse finished projects with their outcomes','work',3]])
const photo=site([['gallery','Find a photograph','photo',4],['compare','Compare shadows in two places','photo',2],
  ['compare','Vergleiche die Formen beider Plakate','work',2],['compare','One adjustable view','ui',1]])
const edits=site([['feature','Review changes'],['process','See the build'],
  ['feature','Understand who made the edit'],['proof','Inspect the final patch']])
const art=row=>row.order.match(/[mnoqd]/g)?.length??0
for(let seed=0;seed<20;seed++){
  const c=plan(compare,{seed})
  assert.equal(art(c.entries[2]),2)
  assert(art(c.entries[1])&&art(c.entries[3])&&art(c.entries[4]))
  const stills=plan(photo,{seed})
  assert.equal(art(stills.entries[1])>0,true)
  for(const i of [2,3]){
    assert.equal(art(stills.entries[i]),2)
    assert(!stills.entries[i].back)
  }
  assert.equal(art(stills.entries[4]),1)
  const credit=plan(edits,{seed}).entries[3]
  assert(art(credit))
  if(credit.order.includes('c'))assert(!credit.wide.split('/').some(r=>/[md]/.test(r)&&r.includes('c')&&part(credit,'c')>.35))
  assert.deepEqual(plan(compare,{replay:c.ticket}),c)
}
const help=readBrief('place',{...task,media:'photo',sections:[
  ['help','See the minimum stay before booking'],['help','Find the address'],
  ['contact','Email the host'],['help','Learn when to expect a reply'],['faq','Other questions']
]})
const choice=plan(help,{seed:0}),answer=blueprint(help,choice)
for(const i of [1,2,4])assert.equal(choice.entries[i].order,'p')
assert.equal(answer.html.match(/class="wb-prose wb-detail"/g).length,3)
assert.equal(answer.html.match(/class="wb-region"/g).length,4)
assert(!answer.html.slice(0,answer.html.indexOf('</section>')).includes('wb-detail'))
assert.equal(choice.entries[5].role,'help')
assert(choice.entries[5].order.includes('l'))
assert.deepEqual(plan(help,{replay:choice.ticket}),choice)
const only=site([['help','One line']])
const standalone=blueprint(only,plan(only,{seed:123}))
assert.match(standalone.html,/<footer[\s\S]*wb-detail/)
assert(!standalone.disclosures)
console.log('Connected scenes, two actual views, inline conditions, restrained controls and replay OK')
