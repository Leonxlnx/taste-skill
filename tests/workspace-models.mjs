import assert from 'node:assert/strict'
import {conflicts, nextSlot} from '../skills/taste-skill/assets/workbook/capacity/capacity.mjs'
import {createDrafts} from '../skills/taste-skill/assets/workbook/inbox/inbox.mjs'

const slot = (start,end,resources=['A'],id,day='Tue') => ({id,day,start,end,resources})
const rows = [
  slot(580,620,['B'],'b2'), slot(530,600,['A'],'a1'), slot(570,590,['B'],'b1'),
  slot(450,530,['A','B'],'both'), slot(460,1410,['X'],'x1'), slot(620,720,['B'],'w','Wed')
]
const original=JSON.stringify(rows)
const a=slot(530,580,['A','B'],'a1')
assert.deepEqual(conflicts(rows,a).map(v=>v.id),['a1','b1'])
assert.deepEqual(conflicts(rows,a,'a1').map(v=>v.id),['b1'])
assert.equal(nextSlot(rows,a,670),620)
assert.equal(nextSlot(rows,a,669),null)
assert.equal(nextSlot(rows,slot(530,540,['A']),620,'a1'),530)
assert.equal(nextSlot(rows,slot(0,450)),0)
assert.equal(nextSlot(rows,slot(1439,1440)),1439)
assert.equal(nextSlot([slot(0,2)],slot(0,1)),2)
assert.equal(nextSlot([],slot(6,7),7),6)
assert.equal(nextSlot([],slot(6,7),5),null)
assert.deepEqual(conflicts(rows,slot(0,1440,['X'],'x1','Fri')),[])
assert.equal(JSON.stringify(rows),original)
for(const bad of [slot(450,450),slot(-1,20),slot(5,1441),slot(1.5,2),slot(3,8,[]),slot(1,2,['A','A']),slot(1,3,[' ']),slot(1,5,Array(2)),slot(1,5,['A'],null)]) {
  assert.throws(()=>nextSlot(rows,bad),TypeError)
  assert.throws(()=>conflicts([bad],a),TypeError)
}
assert.throws(()=>conflicts([...rows,rows[0]],a),TypeError)
assert.throws(()=>nextSlot(rows,a,1441),RangeError)
assert.throws(()=>nextSlot(rows,a,600,''),TypeError)
let seed=2027
const rand=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>8)%n
const pairs=[['A'],['B'],['A','B'],['X'],['B','X']]
const make=i=>{
  const start=rand(110)
  return slot(start,start+1+rand(10),pairs[rand(5)],String(i),rand(4)?'Tue':'Thu')
}
for(let n=0;n<2000;n++){
  const records=Array.from({length:rand(20)},(_,i)=>make(i))
  const b=make(88),ignore=n%3?undefined:'1',end=rand(5)+116
  const allowed=records.filter(t=>t.id!==ignore&&t.day===b.day&&t.resources.some(s=>b.resources.includes(s)))
  const blocked=t=>allowed.filter(r=>r.start<t+b.end-b.start&&r.end>t)
  const expected=blocked(b.start).map(r=>r.id).sort()
  assert.deepEqual(conflicts(records,b,ignore).map(r=>r.id).sort(),expected)
  let t=b.start
  while(t+b.end-b.start<=end&&blocked(t).length)t++
  assert.equal(nextSlot(records,b,end,ignore),t+b.end-b.start<=end?t:null)
}

const initial=[{id:'12',to:'cust/43',body:' Hi,\n '},{id:'12/cust',to:'43',body:'Other'}]
const store=createDrafts(initial)
initial[0].body='lost'
assert.equal(store.get('12','cust/43'),' Hi,\n ')
assert.equal(store.get('12/cust','43'),'Other')
assert.equal(store.get('12','43'),'')
store.set('12','43','New')
store.set('12','cust/43',' ')
assert.equal(store.get('12','43'),'New')
assert.equal(store.get('12','cust/43'),' ')
store.set('12','43','')
assert.equal(store.entries().length,2)
assert.equal(store.clear('none','other'),false)
store.set('__proto__','constructor','<img alt="user input">')
const snapshot=store.entries()
snapshot[0].to='changed'
assert.equal(store.get('12','cust/43'),' ')
const copy=createDrafts(JSON.parse(JSON.stringify(store.entries())))
assert.equal(copy.clear('12','cust/43'),true)
assert.equal(copy.get('__proto__','constructor'),'<img alt="user input">')
assert.equal(store.get('12','cust/43'),' ')
assert.throws(()=>createDrafts([initial[0],initial[0]]),TypeError)
for(const x of [undefined,null,3,' ',''])assert.throws(()=>store.get('x',x),TypeError)
assert.throws(()=>store.set('a','b',{}),TypeError)
console.log('PASS 2,000 minute-by-minute schedule comparisons, linked resources, safe keyed draft snapshots')
