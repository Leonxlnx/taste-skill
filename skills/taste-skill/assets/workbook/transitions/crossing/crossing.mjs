// Join two views already in reading order. Never move a focus target or
// depend on scroll direction, elapsed time or a previous visit to the page.
const clamp=n=>Math.max(0,Math.min(1,n))
const idle=Object.freeze({current:null,refresh(){},dispose(){}})

export function crossing(stage,{from,to,layer,paint,minWidth=720,at=.5}) {
  const doc=stage.ownerDocument, view=doc.defaultView
  const inside=node=>node&&node!==stage&&stage.contains(node)
  if(!view?.matchMedia||!view.requestAnimationFrame||!inside(from)||!inside(to)||from===to||
    !Number.isFinite(minWidth)||minWidth<0||!Number.isFinite(at)||at<0||at>1)return idle
  // The host supplies a dedicated, initially hidden decoration. Never infer
  // one by copying the contents of either section.
  if(layer&&(layer.parentElement!==stage||!layer.hidden||!layer.hasAttribute('inert')||
    layer.getAttribute('aria-hidden')!=='true'||layer.contains(from)||layer.contains(to)||
    view.getComputedStyle(layer).position!=='absolute'||view.getComputedStyle(stage).position==='static'))return idle

  const media=view.matchMedia('screen and (prefers-reduced-motion: no-preference)')
  if(!media.addEventListener)return idle
  let current=null, pending=null, near=true, disposed=false
  function clear(){
    if(pending!==null)view.cancelAnimationFrame(pending)
    pending=null
    if(!current)return
    current=null
    if(layer){
      layer.hidden=true
      for(const name of ['width','height','move','progress','exit','enter'])
        layer.style.removeProperty('--wb-cross-'+name)
    }
    paint?.(null)
  }
  function draw(){
    pending=null
    if(!stage.isConnected||!inside(from)||!inside(to)||stage.contains(doc.activeElement)||
      (layer&&layer.parentElement!==stage))return clear()
    const root=doc.documentElement, height=root.clientHeight
    if(root.clientWidth<minWidth||stage.clientWidth<minWidth||!height)return clear()
    const a=from.getBoundingClientRect(), b=to.getBoundingClientRect()
    const ay=a.top+a.height/2, by=b.top+b.height/2
    if(by<=ay||Math.min(a.width,a.height,b.width,b.height)<1)return clear()

    // Both endpoints must be reachable even near the top or foot of a page.
    const y=view.scrollY, line=at*height
    const start=Math.max(0,y+ay-line)
    const end=Math.min((doc.scrollingElement??root).scrollHeight-height,y+by-line)
    if(end-start<Math.max(64,.2*height))return clear()
    const progress=clamp((y-start)/(end-start))
    const exit=clamp(progress*1.6), enter=clamp(1-(1-progress)*1.6)
    if(layer){
      const box=stage.getBoundingClientRect()
      const mix=(u,v)=>u+(v-u)*progress
      // Uniform fit keeps the material intact if the two slots differ.
      const scale=mix(Math.min(a.width/b.width,a.height/b.height),1)
      const x=mix(a.left+a.width/2,b.left+b.width/2)-box.left-stage.clientLeft-b.width*scale/2
      const top=mix(ay,by)-box.top-stage.clientTop-b.height*scale/2
      const set=(key,value)=>{
        const name='--wb-cross-'+key
        if(layer.style.getPropertyValue(name)!==String(value))layer.style.setProperty(name,value)
      }
      set('width',b.width+'px')
      set('height',b.height+'px')
      set('move','translate('+x+'px,'+top+'px) scale('+scale+')')
      set('progress',progress)
      set('exit',exit)
      set('enter',enter)
      if(layer.hidden)layer.hidden=false
    }
    if(current?.progress===progress)return
    current={progress,exit,enter}
    paint?.(current)
  }
  function refresh(){
    if(disposed||!near||!media.matches)return clear()
    if(pending===null)pending=view.requestAnimationFrame(draw)
  }
  const resize=view.ResizeObserver&&new view.ResizeObserver(refresh)
  for(const node of [stage,from,to,doc.documentElement])resize?.observe(node)
  const watch=view.IntersectionObserver&&new view.IntersectionObserver(entries=>{
    near=entries[entries.length-1].isIntersecting
    refresh()
  },{rootMargin:'160px'})
  watch?.observe(stage)
  const events=['scroll','resize','pageshow']
  for(const type of events)view.addEventListener(type,refresh,{passive:true})
  stage.addEventListener('focusin',clear)
  stage.addEventListener('focusout',refresh)
  media.addEventListener('change',refresh)
  refresh()
  function dispose(){
    if(disposed)return
    disposed=true
    resize?.disconnect()
    watch?.disconnect()
    for(const type of events)view.removeEventListener(type,refresh)
    stage.removeEventListener('focusin',clear)
    stage.removeEventListener('focusout',refresh)
    media.removeEventListener('change',refresh)
    clear()
  }
  return {get current(){return current},refresh,dispose}
}
