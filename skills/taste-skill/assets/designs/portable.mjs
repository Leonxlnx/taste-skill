// Export the same sources for an ordinary browser and a typed React client.
// Trusted source folders only. User content stays data, separate from module names.
import fs from 'node:fs'
import {checkChapter,photoEdits,editedImages,printEdits,imageTitle,isImageList} from './content.mjs'
import {identity,fitIdentity} from './identity.mjs'
import {join,dirname,extname,resolve,basename,relative,isAbsolute} from 'node:path'
import {imageTypes,visitAliases,albumMedia,facePlan,addEntry,addPreview,seriesLayouts,addSeries,finishSeries} from './assemble.mjs'

const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'').replaceAll('\r\n','\n')
const allow=/^[a-z][a-z0-9-]+$/
const fail=m=>{throw new Error(m)}
function checked(base,rel,limit=22000000) {
  const parent=fs.realpathSync(base)
  const target=resolve(parent,rel)
  const child=relative(parent,target)
  if(child==='..'||child.startsWith('..\\')||child.startsWith('../')||isAbsolute(child))fail('Expected a file inside the source folder')
  let file=parent
  for(const seg of child.split(/[\\/]/)){
    file=join(file,seg)
    const stat=fs.lstatSync(file,{throwIfNoEntry:false})
    if(!stat||stat.isSymbolicLink())fail('Missing or linked file '+rel)
  }
  const stat=fs.statSync(file)
  if(!stat.isFile()||stat.size>limit)fail('Expected one regular file of suitable size for '+rel)
  return file
}
function parsePresets(path,id,rows,source) {
  if(!path)return {chapters:{}}
  if(extname(path).toLowerCase()!=='.json')fail('A saved preset must be JSON')
  const file=checked(dirname(resolve(path)),basename(path),2097152)
  const preset=JSON.parse(read(file),(key,v)=>{
    if(['constructor','prototype','__proto__'].includes(key))fail('Unsupported preset key')
    if(typeof v==='number'&&!Number.isFinite(v))fail('Enter finite numbers')
    return v
  })
  const record=v=>v!=null&&typeof v==='object'&&!Array.isArray(v)
  const check=(item,key)=>{
    const row=rows.find(m=>m.id===key)
    if(!row)fail('Unknown chapter in preset: '+key)
    return editedImages(checkChapter(item,row,source),row)
  }
  if(!record(preset))fail('Expected one preset or a series')
  if(!Object.hasOwn(preset,'chapters')&&!Object.hasOwn(preset,'works'))return {chapters:{[id]:check(preset,id)}}
  if(rows.length<2||preset.brand!==rows[0].brand)fail('Use --series for a matching collection')
  for(const key of Object.keys(preset)){
    if(!['brand','order','chapters','works'].includes(key))fail('Unknown collection field: '+key)
  }
  if(preset.chapters!==undefined&&!record(preset.chapters))fail('Expected a chapters object')
  const chapters={}
  const shared=preset.works===undefined?{}:printEdits(preset.works,rows,source)
  for(const [key,props] of Object.entries(shared))chapters[key]=check({id:key,props},key)
  for(const [key,item] of Object.entries(preset.chapters||{})){
    const value=check(item,key)
    if(shared[key])value.props={...shared[key],...value.props}
    chapters[key]=checkChapter(value,rows.find(r=>r.id===key),source)
  }
  return {chapters,order:preset.order}
}

// Sort filenames once. A repeated catalog photo uses the same replacement
// in every chapter and child. An explicit local file in a preset takes priority.
function folderImages(folder){
  if(!folder)return []
  const list=fs.readdirSync(resolve(folder),{withFileTypes:true})
    .filter(f=>f.isFile()&&/\.(?:png|avif|webp|jpe?g)$/i.test(f.name))
    .map(f=>f.name).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))
  if(!list.length)fail('The image folder is empty')
  return list
}
function assignFolder(rows,presets,aliases,choices,source){
  if(!choices.length)return
  const refs=choices.map((_,i)=>'@input/'+i)
  const positions=new Map([...aliases].map((src,i)=>[src,refs[i%choices.length]]))
  const label=src=>src?.startsWith('@input/')?choices[Number(src.slice(7))]:src?.startsWith('./media/')?src:''
  const album=rows[0].brand==='Half Turn'
    ? printEdits(choices.slice(0,36).map((file,i)=>({
        id:'print-'+(i+1),image:refs[i],title:imageTitle(file)||'Print '+(i+1)
      })),rows,{media:Object.fromEntries(refs.map(v=>[v,true]))})
    : null
  const swap=(row,props,child=false)=>{
    const defaults=row.defaults
    const patch={}
    for(const key of ['images','pairs']){
      // A child with a timing or colour override still inherits the images
      // its parent passed at mount. Do not mask them with the child defaults.
      if(child&&!props[key])continue
      if(!Array.isArray(defaults[key])||!isImageList(key,defaults[key]))continue
      const old=defaults[key]
      const next=(props[key]||old).map(src=>positions.get(src)||src)
      Object.assign(patch,photoEdits(row,{...props,...patch},old,next,label,key))
      patch[key]=next
    }
    return {...props,...patch}
  }
  for(const row of rows){
    const value=presets[row.id]
    value.props=album&&!value.props.images?{...album[row.id],...value.props}:swap(row,value.props)
    for(const [id,p] of Object.entries(value.overrides)){
      const child=source.items.find(r=>r.id===id)
      value.overrides[id]=swap(child,p,true)
    }
  }
}
function addMedia(files,assetMap,base,source,presets,presetFile,userFolder,choices) {
  const paths=Object.create(null),notices=new Set()
  const privateRoot=presetFile?dirname(resolve(presetFile)):null
  function userImage(src){
    if(!privateRoot||typeof src!=='string'||!src.startsWith('./media/'))return
    const name=src.slice(8)
    if(!name||name.includes('/')||name.includes('\\')||name.includes(':')||name.startsWith('.')||name.endsWith(' '))fail('Use one local media filename')
    const suffix=extname(name).toLowerCase()
    if(!['.jpg','.jpeg','.png','.avif','.webp'].includes(suffix))fail('Use PNG, JPEG, AVIF or WebP for replacement images')
    const file=checked(privateRoot,src)
    const rel='media/custom-'+files.size+suffix
    if(!paths[src]){
      paths[src]=rel
      files.set(rel,fs.readFileSync(file))
    }
  }
  for(const preset of Object.values(presets))for(const p of [preset.props,...Object.values(preset.overrides||{}),{images:preset.pair}]) {
    for(const list of [p?.images,p?.pairs])if(Array.isArray(list))for(const src of list)userImage(src)
  }
  let i=0
  for(const alias of assetMap){
    const set=alias.slice(1).split('/')[0]
    let name,file
    if(choices.length){
      const n=alias.startsWith('@input/')?Number(alias.slice(7)):i++%choices.length
      const f=choices[n]
      if(!f)fail('Missing replacement for '+alias)
      file=checked(resolve(userFolder),f)
      name='media/input-'+n+extname(f).toLowerCase()
    }else{
      const meta=source.media[alias]
      if(!meta)fail('Supply local photos with --images for '+alias)
      const target=typeof meta==='string'?meta:meta.path
      const root=typeof meta==='object'&&meta.base?meta.base:base
      file=checked(root,target)
      name='media/'+set+'-'+alias.split('/')[1]+extname(file).toLowerCase()
      if(!imageTypes[extname(name)])fail('Unsupported image for '+alias)
      const credits=join(base,'media',set,'credits.md')
      if(fs.existsSync(credits))files.set('credits/'+set+'.md',read(checked(base,relative(base,credits))))
      if(typeof meta==='object'&&meta.notice)notices.add(meta.notice)
    }
    paths[alias]=name
    if(!files.has(name))files.set(name,fs.readFileSync(file))
  }
  if(notices.size)files.set('credits/media.md',[...notices].join('\n\n')+'\n')
  return paths
}
export function generate({source,base,id,target,presetFile,brand,images,series,chapters,pairFor,writeNew,lockDir,license}) {
  if(!allow.test(id||''))fail('Choose a listed design ID')
  const m=source.items.find(r=>r.id===id)
  if(!m)fail('Unknown design '+id)
  const full=series?seriesLayouts(source,m,series):[m]
  const out=resolve(target||(series?id+'-series':id))
  if(fs.existsSync(out))fail('Choose a new folder. Nothing was overwritten.')
  const {chapters:choices,order}=parsePresets(presetFile,id,full,source)
  if(chapters!==undefined&&!series)fail('Choose a series for chapter selection')
  const selection=chapters===undefined?order:chapters
  const rows=series?seriesLayouts(source,m,series,selection):full
  const presets=Object.fromEntries(rows.map(row=>[row.id,{id:row.id,props:{},overrides:{},...choices[row.id]}]))
  const preset=presets[id]
  if(brand){
    if(extname(brand).toLowerCase()!=='.json')fail('A saved palette must be JSON')
    const file=checked(dirname(resolve(brand)),basename(brand),2097152)
    const shared=identity(JSON.parse(read(file)))
    let applied=false
    for(const row of rows){
      const style=fitIdentity(row.defaults,shared)
      if(!Object.keys(style).length)continue
      const item=presets[row.id]
      item.props={...style,...item.props}
      applied=true
    }
    if(!applied)fail('No matching colour, name or type settings for '+id)
  }
  const parts=[...new Set(rows.flatMap(r=>r.parts||[]))].map(k=>source.items.find(item=>item.id===k)||fail('Missing part '+k))
  const files=new Map()
  files.set('runtime.mjs',read(checked(base,'runtime.mjs')))
  files.set('scroll.mjs',read(checked(base,'scroll.mjs')))
  if(series&&rows.some(r=>r.id==='half-turn'))files.set('edition.mjs',read(checked(base,'edition.mjs')))
  const aliases=new Set()
  for(const item of [...rows,...parts]){
    if(!allow.test(item.id))fail('Invalid module name')
    const code=read(checked(base,item.url,220000))
    files.set(item.id+'.mjs',code)
    visitAliases(item.defaults,aliases)
    for(const [alias] of code.matchAll(/@[a-z0-9-]+\/\d+\b/g))aliases.add(alias)
  }
  const pair=m.kind==='transition'?(preset.pair||pairFor(m)):[]
  if(m.kind==='transition'&&(!Array.isArray(pair)||pair.length!==2||pair.some(key=>typeof key!=='string')))fail('A transition needs two local images')
  if(preset.words&&(!Array.isArray(preset.words)||preset.words.length!==2||preset.words.some(w=>typeof w!=='string')))fail('Expected two transition labels')
  visitAliases(pair,aliases)
  visitAliases(presets,aliases)
  const replacements=folderImages(images)
  assignFolder(rows,presets,aliases,replacements,source)
  if(replacements.length)visitAliases(presets,aliases)
  albumMedia(rows,presets,aliases)
  const paths=addMedia(files,aliases,base,source,presets,presetFile,images,replacements)
  if(series)addSeries(files,rows,parts,presets,paths)
  else addEntry(files,m,parts,preset,paths)
  const fonts=join(base,'fonts')
  if(fs.existsSync(join(fonts,'fonts.css'))){
    for(const path of facePlan(read(checked(fonts,'fonts.css')),files)){
      const file=checked(fonts,path)
      files.set('fonts/'+path,path.endsWith('.txt')?read(file):fs.readFileSync(file))
    }
  }
  if(series)finishSeries(files,rows,license)
  else addPreview(files,m,preset,pair,paths,license)
  // Reserve only after resolving and validating every input.
  if(lockDir)lockDir(out)
  for(const [name,data] of files)writeNew(join(out,name),data)
  return {id:m.id,folder:out,files:files.size,entry:'index.mjs',html:'index.html',preview:'preview.html',react:series?'Series.tsx':'Design.tsx',settings:'settings.json',...(series?{brand:m.brand,chapters:rows.map(r=>r.id)}:{}),parts:parts.map(p=>p.id),images:Object.keys(paths).length}
}
