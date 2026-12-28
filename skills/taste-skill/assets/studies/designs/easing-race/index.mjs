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
  const shell = el('div', 'easing-race', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#132133')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#f8faf6')
  shell.style.setProperty('--flame', win.CSS.supports('color', options.flame || '') ? options.flame : '#ff7947')
  shell.style.setProperty('--mint', win.CSS.supports('color', options.mint || '') ? options.mint : '#9de9ca')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 1150
  shell.style.setProperty('--duration', duration + 'ms')
  const source = Array.isArray(options.controls) ? options.controls : []
  const normalize = values => [.24,.95,.45,1.14].map((fallback,i) => {
    const n = Number(values?.[i])
    return Number.isFinite(n) ? clamp(n,i%2 ? -.4 : 0,i%2 ? 1.4 : 1) : fallback
  })
  const coordinates = normalize(source)
  const comparisons = options.comparisons?.length ? options.comparisons : [{name:'Linear',controls:[0,0,1,1]}]
  const wrap = el('div','wrap',shell)
  const panel = el('div','panel',wrap)
  const editor = el('div','editor',panel)
  const graph = el('canvas','graph',editor)
  const pins = coordinates.slice(0,2).map((_,i) => button('handle h'+i,editor,'Point '+(i+1)))
  const right = el('div','right',wrap)
  const heading = el('div','heading',right)
  el('h2','',heading,options.title)
  const row = el('div','row',right)
  const output = el('code','value',row)
  const copy = button('copy',row,'Copy easing','Copy')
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
  const changed = copyOutput(output,copy)
  const controls = el('div','controls',right)
  const play = button('play',controls,'',options.play || 'Play')
  const slider = el('input','',controls)
  slider.type = 'range'
  slider.min = '150'
  slider.max = '3000'
  slider.step = '50'
  slider.value = String(duration)
  slider.setAttribute('aria-label','Duration in milliseconds')
  const reading = el('span','',controls,slider.value+' ms')
  const tracks = el('div','tracks',right)
  const tokens = [0,1].map(i => {
    const runway = el('div','runway',tracks)
    const token = el('span','token t'+i,runway)
    return el('canvas','',token)
  })
  const shelf = el('div','shelf',right)
  const swatches = comparisons.map((preset,i) => {
    const item = button('swatch',shelf,preset.name)
    const sample = el('canvas','',item)
    el('span','',item,preset.name)
    listen(item,'click',() => {
      active = i
      paint()
      run()
    })
    return {item,sample,points:normalize(preset.controls)}
  })
  let active = 0, drag, animations = []
  function bezier(points) { return 'cubic-bezier(' + points.map(x=>+x.toFixed(2)).join(', ') + ')' }
  function draw(canvas,values,main,ink) {
    const w=canvas.clientWidth, h=canvas.clientHeight
    if (!w || !h) return
    const scale=Math.min(2,win.devicePixelRatio || 1)
    canvas.width=Math.round(w*scale)
    canvas.height=Math.round(h*scale)
    const ctx=canvas.getContext('2d')
    ctx.scale(scale,scale)
    const x=t=>w*(main?t:(.1+.8*t))
    const y=t=>h*(main?(.78-.56*t):(.86-.72*t))
    if (main) {
      ctx.strokeStyle=ink
      for(let j=0; j<11; j++) {
        const a=j/10
        ctx.globalAlpha=j % 10 === 0 ? .48 : .12
        ctx.beginPath()
        ctx.moveTo(x(0),y(a))
        ctx.lineTo(x(1),y(a))
        ctx.moveTo(x(a),y(0))
        ctx.lineTo(x(a),y(1))
        ctx.stroke()
      }
      ctx.globalAlpha=.6
      ctx.beginPath()
      for(let i=0;i<2;i++) {
        ctx.moveTo(x(i),y(i))
        ctx.lineTo(x(values[2*i]),y(values[2*i+1]))
      }
      ctx.stroke()
    }
    ctx.globalAlpha=1
    ctx.strokeStyle=ink
    ctx.lineWidth=main ? 4 : 2
    ctx.beginPath()
    ctx.moveTo(x(0),y(0))
    ctx.bezierCurveTo(x(values[0]),y(values[1]),x(values[2]),y(values[3]),x(1),y(1))
    ctx.stroke()
  }
  function paint() {
    const ink=win.getComputedStyle(shell).color
    const dark=win.getComputedStyle(shell).backgroundColor
    output.textContent=bezier(coordinates)
    changed()
    draw(graph,coordinates,true,ink)
    pins.forEach((pin,i) => {
      const px=coordinates[2*i], py=coordinates[2*i+1]
      pin.style.left=px*100+'%'
      pin.style.top=(.78-.56*py)*100+'%'
      pin.setAttribute('aria-label','Point '+(i+1)+', x '+px.toFixed(2)+', y '+py.toFixed(2)+'. Adjust with arrows.')
    })
    swatches.forEach(({item,sample,points},i) => {
      item.setAttribute('aria-pressed',String(i===active))
      draw(sample,points,false,i===active?dark:ink)
    })
    draw(tokens[0],coordinates,false,dark)
    draw(tokens[1],swatches[active].points,false,dark)
  }
  function reset() {
    animations.forEach(a=>a.cancel())
    animations=[]
  }
  function run() {
    reset()
    const runners = [coordinates,swatches[active].points]
    runners.forEach((value,i) => {
      const token=tokens[i].parentNode
      const end=token.parentNode.clientWidth-token.clientWidth
      const translate='translateX('+end+'px)'
      animations.push(token.animate([{transform:'none'},{transform:translate}],{
        duration:reduce.matches ? 0 : Number(slider.value), easing:bezier(value), fill:'forwards'
      }))
    })
  }
  function adjust(i,x,y) {
    reset()
    coordinates[2*i]=clamp(Math.round(x*100)/100,0,1)
    coordinates[2*i+1]=clamp(Math.round(y*100)/100,-.4,1.4)
    paint()
  }
  pins.forEach((pin,i) => {
    listen(pin,'pointerdown',e => {
      if (drag || e.button !== 0) return
      drag={id:e.pointerId,rect:editor.getBoundingClientRect()}
      pin.setPointerCapture(e.pointerId)
    })
    listen(pin,'pointermove',e => {
      if (drag?.id !== e.pointerId) return
      const b=drag.rect
      adjust(i,(e.clientX-b.x)/b.width,(.78-(e.clientY-b.y)/b.height)/.56)
    })
    listen(pin,'lostpointercapture',() => { drag=null })
    listen(pin,'keydown',e => {
      const [x,y]=({ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]})[e.key] || []
      if (x==null) return
      e.preventDefault()
      const amount=e.shiftKey ? .1 : .01
      adjust(i,coordinates[i*2]+x*amount,coordinates[i*2+1]+y*amount)
    })
  })
  listen(play,'click',run)
  listen(slider,'input',() => { reading.textContent=slider.value+' ms' })
  listen(slider,'change',run)
  listen(reduce,'change',reset)
  events.signal.addEventListener('abort',reset)
  const observer = new win.ResizeObserver(() => { reset();paint() })
  observer.observe(panel)
  observer.observe(shelf)
  paint()

  return () => {
    events.abort()
    observer.disconnect()
    shell.remove()
  }
}
