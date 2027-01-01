import assert from 'node:assert/strict'
import {impression} from '../skills/taste-skill/assets/prints/impression.mjs'

const width=84, height=70
const blank={width,height,coverage:new Uint8Array(width*height)}
const paper=impression(blank)
assert.ok(!paper.pixels.some(Boolean),'Clear stock leaves no false shadow')
assert.ok(!impression({...blank,coverage:blank.coverage.slice().fill(255)}).pixels.some(Boolean),'A full field has no raised border')
const coverage=blank.coverage.map((_,i)=>i%width>=20&&i%width<64&&Math.floor(i/width)>10&&Math.floor(i/width)<60?255:0)
const initial=coverage.slice()
const mask={coverage,width,height}
const result=impression(mask,{light:180,shade:'#204060',shine:'#ffffff',cut:'deboss',radius:2})
assert.deepEqual(coverage,initial)
assert.equal(result.pixels.length,4*width*height)
const at=(x,y,target=result)=>{
  const i=4*(y*width+x)
  return Array.from(target.pixels.slice(i,i+4))
}
assert.deepEqual(at(20,35).slice(0,3),[32,64,96])
assert.deepEqual(at(63,35).slice(0,3),[255,255,255])
assert.ok(at(20,35)[3]>0 && at(63,35)[3]>0)
assert.deepEqual(at(40,34),[0,0,0,0])
assert.deepEqual(at(3,34),[0,0,0,0])
const raised=impression(mask,{light:180,cut:'emboss',radius:2})
const reverse=impression(mask,{light:0,cut:'deboss',radius:2})
assert.deepEqual(raised,reverse)
assert.deepEqual(at(20,35,raised).slice(0,3),[255,255,255])
assert.equal(at(20,35,impression(mask,{light:180,strength:.2}))[3]<at(20,35)[3],true)
assert.deepEqual(impression(mask,{strength:0}),paper)
for(const n of [1,2,7]) {
  const edge={width:n,height:1,coverage:new Uint8ClampedArray(n).fill(255)}
  assert.ok(!impression(edge,{radius:24}).pixels.some(Boolean))
}
for(const options of [{radius:0},{strength:-1},{strength:1.04},{radius:25},{radius:2.1},{light:Infinity},{cut:'unknown'},{shade:'#123'},{shine:['#dddddd']}])assert.throws(()=>impression(mask,options))
for(const x of [{width:4000,height:4000},{width:0},{width:9999},{height:2.2},{coverage:[0,1]},{coverage:new Int8Array(width*height)},{coverage:coverage.slice(1)}])assert.throws(()=>impression({...mask,...x}))
console.log('PASS print relief — contrasting bevel, opposite light, muted strength, flat paper, clipped edges, invalid masks')
