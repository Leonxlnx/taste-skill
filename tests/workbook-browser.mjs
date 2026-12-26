// node tests/workbook-browser.mjs
// A centered, auto-sized query container can collapse without the page
// overflowing. Check the actual working CSS against an untreated control.
import assert from 'node:assert/strict'
import {mkdtempSync,rmdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {startChrome,openTab,CPU_GL} from '../skills/taste-skill/scripts/lib/browser.mjs'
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
  console.log('Centered page headings at six sizes, hidden overflow, intentional text directions and repeat scans OK')
}finally{
  await browser.close()
  try{rmdirSync(root)}catch{/* A browser can briefly hold the profile. */}
}
