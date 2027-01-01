import assert from 'node:assert/strict'
import {checkOutcomes} from '../skills/taste-skill/scripts/lib/outcomes.mjs'

const row=(id,value,eligible=true)=>({id,value,eligible})
const rank=(picked,rows,order='max')=>({type:'rank',order,picked,rows})
const effect=(target,confirmed,success,discarded=false)=>({type:'effect',target,confirmed,success,discarded,requested:'new'})
const passes=[
 rank('first',[row('first',0),row('other',-1),row('off',4,false)]),
 rank('second',[row('first',12),row('second',12)],'min'),
 rank(null,[row('hidden',0,false)]),rank(null,[]),
 effect('storage','new',true,true),effect('calendar',null,false),effect('message',null,false),
 effect('file','new',true)
]
assert.deepEqual(checkOutcomes(passes),{ranks:4,effects:4,failed:0,findings:[]})
const invalid=[
 rank('hidden',[row('hidden',0,false)]),rank('x',[row('x',1,false),row('good',0)]),
 rank(null,[row('a',1)]),rank('a',[row('a',21),row('b',null)]),
 rank('a',[row('a',22),row('b',23)]),
 effect('calendar',null,true),effect('order',null,true,true),effect('storage','earlier',true),
 effect('message','new',false)
]
const data=checkOutcomes([...passes,...invalid])
assert.equal(data.failed,invalid.length)
assert.deepEqual([...new Set(data.findings.map(f=>f.index))],invalid.map((_,i)=>passes.length+i+1))
assert.doesNotMatch(JSON.stringify(data),/hidden|earlier|other|second/)
const large=Array.from({length:20000},(_,i)=>row('ref'+i,i,i%2===0))
assert.equal(checkOutcomes([rank('ref19998',large),rank('ref19998',large.toReversed())]).failed,0)
assert.equal(checkOutcomes([rank('ref9998',large),rank('ref9998',large,'min')]).failed,2)
for(const bad of [
 [], {}, [null], Array(201).fill(passes[0]),[{type:'anything'}],
 [rank('x',[row('x','12')])],[rank('x',[row('x',12),row('x',0)])],
 [rank('x',[row('x',0,1)])],[rank('x',[row('x',NaN)])],[rank('x',[],'minimize')],
 [rank('',[])],[effect('other',undefined,false)],[effect('order',null,1)],[effect('order',null,false,'no')],
 [effect('account',null,false)],[{...effect('message',null,false),requested:null}]
])assert.throws(()=>checkOutcomes(bad))
console.log('PASS independently ranked results and handoffs, including ties, empty filters, missing values, contested saves and late replies')
