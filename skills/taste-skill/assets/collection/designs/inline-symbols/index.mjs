import { firstView } from '../_motion/entry.mjs'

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
  const host = create('div', 'inline-symbols', root)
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
  function spriteSource(node, src, alt, cells, frames = 1) {
    const img = picture(node, src, '', 'art-original')
    const tile = create('canvas', 'art-frame', node)
    tile.setAttribute('role','img')
    tile.setAttribute('aria-label',alt || 'Illustration')
    img.hidden = true
    let previous = -1
    const render = (frame = 0) => {
      if(!alive || !img.naturalWidth || previous === frame)return
      previous = frame
      const w = img.naturalWidth/frames, h = img.naturalHeight
      tile.width = Math.max(1,Math.min(w,Math.round(cells || w)))
      tile.height = Math.max(1,Math.round(h / w * tile.width))
      const context = tile.getContext('2d')
      context.imageSmoothingQuality='high'
      context.drawImage(img,frame*w,0,w,h,0,0,tile.width,tile.height)
      tile.style.opacity='1'
    }
    listen(img,'load',()=>render(0))
    render()
    return {img,tile,render}
  }
  host.setAttribute('role','group')
  host.setAttribute('aria-label',options.label || 'Icon group')
  const items=(options.items || []).slice(0,20), count=Math.max(1,items.length)
  const size=num(options.size,56,8,600), gap=num(options.gap,10,0,240)
  const pixels=Math.round(num(options.pixels,0,0,1024))
  const delay=num(options.stagger,.07,0,.4)
  const duration=num(options.duration,450,0,3000)
  const pictures=[]
  host.style.setProperty('--duration',duration+'ms')
  host.style.backgroundColor=options.background
  host.style.setProperty('--lift',num(options.lift,4,0,30)+'px')
  host.style.justifyContent=({left:'flex-start',right:'flex-end'})[options.align] || 'center'
  host.style.gap='min('+gap+'px,'+100/(count*4)+'cqw)'
  items.forEach((item,i)=>{
    const {tile,img}=spriteSource(host,item.src,item.name,pixels)
    pictures.push(img)
    tile.style.setProperty('--stack',(count===1?0:((count-1)/2-i)*Math.min(42,120/count))+'%')
    const width='min('+size+'px,92cqh)'
    tile.style.width=width
    tile.style.height=width
    if(!pixels)tile.style.imageRendering='auto'
    tile.style.setProperty('--delay',(Math.min(delay*i,i*.65/Math.max(1,count-1)))+'s')
  })
  if(duration && pictures.length)cleanups.push(firstView(host,pictures))
  return dispose
}
