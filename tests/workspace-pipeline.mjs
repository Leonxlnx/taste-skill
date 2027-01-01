// node tests/workspace-pipeline.mjs
import assert from 'node:assert/strict'
import {createPipeline} from '../skills/taste-skill/assets/workbook/pipeline/pipeline.mjs'
import {fromRequest} from '../skills/taste-skill/scripts/lib/requests.mjs'
import {readBrief} from '../skills/taste-skill/assets/workbook/brief.mjs'
import {recommend} from '../skills/taste-skill/assets/workbook/bindings.mjs'
import {workspaceFor} from '../skills/taste-skill/scripts/lib/workspace.mjs'

const stages=[
  {id:'a',name:'Contact'},{id:'b',name:'Estimate'},
  {id:'c',name:'Signed',outcome:'won'},{id:'d',name:'Declined',outcome:'lost'}
]
const root={id:'p1',stage:'a',name:'One',account:'Weiß',owner:'Léa',amount:1500,next:'Meet',due:'2028-02-29'}
const data={stages,currency:'EUR',today:'2028-02-29',deals:[
  root,
  {...root,id:'p2',stage:'b',name:'Two',amount:null,due:null,next:null},
  {...root,id:'p3',name:'Three',account:'Åsa',amount:0,due:'2028-03-01'},
  {...root,id:'p4',name:'Four',account:'Kef',amount:410,due:'2028-02-28'},
  {...root,id:'__proto__',name:'Five',amount:935,stage:'c',locked:true},
  {...root,id:'p6',name:'Six',amount:6803,stage:'d'}
]}
const copy=structuredClone(data)
const model=createPipeline(copy)
copy.stages[0].name='Changed'
copy.deals[0].name='Replacement'
const initial=model.snapshot()
assert.equal(initial.columns[0].stage.name,'Contact')
assert.equal(model.inspect('p1').name,'One')
assert.deepEqual(initial.rows.map(r=>r.id),['p4','p1','p2','p3','__proto__','p6'])
assert.deepEqual(initial.open,{count:4,amount:1910,unquoted:1})
assert.equal(model.snapshot('Lea weiSS','due').rows[0].id,'p1')
assert.deepEqual(model.snapshot('','unquoted').rows.map(r=>r.id),['p2'])
assert.deepEqual(model.snapshot('asa').open,{count:1,amount:0,unquoted:0})
assert.equal(model.snapshot('absent').rows.length,0)
assert.throws(()=>{model.inspect('p1').stage='b'})
model.snapshot().rows[0].stage='d'
assert.deepEqual(model.snapshot(),initial)
assert.equal(model.undo(),null)
assert.equal(model.move('p1','a'),null)
assert.throws(()=>model.move('bad','b'),/Unknown/)
assert.throws(()=>model.move('__proto__','a'),/read-only/)
assert.throws(()=>model.move('p2','not a stage'),/Unknown/)
assert.throws(()=>model.move('p1','c','b'),/changed/)
assert.throws(()=>model.snapshot('','all-time'),/filter/)
assert.equal(model.undo(),null)
assert.deepEqual(model.move('p1','c','a'),{id:'p1',from:'a',to:'c'})
assert.throws(()=>model.move('p1','b','a'),/changed/)
assert.equal(model.snapshot('','due').rows.length,1)
assert.equal(model.snapshot('','open').open.amount,410)
assert.deepEqual(model.undo(),{id:'p1',from:'c',to:'a'})
assert.deepEqual(model.snapshot(),initial)
for(const patch of [
  {amount:12.5},{amount:-1},{amount:undefined},{amount:'1000'},
  {amount:Number.MAX_SAFE_INTEGER+1},{currency:'USD'},{due:'2027-02-29'},
  {due:'2028-02-30'},{due:'2028-2-29'},{next:null},{id:' '},{locked:'yes'},
  {owner:''},{name:''},{account:null},{stage:'missing'}
])assert.throws(()=>createPipeline({...data,deals:[{...root,...patch}]}))
for(const options of [
  {today:'invalid'},{currency:'mixed'},{today:'2027-04-31'},
  {deals:[root,root]},{deals:[root,{...root,id:'x',amount:Number.MAX_SAFE_INTEGER}]},
  {stages:[stages[0],stages[0]]},{stages:[]},{stages:[stages[2]]},
  {stages:[{...stages[0],outcome:'pending'}]}
])assert.throws(()=>createPipeline({...data,...options}))
assert.equal(createPipeline({...data,deals:[]}).snapshot().columns.length,4)

// Alternate moves, closing, re-opening and undo under different filters.
// Calculate each total again from separate copies of the original records.
const plan=structuredClone(data.deals)
const back=[]
const ids=plan.filter(x=>!x.locked)
let seed=731
const roll=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
for(let n=0;n<480;n++){
  if(roll(7)<2&&back.length){
    const [row,stage]=back.pop()
    assert.equal(model.undo().id,row.id)
    row.stage=stage
  }else{
    const row=ids[roll(ids.length)]
    const stage=stages[roll(stages.length)].id
    const change=model.move(row.id,stage,row.stage)
    if(stage===row.stage)assert.equal(change,null)
    else {back.push([row,row.stage]);row.stage=stage}
  }
  const filter=['all','open','due','unquoted','unscheduled'][roll(5)]
  const query=roll(3)===0?'Weiß':''
  const state=model.snapshot(query,filter)
  const isOpen=r=>r.stage==='a'||r.stage==='b'
  const visible=plan.filter(r=>(!query||r.account===query)&&(
    filter==='all'||filter==='open'&&isOpen(r)||filter==='due'&&isOpen(r)&&r.due&&r.due<=data.today||
    filter==='unquoted'&&r.amount===null||filter==='unscheduled'&&isOpen(r)&&!r.due
  ))
  const total=rows=>({count:rows.length,amount:rows.reduce((a,r)=>a+Number(r.amount),0),unquoted:rows.filter(r=>r.amount===null).length})
  assert.deepEqual(state.open,total(visible.filter(isOpen)))
  assert.deepEqual(state.rows.map(r=>r.id).sort(),visible.map(r=>r.id).sort())
  assert.equal(state.canUndo,!!back.length)
  for(const {stage,rows,...totals} of state.columns){
    const group=visible.filter(r=>r.stage===stage.id)
    assert.deepEqual(totals,total(group))
    assert.deepEqual(rows.map(r=>r.id).sort(),group.map(r=>r.id).sort())
  }
}
while(model.undo()){}
assert.deepEqual(model.snapshot(),initial)

// Short requests and realistic secondary details must keep the same job.
const requests=[
  ["pipeline","Build a CRM dashboard for our design studio to manage sales opportunities."],
  ["pipeline","Build a CRM for a small creative studio to manage deals and next steps."],
  ["pipeline","Build us a sales pipeline."],
  ["pipeline","A deal board for my agency"],
  ["pipeline","Give our agency a Kanban board for tracking proposals from inquiry to won or lost."],
  ["pipeline","Track our sales opportunities from first call to signed contract."],
  ["pipeline","Deal flow view with close dates, follow-ups and owners"],
  ["pipeline","Make a CRM to manage leads by stage and keep next activities visible."],
  ["pipeline","Build an internal dashboard to move leads between stages."],
  ["pipeline","CRM for tracking proposals and logging contact history."],
  ["pipeline","Move each deal to the next stage and see its owner's next task."],
  ["pipeline","Sales dashboard to manage opportunities by stage, grouped by client."],
  ["pipeline","CRM to track our open deals, next task and expected close date."],
  ["pipeline","Build a pipeline for the sales team to move proposals between stages."],
  ["pipeline","We need a board for our sales team to move deals between columns."],
  ["pipeline","A sales CRM board with active deals by stage, won and lost"],
  ["pipeline","Bau uns ein CRM für unser Designstudio zum Verwalten unserer Verkaufschancen."],
  ["pipeline","Erstelle eine Vertriebspipeline, in der wir die offenen Angebote nach Phase sehen."],
  ["pipeline","Ein Dashboard für unseren Vertrieb, um Deals durch die Phasen zu schieben."],
  ["pipeline","CRM mit allen offenen Akquisechancen und Wiedervorlagen."],
  ["pipeline","Ein Kanban-Board für Anfragen, Angebote, gewonnen und verloren."],
  ["pipeline","CRM für unsere Agentur mit Angebotsphasen, Ansprechpartner und nächster Aktion."],
  ["pipeline","Dashboard für Vertrieb. Leads nach Phase sortieren und nächste Schritte planen."],
  ["pipeline","Bau mir ein Dashboard für meine Vertriebspipeline."],
  ["pipeline","Ein CRM für ein Designstudio, das Projekte vom Erstkontakt bis zur Zusage verfolgt."],
  ["pipeline","Vertriebschancen im CRM nach Zuständigkeit filtern und nächste Aufgaben planen."],
  ["pipeline","CRM dashboard to move this week's deals between stages and update notes."],
  ["pipeline","Build a dashboard where I can move one sales opportunity to the proposal stage."],
  ["queue","Build a CRM with a searchable table of contacts"],
  ["queue","Assign selected leads to our sales team in bulk in the CRM."],
  ["queue","Dashboard to filter orders by stock and update their status in bulk."],
  ["queue","Eine Liste im CRM zum Durchsuchen unserer Kunden."],
  ["queue","Tabelle mit offenen Lieferungen filtern und die Zuständigkeit ändern."],
  ["queue","Verspätete Lieferungen im Tagesplan finden und an die zuständige Person übergeben."],
  ["queue","Dashboard to reassign shipments and update the status of each warehouse order by SKU."],
  ["queue","Ein CRM zum Filtern und Verteilen von Anfragen."],
  ["worksheet","Eine Inventurtabelle mit Stückzahlen zum Eintragen pro Standort."],
  ["worksheet","Edit warehouse quantities in my inventory grid."],
  ["worksheet","Build a dashboard for editing product counts in stock"],
  ["worksheet","Interne Ansicht zum Erfassen der Bestände mehrerer Standorte"],
  ["breakdown","Compare sales by region this month with last in our CRM dashboard."],
  ["breakdown","Build a dashboard for sales by location and month."],
  ["breakdown","Quartalsbericht im Dashboard für Umsätze nach Kategorie."],
  ["breakdown","Generate a CRM dashboard to compare monthly revenue by branch."],
  ["capacity","Allocate crews to studios and rooms without a booking conflict."],
  ["inbox","Build an inbox for new customer inquiries to draft potential replies."],
  ["cohort","A dashboard comparing listener retention for episodes."],
  ["-","Make a landing page for a sales CRM with an opportunity board."],
  ["-","Portfolio of our design studio, with a case study on sales pipelines."],
  ["-","Show our deal board in a product launch page."],
  ["-","Wir brauchen eine Website für unser neues CRM mit Vertriebspipeline."],
  ["-","Build a sales page for a course on managing opportunities."],
  ["-","A website for a studio featuring deals and project opportunities."],
  ["-","Build a marketing site with a working demo of our sales pipeline dashboard."],
  ["-","A weekly sales funnel dashboard showing conversion rate by deal stage, no editing."],
  ["-","Compare sales conversion percentages in a pipeline report."],
  ["-","A recruitment pipeline to review applicants and schedule interviews."],
  ["-","A pipeline for processing customer data in our warehouse."],
  ["-","Dashboard showing this week's build and deployment pipeline status."],
  ["-","Book a discounted room on our travel deals website."],
  ["-","Give me a Kanban board for design jobs and deliverables."],
  ["-","Track new research grants and funding opportunities for a nonprofit."],
  ["-","Dashboard showing career opportunities on campus."],
  ["-","Sonderangebote auf der Startseite des Ladens."],
  ["-","A dashboard for contact reports. No sales pipeline."],
  ["-","Sales forecast dashboard for next quarter based on closed deals."],
  ["-","Read-only report about our sales pipeline by deal owner."],
  ["-","Report on how many deals reached each stage last month."],
  ["-","Detailed pricing page for our CRM dashboard, focused on closing sales opportunities."],
  ["-","A customer list with no opportunities or sales pipeline."],
  ["-","Quarterly analytics of our sales pipeline, with win rate by owner."],
  ["-","Ein Dashboard für die Vertriebsquote nach Monat und die Abschlussquote aller Deals."],
  ["-","Ein Portfolio für das Studio, mit einem Kundenprojekt über ein CRM."],
  ["-","Build an inbox for college application opportunities."],
  ["-","A dashboard for bestselling offers from retail stores."],
  ["-","Productivity dashboard for a CRM engineer."],
  ["-","Build a dashboard to track our marketing campaign performance."],
  ["-","Manage leads in a simple address book for the design team."],
  ["-","Build an analysis dashboard for our sales pipeline comparing each stage’s conversion rate."],
  ["-","Build a table with current deals at partner hotels."],
  ["pipeline","Build us a sales opportunity tracker for following up on open deals."],
  ["pipeline","Design a working deal tracker for the studio"],
  ["pipeline","Lead tracker for the sales team"],
  ["pipeline","Build a dashboard tracking new sales opportunities and weekly updates, including a report."],
  ["pipeline","Build a private CRM with open opportunities by stage and a forecast tab."],
  ["pipeline","I need a web app where I can update the stage of a prospect and know when to follow up."],
  ["pipeline","Track client proposals from initial brief to contract."],
  ["pipeline","A lead management dashboard for following up with prospects"],
  ["pipeline","Make a deal tracker where we can track design briefs from quote to close."],
  ["pipeline","Hilf mir meine Anfragen vom Erstgespräch bis zum Auftrag zu verwalten"],
  ["pipeline","Bau eine Übersicht unserer Angebote vom Erstkontakt bis zur Zusage."],
  ["pipeline","Wir brauchen ein CRM, um Angebote nachzufassen und Ansprechpartner zu finden."],
  ["pipeline","Eine Pipeline, um Anfragen und Angebote von der Anfrage bis zum Abschluss zu verfolgen."],
  ["pipeline","A dashboard for open opportunities, move proposals between stages and compare the close rate."],
  ["pipeline","Build an opportunity board for our sales team."],
  ["pipeline","CRM to keep track of our open opportunities and touchpoints."],
  ["pipeline","Give me an app to track sales leads."],
  ["pipeline","I want a sales pipeline with a monthly revenue chart and personal follow-ups."],
  ["queue","Admin view to filter warehouse orders and update their status after handoff."],
  ["queue","Dashboard where the sales team can reassign multiple leads from one owner to another."],
  ["-","A board for tracking grant proposals and their next steps"],
  ["-","A job hunting dashboard to track leads at different stages"],
  ["-","A CRM for tracking relationships to design studio candidates, new job opportunities and applications."],
  ["-","A kanban board to track career opportunities."],
  ["-","A public site about tracking sales opportunities."],
  ["-","Our CRM landing page includes a demo for the sales pipeline."],
  ["-","A tracker for editorial proposals at different stages."],
  ["-","A board to track open source contribution opportunities."],
  ["-","A dashboard for forecast accuracy of open deals by sales rep."],
  ["-","Analytics dashboard for open deals grouped by stage."],
  ["-","Content pipeline to advance proposals for our blog through stages."],
  ["-","Marketing article on how to track open opportunities."],
  ["-","A service that ranks travel deals."],
  ["-","A CRM for recruiters tracking job offers and next interviews."],
  ["-","Track funding opportunities at each stage of the grant application."],
  ["-","A tracker for grant proposals from start to finish."]
]
for(const [expected,offer] of requests){
  const task=fromRequest(offer,{noImagegen:true})
  if(expected==='-')assert.notEqual(task.context,'pipeline',offer)
  else {
    assert.equal(task.kind,'dashboard',offer)
    assert.equal(task.context,expected,offer)
    if(expected==='pipeline'){
      assert.equal(task.direction.id,'relationships',offer)
      const brief=readBrief('dashboard',{offer,reader:'Studio manager',proof:offer,action:'Inspect',media:'data'})
      assert.deepEqual(recommend(brief).map(t=>t.name),['pipeline'],offer)
      assert.equal(fromRequest(offer,{kind:'portfolio'}).kind,'portfolio')
    }
  }
}
for(const [expected,offer,proof,action]of [
  ['pipeline','Manage sales opportunities for a studio','Read the contact history and check the changed totals for both stages','New opportunity'],
  ['queue','Verspätete Lieferungen finden und an die zuständige Person übergeben','Nach einer Übergabe ändern sich Zuständigkeit, offener Bestand, Verlauf und CSV für genau die gewählten Lieferungen.','Übergeben'],
  ['worksheet','Warehouses','Edit inventory counts on the stock sheet before the handoff','Confirm changes'],
  ['breakdown','Shop sales','Compare last month’s totals by store','Inspect the contributing days']
]){
  const brief=readBrief('dashboard',{offer,reader:'Team',proof,action,media:'ui'})
  assert.equal(workspaceFor(brief)?.name,expected,offer)
}
console.log('PASS 480 filtered moves and reversals, '+requests.length+' routing cases and 4 multi-part briefs')
