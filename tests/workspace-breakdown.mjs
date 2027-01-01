// node tests/workspace-breakdown.mjs
import assert from 'node:assert/strict'
import {breakdown} from '../skills/taste-skill/assets/workbook/breakdown/breakdown.mjs'
import {fromRequest} from '../skills/taste-skill/scripts/lib/requests.mjs'
import {workspaceTask} from '../skills/taste-skill/scripts/lib/workspace.mjs'
import {words} from '../skills/taste-skill/scripts/lib/collection.mjs'

const periods=Array.from({length:4},(_,i)=>({id:String(i),current:'Week '+(i+5),previous:'Week '+(i+1),unfinished:i===3}))
const groups=[
  {id:'a',name:'Market',current:[100,0,9,47],previous:[100,15,null,88]},
  {id:'b',name:'Market',current:[200,150,80,10],previous:[100,150,100,10]},
  {id:'c',name:'Hill',current:[null,null,-99,1],previous:[80,null,0,9]}
]
const source={periods,groups}
const result=breakdown(source)
const all=result.inspect()
assert.equal(all.current,431)
assert.equal(all.previous,465)
assert.equal(all.matched,6)
assert.equal(all.expected,12)
assert.equal(all.missing,3)
assert.equal(all.unfinished,3)
assert.equal(all.change,-34)
assert.equal(all.fraction,-34/465)
assert.equal(all.rows[0].change,-15)
assert.equal(all.rows[1].change,80)
assert.equal(all.rows[2].fraction,null)
assert.deepEqual(result.series().map(t=>t.change),[100,-15,-119,null])
assert.deepEqual(result.series(['a']).map(t=>t.current),[100,0,null,null])
assert.equal(result.inspect(2,['a']).matched,0)
assert.equal(result.inspect(1,['a']).fraction,-1)
assert.equal(result.inspect(2,['c']).previous,0)
assert.equal(result.inspect(2,['c']).change,-99)
assert.equal(result.inspect(3).current,null)
assert.equal(result.inspect(3).previous,null)
assert.equal(result.inspect(3).change,null)
assert.equal(result.inspect(3).unfinished,3)
assert.equal(result.inspect(null,[]).change,null)
assert.equal(result.inspect(null,[]).expected,0)
assert.equal(result.inspect(null,new Set(['b'])).change,80)
assert.deepEqual(result.inspect(null,['a','a']),result.inspect(null,['a']))
assert.deepEqual(result.gaps(0).map(g=>g.reason),['current'])
assert.deepEqual(result.gaps(1).map(g=>g.reason),['both'])
assert.deepEqual(result.gaps(2).map(g=>g.reason),['previous'])
assert.deepEqual(result.gaps(3,['b','a']).map(g=>g.reason),['unfinished','unfinished'])
assert.equal(result.gaps(null,['a'])[0].current,9)
assert.equal(result.gaps().length,all.expected-all.matched)
assert.throws(()=>result.inspect(null,'a'))
assert.throws(()=>result.inspect(null,['missing']))
assert.throws(()=>result.gaps(4))
assert.throws(()=>result.inspect(NaN))
assert.throws(()=>result.inspect(1.5))
assert.throws(()=>result.inspect(-1))
assert.throws(()=>result.inspect('0'))
for(const data of [
  {},{periods},{...source,groups:[]},{...source,groups:[groups[0],groups[0]]},
  {...source,periods:[periods[0],periods[0],...periods.slice(2)]},
  {...source,groups:[{...groups[1],current:[1,2,3]}]},
  {...source,groups:[{...groups[0],id:''}]},
  {...source,groups:[{...groups[0],name:'   '}]},
  {...source,periods:[{...periods[0],unfinished:1},...periods.slice(1)]}
])assert.throws(()=>breakdown(data))
for(const v of [NaN,false,'10',1.8,undefined,Number.MAX_SAFE_INTEGER+1])
  assert.throws(()=>breakdown({...source,groups:[{...groups[0],previous:[0,0,v,0]}]}))
const single=(a,b)=>breakdown({periods:[periods[0]],groups:[{id:'one',name:'A',current:[a],previous:[b]}]})
assert.equal(single(0,0).inspect().fraction,null)
assert.equal(single(17,-4).inspect().fraction,null)
assert.equal(single(-17,4).inspect().change,-21)
assert.throws(()=>single(Number.MAX_SAFE_INTEGER,-1).inspect())
groups[1].current[0]=50
periods[0].unfinished=true
all.rows[0].current=-9
result.gaps(2)[0].period.id='edited'
assert.equal(result.inspect().change,-34)
assert.equal(result.inspect().rows[0].current,100)
assert.equal(result.series()[2].period.id,'2')

// Compare totals against a separately expanded ledger, also after a filter.
let seed=71, tested=0
const random=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n)
for(let t=0;t<120;t++){
  const n=1+random(29)
  const periods=Array.from({length:n},(_,i)=>({id:'day-'+i,current:'Now '+i,previous:'Then '+i,unfinished:random(17)===0}))
  const values=()=>Array.from({length:n},()=>random(10)===0?null:random(10000)-2000)
  const groups=Array.from({length:2+random(30)},(_,i)=>({id:String(i),name:'Store '+i,current:values(),previous:values()}))
  const model=breakdown({periods,groups})
  const chosen=groups.filter(()=>random(4)!==0)
  const ids=chosen.map(row=>row.id).reverse()
  for(const index of [null,random(n)]){
    const snapshot=model.inspect(index,ids)
    const source=chosen.flatMap(g=>periods.map((p,i)=>[i,p.unfinished,g.current[i],g.previous[i]]))
      .filter(([i])=>index===null||index===i)
    const pairs=source.filter(([,pending,a,b])=>!pending&&a!==null&&b!==null)
    assert.equal(snapshot.expected,source.length)
    assert.equal(snapshot.matched,pairs.length)
    assert.equal(snapshot.matched+snapshot.unfinished+snapshot.missing,source.length)
    assert.equal(model.gaps(index,ids).length,source.length-pairs.length)
    const delta=pairs.length?pairs.reduce((x,[,,a,b])=>x+a-b,0):null
    assert.equal(snapshot.change,delta)
    assert.equal(snapshot.rows.reduce((x,v)=>x+(v.change||0),0),delta||0)
    if(index===null)assert.equal(model.series(ids).reduce((x,v)=>x+(v.change||0),0),delta||0)
    tested++
  }
}
const positive=[
  'Build a dashboard for our bookshops to see how sales changed by location in the last four weeks.',
  'Compare net sales to the previous month and see which products drove the change in our ecommerce dashboard.',
  'Bau ein Dashboard für unsere Läden, das den Umsatz pro Filiale mit dem Vorjahr vergleicht.',
  'A work dashboard to understand ticket volume by team and previous period.',
  'Inventory report to compare weekly sales across stores',
  'Build a quarterly sales report',
  'Build a tool for tracking our online shop sales and returns.',
  'Make a chart of page views vs. last week and break it down by traffic source.',
  'An energy dashboard showing power use for each building last month compared to the month before.',
  'Erstelle eine Übersicht über unsere Monatsumsätze nach Standort.',
  'Wir brauchen ein Umsatzdashboard für unsere Filialen.',
  'Create a sales dashboard for all branches with period and category filters.'
]
for(const prompt of positive)assert.equal(fromRequest(prompt).context,'breakdown',prompt)
const negative=[
  'Build a marketing page for our sales analytics dashboard',
  'Make a sale page for the summer collection',
  'Design the home page for a company with revenue growth',
  'Make a dashboard to assign sales orders in bulk each week',
  'Sales forecast dashboard for next year',
  'Support inbox for questions about weekly sales where we can draft replies',
  'A sales conversion funnel dashboard by revenue',
  'Show chart of weekly completed orders on the public landing page',
  'Come up with a portfolio for a studio making sales dashboards',
  'Build a dashboard with inventory counts we can edit by location',
  'Sales team schedule for the shared meeting rooms',
  'Compare customer retention by monthly signup cohort and sales',
  'Webseite für ein Tool zum Vergleich der Umsatzzahlen',
  'Produce a quarterly report on rainfall'
]
for(const prompt of negative)assert.notEqual(workspaceTask(words(prompt)),'breakdown',prompt)
console.log('PASS',tested,'matched-group and date checks, plus',positive.length+negative.length,'short brief cases')
