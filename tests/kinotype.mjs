import assert from 'node:assert/strict'
import { kinotype } from '../skills/taste-skill/assets/continuity/kinotype.mjs'

// A recording 2D context keeps the tests independent of fonts, a browser,
// a rasterizer and platform-specific antialiasing. Exercise the public API.
function events(props={}) {
  const handlers=new Map()
  return Object.assign(props,{
    addEventListener(name,fn) {
      if (!handlers.has(name)) handlers.set(name,new Set())
      handlers.get(name).add(fn)
    },
    removeEventListener(name,fn) { handlers.get(name)?.delete(fn) },
    emit(name,e={}) { handlers.get(name)?.forEach(fn=>fn(e)) },
    count() { return [...handlers.values()].reduce((n,s)=>n+s.size,0) }
  })
}
function element(localName) {
  const attrs=new Map()
  return events({
    localName,style:{},childNodes:[],childElementCount:0,
    setAttribute(k,v) { attrs.set(k,v) },
    getAttribute(k) { return attrs.get(k) },
    removeAttribute(k) { attrs.delete(k) },
    hasAttribute(k) { return attrs.has(k) },
    replaceChildren(...nodes) { this.childNodes=nodes }
  })
}
function scene(text,button=false,sample=true) {
  const frames=new Map(), reduced=events({matches:false}), forced=events({matches:false})
  let id=0, resize=null, capture=null
  const win=events({
    devicePixelRatio:1,
    matchMedia:query=>query.includes('forced')?forced:reduced,
    ResizeObserver:class {
      constructor(fn) { this.fn=fn }
      observe() { resize=this.fn }
      disconnect() { resize=null }
    },
    requestAnimationFrame(fn) { frames.set(++id,fn); return id },
    cancelAnimationFrame(key) { frames.delete(key) }
  })
  const canvas=Object.assign(element('canvas'),{
    clientWidth:200,clientHeight:900,
    getContext:()=>ctx,
    getBoundingClientRect() { return {left:20,width:this.clientWidth} }
  })
  const doc=events({defaultView:win,hidden:false,createElement:name=>name==='canvas'?canvas:element(name)})
  const original={textContent:text}
  const host=Object.assign(element(button?'button':'h1'),{
    ownerDocument:doc,disabled:button,type:'button',textContent:text,childNodes:[original],
    setPointerCapture(key) { capture=key },
    hasPointerCapture:key=>capture===key,
    releasePointerCapture() { capture=null }
  })
  const ctx={
    canvas,globalCompositeOperation:'source-over',
    setTransform(scale,b,c,d,x,y) {
      this.scale=scale
      this.shift=[x,y]
      this.width=(canvas.width-2*x)/scale
    },
    clearRect() { this.trace=[]; this.colors=new Set(); this.outside=false },
    beginPath() {}, closePath() {},
    moveTo(x,y) { if (sample) this.lineTo(x,y) },
    lineTo(x,y) {
      if (!sample) return
      const u=x*this.scale+this.shift[0], v=y*this.scale+this.shift[1]
      if (!(u>=0 && u<=canvas.width && v>=0 && v<=canvas.height)) this.outside=true
      this.trace.push(x,y)
    },
    fill() { this.colors.add(this.fillStyle) }
  }
  return {
    ctx,canvas,host,doc,win,frames,reduced,forced,original,
    resize:()=>resize?.(),
    tick(time) {
      assert.equal(frames.size,1)
      const [key,fn]=frames.entries().next().value
      frames.delete(key)
      fn(time)
    },
    clean() {
      assert.equal(frames.size,0)
      assert.equal(capture,null)
      assert.equal(resize,null)
      assert.equal(host.childNodes[0],original)
      assert.equal(host.childNodes.length,1)
      for (const target of [host,doc,win,reduced,forced]) assert.equal(target.count(),0)
    }
  }
}

assert.equal(kinotype(null),null)
for (const name of ['', ' ', 'ABCDEFGHI', 'X Y', 'A+', '12', 'ß', 'é', 'ﬂ', 'a😃']) {
  const s=scene(name)
  assert.equal(kinotype(s.host),null)
  s.clean()
}
const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const profiles={}
for (const letter of letters) {
  const s=scene(letter.toLowerCase()), {ctx,host,canvas}=s
  const type=kinotype(host)
  assert(type)
  assert.equal(kinotype(host),null)
  assert.equal(canvas.getAttribute('aria-hidden'),'true')
  assert.equal(host.childNodes[0].childNodes[0],s.original)
  const {width,trace}=ctx
  const left=Array(144).fill(Infinity), right=Array(144).fill(-Infinity)
  assert.equal(ctx.colors.size,3,letter+' has two faces and a cut edge')
  for (const t of [0,.16,.29,.43,.58,.72,.87,1]) {
    type.seek(t)
    assert.equal(ctx.outside,false,letter+' is inside its canvas at '+t)
    assert.equal(ctx.width,width)
    for (let i=0;i<ctx.trace.length;i+=2) {
      const x=ctx.trace[i], row=Math.round(ctx.trace[i+1])+4
      left[row]=Math.min(left[row],x)
      right[row]=Math.max(right[row],x)
    }
  }
  assert.deepEqual(ctx.trace,trace,letter+' registers after a complete turn')
  profiles[letter]={width,left,right}
  type.destroy()
  s.clean()
}
assert(profiles.W.width>profiles.O.width && profiles.O.width>profiles.I.width)
for (const a of letters) for (const b of letters) {
  const s=scene(a+b,false,false)
  const type=kinotype(s.host)
  const shift=s.ctx.width-profiles[b].width
  const gap=Math.min(...profiles[a].right.map((x,i)=>shift+profiles[b].left[i]-x))
  assert(gap>7 && Number.isFinite(gap),a+b+' gap '+gap)
  if (a+b==='AV') assert(shift<profiles.A.width-10,'AV tucks under the diagonal')
  type.destroy()
}

const s=scene(' Gyqsx ',true), {host,ctx,canvas,reduced,forced,frames}=s
const changes=[]
const type=kinotype(host,{duration:1000,progress:.25,onUpdate:state=>changes.push(state)})
assert.equal(changes[0].progress,.25)
assert.equal(host.disabled,false)
const initial=ctx.trace
type.play()
s.tick(0)
s.tick(250)
assert.equal(type.state.progress,.5)
assert.notDeepEqual(ctx.trace,initial)
type.reverse()
s.tick(300)
s.tick(550)
assert.equal(type.state.progress,.25)
assert.deepEqual(ctx.trace,initial)
s.doc.hidden=true
s.doc.emit('visibilitychange')
assert.equal(frames.size,0)
s.doc.hidden=false
s.doc.emit('visibilitychange')
s.tick(5000)
assert.equal(type.state.progress,.25)
s.tick(5250)
assert.equal(type.state.playing,false)
assert.equal(type.state.progress,0)
type.reverse()
assert.equal(type.state.progress,1)
type.seek(.25)
assert.equal(frames.size,0)
canvas.clientWidth=0
s.resize()
canvas.clientWidth=6000
canvas.clientHeight=4000
s.win.devicePixelRatio=3
s.resize()
assert(canvas.width*canvas.height<4010000 && canvas.width<=4096)
assert.deepEqual(ctx.trace,initial)
assert(!ctx.outside)
type.setInks({ink:'#abcdef',back:'red'})
assert(ctx.colors.has('#abcdef') && !ctx.colors.has('red'))
type.seek(NaN)
assert.equal(type.state.progress,.25)
type.seek(5)
assert.equal(type.state.progress,1)
const press=key=>host.emit('keydown',{key,preventDefault(){}})
press('Home')
press('ArrowRight')
assert.equal(type.state.progress,.05)
host.emit('click')
assert.equal(type.state.playing,true)
press('Escape')
assert.equal(frames.size,0)
const pointer={isPrimary:true,button:0,pointerId:0,clientX:120}
host.emit('pointerdown',pointer)
host.emit('pointermove',{...pointer,clientX:4520})
host.emit('pointerup',pointer)
host.emit('click',{detail:1})
assert.equal(type.state.progress,.75)
assert.equal(frames.size,0)
type.play()
reduced.matches=true
reduced.emit('change')
type.reverse()
assert.equal(frames.size,0)
assert.equal(type.state.playing,false)
host.emit('click',{detail:0})
assert.equal(type.state.progress,.5)
assert.equal(frames.size,0)
forced.matches=true
forced.emit('change')
assert.equal(type.state.active,false)
assert.equal(host.childNodes[0],s.original)
assert.equal(host.disabled,true)
forced.matches=false
forced.emit('change')
assert.equal(type.state.active,true)
assert.equal(type.state.progress,.5)
reduced.matches=false
reduced.emit('change')
type.play()
host.emit('pointerdown',pointer)
type.destroy()
type.destroy()
type.play()
type.seek(.2)
assert.equal(canvas.width,0)
assert.equal(host.disabled,true)
assert.equal(type.state.active,false)
s.clean()

console.log('Kinotype passed 26 capitals, 676 ordered pairs, motion, input and teardown.')
