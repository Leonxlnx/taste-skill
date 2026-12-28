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
  const stage = make('div', 'triptych-run', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  const reader = make('div', 'fill reader', stage)
  reader.tabIndex = 0
  reader.setAttribute('role','region')
  reader.setAttribute('aria-label', options.label || options.heading || 'Story')
  const track = make('div', 'track', reader)
  track.style.height = (1 + Math.max(.5, Math.min(12, Number(options.distance) || 5.7))) * 100 + '%'
  const scene = make('div', 'scene', track)
  const rooms=Array.isArray(options.rooms)?options.rooms:[]
  stage.style.setProperty('--ink', options.ink || '#152341')
  stage.style.setProperty('--paper', options.paper || '#dce3f2')
  stage.style.setProperty('--accent', options.accent || '#192141')
  const cover=make('div','fill cover',scene)
  const hero=picture(cover,options.cover)
  make('h2','caption',cover,options.heading)
  const album=make('div','fill album',scene)
  const groups=rooms.map(room=>{
    const group=make('div','group',album)
    const note=make('div','note',group)
    make('h3','name',note,room.title)
    make('p','body',note,room.copy)
    const strip=make('div','strip',group)
    const pictures=(room.pictures || []).slice(0,3).map(path=>{
      const frame=make('div','crop',strip)
      return picture(frame,path)
    })
    return {group,pictures}
  })
  const finish=make('div','fill finish',scene)
  const final=options.finish || {}
  const button=make('button','poster',finish)
  button.setAttribute('aria-label',final.title || options.heading || 'Cover')
  const image=picture(button,final.image,final.title)
  const title=make('span','label',finish,final.title)
  const next=make('h2','caption',finish,final.title)
  const duration=Math.max(0,Number(options.duration ?? 1080) || 0)
  let amount=0,goal=0,animation=0,lastTick=0
  function move(now) {
    animation=0
    const step=reduce.matches||!duration?1:Math.max(0,now-lastTick)/duration
    lastTick=now
    amount=goal?Math.min(1,amount+step):Math.max(0,amount-step)
    queue()
    if(amount!==goal)animation=win.requestAnimationFrame(move)
  }
  function toggle(target) {
    goal=target
    if(animation)win.cancelAnimationFrame(animation)
    lastTick=win.performance.now()
    move(lastTick)
  }
  listen(button,'click',()=>{
    reader.scrollTop=reader.scrollHeight
    toggle(1-goal)
  })
  listen(reader,'keydown',e=>{if(e.key==='Escape')toggle(0)})
  function draw(scroll){
    const mobile=scene.clientWidth<scene.clientHeight*.92
    const size=mobile?.98:1.19
    const length=1+rooms.length*size
    const p=length*scroll
    if(scroll<.99 && goal)toggle(0)
    const position=Math.min(p,length)
    const fade=t=>reduce.matches?Number(t>=.5):ease(t)
    const grow=fade(amount)
    button.setAttribute('aria-expanded',String(!!goal))
    cover.hidden=position>1.01
    cover.style.transform='translateY('+(-100*position)+'%)'
    hero.style.transform='translateY('+(reduce.matches?0:position*24)+'%)'
    album.style.transform='translateY('+((1-position)*100)+'%)'
    groups.forEach(({group,pictures},i)=>{
      const offset=1+i*size-position
      group.style.height=(100*size)+'%'
      group.style.visibility=offset<-size || offset>1?'hidden':'visible'
      pictures.forEach((photo,j)=>{
        const reveal=fade((.51-offset-j*.087)/.34)
        photo.style.opacity=String(reduce.matches?1:.19+.81*reveal)
        photo.style.transform='scale('+(reduce.matches?1:1.11-.11*reveal)+')'
      })
    })
    const top=length-position
    finish.hidden=top>=1.01
    finish.inert=top>.7
    finish.style.transform='translateY('+(top*100)+'%)'
    const width=mobile?52:24
    const height=mobile?40:56
    button.style.width=(width+(100-width)*grow)+'%'
    button.style.height=(height+(100-height)*grow)+'%'
    button.style.cursor=grow===1?'zoom-out':'zoom-in'
    image.style.transform='scale('+(1+.15*Math.sin(grow*Math.PI))+')'
    title.style.opacity=String(1-ease(grow/.24))
    next.style.opacity=String(ease((grow-.58)/.42))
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
    if(animation)win.cancelAnimationFrame(animation)
    stage.remove()
  }
}
