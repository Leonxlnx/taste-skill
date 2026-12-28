export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const listeners = new win.AbortController()
  const listen = (element, type, fn) => element.addEventListener(type, fn, {signal:listeners.signal})
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  function make(tag, name, parent, text) {
    const node = doc.createElement(tag)
    node.className = name
    if (tag === 'button') node.type = 'button'
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  function picture(parent, path, alt = '') {
    const img = make('img', 'photo', parent)
    img.alt = alt
    img.draggable = false
    if (typeof path === 'string' && path.trim()) {
      try {
        const url = new win.URL(path, doc.baseURI)
        if ((url.origin === win.location.origin && ['http:', 'https:', 'file:', 'blob:'].includes(url.protocol)) ||
            /^data:image\/(?:png|webp|jpeg|gif|avif);base64,/i.test(path)) img.src = url.href
      } catch { /* Leave the fallback color in place for invalid paths. */ }
    }
    return img
  }
  const stage = make('div', 'cloud-atlas', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  let progress = 0, target = 0, frame = 0, last = 0
  const duration = Math.max(0, Number(options.duration ?? 2480) || 0)
  function tick(now) {
    frame = 0
    const step = reduce.matches || !duration ? 1 : Math.max(0, now - last) / duration
    last = now
    progress = target > progress ? Math.min(target, progress + step) : Math.max(target, progress - step)
    draw(progress)
    if (progress !== target) frame = win.requestAnimationFrame(tick)
  }
  function go(to) {
    target = to
    if (frame) win.cancelAnimationFrame(frame)
    last = win.performance.now()
    tick(last)
  }
  const places=Array.isArray(options.places)?options.places:[]
  stage.style.setProperty('--ink', options.ink || '#fef9dd')
  stage.style.setProperty('--paper', options.paper || '#042c2b')
  stage.style.setProperty('--accent', options.accent || '#ffcf73')
  const map=make('div','fill map',stage)
  const island=picture(map,options.map,options.mapDescription)
  const start=make('div','fill atmosphere',stage)
  const bead=make('div','bead',start)
  picture(bead,options.water)
  const dew=make('div','fill dew',start)
  for(let i=0;i<31;i++){
    const drop=make('i','drop',dew)
    const angle=i*2.399963, distance=.2+Math.sqrt(i/31)*.39
    drop.style.left=(50+100*distance*Math.cos(angle))+'%'
    drop.style.top=(50+100*distance*Math.sin(angle))+'%'
    drop.style.width=(.5+(i*7%12)*.28)+'cqw'
  }
  const cloud=picture(stage,options.clouds)
  cloud.hidden=true
  const screen=make('canvas','fill clouds',stage)
  screen.setAttribute('aria-hidden','true')
  const context=screen.getContext('2d',{willReadFrequently:true})
  const card=make('div','copy',stage)
  const heading=make('h2','heading',card)
  const text=make('p','body',card)
  const toggle=make('button','toggle',card)
  let current=0, cloudPixels, heights, exposed
  const points=places.map((place,i)=>{
    const point=make('button','point',map)
    point.setAttribute('aria-label',place.title)
    listen(point,'click',()=>{current=i;draw(progress)})
    return point
  })
  function sample() {
    const w=screen.width,h=screen.height
    const ratio=Math.max(w/cloud.naturalWidth,h/cloud.naturalHeight)
    const sw=w/ratio,sh=h/ratio
    context.drawImage(cloud,(cloud.naturalWidth-sw)/2,(cloud.naturalHeight-sh)/2,sw,sh,0,0,w,h)
    try { cloudPixels=context.getImageData(0,0,w,h) }catch { return false }
    heights=new Float32Array(w*h)
    const data=cloudPixels.data
    for(let i=0;i<heights.length;i++){
      const u=i%w/w-.5,v=(i/w|0)/h-.5
      const shade=(data[i*4]+data[i*4+1]+data[i*4+2])/765
      heights[i]=Math.hypot(u,v)*.92+(shade-.75)*.5
    }
    return true
  }
  function clouds(amount){
    screen.hidden=amount<=0||amount>=1||!cloud.naturalWidth
    if(screen.hidden)return
    const size=Math.min(1,1060/Math.max(1,stage.clientWidth),990/Math.max(1,stage.clientHeight))
    const w=Math.min(1060,Math.max(1,Math.round(stage.clientWidth*size)))
    const h=Math.min(990,Math.max(1,Math.round(stage.clientHeight*size)))
    if(screen.width!==w||screen.height!==h){screen.width=w;screen.height=h;cloudPixels=null}
    if(!cloudPixels&&!sample())return
    const threshold=ease((amount-.43)/.57)*1.03-.17
    const data=cloudPixels.data
    for(let i=0;i<heights.length;i++)data[i*4+3]=255*ease((heights[i]-threshold)/.11)
    context.putImageData(cloudPixels,0,0)
    screen.style.transform='scale('+(1.33-amount*.32)+')'
    screen.style.opacity=String(ease(amount/.32))
  }
  listen(cloud,'load',()=>{cloudPixels=null;draw(progress)})
  listen(island,'load',()=>draw(progress))
  listen(toggle,'click',()=>go(1-target))
  listen(stage,'keydown',e=>{
    if(e.key==='Escape'){go(0);toggle.focus({preventScroll:true})}
    if(progress===1&&places.length&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){
      e.preventDefault()
      current=(current+(e.key==='ArrowRight'?1:-1)+places.length)%places.length
      points[current].focus({preventScroll:true})
      draw(progress)
    }
  })
  function draw(p) {
    const q=ease((p-.025)/.42)
    const water=ease((p-.235)/.225)
    const landing=ease((p-.59)/.41)
    const width=stage.clientWidth,height=stage.clientHeight
    const active=p>.61
    if(exposed!==active || active){
      const selection=active?places[current]:null
      heading.textContent=selection?.title || options.heading
      text.textContent=selection?.copy || options.intro
      exposed=active
    }
    toggle.textContent=target?'← '+(options.back || 'Back'):(options.enter || 'Open')+' ↗'
    toggle.setAttribute('aria-expanded',String(!!target))
    map.hidden=p<.55
    map.inert=p!==1
    map.style.transform='scale('+(1.28-.28*landing)+') rotate('+(-8+8*landing)+'deg)'
    if(island.naturalWidth&&width&&height){
      const ratio=Math.max(width/island.naturalWidth,height/island.naturalHeight)
      points.forEach((point,i)=>{
        const entry=places[i]
        const x=width*.5+(clamp(entry.x)-.5)*island.naturalWidth*ratio
        const y=height*.5+(clamp(entry.y)-.5)*island.naturalHeight*ratio
        point.style.left=Math.max(25,Math.min(width-25,x))+'px'
        point.style.top=Math.max(25,Math.min(height-25,y))+'px'
        point.style.opacity=String(ease((p-.79-i*.018)/.13))
        point.setAttribute('aria-pressed',String(i===current))
      })
    }
    start.hidden=p>=.62
    start.style.setProperty('--mix',water*100+'%')
    bead.style.transform='translate(-50%,-50%) scale('+(1-.57*q+.43*water)+')'
    bead.firstElementChild.style.opacity=String(1-.95*water)
    dew.style.opacity=String(water)
    dew.style.transform='scale('+(.62+.52*q)+')'
    card.style.opacity=String((1-ease(p/.2))+ease((p-.81)/.19))
    card.style.transform='translateY('+Math.sin(p*Math.PI)*42+'%)'
    clouds(clamp((p-.37)/.63))
  }
  const resize = new win.ResizeObserver(() => draw(progress))
  resize.observe(stage)
  draw(progress)
  return () => {
    listeners.abort()
    resize.disconnect()
    if (frame) win.cancelAnimationFrame(frame)
    stage.remove()
  }
}
