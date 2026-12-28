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
  const stage = make('section', 'album-capsule', root)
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
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 670))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'accent']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const groups = (options.groups||[]).filter(group=>group.pieces?.length)
  const gallery = make('div','gallery',stage)
  const plates = make('div','plates',gallery)
  make('div','topline',gallery,options.title)
  const category = make('button','category',gallery)
  const heading = make('span','name',category)
  const count = make('sup','',category)
  const menu = make('div','menu',gallery)
  const picker = make('button','picker',gallery)
  const badge = image(picker,null)
  const name = make('span','label',picker)
  const arrow = make('span','arrow',picker,'⌄')
  const album = make('div','album',stage)
  album.inert = true
  const scene = make('div','scene',album)
  const hero = image(scene,null)
  const text = make('h2','',scene)
  const view = make('div','view',album)
  const original = image(view,null)
  const fixed = make('div','fixed',album)
  const next = make('button','advance',fixed)
  const thumb = image(next,null)
  const nextName = make('span','',next)
  make('span','arrow',next,'→')
  const exit = make('button','exit',fixed,'×')
  exit.setAttribute('aria-label',options.close||'Close')
  const slots = []
  let group = 0
  let chosen = -1
  let hovered = -1
  let last = -Infinity

  function cue(i) {
    if (!groups.length) return
    const collection = groups[group]
    const piece = collection.pieces[i]
    hovered = i
    name.textContent = piece?.title || collection.title
    picture(badge,piece?.src||collection.pieces[0].src)
    arrow.textContent = piece ? '→' : menu.inert ? '⌄' : '×'
    picker.classList.toggle('pointed',Boolean(piece))
    slots.forEach((card,j)=>card.classList.toggle('pointed',i===j))
  }
  function toggle(open) {
    menu.inert = !open
    picker.setAttribute('aria-expanded',String(open))
    category.setAttribute('aria-expanded',String(open))
    gallery.classList.toggle('choosing',open)
    cue(-1)
  }
  function select(index,focus) {
    if (!groups.length) return
    group = (index+groups.length)%groups.length
    const galleryItems = groups[group]
    heading.textContent = galleryItems.title
    count.textContent = '('+galleryItems.pieces.length+')'
    optionsList.forEach((button,j)=>button.setAttribute('aria-current',String(group===j)))
    slots.forEach((card,i)=>{
      const item = galleryItems.pieces[i]
      card.hidden = !item
      if (!item) return
      picture(card.firstElementChild,item.src)
      card.setAttribute('aria-label',item.title)
      if (!motion.matches) {
        const image = card.firstElementChild
        image.getAnimations().forEach(a=>a.cancel())
        image.animate([{transform:'scale(1.17)',clipPath:'inset(100% 0 0 0)'},{transform:'none',clipPath:'inset(0)'}],
          {duration,delay:64*i,fill:'backwards',easing:'cubic-bezier(.15,.83,.26,1)'})
      }
    })
    plates.scrollTop = 0
    toggle(false)
    if (focus) picker.focus({preventScroll:true})
  }
  function open(i) {
    const data = groups[group].pieces
    chosen = (i+data.length)%data.length
    const item = data[chosen]
    const frame = slots[chosen].getBoundingClientRect()
    const bounds = stage.getBoundingClientRect()
    picture(hero,item.src)
    picture(original,item.detail||item.src)
    hero.alt = original.alt = item.title
    picture(thumb,item.src)
    nextName.textContent = item.title
    next.disabled = data.length<2
    text.replaceChildren()
    Array.from(item.title).forEach(ch=>make('span','',text,ch))
    text.setAttribute('aria-label',item.title)
    const entering = album.inert
    album.inert = false
    gallery.inert = true
    stage.classList.add('reading')
    album.scrollTop = 0
    if (entering) exit.focus({preventScroll:true})
    if (!motion.matches) {
      hero.getAnimations().forEach(a=>a.cancel())
      const start = entering ? [frame.top-bounds.top,bounds.right-frame.right,bounds.bottom-frame.bottom,frame.left-bounds.left] : [0,bounds.width,0,0]
      hero.animate([{clipPath:'inset('+start.map(n=>n+'px').join(' ')+')'},{clipPath:'inset(0)'}],
        {duration,easing:'cubic-bezier(.56,.02,.22,1)'})
      Array.from(text.children).forEach((letter,j)=>{
        letter.animate([{transform:'translateY(103%)'},{transform:'translateY(0)'}],
          {duration:duration*.75,delay:duration*.37+23*j,easing:'cubic-bezier(.19,.85,.25,1)',fill:'backwards'})
      })
    }
    options.onSelect?.(item,group)
  }
  function dismiss() {
    stage.classList.remove('reading')
    album.inert = true
    gallery.inert = false
    slots[chosen]?.focus({preventScroll:true})
  }
  const optionsList = groups.map((item,i)=>{
    const button = make('button','choice',menu,item.title)
    listen(button,'click',()=>select(i,true))
    return button
  })
  const total = Math.max(0,...groups.map(g=>g.pieces.length))
  for (let i=0;i<total;i++) {
    const card = make('button','piece',plates)
    image(card,null)
    const cross = make('span','cross',card,'+')
    slots.push(card)
    listen(card,'pointermove',e=>{
      if (e.pointerType==='touch') return
      const box = card.getBoundingClientRect()
      cross.style.left=(e.clientX-box.left)+'px'
      cross.style.top=(e.clientY-box.top)+'px'
      if (hovered!==i) cue(i)
    })
    listen(card,'pointerleave',()=>cue(-1))
    listen(card,'focus',()=>cue(i))
    listen(card,'blur',()=>cue(-1))
    listen(card,'click',()=>open(i))
  }
  listen(album,'scroll',()=>{
    if (!album.clientHeight) return
    const amount = album.scrollTop/album.clientHeight
    for (const [i,letter] of Array.from(text.children).entries()) {
      letter.style.translate = motion.matches ? 'none' :
        '0 '+(Math.sin(Math.PI*Math.min(1,amount*1.6))*Math.sin(i*.62)*34)+'%'
    }
  },{passive:true})
  listen(picker,'click',()=>toggle(menu.inert))
  listen(category,'click',()=>toggle(menu.inert))
  listen(next,'click',()=>open(chosen+1))
  listen(exit,'click',dismiss)
  listen(gallery,'wheel',e=>{
    if (groups[group]?.pieces.length>3 || !menu.inert || Math.abs(e.deltaY)<20) return
    e.preventDefault()
    if (e.timeStamp-last<duration) return
    last = e.timeStamp
    select(group+Math.sign(e.deltaY))
  },{passive:false})
  listen(stage,'keydown',e=>{
    if (e.key==='Escape') {
      if (!album.inert) dismiss()
      else { toggle(false); picker.focus({preventScroll:true}) }
    }
    if (e.key!=='ArrowLeft' && e.key!=='ArrowRight') return
    const delta = e.key==='ArrowRight' ? 1 : -1
    if (album.inert) select(group+delta,true)
    else open(chosen+delta)
  })
  if (!groups.length) gallery.inert = true
  toggle(false)
  select(0,false)
  return ()=>{ controller.abort(); stage.remove() }
}
