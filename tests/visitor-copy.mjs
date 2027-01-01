import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {serveFolder} from '../skills/taste-skill/scripts/lib/serve.mjs'
import {inspectDepth} from '../skills/taste-skill/scripts/depth.mjs'

const dir=fileURLToPath(new URL('./fixtures/visit/',import.meta.url))
const server=await serveFolder(dir)
try{
  const path=server.url(fileURLToPath(new URL('./fixtures/visit/copy.html',import.meta.url)))
  const [whole,draft]=await inspectDepth([path,path+'?draft'],{wait:70})
  const [tool]=await inspectDepth([path+'?draft'],{focused:true,wait:70})
  for(const [i,view] of whole.views.entries()){
    const seen=view.copy,more=draft.views[i].copy,editor=tool.views[i].copy
    assert.equal(seen.sample.length,1)
    assert.equal(seen.production.length,0)
    assert.equal(seen.placeholders.length,0)
    assert.equal(seen.notes.length,1)
    assert.equal(seen.ranges.length,1)
    assert.equal(seen.authoring.length,0)
    assert.equal(more.sample.length,2)
    assert.equal(more.production.length,1)
    assert.equal(more.placeholders.length,1)
    assert.equal(more.ranges.length,2)
    assert.equal(more.authoring.length,1)
    assert.equal(more.notes.length,4)
    assert.equal(editor.notes.length,3)
    assert.equal(tool.views[i].problems.filter(p=>p.startsWith('Copy')).length,0)
    assert.doesNotMatch(JSON.stringify([seen,more,editor]),/store|sensible|Deckkraft|Lautstärke|Lorem|Blüten/i)
  }
  console.log('PASS repeated labels in English and German, split markup, code, hidden content, editor text, authoring controls and focused tools.')
}finally{await server.close()}
