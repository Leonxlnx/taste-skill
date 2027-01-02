// node tests/sign-lamps.mjs. Test the stencil shipped by --take R153.
import assert from 'node:assert/strict'
import { tmpdir } from 'node:os'
import { startChrome, findBrowser, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs'
import { filesFor } from '../skills/taste-skill/scripts/lib/part-files.mjs'

const files=await filesFor('R153')
const folder='designs/emissive-dot-scoreboard/'
assert.match(Buffer.from(files.get(folder+'stencil.d.mts')).toString(),/entryDuration/)
const moduleURL='data:text/javascript;base64,'+Buffer.from(files.get(folder+'stencil.mjs')).toString('base64')

async function install(url){
  const {sign}=await import(url)
  const style=document.createElement('style')
  style.textContent='body{margin:0;height:3800px}canvas{position:absolute;top:1250px;left:10px;width:210px;height:210px}'
  document.head.append(style)
  const c=document.createElement('canvas')
  document.body.append(c)
  const ctx=c.getContext('2d',{willReadFrequently:true})
  const frames=async(n=3)=>{for(let i=0;i<n;i++)await new Promise(r=>requestAnimationFrame(r))}
  const paths=['M2 3H8V21H2Z','M16 3H22V21H16Z','M9 3H15V21H9Z']
  let controller,draws=0
  const clear=ctx.clearRect.bind(ctx)
  ctx.clearRect=(...args)=>{draws++;clear(...args)}
  function stats(){
    const a=ctx.getImageData(0,0,c.width,c.height).data
    let size=0,x=0
    for(let i=0;i<a.length;i+=4)if(a[i+1]>174&&a[i+3]>35){
      size++;x+=i/4%c.width
    }
    return {size,x:Math.round(100*x/(Math.max(1,size)*c.width)),draws}
  }
  async function move(position){
    const y=c.getBoundingClientRect().top+scrollY
    scrollTo(0,Math.round(y-innerHeight+position*c.offsetHeight))
    await frames(4)
    return stats()
  }
  async function add(options={}){
    controller?.destroy()
    await move(-1)
    draws=0
    controller=sign(c,paths[0],{units:24,cols:40,entry:true,duration:280,entryDuration:770,...options})
    await frames()
    return stats()
  }
  async function complete(){
    let last=-1,still=0
    for(let n=0;n<450;n++){
      await frames(1)
      still=last===draws?still+1:0
      if(still===5)return stats()
      last=draws
    }
    throw Error('display keeps drawing after arrival')
  }
  async function hidden(state){
    if(state)Object.defineProperty(document,'hidden',{value:true,configurable:true})
    else delete document.hidden
    document.dispatchEvent(new Event('visibilitychange'))
    await frames()
    return stats()
  }
  // The rejected destination is on the other side. Even a single frame
  // painted from that path will give the wrong center of light.
  function interrupt(){
    const start=stats()
    controller.show(paths[1])
    const once=stats()
    controller.show(paths[2])
    return [start,once,stats()]
  }
  function show(k){controller.show(paths[k]);return stats()}
  function stop(){
    controller.show(paths[0]);controller.destroy()
    const before=draws
    controller.show(paths[1])
    return before
  }
  window.room={add,move,show,interrupt,complete,hidden,stats,stop}
}

assert(findBrowser(), 'Set CHROME_PATH to a Chromium executable')
const browser = startChrome({base: process.env.TASTE_SKILL_TMP || tmpdir(), args: [...CPU_GL,'--disable-background-networking']})
try {
  await browser.ready
  const {targetId} = await browser.call('Target.createTarget',{url:'about:blank'})
  const {sessionId} = await browser.call('Target.attachToTarget',{targetId,flatten:true})
  const send = (method,params={}) => browser.call(method,params,sessionId,30000)
  const ev = async expression => {
    const response = await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true})
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text)
    return response.result.value
  }
  const motion = reduce => send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduce?'reduce':'no-preference'}]})
  await send('Emulation.setDeviceMetricsOverride',{width:1200,height:768,deviceScaleFactor:1,mobile:false})
  await motion(false)
  await ev('('+install.toString()+')('+JSON.stringify(moduleURL)+')')
  const cold=await ev('room.add()')
  assert.ok(cold.size>0&&cold.x<32)
  assert.deepEqual(await ev('room.move(.26)'),cold,'started on a narrow edge')
  const latest=await ev('room.show(1)')
  assert.ok(latest.x>67)
  await ev('room.hidden(true)')
  assert.deepEqual(await ev('room.move(1.02)'),latest,'spent entrance while hidden')
  await ev('room.hidden(false)')
  const warm=await ev('room.complete()')
  assert.ok(warm.size>latest.size*1.6&&warm.x>67&&warm.draws>latest.draws+2,JSON.stringify({latest,warm}))
  await ev('room.move(-1)')
  assert.deepEqual(await ev('room.move(1.02)'),warm,'re-entering the same sign replayed it')
  await ev('room.show(0)')
  await ev('room.complete()')
  const change=await ev('room.interrupt()')
  assert.ok(change[0].x<32)
  for(const image of change.slice(1)){
    assert.equal(image.x,change[0].x)
    assert.equal(image.size,change[0].size)
  }
  const end=await ev('room.complete()')
  assert.ok(Math.abs(end.x-50)<3&&end.size>cold.size*1.6)
  const before=await ev('room.stop()')
  assert.equal((await ev('room.complete()')).draws,before)
  await motion(true)
  const still=await ev('room.add()')
  assert.ok(still.size>cold.size*1.6)
  assert.deepEqual(await ev('room.move(1.02)'),still)
  assert.ok((await ev('room.show(1)')).x>67)
  await motion(false)
  const restored=await ev('room.complete()')
  assert.equal(restored.draws,still.draws+1)
  await ev('room.add({entryDuration:3000})')
  await ev('room.move(1.02)')
  await motion(true)
  const final=await ev('room.complete()')
  assert.equal(final.size,still.size)
  assert.equal((await ev('room.show(2)')).x,50)
  await ev('room.stop()')
  console.log('ok - R153 lamp brightness, foreground arrival, interruption, reduced motion and cleanup')
}finally{await browser.close()}
