// node tests/word-space.mjs. Test the shipped HTML and script in Chrome.
import assert from 'node:assert/strict'
import { tmpdir } from 'node:os'
import { startChrome, findBrowser, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs'

import { filesFor } from '../skills/taste-skill/scripts/lib/part-files.mjs'

const files=await filesFor('T036',{phrase:'Bright Room'})
const read=name=>Buffer.from(files.get(name)).toString()
const poster=read('native.html')
assert.ok(poster.includes('<span>Bright</span>')&&poster.includes('<span>Room</span>'))
const literal=await filesFor('T036',{phrase:'First </script><span>'})
assert.ok(Buffer.from(literal.get('native.html')).toString().includes('&lt;/script&gt;&lt;span&gt;'))
assert.ok(!(await filesFor('T036',{phrase:'One'})).has('native.html'))
assert.ok(read('SKILL.md').includes('bindWordSpace'))
assert.ok(read('WordSpace.tsx').includes('data-motion="T036"'))
const payload={
  src:JSON.parse(read('settings.json')).imageSource,
  css:read('word-space.css'),
  script:'data:text/javascript;base64,'+Buffer.from(files.get('word-space.mjs')).toString('base64')
}

async function install({src,css,script}){
  const {bindWordSpace}=await import(script)
  const style=document.createElement('style')
  style.textContent=css+' body{margin:0;height:3800px} h2{position:absolute;width:100%;margin:0;top:1250px;font:800 min(10vw,94px)/1 Arial;letter-spacing:-.04em}'
  document.head.append(style)
  const title=document.createElement('h2')
  title.setAttribute('data-word-space','')
  title.tabIndex=0
  title.innerHTML='<span>Bright</span> <i aria-hidden="true"><img alt=""></i> <span>Room</span>'
  const [left,slot,right]=title.children
  const image=slot.firstChild
  document.body.append(title)
  image.src=src
  await image.decode()
  const tick=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  function measure(){
    const a=left.getBoundingClientRect(),b=right.getBoundingClientRect(),pic=image.getBoundingClientRect()
    return {edges:[a.left,pic.left-a.right,b.left-pic.right,b.right,a.top+scrollY,b.top+scrollY,pic.height,title.offsetHeight],
      crop:pic.width,active:title.getAnimations({subtree:true}).length,
      same:title.textContent.replace(/\s+/g,' ')==='Bright Room'&&image===title.querySelector('img')&&title.children.length===3,
      overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth)}
  }
  async function move(amount,ms=0){
    scrollTo(0,title.offsetTop-innerHeight+title.offsetHeight*amount)
    await tick()
    if(ms)await new Promise(r=>setTimeout(r,ms))
    return measure()
  }
  async function done(){
    for(let i=0;i<180&&measure().active;i++)await tick()
    return measure()
  }
  let handle
  async function start(options={}){
    handle?.()
    title.blur()
    handle=bindWordSpace(title,options)
    await tick()
    return measure()
  }
  window.scene={title,measure,start,tick,move,done,
    scrub:t=>{handle.scrub(t);return measure()},
    clear:()=>{handle();return measure()}}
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
  const ready=async()=>{
    await ev('scene.tick()')
    return ev('scene.measure()')
  }
  function geometry(value,reference){
    assert.ok(value.same&&value.overflow===0,JSON.stringify(value))
    assert.ok(value.edges.every((x,i)=>Math.abs(x-reference.edges[i])<1.4),JSON.stringify({value,reference}))
  }
  await motion(false)
  await ev('('+install.toString()+')('+JSON.stringify(payload)+')')
  for(const [width,height] of [[1200,768],[390,568],[320,640]]){
    await send('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1})
    await ev('scene.move(-1)')
    const rest=await ready()
    const first=await ev('scene.start({autoplay:false})')
    assert.ok(first.crop>rest.crop*1.35)
    geometry(first,rest)
    const middle=await ev('scene.scrub(.5)')
    assert.ok(first.crop>middle.crop&&middle.crop>rest.crop)
    geometry(middle,rest)
    assert.equal((await ev('scene.scrub(0)')).crop,first.crop)
    await motion(true)
    assert.deepEqual(await ready(),rest,'manual reduced motion')
    await motion(false)
    geometry(await ready(),rest)
    assert.deepEqual(await ev('scene.clear()'),rest)
    await ev('scene.start({duration:320,delay:0})')
    const waiting=await ev('scene.move(.11,470)')
    assert.equal(waiting.crop,first.crop)
    await ev('scene.move(1.8)')
    assert.deepEqual(await ev('scene.done()'),rest,'first view')
    await ev('scene.move(-1)')
    assert.deepEqual(await ev('scene.move(1.8)'),rest,'no second entrance')
    await ev('scene.start({delay:1000})')
    await ev('scene.title.focus({preventScroll:true})')
    assert.deepEqual(await ready(),rest,'focus settles immediately')
    assert.deepEqual(await ev('scene.start({duration:0})'),rest)
    await motion(true)
    assert.deepEqual(await ev('scene.start()'),rest,'quiet first paint')
    await motion(false)
    assert.deepEqual(await ready(),rest,'no late entrance')
  }
  console.log('ok - T036 photograph, two fixed baselines, changing crop, focus, manual control and reduced motion')
} finally {
  await browser.close()
}
