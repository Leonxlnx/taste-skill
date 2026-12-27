// node tests/workbook-specimen.mjs
import assert from 'node:assert/strict'
import {specimen} from '../skills/taste-skill/assets/workbook/specimen.mjs'
import {readBrief} from '../skills/taste-skill/assets/workbook/brief.mjs'
import {blueprint} from '../skills/taste-skill/assets/workbook/guide.mjs'
import {plan} from '../skills/taste-skill/assets/workbook/plan.mjs'

const examples=[
  ['The booking button remains active on a sold-out date.',12],
  ['Zeige einen ausverkauften Termin.',12],
  ['Offer an event that is fully booked.',12],
  ['Try booking concert tickets.',12],
  ['Retry a failed payment without charging twice.',6],
  ['Bei einem zweiten Versuch eine doppelte Abbuchung vermeiden.',6],
  ['A repeated webhook must never cause a duplicate charge.',6],
  ['A question with conflicting sources.',6],
  ['Welche Quellen belegen die Antwort?',6],
  ['Two documents support the same claim.',6],
  ['Fix a mobile view with a clipped label.',6],
  ['Change the viewport until the layout breaks.',6],
  ['A review of a new feature.',0],
  ['Inspect a delivered package.',0],
  ['Read the supplied editions and explain the evidence.',0],
  ['Compare a date on a supplied ticket with the sold-out date.',0],
  ['A ticket to investigate an incident.',0],
  ['Tickets are available.',0],
  ['How to make a responsive preview.',0],
  ['Compare service attempts with different end times.',0],
  ['A retry policy that prevents double billing.',0],
  ['Compare hotel bookings.',0],
  ['Document the viewport.',0],
  ['Two conflicting sources for the sold-out event.',0]
]
for(const [goal,count]of examples){
  const b={kind:'software',offer:'Tools',parts:[{source:'ui',views:1,goal}]}
  const picked=new Set()
  for(let seed=1;seed<256;seed++){
    const a=specimen(b,seed)
    assert.equal(a,specimen(b,seed))
    if(a){
      assert(!a.includes(goal))
      assert(a.length<335)
      picked.add(a)
    }
  }
  assert.equal(picked.size,count,goal)
  for(const override of [{kind:'site'},{kind:'product'},{kind:'portfolio'},{kind:'dashboard'},{brand:true},{swatch:'#ffffff'},{offer:'An existing design'},{parts:[]},{parts:[{source:'ui',views:0,goal}]},{parts:[{source:'photo',views:1,goal}]}])
    assert.equal(specimen({...b,...override},42),undefined)
  const actual=readBrief('software',{offer:'Review an example change',reader:'Engineers',action:'Review',proof:goal,media:'ui',views:1})
  const selection=plan(actual,{seed:319}),{response,html}=blueprint(actual,selection)
  if(count){
    assert(response.includes(specimen(actual,selection.seed)))
    assert(!html.includes('If inventing the subject'))
    assert(!response.includes('When inventing a sample'))
  }else assert(!response.includes('If inventing the subject'))
}
console.log('In-context example drawings, exclusions, replay, privacy and book integration OK for',examples.length,'cases')
