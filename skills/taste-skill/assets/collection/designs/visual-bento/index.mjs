export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
  const num = (n, fallback, min, max) => clamp(Number.isFinite(n) ? n : fallback, min, max)
  const create = (tag, cls, parent, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const cleanups = []
  const listen = (element, name, fn, config) => {
    element.addEventListener(name, fn, config)
    cleanups.push(() => element.removeEventListener(name, fn, config))
  }
  let alive = true
  const host = create('div', 'visual-bento', root)
  if (typeof options.font==='string' && options.font.length<=120) host.style.fontFamily=options.font
  function dispose() {
    if (!alive) return
    alive = false
    for (const release of cleanups.splice(0)) release()
    host.remove()
  }
  function source(value) {
    if (typeof value !== 'string' || !value.trim()) return ''
    if (/^data:image\/(png|avif|jpeg|webp|gif);base64,/i.test(value)) return value
    try {
      const url = new URL(value, doc.baseURI)
      if (/^(https?|blob):$/.test(url.protocol) || (url.protocol==='file:' && doc.location.protocol==='file:')) return url.href
    } catch {}
    return ''
  }
  function picture(parent, value, alt = '', cls = '') {
    const image = create('img', cls, parent)
    image.alt = alt
    image.draggable = false
    const src = source(value)
    if (src) image.src = src
    else image.hidden = true
    return image
  }
  for(const name of ['ink','edge','panel','muted','backing','paper'])host.style.setProperty('--'+name,options[name])
  host.style.backgroundColor=options.paper
  host.style.setProperty('--cols',String(Math.round(num(options.columns,3,1,6))))
  host.style.setProperty('--gap',num(options.gap,20,0,120)+'px')
  host.style.setProperty('--radius',num(options.radius,20,0,120)+'px')
  host.style.setProperty('--inset',num(options.inset,9,0,40)+'%')
  const grid=create('div','catalog',host)
  grid.setAttribute('role','group');grid.setAttribute('aria-label',options.label || 'Gallery')
  const modal=create('dialog','viewer',host)
  const full=create('img','full',modal)
  const note=create('div','note',modal)
  const name=create('strong','',note)
  const text=create('span','',note)
  const close=create('button','close',note,'×')
  close.type='button';close.setAttribute('aria-label','Close image')
  listen(close,'click',()=>modal.close())
  listen(modal,'click',e=>{if(e.target===modal)modal.close()})
  cleanups.push(()=>{if(modal.open)modal.close()})
  ;(options.items||[]).forEach((item,index)=>{
    let url=''
    if(item.href?.trim()){
      try{
        const target=new URL(item.href,doc.baseURI)
        if(['https:','http:'].includes(target.protocol))url=target.href
      }catch{}
    }
    const card=create(url?'a':'button','entry',grid)
    if(url)card.href=url
    else {
      card.type='button'
      card.setAttribute('aria-haspopup','dialog')
      listen(card,'click',()=>{
        if(options.onOpen){options.onOpen(item,index);return}
        full.src=source(item.src);full.alt=item.alt
        name.textContent=item.title;text.textContent=item.summary
        modal.setAttribute('aria-label',item.title)
        modal.showModal()
      })
    }
    const windowFrame=create('span','window',card)
    picture(windowFrame,item.src,item.alt)
    const copy=create('span','copy',card)
    create('b','',copy,item.title)
    create('span','desc',copy,item.summary)
    const tags=create('span','tags',copy)
    for(const word of [item.category,item.tag])if(word)create('span','',tags,word)
  })
  return dispose
}
