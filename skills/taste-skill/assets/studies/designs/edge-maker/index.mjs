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
  const shell = el('div', 'edge-maker', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#e6edfe')
  shell.style.setProperty('--panel', win.CSS.supports('color', options.panel || '') ? options.panel : '#fff')
  shell.style.setProperty('--stage', win.CSS.supports('color', options.stage || '') ? options.stage : '#b9d1ff')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#0c2343')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 460
  shell.style.setProperty('--duration', duration + 'ms')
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
  const layout=el('div','layout',shell)
  const controls=el('div','controls',layout)
  el('h2','',controls,options.title || 'Edge maker')
  const board=el('div','board',controls)
  const output=el('div','output',layout)
  const canvas=el('canvas','',output)
  canvas.setAttribute('role','img')
  canvas.setAttribute('aria-label','Generated border')
  canvas.width=1920
  canvas.height=510
  const ctx=canvas.getContext('2d')
  let peaks=[...(options.heights || [])].map(n=>clamp(Number(n)||0,0,100)/100)
  if(peaks.length<3)peaks=[.1,.7,.2,.9,.16]
  peaks=peaks.slice(0,40)
  let shape=clamp(Math.round(Number(options.shape)||0),0,2)
  let inverse=!!options.inverse
  function group(name,texts,selected,set) {
    const row=el('div','row '+name,board)
    const buttons=texts.map((text,i)=>{
      const b=button('choice',row,'',text)
      b.setAttribute('aria-pressed',String(selected===i))
      listen(b,'click',()=>{
        buttons.forEach((v,j)=>v.setAttribute('aria-pressed',String(i===j)))
        set(i)
        draw(peaks)
      })
      return b
    })
  }
  group('shape',['Curve','Steps','Peaks'],shape,i=>{shape=i})
  group('orientation',['Top','Base'],Number(!inverse),i=>{inverse=i===0})
  const fill=el('label','fill',board)
  const color=el('input','',fill)
  color.type='color'
  color.value=/^#[\da-f]{6}$/i.test(options.color)?options.color:'#fb3645'
  color.setAttribute('aria-label','Border colour')
  const hex=el('span','hex',fill,color.value.toUpperCase())
  const opacity=el('label','strength',board)
  const alpha=el('input','',opacity)
  alpha.setAttribute('aria-label','Opacity')
  alpha.type='number'
  alpha.min=0
  alpha.max=100
  alpha.value=clamp(Number.isFinite(options.opacity)?options.opacity:100,0,100)
  el('span','',opacity,'%')
  const segments=el('label','segments',board)
  const slider=el('input','',segments)
  slider.type='range'
  slider.max=39
  slider.min=2
  slider.value=peaks.length-1
  slider.setAttribute('aria-label','Segments')
  const count=el('span','count',segments,slider.value)
  const reroll=button('roll',board,'',options.shuffle || 'Shuffle')
  const saveButton=button('save',output,'',options.save || 'Save PNG')
  let frame=0
  function draw(data) {
    const {width:w,height:h}=canvas
    const n=data.length-1
    const dx=w/n
    const y=i=>h*(1-(.035+.93*data[i]))
    ctx.clearRect(0,0,w,h)
    ctx.save()
    if(inverse){ctx.translate(0,h);ctx.scale(1,-1)}
    ctx.globalAlpha=clamp(Number(alpha.value),0,100)/100
    ctx.fillStyle=color.value
    ctx.beginPath()
    ctx.moveTo(0,h)
    ctx.lineTo(0,y(0))
    for(let i=1;i<=n;i++){
      const x=i*dx
      if(shape===0)ctx.bezierCurveTo(x-dx*.55,y(i-1),x-dx*.45,y(i),x,y(i))
      else if(shape===1){
        ctx.lineTo(x-dx*.5,y(i-1))
        ctx.lineTo(x-dx*.5,y(i))
        ctx.lineTo(x,y(i))
      } else ctx.lineTo(x,y(i))
    }
    ctx.lineTo(w,h)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }
  listen(slider,'input',()=>{
    win.cancelAnimationFrame(frame)
    count.textContent=slider.value
    const n=Number(slider.value)+1
    peaks=peaks.slice(0,n)
    while(peaks.length<n)peaks.push(Math.random())
    draw(peaks)
  })
  listen(color,'input',()=>{hex.textContent=color.value.toUpperCase();draw(peaks)})
  listen(alpha,'input',()=>draw(peaks))
  listen(alpha,'change',()=>{
    alpha.value=clamp(Math.round(Number(alpha.value)),0,100)
    draw(peaks)
  })
  listen(reroll,'click',()=>{
    win.cancelAnimationFrame(frame)
    const start=peaks
    peaks=peaks.map(()=>Math.random())
    if(reduce.matches||!duration){draw(peaks);return}
    const time=win.performance.now()
    const tween=now=>{
      const t=clamp((now-time)/duration,0,1)
      draw(peaks.map((v,i)=>v+(start[i]-v)*(1-t)**3))
      if(t<1)frame=win.requestAnimationFrame(tween)
    }
    frame=win.requestAnimationFrame(tween)
  })
  listen(saveButton,'click',()=>{
    win.cancelAnimationFrame(frame)
    draw(peaks)
    save(canvas,'border.png')
  })
  events.signal.addEventListener('abort',()=>{win.cancelAnimationFrame(frame)})
  draw(peaks)
  return () => {
    events.abort()
    shell.remove()
  }
}
