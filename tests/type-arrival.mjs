// node tests/type-arrival.mjs
// Test the output of --take. An observer firing is insufficient evidence.
// Count the ink layers started and the frames actually spent at each position.
import assert from 'node:assert/strict'
import { tmpdir } from 'node:os'
import { startChrome, findBrowser, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs'

import { filesFor } from '../skills/taste-skill/scripts/lib/part-files.mjs'

const files = await filesFor('T031')
const read = name => Buffer.from(files.get(name)).toString()
const url = source => 'data:text/javascript;base64,'+Buffer.from(source).toString('base64')
const engine = url(read('replay.mjs').replace(/^const packagedFaces=.*$/m,'const packagedFaces=[]'))
const heading = url(read('title.mjs').replace('./replay.mjs',()=>engine))
const offline = read('live.js')

async function install({engine,heading,offline}){
  const {mount}=await import(engine)
  const {bindTitle}=await import(heading)
  const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
  const tick=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  document.documentElement.style.cssText='overflow-anchor:none;scroll-behavior:auto'
  document.body.style.cssText='margin:0;height:10000px'
  const original='Night trains'
  const h=document.createElement('h1'),poster=document.createElement('aside')
  h.style.cssText='margin:0;font:600 36px/1.1 Arial;position:absolute;left:8px;top:1250px;width:345px'
  h.textContent=original
  h.dataset.tasteTitle='T031'
  poster.style.cssText='position:absolute;width:300px;height:125px;left:0;top:1250px'
  document.body.append(h,poster)
  let starts=0,phase=0,title,art
  new MutationObserver(changes=>{
    for(const entry of changes)for(const e of entry.addedNodes)if(e.nodeName==='SPAN'&&e.style.position==='absolute')starts++
  }).observe(h,{childList:true})
  const hidden=flag=>{
    // Exercise a background tab without changing focus in the user's browser.
    Object.defineProperty(document,'hidden',{value:flag,configurable:true})
    document.dispatchEvent(new Event('visibilitychange'))
  }
  async function move(top){
    window.scrollTo(0,1250-innerHeight+top)
    await tick()
  }
  async function reset({background=false,script=false,tall=false,manual=false}={}){
    title?.()
    art?.()
    hidden(background)
    poster.style.height=tall?'5700px':'125px'
    await move(-240)
    starts=phase=0
    if(script){
      const s=document.createElement('script')
      s.textContent=offline
      document.body.append(s)
      s.remove()
    }else{
      title=bindTitle(h,{duration:170,autoplay:!manual})
    }
    art=mount(poster,{effect:'broadside',text:original,duration:330,loop:false,
      autoplay:!manual,onProgress:value=>{phase=value}})
    await tick()
  }
  function state(){
    return {starts,phase,native:h.textContent===original&&!h.querySelector('canvas')&&
      !h.style.getPropertyValue('-webkit-text-fill-color')&&h.style.color==='',height:h.offsetHeight}
  }
  async function settle(wait=0){
    await tick()
    if(wait)await delay(wait)
    await tick()
    return state()
  }
  async function finish(){
    for(let i=0;i<320;i++){
      await tick()
      const current=state()
      if(current.starts===1&&current.native&&current.phase===1)return current
    }
    return state()
  }
  window.scene={reset,move,settle,finish,hidden,scrub(t){title.scrub(t);art.scrub(t)},
    clear(){title?.();art?.();delete document.hidden}}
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
  await ev('('+install.toString()+')('+JSON.stringify({engine,heading,offline})+')')
  const run = script => ev('(async()=>{'+script+'})()')
  const start = () => run('return scene.settle(430)')
  const cold = await run('await scene.reset();return scene.settle()')
  const end = {...cold, starts:1, phase:1}
  assert.deepEqual(cold, {starts:0,phase:0,native:true,height:cold.height})
  assert.ok(cold.height>30)
  const check = (v,expected,note) => assert.deepEqual(v,expected,note+' '+JSON.stringify(v))
  await ev('scene.move(2)')
  check(await start(), cold, 'a two-pixel strip consumed an entrance')
  await ev('scene.move(290)')
  check(await ev('scene.finish()'),end,'on first view')
  await run('await scene.move(-300);await scene.move(290)')
  check(await start(),end,'on return')
  await run('await scene.reset({background:true,script:true});await scene.move(290)')
  check(await start(),cold,'offline page in background')
  await ev('scene.hidden(false)')
  check(await ev('scene.finish()'),end,'first foreground visit to offline page')
  await run('await scene.reset();scene.hidden(true);await scene.move(290);await scene.move(-50);scene.hidden(false)')
  check(await start(),cold,'transition past the title while hidden')
  await ev('scene.move(170)')
  check(await ev('scene.finish()'),end,'after returning to the visible title')
  await run('await scene.reset({tall:true});await scene.move(540)')
  check(await ev('scene.finish()'),end,'stage taller than the viewport')
  await run('await scene.reset({manual:true});scene.scrub(.43)')
  check(await start(),{...cold,starts:1,phase:.43,native:false},'manual control outside the viewport')
  await ev('scene.scrub(1)')
  check(await ev('scene.settle()'),end,'return to native heading')
  await motion(true)
  await run('await scene.reset();await scene.move(290)')
  check(await start(),cold,'reduced on first paint')
  await motion(false)
  await run('await scene.reset();scene.clear();await scene.move(290)')
  check(await start(),cold,'disposed before first view')
  console.log('ok - exported title, offline script, poster, background tab and manual scrubbing')
} finally {
  await browser.close()
}
