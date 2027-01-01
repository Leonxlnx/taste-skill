// Offline. Use --all to instantiate every package in memory.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmdirSync, unlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { entries, entry, find, groups, sources } from '../skills/taste-skill/scripts/lib/collection.mjs'
import { filesFor, inspect } from '../skills/taste-skill/scripts/lib/part-files.mjs'
import { fromRequest } from '../skills/taste-skill/scripts/lib/requests.mjs'
import { reviewPlan } from '../skills/taste-skill/scripts/depth.mjs'
import { localUrl } from '../skills/taste-skill/scripts/sequence.mjs'
import { palettePairs } from '../skills/taste-skill/scripts/lib/brand-pairs.mjs'
const skill=fileURLToPath(new URL('../skills/taste-skill/',import.meta.url))
const run=(script,...args)=>spawnSync(process.execPath,[join(skill,'scripts',script+'.mjs'),...args],{encoding:'utf8',timeout:30000,windowsHide:true})
const two=(query,expected)=>assert.equal(find(query)[0]?.code,expected,query)
assert.equal(entries.length,617)
for(const [kind,count] of Object.entries({component:501,layout:16,text:100})) {
  const list=find('',{type:kind,limit:entries.length})
  assert.equal(list.length,count)
  assert(list.every(row=>row.type===kind))
}
assert.equal(new Set(entries.map(row=>row.code)).size,entries.length)
assert.equal(new Set(entries.map(row=>row.id)).size,entries.length)
assert.equal(sources().flatMap(r=>r.codes).length,entries.length)
for(const row of entries){
  assert(row.observation&&row.adaptation&&row.site,row.code)
  assert(new URL(row.source).protocol==='https:',row.code)
  assert(['Official site','Awwwards','Mobbin'].includes(row.sourceLabel))
  if(row.sourceLabel==='Awwwards') {
    assert.match(row.award,/^Site of the Day · /)
    assert.equal(new URL(row.source).hostname,'www.awwwards.com')
  }
  assert(Object.hasOwn(groups,row.group),row.code)
  assert.equal(entry(row.id),row)
  assert.equal(entry(row.code),row)
  assert(inspect(row.code).guide.endsWith('.md'))
}
assert.deepEqual(find('',{preferred:true}).map(t=>t.code).sort(),['C24','M04','M08','N27','N28','N32','N46'])
for(const [term,code] of Object.entries({'Tastatur':'N46','icon matrix':'N28','spirale foto':'N27','eisdiele':'V001',v1:'V001',v2:'V002',r196:'R196',n28:'N28'})) two(term,code)
assert.equal(find('focus',{type:'text'})[0]?.code,'T001')
assert(find('Hintergrund',{limit:4}).every(row=>row.group==='field'))
assert.equal(find('xyzabsolutelymissing').length,0)
assert.equal(find('N28',{type:'layout'}).length,0)
assert.throws(()=>find('',{group:'constructor'}))
assert.throws(()=>find('',{type:'missing'}))
assert.throws(()=>inspect('../secret'))
assert.throws(()=>fromRequest('  '))
assert.throws(()=>fromRequest('x'.repeat(2001)))
const requests=JSON.parse(readFileSync(join(skill,'library','requests.json')))
for(const {candidates} of requests)for(const id of candidates)assert(entry(id),id)
const prompts=[
 ['Mach mir eine Website für eine kleine Eisdiele in Berlin.','place','prepared-food'],
 ['Bau mir eine Website für eine Icon-Bibliothek.','site','icon-library'],
 ['A website for a small ice cream shop','place','prepared-food'],
 ['Create a website for a free open source icon set','site','icon-library'],
 ['Make a portfolio for a documentary photographer','portfolio','photography'],
 ['Design a CRM dashboard for our team','dashboard'],
 ['Eine Website für ein Musikfestival','site','programme'],
 ['Landing page for a dashboard app','software'],
 ['Website für einen Architekten','portfolio'],
 ['Eine Website für ein Hotel','place'],
 ['Website für meinen Podcast','site','audio'],
 ['Product site for new headphones','product'],
 ['Create a small brand site','site'],
 ['Website für einen Friseursalon','place'],
 ['A new portfolio for a small studio','portfolio']
]
for(const [request,kind,route] of prompts){
  const plan=fromRequest(request)
  assert.equal(plan.kind,kind,request)
  if(route)assert.equal(plan.context,route,request)
  assert(!JSON.stringify(plan).includes(request))
}
assert.equal(fromRequest('Portfolio',{kind:'software'}).kind,'software')
assert.equal(reviewPlan({sections:[['demo','What changed?'],['copy','What changed.'],['end','Finish']]}).count,1)
assert.equal(reviewPlan({sections:[['demo','Only this part']]},true).problems.length,0)
assert.throws(()=>localUrl('https://example.com/'))
assert.throws(()=>localUrl('http://127.0.0.1@other.invalid/'))
assert.throws(()=>palettePairs({paper:'#ffffff',ink:'#000000',accent:'#eeeeee',secondary:'#dddddd'}))
const text=(files,key)=>Buffer.from(files.get(key)).toString()
const list=process.argv.includes('--all')?entries:entries.filter(e=>'V001 V002 N28 N30 R047 R190 R196 R225 M04 T001 T023 T043 L01 L05'.split(' ').includes(e.code))
for(const row of list){
  const files=await filesFor(row.code)
  for(const key of ['Component.tsx','preview.html','reference.json','README.md','SKILL.md','LICENSE.txt'])assert(files.has(key),row.code+' '+key)
  const keyName=row.type==='text'?'data-motion':'data-component'
  for(const name of ['Component.tsx','preview.html','LiveTitle.tsx','WaveTitle.tsx','index.html']){
    if(!files.has(name))continue
    const code=text(files,name)
    assert(code.includes(keyName+'="'+row.code+'"'),row.code+' '+name+' lacks a visit marker')
    assert(!code.includes('__CODE__'),row.code+' spare placeholder')
  }
  const blocks=[...text(files,'README.md').matchAll(/\x60{3}tsx\n([\s\S]+?)\x60{3}/g)].map(m=>m[1])
  assert.equal(blocks.length,row.type==='text'?1:2,row.code+' copied TSX examples')
  assert.match(blocks[0],/export default function Page\(\)/,row.code)
  assert.doesNotMatch(blocks[0],/\bexample\b|\boptions\b/,row.code+' cannot read client values from server')
  if(row.type!=='text'){
    assert.match(blocks[1],/^'use client'\n/,row.code+' typed customization boundary')
    assert.match(blocks[1],/const options: Options = \{ \.\.\.example \}/,row.code)
  }
  assert.equal(JSON.parse(text(files,'reference.json')).code,row.code)
  assert(!text(files,'SKILL.md').includes('node studio/brand.mjs'))
  if(row.type!=='text'){
    const dir='designs/'+row.id+'/'
    for(const key of ['index.html','example.ts','example.json','credits.json',dir+'index.mjs',dir+'index.d.mts'])assert(files.has(key),row.code+' '+key)
    const media=JSON.parse(text(files,'credits.json'))
    for(const c of media)assert(files.has(c.file),row.code+' '+c.file)
    assert.equal(row.media,media.length)
  }else{
    for(const key of ['replay.mjs','replay.d.mts','settings.json'])assert(files.has(key),key)
    if(JSON.parse(text(files,'settings.json')).imageSource)assert(files.has('PHOTO.txt'))
  }
}
const literal='Text <script>title</script>'
const sign=await filesFor('T052',{phrase:'KÖLN'})
assert.match(text(sign,'replay.d.mts'),/stopCentered\?: boolean/)
assert.match(text(sign,'replay.mjs'),/s\.stopCentered/)
assert.match(text(sign,'SKILL.md'),/stopCentered: true/)
assert.match(inspect('T052').customize,/stopCentered/)
const example=await filesFor('T001',{phrase:literal})
assert.equal(JSON.parse(text(example,'settings.json')).text,literal)
assert(!text(example,'preview.html').includes(literal))
await assert.rejects(filesFor('R196',{phrase:'x'}))
await assert.rejects(filesFor('../../file'))
assert.equal(run('request','--file',fileURLToPath(new URL('./fixtures/briefs/icons/request.txt',import.meta.url)),'--json').status,0)
for(const script of ['parts','request','depth','sequence','arrival','compose']) assert.equal(run(script,'--help').status,0,script)
const tmp=mkdtempSync(join(tmpdir(),'taste-catalog-'))
function clean(dir) {
  for(const file of readdirSync(dir,{withFileTypes:true})){
    const dest=join(dir,file.name)
    if(file.isDirectory()&&!file.isSymbolicLink())clean(dest)
    else unlinkSync(dest)
  }
  rmdirSync(dir)
}
try{
  const path=join(tmp,'fresh')
  const args=['--take','N28','--out',path]
  const made=run('parts',...args)
  assert.equal(made.status,0,made.stderr)
  const before=readFileSync(join(path,'example.ts'))
  assert.notEqual(run('parts',...args).status,0)
  assert.deepEqual(readFileSync(join(path,'example.ts')),before)
}finally{clean(tmp)}
console.log('ok - '+entries.length+' source records, '+list.length+' exports, '+prompts.length+' short requests, private output and browser guards')
