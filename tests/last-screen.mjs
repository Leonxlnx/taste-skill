// Run with Node and a local Chrome or Chromium. No link in the page is opened.
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {serveFolder} from '../skills/taste-skill/scripts/lib/serve.mjs'
import {inspectDepth} from '../skills/taste-skill/scripts/depth.mjs'

const dir=fileURLToPath(new URL('./fixtures/visit/',import.meta.url))
const server=await serveFolder(dir)
try{
  const path=server.url(fileURLToPath(new URL('./fixtures/visit/ending.html',import.meta.url)))
  const urls=['complete','broken','strip','absent'].map(s=>path+'?end='+s)
  const [whole,broken,short,lost]=await inspectDepth(urls,{wait:80})
  const [tool]=await inspectDepth([urls[3]],{focused:true,wait:60})
  for(const [i,view] of whole.views.entries()){
    const seen=view.ending,dead=broken.views[i].ending,strip=short.views[i].ending,none=lost.views[i].ending
    assert.deepEqual(seen.problems,[])
    assert.deepEqual(seen.notes,[])
    assert.equal(seen.landmarks,1)
    assert.equal(seen.controls,6)
    assert.equal(seen.hashRoutes,1)
    assert.equal(seen.inView,6)
    assert.equal(seen.iconOnly,2)
    assert.equal(seen.actions,1)
    assert.equal(seen.top,1)
    assert.equal(seen.uniqueLinks,5)
    assert.equal(seen.contacts,1)
    assert.equal(seen.groups,2)
    assert.equal(seen.social,1)
    assert.equal(dead.controls,6)
    assert.equal(dead.noName,1)
    assert.equal(dead.platformRoots,1)
    assert.equal(dead.placeholders,1)
    assert.equal(dead.missingTargets,1)
    assert.equal(dead.clipped,1)
    assert.ok(dead.obscured>=1)
    assert.ok(broken.views[i].problems.some(p=>p.startsWith('Footer ·')))
    assert.ok(strip.notes.some(t=>t.includes('signing strip')))
    assert.ok(strip.notes.some(t=>t.includes('same destination')))
    assert.equal(strip.problems.length,0)
    assert.equal(none.present,false)
    assert.equal(none.notes.length,1)
    assert.deepEqual(tool.views[i].ending,{present:false,notes:[],problems:[]})
    assert.doesNotMatch(JSON.stringify([seen,dead,none,strip]),/private|test\.invalid|instagram|Lower West Hall|Save the programme/)
    for(const result of [broken,short,lost,tool])assert.equal(result.views[i].count,view.count)
  }
  console.log('PASS footer destinations, occlusion, masks, icon labels, social roots, duplicate links, compact tools and article bylines at three widths.')
}finally{await server.close()}
