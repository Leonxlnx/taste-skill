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
  const stage = make('div', 'window-emblem', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  const reader = make('div', 'fill reader', stage)
  reader.tabIndex = 0
  reader.setAttribute('role','region')
  reader.setAttribute('aria-label', options.label || options.heading || 'Story')
  const track = make('div', 'track', reader)
  track.style.height = (1 + Math.max(.5, Math.min(12, Number(options.distance) || 1.64))) * 100 + '%'
  const scene = make('div', 'scene', track)
  stage.style.setProperty('--ink', options.ink || '#ba3121')
  stage.style.setProperty('--paper', options.paper || '#ffeac5')
  const cover=make('div','fill cover',scene)
  const sky=picture(cover,options.background,options.alt || '')
  const card=make('div','card',scene)
  const pass=make('button','pass',card)
  pass.setAttribute('aria-label',options.heading || 'Cover')
  const word=make('span','word',pass,options.heading)
  const tag=make('span','tag',pass)
  const suffix=make('span','suffix',tag,options.suffix)
  make('span','year',card,options.year)
  make('span','number',card,options.number)
  const edge=make('span','edge',card)
  edge.setAttribute('aria-hidden','true')
  for(let i=0;i<6;i++)make('span','repeat',edge,options.edge)
  const content=make('div','archive',card)
  const caption=make('div','caption',content)
  make('p','byline',caption,options.creator)
  make('h2','title',caption,options.title)
  make('p','copy',caption,options.caption)
  const exhibit=make('button','exhibit',content)
  const poster=picture(exhibit,options.poster,options.title)
  const action=make('span','action',exhibit,options.detailLabel || '+')
  let zoomed=false
  function inspect(value){
    zoomed=value
    exhibit.setAttribute('aria-pressed',String(value))
    action.textContent=value?(options.returnLabel || '−'):(options.detailLabel || '+')
  }
  inspect(false)
  function seek(end){
    reader.scrollTo({top:end?reader.scrollHeight:0,behavior:reduce.matches?'auto':'smooth'})
  }
  listen(pass,'click',()=>seek(reader.scrollTop<(reader.scrollHeight-reader.clientHeight)*.5))
  listen(exhibit,'click',()=>inspect(!zoomed))
  listen(reader,'keydown',event=>{
    if(event.key==='Escape'){
      if(zoomed)inspect(false)
      else {seek(false);pass.focus({preventScroll:true})}
    }
  })
  function draw(scroll){
    const mobile=scene.clientWidth<=scene.clientHeight*.92
    const stretch=reduce.matches?Number(scroll>.33):ease(scroll/.635)
    const tuck=reduce.matches?stretch:ease((scroll-.055)/.53)
    const erase=reduce.matches?stretch:ease((scroll-.125)/.43)
    const show=reduce.matches?Number(scroll>.56):ease((scroll-.51)/.49)
    const width=mobile?80:52,height=mobile?38:54
    const panelWidth=width+(100-width)*stretch
    card.style.width=panelWidth+'%'
    card.style.height=(height+(100-height)*stretch)+'%'
    sky.style.transform='scale('+(1.025+.075*stretch)+')'
    edge.style.transform='translateY('+(100-117*ease(stretch*4.12))+'%)'
    edge.style.visibility=stretch>.245?'hidden':'visible'
    const usable=(scene.clientWidth||1)*(width*.902*(1-tuck)+(mobile?24:12)*tuck)/100
    const measure=word.offsetWidth+suffix.offsetWidth*(1-erase)
    const scale=Math.min(usable/Math.max(1,measure),scene.clientHeight*(.213-.156*tuck)/Math.max(1,word.offsetHeight))
    tag.style.width=suffix.offsetWidth*(1-erase)+'px'
    const baseline=(mobile?68:76)*(1-tuck)+(mobile?5:6.25)*tuck
    pass.style.top=baseline+'%'
    pass.style.transform='translate(-50%,-50%) scale('+scale+')'
    pass.setAttribute('aria-label',scroll<.5?(options.viewLabel || 'Open'):(options.homeLabel || 'Return'))
    caption.style.transform='translateY('+((1-show)*97)+'cqh)'
    exhibit.style.transform='translateY('+((1-show)*79)+'cqh)'
    content.inert=show<.62
    if(show<.2 && zoomed)inspect(false)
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
  doc.fonts.ready.then(()=>{if(!listeners.signal.aborted)queue()})
  return () => {
    resize.disconnect()
    listeners.abort()
    if (frame) win.cancelAnimationFrame(frame)
    stage.remove()
  }
}
