// Content rules shared between the gallery and the file exporter.
// A project path in an error refers to the same field in settings.json.
import {identity} from './identity.mjs'
import {photoEdits,imageTitle} from './captions.mjs'
export {photoEdits,imageTitle}

const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
const hex=/^#[\da-f]{6}$/i
const file=/^\.\/media\/[^.\\/:][^\\/:]*\.(?:jpe?g|png|webp|avif)$/i
const fail=(key,reason)=>{throw TypeError(key+' — '+reason)}
const only=(value,allowed,path)=>{
  if(!record(value))fail(path,'expected an object')
  for(const key of Object.keys(value)){
    if(!allowed.includes(key)||['prototype','constructor','__proto__'].includes(key))fail(path+'.'+key,'unknown field')
  }
}
function image(value,path,source){
  if(typeof value!=='string'||(!file.test(value)&&!Object.hasOwn(source.media,value)))fail(path,'use a catalog image or ./media/photo.jpg')
}
export const isImageList=(key,base)=>key==='images'||key==='pairs'&&Array.isArray(base)&&base.every(v=>typeof v==='string'&&/^@[\w-]+\/\d+$/.test(v))

function validate(value,base,path,key,source){
  if(Array.isArray(base)){
    if(!Array.isArray(value)||value.length>1000||base.length&&!value.length)fail(path,'expected a list with entries')
    for(const [i,item] of value.entries()){
      const at=path+'['+i+']'
      if(isImageList(key,base))image(item,at,source)
      else if(base.length)validate(item,base[i%base.length],at,key,source)
    }
  }else if(record(base)){
    only(value,Object.keys(base),path)
    for(const [k,v] of Object.entries(value))validate(v,base[k],path+'.'+k,k,source)
  }else if(base===null?value!==null:typeof value!==typeof base||value===null||typeof value==='object'){
    fail(path,'expected '+(base===null?'null':typeof base))
  }else if(typeof value==='number'){
    if(!Number.isFinite(value))fail(path,'expected a finite number')
    if(key==='duration'){
      if(value<100||value>Math.max(base,30000))fail(path,'duration must be in milliseconds, between 100 and 30000')
    }else if(Math.abs(value)>Math.max(Math.abs(base)*4,100))fail(path,'outside the editor range')
    if(['focusX','focusY','focusYs'].includes(key)){
      const range=base>1?100:1
      if(value<0||value>range)fail(path,'focus must be in the range 0 to '+range)
    }
  }else if(typeof value==='string'){
    if(key==='font'||key==='brandName'){
      try{identity({[key]:value})}catch(e){fail(path,e.message)}
    }
    if(hex.test(base)&&!hex.test(value))fail(path,'expected #RRGGBB')
    if(value.length>50000||/(?:url|expression)\s*\(|@import|<\s*\/?script\b/i.test(value))fail(path,'use plain text')
  }
}

export function checkChapter(item,row,source){
  const at=row.id
  only(item,['id','props','overrides',...(row.kind==='transition'?['pair','words']:[])],at)
  if(item.id!==at)fail(at+'.id','wrong design ID')
  if(item.props!==undefined)validate(item.props,row.defaults,at+'.props','',source)
  if(item.overrides!==undefined){
    only(item.overrides,row.parts||[],at+'.overrides')
    for(const [id,part] of Object.entries(item.overrides)){
      const child=source.byId?.get(id)||source.items.find(i=>i.id===id)
      if(!child)fail(at+'.overrides.'+id,'missing child')
      validate(part,child.defaults,at+'.overrides.'+id,'',source)
    }
  }
  if(item.pair!=null){
    if(!Array.isArray(item.pair)||item.pair.length!==2)fail(at+'.pair','use exactly two images')
    item.pair.forEach((v,i)=>image(v,at+'.pair['+i+']',source))
  }
  if(item.words!=null&&(!Array.isArray(item.words)||item.words.length!==2||item.words.some(v=>typeof v!=='string'||v.length>10000)))fail(at+'.words','use exactly two labels')
  if(item.props?.workIds){
    const {workIds,images=row.defaults.images}=item.props
    if(workIds.length!==images.length||workIds.some(id=>!id.trim())||new Set(workIds).size!==workIds.length)fail(at+'.props.workIds','supply a unique ID for each image')
  }
  return item
}

export function editedImages(item,row){
  let props=item.props||{}
  for(const key of ['images','pairs']){
    if(!props[key]||!row.defaults[key]||!isImageList(key,row.defaults[key]))continue
    const fields=photoEdits(row,props,row.defaults[key],props[key],undefined,key)
    props={...fields,...props}
  }
  return {...item,props}
}

// One original work can be used in the opening, rotating index, two-ink
// study and printed postcard. IDs stay stable after sorting.
export function printEdits(works,rows,source){
  if(!rows.length||rows.some(m=>m.brand!=='Half Turn'))fail('works','choose the Half Turn series')
  if(!Array.isArray(works)||!works.length||works.length>36)fail('works','supply one to 36 prints')
  const seen=new Set()
  const records=works.map((work,i)=>{
    const at='works['+i+']'
    only(work,['id','title','image','format','credit','alt','text','focusY'],at)
    if(typeof work.id!=='string'||!work.id.trim()||seen.has(work.id)||work.id.length>120)fail(at+'.id','expected a unique work ID')
    seen.add(work.id)
    image(work.image,at+'.image',source)
    for(const name of ['title','format','credit','alt','text']){
      if(work[name]!==undefined&&(typeof work[name]!=='string'||work[name].length>2000))fail(at+'.'+name,'expected text')
    }
    const focusY=work.focusY??.5
    if(!Number.isFinite(focusY)||focusY<0||focusY>1)fail(at+'.focusY','use a number between 0 and 1')
    const title=work.title?.trim()||imageTitle(work.image)||'Print '+(i+1)
    return {id:work.id,image:work.image,title,credit:work.credit||'',format:work.format||'',alt:work.alt||title,
      text:work.text||'Move one ink away from the other. Watch the edges separate.',focusY}
  })
  const props={}
  const fields={images:'image',titles:'title',formats:'format',workIds:'id',credits:'credit',alts:'alt',notes:'text',focusYs:'focusY'}
  for(const row of rows){
    if(row.id==='half-turn-register'){
      const {id,image,...labels}=records[0]
      props[row.id]={images:[image],...labels}
    }else{
      props[row.id]=Object.fromEntries(Object.entries(fields)
        .filter(([k])=>Object.hasOwn(row.defaults,k))
        .map(([k,v])=>[k,records.map(record=>record[v])]))
    }
  }
  return props
}
