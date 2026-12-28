// node tests/workbook-evidence.mjs
import assert from 'node:assert/strict'
import { evidence, firstRead } from '../skills/taste-skill/assets/workbook/evidence.mjs'
import { readBrief } from '../skills/taste-skill/assets/workbook/brief.mjs'
import { blueprint } from '../skills/taste-skill/assets/workbook/guide.mjs'
import { plan } from '../skills/taste-skill/assets/workbook/plan.mjs'

const examples=[
  ['sync','site','film','A robotics lab building world models','Compare two runs on the same route'],
  ['claim','software','ui','Browser for research','Verify the answer against sources across open tabs'],
  ['tabs','software','ui','A browser','Move a document between tabs'],
  [null,'site','film','An AI lab building world models','See the world model demo'],
  ['geometry','software','model','A 3D scan editor','Check how an occluded edge is reconstructed',1],
  ['geometry','site','work','Photogrammetry research','Inspect the recovered mesh beside the input'],
  ['geometry','software','ui','3D aus Fotos','Abweichungen der Geometrie erkennen'],
  ['sync','site','film','World model experiments','Compare weather on the same route'],
  ['sync','software','photo','Video editor','Synchronize the two takes'],
  ['sync','site','work','Ein Weltmodell','Die gleiche Szene bei Regen zeigen'],
  ['clearance','product','photo','A pendant lamp','Check clearance over the table',1],
  ['clearance','product','model','Modular sofas','See which pieces fit through a doorway'],
  ['clearance','product','work','Leuchten aus Glas','Die Deckenhöhe für eine Leuchte messen'],
  ['tabs','software','ui','Browser for research','Compare prices across open tabs',1],
  ['tabs','software','work','Browserassistent','Zwischen zwei Webseiten wechseln'],
  [null,'software','ui','An in-browser text editor','Change the text on a slide'],
  [null,'software','ui','Project manager','Group tabs by client'],
  [null,'software','data','Browser statistics','Compare tabs by memory'],
  [null,'software','model','3D type designer','See initials in a rotating cube'],
  [null,'site','work','Film screenings','Compare the same frame',1],
  [null,'place','photo','A gallery of chairs','Check doorway clearance'],
  [null,'product','photo','Lamp oil','Read the shipping information'],
  [null,'software','film','Research search','Synchronize sources'],
  [null,'site','photo','The video lab','See the next public screening'],
  ['teach','site','photo','Two-day bookbinding course in York','Show how tension changes the curve of the spine'],
  ['teach','place','work','An evening course','See where the ink crosses the paper grain'],
  ['teach','site','film','A practical lesson on glazing','Apply a second coat to a tile'],
  ['teach','site','photo','Kurs im Holzbau','Eine Fuge am Beispiel erkennen'],
  ['teach','site','photo','An architecture photography workshop','Compare two exposures of the same view'],
  ['teach','place','work','Weekend printmaking workshops','Follow a print on paper'],
  ['teach','site','film','Fotografie-Workshop am Wasser','Schnitt an einer Welle vergleichen'],
  [null,'place','photo','A workshop visit','See the wood shop'],
  [null,'site','photo','Local photography workshopper','Scale the picture'],
  ['exhibition','site','work','An exhibition of street photography','Enlarge the shop lettering in the background'],
  ['exhibition','site','work','The depot shows twelve large prints','Show the texture of the original paper'],
  ['exhibition','place','photo','Ausstellung im Hafenspeicher','Den Druck vergrößern'],
  ['protect','software','ui','Assign shifts','Keep the night shift and leave out Saturday'],
  ['protect','software','ui','Local annotations','Add notes without changing the original'],
  ['protect','software','data','Planen','Ändere die Dauer und der Betrag bleibt gleich'],
  ['claim','software','ui','The planning office','Verify a proposed date using two documents and cite the source'],
  ['claim','site','work','Our weekly newspaper','Check whether both editions support the headline'],
  ['claim','software','data','Lesen','Antworten mit den Quellen prüfen'],
  ['commission','portfolio','photo','Camera work','Choose shots for an enquiry'],
  ['commission','portfolio','film','Animationsstudio','Zwei Referenzen zur Anfrage hinzufügen'],
  [null,'site','photo','Three-course meal by the river','Inspect our menu'],
  [null,'place','photo','Workshop for motorcycle repairs','Compare before and after'],
  [null,'place','photo','An airport hotel with a free shuttle to the museum','Inspect the suite'],
  [null,'site','photo','A field school','No pictures are available',0],
  [null,'portfolio','photo','Portraits','Choose a picture for an enquiry',1],
  [null,'site','work','A course of medication','Compare costs'],
  [null,'place','photo','A theatre','Inspect an exhibition hall'],
  [null,'site','work','An exhibition','See opening hours and prices'],
  [null,'product','photo','Gallery lighting','See the museum lighting in detail'],
  [null,'software','ui','A counter','Record the same thing twice'],
  [null,'software','data','Renew a subscription','Keep an eye on billing'],
  [null,'software','data','A directory','Reorder documents'],
  [null,'site','work','An agency','View contact details for the commission'],
  [null,'software','type','A reading list','Open the document to verify an answer',0]
]
for(const [match,kind,source,offer,goal,views=2]of examples){
  const brief={kind,offer,reader:'Website visitors',action:'Explore',parts:[{source,views,goal}]}
  const choice=evidence(brief)
  assert.equal(choice?.name??null,match,offer+' / '+goal)
  assert.equal(evidence({...brief,kind:'dashboard'}),undefined)
  if(choice){
    // Website copy is supplied only by the author. Selection notes may not
    // echo an offer, repeat it as an instruction or generate UI attributes.
    const real=readBrief(kind,{offer,reader:'Visitors',action:'Explore',proof:goal,media:source,views})
    const selection=plan(real,{seed:319}),{response,html}=blueprint(real,selection)
    assert(response.includes(choice.first)&&response.includes(choice.more))
    assert(!html.includes(choice.first))
    assert(!html.includes(offer))
    assert.deepEqual(plan(real,{replay:selection.ticket}),selection)
  }
}
assert.equal(evidence({kind:'site',parts:[]}),undefined)
const request={kind:'software',parts:[{views:1}]}
for(const reading of ['below','dock','across'])
  assert.match(firstRead(request,{source:'ui',reading}),/laptop height/)
assert.match(firstRead(request,{source:'data',reading:'edit'}),/sample brand/)
assert.match(firstRead({...request,kind:'portfolio'},{source:'photo',reading:'contact'}),/crop/)
assert.equal(firstRead(request,{source:'type',reading:'words'}),undefined)
assert.equal(firstRead({...request,kind:'dashboard'},{source:'ui',reading:'below'}),undefined)
assert.equal(firstRead({...request,parts:[{views:0}]},{source:'work',reading:'below'}),undefined)
const demo=readBrief('software',{offer:'A tool to edit schedules',reader:'Editors',action:'Edit the time',proof:'Change a listing',media:'ui',views:1})
const deal=plan(demo,{seed:319}),test=firstRead(demo,deal.entries[0])
const preview=blueprint(demo,deal)
assert(test&&preview.response.includes(test))
assert(!preview.html.includes(test)&&!preview.otherCover?.includes(test))
console.log('Opening evidence, follow-through and replay OK for',examples.length,'briefs')
