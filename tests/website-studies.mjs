#!/usr/bin/env node
// Validate each component and layout without a browser or network.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { execFileSync } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { bundle } from '../skills/taste-skill/assets/studies/review/bundle.mjs'

const kit = fileURLToPath(new URL('../skills/taste-skill/',import.meta.url))
const lib = path.join(kit,'assets/studies')
const read=key=>fs.readFileSync(path.join(lib,key))
const catalog=JSON.parse(read('review/index.json'))
const ids=new Set(catalog.map(t=>t.id))
const layouts=catalog.filter(t=>t.kind==='layout')
const components=catalog.filter(t=>t.kind!=='layout')
const refs=new Set(catalog.flatMap(t=>t.references))
const cli=(...args)=>execFileSync(process.execPath,[path.join(kit,'scripts/studies.mjs'),...args],{encoding:'utf8',maxBuffer:12*1024*1024,stdio:['ignore','pipe','pipe']})
assert.equal(ids.size,catalog.length)
assert(components.length>=100)
assert(layouts.length>=4)
assert.deepEqual([...refs].sort((a,b)=>a-b),Array.from({length:14},(_,i)=>i+1))
assert.deepEqual(JSON.parse(cli('--list','--json')),catalog)
const ledger=JSON.parse(cli('--sources','--json'))
assert.deepEqual(ledger,JSON.parse(read('review/sources.json')))
const urls=ledger.flatMap(site=>site.links.map(page=>{
  const parsed=new URL(page.url)
  assert.equal(parsed.protocol,'https:')
  assert.equal(parsed.hostname.replace(/^www\./,''),site.domain)
  assert(page.studies.length)
  for(const study of page.studies)assert(ids.has(study.id))
  return page.url
}))
assert.equal(urls.length,new Set(urls).size)
const directory=read('SOURCES.md').toString()
for(const entry of catalog){
  for(const url of [entry.url,entry.credit,...(entry.additionalSources||[])].filter(Boolean)){
    const page=ledger.flatMap(site=>site.links).find(row=>row.url===url)
    assert(page?.studies.some(s=>s.id===entry.id),entry.id+' absent from the source list')
    assert(directory.includes('(<'+url.replace(/[<>|]/g,encodeURIComponent)+'>)'),entry.id+' absent from the printed source list')
  }
}
assert(JSON.parse(cli('--find','Garcy','--json')).some(t=>t.id==='curved-wall'))
assert.equal(JSON.parse(cli('--show','photo-essay','--json')).example.result.value,7)
assert.throws(()=>cli('--show','../'))
const code=new Set()
const parse=b=>new TextDecoder().decode(b)
for(const entry of catalog){
  const {id,kind,parts}=entry
  const base='designs/'+id+'/'
  const source=JSON.parse(read(base+'source.json'))
  assert.deepEqual(entry,{id,...source,cover:true})
  const thumb=read('review/covers/'+id+'.webp')
  assert.equal(thumb.subarray(8,12).toString(),'WEBP',id+' missing visual index image')
  assert.match(id,/^[a-z][a-z0-9-]+$/)
  assert(!entry.proof)
  for(const key of ['source','section','interaction','adaptation','observed'])assert(entry[key],id+' '+key)
  assert.equal(new URL(entry.url).protocol,'https:')
  if(entry.credit)assert.equal(new URL(entry.credit).protocol,'https:')
  const body=read(base+'index.mjs').toString()
  assert(!code.has(body),id+' duplicates another module')
  code.add(body)
  assert.equal(typeof (await import(pathToFileURL(path.join(lib,base+'index.mjs')))).mount,'function')
  const files=await bundle(id,null,read)
  for(const file of ['Component.tsx','preview.html','index.html','LICENSE.txt','example.ts','example.json','fonts/fonts.css','credits.json',
    base+'style.css',base+'index.mjs',base+'index.d.mts',base+'source.json']){
    assert(files.get(file)?.byteLength>0,id+' missing '+file)
  }
  assert.match(parse(files.get('Component.tsx')),/['"]use client['"]/)
  const html=parse(files.get('preview.html'))
  assert(!/\b(?:src|href)=["']https?:/i.test(html))
  const script=html.match(/<script type="application\/json" id="options">([\s\S]*?)<\/script>/)
  assert(script,id)
  const options=JSON.parse(script[1])
  assert(!JSON.stringify(options).includes('"media/'),id+' contains unembedded photos')
  const map=JSON.parse(html.match(/<script type="importmap">(.*?)<\/script>/)[1]).imports
  const pending=[...Object.values(map)].map(url=>Buffer.from(url.split(',')[1],'base64').toString())
  for(const text of pending)for(const m of text.matchAll(/\bfrom\s+['"]([^'"]+)['"]/g))assert(m[1] in map,id+' '+m[1])
  if(kind==='layout'){
    assert(parts?.length>=2)
    for(const child of parts){
      assert(components.some(t=>t.id===child))
      assert(files.has('designs/'+child+'/index.mjs'))
    }
  }else assert(!parts?.length)
  const credits=JSON.parse(parse(files.get('credits.json')))
  for(const [key] of files){
    assert(!key.startsWith('/')&&!key.includes('..')&&!/^(research|evidence|references)\//.test(key))
    if(key.startsWith('media/')){
      const credit=credits.find(c=>c.file===key)
      assert(credit?.license&&credit?.licenseUrl&&credit?.creator&&credit?.source,key)
    }
    if(key.endsWith('.woff2'))assert(files.has(key.split('-latin-')[0]+'-OFL.txt'))
  }
}
const sample=JSON.parse(read('designs/category-scale/example.json'))
sample.labels[0]='A </script> & "quote"'
const safe=await bundle('category-scale',sample,read)
assert(!parse(safe.get('preview.html')).includes('A </script>'))
await assert.rejects(bundle('../outside',null,read))
await assert.rejects(bundle('type-wheel',{items:[{src:'media/../../unrelated'}]},read))
const tmp=fs.realpathSync(os.tmpdir())
const work=fs.mkdtempSync(path.join(tmp,'study-export-'))
try{
  const out=path.join(work,'demo')
  cli('--take','gallery-index','--out',out)
  const before=fs.readFileSync(path.join(out,'Component.tsx'))
  assert.throws(()=>cli('--take','gallery-index','--out',out))
  assert.deepEqual(fs.readFileSync(path.join(out,'Component.tsx')),before)
}finally{
  const resolved=fs.realpathSync(work)
  assert.equal(path.dirname(resolved),tmp)
  assert(path.basename(resolved).startsWith('study-export-'))
  fs.rmSync(resolved,{recursive:true})
}
console.log('ok - '+components.length+' independent studies, '+layouts.length+' composed layouts, source links, license records, isolated exports and safe paths')
