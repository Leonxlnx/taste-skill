// node tests/workbook-action.mjs
import assert from 'node:assert/strict'
import {mkdtempSync,rmdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {startChrome,openTab,CPU_GL} from '../skills/taste-skill/scripts/lib/browser.mjs'
import {catalog} from '../skills/taste-skill/assets/workbook/catalog.mjs'
import {ground} from '../skills/taste-skill/assets/workbook/type.mjs'
import {actionCSS} from '../skills/taste-skill/assets/workbook/action.mjs'

const root=mkdtempSync(join(tmpdir(),'taste-hit-'))
const browser=startChrome({base:root,args:[...CPU_GL,'--disable-background-networking']})
try{
  await browser.ready
  const {call,evaluate}=await openTab(browser)
  const {frameTree}=await call('Page.getFrameTree')
  const width=px=>call('Emulation.setDeviceMetricsOverride',{width:px,height:820,deviceScaleFactor:1,mobile:false})
  const all=Object.values(catalog().type).flat()
  assert.equal(actionCSS(null,'calm'),'')
  assert(!actionCSS(all[0],'still').includes('transition:'))
  const paint=ground({paper:'#232222',ink:'#ffffff',accent:'#fff060'})
  const cls='class="wb-control wb-primary"'
  const html='<button '+cls+'>Choose the earliest available appointment in Rotterdam</button>'+
    '<button disabled '+cls+'>Unconfirmed</button><a '+cls+' href="#here">Choose</a>'
  const put=type=>call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:'<!doctype html><meta charset="utf-8">'+
    '<style>body{margin:0}button,a{font:18px/1.3 sans-serif;display:block;margin:10px 0}'+
    paint.css+actionCSS(type,'normal')+'</style><main class="wb-page">'+html+'</main>'})
  await width(320)
  const found=new Set()
  for(const sample of all){
    const css=actionCSS(sample,'normal')
    if(found.has(css))continue
    found.add(css)
    await put(sample)
    const result=await evaluate(()=>[...document.querySelectorAll('button,a')].map(e=>{
      const r=e.getBoundingClientRect()
      return [r.left>=0 && r.right<=320,r.height>=44,e.scrollWidth<=e.clientWidth+1]
    }))
    assert(result.flat().every(Boolean),sample.id)
  }
  assert(found.size>=4)
  const styles=()=>evaluate(()=>[...document.querySelectorAll('button,a')].map(e=>{
    const css=getComputedStyle(e)
    return {bg:css.backgroundColor,color:css.color,stroke:css.outlineStyle,transition:css.transitionDuration,shadow:css.boxShadow}
  }))
  const media=(name,value)=>call('Emulation.setEmulatedMedia',{features:[{name,value}]})
  await media('prefers-reduced-motion','reduce')
  const rest=await styles()
  assert.equal(rest[0].transition,'0s')
  assert.notEqual(rest[1].bg,rest[0].bg)
  await evaluate(()=>document.querySelector('button').focus())
  const focused=await styles()
  assert.equal(focused[0].stroke,'solid')
  assert(!focused[0].shadow.includes('none'))
  const hover=i=>evaluate(n=>{
    const r=document.querySelectorAll('button,a')[n].getBoundingClientRect()
    return {x:r.x+6,y:r.y+6}
  },i).then(p=>call('Input.dispatchMouseEvent',{type:'mouseMoved',...p}))
  await hover(0)
  const active=await styles()
  assert.notEqual(active[0].bg,rest[0].bg)
  assert.equal(active[0].color,rest[0].color)
  await hover(1)
  assert.equal((await styles())[1].bg,rest[1].bg)
  await media('forced-colors','active')
  const forced=await styles()
  assert.notEqual(forced[0].color,forced[0].bg)
  assert.equal(forced[0].stroke,'solid')
  console.log(all.length+' type settings, '+found.size+' button shapes, narrow, keyboard, disabled, contrast mode and reduced motion OK')
}finally{
  await browser.close()
  try{rmdirSync(root)}catch{/* The browser may still be releasing the profile. */}
}
