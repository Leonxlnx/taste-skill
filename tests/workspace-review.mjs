import assert from 'node:assert/strict'
import {startChrome,openTab} from '../skills/taste-skill/scripts/lib/browser.mjs'
import {inspectDataSurfaces,workspaceRoot} from '../skills/taste-skill/scripts/lib/workspace-check.mjs'
import {measureDepth} from '../skills/taste-skill/scripts/depth.mjs'
import {watchVisit} from '../skills/taste-skill/scripts/sequence.mjs'
import {pageFor} from '../skills/taste-skill/scripts/lib/review-page.mjs'

const browser=startChrome({args:['--mute-audio','--disable-extensions','--disable-background-networking']})
try{
  await browser.ready
  const {evaluate,call}=await openTab(browser)
  await call('Emulation.setDeviceMetricsOverride',{width:1030,height:770,deviceScaleFactor:1,mobile:false})
  await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  const {frameTree}=await call('Page.getFrameTree')
  const show=html=>call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:'<!doctype html><meta charset="utf-8"><style>body{margin:0}table{width:750px}td{padding:10px}main{min-height:320px}section{height:300px}p{margin:0}h2{margin:0 0 100px}</style>'+html})
  const table='<table><thead><tr><th aria-sort="ascending">Order</th><th>Actions</th></tr></thead><tbody><tr><td>Private-record</td><td><button>Open</button></td></tr><tr><td>Second</td><td>View</td></tr><tr hidden><td colspan="3">Hidden</td></tr></tbody></table>'
  const main='<main style="position:fixed;inset:30px"><h1>Queue</h1><div style="width:380px;overflow:auto">'+table+'</div></main>'
  await show('<main hidden>Old view</main>'+main)
  const selectors=await evaluate(workspaceRoot)
  assert.equal(selectors.length,1)
  const options={selectors,limit:0,focused:true}
  const visit=await evaluate(watchVisit,{...options,wait:0})
  assert.deepEqual(visit.problems,[])
  assert.equal(visit.sections[0].samples>0,true)
  const depth=await evaluate(measureDepth,options)
  assert.equal(depth.count,1)
  const clean=await evaluate(inspectDataSurfaces)
  assert.deepEqual(clean,{tables:[{rows:2,columns:2,sort:1,scroll:true,clipped:false}],notes:[]})
  const output=pageFor({focused:true,problems:0,notes:0,url:'/',arrival:[],depth:[{...depth,tables:clean.tables,lastImage:'end-1030.jpg'}],studies:[],findings:[],visits:[]})
  assert.match(output,/Workspace structure/)
  assert.match(output,/2 rendered rows/)
  assert.doesNotMatch(output,/separate page footer|Private-record/)
  const manual=await evaluate(watchVisit,{focused:true,selectors:['#absent'],wait:0})
  assert.match(manual.problems.join(','),/Expected one visible chapter/)
  const normal=await evaluate(watchVisit,{wait:0})
  assert.match(normal.problems.join(','),/Mark the sections/)
  await show(main.replace('overflow:auto','overflow:clip').replace('<th>Actions','<th aria-sort="wrong">Actions'))
  const broken=await evaluate(inspectDataSurfaces)
  assert.equal(broken.tables[0].clipped,true)
  assert.match(broken.notes.join(','),/valid direction/)
  assert.match(broken.notes.join(','),/Several headers/)
  assert.match(broken.notes.join(','),/clips the table/)
  assert.doesNotMatch(JSON.stringify(broken),/Private-record/)
  await show('<main style="display:contents"><h1 data-purpose>Search</h1><input type="search" data-primary aria-label="Search a record" value="sensitive-value">'+table+'</main>')
  const flat={...options,selectors:await evaluate(workspaceRoot)}
  assert.deepEqual(flat.selectors,['main'])
  assert.deepEqual((await evaluate(watchVisit,{...flat,wait:0})).problems,[])
  const measured=await evaluate(measureDepth,flat)
  assert.equal(measured.count,1)
  assert.equal(measured.opening.primary.text,'Search a record')
  assert.doesNotMatch(JSON.stringify(measured),/sensitive-value/)
  await show('<main><h1>One</h1></main><main><h1>Two</h1></main>')
  assert.equal(await evaluate(workspaceRoot),null)
  await show('<main></main>')
  assert.equal(await evaluate(workspaceRoot),null)
  await show('<div role="application" id="1:tool"><div role="main">Single view</div><p>Detail</p></div>')
  const single=await evaluate(workspaceRoot)
  assert.equal(await evaluate(sel=>document.querySelector(sel)?.id,single[0]),'1:tool')
  const panes='<main style="display:grid;grid-template-columns:1fr 1fr"><section data-chapter="photo"><h2>Version</h2><p>Batch</p></section><section data-chapter="notes"><h2>Log</h2><p>Annotations</p></section></main>'
  await show(panes)
  assert.equal(await evaluate(workspaceRoot),null)
  const split=await evaluate(measureDepth,{focused:true,limit:0})
  assert.equal(split.count,2)
  assert.equal(split.sections[1].parallelTo,'photo')
  assert.equal(split.sections[1].credited,0)
  assert.ok(split.creditedHeight<=300)
  assert.doesNotMatch(split.notes.join(','),/overlap/)
  const page=await evaluate(measureDepth,{limit:4})
  assert.ok(page.count===1&&page.problems.length)
  await show(panes.replace('data-chapter="notes"', 'style="transform:translateX(-120px)" data-chapter="notes"'))
  const overlap=await evaluate(measureDepth,{focused:true,limit:0})
  assert.match(overlap.notes.join(','),/notes overlaps/)
  console.log('PASS single focus, fixed chrome, manual scope, empty and ambiguous roots, adjacent panes, real overlaps, clipped columns, sort semantics and count-only summaries')
}finally{
  await browser.close()
}
