// The ruler is calculated in the viewport. It never needs a million-pixel DOM strip.
export function mount(root, options){
  const d=root.ownerDocument, w=d.defaultView
  const motion=w.matchMedia('(prefers-reduced-motion: reduce)')
  const events=new w.AbortController()
  const listen=(el,name,fn,opts={})=>el.addEventListener(name,fn,{...opts,signal:events.signal})
  const make=(parent,tag,cn,value)=>{
    const el=d.createElement(tag)
    el.className=cn
    if(value!=null)el.textContent=value
    parent.append(el)
    return el
  }
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
  const o=options, items=(o.points||[]).filter(p=>Number.isFinite(p.age))
  const host=make(root,'section','deep-ruler')
  host.setAttribute('aria-label',o.label||o.title)
  if(!items.length)return ()=>host.remove()
  for(const name of ['ink','paper','accent','typeface','legend']){
    if(o[name])host.style.setProperty('--dr-'+name,o[name])
  }
  const factor=clamp(Number(o.pixels)||20,.000001,1e8)
  const origin=items[0].age, direction=items.at(-1).age<origin?-1:1
  const positions=items.map(x=>Math.max(0,direction*(x.age-origin)*factor))
  const end=positions.at(-1)
  const fmt=new Intl.NumberFormat(o.locale||'en',{maximumFractionDigits:clamp(o.decimals??1,0,9)})
  const format=n=>fmt.format(n)
  const age=x=>origin+direction*x/factor
  const header=make(host,'header','dr-head')
  make(header,'h2','dr-title',o.title)
  const nav=make(header,'nav','dr-nav')
  nav.setAttribute('aria-label',o.indexLabel||o.title)
  const button=(container,text,label,action)=>{
    const b=make(container,'button','',text)
    b.type='button'
    b.setAttribute('aria-label',label)
    b.title=label
    listen(b,'click',action)
    return b
  }
  const indices=items.map((s,i)=>button(nav,String(i+1).padStart(2,'0'),s.title.replace(/\s+/g,' '),()=>go(i)))
  make(header,'span','dr-caption',o.caption)
  const plane=make(host,'div','dr-plane')
  plane.tabIndex=0
  plane.setAttribute('role','group')
  plane.setAttribute('aria-label',o.description||o.title)
  const gap=make(plane,'div','dr-space')
  gap.setAttribute('aria-hidden','true')
  const between=make(gap,'span','dr-since')
  make(gap,'span','dr-units',o.unit)
  const sheets=items.map((entry,i)=>{
    const card=make(plane,'article','dr-entry')
    const pic=make(card,'figure','dr-photo')
    const im=make(pic,'img','')
    im.alt=entry.alt||''
    im.draggable=false
    im.decoding='async'
    if(i===o.start||i===0)im.fetchPriority='high'
    if(entry.src)im.src=entry.src
    const text=make(card,'div','dr-copy')
    const heading=make(text,'h3','dr-heading',entry.title)
    make(text,'p','dr-note',entry.body)
    return {card,im,heading}
  })
  const foot=make(host,'footer','dr-foot')
  const base=make(foot,'div','dr-scale')
  const prev=button(base,'←',o.previous,()=>go(closest(-1)))
  const readout=make(base,'span','dr-status')
  const next=button(base,'→',o.next,()=>go(closest(1)))
  const ticks=make(foot,'canvas','dr-graduation')
  ticks.setAttribute('aria-hidden','true')
  const ctx=ticks.getContext('2d')
  const rail=make(foot,'input','dr-range')
  rail.type='range'
  rail.min=0;rail.max=String(Math.max(1,end));rail.step='any'
  rail.setAttribute('aria-label',o.description||o.title)
  make(foot,'span','dr-detail',o.description)
  make(foot,'span','dr-detail dr-end',new Intl.NumberFormat(o.locale||'en',{maximumSignificantDigits:4}).format(1/factor)+' '+o.scaleNote)
  let index=-1,value=positions[clamp(Math.round(o.start||0),0,items.length-1)]
  let anim=0,flight=-1,drag=null,stopped=false,width=1,box=1,widths=[],px=1,ruleW=1,ruleH=1
  let style,major,step
  function ruler(){
    ctx.clearRect(0,0,ruleW,ruleH)
    ctx.fillStyle=style.color
    ctx.font=style.fontSize+' '+style.fontFamily
    ctx.textAlign='center'
    ctx.textBaseline='top'
    const center=ruleW*.5
    const t=step/10
    const first=Math.ceil((value-center)/t), last=Math.floor((value+center)/t)
    for(let i=first;i<=last;i++){
      const delta=i*t
      if(delta<0||delta>end+.001)continue
      const x=Math.round(center+delta-value)
      const main=i%10===0
      ctx.globalAlpha=main?.8:.45
      ctx.fillRect(x,0,1,ruleH*(main?.38:i%5===0?.28:.15))
      if(main)ctx.fillText(format(age(delta)),x,ruleH*.5)
    }
    ctx.globalAlpha=1
    ctx.fillStyle=style.getPropertyValue('--dr-accent').trim()||style.color
    ctx.beginPath()
    ctx.moveTo(center,0);ctx.lineTo(center-5,8);ctx.lineTo(center+5,8);ctx.fill()
  }
  function closest(sign){
    if(flight>=0)return clamp(flight+sign,0,items.length-1)
    if(sign>0){const after=positions.findIndex(p=>p>value+.5);return after<0?items.length-1:after}
    return Math.max(0,positions.findLastIndex(p=>p<value-.5))
  }
  function render(nextValue,notify=true){
    value=clamp(nextValue,0,end)
    let match=0,dist=Infinity
    for(let i=0;i<positions.length;i++){
      let offset=positions[i]-value
      const a=Math.abs(offset)
      if(a<dist){dist=a;match=i}
      const {card,im}=sheets[i]
      const visible=a<width*.51+widths[i]*.5
      card.hidden=!visible
      if(!visible)continue
      card.style.transform='translate3d('+offset+'px,0,0)'
      if(!motion.matches)im.style.transform='translate3d('+clamp(-offset/width*10,-6,6)+'%,0,0) scale(1.13)'
      else im.style.transform='none'
    }
    const empty=clamp((dist/width-.84)*5,0,1)
    gap.style.opacity=String(empty)
    const n=age(value),label=Math.abs(n)<.00001?o.today:format(n)+' '+o.unit
    if(empty>0)between.textContent=format(n)
    readout.textContent=label
    rail.value=String(value)
    rail.setAttribute('aria-valuetext',label)
    prev.disabled=value<=.01;next.disabled=value>=end-.01
    if(index!==match){
      index=match
      indices.forEach((b,i)=>{
        if(i===match)b.setAttribute('aria-current','step')
        else b.removeAttribute('aria-current')
        sheets[i].card.setAttribute('aria-hidden',String(i!==match))
      })
      const b=indices[match]
      if(b.offsetLeft<nav.scrollLeft||b.offsetLeft+b.offsetWidth>nav.scrollLeft+nav.clientWidth)
        nav.scrollLeft=b.offsetLeft+b.offsetWidth/2-nav.clientWidth/2
      if(notify)o.onChange?.(index,items[index])
    }
    ruler()
    if(notify)o.onPosition?.(n)
  }
  function measure(){
    if(stopped)return
    width=Math.max(plane.clientWidth,1)
    box=Math.min(width*.91,plane.clientHeight*1.98)
    widths=positions.map((x,i)=>{
      const room=Math.min(x-(positions[i-1]??-Infinity),(positions[i+1]??Infinity)-x)
      const card=sheets[i].card
      const span=Math.min(width*.96,Math.max(Math.min(box,width),width*.68),Math.max(room*.9,Math.min(395,width*.94)))
      card.style.width=span+'px'
      card.style.marginLeft=(-span/2)+'px'
      card.style.setProperty('--dr-span',span+'px')
      return span
    })
    ruleW=Math.max(ticks.clientWidth,1);ruleH=Math.max(ticks.clientHeight,1)
    px=Math.min(w.devicePixelRatio||1,2)
    ticks.width=Math.ceil(px*ruleW);ticks.height=Math.ceil(px*ruleH)
    ctx.setTransform(px,0,0,px,0,0)
    style=w.getComputedStyle(ticks)
    major=Math.max(.0000001,Math.abs(Number(o.tick)||10))
    if(major*factor<100)major*=Math.ceil(100/(major*factor))
    step=major*factor
    render(value,false)
  }
  function cancel(){
    w.cancelAnimationFrame(anim)
    anim=0;flight=-1
  }
  function go(i){
    cancel()
    const from=value,to=positions[i]
    const ms=motion.matches?0:clamp(Number(o.duration??1250),0,10000)
    if(!(ms>0)||Math.abs(to-from)<.5)return render(to)
    flight=i
    const start=w.performance.now()
    const draw=now=>{
      if(stopped)return
      const t=clamp((now-start)/ms,0,1)
      const ease=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2
      render(from+(to-from)*ease)
      if(t<1)anim=w.requestAnimationFrame(draw)
      else cancel()
    }
    anim=w.requestAnimationFrame(draw)
  }
  listen(rail,'input',()=>{cancel();render(rail.valueAsNumber)})
  listen(host,'keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return
    const i=({Home:0,End:items.length-1,ArrowRight:closest(1),ArrowLeft:closest(-1)})[e.key]
    if(typeof i!=='number')return
    e.preventDefault()
    go(i)
  })
  listen(plane,'wheel',e=>{
    if(e.ctrlKey)return
    let x=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode===1?24:e.deltaMode===2?width:1)
    if(!x||value<=0&&x<0||value>=end&&x>0)return
    e.preventDefault()
    cancel();render(value+x)
  },{passive:false})
  listen(plane,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    cancel()
    plane.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,from:value,scale:width/Math.max(plane.getBoundingClientRect().width,1)}
  })
  listen(plane,'pointermove',e=>{
    if(e.pointerId===drag?.id)render(drag.from+(drag.x-e.clientX)*drag.scale)
  })
  listen(plane,'lostpointercapture',()=>{drag=null})
  listen(motion,'change',()=>{
    const i=flight
    cancel()
    render(i>=0?positions[i]:value)
  })
  const ro=new w.ResizeObserver(measure)
  ro.observe(host)
  measure()
  d.fonts?.ready.then(()=>{if(!stopped)measure()})
  return ()=>{
    stopped=true
    cancel();events.abort();ro.disconnect()
    host.remove()
  }
}
