// node tests/specimen-gallery.mjs
// Each paint records the displayed size and the centre of every image.
// The selection label alone would miss a detour through an unrelated image.
import assert from 'node:assert/strict'
import {mount} from '../skills/taste-skill/assets/collection/designs/a-specimen-emerging-from-a-field-of-objects/index.mjs'

function specimen(options={}){
  const media=Object.assign(new EventTarget(),{matches:false})
  const doc=Object.assign(new EventTarget(),{hidden:false})
  const frames=new Map(),announced=[]
  let time=0,count=0,painted=[],point,colour
  const context={
    setTransform(){},save(){},restore(){},rotate(){},beginPath(){},rect(){},fill(){},
    clearRect(){painted=[]},
    createRadialGradient(){return {addColorStop(at,value){if(at===0)colour=value}}},
    translate(x,y){point=[x,y]},
    drawImage(image,_x,_y,_w,_h,_u,_v,size){
      painted[Number(image.src)]={point,size}
    }
  }
  class Node extends EventTarget{
    ownerDocument=doc
    style={}
    attributes={}
    clientWidth=400
    clientHeight=400
    naturalWidth=200
    naturalHeight=200
    append(node){this.child=node}
    remove(){this.removed=true}
    setAttribute(k,v){this.attributes[k]=v}
    getContext(){return context}
    getBoundingClientRect(){return {left:20,top:15,width:400,height:400}}
    setPointerCapture(){}
  }
  doc.createElement=()=>new Node()
  doc.defaultView={
    CustomEvent:class extends Event{
      constructor(type,{detail}){super(type);this.detail=detail}
    },
    devicePixelRatio:1,
    matchMedia:()=>media,
    requestAnimationFrame(fn){frames.set(++count,fn);return count},
    cancelAnimationFrame(n){frames.delete(n)},
    ResizeObserver:class {observe(){} disconnect(){}}
  }
  const fire=(el,name,data)=>el.dispatchEvent(Object.assign(new Event(name),data))
  const root=new Node()
  root.addEventListener('specimen:change',e=>announced.push(e.detail.index))
  const items=Array.from({length:4},(_,i)=>({name:'Cut '+i,src:String(i)}))
  const dispose=mount(root,{items,swipe:.25,first:1,speed:0,duration:.4,...options})
  const host=root.child
  const tick=(n=1)=>{
    for(let i=0;i<n;i++){
      const batch=[...frames.values()]
      time+=20
      frames.clear()
      for(const draw of batch)draw(time)
    }
  }
  return {
    tick,announced,dispose,frames,
    select:index=>fire(root,'specimen:select',{detail:{index}}),
    key:key=>fire(host,'keydown',{key}),
    read:()=>+host.attributes['aria-valuenow']-1,
    draw:()=>painted,colour:()=>colour,
    largest:()=>painted.findIndex(p=>p.size===Math.max(...painted.map(p=>p.size))),
    reduce:(matches=true)=>{media.matches=matches;media.dispatchEvent(new Event('change'))},
    pointer:(type,x=220,y=215)=>fire(host,'pointer'+type,{clientX:x,clientY:y,pointerId:3,button:0})
  }
}

{
  const c=specimen()
  assert.equal(c.read(),0)
  c.select(2)
  assert.deepEqual(c.announced,[2],'a direct choice has one destination')
  const seen=new Set()
  for(let i=0;i<25;i++){
    c.tick()
    seen.add(c.largest())
  }
  assert.deepEqual([...seen],[0,2],'no unrelated third cutout')
  assert.equal(c.frames.size,0)
  for(const n of [2,-1,.5,4,NaN])c.select(n)
  assert.deepEqual(c.announced,[2])
  c.key('Home')
  c.tick(6)
  const before=c.draw()
  c.key('ArrowRight')
  c.tick()
  const after=c.draw()
  for(let i=0;i<4;i++){
    assert.ok(Math.abs(before[i].size-after[i].size)<14,'resume from the painted scale')
    assert.ok(Math.hypot(...after[i].point.map((n,k)=>n-before[i].point[k]))<14,'resume from the painted position')
  }
  c.tick(25)
  assert.equal(c.largest(),1)
  c.dispose()
}

{
  const c=specimen()
  c.pointer('down')
  c.pointer('move',183)
  c.tick()
  const sizes=c.draw().map(p=>p.size)
  assert.equal(c.read(),0)
  assert.ok(sizes[0]<200&&sizes[1]>90,'follow a slow drag before the next selection')
  c.pointer('move',149)
  c.tick()
  assert.equal(c.read(),1)
  assert.ok(c.draw()[0].size<sizes[0]&&c.draw()[1].size>sizes[1])
  c.pointer('move',210)
  c.tick()
  assert.equal(c.read(),0)
  c.pointer('cancel')
  c.tick(28)
  assert.equal(c.frames.size,0)
  c.pointer('down')
  c.pointer('move',232,265)
  c.pointer('up',232,265)
  c.tick(30)
  assert.equal(c.read(),0,'vertical travel leaves the selection alone')
  c.pointer('down')
  c.pointer('move',319)
  c.pointer('up',319)
  c.tick(25)
  assert.equal(c.largest(),3,'wrap to the last image')
  c.dispose()
}

{
  const c=specimen({wrap:false})
  c.key('ArrowLeft')
  assert.equal(c.read(),0)
  c.key('End')
  c.tick(3)
  c.reduce()
  c.tick()
  assert.equal(c.largest(),3)
  c.key('ArrowRight')
  c.tick()
  assert.equal(c.read(),3)
  c.select(1)
  c.tick()
  assert.equal(c.largest(),1)
  assert.equal(c.frames.size,0)
  c.reduce(false)
  c.tick(4)
  assert.equal(c.largest(),1)
  c.key('Home')
  c.dispose()
  c.select(3)
  c.tick()
  assert.equal(c.read(),0,'no selection after cleanup')
  assert.equal(c.frames.size,0)
}
{
  const c=specimen({glow:.55,colors:['#ff0000','#0000ff']})
  c.select(1)
  c.tick()
  assert.equal(c.colour(),'rgba(255,0,0,0.55)')
  c.tick(10)
  assert.match(c.colour(),/^rgba\(12[78],0,12[78],0.55\)$/)
  c.tick(14)
  assert.equal(c.colour(),'rgba(0,0,255,0.55)')
  c.dispose()
}

{
  const c=specimen({items:[{name:'One',src:'0'},{name:'Two',src:'1'}]})
  c.key('ArrowLeft')
  c.tick(24)
  assert.equal(c.largest(),1)
  c.key('ArrowRight')
  c.tick(24)
  assert.equal(c.largest(),0)
  c.dispose()
}
console.log('Specimen gallery checks passed')