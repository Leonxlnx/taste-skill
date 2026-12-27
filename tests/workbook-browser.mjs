// node tests/workbook-browser.mjs
// A centered, auto-sized query container can collapse without the page
// overflowing. Check the actual working CSS against an untreated control.
import assert from 'node:assert/strict'
import {mkdtempSync,rmdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {startChrome,openTab,CPU_GL} from '../skills/taste-skill/scripts/lib/browser.mjs'
import {studyFrames,renderStudy,insideFrames,renderInside,entryFrames,renderEntry} from '../skills/taste-skill/assets/workbook/values.mjs'
import {travel} from '../skills/taste-skill/assets/workbook/travel.mjs'
import {exerciseInk} from './workbook-backdrop.mjs'
import {decodePng} from '../skills/taste-skill/scripts/lib/motion-stage.mjs'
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
  const fresh=await openTab(browser)
  try {
    await exerciseInk(fresh,decodePng)
  } finally {await fresh.close()}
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
  await put('<section aria-live="polite"><h2>Read <em>offline</em></h2>'+
    '<output style="font:14px monospace">SAVING FILE</output>'+
    '<p style="font:12px monospace">WAITING FOR SERVER</p></section>'+
    '<div aria-live="assertive"><h2 style="font:italic 48px Georgia">Poster study</h2>'+
    '<h2 style="display:none;font:italic 28px Georgia">Loading</h2></div>'+
    '<dialog open><h2 aria-live="polite">Another <em>dialog</em></h2></dialog>')
  const changing=await evaluate(labelScan,{typesetOnly:true})
  assert.equal(changing.filter(r=>r.check==='italic-title').length,2,JSON.stringify(changing))
  assert(!changing.some(r=>r.check==='display-label'))
  assert(!JSON.stringify(changing).includes('offline'))
  await put('<h1><svg width="230" height="52"><title>Existing logo</title><path d="M1 1L4 4"/></svg></h1>'+
    '<h2>Choose a print<svg width="135" height="34"></svg></h2>'+
    '<h2><img alt="Wordmark" width="160" height="40" src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="></h2>'+
    '<h2><svg width="20" height="20"></svg></h2>')
  const paintedTitles=await evaluate(labelScan,{typesetOnly:true})
  assert.equal(paintedTitles.filter(a=>a.check==='picture-title').length,2,JSON.stringify(paintedTitles))
  assert(!JSON.stringify(paintedTitles).includes('Existing logo'))
  assert.deepEqual(await evaluate(labelScan,{bindingsOnly:true}),[])
  // Recursive is an upright variable family. A real script face and an
  // explicit italic style still need the same review regardless of its name.
  await put('<h1 style="font-family:Recursive">Retry a delivery</h1>'+
    '<h2 style="font-family:Recursive, cursive">Try again</h2>'+
    '<h2 style="font-family:Pacific Script">Poster sizes</h2>'+
    '<h3 style="font-family:Recursive;font-style:oblique">Oblique</h3>')
  const fonts=await evaluate(labelScan,{typesetOnly:true})
  assert.equal(fonts.filter(t=>t.check==='italic-title').length,2,JSON.stringify(fonts))
  for (const [node,w,broken] of [['a',4.2,true],['h1',4.2,true],['a',5.1,false],['a',12,false]]) {
    await put('<div style="padding:80px"><'+node+' href="#" style="display:grid;transform:rotate(11deg)">'+
      '<span style="font:22px/.98 monospace;text-align:center;inline-size:'+w+'ch;overflow-wrap:anywhere">Free entry</span></'+node+'></div>')
    const list=await evaluate(labelScan,{typesetOnly:true})
    assert.equal(list.filter(x=>x.check==='word-break').length,Number(broken),JSON.stringify(list))
    assert(!JSON.stringify(list).includes('Free entry'))
    assert.deepEqual(await evaluate(labelScan,{bindingsOnly:true}),[])
  }
  // A broad .preview svg rule accidentally included inline action icons.
  for(const [width,wraps] of [[142,true],[20,false]]){
    await put('<button style="display:inline-flex;align-items:center;font:16px/1.26 Arial;'+
        'width:220px;gap:12px;padding:12px;"><span style="overflow-wrap:anywhere">Reserve a seat</span>'+
        '<svg style="flex:none;width:'+width+'px;height:16px" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 1L12 8L1 15Z"/></svg></button>')
    const list=await evaluate(labelScan,{typesetOnly:true})
    assert.equal(list.filter(x=>x.check==='action-wrap').length,Number(wraps),JSON.stringify(list))
    assert(!list.some(x=>x.check==='word-break'||x.check==='orphan'))
    assert(!JSON.stringify(list).includes('Reserve'))
  }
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
  assert.deepEqual(insideFrames([]),[])
  const middle=insideFrames([...stops,...phones,{...stops[0],step:0,y:8000},{...phones[0],ms:70,y:5000}])
  assert.deepEqual(middle.map(x=>x.y),[1600,2400])
  assert.deepEqual(insideFrames(stops.slice(0,3)),[])
  const mobile=Array.from({length:14},(_,i)=>({...phones[0],y:844*i,name:'private'}))
  const other=insideFrames(mobile)
  assert.deepEqual(other.map(f=>f.y),[844,4220,6752,10128])
  assert(!JSON.stringify(other).includes('private'))
  const eq=insideFrames([phones[0],phones[1],{...phones[1],y:1688}])
  assert.deepEqual(eq.map(f=>f.y),[844])
  const interior=await evaluate(renderInside,[...middle,...other])
  const size=await evaluate(async data=>{
    const i=new Image()
    i.src='data:image/jpeg;base64,'+data
    await i.decode()
    return [i.width,i.height]
  },interior)
  assert.deepEqual(size,[1404,1239])
  assert.equal(await evaluate(renderInside,[]),null)
  const narrow={...phones[0],width:320,height:720}
  const entrances=entryFrames([{...narrow,step:0,data:'task'},...phones,...stops,
    {...narrow,ms:0,data:'movie'},narrow,{...narrow,data:'later'}])
  assert.deepEqual(entrances,[narrow,phones[0],stops[0]])
  assert.deepEqual(entryFrames([phones[1],stops[0],{...phones[0],ms:0}]),[])
  assert.deepEqual(entryFrames([narrow,narrow]),[])
  assert.deepEqual(entryFrames([narrow,phones[0]]),[narrow,phones[0]])
  assert.equal(await evaluate(renderEntry,[]),null)
  const entry=await evaluate(renderEntry,entrances)
  assert.deepEqual(await evaluate(async data=>{
    const i=new Image()
    i.src='data:image/jpeg;base64,'+data
    await i.decode()
    return [i.width,i.height]
  },entry),[1438,892])
  // Inputs and heading stay in one task. The result remains in that
  // workspace through keyboard acceptance and reversal at both widths.
  for(const name of ['edit','nest']){
    const edit=name==='edit'
    const row={id:'desk',reading:name,wide:edit?'iiiicc/dddddd':'d/i',phone:edit?'i/c/d':'d/i'}
    const body=template(row,'title')
      .replace('<!-- heading -->','Edit a draft')
      .replace(/<!-- (Present the populated|Put the selected)[^-]+-->/,'<button>Accept</button>')
      .replace(/<!-- (Show the result|Remaining work)[^-]+-->/,'<p id="draft">Opens on Friday.</p>')
      .replace(/<!-- Real items[^-]+-->/,'<p>The public programme</p>')
    for(const x of [320,390,1440]){
      await width(x)
      await put('<style>'+layoutCSS([row])+stageCSS(row)+'</style><div class="wb-cover"><header></header>'+body+'</div>')
      const bounds=await evaluate(()=>{
        const group=document.querySelector('.wb-work > .wb-task')
        const title=group.querySelector('.wb-heading > h1'),button=group.querySelector('button')
        const draft=group.parentElement.querySelector('#draft')
        button.onclick=()=>{
          const approve=button.textContent==='Accept'
          draft.textContent=approve?'Opens on Saturday.':'Opens on Friday.'
          button.textContent=approve?'Undo':'Accept'
        }
        button.focus()
        const h=title.getBoundingClientRect(),b=button.getBoundingClientRect()
        return [group.getAttribute('aria-labelledby')===title.parentElement.id,document.documentElement.scrollWidth,
          document.querySelectorAll('h1').length,h.width,h.right,b.left,b.bottom,draft.getBoundingClientRect().top]
      })
      const [named,wide,count,room,last,first,bottom,next]=bounds
      assert(named&&count===1&&room>220&&wide<=x&&bottom<=next+.5,JSON.stringify({name,x,bounds}))
      if(x===1440)assert(first>=last,JSON.stringify(bounds))
      for(const expect of ['Opens on Saturday.','Opens on Friday.']){
        for(const type of ['keyDown','keyUp'])await call('Input.dispatchKeyEvent',{type,key:'Enter',code:'Enter',text:type==='keyDown'?'\r':'',windowsVirtualKeyCode:13})
        assert.equal(await evaluate(()=>document.querySelector('#draft').textContent),expect)
        assert(await evaluate(()=>document.activeElement===document.querySelector('.wb-task button')))
      }
    }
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
      assert(current[1][0]<=current[0][0],JSON.stringify({name,x,original,current,check:'chapter size'}))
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
  // A centered image can decode with no area inside an otherwise visible projection.
  {
    const source='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><rect width="640" height="420"/></svg>')
    const image=(style='',alt='Private photograph')=>'<img alt="'+alt+'" src="'+source+'" style="display:block;'+style+'">'
    const zero='<div style="width:0;height:0;position:relative;overflow:hidden">'+image('position:absolute;width:100%;height:100%')+'</div>'
    for(const [html,issue] of [
      [zero,true],
      [image('width:240px;height:0'),true],
      [image('width:0;height:150px'),true],
      [image('width:225px;height:auto'),false],
      [image('width:0;height:0',''),false],
      [image('width:1px;height:1px'),false],
      [image('visibility:hidden;width:0;height:0'),false],
      [image('opacity:0;width:0;height:0'),false],
      [image('position:absolute;left:-6000px;width:0;height:0'),false],
      ['<div hidden>'+zero+'</div>',false],
      ['<div inert>'+zero+'</div>',false],
      ['<div aria-hidden="true">'+zero+'</div>',false],
      [zero+image('width:170px;height:120px'),false]
    ]){
      await put('<div style="display:grid;place-items:center;width:278px;height:220px">'+html+'</div>')
      await evaluate(()=>Promise.all([...document.images].map(img=>img.decode())).then(()=>true))
      const results=await evaluate(labelScan,{})
      assert.equal(results.some(x=>x.check==='collapsed-media'),issue,html.slice(0,42))
      assert(!/Private photograph|data:image/.test(JSON.stringify(results)))
      assert(!(await evaluate(labelScan,{bindingsOnly:true})).some(x=>x.check==='collapsed-media'))
    }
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
  await width(1280)
  const portfolio=(style,tag='section',other='')=>'<'+tag+' style="height:79vh;width:94vw;margin:0 auto;'+style+'"><h2 style="margin:0;padding:24px 0;font:48px/1.1 sans-serif">An unreleased edition</h2><figure style="width:82vw;height:48vh;margin:0 auto">'+other+'</figure></'+tag+'>'
  const pair=(swap=false)=>'<section style="height:76vh;margin:auto;width:90vw;display:flex;align-items:center;justify-content:space-between;flex-direction:'+(swap?'row-reverse':'row')+'"><h2 style="margin:0;font:48px/1.1 sans-serif">Private</h2><canvas width="650" height="390" style="width:54vw;height:47vh"></canvas></section>'
  const row=portfolio('text-align:center;')
  const lead='<main><div style="height:101vh"></div>'
  for(const [sample,expected] of [
    [row.repeat(3),true],
    [row.repeat(2),false],
    [pair()+pair(true)+pair(),true],
    [portfolio('').repeat(3),true],
    [row+portfolio('')+row,false],
    [row+portfolio('text-align:center;opacity:0')+row,false],
    [row+portfolio('text-align:center;display:none')+row,false],
    [row+row.replace('48px','78px')+row,false],
    [row+portfolio('text-align:center;height:160vh')+row,false],
    [row+'<footer>'+row+'</footer>'+row,false],
    [portfolio('text-align:center;width:30vw').repeat(4),false],
    ['<nav>'+row.repeat(3)+'</nav>',false],
    [row+'<aside>'+row+'</aside>'+row,false],
    [row+pair()+row,false]
  ]){
    await put(lead+sample+'</main>')
    const result={width:1280,height:await evaluate(()=>innerHeight),counts:{},findings:[]}
    await reviewer(evaluate,result)
    const message=result.findings.find(f=>f.code==='section-repeat')
    assert.equal(!!message,expected,JSON.stringify({result,sample}))
    if(message)assert.equal(message.level,'review')
    assert(!JSON.stringify(result).includes('unreleased'))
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
  // A vertical word and its percentage are two deliberate readings.
  // A two-line button or a word wrapped inside a child still needs review.
  for(const [html,bad] of [
    ['<span>violet</span><span>15%</span>',false],
    ['<span>violet</span><span>15.5%</span>',false],
    ['<span>Preview</span><span>changes</span>',true],
    ['<span>Choose</span><span style="width:5ch">your size</span>',true]
  ]){
    await put('<button style="font:20px/1 monospace;padding:4px;display:inline-flex;flex-direction:column;gap:12px;width:9ch">'+html+'</button>')
    const result=await evaluate(labelScan,{})
    assert.equal(result.some(x=>x.check==='orphan'),bad,html+' '+JSON.stringify(result))
  }
  // A short brand inside the footer can wrap even with no page overflow.
  for(const px of [320,390,1440]){
    await width(px)
    const markup=(label,style,tag='a')=>'<footer><'+tag+' style="font:38px/1 monospace;display:flex;overflow-wrap:anywhere;'+style+'"><svg width="20" height="20" style="flex:none"></svg>'+label+'</'+tag+'></footer>'
    for(const [html,bad]of [
      [markup('Branchline','width:calc(20px + 9.2ch)'),true],
      [markup('Nachtzug','width:calc(20px + 7.3ch)','span'),true],
      [markup('Branchline','width:calc(20px + 10.1ch)'),false],
      [markup('Branch line','width:calc(20px + 9.2ch)'),false],
      [markup('Branchline','width:calc(20px + 9.2ch);visibility:hidden'),false],
      [markup('Branchline','width:calc(20px + 9.2ch);font-size:18px'),false],
      [markup('Branchline','width:calc(20px + 9.2ch);hyphens:auto'),false],
      [markup('Branchline','height:9ch;writing-mode:vertical-rl'),false],
      [markup('Branchline','width:calc(20px + 5.2ch)'),false],
      ['<footer><h2 style="font:42px monospace">Branch<br>line</h2></footer>',false],
      ['<span style="font:38px/1 monospace;display:block;width:9.2ch;overflow-wrap:anywhere">Branchline</span>',false]
    ]){
      await put(html)
      const found=await evaluate(labelScan,{typesetOnly:true})
      assert.equal(found.some(t=>t.check==='name-wrap'),bad,html+' '+JSON.stringify(found))
      assert(!JSON.stringify(found).includes('Branchline'))
      assert.deepEqual(await evaluate(labelScan,{bindingsOnly:true}),[])
    }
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
