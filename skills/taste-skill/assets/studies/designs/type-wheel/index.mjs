import {mod,clamp} from '../_core/motion.mjs'

// A continuous index. Each anchor keeps its own destination across the wrap.
export function mount(root, options) {
  const doc=root.ownerDocument,win=doc.defaultView,stop=new AbortController()
  const listen=(where,type,fn,opts={})=>where.addEventListener(type,fn,{...opts,signal:stop.signal})
  function el(type,className,parent,text){
    const tag=doc.createElement(type)
    tag.className=className
    if(text!=null)tag.textContent=text
    parent.append(tag)
    return tag
  }
  const links=options.items||[]
  if(!links.length)return ()=>{}
  const nav=el('nav','type-wheel',root)
  const list=el('div','tw-list',nav)
  const screen=win.matchMedia('(prefers-reduced-motion: reduce)')
  nav.setAttribute('aria-label',options.label||'Projects')
  nav.style.backgroundColor=options.background||'#e20000'
  nav.style.color=options.ink||'#fff5f0'
  nav.style.fontFamily=options.font||'"Instrument Serif",Georgia,serif'
  nav.tabIndex=0
  function destination(href){
    if(!href)return null
    try{
      const url=new URL(href,doc.baseURI)
      if(['https:','http:','mailto:','tel:'].includes(url.protocol))return url.href
    }catch{ /* Ignore incomplete URLs entered in the editor. */ }
    return null
  }
  const lines=Array.from({length:7},()=>el('a','tw-line',list))
  const live=el('span','tw-live',nav)
  live.setAttribute('aria-live','polite')
  // Demo entries can supply a large image instead of navigating away.
  const detail=el('button','tw-detail',nav)
  detail.type='button'; detail.hidden=true
  detail.setAttribute('aria-label',options.close||'Return to the list')
  const cover=el('img','',detail)
  const caption=el('span','',detail)
  el('span','tw-close',detail,'×')
  const len=links.length
  let active=Math.round(options.start||0),pos=active,old=-1,step=0,shift=0,raf=0,then=0,lastWheel=0,delta=0,drag=null,dead=false
  const index=i=>mod(i,len)
  function draw(){
    const rounded=Math.round(pos)
    lines.forEach((line,i)=>{
      const abs=rounded+i-3,slot=index(abs),item=links[slot],d=abs-pos
      const gain=Math.max(0,1-Math.abs(d))
      if(line.dataset.slot!==String(slot)){
        line.dataset.slot=String(slot)
        line.textContent=item.title
        const href=destination(item.href)
        if(href)line.href=href
        else line.removeAttribute('href')
        line.setAttribute('role',href?'link':'button')
        line.tabIndex=-1
      }
      line.dataset.abs=String(abs)
      line.setAttribute('aria-hidden',String(rounded!==abs))
      line.style.transform='translate3d('+Math.pow(gain,1.3)*shift+'px,'+((d-.5)*step)+'px,0)'
      line.style.opacity=String(Math.pow(clamp(1-Math.abs(d)/2.75),3.45))
      line.style.pointerEvents=Math.abs(d)<1.9?'auto':'none'
    })
    if(!drag&&old!==index(rounded)&&Math.abs(rounded-pos)<.05){
      old=index(rounded)
      live.textContent=links[old].title
      nav.setAttribute('aria-description',live.textContent+' • '+(old+1)+' / '+len)
    }
  }
  function frame(t){
    raf=0
    const dt=then?Math.min(.06,(t-then)/1000):1/60;then=t
    pos+= (active-pos)*(screen.matches?1:1-Math.exp(-dt*13))
    if(Math.abs(active-pos)<.0008)pos=active
    draw()
    if(active!==pos)raf=win.requestAnimationFrame(frame)
    else then=0
  }
  function go(to){
    active=Math.round(to)
    if(!raf)raf=win.requestAnimationFrame(frame)
  }
  function visit(){
    const i=index(Math.round(active)),item=links[i]
    if(options.onSelect){options.onSelect(item,i);return}
    if(item.href){
      const href=destination(item.href)
      if(href)win.location.assign(href)
    }else if(item.src){
      cover.src=item.src;cover.alt=item.alt||''
      caption.textContent=item.title
      detail.hidden=false;list.inert=true;detail.focus({preventScroll:true})
    }
  }
  function close(){detail.hidden=true;list.inert=false;nav.focus({preventScroll:true})}
  let closing=false
  listen(detail,'pointerdown',()=>{closing=true})
  listen(detail,'pointercancel',()=>{closing=false})
  listen(detail,'click',e=>{if(closing||!e.detail)close();closing=false})
  listen(nav,'keydown',e=>{
    if(!detail.hidden){if(e.key==='Escape')close();return}
    const dir={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key]
    if(dir)go(active+dir)
    else if(e.key==='Home')go(0)
    else if(e.key==='End')go(len-1)
    else if(e.key==='Enter'||e.key===' ')visit()
    else return
    e.preventDefault()
  })
  listen(nav,'wheel',e=>{
    if(e.ctrlKey||!detail.hidden)return
    e.preventDefault()
    const n=e.deltaY||e.deltaX
    if(Math.sign(n)!==Math.sign(delta)||e.timeStamp-lastWheel>145)delta=0
    delta+=n*(e.deltaMode===1?20:1)
    if(Math.abs(delta)>30&&(!lastWheel||e.timeStamp-lastWheel>105)){
      go(active+Math.sign(delta));delta=0;lastWheel=e.timeStamp
    }
  },{passive:false})
  listen(list,'click',e=>e.preventDefault())
  listen(nav,'pointerdown',e=>{
    if(!detail.hidden||e.button!==0||!e.isPrimary)return
    win.cancelAnimationFrame(raf);raf=then=0
    nav.focus({preventScroll:true})
    drag={id:e.pointerId,y:e.clientY,from:pos,link:e.target.closest('.tw-line')?.dataset.abs}
    nav.setPointerCapture(e.pointerId)
  })
  listen(nav,'pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return
    pos=drag.from+(drag.y-e.clientY)/step
    draw()
  })
  function end(e){
    if(!drag||drag.id!==e.pointerId)return
    const start=drag;drag=null
    if(Math.abs(start.y-e.clientY)<5&&start.link!=null&&e.type==='pointerup'){
      if(+start.link===active)visit()
      go(+start.link)
    }else go(pos)
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(nav,name,end)
  const measure=()=>{
    if(dead)return
    const w=nav.clientWidth,h=nav.clientHeight
    shift=w*(options.indent??.125)
    const pen=doc.createElement('canvas').getContext('2d')
    pen.font='100px '+nav.style.fontFamily
    const widest=Math.max(1,...links.map(it=>pen.measureText(it.title).width/100))
    step=Math.max(1,Math.min(h*(options.scale??.215),(w*.92-shift)/widest))
    list.style.fontSize=step+'px'
    draw()
  }
  const resize=new win.ResizeObserver(measure);resize.observe(nav)
  doc.fonts.ready.then(measure)
  measure()
  return ()=>{dead=true;stop.abort();resize.disconnect();win.cancelAnimationFrame(raf);nav.remove()}
}
