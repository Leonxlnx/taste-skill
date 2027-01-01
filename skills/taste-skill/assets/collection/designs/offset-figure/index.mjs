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
  const host = create('div', 'offset-figure', root)
  function dispose() {
    if (!alive) return
    alive = false
    for (const release of cleanups.splice(0)) release()
    host.remove()
  }
  function source(value) {
    if (typeof value !== 'string' || !value.trim()) return ''
    if (/^data:image\/(png|avif|jpeg|webp|gif);base64,/i.test(value)) return value
    try {
      const url = new URL(value, doc.baseURI)
      if (/^(https?|blob):$/.test(url.protocol) || (url.protocol==='file:' && doc.location.protocol==='file:')) return url.href
    } catch {}
    return ''
  }
  function picture(parent, value, alt = '', cls = '') {
    const image = create('img', cls, parent)
    image.alt = alt
    image.draggable = false
    const src = source(value)
    if (src) image.src = src
    else image.hidden = true
    return image
  }
  function spriteSource(node, src, alt, cells, frames = 1) {
    const img = picture(node, src, '', 'art-original')
    const tile = create('canvas', 'art-frame', node)
    tile.setAttribute('role','img')
    tile.setAttribute('aria-label',alt || 'Illustration')
    img.hidden = true
    let previous = -1
    const render = (frame = 0) => {
      if(!alive || !img.naturalWidth || previous === frame)return
      previous = frame
      const w = img.naturalWidth/frames, h = img.naturalHeight
      tile.width = Math.max(1,Math.min(w,Math.round(cells || w)))
      tile.height = Math.max(1,Math.round(h / w * tile.width))
      const context = tile.getContext('2d')
      context.imageSmoothingQuality='high'
      context.drawImage(img,frame*w,0,w,h,0,0,tile.width,tile.height)
      tile.style.opacity='1'
    }
    listen(img,'load',()=>render(0))
    render()
    return {img,tile,render}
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
  const formatter=()=>{
    const digits=Math.floor(num(options.digits,0,0,8))
    const fmt={minimumFractionDigits:digits,maximumFractionDigits:digits}
    try{return new Intl.NumberFormat(options.locale || 'en',fmt)}
    catch{return new Intl.NumberFormat('en',fmt)}
  }
  const format=formatter()
  const label=options.label || ''
  const value=num(options.value,0,-1e16,1e16)
  const text=n=>(options.prefix || '')+format.format(n)+(options.suffix || '')
  const line=create('div','figure-line',host)
  line.setAttribute('role','img')
  line.setAttribute('aria-label',text(value)+' '+label.replace(/\s+/g,' '))
  const number=create('span','digits',line,text(value))
  host.style.color=options.ink
  host.style.backgroundColor=options.paper
  host.style.backgroundImage='linear-gradient(to bottom,'+options.grid+' 1px,transparent 1px),linear-gradient(to right,'+options.grid+' 1px,transparent 1px)'
  number.style.fontFamily=options.font || 'Inter Tight'
  number.style.fontWeight=num(options.weight,500,100,900)
  if(label){
    const wrap=create('span','flag-wrap',line)
    const flag=create('span','flag-text',wrap,label)
    flag.style.fontFamily=options.captionFont||options.font||'inherit'
    wrap.style.backgroundColor=options.flag
    wrap.style.color=options.flagText
    wrap.style.top=num(options.labelOffset,.12,-.66,.66)+'em'
    flag.style.fontSize=.145*num(options.labelScale,1,.4,4)+'em'
    wrap.style.setProperty('--step',num(options.stepSize,.115,0,.35)+'em')
  }
  if(options.image) {
    const {tile,img}=spriteSource(line,options.image,options.alt,num(options.pixels,0,0,1024))
    tile.style.height=.8*num(options.imageScale,1,.1,3)+'em'
    if(!options.pixels)tile.style.imageRendering='auto'
    listen(img,'load',fit)
  }
  function fit(){
    if(!alive || !host.clientWidth || !host.clientHeight)return
    const saved=number.textContent
    number.textContent=text(value)
    number.style.width=''
    number.style.width=(number.offsetWidth+1)+'px'
    const h=Math.max(line.offsetHeight, label?Math.abs(num(options.labelOffset,.12,-.66,.66))*200+line.querySelector('.flag-wrap').offsetHeight+18:0)
    const zoom=Math.min(host.clientWidth/Math.max(1,line.offsetWidth),host.clientHeight/h,5)*num(options.scale,.87,.1,1)
    line.style.transform='translate(-50%,-50%) scale('+zoom+')'
    const cell=clamp(num(options.gridSize,.53,0,2)*100*zoom,5,220)+'px'
    if(options.gridSize===0)host.style.backgroundImage='none'
    else host.style.backgroundSize=cell+' '+cell
    number.textContent=saved
  }
  observe(fit)
  doc.fonts?.ready.then(fit)
  const reduced=win.matchMedia('(prefers-reduced-motion: reduce)')
  const duration=1000*num(options.duration,0,0,15)
  if(duration&&!reduced.matches){
    let frame=0, start=0
    const update=now=>{
      if(!alive)return
      if(!start)start=now
      const t=reduced.matches?1:Math.min(1,(now-start)/duration)
      number.textContent=text(value*(1-(1-t)**3))
      if(t<1)frame=win.requestAnimationFrame(update)
    }
    const io=new win.IntersectionObserver(entries=>{
      if(!entries.some(entry=>entry.isIntersecting)||!alive)return
      io.disconnect()
      frame=win.requestAnimationFrame(update)
    })
    io.observe(host)
    cleanups.push(()=>{io.disconnect();win.cancelAnimationFrame(frame)})
  }
  return dispose
}
