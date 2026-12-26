// Exercise both small art tools in a headless document. Reject bad geometry,
// track inks across paper variants and check what survives an unmount.
import assert from 'node:assert/strict'
import {chromatype} from '../skills/taste-skill/assets/continuity/chromatype.mjs'
import {dyeplate} from '../skills/taste-skill/assets/continuity/dyeplate.mjs'
import {workshop} from '../skills/taste-skill/scripts/lib/workshop.mjs'

const pick = {kind:'site',story:{edition:'folio'},detail:{id:'work-1'}}
const suggest = (summary,extra) => workshop(pick,{pace:'showcase',media:'type',summary,...extra})
const art = /(?:chromatype|dyeplate)\.mjs/
for (const [summary,tool] of [
  ['Fold our headline', 'chromatype'],
  ['Buchstaben zu Stufen falten', 'chromatype'],
  ['A lens that bends light with caustics', 'dyeplate'],
  ['Lichtbrechung im Glas', 'dyeplate']
]) {
  assert.ok(suggest(summary)?.includes(tool+'.mjs'),summary)
  for(const opt of [{image:'given'}, {display:'given'}, {media:'photo'},{pace:'normal'},{scene:'off'}])
    assert.doesNotMatch(suggest(summary,opt) || '',art)
  assert.doesNotMatch(suggest('Avoid '+summary) || '',art)
}
for (const summary of ['A glass exhibition', 'Folding paper', 'Camera lens', 'A font file to fold words', 'Never fold words'])
  assert.doesNotMatch(suggest(summary)||'',art)

const raf = new Map(), inks = new Set(), motion = new EventTarget()
let index=0, draws=0, paints=0, depth=0, observers=0
const check = (...points) => {if (!points.every(Number.isFinite)) throw Error('Invalid geometry '+points)}
const events = (node,key) => node.dispatchEvent(Object.assign(new Event('keydown',{cancelable:true}),{key}))
const advance = () => {
  const list=[...raf]
  for(const [id,fn] of list) if (raf.delete(id)) fn(performance.now()+2000)
}
class Outline {
  moveTo(...p) { check(...p) }
  lineTo(...p) { check(...p) }
  closePath() {}
}
class Watch {
  observe() { observers++ }
  disconnect() { observers-- }
}
function gradient(...p) {
  check(...p)
  return {addColorStop(t,color) {
    if (!(t>=0 && t<=1) || typeof color!=='string' || /NaN|undefined/.test(color))
      throw Error('Invalid stop '+t+' '+color)
    inks.add(color)
  }}
}
function context(canvas) {
  return new Proxy({
    canvas, save(){depth++}, restore(){depth--},
    fill(){paints++}, drawImage(){draws++},
    createLinearGradient:gradient, createRadialGradient:gradient,
    createPattern(){return {}},
    createImageData(w,h){return {data:new Uint8ClampedArray(4*w*h)}}
  },{get(t,key){return key in t?t[key]:(...p)=>check(...p.filter(x=>typeof x==='number'))}})
}
class Item extends EventTarget {
  constructor(...lines) {
    super()
    this.lines=lines
    this.clientHeight=450
    this.clientWidth=720
    this.style={touchAction:'auto'}
    this.disabled=true
    this.attrs=new Map()
  }
  getContext() {return context(this)}
  setAttribute(k,v) {this.attrs.set(k,String(v))}
  getAttribute(k) {return this.attrs.get(k)??null}
  hasAttribute(k) {return this.attrs.has(k)}
  removeAttribute(k) {this.attrs.delete(k)}
  querySelectorAll(q) {assert.equal(q,'[data-line]');return this.lines.map(textContent=>({textContent}))}
  append(el) {this.child=el;el.remove=()=>{this.child=null}}
}
assert.equal(chromatype(new Item('OFF')),null)
assert.equal(dyeplate(new Item()),null)
Object.assign(globalThis,{
  Path2D:Outline, ResizeObserver:Watch,
  requestAnimationFrame:fn=>{raf.set(++index,fn);return index},
  cancelAnimationFrame:id=>raf.delete(id),
  window:Object.assign(new EventTarget(),{Path2D:Outline,ResizeObserver:Watch,devicePixelRatio:3,matchMedia:()=>motion}),
  document:Object.assign(new EventTarget(),{createElement:name=>{assert.equal(name,'canvas');return new Item()}})
})

for (const lines of [[],[''],['a','b','c','d','e'],['9:30'],['Emílio'],['Š'],['abcdefghijklmno'],Array(4).fill('ninechars')]) {
  const plain=new Item(...lines)
  assert.equal(chromatype(plain),null)
  assert.equal(plain.attrs.size,0)
  assert.equal(plain.disabled,true)
}
for (const lines of [['Wake'], ['One More','Look'], ['A','Story','In ink'], ['ABCDef','ghijkl','mnopqr','stuvwxyz']]) {
  inks.clear()
  const b=new Item(...lines), changes=[]
  const card=chromatype(b,{accent:'#f52851',ink:'#1646b2',accentLine:0,onChange:v=>changes.push(v)})
  assert.ok(card)
  assert.equal(b.disabled,false)
  assert.equal(chromatype(b),null)
  assert.equal(b.child.getAttribute('aria-hidden'),'true')
  assert.equal(b.getAttribute('aria-pressed'),'false')
  assert.ok(inks.has('#f52851'))
  assert.equal(inks.has('#1646b2'),lines.length>1)
  assert.equal(events(b,'End'),false)
  assert.equal(b.getAttribute('aria-pressed'),'true')
  assert.ok(raf.size)
  advance()
  motion.matches=true
  motion.dispatchEvent(new Event('change'))
  assert.equal(raf.size,0)
  card.setFolded(true)
  events(b,'Escape')
  assert.deepEqual(changes,[false,true,false])
  card.destroy()
  card.destroy()
  card.setFolded(true)
  b.dispatchEvent(new Event('click'))
  assert.equal(b.attrs.size,0)
  assert.equal(b.disabled,true)
  assert.equal(b.child,null)
  assert.equal(observers,0)
  assert.equal(depth,0)
  motion.matches=false
}
assert.ok(paints>0)
const b=new Item('No Color')
inks.clear()
const flat=chromatype(b,{ink:'#024446',accent:'#ff7700',accentLine:-1})
assert.ok(inks.has('#024446') && !inks.has('#ff7700'))
flat.destroy()
assert.equal(dyeplate({getContext:()=>null}),null)
const c=new Item()
c.setAttribute('aria-label','Aperture')
c.setAttribute('role','img')
const colors=dyeplate(c,{paper:'#f3edea',dye:'#34bf80',interactive:true})
assert.equal(c.getAttribute('role'),'slider')
assert.equal(c.getAttribute('aria-label'),'Aperture')
motion.matches=true
events(c,'End')
advance()
assert.equal(raf.size,0)
assert.equal(colors.turn,1)
assert.ok(draws>0)
assert.ok(inks.has('#f3edea'))
assert.equal(c.getAttribute('aria-valuenow'),'100')
events(c,'Home')
assert.equal(colors.turn,-1)
events(c,'ArrowUp')
assert.equal(colors.turn,-.95)
colors.set({turn:25,scale:Infinity,angle:NaN,quiet:5,aperture:-100,paper:'url(external)'})
assert.equal(colors.turn,1)
for (const side of ['top','right','bottom','left','auto']) {
  c.clientWidth=side==='auto'?200:8000
  colors.set({side})
  colors.finish()
  assert.ok(c.width<=2800 && c.height<=2800)
  assert.equal(raf.size,0)
  assert.equal(depth,0)
}
const last=draws
colors.set({intensity:0})
colors.finish()
assert.equal(draws,last)
colors.destroy()
colors.set({turn:-1})
events(c,'Home')
assert.equal(c.getAttribute('role'),'img')
assert.equal(c.getAttribute('aria-label'),'Aperture')
assert.equal(c.style.touchAction,'auto')
assert.equal(c.attrs.size,2)
assert.equal(raf.size,0)
assert.equal(observers,0)
const sky=new Item()
const background=dyeplate(sky,{interactive:false})
assert.equal(sky.attrs.size,0)
background.destroy()
assert.equal(raf.size,0)
assert.equal(observers,0)
console.log('Plates: four title lengths, alternate inks, lens directions, navigation, fallback and teardown OK')
