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
  const stage = make('section', 'paired-plates', root)
  stage.setAttribute('aria-label',options.title || 'Portfolio')
  if (typeof options.font === 'string') stage.style.fontFamily = options.font
  function image(parent, src, alt = '') {
    const node = make('img','',parent)
    node.alt = alt
    node.draggable = false
    picture(node,src)
    return node
  }
  listen(motion, 'change', () => {
    if (motion.matches)
      stage.getAnimations({subtree:true}).forEach(animation => animation.cancel())
  })
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 620))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'accent']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const sets = [options.left||[],options.right||[]]
  const seen = new Set()
  const main = make('div','main',stage)
  const sides = []
  const picks = [-1,-1]
  const header = make('div','header',main)
  make('span','name',header,options.title)
  make('span','label',header,options.leftTitle)
  make('span','label',header,options.rightTitle)
  const result = make('span','result',main)
  const merge = make('button','merge',main,options.merge||'Combine')
  const viewer = make('div','viewer',stage)
  viewer.inert = true
  const proof = make('div','proof',viewer)
  const sheet = image(proof,null)
  const ink = image(proof,null)
  const tools = make('div','tools',viewer)
  const leftName = make('span','plate-name',tools)
  const range = make('input','ratio',tools)
  range.type = 'range'
  range.min = '0'
  range.max = '100'
  range.value = '60'
  range.setAttribute('aria-label',options.balance||'Balance')
  const rightName = make('span','plate-name',tools)
  const close = make('button','close',viewer,options.close||'Back')
  const report = ()=>options.onPair?.(sets[0][picks[0]],sets[1][picks[1]],Number(range.value)/100)
  function count() { result.textContent = seen.size+'/'+(sets[0].length*sets[1].length) }
  function choose(side,index) {
    const data = sets[side][index]
    const pane = sides[side]
    const before = pane.buttons[index].getBoundingClientRect()
    picks[side] = index
    pane.column.inert = true
    pane.hold.inert = false
    pane.host.classList.add('locked')
    picture(pane.plate,data.src)
    pane.plate.alt = data.title
    pane.note.textContent = data.note
    if (!motion.matches) {
      const after = pane.plate.getBoundingClientRect()
      const dx = before.x+before.width/2-after.x-after.width/2
      const dy = before.y+before.height/2-after.y-after.height/2
      pane.plate.getAnimations().forEach(a=>a.cancel())
      pane.plate.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+(before.width/after.width)+')'},{transform:'none'}],
        {duration,easing:'cubic-bezier(.15,.83,.26,1)'})
    }
    const ready = picks.every(i=>i>=0)
    main.classList.toggle('ready',ready)
    merge.disabled = !ready
    if (ready) merge.focus({preventScroll:true})
    else pane.hold.focus({preventScroll:true})
  }
  function clear(side) {
    const pane = sides[side]
    const item = pane.buttons[picks[side]]
    pane.column.inert = false
    pane.hold.inert = true
    pane.host.classList.remove('locked')
    picks[side] = -1
    merge.disabled = true
    main.classList.remove('ready')
    item?.focus({preventScroll:true})
  }
  sets.forEach((items,side)=>{
    const host = make('div',side?'right':'left',main)
    const column = make('div','column',host)
    column.tabIndex = 0
    const buttons = items.map((item,index)=>{
      const button = make('button','sheet',column)
      image(button,item.src,item.title)
      listen(button,'click',()=>choose(side,index))
      return button
    })
    const hold = make('button','hold',host)
    hold.inert = true
    const plate = image(hold,null)
    const note = make('span','note',hold)
    sides.push({column,buttons,hold,host,plate,note})
    listen(hold,'click',()=>clear(side))
  })
  function update() {
    const amount = Number(range.value)/100
    sheet.style.opacity = String(Math.min(1,2*amount))
    ink.style.opacity = String(Math.min(1,2*(1-amount)))
  }
  function combine() {
    const [a,b] = picks.map((i,side)=>sets[side][i])
    if (!a || !b) return
    leftName.textContent = ink.alt = a.title
    rightName.textContent = sheet.alt = b.title
    picture(sheet,b.src)
    picture(ink,a.src)
    seen.add(picks.join('-'))
    count()
    update()
    main.inert = true
    viewer.inert = false
    stage.classList.add('reading')
    range.focus({preventScroll:true})
    if (!motion.matches) {
      const timing = {duration,easing:'cubic-bezier(.39,.17,.15,1)'}
      ink.animate([{transform:'translateX(-51%)'},{transform:'none'}],timing)
      sheet.animate([{transform:'translateX(51%)'},{transform:'none'}],timing)
    }
    report()
  }
  function dismiss() {
    main.inert = false
    viewer.inert = true
    stage.classList.remove('reading')
    merge.focus({preventScroll:true})
  }
  merge.disabled = true
  count()
  listen(merge,'click',combine)
  listen(close,'click',dismiss)
  listen(range,'input',update)
  listen(range,'change',report)
  listen(stage,'keydown',e=>{
    if (e.key!=='Escape') return
    if (!viewer.inert) return dismiss()
    const side = picks[1]>=0 ? 1 : 0
    if (picks[side]>=0) clear(side)
  })
  return ()=>{ controller.abort(); stage.remove() }
}
