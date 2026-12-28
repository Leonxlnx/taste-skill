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
  const shell = el('div', 'radius-crop', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#ffb88c')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#152c26')
  shell.style.setProperty('--accent', win.CSS.supports('color', options.accent || '') ? options.accent : '#e9ff6f')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 220
  shell.style.setProperty('--duration', duration + 'ms')
  const frame=el('div','frame',shell)
  el('h2','',frame,options.title)
  const region=el('div','region',frame)
  const box=el('div','box',region)
  const print=image('print',box,options.src,options.alt || '')
  const sides=['Top','Right','Bottom','Left']
  const values=sides.map((_,i)=>clamp(Math.round(Number(options.positions?.[i])||40),1,99))
  const handles=sides.map((side,i)=>{
    const handle=button('pin p'+i,box,side+' edge')
    handle.setAttribute('role','slider')
    handle.setAttribute('aria-valuemin','1')
    handle.setAttribute('aria-valuemax','99')
    handle.setAttribute('aria-orientation',i%2?'vertical':'horizontal')
    return handle
  })
  const info=el('div','info',frame)
  const output=el('code','formula',info)
  const copy=button('copy',info,'Copy CSS',options.copy || 'Copy')
  function copyOutput(target, trigger) {
    const original = trigger.textContent
    listen(trigger,'click',async () => {
      const value = typeof target.value === 'string' ? target.value : target.textContent
      try {
        await win.navigator.clipboard.writeText(value)
        if (!events.signal.aborted) trigger.textContent = 'Copied'
      } catch {
        if (events.signal.aborted) return
        const range = doc.createRange()
        range.selectNodeContents(target)
        const selection = win.getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
        trigger.textContent = 'Select and copy'
      }
    })
    return () => { trigger.textContent = original }
  }
  const changed=copyOutput(output,copy)
  const form=el('div','form',frame)
  const label=el('label','enable',form)
  const check=el('input','',label)
  check.type='checkbox'
  check.checked=Boolean(options.custom)
  el('span','',label,'Custom size')
  const dimensions=el('div','dimensions',form)
  const measures=['Width','Height'].map((name,i)=>{
    const label=el('label','',dimensions)
    el('span','',label,name)
    const input=el('input','',label)
    input.type='number'
    input.min='90'
    input.max='2000'
    input.value=clamp(Math.round(Number(i?options.height:options.width)||400),90,2000)
    listen(input,'input',()=>{if(input.validity.valid && input.value)layout()})
    listen(input,'change',()=>{input.value=clamp(Math.round(Number(input.value)||400),90,2000);layout()})
    return input
  })
  function render() {
    const [top,right,bottom,left]=values
    const list=parts=>parts.map(p=>p+'%').join(' ')
    const css=list([top,100-top,100-bottom,bottom])+' / '+list([left,right,100-right,100-left])
    print.style.borderRadius=css
    output.textContent='border-radius: '+css+';'
    changed()
    handles.forEach((pin,i)=>{
      pin.style[i%2?'top':'left']=values[i]+'%'
      pin.setAttribute('aria-valuenow',values[i])
      pin.setAttribute('aria-valuetext',values[i]+'%')
    })
  }
  function layout() {
    dimensions.hidden=!check.checked
    const width=check.checked?Number(measures[0].value):1
    const height=check.checked?Number(measures[1].value):1
    const scale=Math.min(region.clientWidth/width,region.clientHeight/height)
    box.style.width=width*scale+'px'
    box.style.height=height*scale+'px'
  }
  let drag
  handles.forEach((pin,i)=>{
    listen(pin,'pointerdown',e=>{
      if(drag||e.button!==0)return
      drag={id:e.pointerId,rect:box.getBoundingClientRect()}
      pin.setPointerCapture(e.pointerId)
      box.classList.add('drawing')
    })
    listen(pin,'pointermove',e=>{
      if(drag?.id!==e.pointerId)return
      const r=drag.rect
      const fraction=i%2?(e.clientY-r.top)/r.height:(e.clientX-r.left)/r.width
      values[i]=clamp(Math.round(fraction*100),1,99)
      render()
    })
    listen(pin,'lostpointercapture',()=>{drag=null;box.classList.remove('drawing')})
    listen(pin,'keydown',e=>{
      const step=e.shiftKey?10:1
      const delta=({ArrowLeft:-step,ArrowRight:step,ArrowUp:i%2?-step:step,ArrowDown:i%2?step:-step,Home:-100,End:100})[e.key]
      if (!delta)return
      e.preventDefault()
      values[i]=clamp(values[i]+delta,1,99)
      render()
    })
  })
  listen(check,'change',layout)
  const observer=new win.ResizeObserver(layout)
  observer.observe(region)
  layout()
  render()

  return () => {
    events.abort()
    shell.remove()
  }
}
