// node tests/workspace-monitor.mjs
import assert from 'node:assert/strict'
import {monitor} from '../skills/taste-skill/assets/workbook/monitor/monitor.mjs'
import {fromRequest} from '../skills/taste-skill/scripts/lib/requests.mjs'
import {readBrief} from '../skills/taste-skill/assets/workbook/brief.mjs'
import {recommend} from '../skills/taste-skill/assets/workbook/bindings.mjs'
import {studiesFor} from '../skills/taste-skill/scripts/lib/section-studies.mjs'
import {readFileSync} from 'node:fs'

const guide=readFileSync(new URL('../skills/taste-skill/assets/workbook/monitor/README.md',import.meta.url),'utf8')
const start=Date.UTC(2026,1,18,14)
const step=60_000
const data={
  start,step,count:6,percentile:95,
  routes:[
    {id:'image',name:'Image export',points:[
      {at:start,failed:1,durations:[[110,95],[720,5]]},
      {at:start+step,failed:6,durations:[[103,30],[350,8],[504,2]]},
      {at:start+2*step,failed:0,durations:[]},
      {at:start+3*step,failed:0,durations:[[120,15]]},
      {at:start+5*step,failed:0,durations:[[70,103]]}
    ]},
    {id:'text',name:'Text export',points:[
      {at:start,failed:1,durations:[[380,2]]},
      {at:start+step,failed:0,durations:[[54,9]]},
      {at:start+2*step,failed:0,durations:[]},
      {at:start+5*step,failed:0,durations:[[62,27]]}
    ]}
  ]
}
const source=readFileSync(new URL(import.meta.url),'utf8').replaceAll('\r\n','\n')
assert(guide.replaceAll('\r\n','\n').includes(source.slice(source.indexOf('const start=Date.UTC'),source.indexOf('const source=readFileSync'))))
const {routes}=data
const timeline=monitor(data)
const ts=n=>start+step*n
const point=n=>timeline.inspect(ts(n))
assert.deepEqual(timeline.series().map(t=>[t.state,t.calls,t.failed,t.latency]),[
  ['measured',102,2,380],['measured',49,6,350],['idle',0,0,null],
  ['partial',null,null,null],['missing',null,null,null],['measured',130,0,70]
])
assert.equal(point(0).rate,2/102)
assert.equal(point(0).rows[0].latency,110)
assert.equal(point(0).rows[1].latency,380)
assert.equal(point(2).rate,null)
assert.equal(point(5).rate,0)
assert.equal(point(3).rows[1].calls,null)
assert.equal(point(3).rows[0].calls,15)
assert.equal(timeline.inspect(ts(3),['image','image']).calls,15)
assert.equal(timeline.inspect(ts(3),['text']).state,'missing')
assert.throws(()=>timeline.inspect(ts(6)))
assert.throws(()=>timeline.inspect(ts(2)+1))
assert.throws(()=>timeline.series(['unknown']))
assert.throws(()=>timeline.series('image'))
assert.throws(()=>timeline.series([]))
assert.equal(timeline.includes(ts(0)),true)
assert.equal(timeline.includes(ts(6)),false)
const max=Number.MAX_SAFE_INTEGER
function run(items,failed=0,p=95){
  return monitor({start,step,count:1,percentile:p,routes:[{id:'a',name:'A',points:[{at:start,durations:items,failed}]}]}).inspect(start)
}
assert.equal(run([[.25,9],[17.04,1],[.25,10]],0,95).latency,.25)
assert.equal(run([[.25,9],[17.04,1],[.25,10]],0,96).latency,17.04)
assert.equal(run([[0,1]],1).rate,1)
assert.equal(run([[0,1]],1).latency,0)
for(const p of [1,5,50,95,96,99,100]){
  const n=Number((BigInt(max)*BigInt(p)+99n)/100n)
  assert.equal(run([[65,n-1],[99,max-n+1]],0,p).latency,99)
  if(p<100)assert.equal(run([[65,n],[99,max-n]],0,p).latency,65)
}
const route=routes[0],entry=route.points[0]
for(const bad of [{start:'0'},{count:0},{step:0},{step:.32},{step:500},{count:10001},{count:NaN},
  {start:Infinity},{start:ts(1)+1},{percentile:0},{percentile:99.1},{percentile:101},
  {routes:[]},{routes:[route,route]},{routes:[{...route,id:' '}]},{routes:[{...route,points:[entry,entry]}]},
  {routes:[{...route,points:[{...entry,at:ts(6)}]}]},{routes:[null]}])
  assert.throws(()=>monitor({...data,...bad}))
for(const bins of [[[2,0]],[[1,1],[3,max]],[[.5,NaN]],[[3,-1]],[[Infinity,1]],[[-.1,1]],[[400]],[null],[[0,2,3]],new Array(1),[]])
  assert.throws(()=>run(bins,3))
assert.throws(()=>run([[18,12]],2.5))
assert.throws(()=>run([[18,12]],-1))
assert.throws(()=>run([[18,12]],13))
const changed=structuredClone(data),snapshot=monitor(changed)
changed.routes[0].points[0].durations[0][0]=1777
changed.routes[0].name='Different'
assert.deepEqual(snapshot.inspect(start),point(0))
const overflow=monitor({start,step,count:1,routes:[1,2].map(n=>({id:String(n),name:'A',points:[{at:start,durations:[[1,max]],failed:max}]}))})
assert.throws(()=>overflow.inspect(start))
assert.throws(()=>overflow.series())
assert.equal(overflow.inspect(start,['2']).calls,max)

let seed=172
const rand=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n
let checks=0
for(let test=0;test<60;test++){
  const count=21,percentile=[1,50,90,95,99,100][test%6]
  const ids=['a','b','c','d','e']
  const routes=ids.map(id=>({id,name:'Sample',points:[]}))
  const cells=Array.from({length:count},(_,i)=>routes.map(route=>{
    if(!rand(12))return null
    const observed=Array.from({length:rand(19)},()=>rand(170)/4)
    const failed=rand(observed.length+1)
    const bins=new Map()
    for(const t of observed)bins.set(t,(bins.get(t)??0)+1)
    route.points.unshift({at:ts(i),durations:[...bins],failed})
    return {observed,failed}
  }))
  const model=monitor({start,step,count,percentile,routes})
  for(const scope of [ids,ids.slice(0,2),['d']]){
    const series=model.series(scope)
    for(const [i,s]of series.entries()){
      const {rows,...detail}=model.inspect(ts(i),scope)
      assert.deepEqual(detail,s)
      const list=scope.map(id=>cells[i][ids.indexOf(id)])
      const known=list.filter(Boolean)
      const raw=known.flatMap(v=>v.observed).sort((a,b)=>a-b)
      const failures=known.reduce((n,x)=>n+x.failed,0)
      const complete=known.length===scope.length
      assert.equal(s.at,ts(i))
      assert.equal(s.end,ts(i+1))
      assert.equal(s.reported,known.length)
      assert.equal(s.calls,complete?raw.length:null)
      assert.equal(s.failed,complete?failures:null)
      assert.equal(s.rate,complete&&raw.length?failures/raw.length:null)
      assert.equal(s.latency,complete&&raw.length?raw[Math.ceil(raw.length*percentile/100)-1]:null)
      assert.deepEqual(rows.map(r=>r.calls),list.map(v=>v?.observed.length??null))
      checks++
    }
  }
}

const cases=[
  'Build a dashboard for our engineering team to monitor API latency and errors.',
  'Show HTTP latency by minute in a monitoring dashboard',
  'Monitor API latency and server errors together over time.',
  'A console to monitor p99 and timeout rates for each endpoint.',
  'Our on-call engineers need charts showing HTTP response times and 5xx errors.',
  'Track backend latency and server error rates on a dashboard.',
  'Monitor the API failure rate over time',
  'Look at the p95 for each API route on the dashboard.',
  'API latency and error rate dashboard',
  'Performance dashboard showing response times for microservices',
  'Compare HTTP failures per minute in an internal tool',
  'Monitor response times across API endpoints',
  'Break down API errors per minute in the dashboard',
  'Engineering dashboard showing failed requests by endpoint over time.',
  'Dashboard to monitor traffic and 5xx errors',
  'Ein Dashboard für Latenz und Fehlerrate unserer API.',
  'Überwache die Antwortzeit pro Endpunkt im Dashboard',
  'API-Monitoring mit p95 und Fehlerraten',
  'Wir wollen unsere API-Latenz und die 5xx-Fehler überwachen.',
  'Interne Ansicht für die Antwortzeiten der Schnittstellen.',
  'Monitoring für die Latenz unserer Server',
  'API-Dashboard mit Fehlerquote je Route',
  'Entwickler-Dashboard mit Perzentilen und API-Antwortzeiten',
  'Eine Konsole zum Überwachen der API-Fehlerrate.',
  'Latenzen und Fehlerraten im Zeitverlauf für HTTP-Anfragen überwachen.'
]
const against=[
  'Landing page for a service monitoring API latency',
  'Product page for an API monitoring tool that displays errors per minute.',
  'Pricing page for API latency and error monitoring',
  'App portfolio with our API monitoring dashboard.',
  'Read an article about our API latency dashboard',
  'Tutorial for analysing HTTP error rates.',
  'Produktseite für ein Dashboard zur Überwachung der API-Latenz',
  'Wir wollen unser API-Monitoring mit Antwortzeiten auf einer Landingpage vorstellen.',
  'Monitor delivery routes for address errors.',
  'Build a dashboard to track our response times for customer requests.',
  'Compare the latency of parallel requests in a dashboard.',
  'Dashboard to review support tickets about API errors and assign them in bulk.',
  'Unsere Kundenanfragen mit langen Antwortzeiten sortieren und zuweisen.',
  'Build a dashboard to compare the shipping costs of our delivery routes',
  'Build a maintenance scheduler for the server team',
  'Build an API to calculate error rates',
  'Create a dashboard comparing sales by shop over time',
  'Track sales opportunities for our API platform.',
  'Dashboard with customer churn and retention',
  'A tool with a waterfall of parallel API calls',
  'Plan a flight route with live updates.',
  'Monitor server bills by cost centre.',
  'SaaS dashboard to track API usage and plan limits',
  'Build a website for a studio that provides API monitoring with response time reports.',
  'Help me design a mobile keyboard with low latency',
  'Admin dashboard to assign incidents for API latency to team members'
]
for(const offer of cases){
  const task=fromRequest(offer,{noImagegen:true})
  assert.deepEqual([task.kind,task.context,task.direction.id],['dashboard','monitor','live'],offer)
  const brief={offer,reader:'Support engineer',proof:'Pick a minute and compare the endpoints behind the error count.',action:'Inspect minute',media:'data',sections:[
    ['workspace','Align response times and server errors, then inspect one minute.','data',2],
    ['action','Reconcile the selected requests with one status group.','data',1]
  ]}
  const chosen=studiesFor('dashboard',brief)
  assert.equal(chosen.workspace.name,'monitor',offer)
  assert(chosen.board.includes('R110'),offer)
  for(const motion of ['calm','still'])
    assert.deepEqual(recommend(readBrief('dashboard',{...brief,motion})).map(t=>t.name),['monitor'],offer)
  assert.equal(fromRequest(offer,{kind:'portfolio'}).kind,'portfolio')
}
for(const offer of against)assert.notEqual(fromRequest(offer).context,'monitor',offer)
console.log('PASS '+checks+' pooled intervals and '+(cases.length+against.length)+' monitoring briefs')
