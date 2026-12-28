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
  const stage = make('div', 'paired-drift', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  const reader = make('div', 'fill reader', stage)
  reader.tabIndex = 0
  reader.setAttribute('role','region')
  reader.setAttribute('aria-label', options.label || options.heading || 'Story')
  const track = make('div', 'track', reader)
  track.style.height = (1 + Math.max(.5, Math.min(12, Number(options.distance) || 1.04))) * 100 + '%'
  const scene = make('div', 'scene', track)
  const pairs=Array.isArray(options.pairs)?options.pairs:[]
  stage.style.setProperty('--ink', options.ink || '#211d1a')
  stage.style.setProperty('--paper', options.paper || '#232720')
  const count=pairs.length
  const distance=Math.max(.65,Math.min(3,Number(options.distance)||1.04))
  const length=Math.max(0,count*5-1)
  track.style.height=(count>1?1+length*distance:1)*100+'%'
  const left=make('div','half left',scene)
  const right=make('div','half right',scene)
  make('h2','heading',scene,options.heading)
  const ticket=make('button','ticket',scene)
  ticket.setAttribute('aria-live','polite')
  ticket.hidden=!count
  ticket.disabled=count<2
  const plates=pairs.map((entry,i)=>{
    const a=picture(left,entry.left,entry.title)
    const b=picture(right,entry.right,entry.note)
    const label=make('span','fill label',ticket)
    label.style.backgroundColor=entry.tone || '#efddbe'
    make('span','name',label,entry.title)
    make('span','count',label,(i+1)+' / '+count)
    make('span','note',label,entry.note)
    return {a,b,label}
  })
  let current=0
  function goTo(slot){
    if(count<2)return
    const unit=(reader.scrollHeight-reader.clientHeight)/length
    reader.scrollTo({top:slot*unit,behavior:reduce.matches?'auto':'smooth'})
  }
  listen(ticket,'click',()=>goTo(Math.round(current)+1))
  listen(reader,'keydown',event=>{
    if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
      event.preventDefault()
      goTo(Math.round(current)+(event.key==='ArrowRight'?1:-1))
    }
  })
  function draw(scroll){
    if(!count)return
    const slot=count>1?scroll*length:0
    current=slot
    // Recenter only at an outer copy of the sequence, preserving the
    // fractional view so wheel and touch input can continue uninterrupted.
    if(count>1 && (slot<.55 || slot>length-.55) && reader.clientHeight){
      current=slot+(slot<.55?2*count:-2*count)
      reader.scrollTop=current*(reader.scrollHeight-reader.clientHeight)/length
    }
    const index=Math.floor(slot)
    const turn=reduce.matches?Number(slot-index>.5):ease((slot-index-.115)/.77)
    const from=index%count,to=(index+1)%count
    const selected=turn<.5?from:to
    ticket.setAttribute('aria-label',pairs[selected].title+' · '+pairs[selected].note+' →')
    for(let i=0;i<plates.length;i++){
      const {a,b,label}=plates[i]
      const visible=i===from||i===to
      a.hidden=b.hidden=label.hidden=!visible
      if(!visible)continue
      const slide=i===from?turn:turn-1
      a.style.transform='translateY('+100*slide+'%)'
      b.style.transform='translateY('+(-100*slide)+'%)'
      label.style.zIndex=i===from?'0':'1'
      label.style.clipPath=i===from?'none':'inset(0 0 '+(100-100*turn)+'% 0)'
    }
  }
  let frame = 0
  function redraw() {
    frame = 0
    const p = clamp(reader.scrollTop / Math.max(1,reader.scrollHeight - reader.clientHeight))
    draw(p)
  }
  function queue() {
    if (!frame) frame = win.requestAnimationFrame(redraw)
  }
  listen(reader, 'scroll', queue)
  listen(reduce, 'change', queue)
  const resize = new win.ResizeObserver(queue)
  resize.observe(stage)
  draw(0)
  return () => {
    resize.disconnect()
    listeners.abort()
    if (frame) win.cancelAnimationFrame(frame)
    stage.remove()
  }
}
