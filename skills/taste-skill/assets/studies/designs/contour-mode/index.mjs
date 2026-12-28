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
  const stage = make('div', 'contour-mode', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  let progress = 0, target = 0, frame = 0, last = 0
  const duration = Math.max(0, Number(options.duration ?? 1040) || 0)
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
  const objects=Array.isArray(options.objects) ? options.objects : []
  const labels=[options.night || 'Dark', options.lines || 'Contours', options.day || 'Daylight']
  stage.style.setProperty('--ink', options.ink || '#171819')
  stage.style.setProperty('--paper', options.paper || '#f6f2e6')
  stage.style.setProperty('--light', options.light || '#ff708d')
  const board=make('div','fill board',stage)
  make('div','fill grid',board)
  const hidden=make('div','originals',board)
  hidden.hidden=true
  const sideA=make('div','fill facet left',board)
  const sideB=make('div','fill facet right',board)
  make('h2','title',board,options.heading)
  const date=make('span','date',board)
  const detail=make('p','detail',board)
  const object=make('div','object',board)
  object.setAttribute('role','img')
  const controls=make('div','controls',board)
  const previous=make('button','previous',controls,'←')
  previous.setAttribute('aria-label',options.previous || 'Previous')
  const title=make('span','current',controls)
  title.setAttribute('aria-live','polite')
  const next=make('button','next',controls,'→')
  next.setAttribute('aria-label',options.next || 'Next')
  const cycle=make('button','cycle',board)
  let current=0,mode=0,requested=0
  const originals=objects.map(item=>{
    const img=picture(hidden,item.image)
    listen(img,'load',()=>{if(originals[current]===img)paint()})
    return img
  })
  // Derive luminance and the silhouette at the same resolution so that
  // highlights and outlines remain registered to the photographed body.
  function sample(image) {
    const source=doc.createElement('canvas'),stroke=doc.createElement('canvas')
    const h=source.height=stroke.height=680
    const w=source.width=stroke.width=Math.max(1,Math.min(1400,Math.round(h*image.naturalWidth/image.naturalHeight)))
    const context=source.getContext('2d',{willReadFrequently:true})
    const lines=stroke.getContext('2d')
    context.drawImage(image,0,0,w,h)
    let data
    try {data=context.getImageData(0,0,w,h)} catch {return null}
    const pixels=data.data
    const trace=lines.createImageData(w,h)
    const result=trace.data
    const grey=new Float32Array(w*h)
    const tint=win.getComputedStyle(cycle).getPropertyValue('--light').trim() || '#ff708d'
    for(let i=0;i<grey.length;i++){
      const n=i*4
      const r=pixels[n],g=pixels[n+1],b=pixels[n+2]
      const saturation=Math.max(r,g,b)-Math.min(r,g,b)
      if(options.isolate)pixels[n+3]*=ease((saturation-5)/16)
      grey[i]=(.29*r+.59*g+.12*b)*pixels[n+3]/255
    }
    for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
      const i=y*w+x
      const horizontal=grey[i+2]-grey[i-2]
      const vertical=grey[i+2*w]-grey[i-2*w]
      const energy=Math.sqrt(horizontal*horizontal+vertical*vertical)
      const band=Math.abs((grey[i]%23)-11.5)
      const contour=1-ease((band-1)/2)
      const strength=clamp(.015*energy-.035)+contour*.54
      result[i*4+3]=255*strength
    }
    context.putImageData(data,0,0)
    lines.putImageData(trace,0,0)
    lines.globalCompositeOperation='source-in'
    lines.fillStyle=tint
    lines.fillRect(0,0,w,h)
    return [source,stroke]
  }
  function paint() {
    const image=originals[current]
    if(!image?.naturalWidth)return
    const textures=sample(image)
    if(!textures)return
    for(const plane of [sideA,sideB,object]){
      plane.replaceChildren()
      for(const [i,texture] of textures.entries()){
        const surface=make('canvas',i?'contour':'color',plane)
        surface.width=texture.width;surface.height=texture.height
        surface.getContext('2d').drawImage(texture,0,0)
      }
    }
  }
  function show(i) {
    if(!objects.length){controls.hidden=true;return}
    current=(i+objects.length)%objects.length
    const item=objects[current]
    title.textContent=item.title
    object.setAttribute('aria-label',item.title)
    date.textContent=item.date || ''
    detail.textContent=item.detail
    previous.hidden=next.hidden=objects.length<2
    object.replaceChildren()
    sideA.replaceChildren()
    sideB.replaceChildren()
    paint()
  }
  function switchMode(){
    if(target){go(0);return}
    requested=(mode+1)%3
    go(1)
  }
  listen(cycle,'click',switchMode)
  listen(next,'click',()=>show(current+1))
  listen(previous,'click',()=>show(current-1))
  listen(stage,'keydown',e=>{
    if(e.key==='Escape'){
      if(target)go(0)
      else if(mode){requested=0;go(1)}
    }
    if(e.key==='ArrowRight'||e.key==='ArrowLeft') {
      e.preventDefault();show(current+(e.key==='ArrowRight'?1:-1))
    }
  })
  show(0)
  function draw(p) {
    if(p===1){mode=requested;progress=target=p=0}
    const t=ease(p)
    const weight=i=>(mode===i?1-t:0)+(requested===i?t:0)
    const outline=weight(1),lit=weight(2)
    board.style.setProperty('--edge',String(outline))
    board.style.setProperty('--day',lit*100+'%')
    board.style.setProperty('--glow',outline*100+'%')
    board.style.setProperty('--base',(mode===1?ease((p-.2)/.8):1-ease(p/.66))+'')
    const index=target?requested:mode
    cycle.textContent=labels[(index+1)%3]+' ◒'
    cycle.setAttribute('aria-label',labels[index]+' → '+labels[(index+1)%3])
    board.dataset.theme=String(index)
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
