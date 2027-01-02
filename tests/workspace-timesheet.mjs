// node tests/workspace-timesheet.mjs
import assert from 'node:assert/strict'
import {createWeek,parseHours,formatHours,timesheetCSV} from '../skills/taste-skill/assets/workbook/timesheet/timesheet.mjs'

const p='2026-12-28',q='2026-12-29',end='2027-01-03'
const work=(id='a',date=p,text='1:30')=>({project:id,date,text})
function input(){
  return {id:'work-29',revision:'v1',start:p,projects:[
    {id:'a',name:'Signage',minutes:[90,0,30,null,null,null,null]},
    {id:'b',client:'Studio',name:'Catalogue',minutes:[30,120,null,30,null,null,null],locked:[q]},
    {id:'__proto__',name:'Internal',minutes:[null,null,null,null,null,null,null]}]}
}
for(const [raw,value] of [
  ['1:30',90],['1.5',90],['1,5',90],['0.05',3],['1.75h',105],['1 h 20 min',80],
  ['15m',15],['1h5',65],[' 0 ',0],['0:00',0],['',null],['  ',null],['24:00',1440]
])assert.equal(parseHours(raw),value,raw)
for(const raw of ['10:3','1:60','1.345','0.01','-1','1e2','1.','+',':05','1m6','2h60m',
  'NaN','12:00:00','1:02pm','3 5','{{a}}',{},0,null])assert.equal(parseHours(raw),undefined,String(raw))
for(let i=0;i<=1500;i++)assert.equal(parseHours(formatHours(i)),i)
assert.equal(formatHours(null),'')
assert.equal(formatHours(7*1440),'168:00')
for(const x of [undefined,6.1,-1,Infinity,'10'])assert.throws(()=>formatHours(x))

const week=createWeek(input())
const before=week.snapshot()
assert.deepEqual(before.dates,[p,q,'2026-12-30','2026-12-31','2027-01-01','2027-01-02',end])
assert.deepEqual(before.daily,[120,120,30,30,0,0,0])
assert.equal(before.total,300)
assert.equal(week.paste('a',p,'2\t0\r\n1\t2').code,'locked')
assert.equal(week.paste('a',p,'1\t0\n2').code,'shape')
assert.equal(week.paste('a',end,'1\t2').code,'bounds')
assert.equal(week.paste('a',p,'1\t2:70').code,'format')
assert.equal(week.paste('a',p,'1\t2',{dates:[p,p]}).code,'duplicate')
assert.equal(week.edit([work('constructor')]).code,'bounds')
assert.equal(week.edit([work('a',q,'24:10')]).code,'limit')
assert.deepEqual(week.snapshot(),before)
assert(!week.canUndo)
assert(week.paste('__proto__',q,'0\t1:30\r\n\t30m\r\n',{projects:['__proto__','a'],dates:[q,p]}).ok)
assert.deepEqual(week.snapshot().daily,[150,120,30,30,0,0,0])
assert.equal(week.snapshot().projects[2].minutes[1],0)
assert.equal(week.snapshot().projects[0].minutes[1],null)
assert.equal(week.undo().cells.length,4)
assert.deepEqual(week.snapshot(),before)
assert(week.canRedo)
assert(week.redo().ok)
assert(week.undo().ok)
assert(week.edit([work('b',p,'24:00'),work('a',p,'0')]).ok)
assert.equal(week.snapshot().daily[0],1440)
assert(!week.canRedo)
assert(week.undo().ok)
assert.deepEqual(week.snapshot(),before)

const untrusted=input()
untrusted.projects[0].client=' +1+3'
untrusted.projects[0].name='Plan "Nord", 20'
const shared=createWeek(untrusted)
untrusted.projects[0].minutes[0]=0
shared.snapshot().projects[0].minutes.fill(0)
assert.equal(shared.snapshot().total,300)
const csv=timesheetCSV(shared.snapshot())
assert(csv.includes('"a","\' +1+3","Plan ""Nord"", 20","90","0","30","","","","","120"'))
assert(csv.includes('"Minutes","120","120","30","30","0","0","0","300"'))
for(const patch of [{id:''},{revision:''},{start:'2026-02-29'},{projects:[]},{dayLimit:-1},{dayLimit:1510},
  {projects:[...input().projects,input().projects[0]]},{projects:[{id:'x',name:'X',minutes:[1,,3]}]},
  {projects:[{id:'x',name:'X',minutes:[1],locked:[end]}]},{dayLimit:119}
])assert.throws(()=>createWeek({...input(),...patch}))
assert.deepEqual(createWeek({...input(),start:'2028-02-28',projects:[{id:'x',name:'X',minutes:[0,null,0]}]}).snapshot().dates,
  ['2028-02-28','2028-02-29','2028-03-01'])
assert.equal((await createWeek({...input(),projects:[input().projects[2]]}).submit(()=>{})).code,'empty')
for(const response of [null,undefined,{},true,{id:'work-29',revision:'v2',reference:'a'},{id:'missing',revision:'v1',reference:'b'}]){
  assert.equal((await week.submit(()=>response)).code,'receipt')
  assert.deepEqual(week.snapshot(),before)
}
assert.equal((await week.submit(()=>{throw Error('offline')})).code,'delivery')
assert.deepEqual(week.snapshot(),before)
let ack
const pending=week.submit(data=>new Promise(resolve=>{data.projects[1].minutes[0]=11;ack=resolve}))
assert.equal(week.snapshot().status,'sending')
assert.equal((await week.submit(()=>{})).code,'closed')
assert.equal(week.edit([work()]).code,'closed')
assert.equal(week.undo().code,'closed')
ack({id:'work-29',revision:'v1',reference:'nr-1'})
assert.deepEqual(await pending,{ok:true,reference:'nr-1'})
assert.equal(week.snapshot().total,300)
assert.equal(week.snapshot().status,'submitted')
assert.equal(week.paste('a',p,'1').code,'closed')

let seed=73081
const int=n=>((seed=Math.imul(seed,1664525)+1013904223>>>0)%n)
const test=createWeek(input())
const ids=['a','b','__proto__']
let expected=input().projects.map(row=>row.minutes)
for(let step=0;step<1200;step++){
  const i=int(3),j=int(7),minutes=int(9)===0?null:int(1580)
  const next=expected.map(x=>[...x])
  next[i][j]=minutes
  const allowed=!(i===1&&j===1)&&next.reduce((s,row)=>s+(row[j]??0),0)<=1440
  const change=test.edit([work(ids[i],before.dates[j],formatHours(minutes))])
  assert.equal(change.ok,allowed)
  if(allowed)expected=next
  const now=test.snapshot()
  assert.deepEqual(now.projects.map(x=>x.minutes),expected)
  const totals=expected.map(row=>row.reduce((a,b)=>a+(b||0),0))
  assert.deepEqual(now.projects.map(x=>x.total),totals)
  assert.equal(now.total,totals.reduce((a,b)=>a+b,0))
  assert.equal(now.total,now.daily.reduce((a,b)=>a+b,0))
}
console.log('PASS duration roundtrips, civil dates, 1200 edits, paste, history, delivery and CSV')

import {fromRequest} from '../skills/taste-skill/scripts/lib/requests.mjs'
import {readBrief} from '../skills/taste-skill/assets/workbook/brief.mjs'
import {recommend} from '../skills/taste-skill/assets/workbook/bindings.mjs'
import {studiesFor} from '../skills/taste-skill/scripts/lib/section-studies.mjs'

const yes=[
  "Bau mir eine richtig gute Zeiterfassung fürs Designstudio. Ich möchte meine Woche pro Projekt eintragen und am Freitag den Stundenzettel abgeben.",
  "Zeiterfassung fürs Studio. Pro Projekt die Woche eintragen.",
  "Stundenzettel für die Agentur, bitte.",
  "Im Dashboard möchte ich Zeiten auf Projekte buchen.",
  "Meine Arbeitsstunden pro Woche erfassen",
  "Wöchentliche Zeiterfassung für unsere Agentur",
  "Stunden je Kunde eintragen und am Freitag abgeben",
  "Bau mir eine Zeiterfassung für unser Team",
  "Ein kleines Tool für die Zeiterfassung",
  "Projektzeiten erfassen und einreichen",
  "Tabelle für den wöchentlichen Stundennachweis",
  "Die Mitarbeiter sollen ihre Zeiten wöchentlich pro Projekt eintragen.",
  "Erfassen der Projektstunden für einzelne Wochentage",
  "Make me a timesheet",
  "A weekly time sheet for a design studio",
  "Internal time tracking app for an agency",
  "Give me a place to log time spent on each client project",
  "I want to log weekly project hours and submit my timesheet.",
  "Build a weekly hours log by client",
  "Track my daily work hours",
  "Let me enter billable hours for each client",
  "Submit my weekly hours for approval",
  "Log my time against tasks",
  "Help me correct a week of time entries by project",
  "Let staff fill in a time sheet and send it for approval",
  "I need a tool to record hours by job",
  "I want to track time on each project in our studio",
  "Time tracker to enter my hours per client",
  "Project time entry table for the week",
  "Zeiterfassung je Projekt und Tag",
  "Arbeitszeiterfassung im Wochenraster",
  "Bau einen Stundenzettel mit gesperrten Tagen",
  "Log work hours every week",
  "One place to enter time by project and check the week total",
  "My timesheet",
  "weekly timesheet",
  "Ich will meine Zeit je Auftrag eintragen.",
  "Keep a timesheet for a project, editable by day",
  "Time entry for a software agency in a project grid",
  "Werkzeug um Wochenstunden pro Kunde zu erfassen",
  "Sheet for people to enter hours by project every Friday",
  "A studio dashboard to log my billable hours per client and correct entries",
  "A weekly time tracker to enter billable time by project",
  "Simple weekly time tracker for client projects",
  "Arbeitszeit je Projekt protokollieren",
  "Bau uns eine Stundenerfassung für unsere Agentur",
  "Stunden pro Auftrag erfassen",
  "Zeiten pro Projekt und Wochentag eintragen",
  "Wochenbericht als Stundenzettel zum Abgeben",
  "Studio-Tool zur täglichen Zeiterfassung",
  "Track project hours and submit the week for approval",
  "Enter time against a job and send for review",
  "Let freelancers log hours for clients from a website",
  "A homepage where internal staff submit a weekly timesheet",
  "Stundenliste zum Eintragen pro Projekt"
]
const against=[
  "Make a marketing site for our weekly timesheet tool",
  "Landing page for project time tracking",
  "Ein Portfolio für ein Designstudio, inklusive Zeiterfassung als Referenz",
  "Eine Website für unsere Zeiterfassung als Software",
  "Product page for a time tracking app",
  "Write an article about how to fill out a weekly time sheet",
  "Our landing page should show the timesheet dashboard",
  "How does weekly time tracking work? Write an explainer",
  "Public site for a time tracking app for freelancers",
  "Unsere Zeiterfassung im Web vorstellen",
  "Eine Website für das Designstudio, Zeiten und Kontakt",
  "An app for staff to clock in and out",
  "A project timer for tracking time in real time",
  "Monitor API error rates over the past 24 hours",
  "Check weekly availability of film studios and cameras",
  "Bau mir ein Tool zur Wochenplanung für die Belegung der drei Studios",
  "Übersicht der Öffnungszeiten pro Woche",
  "Set office hours for my project team",
  "Record client calls at different times of day",
  "Build a page for my project showing hours of operation",
  "Tabelle mit Tagessätzen pro Projekt und Kunde",
  "Die Wartezeiten pro Auftrag erfassen",
  "Preise und Abfahrtszeiten pro Tag anzeigen",
  "Meine Projektzeitpläne als Kalender",
  "Edit calendar appointments for this week",
  "Weekly staffing schedule by project and shift",
  "Time sheet template marketing site",
  "Zeiterfassung und Projektmanagement bewerben",
  "A payroll report on weekly hours spent on each project",
  "An approval queue for submitted timesheets",
  "Dashboard für die Freigabe fremder Stundenzettel",
  "Edit project expenses in a spreadsheet",
  "Task board with time estimates and hours remaining",
  "Analyse weekly client hours by month",
  "Time tracking analytics for a creative agency",
  "Weekly report on hours invoiced to clients",
  "App to approve timesheets and reject requests",
  "Weekly hours forecast for the installation crew",
  "Buchungstool für freie Zeiten in unseren Fotostudios",
  "Sprechzeiten für Kunden online buchen",
  "Buchung von freien Zeiten für Kunden pro Woche",
  "Ein Dashboard um Arbeitszeiten und Schichten zu verplanen",
  "Weekly project plan for a company",
  "Time tracking landingpage",
  "Weekly project time tracking pricing page",
  "Calendar where my clients book hours with a designer",
  "Bau eine Zeiterfassung als Beispielprojekt im Portfolio",
  "Dashboard to log store hours for each client location",
  "I need a weekly time tracking dashboard to see utilization trends",
  "Support tickets older than 24 hours. Assign to a team.",
  "Dashboard tracking hours until a project deadline",
  "Manage weekly project budgets and estimated hours",
  "Build a website for a timesheet tool for agencies",
  "Website für unsere Zeiterfassung mit Screenshots und Preisen",
  "A website for a time tracking platform with features and pricing",
  "Time tracking product site",
  "Give our existing agency project portfolio a time tracking case study",
  "Help me set opening hours for our studios",
  "Make a webapp to track the response time of customer support tickets",
  "Let clients book free hours for projects",
  "Buchung von freien Zeiten für Studiokunden",
  "Compare recorded project hours by year",
  "A report of time logged by client",
  "Track employee utilization across projects this week",
  "Website to learn how to use weekly timesheets",
  "Internal wiki article about entering time",
  "Product tour for a web app where studio staff submit timesheets",
  "Track my weekly gym hours and reps",
  "Book my team a 3-hour client presentation",
  "Build a queue to approve and export project timesheets",
  "Dashboard for admin to see who has not submitted their timesheets yet",
  "Edit business hours for a project on Google",
  "Track my hours of sleep by week",
  "Translate a timesheet page into German"
]
for(const offer of yes){
  const plan=fromRequest(offer,{noImagegen:true})
  assert.deepEqual([plan.kind,plan.context,plan.workspace?.name,plan.direction.id],['dashboard','timesheet','timesheet','reconcile'],offer)
  const brief={offer,reader:'Studio team member',proof:'Enter hours per project and hand in the week.',action:'Review hours',media:'ui',sections:[
    ['workspace','Project hours for each work date.','ui',1],
    ['action','Confirm the active work week.','data',1]
  ]}
  const chosen=studiesFor('dashboard',brief)
  assert.equal(chosen.workspace.name,'timesheet',offer)
  assert.deepEqual(chosen.board,[],offer)
  for(const motion of ['calm','still'])
    assert.deepEqual(recommend(readBrief('dashboard',{...brief,motion})).map(t=>t.name),['timesheet'],offer)
  assert.equal(fromRequest(offer,{kind:'portfolio'}).kind,'portfolio')
}
for(const offer of against)assert.notEqual(fromRequest(offer).context,'timesheet',offer)
console.log('PASS '+yes.length+' time entry briefs and '+against.length+' adjacent or unrelated tasks')
