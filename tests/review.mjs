// Run from the repository with node tests/review.mjs [--no-browser].
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,readFileSync,readdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {expectedCodes,compareStudies,summarize,review,compareHeights} from '../skills/taste-skill/scripts/review.mjs'
import {pageFor} from '../skills/taste-skill/scripts/lib/review-page.mjs'
import {serveFolder} from '../skills/taste-skill/scripts/lib/serve.mjs'

const tmp=mkdtempSync(join(tmpdir(),'taste-visit-'))
const kept=join(tmp,'taste-studies.md')
writeFileSync(kept,'\uFEFF# Taste studies\r\n\r\nM19,T031,M19\r\n\r\n## M19 · Sample\r\nT043', {flag:'wx'})
assert.deepEqual(expectedCodes({kept}),['M19','T031'])
assert.deepEqual(expectedCodes({expect:'m19, T031,m19'}),['M19','T031'])
assert.deepEqual(expectedCodes({}),[])
assert.throws(()=>expectedCodes({expect:'N28,BIG'}))
assert.throws(()=>expectedCodes({expect:'false',kept}))
assert.throws(()=>expectedCodes({expect:''}))
assert.throws(()=>expectedCodes({kept:import.meta.filename}))
const out=join(tmp,'out')
await assert.rejects(review('https://example.com',{out}),/loopback/)
await assert.rejects(review('http://127.0.0.1:8888/',{out,selectors:[null]}),/CSS selectors/)
await assert.rejects(review('http://127.0.0.1:8888/',{out:tmp}),/EEXIST/)
assert.deepEqual(readdirSync(tmp),['taste-studies.md'])
const xss='</p><img src=x onerror=alert()><script>copy()</script>'
const motion={width:1440,height:900,reduced:false,sections:[],problems:['Example'],notes:[],result:[
 {code:'M19',changed:2,confirmed:true,chapter:xss},
 {code:'T031',changed:6,confirmed:false,chapter:'Title'},
 {code:'R214',changed:0,confirmed:true,chapter:'Details'}
]}
const visits=[motion,{...motion,reduced:true,result:[]}]
const codes=expectedCodes({kept})
const comp=compareStudies(codes,visits)
assert.deepEqual(comp.map(x=>[x.code,x.counts[0].state,x.check]),[['M19','change',false],['T031','check',true],['R214','visible',false]])
const tall={...motion,result:[
  ...motion.result,
  {code:'still',confirmed:true,changed:5,chapter:'Hero'},
  {code:'second',confirmed:true,changed:6,chapter:'First'},
  {code:'renamed',confirmed:true,changed:8,chapter:'Before'},
  {code:'paired',confirmed:true,changed:4,chapter:'Top'},
  {code:'paired',confirmed:true,changed:4,chapter:'Later'}
]}
const short={...motion,height:588,result:[
  {code:'still',confirmed:true,changed:0,chapter:'Hero'},
  {code:'second',confirmed:false,changed:6,chapter:'First'},
  {code:'renamed',confirmed:true,changed:7,chapter:'After'},
  {code:'paired',confirmed:true,changed:1,chapter:'Top'},
  {code:'paired',confirmed:true,changed:6,chapter:'Later'}
]}
const pair=[tall,short,{...motion,width:390,height:568,result:[]},{...short,height:510,reduced:true,result:[]}]
assert.deepEqual(compareHeights(visits),[])
assert.deepEqual(compareHeights(pair).map(x=>[x.code,x.state,x.chapter]),[
 ['M19','not seen',xss],['still','still','Hero'],['second','unconfirmed','First'],['paired','one change','Top']
])
const missingTop={...short,result:short.result.filter(x=>x.chapter!=='Top')}
assert.ok(compareHeights([tall,missingTop]).some(x=>x.code==='paired'&&x.chapter==='Top'&&x.state==='not seen'))
const sizes=summarize({url:xss,arrival:[],depth:[],visits:pair,codes})
assert.equal(sizes.findings.filter(x=>x.section==='Short window').length,4)
assert.ok(sizes.findings.every(x=>x.section!=='Short window'||x.level==='note'))
const rendered=pageFor({...sizes,arrival:[],depth:[],visits:pair})
assert.match(rendered,/1440 × 588/)
assert.doesNotMatch(rendered,/<script|<img\b|<iframe|onerror=alert\(\)>/i)
const compact=summarize({url:xss,arrival:[],depth:[],visits,codes})
assert.equal(compact.problems,1)
assert.equal(compact.notes,1)
assert.equal(compact.findings[0].where.length,2)
const sample={...compact,arrival:[],depth:[],visits}
assert.doesNotMatch(pageFor(sample),/<script|<img\b|<iframe|onerror=alert\(\)>/i)
assert.match(pageFor(sample),/&lt;img/)
await assert.rejects(review('http://127.0.0.1:8888/',{out,outcomes:[]}),/outcome cases/)
assert.throws(()=>pageFor({...sample,arrival:[{image:'../secret.jpeg'}]}))
console.log('PASS saved choices, private folder guard, motion evidence, manual review cases and escaped output')
if(!process.argv.includes('--no-browser')){
 const dir=join(dirname(fileURLToPath(import.meta.url)),'fixtures','visit')
 const server=await serveFolder(dir)
 try{
   const url=server.url(join(dir,'index.html'))
   const saved=await review(url+'?missing',{kept,out,outcomes:[
      {type:'effect',target:'calendar',requested:'private-choice-467',confirmed:null,success:true},
      {type:'rank',order:'max',picked:'local-422',rows:[{id:'local-422',eligible:true,value:5}]}
    ],focused:true,selectors:['main > section:first-child','#dates']})
   assert.ok(saved.problems>0)
    assert.deepEqual(saved.outcomes,{ranks:1,effects:1,failed:1})
    assert.ok(saved.findings.some(f=>f.section==='Visitor result'&&f.where[0]==='Case 1'))
   assert.ok(saved.findings.some(f=>f.text.includes('missing.webp')))
   const result=readFileSync(join(out,'report.json'),'utf8')
   assert.doesNotMatch(result,/fixture-value|sensitive|personal=|\?missing/)
   const page=readFileSync(join(out,'index.html'),'utf8')
    assert.match(page,/Calendar import is unconfirmed/)
    assert.doesNotMatch(result+page,/private-choice-467|local-422/)
    const report=JSON.parse(result)
   assert.equal(report.arrival.length,2)
   assert.deepEqual(report.depth.map(v=>v.width),[1440,390,320])
   assert.equal(report.visits.length,4)
   assert.equal(report.studies.filter(x=>x.check).length,2)
   assert.equal(saved.path,join(out,'index.html'))
   const files=readdirSync(out)
   assert.equal(files.length,7)
   for(const name of files.filter(n=>n.endsWith('.jpg'))){
     assert.equal(readFileSync(join(out,name)).readUInt16BE(),0xffd8)
     assert.ok(readFileSync(saved.path,'utf8').includes('src="'+name+'"'))
   }
   console.log('PASS first paint, page end and motion recordings from fresh loopback contexts')
 }finally{await server.close()}
}
