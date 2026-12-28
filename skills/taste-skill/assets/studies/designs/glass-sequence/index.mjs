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
  const stage = make('div', 'glass-sequence', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  const reader = make('div', 'fill reader', stage)
  reader.tabIndex = 0
  reader.setAttribute('role','region')
  reader.setAttribute('aria-label', options.label || options.heading || 'Story')
  const track = make('div', 'track', reader)
  track.style.height = (1 + Math.max(.5, Math.min(12, Number(options.distance) || 5.7))) * 100 + '%'
  const scene = make('div', 'scene', track)
  stage.style.setProperty('--ink', options.ink || '#f6dfb6')
  stage.style.setProperty('--paper', options.paper || '#0a3841')
  const steps=Array.isArray(options.scenes)?options.scenes:[]
  const count=steps.length
  const screen=make('button','screen',scene)
  const intro=make('div','intro',scene)
  make('h2','heading',intro,options.heading)
  if(options.intro)make('p','opening',intro,options.intro)
  const cover=picture(screen,options.cover,options.alt || options.heading)
  const entries=steps.map(entry=>{
    const still=picture(screen,entry.image,entry.alt || entry.title)
    const pair=make('div','fill pair',scene)
    const title=make('h3','title',pair,entry.title)
    const caption=make('p','copy',pair,entry.caption)
    return {still,pair,title,caption}
  })
  let active=-1
  function move(delta){
    const target=active+delta
    const to=target>count-1?0:target<0?(active===-1?count+1:0):target+1.66
    reader.scrollTo({top:(reader.scrollHeight-reader.clientHeight)*to/(count+1),behavior:reduce.matches?'auto':'smooth'})
  }
  screen.disabled=!count
  listen(screen,'click',()=>move(1))
  listen(reader,'keydown',event=>{
    if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
      event.preventDefault()
      move(event.key==='ArrowRight'?1:-1)
    }else if(event.key==='Escape')reader.scrollTo({top:0,behavior:reduce.matches?'auto':'smooth'})
  })
  function draw(scroll){
    const mobile=scene.clientWidth<=scene.clientHeight*.92
    const p=scroll*(count+1)
    const settle=reduce.matches?Number(p>.5):ease(p/.99)
    const letter=reduce.matches?settle:ease(p/.5)
    const anchor=reduce.matches?Math.round(p-1.6):p-1.6
    const width=mobile?100:41
    const height=mobile?100:41
    screen.style.width=(100-(100-width)*settle)+'%'
    screen.style.height=(100-(100-height)*settle)+'%'
    intro.style.opacity=String(1-letter)
    intro.style.transform='translateY('+(-14*letter)+'cqh)'
    const enter=reduce.matches?Number(p>1.07):ease((p-.885)/.49)
    cover.hidden=enter===1 && count>0
    cover.style.transform='scale('+(1+.123*settle)+')'
    active=enter<.5?-1:Math.round(clamp(anchor/Math.max(1,count-1))*(count-1))
    screen.setAttribute('aria-label',active>=count-1?(options.home || '↺'):(options.next || '→')+' · '+steps[active+1]?.title)
    const drift=clamp(anchor/Math.max(1,count-1))
    for(const [i,{still,pair,title,caption}] of entries.entries()){
      const incoming=i===0?enter:ease((anchor-i+.78)/.55)
      const outgoing=ease((anchor-i-.22)/.55)
      const amount=i===count-1?incoming:incoming*(1-outgoing)
      still.hidden=incoming===0 || (i<count-1&&outgoing===1)
      if(!still.hidden){
        still.style.clipPath='inset('+(100-100*incoming)+'% 0 0 0)'
        still.style.objectPosition='50% '+(50+9*(1-incoming)-5*outgoing)+'%'
      }
      const leave=reduce.matches?0:ease((p-count-.8)/.2)
      pair.hidden=mobile&&!reduce.matches?Math.abs(i-anchor)>.88:amount===0
      if(pair.hidden)continue
      pair.setAttribute('aria-hidden',String(i!==active))
      const q=reduce.matches?1:amount
      const lift=reduce.matches?0:1-incoming-outgoing
      // In portrait, each photograph fills the screen. The text moves as
      // one unit, allowing adjacent headings to enter at the lower edge.
      if(mobile){
        pair.style.transform='translateY('+((i-anchor)*88)+'cqh)'
        title.style.transform=caption.style.transform='none'
        title.style.opacity=caption.style.opacity='1'
        continue
      }
      pair.style.transform='none'
      title.style.top=(39+drift*22)+'%'
      caption.style.top=(52+drift*22)+'%'
      title.style.opacity=caption.style.opacity=String(q)
      title.style.transform='translateY(calc(-50% + '+(6*lift-86*leave)+'cqh))'
      caption.style.transform='translateY('+(4*lift-86*leave)+'cqh)'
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
