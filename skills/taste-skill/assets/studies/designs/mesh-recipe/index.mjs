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
  const shell = el('div', 'mesh-recipe', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#102e31')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#f3f6df')
  shell.style.setProperty('--accent', win.CSS.supports('color', options.accent || '') ? options.accent : '#bfdb67')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 290
  shell.style.setProperty('--duration', duration + 'ms')
  const wrap=el('div','wrap',shell)
  const title=el('h2','',wrap,options.title)
  const stage=el('div','stage',wrap)
  const canvas=el('canvas','',stage)
  canvas.width=740
  canvas.height=456
  canvas.setAttribute('aria-label',options.title || 'Colour field')
  const panel=el('div','panel',wrap)
  const label=el('label','id',panel)
  el('span','',label,'Pattern')
  const seed=el('input','',label)
  seed.type='number'
  seed.min=1
  seed.max=9999
  seed.value=clamp(Math.round(Number(options.seed)||326),1,9999)
  const palette=el('div','palette',panel)
  const inputs=['#d0dbad','#007b89','#f0efdd','#171a12'].map((fallback,i)=>{
    const field=el('input','',palette)
    field.type='color'
    field.value=/^#[0-9a-f]{6}$/i.test(options.colors?.[i])?options.colors[i]:fallback
    field.setAttribute('aria-label','Colour '+(i+1))
    return field
  })
  const actions=el('div','actions',panel)
  const randomize=button('shuffle',actions,'',options.shuffle || 'Shuffle')
  const download=button('save',actions,'',options.save || 'Save PNG')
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
  let frame=0, animation
  function render(surface) {
    const ctx=surface.getContext('2d')
    const w=surface.width,h=surface.height
    const map=ctx.createImageData(w,h)
    const rgb=inputs.map(field=>field.value.match(/[0-9a-f]{2}/gi).map(token=>Number.parseInt(token,16)))
    const key=Number(seed.value)||1
    const phase=i=>Math.sin(key*(41.71+i*4.65))*Math.PI
    const a=phase(1),b=phase(2),c=phase(3),d=phase(4)
    const angle=Math.cos(b)*.94, cs=Math.cos(angle), sn=Math.sin(angle)
    const count=Math.floor(key/4)%3+2
    for(let j=0;j<h;j++) {
      const v=j/h-.5
      for(let i=0;i<w;i++){
        const u=i/w-.5
        const x=u*cs+v*sn,y=v*cs-u*sn
        const dx=x+.16*Math.sin(5.3*y+2.7*x+d)+.055*Math.cos(8*y+b)
        const dy=y+.14*Math.cos(5*dx+3*y+c)+.084*Math.sin(8*x-5*y+d)
        const warp=1.5+1.12*Math.sin(count*dy*2.7+dx*3.1+a)+.52*Math.cos(5.5*dx+2.4*dy+b)
        const pos=clamp(warp,0,2.9999)
        const ix=Math.floor(pos)
        const fraction=pos-ix
        const t=fraction*fraction*(3-2*fraction)
        const p=4*(j*w+i)
        for(let k=0;k<3;k++)map.data[p+k]=rgb[ix][k]*(1-t)+rgb[ix+1][k]*t
        map.data[p+3]=255
      }
    }
    ctx.putImageData(map,0,0)
  }
  function draw() {
    win.cancelAnimationFrame(frame)
    frame=win.requestAnimationFrame(()=>render(canvas))
  }
  listen(randomize,'click',()=>{
    seed.value=(Number(seed.value)+Math.floor(Math.random()*9998))%9999+1
    render(canvas)
    animation?.cancel()
    if (!reduce.matches) animation=canvas.animate([{opacity:.55},{opacity:1}],{duration,easing:'ease-out'})
  })
  listen(seed,'input',()=>{if(seed.validity.valid && seed.value)draw()})
  listen(seed,'change',()=>{seed.value=clamp(Math.round(Number(seed.value)||1),1,9999);draw()})
  inputs.forEach(field=>listen(field,'input',draw))
  listen(download,'click',()=>{
    const exported=doc.createElement('canvas')
    exported.width=1480
    exported.height=912
    render(exported)
    save(exported,'field-'+seed.value+'.png')
  })
  events.signal.addEventListener('abort',()=>{win.cancelAnimationFrame(frame);animation?.cancel()})
  render(canvas)

  return () => {
    events.abort()
    shell.remove()
  }
}
