// Only the selected example, dependencies and locally chosen media enter this package.
// Uploaded photos are read as File objects. There are no requests to external hosts.
import {visitAliases,albumMedia,facePlan,addEntry,addPreview,seriesLayouts,addSeries,finishSeries} from './assemble.mjs'
import {makeZip} from './archive.mjs'
import {pairFor} from './play.mjs'
const idPattern=/^[a-z][a-z0-9-]*$/
const imageURL=/^\.?\/?media\/([a-z][\w-]*)\/([0-9]{1,3})\.(webp|svg|jpe?g|png|avif)$/
const moduleURL=/^(?:pieces|incoming|layouts)\/[a-z][\w-]*\/[a-z][\w-]*\.mjs$/
async function local(path,binary=false){
  if(!/^[\w.-]+(?:\/[\w.-]+)*$/.test(path)||path.includes('..'))throw Error('Expected an internal file')
  const res=await window.fetch(new URL('./'+path,import.meta.url),{mode:'same-origin',credentials:'omit',redirect:'error'})
  if(!res.ok)throw Error('Could not read '+path)
  return binary?new Uint8Array(await res.arrayBuffer()):(await res.text()).replaceAll('\r\n','\n')
}
export async function projectZip({source,m,preset,uploads,series,configs,chapters}){
  if(!idPattern.test(m.id)||!source.byId.has(m.id))throw Error('Invalid selection')
  const files=new Map(),aliases=new Set()
  const rows=series?seriesLayouts(source,m,series,chapters):[m]
  const parts=[...new Set(rows.flatMap(r=>r.parts||[]))].map(id=>source.byId.get(id))
  const active=series?configs:preset
  const pathMap=Object.create(null)
  const pair=m.kind==='transition'?(preset.pair||pairFor(m)):[]
  const modules=await Promise.all([...rows,...parts].map(item=>{
    if(!item||!moduleURL.test(item.url)||!idPattern.test(item.id))throw Error('Missing component')
    return local(item.url)
  }))
  files.set('runtime.mjs',await local('runtime.mjs'))
  files.set('scroll.mjs',await local('scroll.mjs'))
  if(series&&rows.some(r=>r.id==='half-turn'))files.set('edition.mjs',await local('edition.mjs'))
  for(const [i,item] of [...rows,...parts].entries()){
    const data=modules[i]
    files.set(item.id+'.mjs',data)
    visitAliases(item.defaults,aliases)
    for(const [alias] of data.matchAll(/@[a-z0-9-]+\/\d+\b/g))aliases.add(alias)
  }
  visitAliases(pair,aliases)
  visitAliases(active,aliases)
  albumMedia(rows,series?configs:{[m.id]:preset},aliases)
  const notices=new Set(),pending=[]
  for(const alias of aliases){
    const src=source.media[alias],match=imageURL.exec(src)
    if(!match)throw Error('Missing local media '+alias)
    const [,set,num,ext]=match
    const name='media/'+set+'-'+num+'.'+ext
    pathMap[alias]=name
    notices.add(set)
    pending.push([name,src.replace(/^\.?\//,''),true])
  }
  for(const set of notices)pending.push(['credits/'+set+'.md','media/'+set+'/credits.md',false])
  let index=0,bytes=0
  for(const [key,file] of uploads){
    const ext=({ 'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/avif':'avif' })[file.type]
    if(!ext||file.size>2e7||(bytes+=file.size)>64e6)throw Error('Use up to 64 MB of local images per example')
    const name='media/photo-'+(++index)+'.'+ext
    files.set(name,new Uint8Array(await file.arrayBuffer()))
    pathMap[key]=name
  }
  const content=await Promise.all(pending.map(([,src,binary])=>local(src,binary)))
  pending.forEach(([name],i)=>files.set(name,content[i]))
  if(series)addSeries(files,rows,parts,configs,pathMap)
  else addEntry(files,m,parts,preset,pathMap)
  const faces=[...facePlan(await local('fonts/fonts.css'),files)]
  const data=await Promise.all(faces.map(name=>local('fonts/'+name,name.endsWith('.woff2'))))
  faces.forEach((name,i)=>files.set('fonts/'+name,data[i]))
  const license=await local('LICENSE')
  if(series)finishSeries(files,rows,license)
  else addPreview(files,m,preset,pair,pathMap,license)
  return makeZip(series?m.id+'-series':m.id,files)
}
