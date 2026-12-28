// node tests/workbook-rate.mjs
import assert from 'node:assert/strict'
import { quote } from '../skills/taste-skill/assets/workbook/budget/budget.mjs'

const plan = { included:5000, blockSize:10000, blockCents:400 }
for (const [v,blocks,through] of [
  [0,0,5000], [1,0,5000], [5000,0,5000], [5001,1,15000],
  [15000,1,15000], [15001,2,25000], [105000,10,105000]
]) {
  const full = { blocks, cents:blocks*400, through, remaining:through-v }
  assert.deepEqual(quote(v,plan),full)
  assert.deepEqual(quote(v,{...plan,baseCents:2499}),{...full,cents:2499+blocks*400})
}
assert.deepEqual(quote(251,{included:200,blockSize:50,blockCents:300}),{blocks:2,cents:600,through:300,remaining:49})
for (const n of [-1,0.2,NaN,Infinity,'2',null,Number.MAX_SAFE_INTEGER+1]){
  assert.throws(()=>quote(n,plan),RangeError)
  for(const key of ['blockCents','blockSize','baseCents','included'])
    assert.throws(()=>quote(0,{...plan,[key]:n}),RangeError)
}
for (const settings of [{}, {blockCents:0}, {blockSize:0}, {blockCents:Number.MAX_SAFE_INTEGER}])
  assert.throws(()=>quote(16000,Object.keys(settings).length?{...plan,...settings}:settings),RangeError)
assert.throws(()=>quote(Number.MAX_SAFE_INTEGER,{blockSize:2,blockCents:1}),RangeError)
for (const size of [1,13,99,10000]) {
  const rate = {blockSize:size,blockCents:49}
  for(let volume=0;volume<2001;volume++){
    const one=quote(volume,rate),next=quote(volume+1,rate)
    assert(one.through>=volume && one.remaining<size)
    assert.equal(next.cents-one.cents,one.remaining?0:49)
  }
}
console.log('Whole-block pricing, boundary crossings, base charge and invalid inputs OK')
