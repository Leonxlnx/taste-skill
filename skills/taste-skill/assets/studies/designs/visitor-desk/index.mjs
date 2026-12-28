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
  const stage = make('section', 'visitor-desk', root)
  stage.setAttribute('aria-label',options.title || 'Navigation')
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
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 560))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'accent', 'paper']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  if (options.display) stage.style.setProperty('--display',options.display)
  const groups=options.groups||[]
  const items=groups.flatMap(group=>group.items)
  const cover=make('div','cover',stage)
  const photo=image(cover,null)
  make('h2','brand',cover,options.title)
  const caption=make('div','caption',cover)
  const title=make('h3','',caption)
  const description=make('p','',caption)
  const shortcuts=make('div','shortcuts',cover)
  const veil=make('button','veil',stage)
  veil.tabIndex=-1
  veil.setAttribute('aria-label',options.close||'Close')
  const desk=make('div','desk',stage)
  const side=make('div','side',desk)
  const contrast=make('button','contrast',side,(options.contrast||'High contrast')+'   ◐')
  contrast.setAttribute('aria-pressed','false')
  const editor=make('div','editor',side)
  const navigation=make('div','navigation',desk)
  const list=make('nav','list',navigation)
  const empty=make('p','empty',navigation,options.empty||'No results')
  const search=make('input','search',navigation)
  search.type='search'
  search.placeholder=options.search||'Search'
  search.setAttribute('aria-label',search.placeholder)
  const toggle=make('button','toggle',stage)
  const rows=[]
  let opened=-1
  function menu(on,restore=true) {
    stage.classList.toggle('open',on)
    cover.inert=on
    desk.inert=veil.inert=!on
    toggle.textContent=on?'×':'☰'
    toggle.setAttribute('aria-label',on?options.close||'Close':options.open||'Routes')
    toggle.setAttribute('aria-expanded',String(on))
    if (restore) toggle.focus({preventScroll:true})
  }
  function select(index,announce=true) {
    const item=items[index]
    if (!item) return
    const wasOpen=!desk.inert
    menu(false,wasOpen)
    picture(photo,item.src)
    photo.alt=title.textContent=item.title
    description.textContent=item.description
    if (announce && !motion.matches) {
      photo.getAnimations().forEach(a=>a.cancel())
      photo.animate([{transform:'scale(1.09)',opacity:.45},{transform:'none',opacity:1}],
        {duration:duration*1.35,easing:'cubic-bezier(.16,.76,.26,1)'})
    }
    if (announce) options.onNavigate?.(item,index)
  }
  function update() {
    const query=search.value.toLowerCase().trim()
    let found=0
    rows.forEach(({host,label,content,links},i)=>{
      const group=groups[i]
      links.forEach((button,j)=>{
        const item=group.items[j]
        button.hidden=!(group.title+' '+item.title+' '+item.description).toLowerCase().includes(query)
      })
      const visible=links.some(button=>!button.hidden)
      host.hidden=!visible
      if (visible) found++
      const expanded=visible && (query ? true : i===opened)
      label.setAttribute('aria-expanded',String(expanded))
      content.inert=!expanded
      host.classList.toggle('active',expanded)
    })
    empty.hidden=found>0
    list.classList.toggle('picked',opened>=0 && !query)
  }
  groups.forEach((group,i)=>{
    const host=make('div','group',list)
    const label=make('button','label',host,group.title)
    const content=make('div','content',host)
    const inner=make('div','inner',content)
    const links=group.items.map(item=>{
      const button=make('button','route',inner,item.title)
      listen(button,'click',()=>select(items.indexOf(item)))
      return button
    })
    rows.push({host,label,content,links})
    listen(label,'click',()=>{
      opened=opened===i?-1:i
      search.value=''
      update()
    })
  })
  const feature=items[options.feature]||items[0]
  if (feature) {
    image(editor,feature.src,feature.title)
    make('p','featured',editor,options.featured)
    const open=make('button','more',editor,feature.title+'  ↗')
    make('p','intro',editor,feature.description)
    listen(open,'click',()=>select(items.indexOf(feature)))
  }
  for (const id of (options.shortcuts||[]).slice(0,3)) {
    if (!items[id]) continue
    const button=make('button','shortcut',shortcuts,items[id].title)
    listen(button,'click',()=>select(id))
  }
  listen(search,'input',update)
  listen(search,'keydown',e=>{
    if (e.key==='Enter') list.querySelector('.group:not([hidden]) .route:not([hidden])')?.click()
  })
  listen(contrast,'click',()=>{
    const high=stage.classList.toggle('high')
    contrast.setAttribute('aria-pressed',String(high))
  })
  listen(toggle,'click',()=>menu(desk.inert))
  listen(veil,'click',()=>menu(false))
  listen(stage,'keydown',e=>{
    if (desk.inert) return
    if (e.key==='Escape') menu(false)
    if (e.key==='Tab' && !e.shiftKey && doc.activeElement===toggle) {
      e.preventDefault()
      contrast.focus()
    }
    if (e.key==='Tab' && e.shiftKey && doc.activeElement===contrast) {
      e.preventDefault()
      toggle.focus()
    }
  })
  update()
  menu(false,false)
  select(0,false)
  return ()=>{ controller.abort(); stage.remove() }
}
