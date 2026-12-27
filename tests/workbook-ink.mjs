import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {paintTools} from '../skills/taste-skill/scripts/lib/paint-engine.mjs'
import {backing,canOverlay,coverInk} from '../skills/taste-skill/assets/workbook/cover-ink.mjs'
import {inkSignal,probeInk,noteInk} from '../skills/taste-skill/assets/workbook/ink-probe.mjs'

// White text on noisy backgrounds. The supporting tone differs under strokes
// and in the gaps. A sample over the full line gives the opposite verdict.
const W=156,H=32
function render({lost=()=>true,alpha=1,thin=false,channel=3}={}) {
  const frames=Array.from({length:4},()=>({w:W,h:H,ch:channel,data:Buffer.alloc(W*H*channel,255)}))
  for(let y=0;y<H;y++) for(let x=0;x<W;x++) {
    const mark=x%13, stroke=y>=5 && y<=25 && (mark>=3 && mark<=6 || y===5 && mark>=2 && mark<=10)
    const k=stroke ? (thin ? .42 : 1) : (mark===2 || mark===7) && y>=5 && y<=25 ? .35 : 0
    for(let c=0;c<3;c++) {
      const tone=(x*7+y*13+c*11)%24
      const base=stroke===lost(x)?255-tone:10+tone
      const over=(color,a=k)=>Math.round(base*(1-a)+color*a)
      const colors=[over(255,k*alpha),base,over(0),over(255)]
      frames.forEach((f,i)=>f.data[(y*W+x)*channel+c]=colors[i])
    }
  }
  return frames
}
const verdict=(frames,status)=>assert.equal(inkSignal(frames).status,status)
verdict(render(),'faint')
verdict(render({channel:4}),'faint')
verdict(render({lost:()=>false}),'clear')
verdict(render({lost:()=>false,alpha:.06}),'faint')
const smoothing=render()
for(let y=5;y<25;y++) for(let x=2;x<W;x+=13) {
  const i=(y*W+x)*3
  for(let k=i;k<i+3;k++) {
    smoothing[0].data[k]=smoothing[3].data[k]=245
    smoothing[1].data[k]=216
    smoothing[2].data[k]=171
  }
}
verdict(smoothing,'faint')
verdict(render({lost:x=>x>110 && x<119}),'clear')
const right=inkSignal(render({lost:x=>x>76}))
assert(right.status==='faint' && right.x>95)
verdict(render({thin:true}),'unsupported')
const drift=render()
for(let i=0;i<550;i++) drift[1].data[i]^=199
verdict(drift,'unstable')
const mismatch=render()
mismatch[2].w++
verdict(mismatch,'unsupported')
const stale=render()
stale[2]=stale[3]
verdict(stale,'unstable')
verdict(Array(4).fill(render()[1]),'unsupported')
const alpha=render({channel:4})
alpha[1].data[3]=30
verdict(alpha,'unsupported')

// The capture boundary uses only geometry, a private random key and state names.
function fake({fail,interrupt,resize,decodeFail}={}) {
  const events=[],pictures=render()
  let captures=0,painted=false
  const run=async (fn,arg)=>{
    if(fn.name==='prepareInk') {
      events.push('plan')
      return {scroll:832,clip:{x:12,y:905,width:W,height:H,scale:1}}
    }
    const {phase}=arg
    events.push(phase)
    if(phase==='done') {painted=false;return true}
    if(phase===0) painted=true
    return phase!==interrupt
  }
  const call=async (method,{format,clip})=>{
    assert.equal(method,'Page.captureScreenshot')
    assert.equal(format,'png')
    assert.equal(clip.width*clip.height,W*H)
    if(++captures===fail) throw Error('private capture error')
    const buf=Buffer.alloc(24)
    buf[0]=captures-1
    buf.writeUInt32BE(resize?W+1:W,16)
    buf.writeUInt32BE(H,20)
    return {data:buf.toString('base64')}
  }
  const decodePng=bytes=>{
    assert(!painted)
    if(decodeFail) throw Error('private decoder error')
    return pictures[bytes[0]]
  }
  return {call,run,decodePng,events}
}
for(const opts of [{},{enabled:true,task:true},{enabled:true,motion:[0,100]},{enabled:true,point:[0,NaN]}]) {
  const api=fake()
  assert.deepEqual(await probeInk(api,opts),{status:'skipped'})
  assert.deepEqual(api.events,[])
}
for(const [options,status] of [
  [{},'faint'],[{fail:1},'unavailable'],[{fail:3},'unavailable'],[{fail:4},'unavailable'],
  [{interrupt:1},'unstable'],[{interrupt:'verify'},'unstable'],[{resize:true},'unsupported'],[{decodeFail:true},'unavailable']
]) {
  const api=fake(options)
  const out=await probeInk(api,{enabled:true})
  assert.equal(out.status,status)
  assert.equal(api.events.at(-1),'done')
  if(status==='faint') {
    assert.deepEqual(api.events,['plan',0,1,2,'verify','done'])
    assert.deepEqual(out,{status,scroll:832,left:12,right:168,x:43,y:89})
  } else assert.deepEqual(out,{status})
}
const sample={status:'faint',x:64,y:90,scroll:80}
const view={width:400,height:800,counts:{},findings:[],
  swatches:[{where:'#private',lines:[[40,72,200,40],[40,200,180,40]]}]}
const ink=[[.15,.1,.12,.02,false],[.4,.11,.08,.03,true]]
assert.equal(noteInk(view,{status:'clear'},{opening:true,ink}),ink)
assert.equal(view.swatches[0].lines.length,2)
assert.deepEqual(noteInk(view,sample,{opening:true,ink}),[ink[1]])
assert.deepEqual(view.swatches[0].lines,[[40,200,180,40]])
noteInk(view,sample)
assert.equal(view.findings.length,1)
assert.equal(view.counts['image-ink'],1)
assert.equal(view.findings[0].where,'scroll 80px, near 64, 90px')
assert(!JSON.stringify(view.findings).includes('private'))

// Run the actual serialized transaction in a mock isolated world. A concurrent
// author adds a sheet and a highlight, or the timeout fires before the next CDP step.
for(const interruption of ['author','timeout','geometry','late-frame']) {
  const sheets=[{}], registry=new Map(), first=sheets[0], late={}, added={}
  const box={width:W,height:H,left:0,right:W,top:0,bottom:H}
  const heading={getBoundingClientRect:()=>box,checkVisibility:()=>true,isConnected:true,
    contains:()=>true,closest:q=>q.startsWith('h1')?heading:null,
    childNodes:[{nodeType:3,length:11,data:'secret test'}]}
  const walls=[]
  let watchdog,cleared=false,shots=0
  const world={
    CSS:{highlights:registry},Highlight:class{},CSSStyleSheet:class{replaceSync(){}},
    getSelection:()=>({isCollapsed:true}),devicePixelRatio:1,visualViewport:{scale:1},
    scrollX:0,scrollY:0,innerWidth:390,innerHeight:844,
    setTimeout:fn=>{watchdog=fn;return 12},clearTimeout:id=>{cleared=id===12},
    getComputedStyle:()=>({opacity:'1',filter:'none',mixBlendMode:'normal',maskImage:'none',clip:'auto',
      clipPath:'none',backgroundClip:'border-box',visibility:'visible',writingMode:'horizontal-tb',textShadow:'none',
      webkitTextStrokeWidth:'0px',fontSize:'32px',backgroundImage:'linear-gradient(white,black)',backgroundColor:'transparent'}),
    document:{adoptedStyleSheets:sheets,fonts:{status:'loaded'},body:{},
      querySelectorAll:q=>q.startsWith('h1')?[heading]:q.startsWith('iframe')?walls:[],
      getAnimations:()=>[],elementFromPoint:()=>heading,
      createRange:()=>({setStart(){},setEnd(){},getClientRects:()=>[{...box}]})}
  }
  const run=async (fn,arg)=>{
    const result=runInNewContext('('+fn.toString()+')('+JSON.stringify(arg)+')',world)
    assert(!JSON.stringify(result)?.includes('secret'))
    return result
  }
  const mock=fake()
  const call=async (...args)=>{
    if(++shots===2) {
      assert.equal(registry.size,1)
      assert.equal(sheets.length,2)
      if(interruption==='author') {registry.set('author',added);sheets.push(late)}
      if(interruption==='timeout') watchdog()
      if(interruption==='geometry') box.left+=5
      if(interruption==='late-frame') walls.push({getBoundingClientRect:()=>box})
    }
    return mock.call(...args)
  }
  const out=await probeInk({call,run,decodePng:mock.decodePng},{enabled:true})
  assert.equal(out.status,'unstable',interruption)
  assert.equal(shots,2)
  assert.equal(registry.size,interruption==='author'?1:0)
  if(registry.size) assert.equal(registry.get('author'),added)
  assert.deepEqual(sheets,interruption==='author'?[first,late]:[first])
  assert(cleared && !Object.keys(world).some(k=>k.startsWith('wbInk')))
}
console.log('Masks, noisy backing, weak stretches, alpha, stale paints, bounds, opt-in, cleanup and duplicate hints OK')

// Protect the lettering once across all occupied rows. Repeating a
// backing for each line would darken the shot again when copy wraps.
{
  const {decode,hex,contrast}=paintTools()
  const photos=[{id:'one',back:'m',anchor:'end'},{id:'two',back:'m',anchor:'start'},{id:'both',back:'m'},{id:'sheet'}]
  assert.equal(coverInk([photos[3]],null),'')
  assert.throws(()=>coverInk([{id:'bad]',back:'m'}],null),/Invalid/)
  for(const p of [undefined,{}, {paper:'#eeeeee',ink:'#dddddd'}]){
    assert(!canOverlay(p))
    const css=coverInk(photos,p)
    assert.match(css,/grid-area: -1/)
    assert.doesNotMatch(css,/::before/)
  }
  for(const paper of ['#fbfbfb','#041119','#a4cef0','#fffb9a','#240e3b']){
    for(const ink of ['#fbfbfb','#041119','#a4cef0','#fffb9a','#240e3b']){
      if(!canOverlay({ink,paper}))continue
      const value=backing(ink,paper),tone=decode(paper)
      const css=coverInk(photos,{ink,paper})
      assert.equal(css.match(/::before/g).length,1)
      assert.match(css,/grid-row: 1 \/ -1/)
      assert.match(css,/data-wb-reverse/)
      assert.match(css,/forced-colors/)
      assert.match(css,/data-wb-lift/)
      assert.doesNotMatch(css,/data-grid="sheet"/)
      const blend=value.mode==='darken'?Math.min:Math.max
      for(const r of [0,33,125,255])for(const g of [0,60,150,255])for(const b of [0,19,250,255]){
        const ground=hex([r,g,b].map((c,i)=>Math.round(c+(blend(c,tone[i])-c)*value.alpha)))
        assert(contrast(ink,ground)>=4.5,[ink,ground])
      }
    }
  }
}
