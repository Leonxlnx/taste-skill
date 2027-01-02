// node tests/first-view.mjs. Use the same Chrome setup as tests/motion-detail.mjs.
// Hold three related illustrations below the fold longer than a full entrance.
// Count actual starts. DOM classes alone would miss a replay after a mode switch.
import assert from 'node:assert/strict'
import { tmpdir } from 'node:os'
import { startChrome, findBrowser, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs'

import { filesFor } from '../skills/taste-skill/scripts/lib/part-files.mjs'

// Read the same files a user gets, including transitive exports in the standalone HTML.
const url = source => 'data:text/javascript;base64,' + Buffer.from(source).toString('base64')
const items = []
for (const code of ['C08','M13','A21']) {
  const files = await filesFor(code)
  function read(file) {
    assert.ok(files.has(file), code+' missing '+file)
    return Buffer.from(files.get(file)).toString()
  }
  const name = JSON.parse(read('reference.json')).id
  const path = 'designs/'+name+'/'
  const helper = 'designs/_motion/entry.mjs'
  const arrival = url(read(helper))
  assert.ok(read('preview.html').includes('@study/'+helper),code+' import map')
  const mod = url(read(path+'index.mjs').replace('../_motion/entry.mjs', () => arrival))
  items.push({name,mod,css:read(path+'style.css')})
}

async function install(data) {
  document.body.style.margin = '0'
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 96
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#d46212'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  const src = canvas.toDataURL(), image = { src, alt: 'sample' }
  const opts = {background: image, primary: image, inset: image, image, duration: 480,
    items: ['One', 'Two', 'Three'].map(name => ({name, src}))}
  const entries = await Promise.all(data.map(async ({name, css, mod}) => {
    const style = document.createElement('style')
    style.textContent = css
    document.head.append(style)
    const { mount } = await import(mod)
    return { name, mount }
  }))
  const tick = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  const samples = [], log = []
  document.addEventListener('animationstart', e => log.push([e.target.closest('[data-name]')?.dataset.name,e.animationName]))
  function sample() {
    return samples.map(({el}) => {
      const tiles = el.querySelectorAll('.art-frame,.surface,.window')
      return {events: log.filter(([k])=>k===el.dataset.name).length,
        playing: el.getAnimations({subtree:true}).filter(a=>a.playState==='running').length,
        loaded: Array.from(el.querySelectorAll('img')).every(im=>im.naturalWidth>0),
        visible: Array.from(tiles).every(t=>+getComputedStyle(t).opacity>.99 && t.getBoundingClientRect().width>0)}
    })
  }
  async function add(position, duration, height = 225) {
    samples.splice(0).forEach(({el, dispose}) => { dispose(); el.remove() })
    log.length = 0
    scrollTo(0,0)
    const wrapper = document.createElement('div')
    wrapper.style.cssText = 'display:flex;gap:12px;padding-top:'+position+'px;padding-bottom:1100px'
    document.body.replaceChildren(wrapper)
    for (const {name,mount} of entries) {
      const el = document.createElement('div')
      el.style.cssText = 'flex:1;min-width:0;height:'+height+'px'
      el.dataset.name = name
      wrapper.append(el)
      const config = {...opts}
      if (duration !== undefined) config.duration = duration
      if (name==='inline-symbols') config.background='#fff'
      const dispose = mount(el,config)
      samples.push({el, dispose})
    }
    await Promise.all([...document.images].map(img=>img.decode().catch(()=>{})))
    await tick()
  }
  async function move(top) { scrollTo(0,top); await tick(); await tick() }
  async function settle() {
    await tick()
    await Promise.all(document.getAnimations().map(anim=>anim.finished.catch(()=>{})))
    await tick()
  }
  window.scene = { add, move, settle, sample, tick, clear() {
    for(const {dispose} of samples) dispose()
    return samples.every(({el})=>el.childElementCount===0)
  }}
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
  await ev('('+install.toString()+')('+JSON.stringify(items)+')')
  const check = async (label, expected = [0,0,0]) => {
    const state = await ev('scene.settle().then(()=>scene.sample())')
    assert.deepEqual(state.map(t=>t.events),expected,label)
    assert.ok(state.every(t=>t.playing===0 && t.loaded && t.visible),label+' should be legible at rest')
  }
  const once = [2,3,1]
  await ev('scene.add(1500)')
  await check('below fold')
  await ev('scene.move(760)')
  await check('a sliver at the edge')
  await ev("document.querySelectorAll('[data-name] > div').forEach(el => el.dispatchEvent(new PointerEvent('pointerdown', {pointerType:'touch',bubbles:true})))")
  await ev('scene.move(1130)')
  await check('first view',once)
  await ev('scene.move(0).then(()=>scene.move(1130))')
  await check('second view',once)
  await motion(true)
  await ev('scene.tick()')
  await motion(false)
  await check('no replay of a finished entrance',once)
  await motion(true)
  await ev('scene.add(50)')
  await check('reduced on mount')
  await motion(false)
  await check('enabling motion')
  await ev('scene.add(50,0)')
  await check('duration zero')
  await ev('scene.add(40)')
  await check('visible on mount',once)
  await ev('scene.add(1500)')
  await motion(true)
  await ev('scene.move(1300)')
  await check('change preference before entry')
  await motion(false)
  await check('no postponed replay')
  await ev('scene.add(1500,120,6700)')
  await check('tall visual below fold')
  await ev('scene.move(1600)')
  await check('tall visual higher than viewport',once)
  await ev('scene.add(1500)')
  assert.ok(await ev('scene.clear()'),'dispose while the observer waits')
  await ev('scene.move(1150)')
  assert.deepEqual(await ev('scene.sample().map(x=>x.events)'),[0,0,0])
  console.log('ok - 3 independent first views, no offscreen playback, repeat or reduced-motion restart')
} finally {
  await browser.close()
}
