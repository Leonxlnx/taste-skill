// Supply a fresh, disposable openTab() object and motion-stage.mjs's decodePng.
// No launch, network, file writes or outside fixtures. Returns only small diagnostics.
import assert from 'node:assert/strict'
import {probeInk} from '../skills/taste-skill/assets/workbook/ink-probe.mjs'

export async function exerciseInk({call,evaluate},decodePng,{strict=true}={}) {
  const {frameTree}=await call('Page.getFrameTree')
  const frameId=frameTree.frame.id
  await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false})
  const html=`<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">
    <style>
    body{margin:0;height:2000px}main{position:relative;width:375px;height:110px}
    img,canvas{position:absolute;inset:0;width:100%;height:100%}
    h1{position:relative;z-index:2;margin:0;padding:24px;color:white;font:700 36px/1.2 Arial,sans-serif}
    main.shaded::before{content:'';position:absolute;inset:0;z-index:1;background:#000d}
    main.animated{animation:a 5s infinite alternate}@keyframes a{to{transform:translateX(1px)}}
    main.mark::after{content:'private article';position:absolute;right:4px;bottom:2px}
    </style>
    <main><canvas width="375" height="110"></canvas><img hidden alt=""><h1 id="private-id">Private edition</h1></main>`
  await call('Page.setDocumentContent',{frameId,html})
  const {executionContextId}=await call('Page.createIsolatedWorld',{frameId,worldName:'taste.look.ink.test'})
  const run=(fn,arg)=>evaluate(fn,arg,executionContextId)
  await evaluate(()=>{
    const sheet=new CSSStyleSheet()
    sheet.replaceSync('main{isolation:isolate}')
    document.adoptedStyleSheets=[sheet]
    window.inkSheet=sheet
    window.inkEvents=0
    window.inkObserver=new MutationObserver(records=>window.inkEvents+=records.length)
    window.inkObserver.observe(document.body,{attributes:true,childList:true,subtree:true,characterData:true})
  })
  const state=()=>evaluate(()=>{
    const h=document.querySelector('h1'),r=h.getBoundingClientRect()
    return [document.adoptedStyleSheets.length,window.inkSheet===document.adoptedStyleSheets[0],
      CSS.highlights.size,getSelection().isCollapsed,window.inkEvents,scrollY,r.width,r.height,
      getComputedStyle(h).color]
  })
  const results=[]
  for(const [name,expected] of [
    ['lost','faint'],['photo','faint'],['stripes','faint'],['clear','clear'],['alpha','faint'],
    ['scrim','clear'],['pseudo','faint'],['solid','skipped'],['shadow','skipped'],
    ['motion','skipped'],['selection','skipped'],['author-highlight','skipped'],
    ['frame','skipped'],['scrolled','faint'],['target-miss','skipped'],['moving-canvas','unstable'],['capture-failure','unavailable']
  ]) {
    await evaluate(async name=>{
      const m=document.querySelector('main'),c=document.querySelector('canvas'),img=document.querySelector('img')
      const h=document.querySelector('h1'),g=c.getContext('2d')
      getSelection().removeAllRanges()
      CSS.highlights.delete('authored')
      document.querySelector('iframe')?.remove()
      m.className=({'scrim':'shaded','pseudo':'mark','motion':'animated'})[name]||''
      m.style.marginTop=name==='scrolled'?'950px':'20px'
      h.textContent=name==='stripes'?'IIIIIIIIIIIIIIIIIIII':'Private edition'
      h.style.cssText=({'alpha':'color:rgba(255,255,255,.07)','shadow':'text-shadow:1px 1px 3px black'})[name]||''
      c.hidden=name==='photo'||name==='solid'
      img.hidden=name!=='photo'
      for(let x=0;x<c.width;x++) {
        const q=(x*97)%41+(name==='clear'||name==='alpha'?0:215)
        g.fillStyle='rgb('+q+','+(q-4)+','+q+')'
        g.fillRect(x,0,1,c.height)
      }
      if(name==='photo') { img.src=c.toDataURL('image/jpeg'); await img.decode() }
      if(name==='stripes') {
        // Half of the line box is nearly black. Its white letters all fall on white.
        const range=document.createRange(),text=h.firstChild
        g.fillStyle='#061127'
        g.fillRect(0,0,c.width,c.height)
        g.fillStyle='#fff'
        for(let i=0;i<text.length;i++) {
          range.setStart(text,i)
          range.setEnd(text,i+1)
          const r=range.getBoundingClientRect()
          g.fillRect(Math.round(r.left+r.width/2)-3,0,6,c.height)
        }
      }
      if(name==='frame') {
        const f=document.createElement('iframe')
        f.style.cssText='position:absolute;inset:0;border:0;pointer-events:none'
        m.appendChild(f)
      }
      if(name==='selection') getSelection().selectAllChildren(h)
      if(name==='author-highlight') {
        const r=document.createRange()
        r.selectNodeContents(h)
        CSS.highlights.set('authored',new Highlight(r))
      }
      scrollTo(0,name==='scrolled'?900:0)
      await document.fonts.ready
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    },name)
    const before=await state()
    let shots=0
    const clips=[]
    const inspect=async (method,params)=>{
      assert.equal(method,'Page.captureScreenshot')
      assert.equal(params.format,'png')
      assert(params.clip.width*params.clip.height<=65536)
      if(++shots===3 && name==='capture-failure') throw Error('private capture error')
      if(shots===2 && name==='moving-canvas') await evaluate(()=>{
        const g=document.querySelector('canvas').getContext('2d')
        g.fillStyle='#222'
        g.fillRect(0,0,375,110)
      })
      // A slow but progressing four-frame measurement must survive an
      // aggregate duration beyond the single-capture cleanup guard.
      if(name==='scrim') await new Promise(resolve=>setTimeout(resolve,580))
      const image=await call(method,params)
      clips.push(Buffer.byteLength(image.data,'base64'))
      return image
    }
    const start=Date.now()
    const result=await probeInk({call:inspect,run,decodePng},{enabled:true,point:name==='target-miss'?[355,400]:undefined})
    const after=await state()
    assert.deepEqual(after,before,name+' changed page state')
    assert.equal(await run(()=>Object.getOwnPropertyNames(globalThis).filter(k=>/^wbInk[a-f0-9]{32}$/.test(k)).length),0)
    assert(!/private|edition|data:|base64/i.test(JSON.stringify(result)))
    results.push({name,expected,actual:result.status,shots,clips,ms:Date.now()-start})
  }
  if(strict) assert.deepEqual(results.filter(r=>r.expected!==r.actual),[])
  return results
}
