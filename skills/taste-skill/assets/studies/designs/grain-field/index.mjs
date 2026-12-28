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
  const stage = make('div', 'grain-field', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  const reader = make('div', 'fill reader', stage)
  reader.tabIndex = 0
  reader.setAttribute('role','region')
  reader.setAttribute('aria-label', options.label || options.heading || 'Story')
  const track = make('div', 'track', reader)
  track.style.height = (1 + Math.max(.5, Math.min(12, Number(options.distance) || 3.7))) * 100 + '%'
  const scene = make('div', 'scene', track)
  const chapters=Array.isArray(options.scenes)?options.scenes:[]
  stage.style.setProperty('--ink',options.ink || '#f7efd6')
  stage.style.setProperty('--paper',options.paper || '#07161c')
  const canvas=make('canvas','fill grains',scene)
  const ctx=canvas.getContext('2d')
  canvas.setAttribute('aria-hidden','true')
  const inventory=make('div','inventory',scene)
  inventory.hidden=true
  const heading=make('h2','heading',scene,options.heading)
  const copy=make('div','copy',scene)
  copy.setAttribute('aria-live','polite')
  const name=make('div','name',copy)
  const description=make('div','description',copy)
  const index=make('div','index',scene)
  const buttons=chapters.map((item,i)=>{
    const button=make('button','chapter',index,item.title)
    listen(button,'click',()=>{
      reader.scrollTo({top:(reader.scrollHeight-reader.clientHeight)*i/Math.max(1,chapters.length-1),behavior:reduce.matches?'auto':'smooth'})
    })
    return button
  })
  const originals=chapters.map(item=>{
    const image=picture(inventory,item.image)
    listen(image,'load',()=>{cache.clear();queue()})
    return image
  })
  const cache=new Map()
  const sampler=doc.createElement('canvas')
  const source=sampler.getContext('2d',{willReadFrequently:true})
  const density=Math.min(60000,Math.max(4000,Number(options.density)||33000))
  let cols=0,rows=0,field,noise,active=-1
  function colors(i) {
    if(cache.has(i))return cache.get(i)
    const image=originals[i]
    if(!image?.naturalWidth)return null
    const scale=Math.max(cols/image.naturalWidth,rows/image.naturalHeight)
    const width=cols/scale,height=rows/scale
    sampler.width=cols;sampler.height=rows
    source.drawImage(image,(image.naturalWidth-width)*.5,(image.naturalHeight-height)*.5,width,height,0,0,cols,rows)
    try{
      const data=source.getImageData(0,0,cols,rows).data
      cache.set(i,data)
      return data
    }catch{ return null }
  }
  function allocate() {
    const aspect=stage.clientWidth/Math.max(1,stage.clientHeight)
    const count=Math.floor(density*(aspect>.92 ? 1 : .72))
    cols=Math.max(1,Math.floor(Math.sqrt(count*aspect)))
    rows=Math.max(1,Math.floor(count/cols))
    canvas.width=cols*4;canvas.height=rows*4
    field=ctx.createImageData(canvas.width,canvas.height)
    noise=new Float32Array(cols*rows*5)
    let seed=68
    for(let i=0;i<noise.length;i++)noise[i]=((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
    cache.clear()
  }
  // Color and position are interpolated independently. The same speck
  // stays on the same path when the visitor scrolls backwards.
  function render(a,b,phase) {
    const first=colors(a),last=colors(b)
    if(!first&&!last)return
    const from=first || last,to=last || first
    const w=canvas.width,h=canvas.height, pixels=field.data
    const t=ease((phase-.08)/.84)
    const crest=Math.sin(Math.PI*t)
    pixels.fill(0)
    for(let y=0;y<rows;y++){
      const v=y/rows
      for(let x=0;x<cols;x++){
        const id=y*cols+x,i=id*4,j=id*5,u=x/cols
        const rise=noise[j+2],wind=noise[j+3]-.5
        const lift=crest*(.02+.27*rise)
        const swell=Math.sin((u*2+t)*Math.PI*1.6+rise*1.7)
        const ridge=.18+.115*Math.abs(2*u-1)+.043*Math.sin(13*u+2*a+t*2)+.016*Math.sin(37*u-t*2)
        const edge=ease((.51-Math.abs(u-.5))/.08)*ease((1.03-v)/.18)*ease((v-ridge-.018*swell)/.11)
        const r=from[i]+(to[i]-from[i])*t
        const g=from[i+1]+(to[i+1]-from[i+1])*t
        const blue=from[i+2]+(to[i+2]-from[i+2])*t
        const light=(r+g+blue)/765
        const px=Math.floor(4*x+noise[j]*3+w*crest*(.18*wind+.047*swell))
        const py=Math.floor(4*y+noise[j+1]*3-h*(lift*(.65+swell*.39)+.038*light))
        if(px<0 || px>=w-4 || py<0 || py>=h-4 || !edge)continue
        const size=noise[j+4]>.54+crest*.24 ? 4 : noise[j+4]>.13+crest*.16?3:2
        const value=(.92+noise[j+4]*.42)
        const alpha=255*edge*(.85+noise[j+4]*.4)
        for(let l=0;l<size;l++)for(let m=0;m<size;m++){
          const out=((py+l)*w+px+m)*4
          pixels[out]=r*value;pixels[out+1]=g*value;pixels[out+2]=blue*value
          pixels[out+3]=size===4&&(l===0||l===3)&&(m===0||m===3)?alpha*.35:alpha
        }
      }
    }
    ctx.putImageData(field,0,0)
  }
  function draw(scroll){
    if(!chapters.length || !stage.clientWidth || !stage.clientHeight)return
    if(!field || Math.abs(stage.clientWidth/stage.clientHeight-cols/rows)>.023)allocate()
    const position=scroll*(chapters.length-1),current=Math.round(position)
    const begin=reduce.matches?current:Math.floor(position)
    const phase=reduce.matches?0:position-begin
    render(begin,Math.min(begin+1,chapters.length-1),phase)
    if(current!==active) {
      active=current
      name.textContent=chapters[current].title
      description.textContent=chapters[current].detail
      buttons.forEach((button,i)=>button.setAttribute('aria-current',String(i===active)))
    }
    const turn=Math.sin(Math.PI*phase)
    copy.style.transform='translateY('+turn*turn*110+'%)'
    copy.style.opacity=String(1-turn*turn)
    heading.style.transform='scale('+(reduce.matches?1:1-.63*ease(scroll*4))+')'
  }
  let frame = 0
  function redraw() {
    frame = 0
    const p = clamp(reader.scrollTop / Math.max(1,reader.scrollHeight - reader.clientHeight))
    draw(p)
  }
  function queue() {
    if (!frame) frame = win.requestAnimationFrame(redraw)
  }
  listen(reader, 'scroll', queue)
  listen(reduce, 'change', queue)
  const resize = new win.ResizeObserver(queue)
  resize.observe(stage)
  draw(0)
  return () => {
    resize.disconnect()
    listeners.abort()
    if (frame) win.cancelAnimationFrame(frame)
    stage.remove()
  }
}
