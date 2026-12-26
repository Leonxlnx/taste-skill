// node tests/workbook-browser.mjs
// A centered, auto-sized query container can collapse without the page
// overflowing. Check the actual working CSS against an untreated control.
import assert from 'node:assert/strict'
import {mkdtempSync,rmdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {startChrome,openTab,CPU_GL} from '../skills/taste-skill/scripts/lib/browser.mjs'
import {studyFrames,renderStudy} from '../skills/taste-skill/assets/workbook/values.mjs'
import {travel} from '../skills/taste-skill/assets/workbook/travel.mjs'
import {labelScan} from '../skills/taste-skill/assets/workbook/labels.mjs'
import {reviewer} from '../skills/taste-skill/assets/workbook/check.mjs'
import {stageCSS} from '../skills/taste-skill/assets/workbook/opening.mjs'
import {layoutCSS,template} from '../skills/taste-skill/assets/workbook/grid.mjs'
import {typeProof} from '../skills/taste-skill/assets/workbook/type.mjs'
import {catalog} from '../skills/taste-skill/assets/workbook/catalog.mjs'

const root=mkdtempSync(join(tmpdir(),'taste-responsive-'))
const page=layoutCSS([{id:'focus',wide:'hh/dd',phone:'h/d'}])
const sheet=catalog().type.apps[0]
const title='Edit a draft'
const type=typeProof(sheet,title)
const browser=startChrome({base:root,args:[...CPU_GL,'--disable-background-networking']})
try{
  await browser.ready
  const {call,evaluate}=await openTab(browser)
  const {frameTree}=await call('Page.getFrameTree')
  const put=html=>call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:'<!doctype html><meta charset="utf-8">'+
    '<style>body{margin:0;font:16px/1.5 sans-serif}h1,p{margin:0}'+
    page+'\n'+type.css+'\n.wb-frame{justify-items:center;overflow:clip}</style>'+html})
  const width=px=>call('Emulation.setDeviceMetricsOverride',{width:px,height:844,deviceScaleFactor:1,mobile:false})
  const sample='<section class="wb-region"><div class="wb-frame" data-grid="focus"><div class="wb-heading" data-slot="h">'+
    '<h1 class="wb-title">'+title+'</h1><p>Change your first paragraph before you send this version to the editor.</p>'+
    '</div><div data-slot="d">Preview</div></div></section>'
  for(const px of [320,390,831,832,1024,1440]){
    await width(px)
    await put(sample)
    const actual=await evaluate(()=>document.querySelector('.wb-heading').getBoundingClientRect().width)
    assert(actual>px*.72,px+' collapsed to '+actual)
    assert.deepEqual(await evaluate(labelScan,{typesetOnly:true}),[])
  }
  await width(1440)
  await put('<section><small>Research project</small><p style="font:14px monospace">FIELD NOTE / 02</p>'+
    '<h2 style="margin:10px 0">Checked <em>towel</em></h2>'+
    '<p style="font:16px monospace;text-transform:uppercase">Awaiting your pick</p></section>'+
    '<section><h2 style="font:36px cursive">Poster sizes</h2></section>'+
    '<pre><code>CREATE TABLE MATERIAL</code></pre><output style="font:14px monospace">IN PROGRESS</output>'+
    '<span style="font:13px monospace" hidden>HIDDEN LETTERS</span><button style="font:14px monospace">RUN TEST</button>')
  const labels=await evaluate(labelScan,{})
  for (const tag of ['eyebrow','italic-title','display-label'])
    assert.equal(labels.filter(x=>x.check===tag).length,2,JSON.stringify(labels))
  assert(!JSON.stringify(labels).includes('FIELD NOTE'))
  assert.deepEqual(await evaluate(labelScan,{bindingsOnly:true}),[])
  const routine={width:1440,counts:{},findings:[]}
  const scanRoutine=await reviewer(evaluate,routine,null,true)
  await scanRoutine()
  await scanRoutine()
  assert.equal(routine.counts['display-label'],2)
  assert.equal(routine.counts['italic-title'],2)
  assert(routine.findings.every(x=>x.level==='fix'))
  await put('<h1><svg width="230" height="52"><title>Existing logo</title><path d="M1 1L4 4"/></svg></h1>'+
    '<h2>Choose a print<svg width="135" height="34"></svg></h2>'+
    '<h2><img alt="Wordmark" width="160" height="40" src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="></h2>'+
    '<h2><svg width="20" height="20"></svg></h2>')
  const paintedTitles=await evaluate(labelScan,{typesetOnly:true})
  assert.equal(paintedTitles.filter(a=>a.check==='picture-title').length,2,JSON.stringify(paintedTitles))
  assert(!JSON.stringify(paintedTitles).includes('Existing logo'))
  assert.deepEqual(await evaluate(labelScan,{bindingsOnly:true}),[])
  const pixel=await evaluate(()=>{
    const canvas=document.createElement('canvas')
    canvas.width=48
    canvas.height=30
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#c92241'
    ctx.fillRect(0,0,48,30)
    return canvas.toDataURL('image/jpeg').split(',')[1]
  })
  const stops=[0,800,1600,2400,3200,4000,1600,0].map(y=>({width:1440,height:900,y,data:pixel}))
  const phones=[0,844].map(y=>({width:390,height:844,y,data:pixel}))
  const slots=studyFrames([...stops,...phones,{...stops[0],step:1,y:8000},{...phones[0],ms:90,y:3000}])
  assert.deepEqual(slots.map(r=>r.y),[0,1600,2400,4000,0,844])
  assert.deepEqual(studyFrames([phones[0],stops[0]]),[])
  const image=await evaluate(renderStudy,slots)
  const check=await evaluate(async data=>{
    const img=new Image()
    img.src='data:image/jpeg;base64,'+data
    await img.decode()
    const c=document.createElement('canvas')
    c.width=img.width
    c.height=img.height
    const ctx=c.getContext('2d')
    ctx.drawImage(img,0,0)
    return [img.width,...[100,315,650].map(y=>{
      const [r,g,b]=ctx.getImageData(90,y,1,1).data
      return Math.max(r,g,b)-Math.min(r,g,b)
    })]
  },image)
  assert(check[0]===1436 && check[1]>100 && check[2]<6 && check[3]>100,JSON.stringify(check))
  // A low placement used to replace every title curve with the same
  // unrelated size. Compare the rendered title with its own local proof.
  for(const name of ['top','across','nest','below']){
    const row={id:'focus',wide:'hh/dd',phone:'h/d',reading:name}
    const part=level=>template(row,level).replace('<!-- heading -->',title)
    const actual='<div class="wb-cover">'+part('title')+'</div>'+part('chapter')
    for (const x of [390,1440]){
      await width(x)
      await put(actual)
      const measure=()=>evaluate(()=>[...document.querySelectorAll('h1,h2')].map(e=>{
        const f=getComputedStyle(e)
        return [parseFloat(f.fontSize),f.letterSpacing,f.fontWeight,e.parentNode.clientWidth]
      }))
      const original=await measure()
      await put('<style>'+stageCSS(row)+'</style>'+actual)
      const current=await measure()
      assert.deepEqual(current[1],original[1])
      assert(current[1][0]<=current[0][0],name+' chapter size')
      if(current[0][3]===original[0][3])assert.deepEqual(current[0],original[0])
    }
  }
  await width(390)
  const price='<span data-wb-bind="private-key">Nínive  123</span>'
  for(const [suffix,issue] of [
    ['<b data-wb-bind="private-key">Ni\u0301nive 123</b>',false],
    ['<div data-wb-bind="private-key">Nínive 999</div>',true],
    ['<b hidden data-wb-bind="private-key">other</b>',false],
    ['<span data-wb-bind="other">other</span>',false]
  ]){
    await put(price+suffix)
    const result=await evaluate(labelScan,{})
    assert.equal(result.some(x=>x.check==='state-mismatch'),issue)
    const only=await evaluate(labelScan,{bindingsOnly:true})
    assert.deepEqual(only,result.filter(f=>f.check==='state-mismatch'))
    assert(!/private-key|Nínive|999|other/.test(JSON.stringify(result)))
  }
  await put(price+'<p data-wb-bind="private-key">Another value</p><h1 style="width:2em;overflow:hidden;white-space:nowrap">Cut off</h1>')
  assert.deepEqual((await evaluate(labelScan,{bindingsOnly:true})).map(x=>x.check),['state-mismatch'])
  await width(320)
  const map='<div data-grid="book-412" style="display:grid;grid-template-columns:1fr"><div style="width:100%;aspect-ratio:1.32;min-height:265px"></div></div>'
  await put(map.replace('book-412','external'))
  const over=()=>document.documentElement.scrollWidth>innerWidth
  assert(await evaluate(over))
  await put(map)
  assert(!await evaluate(over))
  for(const w of [0,90]){
    await put('<button>Film<canvas width="250" height="48" style="width:'+w+'px;height:48px"></canvas></button>')
    const result=await evaluate(labelScan,{})
    assert.equal(result.some(x=>x.check==='collapsed-media'),w===0)
  }
  await width(1440)
  for(const [extra,review] of [
    ['letter-spacing: -.08em',true],
    ['letter-spacing: normal',false],
    ['--wb-proof-tracking: -.075; letter-spacing: -.08em',false],
    ['--wb-proof-tracking: initial; letter-spacing: -.08em',false]
  ]){
    await put('<style>.wb-title{font-size:60px;'+extra+'}</style>'+sample)
    const result=await evaluate(labelScan,{})
    assert.equal(result.some(x=>x.check==='title-spacing'),review)
    assert(!JSON.stringify(result).includes(title))
  }
  for (const [markup,flag] of [
    ['<h1>Review the branch</h1><h2>Review the changes</h2>',true],
    ['<h1>Wordmark</h1><h2>Review the changes</h2>',false],
    ['<h1>Review the branch</h1><h2 hidden>Private title here</h2>',false],
    ['<h1>Review the branch</h1><h2 style="font-family:monospace">Review the changes</h2>',false],
    ['<h2 class="wb-chapter">Review the changes</h2>',true]
  ]) {
    await put('<style>h1,h2,h2.wb-chapter{font-size:64px;letter-spacing:-.061em}</style>'+markup)
    const result=await evaluate(labelScan,{})
    const tracked=result.find(x=>x.check==='title-spacing')
    assert.equal(!!tracked,flag,markup)
    if(tracked)assert.match(tracked.message,/\-0\.061em/)
    assert(!JSON.stringify(result).includes('Review the'))
  }
  for(const [prior,current,flag] of [['header-demo','header-demo',true],['header-demo','demo-header',true],['poster','header-demo',false],['demo-header','work',false]]){
    const sample={width:1200,counts:{},findings:[]}
    const frame=family=>({family,body:[],confidence:.9})
    await reviewer(async()=>frame(current),sample,{views:[{width:1200,opening:frame(prior)}]})
    assert.equal(!!sample.counts['repeat-stack'],flag)
  }
  await width(390)
  await put('<style>.wb-heading{inline-size:auto}</style>'+sample)
  assert.equal(await evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth),0)
  const score={width:390,findings:[],counts:{}}
  const scan=await reviewer(evaluate,score,null,true)
  await scan()
  await scan()
  assert.equal(score.findings.filter(f=>f.level==='fix'&&f.code==='collapsed-copy').length,1)
  assert(!JSON.stringify(score).includes('editor'))
  for(const [css,expected] of [
    ['width:.9em;overflow-wrap:anywhere','collapsed-copy'],
    ['width:11em;overflow:hidden;white-space:nowrap','clipped-copy'],
    ['height:1.75em;max-width:16ch;overflow:clip','clipped-copy'],
    ['width:11em;overflow:hidden;white-space:nowrap;text-overflow:ellipsis',null],
    ['max-inline-size:22em',null],
    ['writing-mode:vertical-rl;max-height:20em',null]
  ]){
    await put('<p style="'+css+'">Keep the body text visible without compressing the column into one letter per line.</p>')
    const result=await evaluate(labelScan,{typesetOnly:true})
    if(expected)assert(result.some(r=>r.check===expected),css+' '+JSON.stringify(result))
    else assert.deepEqual(result,[],css)
  }
  // Only test the shipped helper against a local, fixed document.
  await width(920)
  await put('<div id="list"><button data-wb-key="item">One</button></div><script>'+travel.toString()+'</script>')
  const proof=await evaluate(()=>{
    const root=document.getElementById('list'),el=root.firstElementChild
    const move=travel(root),observations=[]
    const test=(shift,wait=false)=>{
      move.before()
      el.style.marginLeft=shift+'px'
      move.after()
      const list=el.getAnimations()
      if(!wait)observations.push(list.length)
      return list[0]
    }
    const original=test(200)
    if(!original)return {failed:'no animation'}
    original.pause()
    original.currentTime=125
    const start=el.getBoundingClientRect().left
    const back=test(0)
    const reverse=Math.abs(el.getBoundingClientRect().left-start)
    el.focus()
    observations.push(el.getAnimations().length)
    test(20)
    el.blur()
    const double=el.cloneNode(true)
    root.appendChild(double)
    test(150)
    double.remove()
    test(150)
    move.before()
    el.style.width='200px'
    move.after()
    observations.push(el.getAnimations().length)
    el.style.cssText='display:block;width:60px;height:60px'
    el.setAttribute('data-wb-media','')
    move.before()
    el.style.width=el.style.height='120px'
    move.after()
    const scaled=el.getAnimations()[0]?.effect.getKeyframes()[0].transform
    window.dispatchEvent(new Event('resize'))
    observations.push(el.getAnimations().length)
    test(10)
    move.dispose()
    move.dispose()
    test(100)
    return {reverse,observations,scaled}
  })
  assert(proof.reverse<1,JSON.stringify(proof))
  assert.deepEqual(proof.observations,[1,1,0,0,0,0,0,0,1,0])
  assert.match(proof.scaled,/scale\(0\.5/)
  await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  assert.equal(await evaluate(()=>{
    const root=document.getElementById('list'),move=travel(root)
    move.before()
    root.firstElementChild.style.marginLeft='20px'
    move.after()
    const count=root.getAnimations({subtree:true}).length
    move.dispose()
    return count
  }),0)
  console.log('Centered page headings at six sizes, hidden overflow, intentional text directions and repeat scans OK')
}finally{
  await browser.close()
  try{rmdirSync(root)}catch{/* A browser can briefly hold the profile. */}
}
