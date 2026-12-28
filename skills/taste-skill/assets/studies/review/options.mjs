const pretty=s=>/^\d+$/.test(s)?(Number(s)+1).toString():s.replace(/([A-Z])/g,' $1').replace(/^./,c=>c.toUpperCase())
const path=s=>typeof s==='string'&&/^(?:media\/|data:image\/|\/(?:[^/]))/.test(s)
const color=s=>typeof s==='string'&&/^#[a-f0-9]{6}$/i.test(s)
const families=Array.from(new Set([...document.fonts].map(face=>face.family.replace(/^["']|["']$/g,'')))).sort()
const readPicture=async file=>{
  if(!['image/png','image/jpeg','image/webp','image/avif'].includes(file.type))throw Error('Choose a JPG, PNG, WebP or AVIF file.')
  if(file.size>15*1024*1024)throw Error('Choose an image under 15 MB.')
  const test=new Image()
  const src=URL.createObjectURL(file)
  try{
    test.src=src
    await test.decode()
    if(test.naturalWidth*test.naturalHeight>50000000)throw Error('Use an image below 50 megapixels.')
    return await new Promise((ok,no)=>{
      const r=new FileReader()
      r.onerror=()=>no(Error('This image could not be read.'))
      r.onload=()=>ok(r.result)
      r.readAsDataURL(file)
    })
  }finally{URL.revokeObjectURL(src)}
}
const pictureFields=obj=>{
  const out=[]
  for(const [key,value] of Object.entries(obj)){
    if(path(value))out.push([obj,key])
    else if(value&&typeof value==='object')out.push(...pictureFields(value))
  }
  return out
}
function numeric(owner,key,initial){
  let low=-1e6,high=1e6,step='any'
  const isFrame=key==='start'&&(owner.labels||owner.wall||owner.scale&&owner.items&&owner.indent!=null)
  if(/^(count|rows|outer|panels|perTurn|total|length|stride)$/i.test(key)||key==='inner'&&initial>=1){
    low=1;high=Math.max(160,initial);step=1
  }else if(key==='inner'&&initial<1){low=0;high=.99}
  else if(key==='visible'){low=1;high=50}
  else if(/^(mode|active|initial|initialFinish|initialTrim|italicLine)$/i.test(key)||isFrame){
    const choices=owner.labels||owner.modes||owner.tabs||owner.lines||owner.plates||owner.chapters||owner.passages||owner.items
    low=0;step=1;high=isFrame&&owner.wall?1:Array.isArray(choices)?Math.max(choices.length-1,initial):99
  }else if(key==='start'&&owner.distance){low=0;high=1}
  else if(/^(ratio|zoom|interval|distance|seconds|columns|panelHeight|phonePanelHeight|maxZoom|step)$/i.test(key)&&initial>0){low=.01;high=Math.max(50,initial)}
  else if(key==='value'&&owner.total){low=0;high=owner.total;step=1}
  if(initial<low||initial>high)return {}
  return {min:String(low),max:String(high),step:String(step)}
}
const shortHex=v=>typeof v==='string'&&/^#[a-f0-9]{3}$/i.test(v)?'#'+v.slice(1).replace(/./g,'function make(wherefunction make(where'):v
function make(where,tag,text){
  const node=document.createElement(tag)
  where.append(node);if(text!=null)node.textContent=text
  return node
}
function compatible(shape,value){
  if(typeof value!==typeof shape||value==null)return shape===value
  if(Array.isArray(shape))return Array.isArray(value)&&value.length>0&&value.every((v,i)=>compatible(shape[i%shape.length],v))
  if(typeof shape==='object')return !Array.isArray(value)&&Object.entries(shape).every(([k,s])=>Object.hasOwn(value,k)&&compatible(s,value[k]))
  if(typeof shape==='number')return Number.isFinite(value)
  if(path(shape))return path(value)
  return true
}
export function makeEditor(target,notice){
  let pending,generation=0
  return function create(draft,emit){
    clearTimeout(pending);const token=++generation
    target.replaceChildren();target.scrollTop=0
    const thumbnails=new Map()
    const pictures=pictureFields(draft)
    const raw=document.createElement('textarea')
    raw.id='raw';raw.setAttribute('aria-label','All options as JSON');raw.spellcheck=false
    const sync=()=>{
      if(token!==generation)return
      if(raw.parentElement?.open)raw.value=JSON.stringify(draft,null,2)
      emit(draft)
    }
    const change=()=>{clearTimeout(pending);pending=setTimeout(sync,130)}
    function row(box,owner,key){
      const defaultValue=owner[key],label=pretty(key)
      if(path(defaultValue)){
        const frame=make(box,'label');frame.className='image-edit'
        const img=make(frame,'img');img.src=defaultValue.startsWith('media/')?'/'+defaultValue:defaultValue;img.alt=''
        if(!thumbnails.has(owner))thumbnails.set(owner,new Map())
        thumbnails.get(owner).set(key,img)
        const input=make(frame,'input')
        input.type='file';input.accept='image/png,image/jpeg,image/webp,image/avif'
        input.setAttribute('aria-label','Replace '+label+' image')
        input.onchange=async()=>{
          const file=input.files[0];if(!file)return
          try{
            const value=await readPicture(file)
            if(token!==generation)return
            img.src=owner[key]=value
            sync()
          }catch(e){notice(e.message||'This image could not be decoded.')}
          input.value=''
        }
        return
      }
      const holder=make(box,'label')
      holder.className='control'
      make(holder,'span',label)
      if(/^(font|fontFamily|displayFont|serif|captionFont|fontStack|titleFont|headingFont|bodyFont|subFont|typeface)$/i.test(key)&&typeof defaultValue==='string'&&families.length){
        const select=make(holder,'select')
        const face=defaultValue.split(',')[0].replace(/["']/g,'').trim()
        select.add(new Option(face,defaultValue))
        const stack=defaultValue.slice(defaultValue.split(',')[0].length)
        for(const family of families)if(face!==family)select.add(new Option(family,'"'+family+'"'+stack))
        select.onchange=()=>{owner[key]=select.value;sync()}
        return
      }
      const input=make(holder,typeof defaultValue==='string'&&(defaultValue.includes('\n')||defaultValue.length>28)?'textarea':'input')
      if(input.tagName==='INPUT'){
        input.type=typeof defaultValue==='number'?'number':typeof defaultValue==='boolean'?'checkbox':color(shortHex(defaultValue))?'color':'text'
      }else input.rows=3
      if(input.type==='number'){
        Object.assign(input,numeric(owner,key,defaultValue))
      }
      if(input.type==='checkbox')input.checked=defaultValue
      else input.value=input.type==='color'?shortHex(defaultValue):defaultValue
      input.oninput=()=>{
        if(input.type==='number'&&(!input.value||!Number.isFinite(input.valueAsNumber)||input.validity.rangeOverflow||input.validity.rangeUnderflow||input.validity.stepMismatch))return
        owner[key]=input.type==='checkbox'?input.checked:input.type==='number'?input.valueAsNumber:input.value
        change()
      }
      input.onchange=()=>{if(input.type==='number'&&(!input.value||!input.validity.valid)){input.value=owner[key];notice('That value is outside this control’s range.')}clearTimeout(pending);sync()}
    }
    function fields(parent,object){
      const groups=[]
      for(const key of Object.keys(object)){
        const value=object[key]
        if(value!==null&&typeof value==='object')groups.push(key)
        else row(parent,object,key)
      }
      for(const key of groups){
        const value=object[key]
        const d=make(parent,'details')
        const id=pretty(key)
        const summary=Array.isArray(value)?id+' ('+value.length+')':value.title||value.heading||value.name||value.alt||value.label
        make(d,'summary',summary&&summary!==id?(/^\d+$/.test(key)?id+'   '+summary:summary):id)
        d.ontoggle=()=>{
          if(d.open&&d.childElementCount===1)fields(d,value)
        }
      }
    }
    fields(target,draft)
    const quick=make(target,'div')
    quick.className='quick'
    target.prepend(quick)
    function addFile(text,accept,multiple,apply){
      const label=make(quick,'label',text)
      const pick=make(label,'input');pick.type='file'
      pick.accept=accept;pick.multiple=multiple
      pick.onchange=async()=>{
        if(!pick.files.length)return
        try{
          pick.disabled=true
          await apply([...pick.files])
        }catch(e){notice(e.message||'Unable to open the selected files.')}
        finally{pick.value='';pick.disabled=false}
      }
    }
    if(pictures.length>1){
      addFile('Replace photos','image/png,image/jpeg,image/webp,image/avif',true,async files=>{
        if(files.length>pictures.length)throw Error('Choose up to '+pictures.length+' photos for this example.')
        if(files.reduce((n,f)=>n+f.size,0)>40*1024*1024)throw Error('Keep each batch under 40 MB.')
        const values=[]
        for(const f of files)values.push(await readPicture(f))
        if(token!==generation)return
        values.forEach((v,i)=>{
          const [owner,key]=pictures[i]
          owner[key]=v
          const thumbnail=thumbnails.get(owner)?.get(key)
          if(thumbnail)thumbnail.src=v
        })
        sync();notice('Replaced '+values.length+' of '+pictures.length+' photos in order.')
      })
    }
    addFile('Load JSON','application/json,.json',false,async ([file])=>{
      if(file.size>100*1024*1024)throw Error('Choose a settings file below 100 MB.')
      let value
      try{value=JSON.parse(await file.text())}catch{throw Error('Choose a valid JSON file.')}
      if(token!==generation)return
      if(!compatible(draft,value))throw Error('Choose saved settings for this template.')
      emit(value);create(value,emit);notice('Settings restored')
    })
    if(pictures.length>1)make(quick,'small','Choose up to '+pictures.length+' images in display order, or expand an item to change just one.')
    const group=make(target,'details')
    make(group,'summary','Edit JSON')
    group.append(raw)
    group.ontoggle=()=>{if(group.open)raw.value=JSON.stringify(draft,null,2)}
    const apply=make(group,'button','Apply JSON')
    apply.onclick=()=>{
      let result
      try{
        result=JSON.parse(raw.value)
        if(!compatible(draft,result))throw Error()
      }catch{return notice('Check the JSON, required fields and value types.')}
      emit(result);create(result,emit);notice('Updated')
    }
  }
}
