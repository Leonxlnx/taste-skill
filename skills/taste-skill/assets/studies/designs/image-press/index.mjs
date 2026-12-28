export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: events.signal })
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))
  const el = (tag, cls, parent, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const button = (cls, parent, label, caption) => {
    const node = el('button', cls, parent, caption)
    node.type = 'button'
    if (label) node.setAttribute('aria-label', label)
    return node
  }
  const image = (cls, parent, source, alt = '') => {
    const node = el('img', cls, parent)
    node.alt = alt
    node.draggable = false
    if (typeof source !== 'string' || !source.trim()) return node
    try {
      const url = new URL(source, doc.baseURI)
      if ((['http:', 'https:', 'blob:'].includes(url.protocol) && !url.username && !url.password) ||
        /^data:image\/(?:png|webp|avif|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(source)) node.src = url.href
    } catch {}
    return node
  }
  const shell = el('div', 'image-press', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#27352c')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#163b31')
  shell.style.setProperty('--accent', win.CSS.supports('color', options.accent || '') ? options.accent : '#cef473')
  shell.style.setProperty('--panel', win.CSS.supports('color', options.panel || '') ? options.panel : '#f9fff9')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 310
  shell.style.setProperty('--duration', duration + 'ms')
  const slider = (parent, title, min, max, step, initial, change, suffix = '') => {
    const label = el('label','slider',parent)
    el('span','',label,title)
    const field = el('input','',label)
    field.type = 'range'
    field.min = min
    field.max = max
    field.step = step
    field.value = initial
    field.setAttribute('aria-label',title)
    const readout = el('span','value',label,field.value + suffix)
    const update = () => {
      readout.textContent = field.value + suffix
      change(Number(field.value))
    }
    listen(field,'input',update)
    return { field, update }
  }
  const save = (canvas, name, mime = 'image/png', quality = .92) => {
    canvas.toBlob(blob => {
      if (!blob || events.signal.aborted) return
      const link = doc.createElement('a')
      const url = win.URL.createObjectURL(blob)
      link.href = url
      link.download = name
      link.click()
      const dispose = () => {
        win.clearTimeout(timer)
        win.URL.revokeObjectURL(url)
        events.signal.removeEventListener('abort',dispose)
      }
      const timer = win.setTimeout(dispose,4000)
      events.signal.addEventListener('abort',dispose)
    },mime,quality)
  }
  const scene=el('div','scene',shell)
  const buffer=doc.createElement('canvas')
  const baseline=el('canvas','crop',scene)
  baseline.setAttribute('role','img')
  baseline.setAttribute('aria-label',options.alt || 'PNG baseline')
  const layer=el('div','layer',scene)
  const jpeg=el('img','crop',layer)
  jpeg.alt=''
  jpeg.draggable=false
  const handle=button('divider',scene,'Compare PNG and JPEG')
  handle.setAttribute('role','slider')
  handle.setAttribute('aria-valuemin','3')
  handle.setAttribute('aria-valuemax','97')
  el('span','grip',handle,'‹ ›')
  const left=el('div','panel left',shell)
  el('strong','',left,options.original || 'PNG proof')
  const raw=el('output','',left,'…')
  const right=el('div','panel right',shell)
  const line=el('div','line',right)
  el('strong','',line,options.encoded || 'JPEG')
  const size=el('output','',line,'…')
  const ratio=el('span','ratio',line)
  const field=slider(right,'Quality',1,100,1,clamp(Number(options.quality)||35,1,100),request)
  const download=button('save',right,'',options.save || 'Save JPEG')
  download.disabled=true
  const controls=el('div','zoom',shell)
  const less=button('less',controls,'Zoom out','−')
  const reset=button('reset',controls,'Reset zoom')
  const more=button('more',controls,'Zoom in','+')
  let baseBytes=0,frame=0,zoom=1,drag=null,stack=false,split=clamp(Number(options.split)||50,3,97)
  function magnify(x) {
    zoom=clamp(x,1,4)
    scene.style.setProperty('--zoom',zoom)
    reset.textContent=Math.round(zoom*100)+'%'
    less.disabled=zoom<=1
    more.disabled=zoom>=4
  }
  listen(less,'click',()=>magnify(zoom-.5))
  listen(more,'click',()=>magnify(zoom+.5))
  listen(reset,'click',()=>magnify(1))
  magnify(zoom)
  function move(x) {
    split=clamp(x,3,97)
    scene.style.setProperty('--split',split+'%')
    handle.setAttribute('aria-valuenow',String(Math.round(split)))
    handle.setAttribute('aria-valuetext',Math.round(split)+'% PNG')
    handle.setAttribute('aria-orientation',stack?'vertical':'horizontal')
  }
  function point(e) {
    if(e.pointerId!==drag)return
    const box=scene.getBoundingClientRect()
    move(100*(stack?(e.clientY-box.top)/box.height:(e.clientX-box.left)/box.width))
  }
  listen(scene,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    drag=e.pointerId
    scene.setPointerCapture(drag)
    point(e)
  })
  listen(scene,'pointermove',point)
  listen(scene,'lostpointercapture',()=>{drag=null})
  listen(handle,'keydown',e=>{
    const jump=e.shiftKey?10:1
    const to={ArrowLeft:split-jump,ArrowRight:split+jump,ArrowUp:split-jump,ArrowDown:split+jump,Home:3,End:97}
    if(Object.hasOwn(to,e.key)){
      e.preventDefault()
      move(to[e.key])
    }
  })
  const observer=new win.ResizeObserver(()=>{
    stack=scene.clientWidth<=690
    move(split)
  })
  observer.observe(scene)
  move(split)
  const bytes=value=>Math.floor((value.length-value.indexOf(',')-1)*.75)-(value.endsWith('==')?2:value.endsWith('=')?1:0)
  const format=n=>n>=1000000?(n/1000000).toFixed(2)+' MB':(n/1000).toFixed(1)+' kB'
  function request(){
    if(!baseBytes)return
    win.cancelAnimationFrame(frame)
    frame=win.requestAnimationFrame(()=>{
      if(events.signal.aborted)return
      const data=buffer.toDataURL('image/jpeg',Number(field.field.value)/100)
      jpeg.src=data
      const count=bytes(data)
      size.textContent=format(count)
      const diff=Math.trunc((count/baseBytes-1)*1000)/10
      ratio.textContent=(diff>0?'+':'')+diff+'%'
      download.disabled=false
    })
  }
  function error(){
    raw.textContent='Unavailable'
    size.textContent='—'
    field.field.disabled=download.disabled=true
  }
  const input=image('input',shell,options.src)
  input.hidden=true
  listen(input,'error',error)
  listen(input,'load',()=>{
    try {
      const max=clamp(Number(options.maxEdge)||1280,320,2400)
      const scale=Math.min(1,max/Math.max(input.naturalWidth,input.naturalHeight))
      baseline.width=buffer.width=Math.max(1,Math.round(input.naturalWidth*scale))
      baseline.height=buffer.height=Math.max(1,Math.round(input.naturalHeight*scale))
      const context=buffer.getContext('2d')
      context.fillStyle='white'
      context.fillRect(0,0,buffer.width,buffer.height)
      context.drawImage(input,0,0,buffer.width,buffer.height)
      baseline.getContext('2d').drawImage(buffer,0,0)
      baseBytes=bytes(buffer.toDataURL('image/png'))
      raw.textContent=format(baseBytes)
      request()
    } catch { error() }
  })
  if(!input.src)error()
  listen(download,'click',()=>save(buffer,'proof.jpg','image/jpeg',Number(field.field.value)/100))
  events.signal.addEventListener('abort',()=>{win.cancelAnimationFrame(frame)})
  return () => {
    events.abort()
    observer.disconnect()
    shell.remove()
  }
}
