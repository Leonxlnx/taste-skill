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
  const stage = make('section', 'direction-panel', root)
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
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 460))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'accent', 'paper', 'text']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const menus = options.menus||[]
  const items = options.entries||[]
  const page = make('div','page',stage)
  const cover = make('div','cover',page)
  const poster = image(cover,null)
  const caption = make('div','caption',cover)
  const heading = make('h2','',caption)
  const note = make('p','',caption)
  const inspect = make('button','inspect',caption,(options.open||'Full frame')+'  ↗')
  const header = make('div','head',page)
  const home = make('button','home',header,options.title)
  const trigger = make('button','menu',header)
  const nav = make('nav','tabs',header)
  const actions = make('div','actions',header)
  const previous = make('button','previous',actions,options.previous||'Previous')
  const next = make('button','next',actions,options.next||'Next')
  const directory = make('div','directory',header)
  const expanded = make('div','expanded',stage)
  expanded.inert = true
  const photo = image(expanded,null)
  const back = make('button','back',expanded,options.close||'Close')
  const panes=[]
  const tabs=[]
  let index=0, active=-1, timer=0, narrow=stage.clientWidth<760
  function select(i,notify=true) {
    const item=items[i]
    if (!item) return
    index=i
    hide()
    picture(poster,item.src)
    poster.alt=item.title
    heading.textContent=item.title
    note.textContent=item.note
    if (notify && !motion.matches) {
      for (const el of [poster,heading,note]) {
        el.getAnimations().forEach(a=>a.cancel())
        el.animate([{opacity:.15,transform:el===poster?'scale(1.05)':'translateY(.6em)'},{opacity:1,transform:'none'}],
          {duration:duration*1.35,easing:'cubic-bezier(.15,.83,.26,1)'})
      }
    }
    if (notify) options.onNavigate?.(item,i)
  }
  function size() {
    const mobile=stage.clientWidth<760
    if (mobile!==narrow) { narrow=mobile; hide() }
    const pane=panes[active]
    if (pane) directory.style.height=Math.ceil(pane.offsetHeight)+'px'
  }
  function hide(restore=false) {
    win.clearTimeout(timer)
    const tab=tabs[active]
    active=-1
    page.classList.remove('show','browse')
    directory.inert=true
    trigger.textContent=options.menu||'Explore'
    trigger.setAttribute('aria-expanded','false')
    tabs.forEach(button=>button.setAttribute('aria-expanded','false'))
    panes.forEach(pane=>pane.inert=true)
    if (restore) (narrow ? trigger : tab)?.focus({preventScroll:true})
  }
  function show(i) {
    win.clearTimeout(timer)
    if (i===active || !menus[i]) return
    const direction=i>active ? 1 : -1
    const first=active===-1
    active=i
    tabs.forEach((button,j)=>button.setAttribute('aria-expanded',String(j===i)))
    panes.forEach((pane,j)=>pane.inert=j!==i)
    page.classList.add('show','browse')
    trigger.textContent=options.close||'Close'
    trigger.setAttribute('aria-expanded','true')
    directory.inert=false
    directory.scrollTop=0
    size()
    if (!first && !motion.matches) {
      const pane=panes[i]
      pane.getAnimations().forEach(a=>a.cancel())
      pane.animate([{opacity:.35,transform:'translateX('+(2.6*direction)+'%)'},{opacity:1,transform:'none'}],
        {duration:duration*.8,easing:'cubic-bezier(.15,.83,.26,1)'})
    }
  }
  function link(parent,id,feature) {
    const data=items[id]
    if (!data) return
    const button=make('button',feature?'feature':'entry',parent)
    if (feature) image(button,data.src)
    make('span','link',button,data.title)
    make('span','description',button,data.subtitle)
    listen(button,'click',()=>{
      select(id)
      inspect.focus({preventScroll:true})
    })
  }
  menus.forEach((menu,i)=>{
    const tab=make('button','tab',nav,menu.title)
    const pane=make('div','pane',directory)
    panes.push(pane)
    tabs.push(tab)
    const groups=make('div','groups',pane)
    groups.style.setProperty('--cols',Math.max(1,menu.groups.length))
    for (const group of menu.groups) {
      const list=make('div','group',groups)
      make('h3','',list,group.title)
      group.items.forEach(id=>link(list,id,false))
    }
    const aside=make('div','side',pane)
    make('h3','',aside,menu.feature)
    link(aside,menu.featured,true)
    listen(tab,'pointerenter',e=>{ if (!narrow && e.pointerType==='mouse') show(i) })
    listen(tab,'click',e=>{
      if (active===i && (!e.detail || narrow)) hide(true)
      else show(i)
    })
    listen(tab,'keydown',e=>{
      if (e.key==='ArrowDown') {
        e.preventDefault()
        show(i)
        pane.querySelector('button')?.focus()
      }
      if (['ArrowLeft','ArrowRight'].includes(e.key)) {
        const to=(i+tabs.length+(e.key==='ArrowLeft'?-1:1))%tabs.length
        tabs[to].focus()
        show(to)
      }
    })
  })
  listen(home,'click',()=>select(0))
  listen(next,'click',()=>select((index+1)%items.length))
  listen(previous,'click',()=>select((index+items.length-1)%items.length))
  listen(trigger,'click',()=>active===-1 ? show(0) : hide(true))
  listen(header,'pointerenter',()=>win.clearTimeout(timer))
  listen(header,'pointerleave',e=>{
    if (!narrow && e.pointerType==='mouse') timer=win.setTimeout(()=>hide(),165)
  })
  listen(header,'focusout',e=>{ if (e.relatedTarget && !header.contains(e.relatedTarget)) hide() })
  listen(cover,'pointerdown',()=>hide())
  listen(inspect,'click',()=>{
    if (!items[index]) return
    picture(photo,items[index].src)
    photo.alt=items[index].title
    page.inert=true
    expanded.inert=false
    stage.classList.add('view')
    back.focus({preventScroll:true})
  })
  function returnToCover() {
    stage.classList.remove('view')
    page.inert=false
    expanded.inert=true
    inspect.focus({preventScroll:true})
  }
  listen(back,'click',returnToCover)
  listen(stage,'keydown',e=>{
    if (e.key==='Escape') {
      if (!expanded.inert) returnToCover()
      else hide(true)
    }
  })
  const observer=new win.ResizeObserver(size)
  observer.observe(stage)
  panes.forEach(pane=>observer.observe(pane))
  previous.disabled=next.disabled=items.length<2
  inspect.disabled=!items.length
  hide()
  select(0,false)
  return ()=>{ win.clearTimeout(timer); observer.disconnect(); controller.abort(); stage.remove() }
}
