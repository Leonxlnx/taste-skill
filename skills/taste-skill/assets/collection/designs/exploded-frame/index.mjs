// A real picture per position. No morphs, timers driving the scroll bar or
// interpolated pieces. Only the current view and a few recent ones are kept.
const clamp=p=>Math.max(0,Math.min(1,p))
const unit=n=>Number.isFinite(n)&&n>=0&&n<=1
const sides=['left','right']

export function mount(root,options={}) {
  const {frames,description,labels=[],initial=1,mode='press',ratio=1,duration=1100}=options
  if(!Array.isArray(frames)||frames.length<2||frames.length>240||
      frames.some(f=>typeof f!=='string'||!f.trim()))throw Error('Provide 2 to 240 registered views')
  if(!(typeof description==='string'&&description.trim()))throw Error('Add an object description')
  if(!Array.isArray(labels)||labels.length>8||labels.some(x=>!x||!unit(x.x)||!unit(x.y)||
    !sides.includes(x.side)||typeof x.name!=='string'||!x.name.trim()))throw Error('Check the labels on the open frame')
  if(!['press','scroll','controlled'].includes(mode)||!Number.isFinite(ratio)||ratio<=0||
     !unit(initial)||!Number.isFinite(duration)||duration<0)throw Error('Check the assembly options')
  const doc=root.ownerDocument,win=doc.defaultView
  const {pin,range=[0,1]}=options
  if(pin!==undefined&&(mode!=='scroll'||pin?.ownerDocument!==doc||!pin?.parentElement||
      typeof pin.contains!=='function'||!pin.contains(root)))throw Error('Use a containing sticky panel in scroll mode')
  if(!Array.isArray(range)||range.length!==2||!unit(range[0])||!unit(range[1])||
      range[1]<=range[0]||(!pin&&options.range!==undefined))throw Error('Use an increasing pinned range within [0, 1]')
  const track=pin?.parentElement
  const stop=new win.AbortController(),signal=stop.signal
  const quiet=win.matchMedia('(prefers-reduced-motion: reduce)')
  const last=frames.length-1,button=mode==='press'
  const stage=doc.createElement('div')
  stage.className='taste-assembly'
  stage.style.setProperty('--assembly-ratio',String(ratio))
  for(const key of ['paper','font','ink'])if(options[key])stage.style.setProperty('--assembly-'+key,options[key])
  const surface=doc.createElement(button?'button':'div')
  surface.className='ta-surface'
  if(button){
    surface.type='button'
    surface.setAttribute('aria-label',(options.action||'Show layers')+' · '+description)
  }else{
    surface.setAttribute('role','img')
    surface.setAttribute('aria-label',description)
  }
  const subject=doc.createElement('span')
  subject.className='ta-product'
  subject.setAttribute('aria-hidden','true')
  surface.append(subject)
  if(labels.length)surface.setAttribute('data-labels','')
  for(const {name,side,x,y} of labels){
    const tag=doc.createElement('span'),note=doc.createElement('span')
    tag.className='ta-label'
    tag.dataset.side=side
    tag.style.setProperty('--x',100*x+'%')
    tag.style.setProperty('--y',100*y+'%')
    note.className='ta-note'
    note.textContent=name
    tag.append(note)
    subject.append(tag)
  }
  stage.append(surface)
  root.append(stage)
  let current=initial,goal=initial,requested=-1,painted=-1,active
  let drawing=false,tween=0,follow=0,observer
  const cache=new Map(),missing=new Set()
  async function frame(index){
    if(cache.has(index)){
      const image=cache.get(index)
      cache.delete(index)
      cache.set(index,image)
      return image
    }
    const image=new win.Image()
    image.className='ta-image'
    image.alt=''
    image.draggable=false
    image.decoding='async'
    if(options.crossOrigin)image.crossOrigin=options.crossOrigin
    image.src=frames[index]
    await image.decode()
    if(signal.aborted)return
    if(!image.naturalWidth)throw Error('Empty frame')
    cache.set(index,image)
    if(cache.size>6)cache.delete(cache.keys().next().value)
    return image
  }
  async function paint(){
    if(drawing||signal.aborted||requested===painted||missing.has(requested))return
    drawing=true
    const index=requested
    try{
      const image=await frame(index)
      if(!image||signal.aborted)return
      // A late frame is useful while catching up in the same direction.
      // Never cross the new target or flash an intermediate pose in quiet mode.
      if(index!==requested&&(quiet.matches||
        (active&&(index-painted)*(requested-index)<=0)))return
      if(active)active.replaceWith(image)
      else subject.prepend(image)
      active=image
      painted=index
      surface.dataset.frame=String(index)
      surface.toggleAttribute('data-open',index===last)
      if(button)surface.setAttribute('aria-pressed',String(index>=last/2))
    }catch(error){
      if(!signal.aborted){
        missing.add(index)
        // Keep the last complete view on a dropped request. If the poster is
        // missing, a valid endpoint can still communicate the product.
        if(!active&&requested===index&&!missing.has(index===0?last:0))requested=index===0?last:0
        options.onFailure?.(error,index)
      }
    }finally{
      drawing=false
      if(index!==requested)void paint()
    }
    if(!signal.aborted&&painted===index)options.onFrame?.(index,last+1)
  }
  const draw=p=>{
    current=clamp(p)
    requested=Math.round(current*last)
    void paint()
  }
  function cancel(){
    if(tween)win.cancelAnimationFrame(tween)
    tween=0
  }
  function show(progress){
    if(!Number.isFinite(progress)||signal.aborted)return
    cancel()
    draw(goal=clamp(progress))
  }
  function playTo(progress){
    if(!Number.isFinite(progress)||signal.aborted)return
    cancel()
    const from=active?painted/last:current,to=clamp(progress),delta=to-from
    const travel=duration*Math.abs(delta)
    goal=to
    if(!travel||quiet.matches)return show(to)
    let began
    function step(time){
      if(signal.aborted)return
      began??=time
      const t=clamp((time-began)/travel)
      draw(from+delta*(.5-.5*Math.cos(t*Math.PI)))
      tween=t<1?win.requestAnimationFrame(step):0
    }
    tween=win.requestAnimationFrame(step)
  }
  function measure(){
    follow=0
    if(quiet.matches||signal.aborted)return
    if(pin){
      const section=track.getBoundingClientRect()
      const panel=pin.getBoundingClientRect()
      const style=win.getComputedStyle(pin)
      const inset=Number.parseFloat(style.top)
      const span=section.height-panel.height
      // The stage can be perfectly stationary throughout the turn. Measure
      // its parent and the actual sticky panel, including a fixed nav inset.
      if(style.position!=='sticky'||!Number.isFinite(inset)||panel.height<=0||span<=1){
        show(initial)
        return
      }
      const raw=(inset-section.top)/span
      show((raw-range[0])/(range[1]-range[0]))
      return
    }
    const rect=stage.getBoundingClientRect()
    const h=win.innerHeight
    if(h>0&&rect.height>0)show((h*.82-rect.top-rect.height*.5)/(.64*h))
  }
  function scroll(){
    if(!follow&&!quiet.matches&&!signal.aborted)follow=win.requestAnimationFrame(measure)
  }
  function policy(){
    if(mode==='scroll'){
      if(follow)win.cancelAnimationFrame(follow)
      follow=0
      if(quiet.matches)show(initial)
      else measure()
    }else if(quiet.matches)show(goal)
  }
  if(button)surface.addEventListener('click',()=>playTo(goal>=.5?0:1),{signal})
  if(mode==='scroll'){
    win.addEventListener('scroll',scroll,{passive:true,capture:true,signal})
    win.addEventListener('resize',scroll,{passive:true,signal})
    win.addEventListener('pageshow',scroll,{passive:true,signal})
    if(win.ResizeObserver){
      observer=new win.ResizeObserver(scroll)
      observer.observe(stage)
      if(pin){
        observer.observe(pin)
        observer.observe(track)
        if(doc.body)observer.observe(doc.body)
      }
    }
  }
  quiet.addEventListener('change',policy,{signal})
  root.addEventListener('product:seek',e=>show(e.detail),{signal})
  if(mode==='scroll'&&!quiet.matches)measure()
  if(requested<0)show(initial)
  function remove(){
    if(signal.aborted)return
    stop.abort()
    cancel()
    if(follow)win.cancelAnimationFrame(follow)
    observer?.disconnect()
    cache.clear()
    active=null
    stage.remove()
  }
  return Object.assign(remove,{show,playTo})
}
