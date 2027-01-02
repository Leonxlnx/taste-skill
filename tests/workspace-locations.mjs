import assert from 'node:assert/strict'
import {capacityOrder,frame,locations,projector,targets,transferLoad} from '../skills/taste-skill/assets/workbook/locations/locations.mjs'
import {fromRequest} from '../skills/taste-skill/scripts/lib/requests.mjs'
const read=s=>fromRequest(s,{noImagegen:true})
for(const offer of [
  'Show the stations that need rebalancing first on the map.',
  'Wir brauchen eine Betriebszentrale, um den Füllstand unserer Automaten zu überwachen.',
  'Show operational status in a map and list of depots on our dashboard.',
  'Interne Übersicht unserer Standorte mit Karte und Status.',
  'Build a dashboard to select a branch from a map and inspect its row.'
]){
  const plan=read(offer)
  assert.deepEqual([plan.kind,plan.context,plan.direction.id],['dashboard','locations','map'],offer)
}
for(const offer of [
  'Landing page for our operations platform with a map of outages by location.',
  'A store locator web app that shows stock on a map with pins.',
  'Find the nearest charging station and show its status on a map.',
  'Landingpage für unsere Leitstelle mit einer Karte und einer Liste aller Fahrzeuge.',
  'Bau eine interne Liste der Standorte mit freien Plätzen ohne Kartenansicht.',
  'Fahrplan für eine Radreise mit Stationen auf der Karte.',
  'Dashboard to compare the change in sales by store.',
  'Street photography portfolio of subway stations on a map.',
  'Build a searchable map of bookshops for visitors.',
  'Internal route planner with several depots, markers and a map of all branches.',
  'Monitor API latency for all regions and inspect the slowest route.',
  'Dashboard with store gift card status in a table.'
])assert.notEqual(read(offer).context,'locations',offer)
const close=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' vs '+b)
const world=projector([-180,-85.05112877980659,180,85.05112877980659])
close(world([0,0]).x,.5)
close(world([0,0]).y,.5)
close(world([90,66.51326044311186]).x,.75)
close(world([90,66.51326044311186]).y,.25)
assert.equal(world([0,89]),null)
const seam=projector([170,-10,-170,10])
for(const longitude of [-180,180])close(seam([longitude,0]).x,.5)
close(seam([-175,0]).x,.75)
assert.equal(seam([160,0]),null)
assert.equal(seam([178,12]),null)
assert.throws(()=>world([181,0]))
assert.throws(()=>world([0,NaN]))
assert.throws(()=>projector()([-1,1]))
assert.throws(()=>projector([1,0,1,1]))
assert.throws(()=>projector([1,2,3,1]))
assert.throws(()=>projector([0,0,20,90]))
assert.throws(()=>projector([0,'0',20,30]))
const base={name:'Schönhauser Straße',status:'Available',area:'North',reading:'1 / 12',tone:'neutral'}
const rows=['b','a','c','d'].map((id,i)=>({...base,id,rank:i<2?2-i:null,point:[[.1,.2],[.1,.2],[1,1],null][i]}))
const m=locations({rows})
assert.equal(m.view().selected.id,'a')
assert.equal(m.select('b').selected.id,'b')
assert.equal(m.filter('STRASSE schonhauser').rows.length,4)
assert.equal(m.filter('no such district').hidden,true)
assert.equal(m.filter('').selected.id,'b')
assert.throws(()=>m.update([rows[0],rows[0]]))
assert.equal(m.view().selected.id,'b')
assert.throws(()=>m.select('gone'))
assert.throws(()=>locations({rows,selected:'gone'}))
assert.throws(()=>locations({rows:[{...base,id:'a',point:[.5]}]}))
assert.throws(()=>locations({rows:[{...base,id:'a',rank:-4}]}))
assert.throws(()=>locations({rows:[{...base,id:'a',marker:'12345'}]}))
assert.throws(()=>locations({rows:[{...base,id:'a',status:''}]}))
assert.equal(m.update([...rows].reverse()).selected.id,'b')
assert.equal(m.update(rows.slice(1)).selected,null)
assert.equal(m.select('d').selected.place,'missing')
const outside=locations({rows:[{...base,point:[12,7],id:'f'}],bounds:[13,6,16,8]})
assert.equal(outside.view().selected.place,'outside')
assert.deepEqual(frame(outside.view().rows,100,100,250,203).points,[])
assert.deepEqual(locations({rows:[]}).view(),{total:0,hidden:false,selected:null,query:'',rows:[]})
assert.throws(()=>frame([],1,0,100,100))
assert.throws(()=>frame([],1,1,100,100,{x:NaN,y:0,zoom:1}))
assert.throws(()=>targets([],0,100))
let seed=28071
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const sites=Array.from({length:140},(_,i)=>({id:String(i),xy:{x:random()*.4+.41,y:random()*.3+.26}}))
sites[0].xy=sites[1].xy
sites[2].xy={x:0,y:0}
sites[3].xy={x:1,y:1}
let measured=0
for(const [w,h] of [[288,375],[390,210],[1120,626],[1100,380],[417,1030],[200,200]]){
  for(const [a,b] of [[768,768],[1600,800],[600,1400]]){
    for(const camera of [null,{x:.54,y:.3,zoom:2},{x:0,y:0,zoom:5},{x:1,y:1,zoom:1}]){
      const f=frame(sites,w,h,a,b,camera)
      close(f.width*b/a,f.height)
      if(!camera)assert.equal(f.points.length,sites.length)
      for(const {id,xy} of f.points){
        close(f.left+f.width*sites[id].xy.x,w*xy.x)
        close(f.top+f.height*sites[id].xy.y,h*xy.y)
        measured++
      }
      const groups=targets(f.points,w,h)
      assert.deepEqual(groups.flatMap(g=>g.ids).sort(),f.points.map(t=>t.id).sort())
      for(const [i,t] of groups.entries()){
        assert(t.x>=22&&t.y>=22&&t.x<=w-22&&t.y<=h-22)
        for(const v of groups.slice(i+1))assert(Math.abs(t.x-v.x)>=44||Math.abs(t.y-v.y)>=44)
      }
    }
  }
}
const at=1_798_900_000_000,policy={at,maxAgeMs:120000,measure:'available',belowOrEqual:20,target:50}
const point={measuredAt:at,id:'a',capacity:200,count:0}
const tests=[point,{...point,id:'b',capacity:10,count:1},{...point,id:'c',capacity:40,count:1},
  {...point,id:'d',capacity:40,count:1},{...point,id:'e',capacity:10,count:2,measuredAt:at-policy.maxAgeMs},
  {...point,id:'f',count:null},{...point,id:'g',count:0,measuredAt:at-policy.maxAgeMs-1},
  {...point,id:'h',count:0,measuredAt:at+1},{...point,id:'i',closed:true},{...point,id:'j',measuredAt:null},
  {...point,id:'k',capacity:0},{...point,id:'l',capacity:21,count:20}]
const readings=capacityOrder([...tests].reverse(),policy)
assert.deepEqual(readings.filter(t=>t.rank).map(t=>[t.id,t.need]),[['a',100],['c',19],['d',19],['b',4],['e',3]])
for(const [id,state] of Object.entries({f:'missing',g:'stale',h:'future',i:'closed',j:'missing',k:'missing'})){
  assert.deepEqual(readings.find(t=>t.id===id),{id,state,value:null,need:null,rank:null})
}
assert.deepEqual(capacityOrder(tests,{...policy,measure:'space',rounding:'down'})[0],
  {id:'l',state:'due',value:1,need:9,rank:1})
for(const update of [{capacity:-1},{capacity:1,count:2},{count:-2},{count:1.5},{closed:'false'},{measuredAt:'now'}])
  assert.throws(()=>capacityOrder([{...point,...update}],policy))
for(const update of [{target:20},{target:101},{belowOrEqual:-1},{rounding:'none'},{maxAgeMs:-1},{measure:'free'}])
  assert.throws(()=>capacityOrder(tests,{...policy,...update}))
assert.throws(()=>capacityOrder([point,point],policy))
let checked=0
for(let n=1;n<100;n++){
  for(let count=0;count<=n;count++){
    const source=[{...point,count,capacity:n}]
    const a=capacityOrder(source,policy)[0],b=capacityOrder(source,{...policy,measure:'space',rounding:'down'})[0]
    const goal=Math.ceil(n/2)
    assert.equal(a.need,count*5<=n?goal-count:0)
    assert.equal(b.need,count*5>=n*4?count-goal:0)
    assert(a.need>=0&&b.need>=0&&a.need*b.need===0)
    assert.equal(a.value+b.value,n)
    checked++
  }
}
assert.deepEqual(transferLoad([-9,11]),{start:2,finish:0,peak:11,after:[11,0]})
assert.deepEqual(transferLoad([11,-9]),{start:11,finish:9,peak:11,after:[0,9]})
assert.deepEqual(transferLoad([]),{start:0,finish:0,peak:0,after:[]})
assert.throws(()=>transferLoad([.5]))
assert.throws(()=>transferLoad([Number.MAX_SAFE_INTEGER,-Number.MAX_SAFE_INTEGER,-1]))
for(let n=0;n<1000;n++){
  const changes=Array.from({length:1+Math.floor(random()*16)},()=>Math.floor(random()*21)-10)
  const {start,finish,peak,after}=transferLoad(changes)
  let current=start
  for(const [i,change] of changes.entries()){
    current-=change
    assert.equal(after[i],current)
    assert(current>=0)
  }
  assert.equal(peak,Math.max(start,...after))
  assert.equal(finish,current)
  assert(start===0||Math.min(...after)===0,'Load could be smaller')
}
console.log('PASS Location intent, stable IDs, projected points',measured,'and paired occupancy decisions',checked)
