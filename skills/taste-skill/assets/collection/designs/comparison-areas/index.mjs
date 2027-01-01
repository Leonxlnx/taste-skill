export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
  const num = (n, fallback, min, max) => clamp(Number.isFinite(n) ? n : fallback, min, max)
  const create = (tag, cls, parent, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const cleanups = []
  const listen = (element, name, fn, config) => {
    element.addEventListener(name, fn, config)
    cleanups.push(() => element.removeEventListener(name, fn, config))
  }
  let alive = true
  const host = create('div', 'comparison-areas', root)
  if (typeof options.font==='string' && options.font.length<=120) host.style.fontFamily=options.font
  function dispose() {
    if (!alive) return
    alive = false
    for (const release of cleanups.splice(0)) release()
    host.remove()
  }
  function observe(layout) {
    let width = 0, height = 0
    const apply = () => {
      const w = host.clientWidth, h = host.clientHeight
      if (!alive || !w || !h || (width === w && height === h)) return
      width=w; height=h
      layout(w,h)
    }
    const observer = new win.ResizeObserver(apply)
    observer.observe(host)
    cleanups.push(() => observer.disconnect())
    apply()
  }
  const areas=(options.items || []).filter(a=>a&&Number.isFinite(a.x)&&Number.isFinite(a.y)&&a.x>0&&a.y>0)
    .sort((a,b)=>a.x*a.y-b.x*b.y).slice(0,8)
  const plot=create('div','plot',host)
  host.setAttribute('role','group')
  host.setAttribute('aria-label',options.caption || 'Comparison')
  host.style.backgroundColor=options.paper
  host.style.color=options.ink
  host.style.setProperty('--axis',options.axis)
  host.style.setProperty('--tag',options.label)
  host.style.setProperty('--type',options.labelText)
  for(const [cls,legend] of [['horizontal',options.xLabel],['vertical',options.yLabel]]){
    const axis=create('div','measure '+cls,plot)
    create('i','',axis);create('span','',axis,legend);create('i','',axis)
  }
  let chosen=null,hover=null
  const activate=()=>{
    for(const entry of entries){
      entry.plane.classList.toggle('on',(hover || chosen)===entry)
      entry.reading.setAttribute('aria-pressed',String(chosen===entry))
    }
  }
  const entries=areas.map((a,i)=>{
    const plane=create('div','plane',plot)
    plane.style.setProperty('--fill',a.fill)
    plane.style.color=a.color || options.ink
    plane.style.zIndex=String(areas.length-i)
    const reading=create('button','reading',plane)
    reading.type='button'
    if(a.tag)create('small','',reading,a.tag)
    create('b','',reading,a.name)
    create('span','',reading,a.detail || a.x.toLocaleString('en')+' × '+a.y.toLocaleString('en'))
    reading.setAttribute('aria-label',a.name+' · '+options.xLabel+' '+a.x+' · '+options.yLabel+' '+a.y+(a.detail?' · '+a.detail:''))
    const entry={plane,reading,a}
    listen(reading,'click',()=>{
      chosen=chosen===entry?null:entry
      hover=null;activate();options.onSelect?.(chosen?.a || null)
    })
    listen(reading,'pointerenter',e=>{ if(e.pointerType!=='touch'){ hover=entry;activate() } })
    listen(reading,'pointerleave',()=>{hover=null;activate()})
    listen(reading,'keydown',e=>{ if(e.key==='Escape'){ chosen=null;hover=null;activate();options.onSelect?.(null) } })
    return entry
  })
  activate()
  function layout(w,h){
    const gap=clamp(Math.min(w,h)*.06,15,37)
    const m=Math.min(w*.042,h*.08)
    const pw=w-2*m-gap,ph=Math.min(h-2*m-gap,w*(w>=h?.415:1.35))
    if(pw<=0||ph<=0)return
    Object.assign(plot.style,{width:pw+'px',height:ph+'px',left:m+gap+'px',top:((h-ph-gap)/2)+'px',fontSize:clamp(pw/91,9,15)+'px'})
    plot.style.setProperty('--gap',gap+'px')
    plot.style.setProperty('--axis-length',(ph+gap)+'px')
    plot.style.setProperty('--radius',clamp(num(options.rounding,16,0,120),0,Math.min(pw,ph)*.12)+'px')
    const mx=Math.max(1,...areas.map(a=>a.x)),my=Math.max(1,...areas.map(a=>a.y))
    let usedX=0,usedY=0
    for(const {a,plane,reading} of entries){
      const x=a.x/mx*pw, y=a.y/my*ph
      Object.assign(plane.style,{width:x+'px',height:y+'px'})
      const right=x-usedX,above=y-usedY
      const top=above>0 && (right<=0 || (right<135 && above>68) || above>right*1.54)
      const dx=top?0:usedX, rw=top?x:right, rh=top?above:y
      const pad=Math.min(Math.max(6,Math.min(pw*.033,ph*.062)),Math.min(rw,rh)*.12)
      const availW=Math.max(1,rw-2*pad), availH=Math.max(1,rh-2*pad)
      let font=clamp(Math.min(pw/40,ph/11),13,33)*num(options.scale,1,.6,2)
      Object.assign(reading.style,{width:availW+'px',left:(dx+pad)+'px',top:pad+'px',height:'auto',fontSize:font+'px'})
      while(font>8 && (reading.scrollHeight>Math.ceil(availH)+1 || reading.scrollWidth>Math.ceil(availW)+1)){font-=.5;reading.style.fontSize=font+'px'}
      reading.style.height=availH+'px'
      usedX=Math.max(x,usedX);usedY=Math.max(y,usedY)
    }
  }
  observe(layout)
  doc.fonts?.ready.then(()=>{if(alive)layout(host.clientWidth,host.clientHeight)})
  return dispose
}
