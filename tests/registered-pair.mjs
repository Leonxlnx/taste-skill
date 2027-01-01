// node tests/registered-pair.mjs [--no-browser]
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {registerPair} from '../skills/taste-skill/assets/layers/paired.mjs'
import {locate,measure,options} from '../skills/taste-skill/scripts/register.mjs'
import {pictureLab} from '../skills/taste-skill/scripts/lib/style-picture.mjs'

// Read the browser's column-major representation. Compare on landmarks that
// the fit has never seen, including at the edges of the shared plane.
function read(style,size) {
  assert.equal(style.width,size[0]+'px')
  assert.equal(style.height,size[1]+'px')
  assert.equal(style.transformOrigin,'0 0')
  assert.match(style.transform,/^matrix3d\(.+\)$/)
  const a=style.transform.slice(9,-1).split(',').map(Number)
  assert.equal(a.length,16)
  assert.ok(a.every(Number.isFinite))
  return ([x,y])=>{
    const w=a[3]*x+a[7]*y+a[15]
    assert.ok(w>0)
    return [(a[0]*x+a[4]*y+a[12])/w,(a[1]*x+a[5]*y+a[13])/w]
  }
}
function near(a,b,tolerance=1e-6) {
  assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<tolerance,JSON.stringify([a,b]))
}
function corners([w,h]) {return [[0,0],[w,0],[w,h],[0,h]]}
function inside(view,bounds) {
  for(const [x,y] of view)for(const [i,[u,v]] of bounds.entries()) {
    const [s,t]=bounds[(i+1)%4]
    const d=((s-u)*(y-v)-(t-v)*(x-u))/Math.hypot(s-u,t-v)
    assert.ok(d>=-.00001,'Gap px '+(-d))
  }
}

const sites=[[.19,.13],[.82,.11],[.73,.58],[.45,.56],[.19,.76],[.81,.77],[.84,.85],[.38,.22]]
const rect=[1600,1000]
let seed=940
const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646
let count=0
for(let n=0;n<36;n++){
  const base=n%2?[910,1270]:rect
  const second=[887+n*7,1150-n*12]
  const a=.78+rand()*.044,e=.75+rand()*.051
  const [b,d,g,h]=Array.from({length:4},()=>.102*(rand()-.5))
  const change=([x,y])=>{
    const u=x/second[0],v=y/second[1],z=1+u*g+v*h
    return [(a*u+b*v+.095)*base[0]/z,(d*u+e*v+.12)*base[1]/z]
  }
  const points=sites.map(([x,y])=>{
    const p=[x*second[0],y*second[1]]
    return [...change(p),...p]
  })
  const pair=registerPair({base,second,points})
  assert.ok(pair.error<1e-7)
  assert.equal(pair.errors.length,points.length)
  for(const [width,height] of [[320,610],[390.5,471],[1440,777],[1249,301],[175,48]]){
    const focus=[.34+rand()*.25,.32+rand()*.33]
    const result=pair.frame(width,height,{focus,zoom:n%3===0?1:1.55})
    assert.ok(result.error<1e-6)
    const flat=read(result.base,base),plane=read(result.second,second)
    near(flat([focus[0]*base[0],focus[1]*base[1]]),[width/2,height/2])
    for(const p of [...corners(second),[rand()*second[0],rand()*second[1]]])near(plane(p),flat(change(p)))
    const view=[[-1,-1],[width+1,-1],[width+1,height+1],[-1,height+1]]
    inside(view,corners(base).map(flat))
    inside(view,corners(second).map(plane))
    count++
  }
}

const points=sites.map(([x,y])=>[x*rect[0],y*rect[1],x*rect[0],y*rect[1]])
const cfg={base:rect,second:rect,points}
const frame=registerPair(cfg).frame
const same=frame(600,280)
near(read(same.second,rect)([800,500]),[300,140])
const perturbed=points.map(([x,y,u,v],i)=>[x,y,u,v+(i===2?3:0)])
const loose=registerPair({...cfg,points:perturbed})
assert.ok(loose.error>=1&&loose.error<=3)
assert.ok(loose.frame(600,300).error<loose.error)
assert.ok(loose.frame(2400,1600).error>loose.error)
assert.throws(()=>registerPair({...cfg,points:perturbed,limit:.0001}),/agree/)
assert.throws(()=>registerPair({...cfg,points:points.slice(0,4)}),/landmarks/)
assert.doesNotThrow(()=>registerPair({...cfg,points:points.slice(0,5)}))
for(const options of [
  {points:Array(129).fill(points[0])},{points:[...points,points[0]]},
  {points:[...points,[1,1,1,NaN]]},{points:[...points,[1601,0,1,1]]},
  {points:[...points,[0,-1,1,1]]},{points:[...points,[1,1,1]]},
  {points:points.map((_,i)=>[i*50,i*50,i*100,i*100])},
  {points:points.map(([x,y,u,v])=>[1600-x,y,u,v])},
  {points:points.map(([x,y,u,v])=>[x,1000-y,u,v])},
  {points:points.map(([x,y,u,v],i)=>[x,y,u,v+(i===2?180:0)])},
  {points:null},{second:[Infinity,1]},{base:[0,1]},{base:[800]}, {base:'1600x1000'},
  {limit:0},{limit:NaN},{limit:.1}
])assert.throws(()=>registerPair({...cfg,...options}))
for(const params of [[0,1],[9,0],[130,Infinity],[1,1,{zoom:.9}],[1,1,{zoom:Infinity}],
  [100,120,{focus:[1,0]}],[1,1,{focus:'auto'}],[1,1,{focus:[.5,2]}]])
  assert.throws(()=>frame(...params))
const cropped=registerPair({...cfg,points:points.map(([x,y,u,v])=>[x*.6+200,y*.7+100,u,v])})
assert.throws(()=>cropped.frame(400,200,{focus:[.05,.05]}),/inside/)
assert.doesNotThrow(()=>cropped.frame(400,200))
console.log('PASS',count,'independent projections, both crops, residuals and invalid landmarks')

for(const args of [[],['a','b','--points','0,0,1,1'],['a','b','--radius','0'],
  ['a','b','--radius','1.2'],['a','b','--radius','1000'],['a','b','--points','x '.repeat(5)],
  ['https://example.test/1.jpg','b','--points','1,1,1,1 '.repeat(5)]])assert.throws(()=>options(args))

if(!process.argv.includes('--no-browser'))await pictureLab(async tab=>{
  // Plain test textures. The second sample has a known offset, a change
  // of contrast and several changed objects away from the landmarks.
  const input=await tab.evaluate(()=>{
    function make(dx,dy,pattern) {
      const w=540,h=320
      const canvas=document.createElement('canvas')
      canvas.width=w;canvas.height=h
      const ctx=canvas.getContext('2d')
      ctx.fillStyle='#777'
      ctx.fillRect(0,0,w,h)
      if(pattern==='repeat'){
        ctx.fillStyle='#222'
        for(let x=0;x<w;x+=8)ctx.fillRect(x,0,4,h)
      }
      if(pattern==='normal'){
        let a=32
        const random=()=>((a=a*16807%2147483647)-1)/2147483646
        ctx.globalAlpha=dx ? .74 : 1
        for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
          const l=Math.round(random()*220)
          ctx.fillStyle='rgb('+l+','+l+','+l+')'
          ctx.fillRect(x+dx,y+dy,2,2)
        }
        ctx.fillStyle=dy?'green':'navy'
        ctx.fillRect(200,111,62,54)
      }
      return {original:[w,h],src:canvas.toDataURL('image/png')}
    }
    return {one:make(0,0,'normal'),two:make(-6,4,'normal'),blank:make(0,0),repeat:make(0,0,'repeat')}
  })
  const guesses=[[65,52],[415,87],[446,263],[123,198],[346,131],[74,246],[169,85],[313,241]]
    .map(([x,y],i)=>[x,y,x-5+(i%4),y+1+(i%3)])
  const r=await measure(tab,key=>input[key],{base:'one',second:'two',points:guesses,radius:12})
  assert.ok(r.error<.15)
  for(const [x,y,u,v] of r.points)near([x-6,y+4],[u,v],.15)
  assert.deepEqual(Object.keys(r).sort(),['base','error','errors','points','second'])
  const pair=registerPair(r)
  for(const [width,height] of [[1210,725],[322,401]]){
    const layers=pair.frame(width,height)
    const actual=await tab.evaluate(({base,second})=>{
      const check=(style,x,y)=>{
        const el=document.body.appendChild(document.createElement('div'))
        Object.assign(el.style,style)
        const m=new DOMMatrix(getComputedStyle(el).transform)
        const p=m.transformPoint(new DOMPoint(x,y))
        el.remove()
        return [p.x/p.w,p.y/p.w]
      }
      return [check(base,158,188),check(second,152,192)]
    },layers)
    near(...actual,.3)
  }
  for(const key of ['blank','repeat']){
    const result=await tab.evaluate(locate,{a:input[key],b:input[key],points:guesses,radius:18})
    assert.ok(result.every(x=>x===null))
  }
  await assert.rejects(()=>measure(tab,key=>input[key],{base:'one',second:'blank',points:guesses,radius:5}),/Check mark/)
  await assert.rejects(()=>measure(tab,key=>input[key],{base:'one',second:'two',points:guesses,radius:1}),/Check mark/)
  console.log('PASS offline patch search, ambiguous repeats, missing detail and browser transforms')
  // Exercise the standalone component and its no-JS markup, including
  // fallback on a narrow crop and unmounting while a choice is active.
  const read=file=>readFileSync(new URL('../skills/taste-skill/assets/layers/'+file,import.meta.url),'utf8').replace(/\r\n?/g,'\n')
  const bundle=read('paired.mjs')+'\n'+read('pair-view.mjs').replace(/^import .*$/m,'')+'\nwindow.mountPair=mountPair'
  const {frameTree}=await tab.call('Page.getFrameTree')
  const markup=read('paired.md').split('```html\n')[1].split('\n```')[0].replace(/^<link.*$/m,'')
    .replace('on.webp',input.one.src).replace('off.webp',input.two.src)
  const html='<!doctype html><style>'+read('pair-view.css')+'#wall{width:740px}</style>'+markup+
    '<script type="module">'+bundle+'</script>'
  await tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html})
  const result=await tab.evaluate(async cfg=>{
    const root=document.querySelector('#wall'),stage=root.querySelector('[data-pair-stage]')
    const buttons=root.querySelector('[data-pair-choices]')
    const frames=[...stage.children],photos=frames.map(el=>el.querySelector('img'))
    const step=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
    await step()
    const ok=[],remember=root.cloneNode(true)
    const controller=new AbortController()
    const ui=await window.mountPair(root,cfg,{signal:controller.signal})
    ok.push(!buttons.hidden,root.dataset.tsAligned==='0',buttons.children[0].getAttribute('aria-pressed')==='true')
    buttons.children[1].click()
    await step()
    ok.push(root.dataset.tsAligned==='1',frames[0].getAttribute('aria-hidden')==='true',
      getComputedStyle(frames[1]).transitionDuration==='0s')
    ui.select(0)
    const wide=photos[0].style.transform
    root.style.width='326px'
    await step()
    ok.push(wide!==photos[0].style.transform,photos[0].style.transform!=='')
    controller.abort()
    root.getAttribute('style')
    root.removeAttribute('style')
    ui.select(1)
    ok.push(buttons.hidden,root.isEqualNode(remember))
    const second=cfg.second.map(n=>n*1.1)
    let refused=false
    try{await window.mountPair(root,{...cfg,second})}catch{refused=true}
    ok.push(refused,root.isEqualNode(remember))
    let fallback=false
    root.style.width='740px'
    await window.mountPair(root,cfg,{focus:w=>w>400?[.5,.5]:[0,0],onFallback:()=>{fallback=true}})
    ok.push(!buttons.hidden)
    root.style.width='320px'
    await step()
    ok.push(fallback,buttons.hidden,frames.every(el=>!el.hasAttribute('aria-hidden')),
      photos.every(el=>!el.hasAttribute('style')))
    return ok
  },r)
  assert.ok(result.length>=14&&result.every(Boolean),JSON.stringify(result))
  console.log('PASS labelled comparison, responsive fit, reduced motion, abort and static fallback')
})
