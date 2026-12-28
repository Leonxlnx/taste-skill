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
  const shell = el('div', 'shadow-table', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#f8faf8')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#18241c')
  shell.style.setProperty('--accent', win.CSS.supports('color', options.accent || '') ? options.accent : '#ed622b')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 110
  shell.style.setProperty('--duration', duration + 'ms')
  const wrap=el('div','wrap',shell)
  const stage=el('div','stage',wrap)
  const plates=(options.sheets || []).slice(0,3).map((sheet,i)=>{
    const row=el('div','row',stage)
    el('span','name',row,sheet.name)
    const plate=el('div','plate',row)
    plate.style.width=(52+i*9)+'%'
    image('',plate,sheet.src,sheet.name)
    return plate
  })
  const panel=el('div','panel',wrap)
  el('h2','',panel,options.title)
  el('p','',panel,options.note)
  const controls=el('div','controls',panel)
  const validHex=x=>/^#[0-9a-f]{6}$/i.test(x)
  let strength=clamp(Number(options.density??63),1,100)
  let softness=clamp(Number(options.softness??52),0,100)
  let levels=clamp(Math.round(Number(options.layers??5)),1,8)
  let x=clamp(Number(options.x??.23),0,1),y=clamp(Number(options.y??.16),0,1)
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
  slider(controls,'Density',1,100,1,strength,n=>{strength=n;paint()},'%')
  slider(controls,'Softness',0,100,1,softness,n=>{softness=n;paint()},'%')
  const direction=el('div','direction',controls)
  el('span','',direction,'Light position')
  const pad=button('pad',direction,'Move the light')
  const emitter=el('span','emitter',pad)
  const more=el('div','more',controls)
  const color=el('label','colour',more)
  el('span','',color,'Surface')
  const swatch=el('input','',color)
  swatch.type='color'
  swatch.value=validHex(options.surface)?options.surface:'#8cd3ba'
  const tint=el('label','tint',more)
  el('span','',tint,'Tint shadows')
  const check=el('input','',tint)
  check.type='checkbox'
  check.checked=options.tint??true
  slider(more,'Layers',1,8,1,levels,n=>{levels=n;paint()})
  function paint() {
    stage.style.backgroundColor=swatch.value
    const base=swatch.value.match(/[0-9a-f]{2}/gi).map(n=>Number.parseInt(n,16))
    stage.style.color=base[0]*.299+base[1]*.587+base[2]*.114>135?'#171717':'#ffffff'
    const rgb=check.checked?base.map(n=>Math.round(n*.24)).join(', '):'0,0,0'
    emitter.style.left=(100*x)+'%'
    emitter.style.top=(100*y)+'%'
    pad.setAttribute('aria-label','Light position, '+Math.round(x*100)+'% across, '+Math.round(y*100)+'% down. Move with arrows.')
    plates.forEach((plate,i)=>{
      const elevation=[.02,.067,.145][i]*plate.clientWidth
      const layers=[]
      for(let j=1;j<=levels;j++) {
        const d=(j/levels)**1.68*elevation
        const dx=(.5-x)*d*2.7
        const dy=(.5-y)*d*2.7
        const blur=1+d*(.22+softness*.028)
        const alpha=1-Math.pow(1-Math.min(.94,strength*.0096),1/levels)
        layers.push(dx+'px '+dy+'px '+blur+'px '+(-d*.13)+'px rgba('+rgb+','+alpha+')')
      }
      plate.style.boxShadow=layers.join(',')
    })
  }
  let drag
  function move(e) {
    if(e.pointerId!==drag)return
    const area=pad.getBoundingClientRect()
    x=clamp((e.clientX-area.x)/area.width,0,1)
    y=clamp((e.clientY-area.y)/area.height,0,1)
    paint()
  }
  listen(pad,'pointerdown',e=>{
    if(drag!=null||e.button!==0)return
    drag=e.pointerId
    pad.setPointerCapture(drag)
    move(e)
  })
  listen(pad,'pointermove',move)
  listen(pad,'lostpointercapture',()=>{drag=null})
  listen(pad,'keydown',e=>{
    const d=({ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]})[e.key]
    if(!d)return
    e.preventDefault()
    const delta=e.shiftKey ? .1 : .025
    x=clamp(x+d[0]*delta,0,1)
    y=clamp(y+d[1]*delta,0,1)
    paint()
  })
  listen(pad,'click',e=>{ if(!e.detail){ x=.5;y=.5;paint() } })
  listen(swatch,'input',paint)
  listen(check,'change',paint)
  const observer=new win.ResizeObserver(paint)
  observer.observe(stage)
  paint()

  return () => {
    events.abort()
    observer.disconnect()
    shell.remove()
  }
}
