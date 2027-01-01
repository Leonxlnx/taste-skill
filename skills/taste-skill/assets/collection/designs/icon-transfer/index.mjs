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
  const host = create('div', 'icon-transfer', root)
  if (typeof options.font === 'string') host.style.fontFamily = options.font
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
  const scene=create('div','scene',host)
  host.style.backgroundColor=options.paper
  host.style.setProperty('--key',options.key)
  host.style.setProperty('--pulse',options.pulse)
  host.style.setProperty('--ink',options.ink)
  host.style.setProperty('--scale',num(options.scale,1,.2,2))
  const speed=num(options.speed,1,0,6)
  host.style.setProperty('--period',2.4/(speed || 1)+'s')
  host.toggleAttribute('data-moving',speed>0)
  host.toggleAttribute('data-reversed',!!options.reverse)
  const keys=create('div','keyboard',scene)
  keys.style.opacity=num(options.opacity,.66,0,1)
  keys.setAttribute('aria-hidden','true')
  for(const row of [['','','',''],(options.legends || []).slice(0,12)]){
    const line=create('div','key-row',keys)
    for(const text of row)create('span','',create('div','key',line),text)
  }
  const transfer=create('div','transfer',scene)
  transfer.setAttribute('role','img')
  transfer.setAttribute('aria-label',(options.from?.name || 'Source')+' to '+(options.to?.name || 'Destination'))
  function mark(item){
    const node=create('div','mark',transfer)
    node.style.backgroundColor=item?.tile || 'white'
    picture(node,item?.src)
  }
  mark(options.from)
  create('div','line',transfer)
  mark(options.to)
  const obs=new win.IntersectionObserver(entries=>{
    if(alive)host.toggleAttribute('data-offscreen',!entries[entries.length-1].isIntersecting)
  })
  obs.observe(host)
  cleanups.push(()=>obs.disconnect())
  return dispose
}
