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
  const stage = make('div', 'tracking-change', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  let progress = 0, target = 0, frame = 0, last = 0
  const duration = Math.max(0, Number(options.duration ?? 940) || 0)
  function tick(now) {
    frame = 0
    const step = reduce.matches || !duration ? 1 : Math.max(0, now - last) / duration
    last = now
    progress = target > progress ? Math.min(target, progress + step) : Math.max(target, progress - step)
    draw(progress)
    if (progress !== target) frame = win.requestAnimationFrame(tick)
  }
  function go(to) {
    target = to
    if (frame) win.cancelAnimationFrame(frame)
    last = win.performance.now()
    tick(last)
  }
  const images=Array.isArray(options.photos) ? options.photos : []
  const paper=options.paper || '#e0ecf7', ink=options.ink || '#101937'
  stage.style.setProperty('--ink',ink)
  stage.style.setProperty('--paper',paper)
  const cover=make('div','fill cover',stage)
  make('h2','heading',cover,options.heading)
  make('p','lead',cover,options.lead)
  const strip=make('div','strip',cover)
  for(const item of images)picture(strip,item.image,item.alt)
  const page=make('div','fill page',stage)
  const copy=make('p','copy',page)
  make('strong','statement',copy,(options.statement || '')+' ')
  make('span','detail',copy,options.detail)
  if(options.caption)make('div','caption',page,options.caption)
  const screen=make('canvas','fill screen',stage)
  screen.setAttribute('aria-hidden','true')
  const change=make('button','change',stage)
  const ctx=screen.getContext('2d',{alpha:false})
  const negative=doc.createElement('canvas')
  const source=negative.getContext('2d')
  const surfaces=[cover,page]
  let cache=-1
  // Use measured line breaks from the actual body type, including every wrap.
  function sample(index,w,h) {
    negative.width=w;negative.height=h
    const box=stage.getBoundingClientRect()
    source.fillStyle=paper
    source.fillRect(0,0,w,h)
    source.fillStyle=ink
    source.textBaseline='middle'
    for(const node of surfaces[index].querySelectorAll('h2,.lead,strong,span,.caption')){
      if(!node.firstChild)continue
      const style=win.getComputedStyle(node)
      source.font=style.fontStyle+' '+style.fontWeight+' '+style.fontSize+' '+style.fontFamily
      source.letterSpacing=style.letterSpacing==='normal' ? '0px' : style.letterSpacing
      const range=doc.createRange()
      for(const token of node.textContent.matchAll(/\S+/gu)) {
        range.setStart(node.firstChild,token.index)
        range.setEnd(node.firstChild,token.index+token[0].length)
        const line=range.getBoundingClientRect()
        source.fillText(token[0],line.left-box.left,line.top-box.top+line.height*.5)
      }
    }
    for(const image of surfaces[index].querySelectorAll('img')){
      if(!image.naturalWidth)continue
      const b=image.getBoundingClientRect()
      const s=Math.max(b.width/image.naturalWidth,b.height/image.naturalHeight)
      if(!s)continue
      const sw=b.width/s,sh=b.height/s
      source.drawImage(image,(image.naturalWidth-sw)/2,(image.naturalHeight-sh)/2,sw,sh,b.left-box.left,b.top-box.top,b.width,b.height)
    }
    cache=index
  }
  listen(change,'click',()=>go(1-target))
  listen(stage,'keydown',e=>{ if(e.key==='Escape')go(0) })
  listen(doc.fonts,'loadingdone',()=>{cache=-1})
  function draw(p) {
    change.textContent=(target ? options.index || 'Index' : options.about || 'About')+(target?' ↙':' ↗')
    change.setAttribute('aria-expanded',String(!!target))
    const idle=p===0 || p===1
    screen.hidden=idle
    surfaces.forEach((element,i)=>{
      element.inert=p!==i
      element.style.visibility=p===i?'visible':'hidden'
    })
    if(idle){cache=-1;return}
    const w=stage.clientWidth,h=stage.clientHeight
    if(!w||!h)return
    if(screen.width!==w||screen.height!==h){screen.width=w;screen.height=h;cache=-1}
    const side=p<.345 ? 0 : 1
    if(cache!==side)sample(side,w,h)
    const power=(1-ease((p-.51)/.49))*ease(p/.365)
    const squeeze=(1-ease((p-.32)/.43))*ease(p/.375)
    const scale=1-.57*squeeze
    const phase=Math.floor(p*40)
    let seed=9703+phase
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
    ctx.fillStyle=paper;ctx.fillRect(0,0,w,h)
    for(let y=0;y<h;) {
      const row=Math.min(h-y,1+Math.floor(random()*4))
      const jitter=power*((random()-.5)*.032+(random()<.1?(random()-.5)*.18:0))
      const left=w*((1-scale)*.5+(y/h-.5)*.094*squeeze+jitter)
      const band=y/h+.021*power*Math.sin(y*.08+phase)
      const sy=Math.min(h-row,Math.max(0,band*h))
      ctx.drawImage(negative,0,sy,w,row,left,y,w*scale,row)
      y+=row
    }
    ctx.globalAlpha=power*.46
    ctx.fillStyle=ink
    ctx.fillRect(0,((p*3.6)%1)*h,w,.009*h)
    ctx.globalAlpha=power*.24
    for(let i=0;i<Math.min(19000,w*h/62);i++){
      ctx.fillStyle=i%3?paper:ink
      ctx.fillRect(random()*w,random()*h,random()*w*.006+1,random()*3+1)
    }
    ctx.globalAlpha=1
  }
  const resize = new win.ResizeObserver(() => draw(progress))
  resize.observe(stage)
  draw(progress)
  return () => {
    listeners.abort()
    resize.disconnect()
    if (frame) win.cancelAnimationFrame(frame)
    stage.remove()
  }
}
