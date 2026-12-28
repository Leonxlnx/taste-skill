export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const controller = new win.AbortController()
  const listen = (element, type, fn, config = {}) =>
    element.addEventListener(type, fn, { ...config, signal: controller.signal })

  function make(tag, className, parent, label) {
    const node = doc.createElement(tag)
    node.className = className
    if (tag === 'button') node.type = 'button'
    if (label != null) node.textContent = label
    parent.append(node)
    return node
  }
  function picture(image, src) {
    if (typeof src !== 'string' || !src.trim()) return
    try {
      const url = new win.URL(src, doc.baseURI)
      if (url.origin === win.location.origin && /^(https?|blob|file):$/.test(url.protocol)) {
        image.src = url.href
      } else if (/^data:image\/(?:png|webp|jpeg|avif);base64,/i.test(src)) {
        image.src = src
      }
    } catch { image.removeAttribute('src') }
  }
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const stage = make('section', 'phrase-ripple', root)
  listen(motion, 'change', () => {
    if (motion.matches)
      stage.getAnimations({subtree:true}).forEach(animation => animation.cancel())
  })
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 620))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const links = options.links || []
  const background = make('div','background',stage)
  const photographs = links.map(item => {
    const image = make('img','',background)
    picture(image,item.src)
    image.alt = item.title
    return image
  })
  const detail = make('h2','',stage)
  make('div','heading',stage,options.title)
  const trigger = make('button','trigger',stage)
  const list = make('nav','list',stage)
  list.setAttribute('aria-label',options.title || 'Contents')
  list.style.setProperty('--count',String(Math.max(1,links.length)))
  const rows = []
  let active = 0
  let frame = 0
  let alive = true
  const clamp = x => Math.max(0,Math.min(1,x))
  const smooth = x => x*x*(3-2*x)

  // Two small offscreen type strips let a single wave cross from either edge.
  function lettering(text,width,height,short) {
    const surface = doc.createElement('canvas')
    surface.width = width
    surface.height = height
    const ctx = surface.getContext('2d')
    const font = size => 'italic 430 ' + size + 'px "Newsreader",Georgia,serif'
    let size = Math.floor(height*.79)
    ctx.font = font(size)
    const limit = width * (short ? .66 : .96)
    size = Math.min(size,Math.floor(size*limit/Math.max(1,ctx.measureText(text).width)))
    ctx.font = font(size)
    ctx.fillStyle = win.getComputedStyle(stage).color
    ctx.textAlign = 'center'
    const metrics = ctx.measureText(text)
    ctx.fillText(text,width*.5,height*.51+(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)*.5)
    return surface
  }
  function draw(row) {
    if (!row.short) return
    const {canvas,context,short,long,amount,origin} = row
    const w = canvas.width, h = canvas.height
    context.clearRect(0,0,w,h)
    if (amount === 0 || amount === 1) {
      context.drawImage(amount === 0 ? short : long,0,0)
      return
    }
    const step = Math.max(1,Math.floor(w/530))
    const reach = Math.max(origin,1-origin)
    for (let x=0;x<w;x+=step) {
      const distance = Math.abs(x/w-origin)/reach
      const t = smooth(clamp(amount*1.72-distance*.72))
      const arc = Math.sin(t*Math.PI)
      const phase = x/h*9.5+distance*7+amount*11
      const y = Math.round(Math.sin(phase)*h*.19*arc)
      const sourceX = Math.max(0,Math.min(w-step,Math.round(x+Math.sin(phase*.56)*h*.135*arc)))
      if (t<1) {
        context.globalAlpha = 1-t
        context.drawImage(short,sourceX,0,step,h,x,y,step,h)
      }
      if (t>0) {
        context.globalAlpha = t
        context.drawImage(long,sourceX,0,step,h,x,-y,step,h)
      }
    }
    context.globalAlpha = 1
  }
  function render(now) {
    frame = 0
    let moving = false
    for (const row of rows) {
      if (row.amount === row.target) continue
      const distance = Math.max(.001,Math.abs(row.from-row.target))
      const t = motion.matches ? 1 : clamp((now-row.start)/(duration*distance))
      row.amount = t>=1 ? row.target : row.from + (row.target-row.from)*t
      draw(row)
      if (t<1) moving = true
    }
    if (moving) frame = win.requestAnimationFrame(render)
  }
  function resize() {
    if (!alive) return
    const scale = Math.min(2,win.devicePixelRatio || 1)
    for (const row of rows) {
      const w = Math.max(1,Math.ceil(row.canvas.clientWidth*scale))
      const h = Math.max(1,Math.ceil(row.canvas.clientHeight*scale))
      row.canvas.width = w
      row.canvas.height = h
      row.short = lettering(row.item.label,w,h,true)
      row.long = lettering(row.item.title,w,h,false)
      draw(row)
    }
  }
  function light(index,event) {
    photographs.forEach((image,i)=>image.classList.toggle('active',i===(index<0 ? active : index)))
    rows.forEach((row,i)=>{
      const next = Number(index===i)
      if (row.target===next) return
      row.button.classList.toggle('lit',!!next)
      row.start = win.performance.now()
      row.from = row.amount
      row.target = next
      if (event && next) {
        const box = row.canvas.getBoundingClientRect()
        row.origin = clamp((event.clientX-box.left)/Math.max(1,box.width))
      }
    })
    if (!frame) render(win.performance.now())
  }
  function open(value,focus) {
    stage.classList.toggle('open',value)
    list.inert = !value
    trigger.textContent = value ? options.close || 'Close' : options.menu || 'Contents'
    trigger.setAttribute('aria-expanded',String(value))
    light(-1)
    if (focus) (value ? rows[active]?.button : trigger)?.focus({preventScroll:true})
  }
  links.forEach((item,index) => {
    const button = make('button','subject',list)
    button.setAttribute('aria-label',item.title)
    const canvas = make('canvas','',button)
    canvas.setAttribute('aria-hidden','true')
    const action = make('span','action',button,options.action)
    action.setAttribute('aria-hidden','true')
    rows.push({item,button,canvas,context:canvas.getContext('2d'),amount:0,target:0,origin:.5})
    listen(button,'pointerenter',event => {
      if (event.pointerType!=='touch') light(index,event)
    })
    listen(button,'focus',() => { if (button.matches(':focus-visible')) light(index) })
    listen(button,'click',() => {
      active = index
      detail.textContent = item.title
      open(false,true)
      options.onSelect?.(item,index)
    })
  })
  detail.textContent = links[0]?.title || options.title || ''
  open(!!options.open,false)
  listen(list,'pointerleave',() => light(-1))
  listen(list,'focusout',event => {
    if (!list.contains(event.relatedTarget)) light(-1)
  })
  listen(trigger,'click',() => open(list.inert,trigger.matches(':focus-visible')))
  listen(stage,'keydown',event => {
    if (list.inert) return
    if (event.key === 'Escape') return open(false,true)
    const here = rows.findIndex(row => row.button===event.target)
    const n = rows.length
    const next = {ArrowDown:here+1,ArrowUp:here-1,Home:0,End:n-1}[event.key]
    if (typeof next !== 'number' || !n) return
    event.preventDefault()
    rows[(next+n)%n].button.focus({preventScroll:true})
  })
  const observer = new win.ResizeObserver(resize)
  observer.observe(stage)
  resize()
  doc.fonts.ready.then(resize)
  return () => {
    alive = false
    controller.abort()
    observer.disconnect()
    win.cancelAnimationFrame(frame)
    stage.remove()
  }
}
