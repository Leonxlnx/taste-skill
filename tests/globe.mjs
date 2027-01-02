// Run with node tests/globe.mjs. A manual clock keeps pointer order deterministic.
import assert from 'node:assert/strict'
import {globe} from '../skills/taste-skill/assets/collection/designs/logo-globe-to-rows/surface.mjs'

const motion=Object.assign(new EventTarget(),{matches:false})
const doc=Object.assign(new EventTarget(),{hidden:false})
const canvas=Object.assign(new EventTarget(),{
  clientWidth:400,clientHeight:400,ownerDocument:doc,style:{},
  getBoundingClientRect:()=>({left:90,top:60,width:200,height:200}),
  setPointerCapture(){}
})
const queue=new Map()
let at=0,id=0,positions=[]
doc.defaultView={
  Path2D:class {constructor(path){this.path=path}},
  matchMedia:()=>motion,devicePixelRatio:1,
  ResizeObserver:class {constructor(f){this.f=f} observe(){this.f()} disconnect(){}},
  IntersectionObserver:class {constructor(f){this.f=f} observe(){this.f([{isIntersecting:true}])} disconnect(){}},
  requestAnimationFrame:f=>{queue.set(++id,f);return id},
  cancelAnimationFrame:i=>queue.delete(i)
}
const tick=(steps=1)=>{
  for(let n=0;n<steps;n++){
    at+=20
    const frames=[...queue.values()]
    queue.clear()
    frames.forEach(f=>f(at))
  }
}
let centre
canvas.getContext=()=>({
  clearRect(){positions=[]},setTransform(){},save(){},restore(){},rotate(){},transform(){},
  translate(x,y){if(x>0)centre=[x,y]},
  fill(mark){positions.push([mark.path,...centre])}
})
const pointer=(type,[x,y])=>canvas.dispatchEvent(Object.assign(new Event('pointer'+type),{
  clientX:90+x*.5,clientY:60+y*.5,pointerType:'mouse',button:0,pointerId:1,isPrimary:true
}))
const preference=matches=>{motion.matches=matches;motion.dispatchEvent(new Event('change'));tick(4)}

const labels=[],chosen=[]
const subject=globe(canvas,['a','b','c','d'],{
  columns:2,symbol:.9,speed:.15,onHighlight:i=>labels.push(i),cue:i=>chosen.push(i)
})
tick(3)
assert.ok(positions.length)
const under=positions.at(-1).slice(1)
pointer('enter',under)
tick(200)
assert.deepEqual(labels,[],'An idle cursor did not ask for a caption')
pointer('move',[3,3])
tick(4)
const gap=positions
tick(18)
assert.notDeepEqual(positions,gap)
assert.deepEqual(labels,[])
subject.pause(true)
tick()
const paused=positions
preference(true)
preference(false)
tick(15)
assert.deepEqual(positions,paused,'User pause persists across changes to motion preference')
subject.grid(true)
tick(90)
assert.equal(positions.length,4)
pointer('move',[100,100])
tick()
assert.equal(labels.at(-1),0)
pointer('down',[100,100])
pointer('up',[100,100])
assert.deepEqual(chosen,[0],'Read a scaled canvas in local rather than device pixels')
pointer('down',[100,100])
pointer('move',[300,300])
pointer('up',[300,300])
assert.deepEqual(chosen,[0],'Dragging must not navigate')
pointer('leave',[402,402])
tick()
assert.equal(labels.at(-1),-1)
subject.grid(false)
subject.pause(false)
tick(92)
assert.ok(queue.size,'Returning from the grid must restart the visible orbit')
const resumed=positions
tick(18)
assert.notDeepEqual(positions,resumed)
subject.destroy()
pointer('move',[120,110])
assert.equal(queue.size,0)
console.log('PASS pointer arrival, stationary gaps, caption, drag, scaled hit test, pause and disposal')
