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
  const shell = el('div', 'quote-studio', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#18152b')
  shell.style.setProperty('--panel', win.CSS.supports('color', options.panel || '') ? options.panel : '#24203e')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#f3f1ff')
  shell.style.setProperty('--accent', win.CSS.supports('color', options.accent || '') ? options.accent : '#ff8a75')
  shell.style.setProperty('--black', win.CSS.supports('color', options.black || '') ? options.black : '#271532')
  shell.style.setProperty('--white', win.CSS.supports('color', options.white || '') ? options.white : '#fff2d6')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 250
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
  const bar=el('div','bar',shell)
  el('h2','',bar,options.title || 'Verse')
  const download=button('export',bar,'',options.save || 'Export PNG')
  const stage=el('div','stage',shell)
  const frame=el('div','frame',stage)
  const canvas=el('canvas','poster',frame)
  canvas.setAttribute('aria-hidden','true')
  const input=el('textarea','text',frame)
  input.value=options.text || ''
  input.maxLength=180
  input.setAttribute('aria-label','Edit poster text')
  input.spellcheck=false
  const settings=el('div','settings',shell)
  const theme=el('label','group',settings)
  el('span','',theme,'Stock')
  const stock=el('select','',theme)
  const inks=(options.inks || []).filter(t=>t && /^#[\da-f]{6}$/i.test(t.from)&&/^#[\da-f]{6}$/i.test(t.to))
  if(!inks.length)inks.push({name:'Red',from:'#ce1332',to:'#f59f2a'})
  inks.forEach(i=>el('option','',stock,i.name))
  const toggle=(label,cls,on)=>{
    const group=el('div','group',settings)
    el('span','',group,label)
    const control=button('toggle '+cls,group,label)
    control.setAttribute('aria-pressed',String(!!on))
    listen(control,'click',()=>{
      control.setAttribute('aria-pressed',String(control.getAttribute('aria-pressed')!=='true'))
      draw()
    })
    return control
  }
  const shade=toggle('Frame','shade',options.gradient!==false)
  const inverse=toggle('Dark ink','inverse',options.darkInk)
  const spaces=el('div','group',settings)
  el('span','',spaces,'Padding')
  const values=el('div','values',spaces)
  const steps=[16,32,64,96]
  let padding=steps.includes(options.padding)?options.padding:64
  const pads=steps.map(v=>{
    const pick=button('pad',values,v+' pixels',v)
    listen(pick,'click',()=>{padding=v;draw()})
    return pick
  })
  let width=clamp(Number(options.width)||680,420,1080)
  let scale=1, drag=null
  const grips=[-1,1].map(side=>{
    const grip=button('grip '+(side===1?'right':'left'),frame,'Poster width')
    grip.setAttribute('role','slider')
    grip.setAttribute('aria-valuemin','420')
    grip.setAttribute('aria-valuemax','1080')
    listen(grip,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return
      drag={x:e.clientX, start:width, scale, id:e.pointerId}
      grip.setPointerCapture(e.pointerId)
    })
    listen(grip,'pointermove',e=>{
      if(drag?.id!==e.pointerId)return
      width=clamp(Math.round(drag.start+2*side*(e.clientX-drag.x)/drag.scale),420,1080)
      draw()
    })
    listen(grip,'lostpointercapture',()=>{drag=null})
    listen(grip,'keydown',e=>{
      const delta=e.shiftKey?64:12
      const next={Home:420,End:1080,ArrowLeft:width-delta,ArrowRight:width+delta}
      if(!Object.hasOwn(next,e.key))return
      e.preventDefault()
      width=clamp(next[e.key],420,1080)
      draw()
    })
    return grip
  })
  const ctx=canvas.getContext('2d')
  function linesFor(value,max){
    const lines=[]
    for(const paragraph of value.split('\n')){
      let line=''
      for(const token of paragraph.split(/( +)/)){
        if(line.trim() && ctx.measureText(line+token).width>max){
          lines.push(line.trimEnd())
          line=''
          if(!token.trim())continue
        }
        for(const letter of token){
          if(line&&ctx.measureText(line+letter).width>max){
            lines.push(line)
            line=''
          }
          line+=letter
        }
      }
      lines.push(line)
    }
    return lines
  }
  const pressed=node=>node.getAttribute('aria-pressed')==='true'
  function draw(){
    const dark=pressed(inverse)
    const css=win.getComputedStyle(shell)
    const text=css.getPropertyValue(dark?'--black':'--white')
    const card=css.getPropertyValue(dark?'--white':'--black')
    const inner=clamp(Math.round(width/18),22,48)
    const edge=padding+inner
    const available=width-2*edge
    const font=Math.min(58,Math.max(28,Math.round(available*.117)))
    const line=Math.round(font*1.1)
    const face='610 '+font+'px "Fraunces",Georgia,serif'
    ctx.font=face
    const lines=linesFor(input.value,available)
    const textHeight=line*lines.length
    const height=2*edge+textHeight
    const density=Math.min(2,8192/height)
    canvas.width=Math.round(width*density)
    canvas.height=Math.round(height*density)
    ctx.scale(density,density)
    const colors=inks[stock.selectedIndex] || inks[0]
    const gradient=ctx.createLinearGradient(0,height*.22,width,height)
    gradient.addColorStop(0,colors.from)
    gradient.addColorStop(1,colors.to)
    if(pressed(shade)){
      ctx.fillStyle=gradient
      ctx.fillRect(0,0,width,height)
    }
    ctx.fillStyle=card
    ctx.fillRect(padding,padding,width-padding*2,height-padding*2)
    ctx.fillStyle=text
    ctx.font=face
    ctx.textBaseline='middle'
    lines.forEach((value,i)=>ctx.fillText(value,edge,edge+line*(i+.48)))
    scale=Math.max(.01,Math.min(1,(stage.clientWidth-48)/width,(stage.clientHeight-32)/height))
    frame.style.width=width*scale+'px'
    frame.style.height=height*scale+'px'
    Object.assign(input.style,{top:edge*scale+'px',left:edge*scale+'px',width:available+'px',height:textHeight+'px',font:face,lineHeight:line+'px',transform:'scale('+scale+')',color:text,background:card})
    pads.forEach((pick,i)=>pick.setAttribute('aria-pressed',String(padding===steps[i])))
    grips.forEach(grip=>grip.setAttribute('aria-valuenow',String(width)))
  }
  listen(input,'input',draw)
  listen(stock,'change',draw)
  listen(download,'click',()=>save(canvas,'verse.png'))
  const observer=new win.ResizeObserver(draw)
  observer.observe(stage)
  draw()
  doc.fonts.load('610 48px "Fraunces"').then(()=>{if(!events.signal.aborted)draw()})
  return () => {
    events.abort()
    observer.disconnect()
    shell.remove()
  }
}
