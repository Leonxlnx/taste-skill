// node tests/helix-entry.mjs. Use the actual standalone N27 export.
import assert from 'node:assert/strict'
import { tmpdir } from 'node:os'
import { startChrome, findBrowser, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs'
import { filesFor } from '../skills/taste-skill/scripts/lib/part-files.mjs'

const files=await filesFor('N27')
const path='designs/photo-helix/'
const read=name=>Buffer.from(files.get(path+name)).toString()
assert.match(read('index.d.mts'),/entrance\?: number/)
const data={css:read('style.css'),mod:'data:text/javascript;base64,'+Buffer.from(read('index.mjs')).toString('base64')}

async function install({css,mod}){
  const {mount}=await import(mod)
  const style=document.createElement('style')
  style.textContent=css+' body{margin:0;height:3800px}#rack{position:absolute;top:1250px;width:100%;height:420px}'
  document.head.append(style)
  const rack=document.createElement('div')
  rack.id='rack'
  document.body.append(rack)
  const tile=document.createElement('canvas')
  const src=tile.toDataURL()
  const images=Array.from({length:12},(_,i)=>({src,alt:'Print '+(i+1)}))
  const tick=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
  const delay=ms=>new Promise(r=>setTimeout(r,ms))
  let clear,changes=[],opened=[]
  function state(){
    const a=rack.querySelector('[data-slot="0"]')?.getBoundingClientRect()
    const b=rack.getBoundingClientRect()
    return {offset:a?Math.round(a.x+(a.width-b.width)*.5-b.x):null,changes:[...changes],opened:[...opened]}
  }
  async function move(amount,ms=0){
    const y=rack.offsetTop-innerHeight+amount*rack.offsetHeight
    scrollTo(0,y)
    await tick()
    if(ms)await delay(ms)
    return state()
  }
  async function add(extra={}){
    clear?.()
    changes=[]
    opened=[]
    await move(-1)
    clear=mount(rack,{images,start:0,entrance:540,snapToFront:true,
      onChange:i=>changes.push(i),onOpen:i=>opened.push(i),...extra})
    await tick()
    return state()
  }
  async function settle(){
    for(let i=0;i<240;i++){
      const s=state()
      if(s.offset===0)return s
      await tick()
    }
    return state()
  }
  async function step(){
    const start=rack.querySelector('.photo-helix')
    for(const by of [1,1,-1,1])rack.dispatchEvent(new CustomEvent('helix:step',{detail:by}))
    for(let i=0;i<190&&changes.at(-1)!==2;i++)await tick()
    start.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}))
    return state()
  }
  window.scene={state,step,tick,move,settle,add,remove(){clear();return rack.childElementCount}}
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
  await ev('('+install.toString()+')('+JSON.stringify(data)+')')
  const rest={offset:0,changes:[0],opened:[]}
  for(const [width,height] of [[1200,768],[320,640]]){
    await send('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1})
    const start=await ev('scene.add()')
    assert.ok(start.offset< -15,JSON.stringify(start))
    assert.deepEqual(await ev('scene.move(.12,680)'),start,'wait for the actual photographs')
    await ev('scene.move(1.1)')
    assert.deepEqual(await ev('scene.settle()'),rest,'one caption throughout the turn')
    await ev('scene.move(-1)')
    assert.deepEqual(await ev('scene.move(1.1,150)'),rest,'no second entrance')
    await ev('scene.add()')
    await ev('scene.move(1.1,90)')
    const chosen=await ev('scene.step()')
    assert.deepEqual(chosen.changes,[0,2])
    assert.deepEqual(chosen.opened,[2])
    await ev('scene.add()')
    await motion(true)
    assert.deepEqual(await ev('scene.move(1.1,60)'),rest)
    assert.deepEqual(await ev('scene.add()'),rest)
    await motion(false)
    assert.deepEqual(await ev('scene.move(1.1,75)'),rest)
    assert.deepEqual(await ev('scene.add({settle:0})'),rest)
    assert.deepEqual(await ev('scene.add({entrance:0})'),rest)
    assert.deepEqual(await ev("scene.add({title:'Office',frameTitle:true})"),rest)
    await ev('scene.add()')
    assert.equal(await ev('scene.remove()'),0)
  }
  console.log('ok - N27 waits for the reel, retains the credit and yields to rapid navigation and reduced motion')
} finally {
  await browser.close()
}
