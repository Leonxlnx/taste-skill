export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: events.signal })
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))
  const el = (tag, cls, parent, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const button = (cls, parent, label, caption) => {
    const node = el('button', cls, parent, caption)
    node.type = 'button'
    if (label) node.setAttribute('aria-label', label)
    return node
  }
  const image = (cls, parent, source, alt = '') => {
    const node = el('img', cls, parent)
    node.alt = alt
    node.draggable = false
    if (typeof source !== 'string' || !source.trim()) return node
    try {
      const url = new URL(source, doc.baseURI)
      if ((['http:', 'https:', 'blob:'].includes(url.protocol) && !url.username && !url.password) ||
        /^data:image\/(?:png|webp|avif|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(source)) node.src = url.href
    } catch {}
    return node
  }
  const shell = el('div', 'dither-sheet', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#ae302c')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#241f25')
  shell.style.setProperty('--stock', win.CSS.supports('color', options.stock || '') ? options.stock : '#fff7ed')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 350
  shell.style.setProperty('--duration', duration + 'ms')
  const source=(options.colors || []).filter(c=>/^#[\da-f]{6}$/i.test(c)).slice(0,8)
  const pigments=source.length>1 ? source : ['#161622','#fff4d7']
  const tools=el('div','tools',shell)
  const panel=el('div','panel',tools)
  el('h2','',panel,options.title)
  const modelabel=el('label','method',panel)
  el('span','',modelabel,'Dither method')
  const mode=el('select','',modelabel)
  for(const name of ['Floyd–Steinberg','Atkinson','Nearest ink'])el('option','',mode,name)
  const title=el('div','label',panel,'Inks')
  const palette=el('div','palette',panel)
  const colors=pigments.map((pigment,i)=>{
    const chip=el('input','',palette)
    chip.type='color'
    chip.value=pigment
    chip.setAttribute('aria-label','Ink '+(i+1))
    return chip
  })
  const number=el('div','number',panel)
  const less=button('less',number,'Use fewer inks','−')
  const count=el('output','',number)
  const more=button('more',number,'Use more inks','+')
  let size=clamp(Math.round(Number(options.pixelSize)||2),1,8)
  let amount=clamp(Math.round(Number(options.amount)||4),2,pigments.length)
  const slider = (parent, title, min, max, step, initial, change, suffix = '') => {
    const label = el('label','slider',parent)
    el('span','',label,title)
    const field = el('input','',label)
    field.type = 'range'
    field.min = min
    field.max = max
    field.step = step
    field.value = initial
    field.setAttribute('aria-label',title)
    const readout = el('span','value',label,field.value + suffix)
    const update = () => {
      readout.textContent = field.value + suffix
      change(Number(field.value))
    }
    listen(field,'input',update)
    return { field, update }
  }
  slider(panel,'Pixel size',1,8,1,size,v=>{size=v;request()},'×')
  const page=el('div','page',tools)
  const art=el('div','art',page)
  const original=image('original',art,options.src,options.alt || '')
  const canvas=el('canvas','',art)
  const actions=el('div','actions',page)
  const compare=button('compare',actions,'',options.compare || 'Compare')
  const saveButton=button('save',actions,'',options.save || 'Save PNG')
  saveButton.disabled=true
  let frame=0,split=false,ready=false
  const bands=[
    [[1,0,7/16],[-1,1,3/16],[0,1,5/16],[1,1,1/16]],
    [[1,0,.125],[2,0,.125],[-1,1,.125],[0,1,.125],[1,1,.125],[0,2,.125]],
    []
  ]
  function process() {
    if(!original.naturalWidth)return
    const n=Math.floor(576/size)
    canvas.width=n
    canvas.height=n
    const ctx=canvas.getContext('2d',{willReadFrequently:true})
    const w=original.naturalWidth,h=original.naturalHeight,edge=Math.min(w,h)
    ctx.drawImage(original,(w-edge)/2,(h-edge)/2,edge,edge,0,0,n,n)
    let cells
    try {cells=ctx.getImageData(0,0,n,n)} catch {return}
    const pixels=cells.data
    const adjusted=new Float32Array(pixels)
    const rgb=colors.slice(0,amount).map(input=>input.value.slice(1).match(/../g).map(pair=>Number.parseInt(pair,16)))
    const errors=bands[mode.selectedIndex]
    for(let y=0;y<n;y++) {
      for(let x=0;x<n;x++) {
        const p=4*(y*n+x)
        let nearest,dist=Infinity
        for(const swatch of rgb){
          const d=(adjusted[p]-swatch[0])**2+(adjusted[p+1]-swatch[1])**2*1.25+(adjusted[p+2]-swatch[2])**2*.8
          if(d<dist){dist=d;nearest=swatch}
        }
        for(let c=0;c<3;c++){
          pixels[p+c]=nearest[c]
          const delta=adjusted[p+c]-nearest[c]
          for(const [dx,dy,multiplier] of errors){
            if(x+dx>=0 && x+dx<n && y+dy<n)adjusted[p+c+4*(dy*n+dx)]+=delta*multiplier
          }
        }
      }
    }
    ctx.putImageData(cells,0,0)
    ready=true
    saveButton.disabled=false
  }
  function request(){
    colors.forEach((c,i)=>{c.hidden=i>=amount})
    less.disabled=amount<=2
    more.disabled=amount===pigments.length
    count.textContent=amount+' inks'
    saveButton.disabled=true
    win.cancelAnimationFrame(frame)
    frame=win.requestAnimationFrame(process)
  }
  const save = (canvas, name, mime = 'image/png', quality = .92) => {
    canvas.toBlob(blob => {
      if (!blob || events.signal.aborted) return
      const link = doc.createElement('a')
      const url = win.URL.createObjectURL(blob)
      link.href = url
      link.download = name
      link.click()
      const dispose = () => {
        win.clearTimeout(timer)
        win.URL.revokeObjectURL(url)
        events.signal.removeEventListener('abort',dispose)
      }
      const timer = win.setTimeout(dispose,4000)
      events.signal.addEventListener('abort',dispose)
    },mime,quality)
  }
  listen(saveButton,'click',()=>{
    if(!ready)return
    const full=doc.createElement('canvas')
    full.width=full.height=1152
    const ctx=full.getContext('2d')
    ctx.imageSmoothingEnabled=false
    ctx.drawImage(canvas,0,0,1152,1152)
    save(full,'ink-proof.png')
  })
  listen(original,'load',request)
  listen(mode,'change',request)
  for(const c of colors)listen(c,'input',request)
  listen(less,'click',()=>{amount=Math.max(2,amount-1);request()})
  listen(more,'click',()=>{amount=Math.min(pigments.length,amount+1);request()})
  function show() {
    art.classList.toggle('split',split)
    compare.setAttribute('aria-pressed',String(split))
  }
  listen(compare,'click',()=>{split=!split;show()})
  events.signal.addEventListener('abort',()=>win.cancelAnimationFrame(frame))
  request()
  show()

  return () => {
    events.abort()
    shell.remove()
  }
}
