// node tests/workbook-material.mjs
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve,dirname,basename} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {startChrome,openTab,CPU_GL} from '../skills/taste-skill/scripts/lib/browser.mjs'

const root=mkdtempSync(join(tmpdir(),'taste-material-'))
const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/workbook.mjs',import.meta.url))
let browser
try{
  const page=execFileSync(process.execPath,[cli,'--library'],{cwd:root,encoding:'utf8'}).trim()
  const url=pathToFileURL(resolve(root,page)).href+'#booking-orchard-picking'
  browser=startChrome({base:root,args:[...CPU_GL,'--disable-background-networking']})
  await browser.ready
  const {call,evaluate,sessionId}=await openTab(browser)
  const external=[]
  await call('Network.enable')
  await call('Network.setBlockedURLs',{urls:['http://*','https://*','ws://*','wss://*']})
  browser.on(event=>{
    if(event.sessionId!==sessionId)return
    const {method,params}=event
    if(method==='Network.webSocketCreated'||(method==='Network.requestWillBeSent'&&/^https?:/.test(params.request.url)))
      external.push(method)
  })
  await call('Emulation.setDeviceMetricsOverride',{width:320,height:568,deviceScaleFactor:1,mobile:false})
  await call('Page.enable')
  const loaded=new Promise((done,fail)=>{
    const timer=setTimeout(()=>fail(Error('Library did not load')),30000)
    const off=browser.on(event=>{
      if(event.sessionId===sessionId&&event.method==='Page.loadEventFired'){clearTimeout(timer);off();done()}
    })
  })
  await Promise.all([loaded,call('Page.navigate',{url})])
  const title='<b>Pick</b>'
  const visibleTitle=()=>evaluate(()=>{
    const el=document.querySelector('.board .sample-title span')
    return el?.offsetWidth&&el.offsetHeight&&!el.childElementCount?el.innerText:null
  })
  const checkWide=async()=>{
    const report=await evaluate(()=>{
      const board=document.querySelector('.board').getBoundingClientRect()
      const tiles=[...document.querySelectorAll('.board .tile')]
      const outside=tiles.filter(tile=>{
        const r=tile.getBoundingClientRect()
        return !r.width||!r.height||r.left<board.left-.5||r.top<board.top-.5||
          r.right>board.right+.5||r.bottom>board.bottom+.5
      })
      return [location.href,tiles.length,outside.map(tile=>tile.className)]
    })
    assert.deepEqual(report,[url,7,[]])
  }
  await checkWide()
  await evaluate(async value=>{
    const title=document.querySelector('#test-title')
    title.value=value
    title.dispatchEvent(new Event('input',{bubbles:true}))
    const canvas=document.createElement('canvas')
    canvas.width=48
    canvas.height=6
    canvas.getContext('2d').fillRect(0,0,24,6)
    const png=await new Promise(done=>canvas.toBlob(done,'image/png'))
    const data=new DataTransfer()
    data.items.add(new File([png],'orchard.png',{type:png.type}))
    const file=document.querySelector('#test-photo')
    file.files=data.files
    file.dispatchEvent(new Event('change',{bubbles:true}))
  },title)
  assert.equal(await visibleTitle(),title)
  const crop=await evaluate(async()=>{
    const crop=document.querySelector('.crop'),range=crop.querySelector('input[type=range]')
    const deadline=performance.now()+12000
    while(crop.hidden&&performance.now()<deadline)await new Promise(requestAnimationFrame)
    const img=document.querySelector('.board img')
    if(!img||crop.hidden||!range.offsetWidth)return document.querySelector('.fit').textContent
    range.value='23'
    range.dispatchEvent(new Event('input',{bubbles:true}))
    return [img.src.startsWith('blob:'),img.naturalWidth,img.naturalHeight,getComputedStyle(img).objectPosition]
  })
  assert.deepEqual(crop,[true,48,6,'23% 50%'])
  for(const mode of ['Phone','Wide']){
    const state=await evaluate(async mode=>{
      const $=s=>document.querySelector(s)
      const button=[...document.querySelectorAll('#view button')].find(b=>b.textContent===mode)
      button.click()
      const img=$('.board img')
      await img.decode()
      await new Promise(requestAnimationFrame)
      return [button.getAttribute('aria-pressed'),!!$('.board .mobile'),getComputedStyle(img).objectPosition,!!$('#list img')]
    },mode)
    assert.deepEqual(state,['true',mode==='Phone','23% 50%',false])
    assert.equal(await visibleTitle(),title)
  }
  await checkWide()
  await evaluate(()=>document.querySelector('#next').click())
  const next=await evaluate(()=>location.href)
  assert.notEqual(next,url)
  assert.equal(next.split('#')[0],url.split('#')[0])
  assert.match(new URL(next).hash,/^#booking-[a-z0-9-]+$/)
  assert.equal(await visibleTitle(),title)
  await evaluate(()=>document.querySelector('#back').click())
  assert.equal(await visibleTitle(),title)
  assert.deepEqual(await evaluate(()=>[location.href,localStorage.length,sessionStorage.length]),[url,0,0])
  const cleared=await evaluate(()=>{
    const $=s=>document.querySelector(s)
    $('#test-clear').click()
    return [$('#test-title').value,$('#test-clear').disabled,$('.crop').hidden,!!$('.board img,.sample-title,#list img')]
  })
  assert.deepEqual(cleared,['',true,true,false])
  assert.deepEqual(external,[])
  console.log('Offline layout title, crop, record changes, clear and 320px board bounds OK')
}finally{
  await browser?.close()
  assert.equal(dirname(resolve(root)),resolve(tmpdir()))
  assert.match(basename(root),/^taste-material-[a-zA-Z0-9_-]+$/)
  rmSync(root,{recursive:true,force:true,maxRetries:5})
}
