import assert from 'node:assert/strict'
import { fromRequest } from '../skills/taste-skill/scripts/lib/requests.mjs'
import { readBrief } from '../skills/taste-skill/assets/workbook/brief.mjs'
import { recommend } from '../skills/taste-skill/assets/workbook/bindings.mjs'
import { studiesFor } from '../skills/taste-skill/scripts/lib/section-studies.mjs'
import { rates } from '../skills/taste-skill/assets/workbook/cohort/cohort.mjs'
import { register,review,pinTargets } from '../skills/taste-skill/assets/workbook/proofing/proofing.mjs'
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
  if(name==='queue')assert(!picked.board.length)
  if(name==='cohort')assert(picked.board.includes('R110'))
  assert.equal(recommend(readBrief('dashboard',brief))[0]?.name,name)
  if(name!=='queue')assert.equal(fromRequest(offer,{kind:'portfolio'}).kind,'portfolio')
}
for(const text of [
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
