// Public-page basket model and routing. No browser, commerce service or payment.
import assert from 'node:assert/strict'
import {createBasket} from '../skills/taste-skill/assets/workbook/basket/basket.mjs'
import {recommend} from '../skills/taste-skill/assets/workbook/bindings.mjs'

const items=[
  {id:'linen-big',label:'Cloth',variant:'Large',price:2200,stock:5},
  {id:'linen-med',label:'Cloth',variant:'Medium',price:1700,stock:12},
  {id:'sample',label:'Color sample',price:0,stock:1},
  {id:'__proto__',label:'Tray',price:7300,stock:8},
  {id:'linen-small',label:'Cloth',price:1400,stock:0}
]
for (const alt of [{id:''},{id:' bad'},{id:'linen-med'},{price:null},{price:1.2},{price:-1},
  {price:2**52,stock:2},{stock:-1},{stock:1.2},{stock:null},{label:{}},{variant:false}]) {
  assert.throws(()=>createBasket([{...items[0],...alt},items[1]]),TypeError)
}
let accessed=false
const test=createBasket(items,{storage:()=>{accessed=true;throw Error('Never')}})
assert.equal(test.save().persistent,false)
assert.equal(accessed,false)
const bulk=test.add([{id:'linen-big',quantity:2},{id:'linen-med'},{id:'linen-big'},{id:'sample'}])
assert.equal(bulk.quantity,5)
assert.equal(bulk.subtotal,8300)
assert.equal(bulk.lines.length,3)
assert.equal(bulk.lines[0].quantity,3)
bulk.lines[0].price=2
assert.equal(test.read().lines[0].price,2200)
for(const line of [{id:'linen-small'},{id:'unknown'},{id:'linen-big',quantity:3},null,
  {id:'sample',quantity:-2},{id:'linen-med',quantity:.5},{id:'sample',quantity:0}]){
  const before=test.read()
  assert.throws(()=>test.add([{id:'linen-med'},line]),RangeError)
  assert.deepEqual(test.read(),before)
}
assert.equal(test.undo().quantity,0)
assert.equal(test.undo().quantity,0)
assert.equal(test.set('__proto__',1).subtotal,7300)
assert.throws(()=>test.set('missing',0))
const hi=createBasket([1,2].map(n=>({id:String(n),label:'A',stock:1,price:2**52})))
assert.throws(()=>hi.add([{id:'1'},{id:'2'}]))
assert.equal(hi.read().quantity,0)

let raw=null, blocked=true, full=false, silent=false
const db={
  getItem(key){assert.equal(key,'fixture');return raw},
  setItem(key,next){assert.equal(key,'fixture');if(full)throw Error('full');if(!silent)raw=next},
  removeItem(key){assert.equal(key,'fixture');if(full)throw Error('denied');raw=null}
}
const prefs={key:'fixture',storage:()=>{if(blocked)throw Error('off');return db}}
const a=createBasket(items,prefs)
assert.equal(a.read().issue,'unavailable')
a.set('linen-big',1)
assert.equal(a.save().saved,false)
assert.equal(a.read().quantity,1)
blocked=false
assert(a.save().saved)
assert.deepEqual(JSON.parse(raw),[1,[['linen-big',1]]])
const second=createBasket(items,prefs)
full=true
a.add([{id:'linen-med',quantity:3}])
assert.equal(a.save().issue,'unavailable')
assert(!a.read().saved)
assert.equal(a.read().subtotal,7300)
assert.equal(createBasket(items,prefs).read().quantity,1)
full=false
silent=true
assert.equal(a.save().issue,'unconfirmed')
assert.equal(a.read().quantity,4)
silent=false
assert(a.save().saved)
assert.deepEqual(a.read().lines,createBasket(items,prefs).read().lines)
second.set('linen-med',1)
assert.equal(second.check().issue,'changed')
assert.equal(second.save().issue,'changed')
assert.equal(second.read().quantity,2)
assert.equal(second.load().quantity,4)
assert(!second.read().canUndo)
const cheaper=createBasket(items.map(x=>({...x,price:x.price?x.price-100:0})),prefs)
assert.equal(cheaper.read().subtotal,6900)
assert.equal(createBasket(items.map(x=>({...x,stock:1})),prefs).read().issue,'invalid')
const previous=raw
for(const bad of ['[',JSON.stringify({}), '[2,[]]', '[1,[["a",3]]]', '[1,[["sample","1"]]]',
  '[1,[["sample",1],["sample",1]]]', '[1,[["sample",0]]]', '[1,[["sample",1,1]]]', 'x'.repeat(1048577)]) {
  raw=bad
  assert.equal(a.load().issue,'invalid')
  assert.equal(a.save().issue,'invalid')
  assert.equal(a.read().quantity,4)
  assert.equal(raw,bad)
}
raw=previous
assert(a.check().saved)
a.set('linen-med',0)
a.set('linen-big',0)
full=true
assert.equal(a.save().issue,'unavailable')
assert.equal(raw,previous)
full=false
assert.equal(a.save().saved,true)
assert.equal(raw,null)
assert.equal(a.undo().quantity,1)
assert(!a.read().saved)

// Compare against an independent count per catalog index through edits,
// reversals, saved snapshots and simulated storage failures.
let seed=54787
const random=limit=>{seed=seed*16807%2147483647;return seed%limit}
let expected=items.map(()=>0), undo=null
const model=createBasket(items,prefs)
for(let i=0;i<1000;i++){
  const n=random(items.length)
  const {id,stock}=items[n]
  const mode=random(5)
  if(mode<2){
    const qty=random(stock+2)
    if(qty>stock) assert.throws(()=>model.set(id,qty))
    else{
      if(expected[n]!==qty) undo=expected.slice()
      expected[n]=qty
      model.set(id,qty)
    }
  }else if(mode===2){
    if(expected[n]>=stock) assert.throws(()=>model.add([{id}]))
    else{undo=expected.slice();expected[n]++;model.add([{id}])}
  }else if(mode===3){
    model.undo()
    if(undo){expected=undo;undo=null}
  }else{
    full=random(3)===0
    const before=raw
    const result=model.save()
    if(full)assert.equal(raw,before)
    else assert(result.saved)
    if(result.saved)assert.deepEqual(createBasket(items,prefs).read().lines,result.lines)
  }
  const state=model.read()
  assert.equal(state.quantity,expected.reduce((a,b)=>a+b,0))
  assert.equal(state.subtotal,expected.reduce((a,q,j)=>a+q*items[j].price,0))
  assert.deepEqual(items.map(item=>state.lines.find(x=>x.id===item.id)?.quantity||0),expected)
  assert.equal(state.canUndo,undo!==null)
}
const route=(goal,kind='product',role='action',source='ui',motion='normal')=>
  recommend({kind,motion,parts:[{goal,role,source,views:2}]}).map(x=>x.name)
const yes=[
  'Open the bag, check quantities and line totals and save an illustrated list.',
  'Check each variant in the shopping cart and update quantities',
  'Edit the quantities in my shopping bag',
  'Review the basket subtotal',
  'Save an order list with quantities',
  'Remove an item and check the subtotal in the basket',
  'Warenkorb öffnen und Stückzahlen ändern',
  'Ändere die Menge im Warenkorb und speichere die Auswahl.',
  'Bestellliste mit Mengen speichern',
  'Die Anzahl im Warenkorb prüfen'
]
for (const goal of yes) {
  assert.deepEqual(route(goal),['basket'],goal)
  assert.deepEqual(route(goal,'product','action','ui','still'),['basket'],goal)
  assert.deepEqual(route(goal,'portfolio'),[],goal)
  assert.deepEqual(route('Avoid this action '+goal),[])
}
for(const goal of [
  'Change the color of a canvas bag','Change the size of the woven basket',
  'Choose three pieces for a photo shoot','Shop for a gift bag',
  'Edit the subtotal in the invoice','Price the basket','Add to bag',
  'Review basket photography. Change quantities in the warehouse.',
  'Check the number of seats in the hall','Save a list of architects',
  'Basketball news and other pieces','Form des Korbs ändern',
  'Stückzahlen im Lager prüfen','Show the cart icon','Configure a bicycle basket'
])assert.deepEqual(route(goal),[],goal)
console.log('PASS 1,000 basket edits and saves, stale versions, failed overwrites, safe prices and DE/EN product routing')
