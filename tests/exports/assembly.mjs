// Check the concatenated bytes of the 55 full-canvas frames, in playback
// order, against the independently decoded original Blender render sequence.
import { strict as assert } from 'node:assert'
import { createHash } from 'node:crypto'
import { filesFor,launch,setup,open } from './harness.mjs'

const source=await filesFor('V002')
const sequence=createHash('sha256')
for(let i=1;i<=55;i++)sequence.update(source.get('media/wafer/layer-'+i+'.webp'))
assert.equal(sequence.digest('hex'),'89cfdbc9f59b3254c1ad6658338c034ca77abe40b3271cf333aee37abd54dc9e')
const engine=process.argv[2]||'chromium'
const browser=await launch(engine)
const problems=[]
try{
  for(const [w,h,file,motion] of [[1210,732,'index.html',true],[390,844,'preview.html',false]]){
    const p=await setup(browser,w,h,!motion,problems,'V002 '+w)
    await open(p,source,problems,file)
    const control=p.locator('.ta-surface')
    const at=i=>p.waitForFunction(n=>document.querySelector('.ta-surface')?.dataset.frame===String(n),i)
    const state=()=>control.getAttribute('aria-pressed')
    const show=x=>p.evaluate(n=>document.querySelector('main').dispatchEvent(new CustomEvent('product:seek',{detail:n})),x)
    await at(54)
    assert.equal(await state(),'true')
    assert.match(await control.getAttribute('aria-label'),/Raspberry/)
    assert.equal(await p.locator('.ta-label').count(),3)
    const info=await p.evaluate(async()=>{
      await document.fonts.ready
      const product=document.querySelector('.ta-product')
      const box=product.getBoundingClientRect()
      const annotations=Array.from(document.querySelectorAll('.ta-note'),e=>{
        const r=e.getBoundingClientRect()
        return [r.left,r.right,r.top,r.bottom,parseFloat(getComputedStyle(e).fontSize)]
      })
      return {annotations,span:[innerWidth,innerHeight],object:[box.x,box.y,box.width,box.height]}
    })
    for(const [l,r,t,b,s] of info.annotations)assert.ok(l>=-1&&r<=w+1&&t>=-1&&b<=h+1&&s>=11,JSON.stringify(info))
    assert.ok(info.object[2]>Math.min(w,h)*.6,JSON.stringify(info))
    await control.focus()
    if(motion){
      await p.keyboard.press('Space')
      await p.waitForFunction(()=>{const n=Number(document.querySelector('.ta-surface').dataset.frame);return n<49&&n>1})
      await p.keyboard.press('Enter')
      await at(54)
      await p.keyboard.press('Space')
    }else{
      await p.evaluate(()=>{window.visible=[];new MutationObserver(()=>window.visible.push(Number(document.querySelector('.ta-surface').dataset.frame))).observe(document.querySelector('.ta-surface'),{attributes:true,attributeFilter:['data-frame']})})
      await control.tap()
    }
    await at(0)
    assert.equal(await state(),'false')
    if(!motion)assert.deepEqual(await p.evaluate(()=>window.visible),[0])
    for(const n of [27,11,45,54,0]){
      await show(n/54)
      await at(n)
      assert.equal(await p.locator('.ta-image').evaluate(e=>e.naturalWidth),720)
    }
    await show(-1)
    await at(0)
    await show(2)
    await at(54)
    await p.close()
    console.log(engine,w,'frames, reverse, tap or keys, labels',info.object.map(Math.round).join('/'))
  }
  // Controlled view with bespoke markup, changing motion preference and
  // a bad frame. A stale decode after removal cannot overwrite the next mount.
  const p=await setup(browser,532,354,false,problems,'V002 controls')
  const extra=new Map([['play.html','<!doctype html><meta charset="utf-8"><style>body{margin:0}main{height:310px}</style><link rel="stylesheet" href="designs/exploded-frame/style.css"><main></main>']])
  await open(p,source,problems,'play.html',extra)
  await p.evaluate(async()=>{
    const {mount}=await import('./designs/exploded-frame/index.mjs')
    const el=document.querySelector('main')
    const notices=[],events=[]
    const cfg={frames:['media/wafer/layer-1.webp','data:image/webp;base64,IA==','media/wafer/layer-55.webp'],description:'Layers',mode:'controlled',initial:0,duration:1,onFailure:(e,i)=>notices.push(i),onFrame:i=>events.push(i)}
    const begin=()=>mount(el,cfg)
    window.control={el,notices,events,mount,cfg,instance:begin()}
  })
  const at=i=>p.waitForFunction(n=>document.querySelector('.ta-surface')?.dataset.frame===String(n),i)
  await at(0)
  await p.evaluate(()=>window.control.instance.show(.5))
  await p.waitForFunction(()=>window.control.notices.length===1)
  await at(0)
  await p.evaluate(()=>window.control.instance.playTo(1))
  await at(2)
  assert.deepEqual(await p.evaluate(()=>window.control.events),[0,2])
  await p.evaluate(()=>{
    const {instance,mount,el,cfg}=window.control
    instance.show(0)
    instance()
    instance()
    document.body.style.padding='500px 0'
    window.scrollHandle=mount(el,{...cfg,frames:[cfg.frames[0],cfg.frames[2]],mode:'scroll',initial:1})
    scrollTo(0,0)
  })
  await at(0)
  await p.evaluate(()=>scrollTo(0,720))
  await at(1)
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.evaluate(()=>scrollTo(0,0))
  await p.waitForTimeout(140)
  await at(1)
  await p.emulateMedia({reducedMotion:'no-preference'})
  await at(0)
  await p.evaluate(()=>{window.scrollHandle();window.control.instance.playTo(.75)})
  await p.waitForTimeout(200)
  assert.equal(await p.locator('main > *').count(),0)
  await p.close()
}finally{await browser.close()}
assert.deepEqual(problems,[])
console.log('PASS 55 original renders, both exports, interrupted travel, failure, teardown and reduced motion')
