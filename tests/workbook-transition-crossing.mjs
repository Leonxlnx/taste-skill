import { test } from 'node:test'
import assert from 'node:assert/strict'
import { crossing } from '../skills/taste-skill/assets/workbook/transitions/crossing/crossing.mjs'

// A deterministic document with no timer, browser or layout dependencies.
function fixture(){
  const queue=new Map(), samples=[], observers={}
  let id=0, reads=0, writes=0
  const media=Object.assign(new EventTarget(),{matches:true})
  const observer=name=>class {
    constructor(next){this.next=next; observers[name]=this}
    observe(){}
    disconnect(){this.closed=true}
  }
  const view=Object.assign(new EventTarget(),{
    scrollY:0,
    matchMedia:()=>media,
    requestAnimationFrame:cb=>{queue.set(++id,cb);return id},
    cancelAnimationFrame:n=>queue.delete(n),
    getComputedStyle:node=>({position:node===stage?'relative':'absolute'}),
    ResizeObserver:observer('size'),IntersectionObserver:observer('near')
  })
  const root={clientWidth:1200,clientHeight:800,scrollHeight:3000}
  const doc={defaultView:view,documentElement:root,activeElement:null}
  function box(left,top,width,height){
    return Object.assign(new EventTarget(),{left,top,width,height,
      getBoundingClientRect(){
        reads++
        return {left:this.left,top:this.top-view.scrollY,width:this.width,height:this.height}
      }
    })
  }
  const from=box(192,500,200,200), to=box(592,1200,400,400)
  const stage=Object.assign(box(90,300,1000,1500),{
    ownerDocument:doc,clientLeft:2,clientTop:0,clientWidth:996,isConnected:true,
    contains:node=>node===from||node===to||node===layer||node===stage
  })
  const vars=new Map()
  const layer={
    parentElement:stage,hidden:true,hasAttribute:key=>key==='inert',
    getAttribute:key=>key==='aria-hidden'?'true':null,contains:()=>false,
    style:{
      getPropertyValue:key=>vars.get(key)??'',
      setProperty(key,value){writes++;vars.set(key,String(value))},
      removeProperty:key=>vars.delete(key)
    }
  }
  function flush(){
    const active=Array.from(queue.values())
    queue.clear()
    for(const run of active)run()
  }
  const emit=(node,type)=>node.dispatchEvent(new Event(type))
  const scroll=y=>{view.scrollY=y;emit(view,'scroll')}
  const go=y=>{scroll(y);flush()}
  const mount=options=>crossing(stage,{from,to,layer,paint:f=>samples.push(f),...options})
  return {queue,samples,observers,media,view,doc,root,from,to,stage,layer,flush,emit,scroll,go,mount,vars,
    move:()=>vars.get('--wb-cross-move'),reads:()=>reads,writes:()=>writes}
}

test('one place on the page always gives the same crop in either direction',()=>{
  const f=fixture(), c=f.mount()
  f.flush()
  assert.deepEqual(c.current,{progress:0,exit:0,enter:0})
  assert.equal(f.move(),'translate(100px,200px) scale(0.5)')
  assert.equal(f.layer.hidden,false)
  const initial=f.writes()
  f.go(100)
  assert.equal(f.writes(),initial)
  f.scroll(225); f.scroll(400); f.scroll(600)
  assert.equal(f.queue.size,1)
  f.flush()
  const middle=c.current
  assert.equal(middle.progress,.5)
  assert.equal(middle.exit,.8)
  assert.ok(Math.abs(middle.enter-.2)<1e-10)
  assert.equal(f.move(),'translate(300px,550px) scale(0.75)')
  f.go(1500)
  assert.deepEqual(c.current,{progress:1,exit:1,enter:1})
  assert.equal(f.move(),'translate(500px,900px) scale(1)')
  f.go(600)
  assert.deepEqual(c.current,middle)
  assert.equal(f.move(),'translate(300px,550px) scale(0.75)')
  f.go(0)
  assert.equal(f.move(),'translate(100px,200px) scale(0.5)')
})

test('clipped page limits remain attainable and a short document stays static',()=>{
  const f=fixture()
  f.root.scrollHeight=1550
  f.from.top=160
  const c=f.mount()
  f.flush()
  assert.equal(c.current.progress,0)
  f.go(375)
  assert.equal(c.current.progress,.5)
  f.go(750)
  assert.equal(c.current.progress,1)
  f.root.scrollHeight=905
  f.observers.size.next()
  f.flush()
  assert.equal(c.current,null)
  assert.equal(f.layer.hidden,true)
})

test('motion preference, keyboard focus, offscreen and width changes restore the static view',()=>{
  const f=fixture(), c=f.mount()
  f.go(600)
  f.scroll(610)
  f.media.matches=false
  f.emit(f.media,'change')
  assert.equal(f.queue.size,0)
  assert.equal(f.samples.at(-1),null)
  assert.equal(f.layer.hidden,true)
  assert.equal(f.vars.size,0)
  const before=f.reads()
  f.go(600)
  assert.equal(f.reads(),before)
  f.media.matches=true
  f.emit(f.media,'change');f.flush()
  assert.equal(c.current.progress,.5)
  f.doc.activeElement=f.to
  f.emit(f.stage,'focusin');f.go(750)
  assert.equal(c.current,null)
  f.doc.activeElement=null
  f.emit(f.stage,'focusout');f.flush()
  assert.equal(c.current.progress,.6875)
  f.observers.near.next([{isIntersecting:false}])
  f.scroll(500)
  assert.equal(f.queue.size,0)
  f.observers.near.next([{isIntersecting:true}]);f.flush()
  assert.equal(c.current.progress,.375)
  f.stage.clientWidth=710
  f.observers.size.next(); f.flush()
  assert.equal(c.current,null)
  f.stage.clientWidth=920
  f.to.width=320
  f.emit(f.view,'resize');f.flush()
  assert.equal(f.vars.get('--wb-cross-width'),'320px')
  f.stage.isConnected=false
  c.refresh();f.flush()
  assert.equal(c.current,null)
})

test('disposal cancels pending work, removes listeners and releases host paint',()=>{
  const f=fixture(), c=f.mount()
  f.go(600);f.scroll(750)
  c.dispose();c.dispose()
  f.scroll(800);f.emit(f.media,'change');f.emit(f.stage,'focusout');c.refresh()
  assert.equal(f.queue.size,0)
  assert.equal(f.samples.length,2)
  assert.equal(f.samples[1],null)
  assert.equal(f.vars.size,0)
  assert.equal(f.observers.near.closed,true)
  assert.equal(f.observers.size.closed,true)
})

test('progress can drive host paint without artwork, and unsafe layers never activate',()=>{
  const f=fixture(), c=f.mount({layer:undefined,at:.25})
  f.go(800)
  assert.equal(c.current.progress,.5)
  assert.equal(f.writes(),0)
  c.dispose()
  f.layer.hasAttribute=()=>false
  f.mount()
  assert.equal(f.queue.size,0)
  assert.equal(f.layer.hidden,true)
})

test('nonmatching aspect ratios fit without distortion and reversed slots suspend',()=>{
  const f=fixture()
  f.from.width=300
  const c=f.mount()
  f.flush()
  assert.equal(f.move(),'translate(150px,200px) scale(0.5)')
  f.to.top=10
  c.refresh();f.flush()
  assert.equal(c.current,null)
  assert.equal(f.layer.hidden,true)
})
