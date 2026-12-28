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
  const stage = make('section', 'ticket-switchboard', root)
  listen(motion, 'change', () => {
    if (motion.matches)
      stage.getAnimations({subtree:true}).forEach(animation => animation.cancel())
  })
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 670))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'stock']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const frames = options.frames || []
  const n = frames.length
  const spread = make('div','spread',stage)
  spread.tabIndex = 0
  spread.setAttribute('role','region')
  spread.setAttribute('aria-label',options.title || 'Photographs')
  const panels = frames.map(item => {
    const panel = make('article','panel',spread)
    const photo = make('img','',panel)
    photo.alt = item.title
    photo.style.objectPosition = Math.min(100,Math.max(0,Number(item.focus ?? 50))) + '% center'
    picture(photo,item.src)
    const caption = make('div','caption',panel)
    make('div','category',caption,item.section)
    make('h2','',caption,item.title)
    make('div','artist',caption,item.artist)
    make('p','',panel,item.description)
    return panel
  })
  make('div','title',stage,options.title)
  const ticket = make('nav','ticket',stage)
  const stub = make('button','stub',ticket)
  const stubTop = make('span','stub-top',stub)
  const thumb = make('img','',stubTop)
  thumb.alt = ''
  const subject = make('span','subject',stubTop)
  const data = make('span','data',stub)
  const sectionName = make('span','',data)
  const position = make('span','',data)
  make('span','',data,String(n).padStart(2,'0'))
  const toggle = make('button','toggle',ticket)
  const register = make('div','register',ticket)
  const menu = make('div','menu',ticket)
  const sections = [...new Set(frames.map(item => item.section))]
  const registerItems = []
  const menuItems = []
  let current = -1
  let mode = ''
  let pointer = null
  let lastWheel = -Infinity
  const number = index => String(index+1).padStart(2,'0')
  function open(which, keyboard = false) {
    if (keyboard && !which) (mode === 'menu' ? toggle : stub).focus({preventScroll:true})
    mode = which
    ticket.dataset.mode = which
    menu.inert = which !== 'menu'
    register.inert = which !== 'register'
    toggle.setAttribute('aria-expanded',String(!menu.inert))
    toggle.setAttribute('aria-label',which === 'menu' ? options.close || 'Close' : options.menu || 'Sections')
    stub.setAttribute('aria-expanded',String(!register.inert))
    if (keyboard && which) {
      const first = which === 'menu' ? menuItems[0] : registerItems[current]
      first?.focus({preventScroll:true})
    }
  }
  function select(index,announce = true) {
    if (!n) return
    const next = Math.min(n-1,Math.max(0,index))
    const item = frames[next]
    panels.forEach((panel,i) => {
      const offset = Math.max(-2,Math.min(2,i-next))
      panel.style.setProperty('--shift',String(offset))
      panel.classList.toggle('active',i === next)
      panel.setAttribute('aria-hidden',String(i!==next))
      registerItems[i].setAttribute('aria-current',String(i===next))
    })
    menuItems.forEach((node,i) => node.setAttribute('aria-current',String(sections[i]===item.section)))
    subject.textContent = item.title
    sectionName.textContent = item.section
    position.textContent = number(next)
    picture(thumb,item.src)
    stub.setAttribute('aria-label',(options.register || '') + ' ' + item.title)
    if (mode) open('',true)
    const changed = current !== next
    current = next
    if (announce && changed) options.onSelect?.(item,next)
  }
  frames.forEach((item,index) => {
    const button = make('button','entry',register)
    registerItems.push(button)
    const image = make('img','',button)
    image.alt = ''
    picture(image,item.src)
    make('span','',button,item.title)
    listen(button,'click',() => select(index))
  })
  sections.forEach((name,index) => {
    const button = make('button','chapter',menu)
    menuItems.push(button)
    button.style.setProperty('--i',String(index))
    make('span','no',button,number(index))
    make('span','word',button,name)
    listen(button,'click',() => select(frames.findIndex(item => item.section===name)))
  })
  make('div','imprint',menu,options.title)
  select(0,false)
  open('')
  listen(stub,'click',event => open(mode==='register' ? '' : 'register',!event.detail))
  listen(toggle,'click',event => open(mode==='menu' ? '' : 'menu',!event.detail))
  listen(ticket,'focusout',event => {
    if (event.relatedTarget && !ticket.contains(event.relatedTarget)) open('')
  })
  listen(spread,'pointerdown',event => {
    if (!event.isPrimary || event.button!==0) return
    if (mode) { open(''); return }
    pointer = { id:event.pointerId, y:event.clientY }
    spread.setPointerCapture(event.pointerId)
  })
  listen(spread,'pointerup',event => {
    if (event.pointerId!==pointer?.id) return
    const dy = pointer.y-event.clientY
    pointer = null
    if (Math.abs(dy)>36) select(current+Math.sign(dy))
  })
  listen(spread,'lostpointercapture',() => { pointer = null })
  listen(spread,'wheel',event => {
    if (event.ctrlKey || Math.abs(event.deltaY)<2) return
    const next = current+Math.sign(event.deltaY)
    if (next<0 || next>=n) return
    event.preventDefault()
    if (event.timeStamp-lastWheel<duration*.76) return
    lastWheel = event.timeStamp
    select(next)
  },{passive:false})
  listen(stage,'keydown',event => {
    if (event.key === 'Escape' && mode) return open('',true)
    const choices = mode==='register' ? registerItems : menuItems
    const i = mode ? choices.indexOf(event.target) : current
    const last = (mode ? choices.length : n)-1
    const next = {ArrowDown:i+1,ArrowUp:i-1,Home:0,End:last}[event.key]
    if (typeof next !== 'number') return
    event.preventDefault()
    if (mode) choices[Math.max(0,Math.min(last,next))]?.focus()
    else select(next)
  })
  return () => {
    controller.abort()
    stage.remove()
  }
}
