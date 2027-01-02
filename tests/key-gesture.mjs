// node tests/key-gesture.mjs. Use the actual standalone N46 export.
import assert from 'node:assert/strict'
import { tmpdir } from 'node:os'
import { startChrome, findBrowser, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs'
import { filesFor } from '../skills/taste-skill/scripts/lib/part-files.mjs'

const files=await filesFor('N46')
const path='designs/key-light/'
const read=name=>Buffer.from(files.get(path+name)).toString()
const example=JSON.parse(Buffer.from(files.get('example.json')).toString())
const data={css:read('style.css'),mod:'data:text/javascript;base64,'+Buffer.from(read('index.mjs')).toString('base64'),example}
const {pressDepth}=await import(data.mod)
assert.match(read('index.d.mts'),/function pressDepth\(/)
assert.ok(data.example.entrance>0)
for(const count of [1,2,3,5]){
  const keys=Array.from({length:count},(_,i)=>i)
  const t=p=>keys.map(i=>pressDepth(p,i,count))
  for(const p of [-1,0,1,2])assert.ok(t(p).every(k=>k===0))
  assert.ok(t(.4).every(k=>k===1))
  assert.deepEqual(t(.16),t(.16).sort((a,b)=>b-a))
  assert.deepEqual(t(.83),t(.83).sort((a,b)=>b-a))
}

async function install({css,mod,example}){
  const {mount}=await import(mod)
  const style=document.createElement('style')
  style.textContent=css+' body{margin:0;height:3800px}#deck{position:absolute;top:1250px;width:100%;height:min(48vw,404px);min-height:247px}'
  document.head.append(style)
  const rack=document.createElement('div')
  rack.id='deck'
  document.body.append(rack)
  let dispose,changes=[],hits=[]
  const frames=async(n=3)=>{for(let i=0;i<n;i++)await new Promise(r=>requestAnimationFrame(r))}
  const keys=()=>[...rack.querySelectorAll('.kl-key')]
  const sel=()=>rack.querySelector('.kl-selected')
  const labels=caps=>caps.map(k=>k.textContent.trim()).sort()
  const check=()=>{
    const active=keys().filter(k=>k.matches('.kl-on'))
    return {hits,changes,lit:labels(active),playing:rack.querySelectorAll('.kl-playing').length,
      chord:sel().querySelector('kbd').textContent,points:active.map(el=>{const b=el.getBoundingClientRect();return [Math.round(b.left),Math.round(b.right)]}),visible:active.every(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth})}
  }
  const watched=new MutationObserver(()=>{
    const down=keys().filter(k=>k.classList.contains('kl-playing')&&+k.style.getPropertyValue('--kl-travel')>.5)
    const text=labels(down).join('+')
    if(text!==hits.at(-1))hits.push(text)
  })
  watched.observe(rack,{subtree:true,attributes:true,attributeFilter:['class','style']})
  const move=async v=>{
    scrollTo(0,rack.offsetTop-innerHeight+rack.offsetHeight*v)
    await frames()
    return check()
  }
  window.demo={
    async add(o={}){
      dispose?.()
      scrollTo(0,0)
      await frames()
      hits=[];changes=[]
      dispose=mount(rack,{...example,icon:'',font:'Arial',...o,onSelect:(x,i)=>changes.push(i)})
      await frames()
      return check()
    },
    move,check,
    async completed(){
      for(let i=0;i<320&&rack.querySelector('.kl-playing');i++)await frames(1)
      return check()
    },
    seek(index){rack.dispatchEvent(new CustomEvent('shortcut:seek',{detail:{index}}));return check()},
    press(index){rack.querySelectorAll('.kl-command')[index].click();return check()},
    async focus(){sel().focus({preventScroll:true});await frames();return check()},
    async close(){dispose();await frames();return rack.childElementCount}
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
  await motion(false)
  await ev('('+install.toString()+')('+JSON.stringify(data)+')')
  for(const [width,height] of [[1200,768],[320,640]]){
    await send('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1})
    await ev('demo.add()')
    const waiting=await ev('demo.move(.1)')
    assert.deepEqual(waiting.lit,[])
    assert.deepEqual(waiting.hits,[''])
    await ev('demo.move(1.05)')
    const done=await ev('demo.completed()')
    assert.deepEqual(done.hits,['','Shift','D+Shift','Shift',''])
    assert.deepEqual(done.lit,['D','Shift'])
    assert.deepEqual(done.changes,[])
    assert.ok(done.visible)
    await ev('demo.move(-1)')
    assert.deepEqual(await ev('demo.move(1.05)'),done)
    await ev('demo.add()')
    await ev('demo.move(.9)')
    const interrupted=await ev('demo.press(1)')
    assert.deepEqual(interrupted.lit,['O'])
    assert.equal(interrupted.playing,0)
    assert.deepEqual(interrupted.changes,[1])
    await ev('demo.add()')
    const seek=await ev('demo.seek(6)')
    assert.deepEqual(seek.lit,['Shift','X'])
    assert.equal(seek.playing,0)
    assert.deepEqual(seek.changes,[])
    await ev('demo.add()')
    const focus=await ev('demo.focus()')
    assert.equal(focus.playing,0)
    assert.deepEqual(focus.lit,['D','Shift'])
    await ev('demo.add()')
    await ev('demo.move(1.05)')
    await motion(true)
    assert.equal((await ev('demo.completed()')).playing,0)
    const q=await ev('demo.add()')
    assert.deepEqual(q.lit,['D','Shift'])
    assert.equal(q.playing,0)
    await motion(false)
    assert.equal((await ev('demo.move(1.05)')).playing,0)
    for(const o of [{duration:0},{entrance:0},{initial:0,entrance:0,shortcuts:[{keys:['Shift','ArrowRight'],label:'Extend',legend:'Shift + →'}]}]){
      const quiet=await ev('demo.add('+JSON.stringify(o)+')')
      assert.equal(quiet.playing,0)
      assert.ok(quiet.visible,'both ends of a chord stay on the deck at '+width+' '+JSON.stringify(quiet))
    }
    await ev('demo.add()')
    await ev('demo.move(1.05)')
    assert.equal(await ev('demo.close()'),0)
  }
  await send('Emulation.setDeviceMetricsOverride',{width:1200,height:120,mobile:false,deviceScaleFactor:1})
  await ev('demo.add()')
  await ev('demo.move(.28)')
  const letterbox=await ev('demo.check()')
  assert.deepEqual(letterbox.lit,['D','Shift'])
  assert.equal(letterbox.playing,0)
  await ev('demo.close()')
  console.log('ok - N46 modifier travel, captions, wide chords, first-view playback, rapid selection, sync and reduced motion')
}finally{await browser.close()}
