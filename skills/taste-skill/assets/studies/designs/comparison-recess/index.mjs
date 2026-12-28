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
  const stage = make('div', 'comparison-recess', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  const reader = make('div', 'fill reader', stage)
  reader.tabIndex = 0
  reader.setAttribute('role','region')
  reader.setAttribute('aria-label', options.label || options.heading || 'Story')
  const track = make('div', 'track', reader)
  track.style.height = (1 + Math.max(.5, Math.min(12, Number(options.distance) || 2.7))) * 100 + '%'
  const scene = make('div', 'scene', track)
  const details=Array.isArray(options.details)?options.details.slice(0,2):[]
  stage.style.setProperty('--ink', options.ink || '#143935')
  stage.style.setProperty('--paper', options.paper || '#f7f4e3')
  const board=make('div','fill board',scene)
  make('h2','heading',board,options.heading)
  const frameBox=make('div','frame',scene)
  const image=picture(frameBox,options.image,options.alt)
  listen(image,'load',queue)
  const label=make('p','label',scene,options.intro)
  const footer=make('div','footer',scene)
  const back=make('button','back',footer,'← '+(options.heading || 'Compare'))
  const caption=make('p','caption',footer)
  let current=0
  function move(fraction){
    reader.scrollTo({top:(reader.scrollHeight-reader.clientHeight)*fraction,behavior:reduce.matches?'auto':'smooth'})
  }
  const buttons=details.map((detail,i)=>{
    const button=make('button','compare',board)
    make('span','name',button,detail.title)
    make('span','copy',button,detail.copy)
    listen(button,'click',()=>{current=i;reader.focus({preventScroll:true});move(1);queue()})
    return button
  })
  listen(back,'click',()=>{reader.focus({preventScroll:true});move(.51)})
  listen(reader,'keydown',e=>{if(e.key==='Escape')move(.51)})
  function draw(scroll){
    const p=reduce.matches?(scroll<.31?0:scroll<.69?.5:1):scroll
    const width=scene.clientWidth,height=scene.clientHeight
    const mobile=width/Math.max(1,height)<.93
    const pause=ease((p-.087)/.31),focus=ease((p-.64)/.345)
    const inset=pause*(1-focus)
    const bw=width*(1-inset*(mobile?.10:.587))
    const bh=height*(1-inset*(mobile?.634:.39))
    if(mobile)scene.style.background='color-mix(in srgb,var(--paper) '+(pause*100)+'%,var(--ink))'
    else scene.style.background=''
    const summary=ease((p-.265)/.147)*(1-ease((p-.57)/.16))
    label.style.opacity=String(1-ease(p/.155))
    footer.style.opacity=String(ease((p-.839)/.14))
    footer.inert=p<.94
    footer.hidden=p<.839
    board.inert=summary<.72
    board.style.opacity=String(summary)
    board.style.transform='translateY('+((1-summary)*6)+'%)'
    const detail=details[current]
    if(caption.textContent!==detail?.copy)caption.textContent=detail?.copy || ''
    frameBox.style.width=bw+'px'
    frameBox.style.height=bh+'px'
    frameBox.style.top=(50+inset*(mobile?-8:5))+'%'
    if(!image.naturalWidth)return
    const scale=Math.max(bw/image.naturalWidth,bh/image.naturalHeight)*(1+focus*(mobile?.2:1.04))
    const w=scale*image.naturalWidth,h=scale*image.naturalHeight
    const anchor=(value,axis)=>.5+(clamp(value??.5)-.5)*axis
    const opening=mobile?((clamp(details[1]?.x??.5)-.5)*(1-pause)):0
    const x=Math.min(0,Math.max(bw-w,bw*.5-w*(opening+anchor(detail?.x,focus))))
    const y=Math.min(0,Math.max(bh-h,bh*.5-h*anchor(detail?.y,focus)))
    Object.assign(image.style,{width:w+'px',height:h+'px',transform:'translate('+x+'px,'+y+'px)'})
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
