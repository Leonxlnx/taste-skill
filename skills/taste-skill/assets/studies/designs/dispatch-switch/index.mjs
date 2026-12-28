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
  const stage = make('section', 'dispatch-switch', root)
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
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 500))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'accent', 'paper']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  if (options.display) stage.style.setProperty('--display',options.display)
  const data = options.entries||[]
  const header = make('div','bar',stage)
  const explore = make('button','explore',header,options.explore||'Index')
  const search = make('input','search',header)
  search.type='search'
  search.placeholder=options.search||'Search'
  search.setAttribute('aria-label',search.placeholder)
  const home = make('button','name',header,options.title)
  const short = make('button','short',header,options.short||'Notes')
  const panel = make('div','panel',header)
  const topics = make('nav','topics',panel)
  const desk = make('section','desk',panel)
  make('h2','',desk,options.featured)
  const featureRows = make('div','features',desk)
  const more = make('div','more',header)
  const results = make('div','results',header)
  const empty = make('p','empty',results,options.empty||'No results')
  const page = make('div','page',stage)
  page.tabIndex=0
  const strip = make('button','strip',page)
  make('span','heading',strip,options.heading)
  const inner = make('span','row',strip)
  const avatar = image(inner,null)
  const topic = make('span','topicname',inner)
  const teaser = make('span','teaser',inner)
  make('span','arrow',inner,'→')
  const hero = make('div','hero',page)
  const photo = image(hero,null)
  const caption = make('div','caption',hero)
  const title = make('h2','',caption)
  const read = make('button','read',caption,options.read||'Read on')
  const article = make('div','article',page)
  const note = make('p','note',article)
  const close = make('button','top',article,'↑ '+(options.close||'Cover'))
  const matches=[]
  let index=0,mode=''
  function set(key) {
    mode=key
    for (const [el,name] of [[panel,'topics'],[more,'short'],[results,'results']]) {
      el.inert=key!==name
    }
    explore.setAttribute('aria-expanded',String(!panel.inert))
    short.setAttribute('aria-expanded',String(!more.inert))
    search.setAttribute('aria-expanded',String(!results.inert))
  }
  function show(i,announce=true) {
    const item=data[i]
    if (!item) return
    index=i
    set('')
    search.value=''
    const next=data[(index+1)%data.length]
    strip.disabled=data.length<2
    picture(avatar,next.src)
    topic.textContent=next.topic
    teaser.textContent=next.title
    picture(photo,item.src)
    photo.alt=title.textContent=item.title
    note.textContent=item.note
    page.scrollTop=0
    if (!announce) return
    if (!motion.matches) {
      for (const el of [photo,title]) {
        el.getAnimations().forEach(a=>a.cancel())
        el.animate([{opacity:.18,transform:el===photo?'scale(1.09)':'translateY(.6em)'},{opacity:1,transform:'none'}],
          {duration:duration*1.35,easing:'cubic-bezier(.16,.76,.26,1)'})
      }
    }
    read.focus({preventScroll:true})
    options.onNavigate?.(item,index)
  }
  function target(parent,cls,i,label) {
    const button=make('button',cls,parent,label)
    listen(button,'click',()=>show(i))
    return button
  }
  data.forEach((entry,i)=>{
    target(topics,'topic',i,entry.topic)
    matches.push(target(results,'match',i,entry.title))
  })
  for (const i of (options.features||[]).slice(0,3)) {
    const item=data[i]
    if (!item) continue
    const story=target(featureRows,'feature',i)
    image(story,item.src)
    make('span','kicker',story,item.topic)
    make('span','headline',story,item.title)
  }
  for (const i of options.notes||[]) if (data[i]) target(more,'jump',i,data[i].title)
  function find() {
    const value=search.value.toLowerCase().trim()
    let found=0
    matches.forEach((button,i)=>{
      const item=data[i]
      button.hidden=!(item.topic+' '+item.title+' '+item.note).toLowerCase().includes(value)
      if (!button.hidden) found++
    })
    empty.hidden=found>0
    results.scrollTop=0
    set(value?'results':'')
  }
  listen(search,'input',find)
  listen(search,'focus',find)
  listen(short,'click',()=>set(mode==='short'?'':'short'))
  listen(explore,'click',()=>set(mode==='topics'?'':'topics'))
  listen(strip,'click',()=>show((index+1)%data.length))
  listen(home,'click',()=>show(0))
  listen(read,'click',()=>{
    page.scrollTo({top:article.offsetTop,behavior:motion.matches?'instant':'smooth'})
    close.focus({preventScroll:true})
  })
  listen(close,'click',()=>{
    page.scrollTo({top:0,behavior:motion.matches?'instant':'smooth'})
    read.focus({preventScroll:true})
  })
  listen(page,'pointerdown',()=>set(''))
  listen(header,'focusout',e=>{ if (e.relatedTarget && !header.contains(e.relatedTarget)) set('') })
  listen(header,'keydown',e=>{
    if (e.key==='Escape') {
      const previous=mode
      set('')
      if (previous==='results') search.value=''
      const element=previous==='topics'?explore:previous==='short'?short:search
      element.focus({preventScroll:true})
    }
    if (!mode) return
    const root=mode==='topics'?panel:mode==='short'?more:results
    const list=Array.from(root.querySelectorAll('button:not([hidden])'))
    if (e.key==='Enter' && e.target===search && list[0]) { e.preventDefault(); list[0].click(); return }
    if (!list.length || !['ArrowUp','ArrowDown'].includes(e.key)) return
    e.preventDefault()
    const active=list.indexOf(doc.activeElement)
    const by=e.key==='ArrowDown'?1:-1
    list[active<0 ? by>0?0:list.length-1 : (active+by+list.length)%list.length].focus()
  })
  set('')
  show(0,false)
  return ()=>{ controller.abort(); stage.remove() }
}
