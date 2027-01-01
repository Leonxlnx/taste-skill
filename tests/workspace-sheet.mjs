import assert from 'node:assert/strict'
import {createSheet,applySheet} from '../skills/taste-skill/assets/workbook/worksheet/worksheet.mjs'

const data={
  columns:[{id:'east',label:'East',max:240},{id:'west',label:'West'},{id:'south',label:'South'}],
  rows:[
    {id:'T80',label:'Chalk',cells:{east:21,west:35,south:null}},
    {id:'T82',label:'Pine',cells:{east:11,west:13,south:18}},
    {id:'T84',label:'Chalk',cells:{east:4,west:0,south:0},locked:['east']}
  ]
}
const supply=structuredClone(data)
const model=createSheet(supply)
supply.rows[0].cells.east=3
supply.columns.reverse()
supply.rows[2].locked.length=0
assert.equal(model.value('T80','east'),21)
assert.equal(model.locked('T84','east'),true)
assert.equal(model.value('T80','south'),null)
assert.throws(()=>model.value('Chalk','east'))
assert.throws(()=>createSheet({...data,rows:[data.rows[0],data.rows[0]]}))
assert.throws(()=>createSheet({...data,columns:[data.columns[1],data.columns[1]]}))
assert.throws(()=>createSheet({rows:new Array(1),columns:data.columns}))
for(const bad of [{south:NaN},{east:'5'},{east:-1},{south:1.9},{east:241},{west:undefined}]){
  const copy=structuredClone(data)
  Object.assign(copy.rows[2].cells,bad)
  assert.throws(()=>createSheet(copy))
}
const view={rows:['T82','T80'],columns:['south','east']}
const result=model.paste('T82','south','12\t20\r\n0\t30\r\n',view)
assert(result.ok)
assert.equal(result.cells.length,4)
result.cells[0].to=99
result.cells.reverse()
const patch=[
  {row:'T80',column:'east',from:21,to:30},{row:'T80',column:'south',from:null,to:0},
  {row:'T82',column:'east',from:11,to:20},{row:'T82',column:'south',from:18,to:12}
]
assert.deepEqual(model.changes(),patch)
assert.equal(model.value('T82','west'),13)
assert.equal(model.changed('T80','south'),true)
const ok=applySheet(data,patch)
assert.deepEqual(ok,{ok:true,cells:patch})
assert.equal(data.rows[0].cells.south,null)
const other=structuredClone(data)
other.rows[1].cells.south=0
assert.deepEqual(applySheet(other,patch),{ok:false,code:'stale',row:'T82',column:'south'})
other.rows[1].locked=['south']
assert.equal(applySheet(other,patch).code,'locked')
assert.equal(applySheet(data,patch.concat(patch[0])).code,'duplicate')
assert.equal(applySheet(data,[{...patch[0],to:'5'}]).code,'invalid')
assert.equal(applySheet(data,[{...patch[0],to:850}]).code,'range')
assert.equal(model.undo().length,4)
assert.equal(model.value('T80','south'),null)
assert.deepEqual(model.changes(),[])
assert.equal(model.canRedo,true)
for(const [row,col,tsv,code,order] of [
  ['T80','west','2\t\n3\t2','invalid'],
  ['T80','east','1\t2\n3','shape'],
  ['T80','south','7\t8','bounds'],
  ['T82','east','8\t3\n4\t9','locked'],
  ['T80','east','1\n6','bounds',view],
  ['T80','west','0','bounds',view],
  ['T80','east','1','duplicate',{rows:['T80','T80']}],
  ['T80','east','1','unknown',{columns:['nope']}],
  ['T80','east','1'.repeat(262145),'size'],
  ['T80','east','','empty']
]){
  assert.equal(model.paste(row,col,tsv,order).code,code,tsv.slice(0,20))
  assert.deepEqual(model.changes(),[])
  assert.equal(model.canRedo,true)
}
const at=value=>({row:'T80',column:'east',value})
for(const input of [-7,241,Infinity,1.5,NaN,null,undefined,'',' ','-17','2.1','2,2','1e2','+3','=1+1','0x10','4pcs',true,{},['17'],2n]){
  assert.equal(model.edit([at(input)]).ok,false)
}
assert.equal(model.edit([at(9),at(4)]).code,'duplicate')
assert.equal(model.edit([at(9),{row:'unknown',column:'east',value:8}]).code,'unknown')
assert.equal(model.canUndo,false)
assert.equal(model.redo().length,4)
assert.deepEqual(model.changes(),patch)
model.undo()
assert.deepEqual(model.edit([at(' 00021 ')]),{ok:true,cells:[]})
assert.ok(model.canRedo)
model.edit([at('0')])
assert.equal(model.canRedo,false)
assert.equal(model.value('T80','east'),0)
model.discard()
assert.equal(model.canUndo,false)
assert.equal(model.value('T80','east'),21)

// IDs can contain punctuation. A composite key built with a separator or
// a plain object indexed by IDs would conflate these two coordinates.
const cols=['a:b','b','__proto__','constructor']
const ids=['x','x:a','__proto__','toString']
const odd={columns:cols.map(id=>({id,label:id})),rows:ids.map(id=>({id,label:id,cells:Object.fromEntries(cols.map(c=>[c,0]))}))}
const indexed=createSheet(odd)
assert(indexed.paste('x','a:b','1\t2\t3\t4\n5\t6\t7\t8\n9\t10\t11\t12').ok)
assert.equal(indexed.value('x','a:b'),1)
assert.equal(indexed.value('x:a','b'),6)
assert.equal(indexed.value('__proto__','constructor'),12)
assert.equal(applySheet(odd,indexed.changes()).cells.length,12)

// Repeat permutations to exercise non-contiguous target ranges after
// multiple filters. Compare the patch afresh after every undo.
for(let i=0;i<60;i++){
  const order={rows:ids.filter((_,k)=>k!==i%4),columns:cols.filter((_,k)=>k!==(i+1)%4)}
  if(i%2)order.rows.reverse()
  if(i%3)order.columns.reverse()
  const before=indexed.changes()
  assert(indexed.paste(order.rows[1],order.columns[0],'81\t82\n83\t84',order).ok)
  assert.equal(indexed.value(order.rows[2],order.columns[1]),84)
  assert.equal(indexed.undo().length,4)
  assert.deepEqual(indexed.changes(),before)
}
for(let n=0;n<124;n++)model.edit([at(n)])
let i=0
while(model.canUndo){model.undo();i++}
assert.equal(i,100)
model.discard()
assert.deepEqual(model.changes(),[])
console.log('PASS Keyed sheet edits, missing versus zero, protected records, stale patches and 60 reordered pastes')
