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
  const stage = make('div', 'opening-cases', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  const reader = make('div', 'fill reader', stage)
  reader.tabIndex = 0
  reader.setAttribute('role','region')
  reader.setAttribute('aria-label', options.label || options.heading || 'Story')
  const track = make('div', 'track', reader)
  track.style.height = (1 + Math.max(.5, Math.min(12, Number(options.distance) || 1.75))) * 100 + '%'
  const scene = make('div', 'scene', track)
  const items=Array.isArray(options.items)?options.items:[]
  stage.style.setProperty('--ink', options.ink || '#282529')
  stage.style.setProperty('--paper', options.paper || '#f4f0e8')
  const roll=make('div','roll',scene)
  const intro=make('div','intro',roll)
  make('h2','heading',intro,options.heading)
  if(options.intro)make('p','body',intro,options.intro)
  let inspecting=-1
  const sections=items.map((item,i)=>{
    const row=make('button','row',roll)
    const panel=make('span','window',row)
    const frame=picture(panel,item.image)
    frame.alt=''
    row.style.setProperty('--tone',item.tone || '#292831')
    const name=make('span','name',row,item.title)
    const caption=make('span','caption',row)
    make('span','text',caption,item.description)
    make('span','action',caption,(options.action || 'Inspect')+' ↗')
    make('span','number',row,String(i+1).padStart(2,'0'))
    listen(row,'click',()=>{
      inspecting=inspecting===i ? -1 : i
      focusRow(i)
      queue()
    })
    listen(row,'focus',()=>{if(row.matches(':focus-visible'))focusRow(i)})
    return {row,panel,frame,name,caption}
  })
  listen(reader,'keydown',event=>{
    if(event.key==='Escape'){inspecting=-1;queue()}
  })
  function focusRow(index){
    const t=clamp(index/Math.max(1,sections.length-1))
    reader.scrollTo({top:(reader.scrollHeight-reader.clientHeight)*t,behavior:reduce.matches?'auto':'smooth'})
  }
  function draw(scroll){
    const count=sections.length
    const mobile=scene.clientWidth<scene.clientHeight*.92
    const expanded=mobile?38:37
    const compact=mobile?14.1:18.5
    const initial=mobile?27:30
    const gap=mobile?1.1:1.35
    const travel=Math.max(0,initial+(expanded+gap)*count-94)
    const anchor=(count-1)*scroll
    roll.style.transform='translateY('+(-travel*scroll)+'cqh)'
    intro.style.height=initial+'cqh'
    for(const [i,{row,panel,frame,caption}] of sections.entries()){
      const amount=clamp(1.37+anchor-i)
      const open=reduce.matches?Number(amount>=.5):ease(amount)
      const height=compact+(expanded-compact)*open
      row.style.height=height+'cqh'
      row.style.marginBottom=gap+'cqh'
      row.style.setProperty('--darkness',open*100+'%')
      row.style.setProperty('--text',ease((open-.17)/.54)*100+'%')
      const enlarged=inspecting===i && open>.86 && Math.abs(i-anchor)<.74
      row.setAttribute('aria-current',String(i===Math.round(anchor)))
      row.setAttribute('aria-expanded',String(enlarged))
      row.querySelector('.action').textContent=enlarged?(options.returnLabel || 'Back')+' ↙':(options.action || 'Inspect')+' ↗'
      panel.style.clipPath='inset(0 0 0 '+(99-99*open)+'% round '+(7.5-6*open)+'cqw 0 0 '+(7.5-6*open)+'cqw)'
      frame.style.transform='scale('+(1+.25*(1-open))+') translateX('+((open-1)*6)+'%)'
      caption.style.opacity=String(ease((open-.33)/.54))
      caption.style.transform='translateY('+((1-open)*3.3)+'cqh)'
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
