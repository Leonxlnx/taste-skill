// node tests/visit.mjs [--no-browser]
// A real page can finish layout even if its script stopped before mounting.
// Report exceptions and missing local artwork in each inspection mode.
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
import {watchPage} from '../skills/taste-skill/scripts/lib/watch-page.mjs'
import {serveFolder} from '../skills/taste-skill/scripts/lib/serve.mjs'
import {inspectArrival} from '../skills/taste-skill/scripts/arrival.mjs'
import {inspectVisits} from '../skills/taste-skill/scripts/sequence.mjs'
import {inspectDepth} from '../skills/taste-skill/scripts/depth.mjs'

const listeners=new Set(),commands=[]
const harness={on(fn){listeners.add(fn);return ()=>listeners.delete(fn)}}
const tab={sessionId:'A',async call(method){commands.push(method)}}
const base='http://127.0.0.1:8888/'
const fire=(method,params,sessionId='A')=>{
  for(const send of listeners)send({method,params,sessionId})
}
const observer=await watchPage(harness,tab,base)
assert.ok(commands.includes('Fetch.enable'))
assert.ok(commands.includes('Network.enable'))
const missing=(url,type='Image',tab='A')=>fire('Network.responseReceived',{response:{status:404,url},type},tab)
const error={exceptionId:7,exception:{className:'TypeError',description:'Private value'},url:base+'app.js?hidden',lineNumber:3,columnNumber:41}
const report=()=>observer.report()
missing(base+'second-tab.png','Image','B')
missing('https://example.org/other.png')
missing(base+'favicon.ico','Other')
fire('Runtime.exceptionThrown',{exceptionDetails:error})
assert.deepEqual(report().problems,['Uncaught TypeError at /app.js:4:42'])
fire('Runtime.exceptionRevoked',{exceptionId:7})
assert.deepEqual(report().problems,[])
for(let i=0;i<8;i++)missing(base+'poster.jpg?hidden#private')
missing(base+'events','Fetch')
fire('Runtime.consoleAPICalled',{type:'warning',args:[{subtype:'error',description:'Do not echo this'}]})
assert.deepEqual(report().problems,['Image HTTP 404 · /poster.jpg'])
assert.deepEqual(report().notes,['Request HTTP 404 · /events','Check the browser console'])
for(const canceled of [true,false]){
  fire('Network.requestWillBeSent',{requestId:'i',request:{url:base+'cover.woff2?hidden'},type:'Font'})
  fire('Network.loadingFailed',{requestId:'i',canceled,errorText:'net::ERR_CONNECTION_RESET'})
  assert.equal(report().problems.length,canceled?1:2)
}
fire('Fetch.requestPaused',{requestId:'test',request:{method:'GET',url:'https://example.org/other.png'}})
assert.equal(commands.at(-1),'Fetch.failRequest')
assert.ok(report().notes.at(-1).includes('skipped 1 request'))
observer.stop()
assert.equal(listeners.size,0)
assert.doesNotMatch(JSON.stringify(report()),/Private|private|hidden|example\.org|Do not echo/)
console.log('PASS tab scope, revoked exceptions, duplicate images, cancelled requests, summaries and listener cleanup')

if(!process.argv.includes('--no-browser')){
  const dir=fileURLToPath(new URL('./fixtures/visit/',import.meta.url))
  const local=await serveFolder(dir)
  try {
    const childUrl=local.url(path.join(dir,'parts.html'))
    const {sites:[sample]}=await inspectVisits([childUrl],{sizes:[[660,940]],modes:[false,true],strict:false,software:true,wait:200,pace:1600})
    const [normal,reduced]=sample.views
    const info=code=>normal.result.find(row=>row.code===code)
    assert.deepEqual(normal.moving.sort(),['child','inside','outline','owner'])
    assert.ok(info('child').childChanges>=2)
    assert.ok(info('owner').hostChanges>=2)
    assert.ok(info('outline').childChanges>=2)
    for(const key of ['outside','fixed','static'])assert.equal(info(key).changed,0,key)
    assert.deepEqual(reduced.moving,[])
    for(const key of ['outside','empty','invisible'])assert.equal(info(key).confirmed,false,key)
    for(const key of ['image','edge'])assert.ok(info(key).confirmed,key)
    const curved=normal.sections[0].headings.find(h=>h.title==='Arcs')
    assert.ok(curved?.curved&&curved.art,JSON.stringify(normal.sections[0].headings))
    assert.equal(curved.lines,1)
    console.log('PASS photo, outline, transparent and unpainted surfaces and measured type on an arc')
    console.log('PASS child transforms and strokes are visible, static elements and nested owners are not credited for unrelated motion')
    const screen=local.url(path.join(dir,'height.html'))
    const {sites:[pair]}=await inspectVisits([screen],{sizes:[[660,844],[660,568]],modes:[false,true],software:true,strict:false,wait:280,pace:1220})
    for(const view of pair.views){
      const part=k=>view.result.find(x=>x.code===k)
      assert.ok(part('film')?.confirmed&&part('still')?.confirmed,JSON.stringify(view.result))
      assert.equal(part('still').changed,0,'A moving player clock is not a changing picture')
      assert.equal(part('outer').changed,0,'Only credit the closest owner')
      if(view.reduced){
        assert.deepEqual(view.moving,[])
      }else{
        assert.ok(part('child').videoChanges>=2&&part('film').videoChanges>=2,'Changing video pixels')
        assert.equal(view.moving.includes('marker'),view.height>=640,JSON.stringify(part('marker')))
      }
    }
    console.log('PASS visible video pixels, frozen footage, nested markers and a short window without the subject motion')
    const reel=local.url(path.join(dir,'reel.html'))
    const {sites:[run]}=await inspectVisits([reel],{sizes:[[660,568]],modes:[false,true],software:true,strict:false,wait:280,pace:710})
    const [rolling,quiet]=run.views
    const frames=k=>rolling.result.find(x=>x.code===k)
    for(const k of ['swap','src']){
      assert.ok(frames(k)?.photoChanges>=2,k+' changed photographs '+JSON.stringify(frames(k)))
      assert.ok(rolling.moving.includes(k))
    }
    for(const k of ['same','siblings','parent'])assert.equal(frames(k).changed,0,k)
    assert.deepEqual(quiet.moving,[])
    const loss=v=>v.notes.filter(s=>s.includes('sticky view'))
    assert.equal(loss(rolling).length,2,JSON.stringify(loss(rolling)))
    assert.ok(loss(rolling).some(t=>t.includes('Padding')))
    assert.ok(loss(rolling).some(t=>t.includes('Overflow')))
    assert.deepEqual(loss(quiet),[])
    assert.doesNotMatch(JSON.stringify(rolling),/data:image|base64/)
    console.log('PASS changing photographs in one slot, identical swaps, neighbours and early sticky exits')
    const source=local.url(path.join(dir,'index.html'))
    const urls=[source+'?missing',source]
    const results=(bad,good,kind,name)=>{
      assert.ok(bad.some(t=>t.includes('Uncaught TypeError')&&t.includes('/index.html:')),name+' JS report '+JSON.stringify(bad))
      assert.ok(bad.some(t=>t===kind+' HTTP 404 · /missing.webp'),name+' image report '+JSON.stringify(bad))
      assert.ok(!good.some(t=>/Uncaught| HTTP 404 |did not load/.test(t)),name+' healthy page '+JSON.stringify(good))
      assert.doesNotMatch(JSON.stringify(bad),/sensitive|personal|fixture-value/)
    }
    const [broken,clean]=await inspectDepth(urls,{focused:true,wait:120})
    for(const [i,view] of broken.views.entries())results(view.problems,clean.views[i].problems,'Image','depth')
    const [first,second]=await inspectArrival(urls,{sizes:[[390,760]],title:'h1',action:'a'})
    results(first.errors,second.errors,'Image','arrival')
    for(const tempo of [false,true]){
      const {sites:[one,two]}=await inspectVisits(urls,{sizes:[[390,760]],modes:[false],strict:false,tempo,software:true,wait:180,pace:360})
      results(one.views[0].problems,two.views[0].problems,'Image','sequence')
    }
    console.log('PASS depth, arrival, scrolling and frame pacing catch the local failure and clear it for the next page')
  }finally{await local.close()}
}
