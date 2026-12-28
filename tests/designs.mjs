// node tests/designs.mjs
// Use only the installed files and fresh temporary directories.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,readFileSync,readdirSync,statSync,rmSync,writeFileSync,mkdirSync,existsSync,symlinkSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve,dirname} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {readDesigns} from '../skills/taste-skill/assets/designs/library.mjs'
import {findDesigns,describeDesign,kinds,roles} from '../skills/taste-skill/assets/designs/rank.mjs'
import {pairFor} from '../skills/taste-skill/assets/designs/play.mjs'
import {openGallery} from '../skills/taste-skill/assets/designs/serve.mjs'

const kit=fileURLToPath(new URL('../skills/taste-skill/',import.meta.url))
const base=join(kit,'assets','designs')
const cli=join(kit,'scripts','designs.mjs')
const {items,media,priority}=readDesigns()
const named=new Map(items.map(item=>[item.id,item]))
const read=file=>readFileSync(file,'utf8')
assert.equal(named.size,items.length,'IDs are unique')
assert(priority.every(id=>named.has(id)))
for(const kind of kinds)assert(items.some(row=>row.kind===kind))
for(const row of items) {
  const {id,kind,url,still,parts}=row
  assert.match(id,/^[a-z][a-z0-9-]+$/)
  assert(kinds.includes(kind),id)
  assert(row.title&&row.use&&row.interaction&&row.tags.length&&row.ratio>0,id)
  assert.equal(url,(kind==='layout'?'layouts/':'pieces/')+row.family+'/'+id+'.mjs')
  assert.match(row.family,/^[a-z][a-z0-9-]+$/)
  assert.equal(still,'stills/'+id+'.webp')
  assert(statSync(join(base,still)).size>200,id+' cover')
  assert.equal(readFileSync(join(base,still)).toString('ascii',8,12),'WEBP')
  const mod=await import(pathToFileURL(join(base,url)))
  for(const [k,v] of Object.entries(mod.meta))assert.deepEqual(row[k],JSON.parse(JSON.stringify(v)),id+' '+k)
  assert.equal(typeof mod.mount,'function',id)
  if(kind==='layout'){
    assert(row.brand&&roles.includes(row.role)&&parts.length,id+' context')
    for(const key of parts)assert(named.has(key)&&named.get(key).kind!=='layout',id+' dependency '+key)
    const referenced=Array.from(read(join(base,url)).matchAll(/api\.(?:part|transition)\(\s*['"]([a-z0-9-]+)['"]/g),m=>m[1])
    assert(referenced.every(k=>parts.includes(k)),id+' undeclared part')
  }else if(kind==='text')assert.equal(typeof row.defaults.text,'string',id)
  else if(kind==='transition')assert(pairFor(row).length===2&&pairFor(row).every(v=>Object.hasOwn(media,v)),id)
  for(const [,name] of JSON.stringify(row.defaults).matchAll(/"(@[a-z0-9-]+\/\d+)"/g))assert(Object.hasOwn(media,name),id+' media '+name)
}
for(const [alias,path] of Object.entries(media)){
  assert.match(alias,/^@[a-z-]+\/\d+$/)
  assert.match(path,/^\.\/media\/[a-z-]+\/\d+\.(?:webp|svg|jpg)$/)
  assert(statSync(resolve(base,path)).isFile())
  assert(read(join(dirname(resolve(base,path)),'credits.md')).includes('https://'),path)
}
assert.deepEqual(findDesigns(items,{find:'qzxwvabcxyz'}),[])
assert.equal(findDesigns(items,{find:'radial-proofbook'})[0]?.id,'radial-proofbook')
assert(findDesigns(items,{find:'3D photo carousel',kind:'layout',priority}).some(m=>m.id==='half-turn'))
assert(findDesigns(items,{find:'Bild Karussell',kind:'component',priority}).some(m=>m.id==='radial-proofbook'))
assert(describeDesign(items,'radial-proofbook').layouts.some(m=>m.id==='half-turn'))
assert.throws(()=>describeDesign(items,'../example'))
assert.throws(()=>findDesigns(items,{kind:'button'}))
assert.throws(()=>findDesigns(items,{limit:NaN}))

const scratch=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-designs-'))
function run(args,ok=true) {
  const p=spawnSync(process.execPath,[cli,...args],{cwd:scratch,encoding:'utf8',timeout:150000,windowsHide:true})
  if(p.error)throw p.error
  assert.equal(p.status,ok?0:1,JSON.stringify(args)+' '+p.stderr)
  return p.stdout.trim()
}
try {
  assert.match(run(['--help']),/--take/)
  const shortlist=JSON.parse(run(['--find','fold type','--kind','text','--limit','3','--json']))
  assert(shortlist.length&&shortlist.length<=3&&shortlist.every(m=>m.kind==='text'&&!m.defaults))
  assert.equal(JSON.parse(run(['--show','half-turn','--json'])).dependencies[0].id,'radial-proofbook')
  for(const args of [['--list','--show','abc'],['--list','--kind','wat'],['--take','../a'],['--find',' x ','--limit','0'],['--gallery','--port','99999'],['--find',''],['--take','half-turn','--preset','missing.txt']])run(args,false)
  assert.deepEqual(readdirSync(scratch),[],'No writes on search or errors')
  const images=join(scratch,'pictures')
  mkdirSync(images)
  const contents=readFileSync(join(base,media['@art/1']))
  writeFileSync(join(images,'one.webp'),contents)
  const target=join(scratch,'my prints')
  const preset=join(scratch,'print.json')
  writeFileSync(preset,JSON.stringify({id:'half-turn',props:{paper:'#feefa3'},overrides:{'radial-proofbook':{duration:860}}}))
  const args=['--take','half-turn','--images','pictures','--preset','print.json','--to','my prints','--json']
  const result=JSON.parse(run(args))
  assert.deepEqual(result.parts,['radial-proofbook'])
  const manifest=readdirSync(target)
  for(const k of ['LICENSE','Design.tsx','preview.html','index.html','index.mjs','index.d.mts','runtime.mjs','half-turn.mjs','radial-proofbook.mjs','README.md'])assert(manifest.includes(k),k)
  const first=read(join(target,'preview.html'))
  assert(first.includes('data:text/javascript;base64,')&&!first.includes("from './index.mjs'"))
  assert(!manifest.includes('folio-concertina.mjs'))
  assert.deepEqual(readdirSync(join(target,'media')),['input-0.webp'])
  assert.deepEqual(readFileSync(join(target,'media','input-0.webp')),contents)
  const entry=await import(pathToFileURL(join(target,'index.mjs')))
  assert.equal(entry.defaults.paper,'#feefa3')
  assert.equal(typeof entry.mountDesign,'function')
  run(args,false)
  assert.equal(read(join(target,'preview.html')),first)
  const from=join(scratch,'other')
  mkdirSync(from)
  symlinkSync(from,join(scratch,'linked'),process.platform==='win32'?'junction':'dir')
  run(['--take','half-turn','--to','linked/out'],false)
  assert.deepEqual(readdirSync(from),[])
  const second=JSON.parse(run(['--take','sprout-spectrum','--json']))
  assert(read(join(second.folder,'Design.tsx')).includes('slot="to"'))
  assert(!read(join(second.folder,'Design.tsx')).includes('\\n  to:'))
  const third=JSON.parse(run(['--take','folio-concertina','--json']))
  assert.equal(third.images,0)
  assert(!existsSync(join(third.folder,'media')))
  for(const folder of [target,second.folder,third.folder]){
    const css=join(folder,'fonts.css')
    if(existsSync(css))for(const [,font] of read(css).matchAll(/url\(["']?(?:\.\/)?([^"')]+\.woff2)/g)){
      assert(statSync(join(folder,font)).size>0)
      assert(statSync(join(folder,dirname(font),'OFL.txt')).size>0)
    }
  }
}finally{rmSync(scratch,{recursive:true,force:true})}

const server=await openGallery(base)
const url='http://127.0.0.1:'+server.address().port
try{
  const catalog=await fetch(url+'/catalog.json')
  assert.equal((await catalog.json()).items.length,items.length)
  assert.equal((await fetch(url+'/')).status,200)
  assert.equal((await fetch(url+'/scripts/designs.mjs')).status,404)
  assert.equal((await fetch(url+'/catalog.json',{method:'POST'})).status,405)
  assert.equal((await fetch(url+'/'+named.get('radial-proofbook').url)).status,200)
  assert.equal((await fetch(url+'/'+named.get('half-turn').still)).status,200)
}finally{server.closeAllConnections();server.close()}
console.log('Catalog, artwork, discovery, four kinds, typed extraction and gallery OK')
