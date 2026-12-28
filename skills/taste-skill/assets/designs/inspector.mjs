import {localMedia,pairFor} from './play.mjs'
const names={
  paper:"Background",ink:"Text color",font:"Font family",accent:"Accent",images:"Images",duration:"Duration (ms)",text:'Text',title:"Title",items:"Items",labels:"Labels",headline:"Headline",description:"Description",image:"Photo",captions:"Captions",subtitle:"Subtitle",speed:"Speed",direction:"Direction",scale:"Scale",subject:"Subject",date:"Date",venue:"Venue",color:"Color",weight:"Weight",angle:"Angle",count:"Count"
}
const collections={prints:"Posters",coast:"Coast",alpine:"Alps",city:"Architecture",garden:"Botany",people:"Railway archive",art:"Paintings",studio:"Design objects",motion:"Sports",fashion:"Fashion",kitchen:"Kitchen",atelier:"Product",rooms:"Interiors",wild:"Wildlife",woodcut:"Woodcuts",cosmos:"Space",assembly:"Workshop",material:'Material'}
const fonts=['Manrope','Archivo','Barlow Condensed','DM Sans','Space Grotesk','Bodoni Moda','Newsreader','Fraunces','IBM Plex Mono','Anton','Instrument Serif','Unbounded','Syne','Space Mono']
const bands=/^#[0-9a-f]{6}$/i
function imagePanel(el,key,input,set,env){
  const {dom,source,d,m}=env
  const files=dom('input','',null,el)
  files.type='file';files.accept='image/png,image/jpeg,image/webp,image/avif';files.multiple=true;files.hidden=true
  const reverse=new Map(Object.entries(source.media).map(([key,path])=>[path,key]))
  let values=input.map(src=>reverse.get(src)??src),replace=-1
  const pool=dom('select','',null,el)
  pool.setAttribute('aria-label',"Image collection")
  function option(k,v){const el=dom('option','',v,pool);el.value=k}
  option('',"Custom order")
  for(const [k,v] of Object.entries(collections))if(source.media['@'+k+'/0'])option(k,v)
  const list=dom('div','images',null,el)
  list.style.marginTop='9px'
  const draw=()=>{
    list.replaceChildren()
    const cat=values[0]?.split('/')[0]?.slice(1)
    pool.value=cat&&values.every(v=>v.startsWith('@'+cat+'/'))?cat:''
    for(const [i,v] of values.entries()){
      const button=dom('button','',null,list)
      button.title='Replace image '+(i+1)
      const img=dom('img','',null,button)
      img.alt=button.title;img.src=localMedia(v)
      button.onclick=()=>{replace=i;files.click()}
    }
  }
  function update(next){values=next;set(key,next);draw()}
  pool.onchange=()=>{
    if(!pool.value)return
    const media=Object.keys(source.media).filter(s=>s.startsWith('@'+pool.value+'/')).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))
    if(media.length)update(Array.from({length:Math.max(values.length,1)},(_,i)=>media[i%media.length]))
  }
  const load=files=>{
    const candidates=[...files].filter(f=>/^image\/(png|jpeg|webp|avif)$/i.test(f.type)&&f.size<=20e6)
    if(!candidates.length){env.notice("Choose a JPEG, PNG, WebP or AVIF file up to 20 MB.");return}
    const urls=candidates.slice(0,values.length||12).map(f=>{
      const url=URL.createObjectURL(f)
      d.files[url]=f
      return url
    })
    if(replace>=0){
      const next=[...values];next[replace]=urls[0];update(next)
    }else update(Array.from({length:values.length||urls.length},(_,i)=>urls[i%urls.length]))
    replace=-1
  }
  const btn=dom('button','drop-area',"Choose your photos",el)
  btn.onclick=()=>{replace=-1;files.click()}
  btn.ondragover=e=>{e.preventDefault()}
  btn.ondrop=e=>{e.preventDefault();replace=-1;load(e.dataTransfer.files)}
  files.onchange=()=>{load(files.files);files.value=''}
  dom('p','description',"Photos stay on your device. Select a photo to replace it.",el)
  draw()
}
function inputs(el,base,patch,apply,env){
  const {dom}=env
  const props={...base,...patch}
  const swatches=dom('div','swatches',null,el)
  const set=(k,v)=>{patch[k]=v;apply()}
  let i=0
  for(const [key,value] of Object.entries(props)){
    if(value===null||value===undefined)continue
    const color=typeof value==='string'&&bands.test(value)
    const group=dom('div','tweak',null,color?swatches:el)
    const id='input-'+key+'-'+(++i)
    const label=dom('label','',names[key]||key.replace(/([A-Z])/g,' $1'),group)
    label.htmlFor=id
    if(key==='images'&&Array.isArray(value)&&value.every(v=>typeof v==='string')){
      label.removeAttribute('for');imagePanel(group,key,value,set,env);continue
    }
    const multi=Array.isArray(value)||typeof value==='object'
    const tag=key==='font'?'select':multi||typeof value==='string'&&(value.length>39||value.includes('\n'))?'textarea':'input'
    const input=dom(tag,multi?'json':'',null,group);input.id=id
    if(key==='font'){
      for(const choice of [...new Set([base[key],value,...fonts.map(f=>'"'+f+'", '+(/Serif|Bodoni|Newsreader|Fraunces/.test(f)?'serif':'sans-serif'))])]){
        const opt=dom('option','',choice.split(',')[0].replaceAll('"',''),input)
        opt.value=choice
      }
      input.value=value
      input.onchange=()=>set(key,input.value)
    }else if(multi){
      input.value=JSON.stringify(value,null,2);input.spellcheck=false
      const submit=dom('button','under',"Apply data",group)
      submit.onclick=()=>{
        let v
        try{
          v=JSON.parse(input.value)
          if(Array.isArray(value)&&(!Array.isArray(v)||(!v.length&&value.length)))throw Error("Enter a JSON array.")
          if(!Array.isArray(value)&&(!v||typeof v!=='object'||Array.isArray(v)))throw Error("Enter a JSON object.")
          if(Array.isArray(v)&&v.length>1000)throw Error("Use at most 1,000 items.")
          input.removeAttribute('aria-invalid')
          set(key,v)
        }catch(e){input.setAttribute('aria-invalid','true');env.notice("Check the data format. "+e.message.slice(0,80))}
      }
    }else if(typeof value==='number'){
      input.type='number';input.step=Number.isInteger(value)?'1':'0.01'
      if(key==='duration'){input.min='100';input.max='30000';input.step='10'}
      else {input.min=String(value<0?-Math.max(1,Math.abs(value))*4:0);input.max=String(Math.max(100,Math.abs(value)*4))}
      input.value=value
      input.onchange=()=>{if(input.value!==''&&Number.isFinite(+input.value)){input.value=String(Math.max(+input.min,Math.min(+input.max,+input.value)));set(key,+input.value)}}
    }else if(typeof value==='boolean'){
      input.type='checkbox';input.checked=value;input.onchange=()=>set(key,input.checked)
    }else{
      if(color)input.type='color'
      input.value=value
      input.oninput=()=>set(key,input.value)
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
        inputs(details,clean,d.overrides[id]??={},apply,env)
      }
    }
  }
}
export function codePanel(el,env){
  const {dom,m,d,download,copy}=env
  const preset={id:m.id,props:d.props,overrides:d.overrides}
  if(d.pair)preset.pair=d.pair
  if(d.words)preset.words=d.words
  const uploads=new Map(),names=new Map(),used=new Set()
  const named=JSON.stringify(preset,(key,value)=>{
    if(typeof value!=='string'||!Object.hasOwn(d.files,value))return value
    if(names.has(value))return names.get(value)
    const file=d.files[value]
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
  const file=m.id+'.json'
  dom('h3','',m.title,el)
  dom('p','description',m.use,el).lang='en'
  const zip=dom('button','strong',"Download source ZIP",el)
  zip.type='button'
  zip.onclick=async()=>{
    if(zip.disabled)return
    const label=zip.textContent
    zip.disabled=true
    zip.textContent="Preparing ZIP…"
    try {
      const {projectZip}=await import('./bundle.mjs')
      const data=await projectZip({source:env.source,m,preset:JSON.parse(named),uploads})
      download(m.id+'.zip',data,'application/zip')
      env.notice("ZIP created")
    } catch (error) {
      env.notice("Could not export. "+error.message)
    } finally {zip.disabled=false;zip.textContent=label}
  }
  dom('p','description',"Unzip and open preview.html directly. The package includes editable React, Next.js and HTML code with its images and fonts.",el)
  dom('h3','',"Preset",el)
  const steps=dom('div','subtools',null,el)
  dom('button','soft',"Save preset",steps).onclick=()=>download(file,named)
  dom('button','soft',"Copy preset",steps).onclick=()=>copy(named)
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
