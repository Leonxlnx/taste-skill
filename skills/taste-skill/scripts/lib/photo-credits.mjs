// Read only the sidecars next to the page's local photographs. The two
// bundled tools use a list (material.mjs) and {photos:[...]} (photos.mjs).
import fs from 'node:fs'
import path from 'node:path'
import {visibleMarkup} from './source-markup.mjs'

const clean=s=>typeof s==='string'?s.replace(/\p{C}/gu,' ').trim().slice(0,512):''
const list=x=>Array.isArray(x)?x:[]
const names=s=>(Array.isArray(s)?s:clean(s).split(/[,;]/)).map(clean).filter(Boolean)
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/\s+/g,' ')

export function sourceName(value){
  let raw=clean(value).split(/[?#]/)[0].split('/').pop()
  try{raw=decodeURIComponent(raw)}catch{return ''}
  return clean(raw).replace(/^File:/i,'').replace(/\.(jpe?g|png|webp|tiff?|avif)$/i,'')
}
export function photoRecords(data){
  const rows=Array.isArray(data)?data:list(data?.photos??data?.credits)
  const byFile=new Map()
  for(const entry of rows){
    if(!entry||typeof entry!=='object'||entry.trademark)continue
    const key=clean(entry.file)
    const files=[key,...list(entry.files)].filter(file=>typeof file==='string'&&
      /^[^/\\:\p{C}]+\.(?:avif|gif|jpe?g|webp|png|tiff?)$/iu.test(file))
    if(!files.length)continue
    const row={file:files[0],id:clean(entry.id),page:clean(entry.page),source:clean(entry.source),
      title:clean(entry.title),alt:clean(entry.alt),places:names(entry.where)}
    for(const file of files)byFile.set(file,row)
  }
  return byFile
}

// An independent place label is stronger evidence than a word in a title.
// Never infer a city from the photographer's name or the alt on the page.
export function checkPlace(record,claim){
  const requested=names(claim).map(normalize)
  if(!requested.length)return 'unscoped'
  if(!record?.places.length)return 'unknown'
  const locations=record.places.map(normalize)
  return requested.every(name=>locations.includes(name))?'listed':'review'
}

function local(raw){
  const pathOnly=raw?.trim().split(/[?#]/)[0]
  if(!pathOnly||pathOnly.length>2048)return
  let src
  try{src=decodeURIComponent(pathOnly)}catch{return}
  if(/[:\\\p{C}]/u.test(src)||src.startsWith('//')||src.split('/').includes('..'))return
  const file=path.posix.normalize(src.replace(/^\//,''))
  if(/\.(?:avif|gif|jpe?g|webp|png|tiff?)$/i.test(file))return file
}
function filesInSet(value){
  const files=[]
  // Read a URL up to whitespace before skipping its width or density.
  // Keep commas inside a URL, including inline image data.
  let cursor=0
  while(cursor<value.length){
    while(cursor<value.length&&/[\s,]/.test(value[cursor]))cursor++
    const start=cursor
    while(cursor<value.length&&!/\s/.test(value[cursor]))cursor++
    const token=value.slice(start,cursor)
    const file=token.length<=2048?local(token.replace(/,+$/,'')):undefined
    if(file)files.push(file)
    if(!token.endsWith(',')){
      const separator=value.indexOf(',',cursor)
      if(separator<0)break
      cursor=separator+1
    }
  }
  return files
}
function readFolder(root,dir){
  try{
    const file=fs.realpathSync(path.join(root,dir,'credits.json'))
    const rel=path.relative(root,file)
    if(path.isAbsolute(rel)||rel==='..'||rel.startsWith('..'+path.sep))return
    const stat=fs.statSync(file)
    if(!stat.isFile()||stat.size>4194304)return
    return photoRecords(JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')))
  }catch{return}
}

// A picture's narrow sources inherit the place on the fallback image.
export function localPhotographs(html,pageDir){
  const images=[],folders=new Map()
  let root
  try{root=fs.realpathSync(pageDir)}catch{return images}
  let picture=null
  for(const m of html.matchAll(/<(\/?picture|img|source)(?=[\s/>])((?:[^>"']|"[^"]*"|'[^']*')*)>/gi)){
    const kind=m[1].toLowerCase()
    if(kind==='picture'){picture=[];continue}
    if(kind==='/picture'){picture=null;continue}
    if(kind==='source'&&!picture)continue
    const attrs=new Map()
    for(const a of m[2].matchAll(/\s([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+))/g))
      attrs.set(a[1].toLowerCase(),a[2]??a[3]??a[4])
    const variants=filesInSet(attrs.get('srcset')||'')
    if(kind==='source'){picture.push(...variants);continue}
    const claim=clean(attrs.get('data-photo-place'))
    const group=new Set([local(attrs.get('src')),...variants,...(picture||[])])
    if(picture)picture=[]
    for(const src of group){
      if(!src)continue
      const dir=path.posix.dirname(src)
      if(!folders.has(dir))folders.set(dir,readFolder(root,dir))
      images.push({src,at:m.index,claim,record:folders.get(dir)?.get(path.posix.basename(src))})
    }
  }
  return images
}

// Report positions rather than copying the page, file names or metadata.
// Use a rendered HTML snapshot in the site's folder for a client-rendered app.
export function checkPictures(html,root,place=''){
  const images=localPhotographs(visibleMarkup(html),root)
  const records=new Set()
  const notes=[],seen=new Map()
  function note(record,at,reason){
    const prior=seen.get(record)
    if(prior?.reason===reason){
      prior.also=(prior.also||0)+1
      return
    }
    const issue={at,reason}
    notes.push(issue)
    seen.set(record,issue)
  }
  let listed=0, matched=0
  images.forEach(({record,claim},i)=>{
    const at=i+1
    if(!record){
      notes.push({at,reason:'no-credit'})
      return
    }
    records.add(record)
    matched++
    // A site-wide check must still examine the frame if its own claim differs.
    const expected=[...new Set([clean(place),claim])].filter(Boolean)
    if(!expected.length)return
    const checks=expected.map(x=>checkPlace(record,x))
    if(checks.includes('review'))note(record,at,'place-not-listed')
    else if(checks.includes('unknown'))note(record,at,'place-unknown')
    else if(checks.includes('listed'))listed++
  })
  return {candidates:images.length,matched,records:records.size,listed,notes}
}
