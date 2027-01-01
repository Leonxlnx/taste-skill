// The supplied slot accepts project markup. An empty host gets a usable
// two-part selector with named buttons, a layered image and local notices.
function builtIn(root,items,parts,options){
  const doc=root.ownerDocument
  function add(host,tag,label){
    const node=doc.createElement(tag)
    if(label!=null)node.textContent=label
    host.append(node)
    return node
  }
  const wrap=add(root,'div')
  wrap.className='taste-parts'
  for(const [property,value] of Object.entries({paper:options.paper,ink:options.ink,font:options.font})){
    if(value)wrap.style.setProperty('--parts-'+property,value)
  }
  const visual=add(wrap,'div')
  visual.dataset.visual=''
  visual.setAttribute('role','img')
  if(options.ratio)visual.style.aspectRatio=String(options.ratio)
  for(const part of [...parts].reverse())add(visual,'div').dataset.layer=part.key
  const picker=add(wrap,'div')
  const targets=add(picker,'div')
  targets.className='part-names'
  for(const part of parts){
    const btn=add(targets,'button')
    btn.type='button'
    btn.dataset.target=part.key
    add(btn,'small',part.label||part.key)
    add(btn,'span').dataset.name=''
  }
  const choices=add(picker,'div')
  choices.className='part-choices'
  for(const item of items){
    const btn=add(choices,'button',item.name)
    btn.type='button'
    btn.dataset.sample=item.key
  }
  const notice=add(wrap,'div')
  notice.className='part-notice'
  notice.setAttribute('role','status')
  notice.dataset.announcement=''
  return wrap
}
// Multiple independently selectable parts, rendered to the same camera.
// The component enhances real markup so the product and price remain useful
// when JavaScript, the enhanced image or a motion preference changes.
export function mount(root, options = {}) {
  const {items,parts,initial={},onChange=()=>{},announce=(chosen)=>describe(chosen),
    describe=chosen=>parts.map(p=>(p.label||p.key)+' '+chosen[p.key].name).join(', ')}=options
  if(!Array.isArray(items)||!items.length||!Array.isArray(parts)||!parts.length)throw Error('Missing product parts')
  const win=root.ownerDocument.defaultView
  const entries=new Map(items.map(item=>[item.key,item]))
  const lookup=new Map(parts.map(item=>[item.key,item]))
  if(entries.size!==items.length||lookup.size!==parts.length)throw Error('Use distinct keys')
  const generated=root.querySelector('[data-layer]')?null:builtIn(root,items,parts,options)
  const get=(name)=>[...root.querySelectorAll('[data-'+name+']')]
  const samples=get('sample'),targets=get('target'),plates=get('layer')
  const notice=root.querySelector('[data-announcement]')
  const visual=root.querySelector('[data-visual]')
  const quiet=win.matchMedia('(prefers-reduced-motion: reduce)')
  const events=new win.AbortController()
  const listen=(el,name,fn)=>el.addEventListener(name,fn,{signal:events.signal})
  const q=new Map(),moving=new Map()
  const state=new Map()
  let active=parts[0],alive=true
  function select(kind,key){
    const value=entries.get(key)
    if(!value)throw Error('Unknown product option')
    state.set(kind,value)
  }
  for(const part of parts){
    const key=entries.has(initial[part.key])?initial[part.key]:part.first
    select(part.key,key)
    for(const entry of entries.values()){
      if(!entry.views?.[part.key])throw Error('Missing '+part.key+' for '+entry.key)
    }
    if(!plates.some(v=>v.dataset.layer===part.key)||!targets.some(v=>v.dataset.target===part.key))throw Error('Missing part markup')
  }
  if(samples.some(v=>!entries.has(v.dataset.sample))||targets.some(v=>!lookup.has(v.dataset.target)))throw Error('Unknown control')
  function move(image,part,full){
    const node=image.parentElement
    const prev=moving.get(node)
    prev?.cancel()
    if(quiet.matches||!node.animate)return
    const jump=Number.isFinite(part.lift)?part.lift:-6
    const frames=[{transform:'translateY('+(full?jump:jump*.37)+'%)'},{transform:'translateY(0)'}]
    const play=node.animate(frames,{duration:full?185:145,easing:'cubic-bezier(.16,.76,.25,1)'})
    moving.set(node,play)
    play.onfinish=play.oncancel=()=>{if(moving.get(node)===play)moving.delete(node)}
  }
  function stopMotion(){for(const play of moving.values())play.cancel();moving.clear()}
  listen(quiet,'change',stopMotion)
  // Keep the actual decoded nodes for the next turn. Each plate owns its
  // images so showing one view can never detach it from another layer.
  const cache=new Map(plates.map(plate=>[plate,new Map()]))
  const limit=Math.max(1,Math.floor(12/plates.length))
  const prepare=(plate,item,low=false)=>{
    const views=cache.get(plate),src=item.views[plate.dataset.layer]
    let entry=views.get(src)
    if(entry){
      // A warmup can become the current choice partway through decoding.
      if(!low)entry.image.fetchPriority='auto'
      views.delete(src)
      views.set(src,entry)
      return entry
    }
    const current=plate.querySelector('img')
    const image=current?.getAttribute('src')===src?current:new win.Image()
    if(image!==current){
      image.alt=''
      image.decoding='async'
      if(low)image.fetchPriority='low'
      image.src=src
    }
    entry={image,ready:false}
    views.set(src,entry)
    if(views.size>limit)views.delete(views.keys().next().value)
    entry.decoded=image.decode().then(()=>{
      entry.ready=true
      return true
    },()=>{
      if(views.get(src)===entry)views.delete(src)
      return false
    })
    return entry
  }
  let near
  if(options.preload&&items.length<=limit&&!win.navigator?.connection?.saveData){
    const warm=()=>{
      near?.disconnect()
      if(!alive)return
      for(const plate of plates)for(const item of items)prepare(plate,item,true)
    }
    if(win.IntersectionObserver){
      near=new win.IntersectionObserver(entries=>{
        if(entries.some(entry=>entry.isIntersecting))warm()
      },{rootMargin:'460px 0px'})
      near.observe(root)
    }else warm()
  }
  function show(plate,selected,animate){
    const part=lookup.get(plate.dataset.layer)
    if(plate.dataset.selection===selected.key){
      q.delete(plate)
      return
    }
    if(q.get(plate)?.selected===selected)return
    if(!animate&&!plate.dataset.failed&&plate.querySelector('img')?.getAttribute('src')===selected.views[part.key]){
      q.delete(plate)
      plate.dataset.selection=selected.key
      return
    }
    const token={selected}
    q.set(plate,token)
    const entry=prepare(plate,selected)
    function paint(ok){
      if(!alive||q.get(plate)!==token||state.get(part.key)!==selected)return
      q.delete(plate)
      if(!ok){
        plate.dataset.failed='true'
        plate.removeAttribute('data-selection')
        // Do not show the previous choice under a new name.
        plate.replaceChildren()
        return
      }
      plate.replaceChildren(entry.image)
      plate.dataset.selection=selected.key
      delete plate.dataset.failed
      if(animate){
        move(entry.image,part,true)
        for(const lifted of plates){
          if(lifted===plate||!part.supports?.includes(lifted.dataset.layer))continue
          const next=lifted.querySelector('img')
          if(next)move(next,lookup.get(lifted.dataset.layer),false)
        }
      }
    }
    if(entry.ready)paint(true)
    else entry.decoded.then(paint)
  }
  function refresh(changed,notify=true){
    const chosen=Object.fromEntries(state)
    for(const tab of targets){
      const key=tab.dataset.target
      tab.setAttribute('aria-pressed',String(key===active.key))
      tab.querySelector('[data-name]').textContent=chosen[key].name
      tab.disabled=false
    }
    for(const button of samples){
      const key=button.dataset.sample
      button.disabled=false
      button.setAttribute('aria-pressed',String(chosen[active.key].key===key))
      button.dataset.assigned=parts.filter(p=>chosen[p.key].key===key).map(v=>v.key).join(' ')
    }
    for(const layer of plates)show(layer,state.get(layer.dataset.layer),Boolean(changed))
    if(notice&&notify)notice.textContent=announce(chosen,active)
    if(visual)visual.setAttribute('aria-label',describe(chosen))
    root.dataset.current=active.key
    onChange(chosen,active,changed)
  }
  for(const tab of targets)listen(tab,'click',()=>{
    active=lookup.get(tab.dataset.target)
    refresh(null)
  })
  for(const button of samples)listen(button,'click',()=>{
    const part=active
    select(part.key,button.dataset.sample)
    if(options.advance!==false)active=parts[(parts.indexOf(part)+1)%parts.length]
    refresh(part)
  })
  refresh(null,false)
  root.classList.add('interactive')
  return ()=>{
    alive=false
    stopMotion()
    near?.disconnect()
    cache.clear()
    q.clear()
    events.abort()
    generated?.remove()
    root.classList.remove('interactive')
    for(const tab of [...targets,...samples]){
      tab.disabled=true
      tab.removeAttribute('aria-pressed')
    }
  }
}
