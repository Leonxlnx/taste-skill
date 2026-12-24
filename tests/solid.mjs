// node tests/solid.mjs [--no-browser]
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { Script } from 'node:vm'
import { editor,makeProof,options } from '../skills/taste-skill/scripts/solid.mjs'
import { exportGLB } from '../skills/taste-skill/assets/solid/export.mjs'
import { recipe,profiles,shape } from '../skills/taste-skill/assets/solid/casting.mjs'
import { pattern,solid } from '../skills/taste-skill/assets/solid/shape.mjs'
import { render } from '../skills/taste-skill/assets/solid/raster.mjs'
import { booth,pigment } from '../skills/taste-skill/assets/solid/booth.mjs'
import { prepare } from '../skills/taste-skill/assets/solid/view.mjs'
import { bundle } from '../skills/taste-skill/scripts/lib/style-export.mjs'
import { pictureLab } from '../skills/taste-skill/scripts/lib/style-picture.mjs'

const settings=options(['Type','--cut','press','--ink','1020FE','--turn=-18','--size','512']).settings
assert.equal(settings.tint,'#1020FE')
assert.equal(settings.turn,-18)
assert.equal(recipe({text:'  O\u0308l  '}).text,'Öl')
assert.equal(options(['--finish','prism']).settings.tint,7)
assert.equal(options(['--wire','0102CC']).settings.reveal,0)
assert.equal(options(['--wire','#013af1','--reveal','.75']).settings.reveal,.75)
for(const args of [['--wire','red'],['--reveal','0.2'],['--wire','ffffff','--reveal','1.1'],
  ['--wire','cccccc','--reveal=-1'],['--wire','FFFFFF','--reveal','NaN']])assert.throws(()=>options(args))
assert.equal(options(['--mask','mark.png']).mask,'mark.png')
for(const x of [
  ['a','b'],['text','--mask','a.png'],['--size','NaN'],['--lift','0xC'],
  ['--depth','2.3'],['--cut','__proto__'],['--face','../a'],['--finish','lime'],
  ['--ink','#GGEE00'],['--ink','111111','--finish','gold'],['--size','4'],
  ['--turn','232'],['abcdefghijklmn'],['</script>'],['???'],['.'],[' ']
])assert.throws(()=>options(x))
for(const x of [null,Infinity,'red',8,-1,'constructor',{},2.25])assert.throws(()=>recipe({tint:x}))
for(const x of ['http://example.test/','<script>','data:text/html;base64,QQ=='])assert.throws(()=>editor(settings,x))
for(const x of ['./SolidMark.tsx','../solid.d.mts','sub/solid.d.mts','../SolidMark.tsx'])assert.throws(()=>bundle({[x]:'x'}))
assert(bundle({'SolidMark.tsx':'a','solid.d.mts':'b'}).size>2)
assert.deepEqual(pigment('#00ff00'),[0,1,0])
assert.throws(()=>booth(1,5000))
assert.throws(()=>booth('blue'))
for(let i=0;i<8;i++){
  const m=booth(i,72)
  assert.equal(m.pixels.length,4*72*72)
  assert.equal(m,booth(i,72))
}
const html=editor(settings)
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)]
assert.equal(scripts.length,1)
new Script(scripts[0][1])
assert(html.includes("script-src 'sha256-"+createHash('sha256').update(scripts[0][1]).digest('base64')+"'"))
assert(html.includes("default-src 'none'")&&html.includes("worker-src blob:"))
assert(!html.includes("'unsafe-eval'"))

function loop(w,h){
  const alpha=new Float32Array(w*h)
  for(let i=0;i<alpha.length;i++){
    const u=i%w-w/2,v=Math.floor(i/w)-h/2
    const radius=Math.min(w,h)
    const r=Math.hypot(u,v)
    alpha[i]=Math.max(0,Math.min(1,r-.19*radius,.41*radius-r))
  }
  return {w,h,alpha,depth:100,px:w*.89}
}
function verifyBinary(bytes){
  const read=i=>new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(i,true)
  assert.equal(read(0),0x46546c67);assert.equal(read(4),2)
  assert.equal(read(8),bytes.length);assert.equal(read(16),0x4e4f534a)
  const n=read(12)
  assert.equal(n%4,0)
  const scene=JSON.parse(new TextDecoder().decode(bytes.slice(20,n+20)))
  assert.equal(read(n+24),0x004e4942)
  assert.equal(read(n+20)+28+n,bytes.byteLength)
  assert.equal(scene.asset.version,'2.0')
  assert.equal(scene.buffers.length,1)
  assert(!('uri' in scene.buffers[0]))
  assert(scene.bufferViews.every(v=>v.byteOffset%4===0&&v.byteLength+v.byteOffset<=scene.buffers[0].byteLength))
  const [a,b,c]=scene.accessors
  assert.equal(a.count,b.count)
  const offset=n+28+bytes.byteOffset
  const indices=c.componentType===5123?Uint16Array:c.componentType===5125?Uint32Array:null
  assert(indices)
  const [p,d,t]=scene.bufferViews.map(({byteOffset,byteLength},i)=>{
    const C=i===2?indices:Float32Array
    return new C(bytes.buffer,offset+byteOffset,byteLength/C.BYTES_PER_ELEMENT)
  })
  assert.equal(p.length,a.count*3)
  assert.equal(d.length,p.length)
  assert.equal(t.length,c.count)
  for(let i=0;i<p.length;i+=3){
    for(let k=0;k<3;k++)assert(p[i+k]>=a.min[k]&&p[i+k]<=a.max[k])
    assert(Math.abs(Math.hypot(d[i],d[i+1],d[i+2])-1)<1e-5)
  }
  return {p,d,t,material:scene.materials[0].pbrMetallicRoughness,component:c.componentType}
}
function closed({p,d,t}){
  let volume=0
  const edges=new Map()
  for(let i=0;i<t.length;i+=3){
    for(let j=0;j<3;j++){
      const a=t[i+j],b=t[i+(j+1)%3]
      assert(a<p.length/3&&a!==b)
      const key=Math.min(a,b)*p.length+Math.max(a,b)
      const counts=edges.get(key)??0
      const side=a<b?1:2
      assert.equal(counts&side,0,'duplicate use of oriented edge')
      edges.set(key,counts|side)
    }
    const a=3*t[i],b=3*t[i+1],c=3*t[i+2]
    const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2]
    const u=p[c]-p[a],v=p[c+1]-p[a+1],w=p[c+2]-p[a+2]
    const A=y*w-z*v,B=z*u-x*w,C=x*v-y*u
    assert(A*(d[a]+d[b]+d[c])+B*(d[a+1]+d[b+1]+d[c+1])+C*(d[a+2]+d[b+2]+d[c+2])>0)
    volume+=A*p[a]+B*p[a+1]+C*p[a+2]
  }
  assert(volume>0)
  // Two incident faces, one in each direction. An annular letter has
  // one tunnel, so its Euler characteristic is zero.
  for(const n of edges.values())assert.equal(n,3)
  assert.equal(p.length/3-edges.size+t.length/3,0)
}
const mask=loop(165,160)
const edges=pattern(mask)
const broken=loop(165,160)
broken.alpha[0]=1
assert.throws(()=>pattern(broken))
assert.throws(()=>pattern({...mask,px:Infinity}))
assert.throws(()=>solid(edges,{cut:'other'}))
assert.throws(()=>solid(edges,{sample:0}))
const looks=new Set()
for(const cut of profiles){
  const m=solid(edges,{cut,sample:2.1})
  assert(m.wall>0)
  for(const depth of [.4,1,2.2]){
    const box=verifyBinary(exportGLB(m,{depth,tint:settings.tint}))
    assert.equal(box.component,5123)
    assert.deepEqual(box.material.baseColorFactor,[...pigment(settings.tint),1])
    closed(box)
  }
  const image=render(m,228,228,{turn:0,lean:0,lift:0,tint:settings.tint})
  const etched=reveal=>render(m,228,228,{turn:0,lean:0,lift:0,tint:settings.tint,wire:'#234890',reveal}).data
  const lines=etched(0),part=etched(.5),full=etched(1)
  assert.deepEqual(full,image.data)
  assert(lines.some((v,i)=>part[i]!==v)&&full.some((v,i)=>part[i]!==v))
  for(let i=3;i<full.length;i+=4){
    assert(full[i]===lines[i]&&full[i]===part[i])
    // No depth change or cross-fade. The cut is attached to the object.
    if(full[i]===255&&Math.abs((i>>2)%228-114)>4){
      const target=(i>>2)%228<114?full:lines
      assert(part[i-3]===target[i-3]&&part[i-2]===target[i-2]&&part[i-1]===target[i-1])
    }
  }
  const at=(x,y)=>image.data[4*(x+y*228)+3]
  assert.equal(at(114,114),0)
  assert.equal(at(114,35),255)
  assert.equal(at(0,0),0)
  looks.add(createHash('sha256').update(image.data).digest('hex'))
  assert.throws(()=>render(m,1,20000))
  assert.throws(()=>exportGLB(m,{depth:-1}))
  assert.throws(()=>exportGLB({...m,tri:new Uint32Array([0,2,m.ao.length])}))
}
assert.equal(looks.size,4)
const high=solid(pattern(loop(496,500)),{sample:1.55})
const big=verifyBinary(exportGLB(high))
assert.equal(big.component,5125)
closed(big)
const job=prepare(mask,'cast',null,shape)
assert((await job.result).wall>0)
job.cancel()
console.log('ok - four forms, eight finishes, custom ink, 16/32-bit closed meshes, transparent counters and offline editor policy')

if(!process.argv.includes('--no-browser'))await pictureLab(async tab=>{
  const result=await makeProof(tab,settings)
  assert.equal(Math.max(result.width,result.height),512)
  const png=result.files['mark.png']
  assert.deepEqual([...png.subarray(0,8)],[137,80,78,71,13,10,26,10])
  const file=verifyBinary(result.files['mark.glb'])
  assert.deepEqual(file.material.baseColorFactor,[...pigment(settings.tint),1])
  assert(!result.files['solid.mjs'].includes('data:font/woff2;base64,d09'))
  const {frameTree}=await tab.call('Page.getFrameTree')
  await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html})
  const test=await tab.evaluate(async()=>{
    const field=document.querySelector('#surface'),title=document.querySelector('#title')
    function until(condition){
      const start=Date.now()
      return new Promise(resolve=>{
        function next(){
          if(condition()||Date.now()-start>56000)resolve(condition())
          else setTimeout(next,50)
        }
        next()
      })
    }
    function write(value){title.value=value;title.dispatchEvent(new Event('input'))}
    const first=await until(()=>!!field.dataset.state)
    const state=field.dataset.state
    write('A');write('B');write('A')
    document.querySelectorAll('.relief button')[2].click()
    const edited=await until(()=>field.dataset.state!==state&&field.dataset.letters==='A'&&field.dataset.cut==='record')
    field.dispatchEvent(new KeyboardEvent('keydown',{key:'End'}))
    const turn=field.getAttribute('aria-valuenow')
    write('??')
    const invalid=!!document.querySelector('#issue').textContent&&document.querySelector('#glb').disabled
    document.querySelector('#reset').click()
    const reset=await until(()=>field.dataset.letters==='Type'&&field.dataset.cut==='press'&&!document.querySelector('#png').disabled)
    const lines=document.querySelector('#lines')
    lines.click()
    const reveal=document.querySelector('#reveal')
    reveal.value='75';reveal.dispatchEvent(new Event('input'))
    const ready=!document.querySelector('#pen').hidden&&document.querySelector('#amount').value==='75%'
    document.querySelector('#reset').click()
    return {first,edited,turn,invalid,reset,contour:ready&&!lines.checked&&document.querySelector('#pen').hidden}
  })
  assert.deepEqual(test,{first:true,edited:true,turn:'180',invalid:true,reset:true,contour:true})
  for(const [width,zoom] of [[1440,100],[900,100],[390,100],[320,100],[390,200],[320,200]]){
    await tab.call('Emulation.setDeviceMetricsOverride',{width,height:810,mobile:false,deviceScaleFactor:1})
    const clear=await tab.evaluate(async z=>{
      if(!document.querySelector('#lines').checked)document.querySelector('#lines').click()
      document.documentElement.style.fontSize=z+'%'
      await document.fonts.ready
      return document.documentElement.scrollWidth<=innerWidth+1&&
        [...document.querySelectorAll('fieldset,label,button')].every(b=>b.scrollWidth<=b.clientWidth+1)
    },zoom)
    assert(clear,'Clip at '+width+' and '+zoom+'%')
  }
  console.log('ok - local PNG and GLB, real font, rapid edits, reset, keyboard, 320px and 200% type')
})
