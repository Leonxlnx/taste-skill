const mounts = new WeakMap()
const fps = 24, end = 48, min = 15
const pad = n => String(n).padStart(2, '0')
const stamp = t => pad(Math.floor(t / fps)) + ':' + pad(t % fps)
const clamp = (x, a=0, b=1) => Math.min(b, Math.max(a, x))
const ease = t => (t = clamp(t)) < .5 ? 4*t*t*t : 1-4*(1-t)**3
const length = c => c.out - c.in

// Fit ink, including side bearings, instead of stretching a text box.
function typeset(ctx, font, word) {
  ctx.font = font
  let top = 1, bottom = 0, width = 0
  const glyphs = Array.from(word, char => {
    const m = ctx.measureText(char)
    top = Math.max(top, m.actualBoundingBoxAscent)
    bottom = Math.max(bottom, m.actualBoundingBoxDescent)
    const w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft + 10
    width += w
    return { char, x: m.actualBoundingBoxLeft + 5, w }
  })

  return (g, id, f, w, h, [ink, paper, accent]) => {
    const t = f/(end-1), n = glyphs.length
    g.fillStyle = [accent, paper, ink][id]
    g.fillRect(0, 0, w, h)
    g.font = font
    g.lineJoin = 'round'
    g.fillStyle = g.strokeStyle = id === 2 ? accent : ink

    function line(x, y, sx, sy, outline=false, widths) {
      g.lineWidth = outline ? 1.35 : 3
      glyphs.forEach(({char, w, x: left}, i) => {
        const scale = sx * (widths?.[i] || 1)
        if (x + w*scale > 0) {
          g.save()
          g.translate(x, y)
          g.scale(scale, sy/(top+bottom))
          if (!outline) g.fillText(char, left, top)
          g.strokeText(char, left, top)
          g.restore()
        }
        x += scale*w
      })
    }

    // One revolution, then a short counter-stroke on the outer rows.
    function belt(offset, y, height, outline) {
      let x = w * ((offset + 2.025) % 1 - 1)
      for (; x<w; x+=w) line(x,y,.95*w/width,height,outline)
    }
    if (!id) {
      const row = clamp(.55*w,.25*h,.475*h), step = row * 1.08
      const turns = ease((t-.05)/.73)
      const phase = .21 + .21 * (ease(t/.33) - ease((t-.68)/.31))
      for (let r=-Math.ceil(.5*h/step); r*step < h*.5+row*.5; r++)
        belt(r ? Math.sign(r)*phase-turns : turns, (h-row)*.5+r*step, row, r!==0)
    } else if (id===1) {
      const size = .82*h
      for (let i=0; i<6; i++) {
        const phase = t - i*.037
        const shift = (1-ease((phase+.08)/.41))*.56 + ease((phase-.56)/.3)*.33
        g.save()
        g.beginPath()
        g.rect(0, h*(.09+.82*i/6), w, size/6+.5)
        g.clip()
        belt(i%2 ? shift : -shift, .09*h, size, false)
        g.restore()
      }
    } else {
      // The counterweight travels across a fixed measure, then releases.
      const widths = glyphs.map((_,i) => .32 + ease((t-.44)/.33)*.68 +
        3.8 * (1-ease((t-.5)/.27)) * Math.exp(-(((i+.5)/n-t*1.56)**2)*n*3))
      const measure = glyphs.reduce((sum,c,i)=>sum+c.w*widths[i],0)
      const size = h * (.72 + .24 * (1-ease(t/.79)))
      line(.025*w, (h-size)*.5, .95*w/measure, size, false, widths)
    }
  }
}

export function mount(root, options={}) {
  mounts.get(root)?.()
  const doc = root.ownerDocument, win = doc.defaultView
  const de = (options.lang || root.closest('[lang]')?.lang || '').startsWith('de')
  const tr = (en, ge) => de ? ge : en
  const ctl = new win.AbortController()
  const on = (el, event, fn) => el.addEventListener(event, fn, {signal:ctl.signal})
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const el = (parent, tag, cls, label) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (label) node.setAttribute('aria-label', label)
    parent.append(node)
    return node
  }
  const box = (p,c) => el(p,'div',c)
  const btn = (parent, cls, title, action) => {
    const b = el(parent, 'button', cls, title)
    b.type = 'button'
    b.title = title
    if (action) on(b, 'click', action)
    return b
  }
  function icon(parent,d) {
    const ns = 'http://www.w3.org/2000/svg'
    const svg = doc.createElementNS(ns,'svg'), path = doc.createElementNS(ns,'path')
    svg.setAttribute('viewBox','0 0 24 24')
    svg.setAttribute('aria-hidden','true')
    path.setAttribute('d', d)
    svg.append(path)
    parent.append(svg)
    return path
  }

  const app = box(root,'cutlist')
  app.dataset.wbCutlist = ''
  const playName = tr('Play','Abspielen')
  const stage = btn(app,'cl-stage','',toggle)
  const screen = el(stage,'canvas','cl-frame')
  const bar = box(app,'cl-bar')
  const field = el(bar,'label','cl-word')
  icon(field,'M4 20l5-1 12-12-4-4L5 15z M14 6l4 4')
  const input = el(field,'input','',tr('Title text','Titeltext'))
  input.maxLength = 10
  input.spellcheck = false
  input.value = String(options.word || 'SHIFT').slice(0,10)
  const transport = box(bar,'cl-keys')
  const step = n => {stop(); seek(time()+n)}
  const arrows = (p,dir,title,fn,path) => icon(btn(p,dir<0?'cl-left':'',title,fn),path)
  const nextPath = 'M6 5l10 7-10 7z M19 5v14'
  arrows(transport,-1,tr('Previous frame','Bild zurück'),()=>step(-1),nextPath)
  const play = btn(transport,'cl-play',playName,toggle)
  const triangle = 'M6 3l15 9-15 9z'
  const playIcon = icon(play,triangle)
  arrows(transport,1,tr('Next frame','Bild weiter'),()=>step(1),nextPath)
  const clock = box(bar,'cl-clock')
  const now = el(clock,'span',''), total = el(clock,'span','')
  const move = box(bar,'cl-move')
  const arrow = 'M4 12h16 M13 5l7 7-7 7'
  const earlier = arrows(move,-1,tr('Move scene earlier','Szene nach vorn'),()=>shift(-1),arrow)
  el(move,'span','').textContent = tr('Move','Schieben')
  const later = arrows(move,1,tr('Move scene later','Szene nach hinten'),()=>shift(1),arrow)
  const reset = btn(bar,'cl-reset',tr('Reset timeline','Schnitt zurücksetzen'),restore)
  icon(reset,'M4 4v6h6 M4 10a8 8 0 1 1 2 8')

  const editor = box(app,'cl-editor')
  const ruler = box(editor,'cl-ruler')
  const ticks = box(ruler,'cl-ticks')
  ticks.ariaHidden = 'true'
  const seekbar = el(ruler,'input','',tr('Playhead','Abspielposition'))
  seekbar.type = 'range'
  on(seekbar,'input',()=>{stop();seek(+seekbar.value)})
  const track = box(editor,'cl-track')
  const head = box(track,'cl-head')
  const names = de ? ['Lauf','Schnitt','Satz'] : ['Roll','Split','Set']
  const clips = names.map((name,id)=>{
    const node = box(track,'cl-clip')
    const button = btn(node,'cl-view', name, e=>{
      stop()
      const r = button.getBoundingClientRect()
      const frac = e.detail ? clamp((e.clientX-r.left)/r.width,0,.999) : 0
      seek(before(c)+Math.floor(frac*length(c)))
    })
    const poster = el(el(button,'span','cl-window'),'canvas','')
    const caption = el(button,'span','cl-caption')
    caption.textContent = name
    const duration = el(caption,'span','')
    const c = {id,node,button,poster,duration,in:0,out:end}
    for (const side of ['in','out']) {
      const label = side==='in' ? tr('Trim start','Anfang') : tr('Trim end','Ende')
      const handle = el(node,'div','cl-handle cl-'+side,name+' '+label)
      handle.tabIndex = 0
      handle.role = 'slider'
      c[side+'El'] = handle
      on(handle,'pointerdown', e=>grab(e,c,side))
      on(handle,'pointermove', drag)
      on(handle,'lostpointercapture', release)
      on(handle,'keydown', e=>{
        if(e.altKey) return
        const key = e.key
        const d = e.shiftKey ? 6 : 1
        const delta = {ArrowLeft:-d,ArrowDown:-d,ArrowRight:d,ArrowUp:d,Home:-end,End:end}[key]
        if(!delta) return
        e.preventDefault()
        stop()
        trim(c,side,c[side]+delta)
      })
    }
    return c
  })

  let active=clips[0], frame=0, raf=0, grabState, render, palette, word='SHIFT'
  const sum = list => list.reduce((s,c)=>s+length(c),0)
  const before = c => sum(clips.slice(0,clips.indexOf(c)))
  const time = () => before(active)+frame-active.in
  const size = () => sum(clips)
  const ratio = () => Math.min(win.devicePixelRatio || 1,2)

  function paint() {
    const {id} = active
    const f = reduced.matches ? [0,24,47][id] : frame
    render(screen.getContext('2d'),id,f,screen.width,screen.height,palette)
    const t = time()
    seekbar.value = t
    seekbar.ariaValueText = now.textContent = stamp(t)
    head.style.left = (frame-active.in+.25)/length(active)*100+'%'
  }

  function seek(t) {
    t = clamp(t,0,size()-1)
    for (const c of clips) {
      if (t<length(c)) {
        if (active!==c) {
          active=c
          select()
        }
        frame=c.in+t
        break
      }
      t-=length(c)
    }
    paint()
  }

  function select() {
    active.node.append(head)
    for (const c of clips) {
      c.button.setAttribute('aria-pressed',c===active)
      c.node.classList.toggle('cl-selected',c===active)
    }
    earlier.closest('button').ariaDisabled = active===clips[0]
    later.closest('button').ariaDisabled = active===clips[2]
  }

  function layout() {
    const frames = size()
    total.textContent = ' / '+stamp(frames)
    seekbar.max = frames-1
    ticks.replaceChildren()
    for (let t=0;t<frames-4;t+=6) {
      const mark = el(ticks,'span','')
      mark.style.left = 100*t/frames+'%'
      if (t%fps===0) mark.textContent=t/fps+'s'
    }
    for (const c of clips) {
      const n = length(c)
      c.node.style.flex = n+' 1 0%'
      c.duration.textContent = stamp(n)
      c.poster.style.width = 100*end/n+'%'
      c.poster.style.left = -100*c.in/n+'%'
      for (const side of ['in','out']) {
        const h=c[side+'El']
        h.ariaValueMin = side==='in' ? 0 : c.in+min
        h.ariaValueMax = side==='in' ? c.out-min : end
        h.ariaValueNow = c[side]
        h.ariaValueText = stamp(c[side])
      }
    }
    select()
  }

  function thumbnails() {
    const scale = ratio()
    const width = Math.max(1,Math.round(editor.clientWidth*end/size()*scale))
    const height = Math.max(1,Math.round(clips[0].poster.clientHeight*scale))
    const count = Math.max(1,Math.round(width/(height*1.72)))
    for (const {poster,id} of clips) {
      poster.width = width
      poster.height = height
      const g = poster.getContext('2d')
      for (let i=0;i<count;i++) {
        const x = Math.round(i*width/count), w=Math.round((i+1)*width/count)-x
        g.save()
        g.translate(x,0)
        g.beginPath()
        g.rect(0,0,w,height)
        g.clip()
        render(g,id,Math.round((i+.5)*(end-1)/count),w,height,palette)
        g.restore()
      }
    }
  }

  function resize() {
    if (ctl.signal.aborted) return
    const style=win.getComputedStyle(screen)
    palette=[style.backgroundColor, style.color, style.getPropertyValue('--cut-accent').trim() || style.color]
    screen.width=Math.max(1, Math.round(screen.clientWidth*ratio()))
    screen.height=Math.max(1, Math.round(screen.clientHeight*ratio()))
    word = input.value.toUpperCase().replace(/[^\p{L}\p{N}]/gu,'').slice(0,10) || word
    render=typeset(screen.getContext('2d'),'900 160px '+style.fontFamily,word)
    thumbnails()
    paint()
  }

  function trim(c,side,t) {
    active=c
    c[side]=side==='in' ? clamp(t,0,c.out-min) : clamp(t,c.in+min,end)
    frame=side==='in' ? c.in : c.out-1
    layout()
    if (grabState) {
      const s=grabState
      track.style.width = 100*size()/s.frames+'%'
      track.style.left = side==='in' ? 100*(c.in-s.start)/s.frames+'%' : ''
    } else thumbnails()
    paint()
  }

  function grab(e,c,side) {
    if (e.button!==0 || grabState) return
    stop()
    e.currentTarget.setPointerCapture(e.pointerId)
    grabState={c,side,start:c[side],x:e.clientX,id:e.pointerId,frames:size()}
    trim(c,side,c[side])
  }
  function drag(e) {
    const s=grabState
    if (!s || e.pointerId!==s.id) return
    const delta=Math.round((e.clientX-s.x)*s.frames/editor.clientWidth)
    trim(s.c,s.side,s.start+delta)
  }
  function release() {
    if (!grabState) return
    grabState=null
    track.style.width=track.style.left=''
    thumbnails()
  }

  function settle() {
    for (const c of clips) c.motion?.cancel()
  }
  function shift(dir) {
    const i=clips.indexOf(active), j=i+dir
    if (!clips[j] || grabState) return
    stop()
    const x = c => c.node.getBoundingClientRect().left
    const old = clips.map(c=>[c,x(c)])
    settle()
    const focus = doc.activeElement
    clips.splice(j,0,...clips.splice(i,1))
    track.insertBefore(clips[Math.min(i,j)].node,clips[Math.max(i,j)].node)
    if (doc.activeElement!==focus) focus?.focus({preventScroll:true})
    select()
    paint()
    if (!reduced.matches) for (const [c,from] of old) {
      const d = from-x(c)
      if (d && c.node.animate) c.motion=c.node.animate([
        {transform:'translateX('+d+'px)'},
        {transform:'translate('+d*.45+'px,'+(c===active?-12:6)+'px)'},
        {transform:'none'}
      ],{duration:285,easing:'cubic-bezier(.27,.72,.24,1)'})
    }
  }
  function restore() {
    stop()
    release()
    settle()
    clips.sort((a,b)=>a.id-b.id)
    for (const c of clips) {
      c.in=0
      c.out=end
      track.append(c.node)
    }
    layout()
    thumbnails()
    seek(0)
  }

  function playbackState(running) {
    const title = running ? 'Pause' : playName
    playIcon.setAttribute('d', running ? 'M5 3h5v18H5z M14 3h5v18h-5z' : triangle)
    play.ariaLabel=play.title=title
    stage.ariaLabel=title+' · '+word
  }
  function stop() {
    if (!raf) return
    win.cancelAnimationFrame(raf)
    raf=0
    playbackState(false)
  }
  function toggle() {
    if (raf) return stop()
    if (time()===size()-1) seek(0)
    const start=time(), epoch=win.performance.now()
    playbackState(true)
    function tick(ms) {
      const t=start+Math.floor(Math.max(ms-epoch,0)*fps/1000)
      if (t!==time()) seek(t)
      if (t>=size()-1) stop()
      else raf=win.requestAnimationFrame(tick)
    }
    raf=win.requestAnimationFrame(tick)
  }

  on(app,'keydown', e=>{
    if (e.target===input || e.ctrlKey || e.metaKey || e.defaultPrevented) return
    const dir = e.key==='ArrowRight' ? 1 : e.key==='ArrowLeft' ? -1 : 0
    if (dir && e.altKey) {
      e.preventDefault()
      const c=clips.find(c=>c.button===e.target)
      if (c && c!==active) seek(before(c))
      shift(dir)
    } else if (dir && e.target!==seekbar) {
      e.preventDefault()
      step(dir)
    } else if (e.key===' ' && !e.target.closest('button')) {
      e.preventDefault()
      if (!e.repeat) toggle()
    }
  })
  on(input,'focus',()=>input.select())
  on(input,'input',()=>{stop();resize();playbackState(false)})
  on(input,'blur',()=>input.value=word)
  on(input,'keydown',e=>{if(e.key==='Enter'){e.preventDefault();play.focus()}})
  on(reduced,'change',()=>{settle();paint()})
  on(win,'resize',resize)
  layout()
  resize()
  playbackState(false)
  const observer = new win.ResizeObserver(resize)
  observer.observe(screen)
  observer.observe(editor)
  doc.fonts?.ready.then(resize)
  if (doc.fonts) on(doc.fonts,'loadingdone',resize)

  function cleanup() {
    if (ctl.signal.aborted) return
    stop()
    settle()
    ctl.abort()
    observer.disconnect()
    app.remove()
    mounts.delete(root)
  }
  mounts.set(root,cleanup)
  return cleanup
}
