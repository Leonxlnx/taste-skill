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
  const stage = make('div', 'ridge-crossing', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  let progress = 0, target = 0, frame = 0, last = 0
  const duration = Math.max(0, Number(options.duration ?? 1300) || 0)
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
  const views = Array.isArray(options.views) ? options.views : []
  stage.style.setProperty('--ink', options.ink || '#203225')
  stage.style.setProperty('--paper', options.paper || '#f4f0e2')
  stage.style.setProperty('--ridge', options.ridge || '#425637')
  stage.style.setProperty('--light', options.light || '#fff8df')
  const cover = make('button', 'fill cover', stage)
  const field = make('span','fill field',cover)
  const place = make('span','place',cover)
  const country = make('span','small',place)
  const name = make('span','title',place)
  make('span','index-link',cover,(options.indexLabel || options.heading) + ' ↑')
  const directory = make('div','fill directory',stage)
  make('h2','heading',directory,options.heading)
  const list = make('div','list',directory)
  const preview = make('div','peek',stage)
  preview.setAttribute('aria-hidden','true')
  const curtain = make('div','fill curtain',stage)
  curtain.setAttribute('aria-hidden','true')
  const mark = make('div','mark',curtain)
  let current = 0, visible = false
  let images = []
  function setView(i) {
    current=i
    const view = views[i]
    if (!view) return
    field.replaceChildren()
    picture(field,view.image)
    name.textContent = view.title
    country.textContent = view.country
  }
  function showPreview(i,button,event) {
    if (progress !== 1 || event?.pointerType === 'touch') return
    const rootBox = stage.getBoundingClientRect()
    const row = button.getBoundingClientRect()
    const x = event ? event.clientX-rootBox.left : rootBox.width*.71
    const y = event ? event.clientY-rootBox.top : row.top-rootBox.top+row.height/2
    const left = Math.max(.19,Math.min(.81,x / Math.max(1,rootBox.width) + (x > rootBox.width*.63 ? -.16 : .17)))
    const top = Math.max(.21,Math.min(.79,y / Math.max(1,rootBox.height)))
    preview.style.left = left*100 + '%'
    preview.style.top = top*100 + '%'
    images.forEach((element,index) => { element.hidden = index !== i })
    preview.hidden = false
  }
  const buttons = views.map((view,i) => {
    const button = make('button','row',list)
    make('span','row-title',button,view.title)
    make('span','country',button,view.country)
    make('span','subject',button,view.subject)
    make('span','arrow',button,'↗').setAttribute('aria-hidden','true')
    images.push(picture(preview,view.image))
    listen(button,'pointermove',e => showPreview(i,button,e))
    listen(button,'focus',() => { if (button.matches(':focus-visible')) showPreview(i,button) })
    for (const event of ['pointerleave','blur','pointercancel']) {
      listen(button,event,() => { preview.hidden = true })
    }
    listen(button,'click',() => {
      setView(i)
      mark.textContent = view.title
      go(0)
    })
    return button
  })
  setView(0)
  listen(cover,'click',() => {
    mark.textContent = options.heading
    go(1-target)
  })
  listen(stage,'keydown',e => { if (e.key === 'Escape') go(0) })
  listen(directory,'scroll',() => { preview.hidden=true })
  const peaks = [7,3,5,1,4,0,4,8,6,9,5,7,2,4,0,3,6,4,8,5,7]
  function draw(p) {
    const next = p >= .5
    const focused = stage.contains(doc.activeElement)
    cover.hidden = next
    directory.hidden = !next
    preview.hidden = true
    if (visible !== next && focused) (next ? buttons[current] : cover)?.focus({preventScroll:true})
    visible = next
    curtain.hidden = p === 0 || p === 1
    if (curtain.hidden) return
    const rise = ease(p/.455)
    const leave = ease((p-.535)/.465)
    const height = 100 - 113 * rise
    const edge = 113 - 125 * leave
    const outline = peaks.map((value,i) => (5*i)+'% '+(height+value*1.24)+'%')
    for (let i=20; i>=0; i--) outline.push((5*i)+'% '+(edge+peaks[(i+7)%21])+'%')
    curtain.style.clipPath = 'polygon(' + outline.join(',') + ')'
    mark.style.transform = 'translateY(' + (140-280*ease(p)) + '%)'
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
