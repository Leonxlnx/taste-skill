import {colorKeys,contrast,fitIdentity,identity,readIdentity} from './identity.mjs'
import {pairedFields} from './captions.mjs'
import {photoEdits,isImageList,checkChapter,editedImages,printEdits} from './content.mjs'
import {localMedia,pairFor} from './play.mjs'
const names={
  notes:"Notes",focusYs:"Vertical focus by image",brandName:"Project name",formats:"Formats",workIds:"Work IDs",titles:"Image titles",credits:"Image credits",focusY:"Vertical focus",alt:"Alt text",pairs:"Comparison images",paper:"Background",ink:"Text color",font:"Font family",accent:"Accent",images:"Images",duration:"Duration (ms)",text:'Text',title:"Title",items:"Items",labels:"Labels",headline:"Headline",description:"Description",image:"Photo",captions:"Captions",subtitle:"Subtitle",speed:"Speed",direction:"Direction",scale:"Scale",subject:"Subject",date:"Date",venue:"Venue",color:"Color",weight:"Weight",angle:"Angle",count:"Count"
}
const collections={prints:"Posters",coast:"Coast",alpine:"Alps",city:"Architecture",garden:"Botany",people:"Railway archive",art:"Paintings",studio:"Design objects",motion:"Sports",fashion:"Fashion",kitchen:"Kitchen",atelier:"Product",rooms:"Interiors",wild:"Wildlife",woodcut:"Woodcuts",cosmos:"Space",assembly:"Workshop",material:'Material'}
const fonts=['Manrope','Archivo','Barlow Condensed','DM Sans','Space Grotesk','Bodoni Moda','Newsreader','Fraunces','IBM Plex Mono','Anton','Instrument Serif','Unbounded','Syne','Space Mono']
const bands=/^#[0-9a-f]{6}$/i
// The same File may be used in several drafts, each with its own lifetime.
// Keep an independent object URL in each draft, but one file in a series ZIP.
function collectFiles(draft){
  const active=JSON.stringify([draft.props,draft.overrides,draft.pair])
  for(const url of Object.keys(draft.files))if(!active.includes(url)){
    URL.revokeObjectURL(url)
    delete draft.files[url]
  }
}

function copyPrints(values,files,target){
  const props={...values}
  const keys=new Map(Object.entries(target.files).map(([url,file])=>[file,url]))
  if(values.images)props.images=values.images.map(src=>{
    const file=files[src]
    if(!file)return src
    if(!keys.has(file)){
      const url=URL.createObjectURL(file)
      target.files[url]=file
      keys.set(file,url)
    }
    return keys.get(file)
  })
  return props
}

const transfers=new WeakMap()
function sharePrints(el,env){
  const {m,d,dom,source,lookup}=env
  const targets=(env.series?.[m.brand]||[]).filter(id=>id!==m.id).map(id=>lookup.get(id)).filter(Boolean)
  if(!targets.length)return
  const row=dom('div','share-prints',null,el)
  const apply=dom('button','under',"Use these prints throughout the series",row)
  const undo=dom('button','under undo-prints',"Undo name change",row)
  undo.hidden=!transfers.has(d)
  const note=dom('p','description',null,row)
  note.setAttribute('role','status')
  apply.onclick=()=>{
    try{
      const data={...m.defaults,...d.props}
      const works=data.images.map((image,i)=>({
        id:data.workIds[i]||'print-'+(i+1),image,
        title:data.titles[i],credit:data.credits[i],format:data.formats[i],
        alt:data.alts[i],text:data.notes[i],focusY:data.focusYs[i]
      }))
      const sheet=printEdits(works,targets,{media:{...source.media,...d.files}})
      const history=targets.map(item=>{
        const target=env.draft(item)
        const patch=copyPrints(sheet[item.id],d.files,target)
        const before={}
        for(const key of Object.keys(patch))before[key]=target.props[key]
        const files={...target.files}
        Object.assign(target.props,patch)
        collectFiles(target)
        return {item,target,before,patch,files}
      })
      transfers.set(d,history)
      undo.hidden=false
      note.textContent="The opening, ink study and postcard now use these prints."
      undo.focus({preventScroll:true})
    }catch(error){note.textContent=error.message.slice(0,200)}
  }
  undo.onclick=()=>{
    let retained=false
    for(const entry of transfers.get(d)||[]){
      const {item,target,before,patch,files}=entry
      if(env.draft(item)!==target||target.props.images!==patch.images){
        retained=true
        continue
      }
      const previous=copyPrints(before,files,target)
      for(const [key,value] of Object.entries(previous)){
        if(target.props[key]!==patch[key]){retained=true;continue}
        if(value===undefined)delete target.props[key]
        else target.props[key]=value
      }
      collectFiles(target)
    }
    transfers.delete(d)
    undo.hidden=true
    note.textContent=retained?"Later edits were kept.":"Transfer undone."
    apply.focus({preventScroll:true})
  }
}

function imagePanel(el,key,input,set,env,links,album=false){
  const {dom,source,d}=env
  const files=dom('input','',null,el)
  files.type='file';files.accept='image/png,image/jpeg,image/webp,image/avif';files.multiple=true;files.hidden=true
  const reverse=new Map(Object.entries(source.media).map(([key,path])=>[path,key]))
  let values=input.map(src=>reverse.get(src)??src),replace=-1,from=-1,editing=false,selected=0
  const pool=dom('select','',null,el)
  pool.setAttribute('aria-label',"Image collection")
  function option(k,v){const el=dom('option','',v,pool);el.value=k}
  option('',"Custom order")
  for(const [k,v] of Object.entries(collections))if(source.media['@'+k+'/0'])option(k,v)
  const list=dom('div','images',null,el)
  list.style.marginTop='9px'
  const edit=dom('div','image-order',null,el)
  edit.hidden=values.length<2
  const order=dom('button','under',"Reorder images",edit)
  const pair=dom('div','move-buttons',null,edit)
  const moveBefore=dom('button','soft','←',pair)
  const position=dom('span','',null,pair)
  position.setAttribute('aria-live','polite')
  const moveAfter=dom('button','soft','→',pair)
  moveBefore.setAttribute('aria-label',"Move image earlier")
  moveAfter.setAttribute('aria-label',"Move image later")
  const tie=dom('label','tie-images',null,el)
  const linked=dom('input','',null,tie)
  linked.type='checkbox'
  linked.checked=true
  tie.append(document.createTextNode("Move captions with images"))
  const pick=i=>{
    selected=i
    ;[...list.children].forEach((el,n)=>{
      if(editing)el.setAttribute('aria-pressed',String(i===n))
      else el.removeAttribute('aria-pressed')
    })
    moveBefore.disabled=!i
    moveAfter.disabled=i>=values.length-1
    position.textContent=(i+1)+' / '+values.length
  }
  const reorder=(i,j,focus)=>{
    if(i===j||i<0||j<0||j>=values.length||i>=values.length)return
    const next=values.slice()
    next.splice(j,0,next.splice(i,1)[0])
    selected=j
    if(linked.checked)links?.sort?.(i,j,next.length)
    update(next,true)
    if(focus)list.children[j].focus({preventScroll:true})
  }
  moveBefore.onclick=()=>reorder(selected,selected-1,false)
  moveAfter.onclick=()=>reorder(selected,selected+1,false)
  order.onclick=()=>{editing=!editing;draw()}
  const groupMedia=key=>Object.keys(source.media).filter(s=>s.startsWith('@'+key+'/')).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))
  const draw=()=>{
    if(values.length<2)editing=false
    edit.hidden=values.length<2
    list.replaceChildren()
    pair.hidden=!editing
    tie.hidden=!links?.sort||!editing
    order.setAttribute('aria-pressed',String(editing))
    order.textContent=editing?"Done":"Reorder images"
    const cat=values[0]?.split('/')[0]?.slice(1)
    const set=cat?groupMedia(cat):[]
    pool.value=cat&&values.every((v,i)=>set[i%set.length]===v)?cat:''
    for(const [i,v] of values.entries()){
      const button=dom('button','',null,list)
      button.title=editing?"Select image"+' '+(i+1):'Replace image '+(i+1)
      const img=dom('img','',null,button)
      img.alt=button.title;img.src=localMedia(v);img.draggable=false
      button.onclick=()=>{
        if(editing){pick(i);return}
        replace=i;files.multiple=false;files.click()
      }
      button.onkeydown=e=>{
        if(e.altKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
          e.preventDefault()
          reorder(i,i+(e.key==='ArrowLeft'?-1:1),true)
        }
      }
      button.draggable=values.length>1
      button.ondragstart=e=>{
        from=i;e.dataTransfer.setData('text/plain',String(i+1));e.dataTransfer.effectAllowed='move'
      }
      button.ondragover=e=>{if(from>=0){e.preventDefault();button.classList.add('receives')}}
      button.ondragleave=()=>button.classList.remove('receives')
      button.ondragend=()=>{from=-1;list.querySelectorAll('.receives').forEach(it=>it.classList.remove('receives'))}
      button.ondrop=e=>{
        if(from<0)return
        e.preventDefault()
        const previous=from
        from=-1;button.classList.remove('receives')
        reorder(previous,i,true)
      }
    }
    pick(Math.max(0,Math.min(selected,values.length-1)))
  }
  function update(next,reordered=false){
    if(!reordered)links?.replace(values,next,linked.checked)
    values=next
    set(key,next)
    draw()
    // Drop unused object URLs after a local image is replaced.
    collectFiles(d)
  }
  pool.onchange=()=>{
    if(!pool.value)return
    const media=groupMedia(pool.value)
    if(media.length)update(album&&linked.checked?media.slice(0,36):Array.from({length:Math.max(values.length,1)},(_,i)=>media[i%media.length]))
  }
  const load=files=>{
    const candidates=[...files].filter(isImage)
    if(!candidates.length){env.notice("Choose a JPEG, PNG, WebP or AVIF file up to 20 MB.");return}
    if(album&&replace<0&&candidates.length>36){env.notice("Choose up to 36 prints.");return}
    const urls=candidates.slice(0,replace>=0?1:album?36:values.length||12).map(f=>{
      const url=URL.createObjectURL(f)
      d.files[url]=f
      return url
    })
    if(replace>=0){
      const next=[...values];next[replace]=urls[0];update(next)
    }else update(album&&linked.checked?urls:Array.from({length:values.length||urls.length},(_,i)=>urls[i%urls.length]))
    replace=-1
  }
  const btn=dom('button','drop-area',"Choose your photos",el)
  btn.onclick=()=>{replace=-1;files.multiple=true;files.click()}
  btn.ondragover=e=>{e.preventDefault()}
  btn.ondrop=e=>{e.preventDefault();replace=-1;load(e.dataTransfer.files)}
  files.onchange=()=>{load(files.files);files.value=''}
  dom('p','description',"Photos stay on your device. Select a photo to replace it.",el)
  draw()
  return {sort(i,j,size){if(size===values.length)reorder(i,j,false)}}
}
const isImage=file=>/^image\/(png|jpeg|webp|avif)$/i.test(file.type)&&file.size<=20e6

let pinnedIdentity=null
const previousStyles=new WeakMap()
const identityActions=new WeakMap()
function brandPanel(el,env){
  const {m,d,dom,notice,download,apply}=env
  const body=dom('details','brand-panel',null,el)
  const summary=dom('summary','',null,body)
  summary.append(document.createTextNode("Reuse a brand"))
  body.open=!!d.identityOpen
  body.ontoggle=()=>{d.identityOpen=body.open}
  const board=dom('div','brand-card',null,body)
  const sample=dom('span','',null,board)
  sample.textContent=m.brand||m.title
  const swatch=dom('span','brand-accent',null,board)
  swatch.setAttribute('aria-hidden','true')
  const codes=dom('div','brand-codes',null,body)
  const ratios=dom('p','description brand-contrast',null,body)
  ratios.setAttribute('aria-live','polite')
  const actions=dom('div','brand-buttons',null,body)
  const keep=dom('button','soft',"Save style",actions)
  const save=dom('button','under',"Save JSON",actions)
  const upload=dom('input','',null,actions)
  upload.type='file';upload.hidden=true;upload.accept='.json,application/json'
  const pick=dom('button','under',"Open",actions)
  const scope=dom('div','brand-scope',null,body)
  const read=()=>readIdentity({...m.defaults,...d.props})
  const refresh=()=>{
    const style=read()
    sample.textContent=style.brandName||m.brand||m.title
    board.style.backgroundColor=style.paper||'transparent'
    sample.style.color=style.ink||'#171716'
    sample.style.fontFamily=style.font||'inherit'
    swatch.style.backgroundColor=style.accent||'transparent'
    codes.replaceChildren()
    for(const key of colorKeys){
      if(!style[key])continue
      const code=dom('button','under',style[key].toUpperCase(),codes)
      code.title=names[key]
      code.onclick=()=>env.copy(style[key])
    }
    const ratio=contrast(style.ink,style.paper)
    ratios.hidden=ratio===null
    if(ratio!=null)ratios.textContent="Ink on background "+(Math.floor(100*ratio)/100).toFixed(2)+'∶1'+(ratio<4.5?" · Check small text":'')
  }
  identityActions.set(d,refresh)
  const remember=(title,style)=>{
    pinnedIdentity={title,style}
    options()
    notice("Style saved for this tab")
  }
  keep.onclick=()=>remember(d.props.brandName||m.brand||m.title,read())
  save.title="Save brand as JSON"
  save.onclick=()=>download(m.id+'-brand.json',JSON.stringify(read(),null,2))
  pick.title="Load brand or workbook result"
  pick.onclick=()=>upload.click()
  upload.onchange=async()=>{
    const file=upload.files[0]
    upload.value=''
    if(!file)return
    try{
      if(file.size>2e6)throw Error('2 MB')
      const style=identity(JSON.parse(await file.text()))
      if(body.isConnected)remember(file.name,style)
    }catch{notice("Check your JSON file. It can contain a project name, hex colours and a font family.")}
  }
  const reopen=()=>{
    d.identityOpen=true
    apply()
    env.showPanel('edit')
    const next=el.querySelector('.brand-panel summary')
    next?.focus({preventScroll:true})
    next?.scrollIntoView({block:'nearest'})
  }
  function options(){
    scope.replaceChildren()
    if(pinnedIdentity){
      const {title,style}=pinnedIdentity
      const row=dom('div','brand-row',null,scope)
      for(const key of colorKeys)if(style[key]){
        const token=dom('span','',null,row)
        token.style.backgroundColor=style[key]
        token.title=style[key]
      }
      dom('b','',title,row)
      const forget=dom('button','under',"Clear",row)
      forget.onclick=()=>{pinnedIdentity=null;options();keep.focus()}
      const set=fitIdentity(m.defaults,style)
      if(!Object.keys(set).length)dom('p','description',"These designs have no brand fields in common.",scope)
      else{
        const type=dom('label','brand-font',null,scope)
        const box=dom('input','',null,type)
        box.type='checkbox'
        type.hidden=!set.font
        const colours=colorKeys.some(k=>k in set)
        box.checked=!!set.font&&!colours
        box.disabled=box.checked&&!set.brandName
        type.append(document.createTextNode("Include typeface"+(set.font?' · '+set.font.split(',')[0].replaceAll('"','') :'')))
        const label=dom('label','brand-font name-option',null,scope)
        const name=dom('input','',null,label)
        name.type='checkbox'
        label.hidden=!set.brandName
        name.checked=!!set.brandName&&!set.font&&!colours
        name.disabled=name.checked
        label.append(document.createTextNode("Use name"+(set.brandName?' · '+set.brandName:'')))
        const perform=dom('button','strong',"Use on this design",scope)
        name.onchange=box.onchange=()=>{perform.disabled=!colours&&!box.checked&&!name.checked}
        perform.onclick=()=>{
          const values=fitIdentity(m.defaults,style,box.checked,name.checked)
          const changes=Object.keys(values).map(k=>[k,d.props[k]])
          previousStyles.set(d,changes)
          Object.assign(d.props,values)
          reopen()
        }
      }
      dom('p','description',"Images and per-part edits stay in place. Check contrast over photos and line breaks.",scope)
    }
    if(previousStyles.has(d)){
      const undo=dom('button','under',"Undo last style change",scope)
      undo.onclick=()=>{
        for(const [key,value] of previousStyles.get(d)){
          if(value===undefined)delete d.props[key]
          else d.props[key]=value
        }
        previousStyles.delete(d)
        reopen()
      }
    }
  }
  refresh()
  options()
}

// Edit short lists without turning an ordinary copy change into a JSON task.
// Complex nested values can always be edited in the source field.
const safeKey=k=>!['__proto__','prototype','constructor'].includes(k)
const rawObject=v=>!!v&&typeof v==='object'&&!Array.isArray(v)
const fieldTitle=k=>names[k]||k.replace(/([A-Z])/g,' $1')
const parseFields=text=>JSON.parse(text,(key,value)=>{
  if(!safeKey(key))throw Error(key)
  if(typeof value==='number'&&!Number.isFinite(value))throw Error(key)
  return value
})

function editList(group,id,key,original,set,env){
  const {dom}=env
  const wrapper=dom('div','edit-list',null,group)
  const controls=dom('div','list-cells',null,wrapper)
  const data=dom('details','list-data',null,wrapper)
  dom('summary','','JSON',data)
  const input=dom('textarea','json',null,data)
  input.id=id
  input.setAttribute('aria-label',fieldTitle(key)+' · JSON')
  input.spellcheck=false
  const submit=dom('button','under',"Apply data",data)
  const caption=fieldTitle(key)
  let current=original
  const scalar=v=>['number','string','boolean'].includes(typeof v)
  function apply(next){
    current=next
    input.removeAttribute('aria-invalid')
    input.value=JSON.stringify(next,null,2)
    set(key,next)
  }
  function entry(parent,value,name,label,change){
    const row=dom('div','list-row',null,parent)
    const field=dom(typeof value==='string'&&(value.length>39||value.includes('\n'))?'textarea':'input','',null,row)
    const show=dom('span','item-number',label,row)
    show.setAttribute('aria-hidden','true')
    field.setAttribute('aria-label',name)
    if(typeof value==='number'){
      field.type='number';field.step='any';field.defaultValue=value;field.value=value
      field.onchange=()=>{
        if(field.value.trim()&&Number.isFinite(field.valueAsNumber)){field.defaultValue=field.value;change(field.valueAsNumber)}
        else field.value=field.defaultValue
      }
    }else if(typeof value==='boolean'){
      field.type='checkbox';field.checked=value;field.onchange=()=>change(field.checked)
    }else{
      if(bands.test(value))field.type='color'
      field.value=value
      field.oninput=()=>change(field.value)
    }
  }
  function populate(){
    controls.replaceChildren()
    const rows=Array.isArray(current)?current:[current]
    const simpleRow=v=>rawObject(v)&&Object.keys(v).length>0&&Object.entries(v).every(([k,item])=>safeKey(k)&&scalar(item))
    const possible=rows.length&&rows.length<=50&&rows.every(v=>scalar(v)||simpleRow(v))
    input.value=JSON.stringify(current,null,2)
    data.open=!possible
    data.firstElementChild.textContent=possible?'JSON':"Edit JSON"
    if(!possible)return
    let fields=controls
    if(rows.length>6){
      fields=dom('details','more-fields',null,controls)
      dom('summary','',rows.length+' '+"entries – edit",fields)
    }
    const change=(n,v)=>{
      if(Array.isArray(current)){
        const next=current.slice()
        next[n]=v
        apply(next)
      }else apply(v)
    }
    for(const [i,row] of rows.entries()){
      const name=caption+' '+(i+1)
      if(scalar(row))entry(fields,row,name,i+1,value=>change(i,value))
      else{
        const details=dom('details','list-entry',null,fields)
        const title=dom('summary','',null,details)
        const titleKey=['title','name','label','caption','text','id'].find(k=>typeof row[k]==='string')
        const describe=v=>{title.textContent=titleKey?(i+1)+' · '+v[titleKey]:name}
        describe(row)
        details.open=rows.length===1
        for(const [k,v] of Object.entries(row)){
          entry(details,v,name+' · '+fieldTitle(k),fieldTitle(k),value=>{
            const item=Array.isArray(current)?current[i]:current
            const next={...item,[k]:value}
            change(i,next)
            if(k===titleKey)describe(next)
          })
        }
      }
    }
  }
  submit.onclick=()=>{
    try{
      const v=parseFields(input.value)
      if(Array.isArray(original)&&(!Array.isArray(v)||(!v.length&&original.length)))throw Error("Enter a JSON array.")
      if(rawObject(original)&&!rawObject(v))throw Error("Enter a JSON object.")
      if(Array.isArray(v)&&v.length>1000)throw Error("Use at most 1,000 items.")
      apply(v)
      populate()
    }catch(e){input.setAttribute('aria-invalid','true');env.notice("Check the data format. "+e.message.slice(0,80))}
  }
  populate()
  function revise(next){
    apply(next)
    const expanded=!!controls.querySelector('.more-fields[open]')
    populate()
    if(expanded&&controls.querySelector('.more-fields'))controls.querySelector('.more-fields').open=true
  }
  return {revise,moveColumns(i,j,size){
    if(!Array.isArray(current)||!current.every(v=>Array.isArray(v)&&v.length===size))return
    revise(current.map(line=>{
      const copy=line.slice()
      copy.splice(j,0,copy.splice(i,1)[0])
      return copy
    }))
  },sort(i,j,size){
    if(!Array.isArray(current))return
    const next=current.slice()
    if(env.m.id==='frame-shift-cover'&&['credits','subjects'].includes(key)){
      while(next.length<size)next.push('')
    }
    if(next.length!==size&&!(env.m.id==='pass-kitchen-folio'&&next.length===size+1))return
    next.splice(j,0,next.splice(i,1)[0])
    revise(next)
  }}
}

// A name is a deliberate edit. Sharing colours should not normally rename another project.
const lastNames=new WeakMap()
function nameField(input,group,base,set,env){
  const {m,d,lookup,dom}=env
  input.maxLength=60
  input.value=d.props.brandName??base
  input.autocomplete='organization'
  input.spellcheck=false
  const sequence=env.series?.[m.brand]
  const targets=sequence?.includes(m.id)?sequence.map(id=>lookup.get(id)).filter(row=>row&&row.id!==m.id&&typeof row.defaults.brandName==='string'):[]
  const actions=dom('div','share-name',null,group)
  function show(){
    actions.replaceChildren()
    const name=input.value.trim()
    if(!targets.length)return
    const toWrite=targets.filter(t=>(env.draft(t).props.brandName??t.defaults.brandName)!==name)
    const apply=dom('button','under',"Apply name to series",actions)
    apply.disabled=!name||!toWrite.length
    apply.onclick=()=>{
      const changes=toWrite.map(t=>{
        const target=env.draft(t)
        const old=target.props.brandName
        target.props.brandName=name
        return {target,old,name}
      })
      lastNames.set(d,changes)
      show()
      actions.querySelector('.undo-name')?.focus({preventScroll:true})
      env.notice("Name applied to series")
    }
    const previous=lastNames.get(d)
    if(!previous)return
    const undo=dom('button','under undo-name',"Undo name change",actions)
    undo.onclick=()=>{
      for(const {target,old,name} of previous){
        if(target.props.brandName!==name)continue
        if(old===undefined)delete target.props.brandName
        else target.props.brandName=old
      }
      lastNames.delete(d)
      show()
      input.focus({preventScroll:true})
    }
  }
  input.oninput=()=>{
    set('brandName',input.value.trim()||base)
    show()
  }
  input.onchange=()=>{input.value=input.value.trim()||base;show()}
  show()
}

function inputs(el,base,patch,apply,env,row=env.m){
  const {dom}=env
  const props={...base,...patch}
  const refs=new Map()
  const partial=row.id==='pass-kitchen-folio'||row.id==='frame-shift-cover'
  const paired=pairedFields(row).filter(k=>Array.isArray(props[k])&&(props[k].length===props.images?.length||partial))
  function refreshLabels(before,after,linked,group='images'){
    const changed=photoEdits(row,patch,before,after,src=>env.d.files[src]?.name||'',group)
    for(const [key,value] of Object.entries(changed)){
      if(linked||key==='credit'||key==='credits')refs.get(key)?.revise(value)
    }
  }
  const links={
    sort:paired.length?(i,j,size)=>{
      for(const k of paired)refs.get(k)?.sort?.(i,j,size)
      if(row.id==='afterpaint-tearoff'||row.id==='pigment-concordance')refs.get('samples')?.moveColumns(i,j,size)
    }:null,
    replace:refreshLabels
  }
  const compared={replace:(a,b)=>refreshLabels(a,b,true,'pairs')}
  const swatches=dom('div','swatches',null,el)
  const set=(k,v)=>{patch[k]=v;if(patch===env.d.props)identityActions.get(env.d)?.();apply()}
  for(const [key,value] of Object.entries(props)){
    if(value===null||value===undefined)continue
    const color=typeof value==='string'&&bands.test(value)
    const group=dom('div','tweak',null,color?swatches:el)
    group.dataset.prop=key
    const id='input-'+key+'-'+(env.serial=(env.serial||0)+1)
    const label=dom('label','',names[key]||key.replace(/([A-Z])/g,' $1'),group)
    label.htmlFor=id
    if(isImageList(key,row.defaults[key])&&Array.isArray(value)&&value.every(v=>typeof v==='string')){
      label.removeAttribute('for')
      const album=row.brand==='Half Turn'&&key==='images'&&row.id!=='half-turn-register'
      refs.set(key,imagePanel(group,key,value,set,env,key==='images'?links:compared,album))
      if(row.id==='half-turn'&&key==='images')sharePrints(group,env)
      continue
    }
    const multi=Array.isArray(value)||typeof value==='object'
    if(multi){
      label.removeAttribute('for')
      label.id=id+'-label'
      refs.set(key,editList(group,id,key,value,set,env))
      group.setAttribute('role','group')
      group.setAttribute('aria-labelledby',label.id)
      continue
    }
    const tag=key==='font'?'select':key==='brandName'?'input':typeof value==='string'&&(value.length>39||value.includes('\n'))?'textarea':'input'
    const input=dom(tag,'',null,group);input.id=id
    refs.set(key,{revise(v){input.value=v;set(key,v)}})
    if(key==='brandName'&&typeof value==='string'&&patch===env.d.props){
      nameField(input,group,base[key],set,env)
    }else if(key==='font'){
      for(const choice of [...new Set([base[key],value,...fonts.map(f=>'"'+f+'", '+(/Serif|Bodoni|Newsreader|Fraunces/.test(f)?'serif':'sans-serif'))])]){
        const opt=dom('option','',choice.split(',')[0].replaceAll('"',''),input)
        opt.value=choice
      }
      input.value=value
      input.onchange=()=>set(key,input.value)
    }else if(typeof value==='number'){
      input.type='number';input.step=Number.isInteger(value)?'1':'0.01'
      if(key==='duration'){input.min='100';input.max='30000';input.step='10'}
      else if(key==='focusY'||key==='focusX'){
        const percent=row.defaults[key]>1
        input.min='0';input.max=percent?'100':'1';input.step=percent?'1':'.01'
      }
      else {input.min=String(value<0?-Math.max(1,Math.abs(value))*4:0);input.max=String(Math.max(100,Math.abs(value)*4))}
      input.value=value
      input.onchange=()=>{if(input.value!==''&&Number.isFinite(+input.value)){input.value=String(Math.max(+input.min,Math.min(+input.max,+input.value)));set(key,+input.value)}}
    }else if(typeof value==='boolean'){
      input.type='checkbox';input.checked=value;input.onchange=()=>set(key,input.checked)
    }else{
      if(color){
        input.type='color'
        input.value=value
        const direct=dom('input','hex',null,group)
        direct.setAttribute('aria-label',label.textContent+' · Hex')
        direct.value=value
        direct.spellcheck=false
        direct.maxLength=7
        direct.oninput=()=>{
          const hex='#'+direct.value.replace(/^#/,'')
          if(bands.test(hex)){input.value=hex;set(key,hex)}
        }
        direct.onchange=()=>{
          const hex=direct.value.replace(/^#/,'')
          if(/^[a-f0-9]{3}$/i.test(hex)){
            input.value='#'+Array.from(hex,s=>s+s).join('')
            set(key,input.value)
          }
          direct.value=input.value
        }
        input.oninput=()=>{direct.value=input.value;set(key,input.value)}
      }else{
        input.value=value
        input.oninput=()=>set(key,input.value)
      }
    }
  }
}
function related(el,env){
  const {dom,lookup,openLinked,m}=env
  const items=m.kind==='layout'?m.parts.map(id=>lookup.get(id)).filter(Boolean):[...lookup.values()].filter(r=>r.parts?.includes(m.id))
  if(!items.length)return
  dom('h3','',m.kind==='layout'?"Used in this layout":"View in a layout",el)
  const links=dom('div','parts',null,el)
  for(const part of items){
    const link=dom('a','',null,links)
    link.href='#'+part.kind+'/'+part.id
    const shot=dom('img','',null,link);shot.src=part.still;shot.alt=''
    dom('span','',part.title,link)
    link.onclick=e=>{if(e.metaKey||e.ctrlKey)return;e.preventDefault();openLinked(part)}
  }
}
export function editPanel(el,env){
  const {dom,m,d,apply,reset,source}=env
  dom('p','description',m.interaction,el).lang='en'
  env.chapters(dom('div','',null,el),m,true)
  related(el,env)
  const head=dom('div','toolbar',null,el)
  dom('h3','',"Design",head)
  dom('button','under',"Reset",head).onclick=reset
  if(m.kind==='transition'){
    const box=dom('details','',null,el);box.open=true
    dom('summary','',"From image A to image B",box)
    imagePanel(box,'pair',d.pair||pairFor(m),(k,value)=>{d.pair=value;apply()},env)
    for(const [i,t] of ['Text A','Text B'].entries()){
      const l=dom('label','',t,box),n=dom('input','',null,box);l.htmlFor=n.id='label-'+i
      n.value=d.words?.[i]||''
      n.oninput=()=>{if(!d.words)d.words=['',''];d.words[i]=n.value;apply()}
    }
  }
  brandPanel(el,env)
  inputs(el,m.defaults,d.props,apply,env)
  if(m.parts?.length){
    dom('h3','',"Edit individual parts",el)
    for(const id of m.parts){
      const sub=source.byId.get(id)
      if(!sub)continue
      const details=dom('details','',null,el)
      dom('summary','',sub.title,details)
      details.ontoggle=()=>{
        if(!details.open||details.childElementCount>1)return
        const base=env.effective?.(id) || sub.defaults
        const clean=Object.fromEntries(Object.entries(base).filter(([k,v])=>v!==undefined&&typeof v!=='function'))
        inputs(details,clean,d.overrides[id]??={},apply,env,sub)
      }
    }
  }
}
// Load a saved edit using only catalog assets and files selected by the user.
// No guessed paths or external media requests are needed to reopen a design.
function restoreControl(parent,steps,uploads,env){
  const {dom,m,source}=env
  const picker=dom('input','load-preset',null,steps)
  picker.type='file'
  picker.multiple=true
  picker.accept='.json,application/json,image/jpeg,image/png,image/webp,image/avif'
  picker.hidden=true
  const load=dom('button','soft',"Load settings",steps)
  load.onclick=()=>picker.click()
  dom('p','description',"Open the saved JSON for this design. If you used personal photos, select them at the same time.",parent)
  const status=dom('p','preset-message',null,parent)
  status.hidden=true
  status.setAttribute('role','alert')
  const require=(ok,otherwise="Invalid settings")=>{if(!ok)throw Error(otherwise)}
  const keys=(record,allowed)=>{
    require(rawObject(record))
    for(const k of Object.keys(record))require(safeKey(k)&&allowed.includes(k),"Unknown field")
  }
  picker.onchange=async()=>{
    const chosen=Array.from(picker.files)
    picker.value=''
    if(!chosen.length||load.disabled)return
    load.disabled=true
    status.hidden=true
    const urls=new Map()
    const files={}
    let used=0
    try{
      const data=chosen.filter(f=>/\.json$/i.test(f.name))
      require(data.length===1&&data[0].size<=2e6,"Choose a single JSON file up to 2 MB.")
      const sourceText=(await data[0].text()).replace(/^\uFEFF/,'')
      let raw
      try{raw=parseFields(sourceText)}catch{throw Error("Invalid JSON file")}
      if(rawObject(raw)&&raw.brand===m.brand&&(raw.chapters||raw.works)){
        const shared=raw.works?printEdits(raw.works,[m],source)[m.id]:null
        if(shared&&!raw.chapters?.[m.id])raw={id:m.id,props:shared}
        else if(rawObject(raw.chapters)&&Object.hasOwn(raw.chapters,m.id)){
          raw=raw.chapters[m.id]
          if(shared)raw={...raw,props:{...shared,...raw.props}}
        }
      }
      const transition=m.kind==='transition'
      keys(raw,['id','props','overrides',...(transition?['words','pair']:[])])
      require(raw.id===m.id,"This file belongs to a different design.")
      raw=editedImages(checkChapter(raw,m,source),m)
      const photos=new Map(uploads)
      for(const f of chosen){
        if(f===data[0])continue
        require(isImage(f),"Choose a JPEG, PNG, WebP or AVIF file up to 20 MB.")
        photos.set('./media/'+f.name,f)
      }
      function photo(path){
        require(typeof path==='string')
        if(Object.hasOwn(source.media,path))return path
        require(/^\.\/media\/[^.\\/:][^\\/:]*\.(?:jpe?g|png|webp|avif)$/i.test(path),"Only local files and sample photos are allowed.")
        if(urls.has(path))return urls.get(path)
        const f=photos.get(path)
        require(f,"Missing photo. "+path.slice(8,136))
        used+=f.size
        require(used<=64e6,"Choose up to 64 MB of photos in total.")
        const url=URL.createObjectURL(f)
        urls.set(path,url)
        files[url]=f
        return url
      }
      const resolvePhotos=(values,row)=>Object.fromEntries(
        Object.entries(values||{}).map(([k,v])=>[k,isImageList(k,row.defaults[k])?v.map(photo):v])
      )
      const props=resolvePhotos(raw.props,m)
      const overrides={}
      for(const [id,part] of Object.entries(raw.overrides||{})){
        overrides[id]=resolvePhotos(part,source.byId.get(id))
      }
      const pair=raw.pair??null,words=raw.words??null
      const next={props,overrides,files,pair:pair?.map(photo)||null,words}
      await Promise.all(Object.keys(files).map(async url=>{
        const img=new Image()
        img.src=url
        try{await img.decode()}catch{throw Error("Could not open photo.")}
      }))
      require(picker.isConnected&&env.restore(next),"Could not load design.")
      env.notice("Settings loaded")
    }catch(error){
      for(const url of urls.values())URL.revokeObjectURL(url)
      status.textContent=error.message.slice(0,180)
      status.hidden=false
    }finally{load.disabled=false}
  }
}

function settingsFor(m,d,uploads=new Map(),used=new Set()){
  const preset={id:m.id,props:d.props,overrides:d.overrides}
  if(d.pair)preset.pair=d.pair
  if(d.words)preset.words=d.words
  const names=new Map()
  const named=JSON.stringify(preset,(key,value)=>{
    if(typeof value!=='string'||!Object.hasOwn(d.files,value))return value
    if(names.has(value))return names.get(value)
    const file=d.files[value]
    for(const [path,existing] of uploads)if(existing===file){names.set(value,path);return path}
    const ext=({ 'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/avif':'avif' })[file.type]
    const initial=file.name.replace(/\.(?:jpe?g|png|webp|avif)$/i,'')
    const stem=initial.replace(/[\\/:*?"<>|\x00-\x1f]/g,'-').replace(/^\.+/,'').slice(0,120).trim()||'photo'
    const suffix=initial!==file.name?file.name.slice(initial.length):'.'+ext
    let name=stem+suffix,n=1
    while(used.has(name.toLowerCase()))name=stem+'-'+(++n)+suffix
    used.add(name.toLowerCase())
    const path='./media/'+name
    uploads.set(path,file)
    names.set(value,path)
    return path
  },2)
  return {named,uploads}
}

// Reorder a local export without rearranging the reference collection.
function chapterPicker(el,ids,button,{m,dom,lookup}){
  const fold=dom('details','chapter-picker',null,el)
  const summary=dom('summary','',null,fold)
  const rows=dom('div','chapter-choices',null,fold)
  const message=dom('p','description',null,fold)
  message.setAttribute('aria-live','polite')
  const chosen=new Set(ids)
  const entries=[...ids]
  const order=()=>entries.filter(id=>chosen.has(id))
  const status=()=>{
    summary.textContent="Chapters and order"+' · '+chosen.size+' / '+ids.length
    message.textContent=chosen.size<2?"Choose at least two chapters for a series.":"The open chapter stays in the export."
    button.disabled=chosen.size<2
  }
  const render=()=>{
    rows.replaceChildren()
    for(const [index,id] of entries.entries()){
      const row=dom('div','chapter-choice',null,rows)
      row.dataset.id=id
      const title=lookup.get(id).title
      const label=dom('label','',null,row)
      const input=dom('input','',null,label)
      input.type='checkbox'
      input.checked=chosen.has(id)
      input.disabled=id===m.id
      input.onchange=()=>{
        if(input.checked)chosen.add(id)
        else chosen.delete(id)
        status()
      }
      dom('span','',title,label)
      const move=(by,target)=>{
        const to=index+by
        if(to<0||to>=entries.length)return
        entries.splice(index,1)
        entries.splice(to,0,id)
        render()
        const control=rows.children[to].querySelector(target)
        const backup=rows.children[to].querySelector('button:not(:disabled)')
        const restored=control.disabled?backup:control
        restored?.focus({preventScroll:true})
        restored?.scrollIntoView({block:'nearest'})
        message.textContent=title+' · '+(to+1)+' / '+entries.length
      }
      input.onkeydown=e=>{
        if(e.altKey&&['ArrowUp','ArrowDown'].includes(e.key)){
          e.preventDefault()
          move(e.key==='ArrowDown'?1:-1,'input')
        }
      }
      for(const by of [-1,1]){
        const way=by<0?'up':'down'
        const step=dom('button','soft '+way,by<0?'↑':'↓',row)
        step.type='button'
        step.disabled=by<0?index===0:index===entries.length-1
        step.setAttribute('aria-label',title+' · '+(by<0?"Move chapter up":"Move chapter down"))
        step.onclick=()=>move(by,'.'+way)
      }
    }
    status()
  }
  render()
  return {order,status,fold}
}

export function codePanel(el,env){
  const {dom,m,d,download,copy}=env
  const {named,uploads}=settingsFor(m,d)
  const file=m.id+'.json'
  dom('h3','',m.title,el)
  dom('p','description',m.use,el).lang='en'
  const zip=dom('button','strong',"Download source ZIP",el)
  const sequence=env.series?.[m.brand]
  const together=sequence?.includes(m.id)&&sequence.length>1&&sequence.every(id=>env.lookup.has(id))
  const all=together?dom('button','soft zip-series',m.brand+' · '+"Download series",el):null
  const picker=together?chapterPicker(el,sequence,all,env):null
  const pack=async(button,whole)=>{
    if(button.disabled)return
    const label=button.textContent
    const chapters=whole?picker.order():undefined
    if(picker)picker.fold.inert=true
    zip.disabled=true
    if(all)all.disabled=true
    button.textContent="Preparing ZIP…"
    try {
      const {projectZip}=await import('./bundle.mjs')
      let files=uploads,configs
      if(whole){
        files=new Map()
        const used=new Set()
        configs=Object.fromEntries(chapters.map(id=>{
          const row=env.lookup.get(id)
          const settings=settingsFor(row,env.draft(row),files,used)
          return [id,JSON.parse(settings.named)]
        }))
      }
      const data=await projectZip({source:env.source,m,preset:JSON.parse(named),uploads:files,series:whole?env.series:null,configs,chapters})
      download(m.id+(whole?'-series':'')+'.zip',data,'application/zip')
      env.notice("ZIP created")
    } catch (error) {
      env.notice("Could not export. "+error.message)
    } finally {
      zip.disabled=false
      if(picker){picker.fold.inert=false;picker.status()}
      button.textContent=label
    }
  }
  zip.type='button'
  zip.onclick=()=>pack(zip,false)
  if(all){
    all.type='button'
    all.onclick=()=>pack(all,true)
    dom('p','description',"Your edits for the selected chapters are included in the ZIP.",el)
  }
  dom('p','description',"Unzip and open preview.html directly. The package includes editable React, Next.js and HTML code with its images and fonts.",el)
  dom('h3','',"Preset",el)
  const steps=dom('div','subtools',null,el)
  dom('button','soft',"Save preset",steps).onclick=()=>download(file,named)
  dom('button','soft',"Copy preset",steps).onclick=()=>copy(named)
  restoreControl(el,steps,uploads,env)
  const data=dom('pre','',named,el)
  data.tabIndex=0
  const hasChanges=Object.keys(d.props).length||Object.keys(d.overrides).length||d.pair||d.words
  dom('h3','',"React, Next.js and HTML",el)
  const cmd='node "<skill>/scripts/designs.mjs" --take '+m.id+' --to "./'+m.id+'"'+(hasChanges?' --preset "./'+file+'"':'')
  dom('p','description',hasChanges?"Save the preset in your project folder. Replace <skill> with the installation path and run this command from that folder.":"Replace <skill> with the installation path and run this command from your project folder.",el)
  dom('pre','',cmd,el)
  dom('button','soft',"Copy command",el).onclick=()=>copy(cmd)
  if(uploads.size)dom('p','description',"For the command, place your photos in a media folder next to the preset using the names shown above. The ZIP already includes these files.",el)
  dom('p','description',"Replace the sample content with your own before publishing.",el)
  dom('h3','',"Source files",el)
  for(const sub of [m,...(m.parts||[]).map(k=>env.source.byId.get(k))]){
    const a=dom('a','',sub.id+'.mjs ↗',el)
    a.href=sub.url;a.target='_blank';a.rel='noopener';a.style.cssText='display:block;margin:10px 0;text-decoration:underline'
  }
  const a=dom('a','','runtime.mjs ↗',el);a.href='./runtime.mjs';a.target='_blank';a.rel='noopener'
  related(el,env)
}
