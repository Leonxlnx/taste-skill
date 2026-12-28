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
  const stage = make('section', 'parallel-ledger', root)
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
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 540))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'muted', 'paper']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const sets=options.sets||[]
  const split=Math.max(1,Math.min(sets.length,Math.floor(options.columnsAt || Math.ceil(sets.length/2))))
  const bar=make('div','bar',stage)
  const find=make('button','find',bar)
  find.setAttribute('aria-label',options.search||'Search')
  const home=make('button','home',bar,options.title)
  const toggle=make('button','toggle',bar)
  const page=make('div','page',stage)
  const strap=make('span','strap',page,options.caption)
  const cover=make('button','cover',page)
  const art=image(cover,null)
  const caption=make('span','caption',cover)
  const ledger=make('div','ledger',stage)
  const columns=[make('div','side',ledger),make('div','side',ledger)]
  const footer=make('span','footer',ledger,options.caption)
  const search=make('div','search',stage)
  make('h2','',search,options.search||'Search')
  const query=make('input','query',search)
  query.type='search'
  query.placeholder=options.search||'Search'
  query.setAttribute('aria-label',query.placeholder)
  const empty=make('p','empty',search,options.empty||'No results')
  const results=make('div','results',search)
  const choices=[]
  const rows=[]
  let expanded=-1,mode='cover'
  function view(next,focus=true) {
    mode=next
    stage.dataset.mode=mode
    page.inert=mode!=='cover'
    ledger.inert=mode!=='index'
    search.inert=mode!=='search'
    toggle.setAttribute('aria-label',mode==='index'?options.close||'Close':options.menu||'Menu')
    toggle.setAttribute('aria-expanded',String(!ledger.inert))
    find.setAttribute('aria-expanded',String(!search.inert))
    if (mode==='search') query.focus({preventScroll:true})
    else if (focus) toggle.focus({preventScroll:true})
  }
  function change(index,announce=true) {
    const choice=choices[index]
    if (!choice) return
    picture(art,choice.item.src)
    art.alt=''
    caption.textContent=choice.item.title
    strap.textContent=choice.group.title
    view('cover',false)
    if (!announce) return
    cover.focus({preventScroll:true})
    if (!motion.matches) {
      art.getAnimations().forEach(a=>a.cancel())
      art.animate([{transform:'scale(1.09)'},{transform:'none'}],{duration:duration*1.35,easing:'ease-out'})
    }
    options.onNavigate?.(choice.item,choice.group)
  }
  function expand(i) {
    expanded=expanded===i ? -1 : i
    rows.forEach(({heading,body},r)=>{
      const open=expanded===r
      heading.setAttribute('aria-expanded',String(open))
      body.inert=!open
      if (open && !motion.matches) {
        Array.from(body.querySelectorAll('button')).forEach((el,j)=>{
          el.getAnimations().forEach(a=>a.cancel())
          el.animate([{opacity:0,transform:'translateY(-.46em)'},{opacity:1,transform:'none'}],
            {duration:duration*.72,delay:35*j,fill:'backwards',easing:'ease-out'})
        })
      }
    })
  }
  function filter() {
    const text=query.value.toLowerCase().trim()
    let count=0
    choices.forEach(({group,item,result})=>{
      result.hidden=!(group.title+' '+item.title).toLowerCase().includes(text)
      if (!result.hidden) count++
    })
    empty.hidden=count>0
  }
  sets.forEach((group,i)=>{
    const row=make('div','row',columns[i<split?0:1])
    const heading=make('button','heading',row,group.title)
    const body=make('div','body',row)
    const inner=make('div','inner',body)
    rows.push({heading,body})
    listen(heading,'click',()=>expand(i))
    group.items.forEach(item=>{
      const index=choices.length
      const leaf=make('button','leaf',inner,item.title)
      const result=make('button','result',results)
      image(result,item.src)
      make('span','',result,item.title)
      choices.push({item,group,result})
      listen(leaf,'click',()=>change(index))
      listen(result,'click',()=>change(index))
    })
    if (i===0 || i===split || i===sets.length-1) {
      const shortcut=make('button',i===0?'shortcut first':'shortcut',bar,group.title)
      listen(shortcut,'click',()=>{ view('index'); expanded=-1; expand(i) })
    }
  })
  listen(toggle,'click',()=>view(mode==='index'?'cover':'index'))
  listen(find,'click',()=>view(mode==='search'?'cover':'search'))
  listen(home,'click',()=>change(0))
  listen(cover,'click',()=>view('index'))
  listen(query,'input',filter)
  listen(query,'keydown',e=>{
    if (e.key==='Enter') results.querySelector('.result:not([hidden])')?.click()
  })
  listen(stage,'keydown',e=>{
    if (e.key==='Escape') view('cover')
    if (mode!=='index' || !['ArrowUp','ArrowDown'].includes(e.key)) return
    e.preventDefault()
    const buttons=Array.from(ledger.querySelectorAll('button')).filter(button=>!button.closest('[inert]'))
    const next=buttons.indexOf(doc.activeElement)+(e.key==='ArrowDown'?1:-1)
    buttons[(next+buttons.length)%buttons.length]?.focus()
  })
  filter()
  expand(-1)
  view('cover',false)
  change(0,false)
  return ()=>{ controller.abort(); stage.remove() }
}
