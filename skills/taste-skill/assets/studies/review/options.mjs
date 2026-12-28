const pretty=s=>/^\d+$/.test(s)?(Number(s)+1).toString():s.replace(/([A-Z])/g,' $1').replace(/^./,c=>c.toUpperCase())
const path=s=>typeof s==='string'&&/^(?:media\/|data:image\/|\/(?:[^/]))/.test(s)
const color=s=>typeof s==='string'&&/^#[a-f0-9]{6}$/i.test(s)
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
        const input=make(frame,'input')
        input.type='file';input.accept='image/png,image/jpeg,image/webp,image/avif'
        input.setAttribute('aria-label','Replace '+label+' image')
        input.onchange=async()=>{
          const file=input.files[0];if(!file)return
          if(!['image/png','image/jpeg','image/webp','image/avif'].includes(file.type))return notice('Choose a JPG, PNG, WebP or AVIF file.')
          if(file.size>15*1024*1024)return notice('Choose an image under 15 MB.')
          const r=new FileReader()
          r.onload=async()=>{
            if(token!==generation)return
            const test=new Image()
            test.src=r.result
            try{await test.decode()}catch{return notice('This image could not be decoded.')}
            img.src=owner[key]=r.result;sync()
          }
          r.readAsDataURL(file)
        }
        return
      }
      const holder=make(box,'label')
      holder.className='control'
      make(holder,'span',label)
      const input=make(holder,typeof defaultValue==='string'&&(defaultValue.includes('\n')||defaultValue.length>28)?'textarea':'input')
      if(input.tagName==='INPUT'){
        input.type=typeof defaultValue==='number'?'number':typeof defaultValue==='boolean'?'checkbox':color(defaultValue)?'color':'text'
      }else input.rows=3
      if(input.type==='number'){
        input.step=Number.isInteger(defaultValue)?1:.01
        if(/^(count|visible|rows|columns|outer|inner|panels|perTurn|total|length|stride)$/i.test(key)){
          input.min='1';input.max='120'
        }
      }
      if(input.type==='checkbox')input.checked=defaultValue
      else input.value=defaultValue
      input.oninput=()=>{
        if(input.type==='number'&&(!input.value||!Number.isFinite(input.valueAsNumber)||input.validity.rangeOverflow||input.validity.rangeUnderflow))return
        owner[key]=input.type==='checkbox'?input.checked:input.type==='number'?input.valueAsNumber:input.value
        change()
      }
      input.onchange=()=>{clearTimeout(pending);sync()}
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
