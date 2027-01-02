import assert from 'node:assert/strict'
import { fromRequest } from '../skills/taste-skill/scripts/lib/requests.mjs'
import { readBrief } from '../skills/taste-skill/assets/workbook/brief.mjs'
import { recommend } from '../skills/taste-skill/assets/workbook/bindings.mjs'
import { studiesFor } from '../skills/taste-skill/scripts/lib/section-studies.mjs'
import { rates } from '../skills/taste-skill/assets/workbook/cohort/cohort.mjs'
import { register,review,pinTargets } from '../skills/taste-skill/assets/workbook/proofing/proofing.mjs'
import {plan} from '../skills/taste-skill/assets/workbook/plan.mjs'
import {blueprint} from '../skills/taste-skill/assets/workbook/guide.mjs'
const distinctions=[
  ["Bau uns eine Leitstelle für unsere Fahrradstationen in Berlin. Ich will auf der Karte sehen, wo es eng wird und welche Station wir zuerst auffüllen müssen.",'locations','proof',/operational priority/],
  ["Bau mir eine richtig gute Zeiterfassung fürs Designstudio. Ich möchte meine Woche pro Projekt eintragen und am Freitag den Stundenzettel abgeben.",'timesheet','proof',/integer minutes/],
  ["Build a dashboard for our engineering team to monitor API latency and errors.",'monitor','proof',/time interval/],
  ["Build a CRM dashboard for our design studio to manage sales opportunities.",'pipeline','proof',/selected opportunity/],
  ["Build a dashboard for our bookshops to see how sales changed by location in the last four weeks.",'breakdown','proof',/matched rows/],
  ["Build an inventory spreadsheet for our tile showrooms so we can count boxes at each location.",'worksheet','proof',/unmeasured/],
  ["Bau uns eine Wochenplanung für die Fotostudios, damit wir Räume und Technik ohne Doppelbuchung verteilen können.",'capacity','booking',/blocking resource/],
  ["Build a support inbox for our furniture studio so we can triage damaged deliveries and draft replies.",'inbox','proof',/case and recipient/],
  ['Inspect artwork and annotate packaging revisions','proofing','proof',/source coordinate/],
  ['Handoff workspace to assign deliveries in bulk','queue','proof',/original key/],
  ['Compare retention across podcast episodes in a dashboard','cohort','proof',/no reading from zero/]
]
for(const [offer,route,role,hint] of distinctions){
  const scene=readBrief('dashboard',{
    offer,reader:'Studio team',title:'Work',proof:offer,action:'Confirm this change',
    media:'ui',views:1,motion:'calm',sections:[[role,'Inspect the active record','ui',1],['action','Confirm the change','ui',1]]
  })
  const {response,html}=blueprint(scene,plan(scene,{seed:800}))
  assert.match(response,hint)
  assert.ok(html.includes('data-workspace="'+route+'"'))
  assert.match(response,new RegExp(route+'/README.md'))
  assert.doesNotMatch(response,/party and total|=product view|=comparison|=controls|cover\.html|Check the first, middle and last/)
}
const overlapping=Array.from({length:50},(_,i)=>({x:i%2?0:.01,y:i%2?.02:.01}))
for(const width of [22,128,400,1100]){
  const slots=pinTargets(overlapping,width,185,34)
  assert.deepEqual(slots.flatMap(s=>s.members).sort((a,b)=>a-b),overlapping.map((_,i)=>i))
  assert(slots.some(s=>s.members.length>1))
  for(const s of slots){
    assert(s.x>=0&&s.x<=width&&s.y>=0&&s.y<=185)
    for(const t of slots)if(t!==s)assert(Math.hypot(s.x-t.x,s.y-t.y)>=34)
  }
}
assert.deepEqual(pinTargets([{x:.3,y:.1}],80,40),[{x:24,y:4,members:[0]}])
assert.throws(()=>pinTargets([{x:1.04,y:0}],10,14))
assert.throws(()=>pinTargets([],20,14,0))
const cases=[
  ["Bau uns eine Leitstelle für unsere Fahrradstationen in Berlin. Ich will auf der Karte sehen, wo es eng wird und welche Station wir zuerst auffüllen müssen.",'locations'],
  ["Internal dashboard with a station map and an alert for old readings",'locations'],
  ["Dashboard mit Karte für den Füllstand unserer Abholfächer",'locations'],
  ["Zeige im internen Dashboard die Kapazitäten aller Standorte auf einer Übersichtskarte.",'locations'],
  ["Build a city operations dashboard with a map and locations for broken bike docks, sorted by reported issues.",'locations'],
  ["Internal dashboard for charging points. Show locations on a map and monitor outages.",'locations'],
  ["Dispatch map to check which depot needs a refill first.",'locations'],
  ["Bau mir eine Standortkarte für unser Filialnetz mit Tabelle und Verfügbarkeit im Backoffice.",'locations'],
  ["Show the stations that need rebalancing first on the map.",'locations'],
  ["Interne Übersicht unserer Standorte mit Karte und Status.",'locations'],
  ["A map and list of warehouse depots with stock for our operations team.",'locations'],
  ["We need a control room to monitor dock availability across our bike share dispatch network.",'locations'],
  ["Bau mir eine richtig gute Zeiterfassung fürs Designstudio. Ich möchte meine Woche pro Projekt eintragen und am Freitag den Stundenzettel abgeben.",'timesheet'],
  ["I want to log weekly project hours and submit my timesheet.",'timesheet'],
  ["Build a CRM for a studio to manage its sales opportunities.","pipeline"],
  ["Wir brauchen eine Vertriebspipeline mit Angebotsphasen.","pipeline"],
  ["Build a dashboard for our bookshops to see how sales changed by location in the last four weeks.",'breakdown'],
  ["Build an inventory spreadsheet for our tile showrooms so we can count boxes at each location.",'worksheet'],
  ["Bau mir eine Inventurtabelle für die drei Filialen, damit wir Stückzahlen direkt eintragen können.",'worksheet'],
  ["Edit on hand quantities for each warehouse in a grid",'worksheet'],
  ["Interne Ansicht zum Erfassen der Bestände mehrerer Standorte",'worksheet'],
  ["Build a spreadsheet to adjust inventory in bulk by SKU",'worksheet'],
  ["Build a tool for our monthly stocktake",'worksheet'],
  ["Make a dashboard for editing product counts in stock",'worksheet'],
  ["Bau ein Tool für die Inventur in unserem Laden",'worksheet'],
  ["Paste quantities by SKU and branch into an editable table",'worksheet'],
  ["Bestandsliste als Tabelle mit editierbaren Mengen je Lager",'worksheet'],
  ["Build a dashboard to assign warehouse orders to team members in bulk",'queue'],
  ['Bau uns eine App, um die Wochenbelegung unserer Tonstudios zu prüfen','capacity'],
  ['A studio needs to allocate two recording rooms without double-booking.','capacity'],
  ['Keep customer records and attachments searchable in a help desk table.','queue'],
  ['Build a podcast analytics dashboard to see which episodes users keep coming back to','cohort'],
  ["Bau uns eine Wochenplanung für die Fotostudios, damit wir Räume und Technik ohne Doppelbuchung verteilen können.","capacity"],
  ["Build a support inbox for our furniture studio so we can triage damaged deliveries and draft replies.","inbox"],
  ["Build a studio scheduling tool to reserve rooms and equipment","capacity"],
  ["Create an internal shift planner for the team","capacity"],
  ["Eine Übersicht für die Raumbelegung und Überschneidungen des Teams","capacity"],
  ["Wir brauchen einen Schichtplan für die Teams zur Zuteilung von Personal","capacity"],
  ["Shared mailbox to answer customer messages","inbox"],
  ["Create a support inbox for customer conversations","inbox"],
  ["Unser Kundenservice braucht ein Postfach für Nachrichten und Antwortentwürfe","inbox"],
  ["Workspace for our team to reply to customer threads","inbox"],
  ["Filter customer orders and keep the case visible in a table","queue"],
  ["Show which shows keep viewers on our dashboard","cohort"],
  ['Bau uns eine Disposition, in der wir die verspäteten Lieferungen von heute finden und an die richtige Person übergeben können.','queue'],
  ['Wir brauchen eine übersichtliche Oberfläche, um die Verpackungsentwürfe unseres Studios zu vergleichen, zu kommentieren und für den Druck freizugeben.','proofing'],
  ['Build a dashboard for a podcast network to see which episodes keep listeners and where they drop off.','cohort'],
  ['Create an inbox to assign support tickets in bulk','queue'],
  ['A screen to annotate packaging proofs','proofing'],
  ['Ich will Feedback zu den überarbeiteten Websites geben, Stellen markieren und am Ende den Text kopieren.','proofing'],
  ['Let us pin comments on our new website and export all feedback','proofing'],
  ['We need a dashboard to review and approve screenshots','proofing'],
  ['Ein internes Tool für die Hörerbindung mehrerer Episoden','cohort'],
  ['A warehouse table to filter shipments by destination','queue'],
  ['Aufträge nach Priorität sortieren und Mitarbeitern zuweisen','queue'],
  ['Workspace for the studio to compare two images and pin comments','proofing'],
  ['Compare conversion rates across signup cohorts in our internal reports','cohort'],
  ['Unser Kundenteam will Rückfragen in der Tabelle filtern und die Anfragen zuordnen','queue'],
  ['Build a CRM with a searchable table of contacts','queue']
]
function compare(text,views=2){
  const offer='Review and annotate two packaging proofs in our workspace.'
  const input={offer,reader:'Reviewers',title:'Desk',action:'Approve',proof:text,views,media:'work',motion:'calm',sections:[['workspace','Open comments','ui',1]]}
  return studiesFor('dashboard',input).sections[0].study?.code
}
assert.equal(compare('Zoom into the same point on both revisions.'),'R214')
assert.equal(compare('Mit der Lupe beide Versionen an der gleichen Stelle prüfen.'),'R214')
assert.notEqual(compare('Check the same point on both revisions without zoom.'),'R214')
assert.notEqual(compare('Zoom into both photographs with different framing.'),'R214')
assert.notEqual(compare('Zoom into the same point on both revisions.',1),'R214')
for(const [offer,name] of cases){
  const plan=fromRequest(offer,{noImagegen:true})
  assert.deepEqual([plan.kind,plan.context],['dashboard',name],offer)
  const brief={offer,title:'Desk',reader:'Operations team',proof:offer,action:'Inspect',media:name==='proofing'?'work':'data',views:2,motion:'calm',sections:[['workspace','Inspect the matching item','ui',1]]}
  const picked=studiesFor('dashboard',brief)
  assert.equal(picked.workspace.name,name,offer)
  if(['queue','inbox','capacity','worksheet','pipeline','timesheet','locations'].includes(name))assert(!picked.board.length)
  if(name==='cohort')assert(picked.board.includes('R110'))
  assert.equal(recommend(readBrief('dashboard',brief))[0]?.name,name)
  if(name!=='queue')assert.equal(fromRequest(offer,{kind:'portfolio'}).kind,'portfolio')
}
for(const text of [
  "Map the status of our sites in a table for the operations team",
  "Build a dashboard to map store IDs to region names in a table",
  "Map the steps in our warehouse maintenance workflow in a dashboard.",
  "Dashboard. Map our service outages in a timeline for each branch.",
  "Bau mir ein Dashboard für Terminals. Eine Karte pro Standort mit Belegungswerten.",
  "Dashboard für die Umsätze, eine Karte für jede Filiale und eine Tabelle darunter",
  "Ein Dashboard mit Karten für unsere Filialen, die den Status und Umsatz je Filiale zeigen.",
  "Build a control room for music stations and monitor their stream quality",
  "Show power station capacity in a data table in the dashboard, only a pin for favorites.",
  "Build a dashboard with cards for store outages, pin any location to the top of the list",
  "Landing page for our operations platform with a map of outages by location.",
  "Find the closest available bike station on the map.",
  "Interaktive Karte unserer Verleihstationen für Besucher am Bodensee.",
  "We need a list of the stores that need replenishment first.",
  "Standorte auf einer Karte, Öffnungszeiten und eine Anfahrt für jede Filiale.",
  "Auf einer Karte die nächste Ladestation zeigen, mit freien Plätzen.",
  "A store locator web app with realtime stock, map pins and markers.",
  "Bau eine interne Liste der Standorte mit freien Plätzen ohne Kartenansicht.",
  "Internal route planner with several depots, markers and a map of all branches.",
  "Create a data table of station status for the control room. No map."
])assert.notEqual(fromRequest(text,{noImagegen:true}).context,'locations',text)
for(const text of [
  "Landing page for an inventory spreadsheet",
  "Make a portfolio of apps to update stock across locations",
  "Build a product page for an adjustable desk with a table showing stock by store",
  "On our online shop, pick a size and check stock before adding a quantity to the cart.",
  "A website for a ceramics shop with an in stock filter",
  "View only dashboard of inventory counts over time",
  "An inventory dashboard to compare quantities between warehouses",
  "Analyse sales by stock keeping unit and shop",
  "Report on changes to inventory each month",
  "Dashboard of warehouse staffing and check-in trends",
  "Show all stock photography on my portfolio",
  "Website für eine Software zur Inventur mit editierbarer Tabelle",
  "Eine Tabelle mit Lagerbeständen zum Nachschlagen",
  "Bau eine Übersicht der gemessenen Bestände. Keine Mengen ändern.",
  "Landingpage für unser Inventurtool",
  "A shopping cart to edit item quantities and see availability",
  'Ein Dashboard für unsere Eisdiele mit Inventur.',
  'Inventory dashboard for a flower shop',
  'Landing page for an app for scheduling shared resources',
  'Build a landing page for a support inbox with draft replies',
  'Marketing site for our studio with rooms and a weekly schedule',
  'Unsere Produktseite für den gemeinsamen Posteingang mit Antwortentwürfen',
  'Build a weekly plan of activities for my trip',
  'Let visitors book a hotel room on my website',
  'Our website lists resources for scheduling workshops',
  'Dashboard to show current support ticket count and response time trends',
  'A blog covering how to reply to customers quickly',
  'A landing page for a support app to assign orders to our team',
  'Write a blog article about drop offs and audience retention',
  'Our packaging design portfolio showcases artwork approvals',
  'Create a magazine about how to filter records',
  'Build a landing page for a dashboard to track retention',
  'Make a page for a store for posters and albums',
  'Produktseite, um unsere Software zur Übergabe von Lieferungen zu bewerben',
  'A gallery to review print posters without a comment tool',
  'We need a dashboard with no charts and no bulk operations on orders',
  'Show access rules for our internal newsletter tool',
  'Create a file compressor for photographs',
  'A landing page for a tool to annotate screenshots and pin comments',
  'A portfolio of web designs with client feedback',
  'Show feedback from customers on a website with a store map and pins',
  'Review the code and comment on each version of the code'
])assert.equal(fromRequest(text).workspace,undefined,text)

const input={axis:['A','B','C','D','E'],groups:[
  {id:'a',name:'Early',base:80,counts:[80,30,0,15,null]},
  {id:'b',name:'Later',base:20,counts:[20,20,null,null,null]}
]}
const model=rates(input)
{
  const counts=new Uint32Array([10,8,7])
  const data={axis:['0 s','1 s','2 s'],groups:[{id:'one',name:'Episode',counts,base:10}]}
  const typed=rates(data)
  counts[1]=0
  assert.equal(typed.inspect(1).rows[0].rate,.8)
  for(const vector of [new Float32Array([8,7.5,2]),new Uint8Array([0,2,11]),new Float64Array([10,8,NaN]),new BigInt64Array(3),new DataView(new ArrayBuffer(3))]){
    assert.throws(()=>rates({...data,groups:[{...data.groups[0],counts:vector}]}))
  }
  assert.throws(()=>rates({...data,axis:['0 s',,'2 s']}))
  assert.throws(()=>rates({...data,groups:new Array(1)}))
}
assert.equal(model.inspect(1).aggregate.rate,.5)
assert.equal(model.inspect(1,new Set(['a'])).aggregate.rate,.375)
assert.deepEqual(model.inspect(2).aggregate,{included:1,total:2,base:80,count:0,rate:0})
assert.deepEqual(model.inspect(4).aggregate,{included:0,total:2,base:0,count:null,rate:null})
assert.equal(model.inspect(4).rows[0].rate,null)
assert.equal(model.series(new Set(['a']).values())[3].aggregate.count,15)
input.groups[0].counts[0]=1
assert.equal(model.inspect(0).rows[0].rate,1)
for(const counts of [[2,9,null,1,1],[1,1,1],[1,-1,1,1,1],[1,2.4,1,1,1],new Array(5)])assert.throws(()=>rates({axis:input.axis,groups:[{id:'a',name:'A',base:4,counts}]}))
assert.throws(()=>model.inspect(7))
assert.throws(()=>model.inspect(1,['wrong']))
const initial={x:.15,y:.67}
for(const [width,height] of [[320,680],[390,844],[1200,716],[900,900],[1880,430]]){
  for(const mode of ['contain','cover']){
    const box={left:34,top:51,width,height}
    const transform=register(1350,750,box,mode)
    for(const point of [initial,{x:.55,y:.88},{x:.5,y:.5}]){
      const xy=transform.project(point)
      const result=transform.locate(xy.x,xy.y)
      if(!xy.visible){assert.equal(mode,'cover');assert.equal(result,null);continue}
      assert(Math.abs(result.x-point.x)<.00001&&Math.abs(result.y-point.y)<.00001)
    }
    if(mode==='contain')assert.equal(transform.locate(box.left,box.top),null)
    assert.equal(transform.locate(-10,90),null)
  }
}
const lens=review({versions:[{id:'first'},{id:'second'}]})
const {selected}=lens.add(initial,'Scale on left edge')
assert.equal(lens.switchTo('second').notes.length,0)
assert.throws(()=>lens.resolve(selected))
assert.throws(()=>lens.add(initial,'  '))
assert.throws(()=>lens.add({x:-1,y:0},'Edge'))
const n=lens.add(initial,'A second detail').selected
lens.resolve(n)
assert.equal(lens.switchTo('first').notes[0].resolved,false)
const copy=review({versions:[{id:'second'},{id:'first'}],notes:lens.all()})
assert.equal(copy.state().notes[0].resolved,true)
assert(![selected,n].includes(copy.add(initial,'another').selected))
console.log('PASS Workspace intent, counterexamples, pooled and missing observations, non-square crops and version isolation')
