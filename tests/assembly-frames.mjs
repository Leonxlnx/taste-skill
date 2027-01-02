// node tests/assembly-frames.mjs
// A controllable decoder makes reversals between a request and its paint
// reproducible even on a fast local connection.
import assert from 'node:assert/strict'
import { mount } from '../skills/taste-skill/assets/collection/designs/exploded-frame/index.mjs'

function setup(options={},pinned=false) {
  const sink=[],seen=[],failures=[],jobs=new Map(),quiet=new EventTarget()
  const pending=new Map(),frames=['0','1','2','3','4']
  let token=0
  class Node extends EventTarget {
    style={setProperty(){}}
    dataset={}
    append(){}
    prepend(img){sink.push(img.src)}
    replaceWith(img){sink.push(img.src)}
    setAttribute(){}
    toggleAttribute(){}
    remove(){}
    getBoundingClientRect(){return {top:400,height:200}}
  }
  class Image extends Node {
    naturalWidth=100
    decode(){
      const d={}
      d.promise=new Promise((resolve,reject)=>Object.assign(d,{resolve,reject}))
      pending.set(+this.src,d)
      return d.promise
    }
  }
  const win=Object.assign(new EventTarget(),{
    Image,AbortController,innerHeight:1000,matchMedia:()=>quiet,
    requestAnimationFrame:cb=>{jobs.set(++token,cb);return token},
    cancelAnimationFrame:n=>jobs.delete(n)
  })
  let observer,disconnected=false
  const observed=new Set()
  win.ResizeObserver=class {
    constructor(callback){observer=callback}
    observe(el){observed.add(el)}
    disconnect(){observed.clear();disconnected=true}
  }
  const root=Object.assign(new Node(),{ownerDocument:{defaultView:win,createElement:()=>new Node()}})
  const layout={height:900,inset:65,top:65,span:800,position:'sticky'}
  const track={getBoundingClientRect:()=>({height:layout.height+layout.span,top:layout.top})}
  const pin={contains:x=>x===root,ownerDocument:root.ownerDocument,parentElement:track,
    getBoundingClientRect:()=>({top:layout.inset,height:layout.height})}
  win.getComputedStyle=el=>{
    assert.equal(el,pin)
    return {position:layout.position,top:layout.inset+'px'}
  }
  const api=mount(root,{...(pinned?{mode:'scroll',pin}:{}),frames,description:'Keyboard assembly',initial:0,duration:100,
    onFailure:(_,i)=>failures.push(i),onFrame:(i,n)=>{assert.equal(n,5);seen.push(i)},...options})
  const settle=()=>new Promise(resolve=>setImmediate(resolve))
  return {api,seen,sink,failures,jobs,pending,settle,layout,observed,pin,track,
    disconnected:()=>disconnected,resize:()=>observer(),
    event:name=>win.dispatchEvent(new Event(name)),
    scroll(t){layout.top=layout.inset-t*layout.span;win.dispatchEvent(new Event('scroll'))},
    async finish(index,failed=false) {
      assert.ok(pending.has(index),'expected request '+index)
      const d=pending.get(index)
      pending.delete(index)
      if(failed)d.reject(Error('offline'))
      else d.resolve()
      await settle()
      assert.deepEqual(sink.map(Number),seen)
    },
    tick(time){const work=[...jobs.values()];jobs.clear();work.forEach(cb=>cb(time))},
    reduce(enabled=true){quiet.matches=enabled;quiet.dispatchEvent(new Event('change'))}
  }
}

{
  const c=setup()
  await c.finish(0)
  c.api.show(1)
  c.api.show(0)
  await c.finish(4)
  assert.deepEqual(c.seen,[0],'never flash a superseded endpoint')
  c.api.show(1)
  await c.settle()
  assert.deepEqual(c.seen,[0,4],'a skipped decode can still serve a later request')
  c.api.show(.25)
  c.api.show(.75)
  await c.finish(1)
  await c.finish(3)
  assert.deepEqual(c.seen,[0,4,3],'do not overshoot when backing up')
  c.api()
}
{
  const c=setup()
  await c.finish(0)
  c.api.show(.25)
  c.api.show(.5)
  c.api.show(1)
  await c.finish(1)
  await c.finish(4)
  assert.deepEqual(c.seen,[0,1,4],'keep useful progress during slow decodes')
  c.api()
}
{
  const c=setup()
  await c.finish(0)
  c.api.playTo(1)
  c.tick(0)
  c.tick(63)
  c.api.playTo(0)
  c.tick(65)
  await c.finish(3)
  assert.deepEqual(c.seen,[0],'a reversal begins at the actual visible view')
  assert.equal(c.jobs.size,0)
  c.api()
}
{
  const c=setup()
  await c.finish(0)
  c.api.playTo(1)
  c.tick(0)
  c.tick(50)
  c.reduce()
  await c.finish(2)
  await c.finish(4)
  assert.deepEqual(c.seen,[0,4],'quiet motion settles without an intermediate pose')
  assert.equal(c.jobs.size,0)
  c.api()
}
{
  const c=setup({mode:'scroll',initial:0})
  c.reduce()
  await c.finish(2)
  await c.finish(0)
  assert.deepEqual(c.seen,[0],'quiet mode before the first decode')
  c.api()
}
{
  const c=setup()
  await c.finish(0,true)
  await c.finish(4)
  c.api.show(.5)
  await c.finish(2,true)
  assert.deepEqual(c.seen,[4])
  assert.deepEqual(c.failures,[0,2])
  c.api.show(.75)
  c.api()
  await c.finish(3)
  assert.deepEqual(c.seen,[4],'no late paint after unmount')
}
{
  const c=setup()
  await c.finish(0,true)
  await c.finish(4,true)
  assert.equal(c.pending.size,0)
  assert.deepEqual(c.failures,[0,4])
  c.api()
}
{
  // The object itself never changes its viewport position. The sticky panel
  // is shorter than the viewport and begins below a pinned navigation bar.
  const c=setup({initial:1,range:[.1,.9]},true)
  await c.finish(0)
  assert.ok(c.observed.has(c.track)&&c.observed.has(c.pin))
  c.scroll(.1)
  c.scroll(.3)
  assert.equal(c.jobs.size,1)
  c.tick(16)
  await c.finish(1)
  c.scroll(.75)
  c.tick(32)
  c.scroll(.3)
  c.tick(48)
  await c.finish(3)
  assert.deepEqual(c.seen,[0,1],'skip a late pose when returning to the displayed frame')
  c.scroll(.9)
  c.tick(64)
  await c.finish(4)
  c.layout.span=1440
  c.resize()
  c.tick(80)
  await c.finish(2)
  c.scroll(-.5)
  c.reduce()
  assert.equal(c.jobs.size,0)
  await c.settle()
  assert.deepEqual(c.seen,[0,1,4,2,4])
  c.scroll(.5)
  assert.equal(c.jobs.size,0)
  c.reduce(false)
  await c.settle()
  assert.equal(c.seen.at(-1),2)
  c.layout.position='static'
  c.event('resize')
  c.tick(96)
  await c.settle()
  assert.equal(c.seen.at(-1),4,'a shorter non-sticky layout uses the resting pose')
  c.layout.position='sticky'
  c.layout.span=0
  c.resize()
  c.tick(112)
  await c.settle()
  assert.equal(c.seen.at(-1),4,'no travel means no pin')
  c.layout.span=1200
  c.layout.top=65
  c.event('pageshow')
  c.tick(128)
  await c.settle()
  assert.equal(c.seen.at(-1),0,'read on history restoration')
  c.scroll(.75)
  c.api()
  c.scroll(1)
  assert.ok(c.disconnected())
  assert.equal(c.jobs.size,0)
}
assert.throws(()=>setup({mode:'press'},true),/panel/)
assert.throws(()=>setup({pin:null,mode:'scroll'}),/panel/)
assert.throws(()=>setup({pin:{},mode:'scroll'}),/panel/)
assert.throws(()=>setup({mode:'scroll',range:[0,1]}),/range/)
for(const range of [null,[],[1,0],[.5,.5],[0,2],[0,NaN],[0,1,1]]){
  assert.throws(()=>setup({range},true),/range/)
}
console.log('Assembly frame checks passed')
