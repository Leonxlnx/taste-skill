// node tests/motion-preferences.mjs
// Toggle the browser setting with the module already running. A reload
// would hide both lost effects and the duplicate listeners we check for.
import assert from 'node:assert/strict'
import { tmpdir } from 'node:os'
import { readFile } from 'node:fs/promises'
import { startChrome, findBrowser, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs'

const read = file => readFile(new URL('../skills/taste-skill/assets/motion/'+file,import.meta.url))
const data = {css:(await read('motion.css')).toString(),mod:'data:text/javascript;base64,'+(await read('motion.js')).toString('base64')}

async function install({css,mod},mode){
  document.documentElement.dataset.motion=mode
  document.documentElement.classList.add('m-enter')
  const s=document.createElement('style')
  s.textContent=css+' body{margin:0} [data-pan-track]>p{width:55vw;flex:none} [data-step]{min-height:84vh} [data-scroll="words"]{min-height:90vh}'
  document.head.append(s)
  document.body.innerHTML=`
    <div class="hero" data-enter="rise"><h1>Prints</h1></div>
    <div data-scroll="marquee"><div data-marquee-track><a id="oak" href="#two">Oak</a><span>Maple</span></div></div>
    <div data-scroll="words">Oak and maple</div>
    <div data-scroll="pan">
      <button data-pan-next>Next</button>
      <div data-pan-stage><div data-pan-track><p>First</p><p>Second</p><p>Third</p></div></div>
    </div>
    <div data-scroll="steps"><div data-stage></div>
      <section data-step>Paper<p data-step-media>First print</p></section>
      <section data-step id="two">Wood<p data-step-media>Other print</p></section>
    </div>
    <div data-scroll="sequence"><div data-seq-stage><p data-seq>On paper</p><p data-seq>On wood</p></div></div>
    <div data-scroll="turn"></div>
    <div data-hover="index"><a data-index-row href="#two">Wood</a><div data-index-window></div></div>
    <a data-cursor="Look" href="#two">Edition</a>
    <div data-reveal="up">Availability</div>
  `
  const q = sel => document.querySelector(sel)
  const n = sel => document.querySelectorAll(sel).length
  const pause = async()=>{for(let i=0;i<5;i++)await new Promise(r=>requestAnimationFrame(r))}
  const runtime=await import(mod)
  // Hold a real V3 entrance midway so the test cannot win by waiting it out.
  window.opening=q('h1').getAnimations().find(a=>a.id==='kit-hero-entrance')
  if(window.opening){opening.pause();opening.currentTime=165}
  const owner=q('h1').animate([{color:'#123'},{color:'#234'}],{iterations:Infinity,duration:900})
  window.externalAnimation=owner
  window.heroDone=()=>[opening?.playState,externalAnimation.playState,q('h1').textContent]
  const tick = ()=>q('[data-marquee-track]').getAnimations().some(a=>a.playState==='running')
  window.read = async(refresh=false)=>{
    if(refresh)runtime.refresh()
    await pause()
    return {
      live:document.documentElement.classList.contains('m-live'),
      pan:n('.m-pan-on'),pinned:q('[data-scroll="pan"]').style.height!=='',
      steps:n('.m-steps-on'),seq:n('.m-seq-on'),
      moving:tick(),copies:n('[data-marquee-track] > *')-2,
      links:n('#oak'),duplicateFocus:n('[aria-hidden=true]:not([inert])[href]:not([tabindex="-1"])'),
      words:n('.m-word'),mirrors:n('.m-view'),turn:n('.m-turn-on'),
      hero:q('h1').getAnimations({subtree:true}).filter(a=>a!==owner).length,
      index:n('.m-index-on'),
      fine:matchMedia('(hover:hover) and (pointer:fine)').matches,
      cursors:n('.m-cursor')
    }
  }
  window.steps = async()=>{
    q('#two').scrollIntoView({block:'start',behavior:'instant'})
    await pause()
    const active=q('[data-stage] .is-active')?.textContent
    return [active,q('#two').classList.contains('is-active')]
  }
  window.arrows = async()=>{
    const track=q('[data-pan-track]')
    let pages=0,local=0
    const saved=window.scrollBy
    window.scrollBy=()=>pages++
    track.scrollBy=()=>local++
    try{q('[data-pan-next]').click()}finally{window.scrollBy=saved;delete track.scrollBy}
    return [pages,local]
  }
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
  const size=width=>send('Emulation.setDeviceMetricsOverride',{width,height:768,mobile:false,deviceScaleFactor:1})
  const mount=async mode=>ev('('+install.toString()+')('+JSON.stringify(data)+','+JSON.stringify(mode)+')')
  await motion(true)
  await mount('live')
  const muted = async()=>{
    const state=await ev('read()')
    assert.deepEqual([state.live,state.steps,state.pan,state.pinned,state.seq,state.copies,state.moving,state.index,state.hero],[false,0,0,false,0,0,false,0,0],JSON.stringify(state))
    assert.deepEqual(await ev('arrows()'),[0,1])
  }
  await muted()
  let copies
  for(let n=0;n<3;n++){
    await motion(false)
    const s=await ev('read()')
    assert.deepEqual([s.live,s.steps,s.pan,s.pinned,s.seq,s.moving,s.turn,s.index,s.cursors],[true,1,1,true,1,true,1,+s.fine,+s.fine],JSON.stringify(s))
    assert.deepEqual([s.words,s.mirrors,s.links,s.duplicateFocus,s.hero],[3,2,1,0,0],JSON.stringify(s))
    copies??=s.copies
    assert.ok(copies>0)
    assert.equal(s.copies,copies)
    assert.deepEqual(await ev('read(true)'),s,'refresh cannot double the work')
    assert.deepEqual(await ev('arrows()'),[1,0])
    assert.deepEqual(await ev('steps()'),['Other print',true])
    await size(390)
    const small=await ev('read()')
    assert.deepEqual([small.steps,small.pan,small.seq,small.index],[0,0,0,0])
    await size(1200)
    await motion(true)
    await muted()
  }
  await ev("document.documentElement.dataset.motion='off'")
  await motion(false)
  await muted()
  // Start fresh with motion allowed so the opening is running at the switch.
  await send('Page.navigate',{url:'about:blank?ordinary'})
  for(let n=0;n<40;n++){
    if(await ev("location.search==='?ordinary'&&document.readyState==='complete'"))break
    await new Promise(resolve=>setTimeout(resolve,30))
  }
  await mount('live')
  assert.deepEqual(await ev('heroDone()'),['paused','running','Prints'])
  await motion(true)
  await muted()
  assert.deepEqual(await ev('heroDone()'),['finished','running','Prints'])
  await motion(false)
  const back=await ev('read()')
  assert.equal(back.hero,0)
  assert.deepEqual([back.live,back.moving,back.copies],[true,true,copies])
  console.log('ok - live preference changes restore the scroll parts, keep entrances at rest and leave a single working arrow')
}finally{await browser.close()}
