export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const limit = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
  const num = (x, fallback, lo, hi) => limit(Number.isFinite(x) ? x : fallback, lo, hi)
  const hex = (x, fallback) => typeof x === 'string' && /^#[\da-f]{6}$/i.test(x) ? x : fallback
  const add = (parent, tag, cls, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const listen = (target, type, fn) => target.addEventListener(type, fn, {signal: events.signal})
  function url(src) {
    if (typeof src !== 'string' || !src.trim()) return ''
    if (/^data:image\/(?:png|avif|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/i.test(src)) return src
    try {
      const parsed = new URL(src, doc.baseURI)
      if (['https:', 'http:', 'blob:'].includes(parsed.protocol) ||
          (parsed.protocol === 'file:' && doc.location.protocol === 'file:')) return parsed.href
    } catch {}
    return ''
  }
  const host = add(root, 'div', 'key-light')
  const interactive = options.interactive !== false
  const rows = (Array.isArray(options.rows) ? options.rows : []).filter(Array.isArray).slice(0, 9)
  const shortcuts = (Array.isArray(options.shortcuts) ? options.shortcuts : [])
    .filter(s => s && Array.isArray(s.keys)).slice(0, 32)
  const count = shortcuts.length
  const wrap = n => (n + count) % Math.max(count, 1)
  let silent=false
  let current = Math.round(num(options.initial, 0, 0, Math.max(0, count - 1)))
  const gap = num(options.spacing, .089, .035, .3)
  const duration = num(options.duration, 390, 0, 1600)
  const zoom = num(options.zoom, 1, .6, 1.8)
  const phone = num(options.phoneKeys, 9.2, 5, 24)
  const glow = num(options.glow, 1, 0, 2)
  const set = (key, value) => host.style.setProperty('--kl-' + key, value)
  set('background', hex(options.background, '#060a0c'))
  set('case', hex(options.caseColor, '#111a1e'))
  set('cap', hex(options.keyColor, '#232e32'))
  set('ink', hex(options.legendColor, '#d0dbe1'))
  set('lamp', hex(options.lamp, '#b4ffe1'))
  set('accent', hex(options.accent, '#f0fff9'))
  set('duration', duration + 'ms')
  set('press', Math.min(68,duration*.32) + 'ms')
  set('release', Math.min(178,duration*.78) + 'ms')
  set('glow', glow)
  set('fade', num(options.fade, .82, 0, 1))
  host.style.fontFamily = options.font || 'Inter Tight, sans-serif'
  host.style.fontWeight = num(options.fontWeight, 475, 100, 900)
  host.setAttribute('role', interactive ? 'group' : 'img')
  host.setAttribute('aria-label', options.alt || 'Keyboard shortcuts')
  const bed = add(host, 'div', 'kl-bed')
  bed.setAttribute('aria-hidden', 'true')
  const plate = add(bed, 'div', 'kl-plate')
  const strip = add(host, 'div', 'kl-strip')
  const keys = []
  let span = 1, unit = 1, width = 1, disposed = false
  rows.forEach((row, r) => {
    let x = 0
    for (const data of row.slice(0, 36)) {
      if (!data) continue
      const u = num(data.units, 1, .25, 16)
      if (data.key !== 'Gap') {
        const cap = add(plate, 'div', 'kl-key')
        const src = url(data.src || (data.key === 'Icon' && options.icon))
        if (src) {
          const image = add(cap, 'img', 'kl-glyph')
          image.draggable = false
          image.alt = ''
          image.src = src
          if (data.preserveColor) image.classList.add('kl-color')
        } else {
          const mark = add(cap, 'span', 'kl-legend', data.label)
          if (data.label?.includes('\n')) mark.classList.add('kl-pair')
          if (data.align === 'left' || data.align === 'right') cap.classList.add('kl-' + data.align)
        }
        keys.push({cap, key: data.key, x: x + u / 2, y: r + .5, u})
      }
      x += u
    }
    span = Math.max(span, x)
  })
  const chips = shortcuts.map((data, i) => {
    const element = add(strip, interactive ? 'button' : 'span', 'kl-command')
    add(element, 'kbd', 'kl-tag', data.legend || data.keys.join(' + '))
    add(element, 'span', 'kl-label', data.label)
    if (interactive) {
      element.type = 'button'
      element.setAttribute('aria-label', data.label + ' · ' + data.keys.join(' + '))
      listen(element, 'click', e => {
        if (e.detail && win.performance.now() < suppressUntil) return
        select(i, element.matches(':focus-visible'))
      })
    }
    return {element, center: 0, length: 0}
  })
  // A single, real focusable control per sound or tool. If the binding
  // stops being one-to-one retain the accessible, separate command strip.
  const keyIndex=new Map(keys.map(k=>[k.key,k]))
  const inline=options.commandsOnKeys===true&&count>0&&count===keys.length&&
    keyIndex.size===count&&new Set(shortcuts.map(s=>s.keys[0])).size===count&&
    shortcuts.every(s=>s.keys.length===1&&keyIndex.has(s.keys[0]))
  const pads=new Map()
  if(inline){
    host.classList.add('kl-inline')
    set('lit-ink',hex(options.activeInk,hex(options.background,'#060a0c')))
    if(interactive)bed.removeAttribute('aria-hidden')
    for(const [i,chip] of chips.entries()){
      const binding=shortcuts[i].keys[0], cap=keyIndex.get(binding).cap
      const btn=chip.element
      if(interactive&&/^[a-z0-9]$/i.test(binding))btn.setAttribute('aria-keyshortcuts',binding)
      btn.replaceChildren(...cap.childNodes)
      cap.append(btn)
      pads.set(btn,i)
    }
    strip.remove()
  }
  // A single distance drives the whole strip. Reversing mid-slide cannot
  // send two labels across one another or a wrapped label through the middle.
  let stop=0, pos=0, period=0, velocity=0, loop=false
  const modulo=(x,n)=>((x%n)+n)%n
  function paintStrip(){
    for(const chip of chips){
      const el=chip.element
      const x=loop?modulo(chip.center-pos+period/2,period)-period/2:chip.center-pos
      const outside=Math.abs(x)>(width+chip.length)/2+1
      const edge=loop?limit((period/2-Math.abs(x))/Math.max(1,chip.length*.42),0,1):1
      // Only a label at the seam dims. Hide the jump from one edge to the other.
      const brightness=1-.39*limit(Math.abs(x)/Math.max(1,chip.length),0,1)
      const opacity=outside?0:edge*edge*(3-2*edge)*brightness
      el.style.transform='translate3d('+(x-chip.length/2)+'px,-50%,0)'
      el.style.opacity=String(opacity)
      el.style.pointerEvents=interactive&&opacity>.15?'':'none'
    }
  }
  function arrange(animate=false){
    if(!count)return
    if(stop)win.cancelAnimationFrame(stop)
    const moving=!!stop
    stop=0
    for(const [index,chip] of chips.entries()){
      const el=chip.element, selected=index===current
      el.classList.toggle('kl-selected',selected)
      if(interactive){
        el.tabIndex=selected?0:-1
        el.setAttribute('aria-pressed',String(selected&&!silent))
      }
    }
    // A compact host may relocate the real buttons to the keys.
    if(strip.parentNode!==host)return
    if(!animate||!period){
      period=0
      const gutter=Math.max(7,unit*.2)
      // offsetWidth is local to the deck even under a scaled ancestor.
      for(const chip of chips){
        chip.length=chip.element.offsetWidth
        chip.center=period+chip.length/2
        period+=chip.length+gutter
      }
      loop=count>2&&period-gutter>width*.94
    }
    const selected=chips[current].center
    let distance=selected-pos
    if(loop)distance=modulo(distance+period/2,period)-period/2
    if(!animate||motion.matches||!duration||Math.abs(distance)<.45){
      pos=selected
      velocity=0
      paintStrip()
      return
    }
    const start=pos, began=win.performance.now()
    const slope=moving?limit(velocity*duration/distance,0,3.8):0
    const render=now=>{
      if(disposed)return
      const t=limit((now-began)/duration,0,1), left=1-t
      const progress=1-left**4*(1+(4-slope)*t)
      velocity=distance/duration*left**3*(slope+5*(4-slope)*t)
      pos=t===1?selected:start+distance*progress
      paintStrip()
      stop=t===1?0:win.requestAnimationFrame(render)
    }
    stop=win.requestAnimationFrame(render)
  }
  function selectedKeys(){
    const chord=silent?[]:shortcuts[current]?.keys||[]
    return keys.filter(k=>chord.includes(k.key))
  }
  function expose(animate=false) {
    const active=selectedKeys()
    const left=Math.min(...active.map(k=>k.x-k.u/2))
    const right=Math.max(...active.map(k=>k.x+k.u/2))
    const center=active.length?(left+right)/2:span/2
    // A wide shortcut can cross the phone crop. Keep the two outside
    // edges on screen without shrinking the ordinary one-key commands.
    const scale=active.length>1?Math.min(1,width/((right-left+.32)*unit)):1
    const pitch=unit*scale
    // Apply the very first transform immediately. A transition from 'none'
    // would send the right half of the keyboard off stage on first paint.
    host.classList.toggle('kl-shifting',animate)
    set('trim',((unit-pitch)*rows.length/4)+'px')
    set('legibility',Math.min(1.24,1/Math.sqrt(scale)))
    const maxShift=Math.max(0,((span+.32)*pitch-width)/2)
    const shift=limit((span/2-center)*pitch,-maxShift,maxShift)
    plate.style.transform='translate3d(calc(-50% + '+shift+'px),-50%,0) scale('+scale+')'
    light(preview?preview.parts.slice(0,preview.lit):active)
    arrange(animate)
  }
  function light(active){
    for (const key of keys) {
      const distance = Math.min(...active.map(neighbor => {
        const dx = Math.max(0, Math.abs(neighbor.x - key.x) - (key.u + neighbor.u) / 2 + 1)
        return Math.hypot(dx, neighbor.y - key.y)
      }))
      key.cap.classList.toggle('kl-on', active.includes(key))
      key.cap.style.setProperty('--kl-reflection', Math.max(0, 1 - distance / 2.22) * glow)
    }
  }
  // Keep the command selected and the plate stationary while only its
  // caps move. An external seek or a visitor action always takes priority.
  let preview=null
  function finishPreview(){
    if(!preview)return
    const {observer,frame,parts}=preview
    preview=null
    observer.disconnect()
    if(frame)win.cancelAnimationFrame(frame)
    for(const {cap} of parts){
      cap.classList.remove('kl-playing')
      cap.style.removeProperty('--kl-travel')
    }
    light(selectedKeys())
  }
  function perform(){
    if(!preview||preview.frame||!preview.visible||doc.hidden||!width)return
    const {parts,ms}=preview
    let previous,elapsed=0
    const step=now=>{
      if(!preview)return
      if(doc.hidden||motion.matches)return finishPreview()
      if(previous!=null)elapsed+=Math.min(now-previous,64)
      previous=now
      if(elapsed>=ms)return finishPreview()
      const progress=elapsed/ms
      let level=0
      parts.forEach(({cap},i)=>{
        const travel=pressDepth(progress,i,parts.length)
        if(travel>=.25||progress>=.5)level=i+1
        cap.style.setProperty('--kl-travel',travel.toFixed(3))
      })
      // Only recompute the light spill at the point of contact.
      if(level!==preview.lit){
        preview.lit=level
        light(parts.slice(0,level))
      }
      preview.frame=win.requestAnimationFrame(step)
    }
    preview.frame=win.requestAnimationFrame(step)
  }
  function prepare(){
    const ms=num(options.entrance,0,0,2600)
    if(!ms||!duration||inline||!count||motion.matches||!win.IntersectionObserver)return
    const ids=shortcuts[current].keys
    const parts=ids.map(id=>keyIndex.get(id))
    if(!parts.length||parts.length>5||new Set(parts).size!==parts.length||
      parts.some(k=>!k)||selectedKeys().length!==parts.length)return
    const observer=new win.IntersectionObserver(entries=>{
      if(!preview)return
      const e=entries[entries.length-1]
      // A deck inside a very short frame cannot reach the trigger. Keep the
      // shortcut readable there even if the frame never expands.
      if(e.isIntersecting&&e.boundingClientRect.height*.48>win.innerHeight)return finishPreview()
      preview.visible=e.isIntersecting&&e.intersectionRatio>=.48
      if(!e.isIntersecting&&preview.frame)finishPreview()
      else perform()
    },{threshold:[0,.48]})
    preview={observer,parts,ms:Math.max(400,ms),frame:0,lit:0,visible:false}
    for(const {cap} of parts)cap.classList.add('kl-playing')
    light([])
    observer.observe(bed)
    listen(host,'focusin',finishPreview)
    listen(host,'pointerdown',finishPreview)
    listen(doc,'visibilitychange',()=>{
      if(doc.hidden&&preview?.frame)finishPreview()
      else perform()
    })
  }
  function select(index, focus, notify = true) {
    finishPreview()
    if (!count) return
    silent=false
    current = wrap(index)
    expose(true)
    if (focus) chips[current].element.focus({preventScroll: true})
    if (!notify) return
    root.dispatchEvent(new win.CustomEvent('shortcut:change', {detail:{index: current}}))
    if (typeof options.onSelect === 'function') options.onSelect(shortcuts[current], current)
  }
  listen(root, 'shortcut:seek', event => {
    const index = event.detail?.index
    if(inline && index===null){
      releaseKeys()
      silent=true
      expose()
      return
    }
    if (!Number.isInteger(index) || index<0 || index>=count) return
    finishPreview()
    if(inline){
      if(event.detail?.pressed)hold(index)
      else releaseKeys()
    }
    if(!silent&&index===current)return
    select(index,false,false)
  })
  function layout() {
    if (disposed || !host.clientWidth || !host.clientHeight) return
    width = host.clientWidth
    const height = host.clientHeight
    const rowsHigh = Math.max(1, rows.length)
    const budget = count && !inline ? 2.14 : .55
    const visible = width < 580 ? Math.min(span + .78, phone) : span + .78
    unit = Math.min(width * zoom / visible, height / (rowsHigh + budget))
    set('unit', unit + 'px')
    set('depth', num(options.depth, .065, 0, .2) * unit + 'px')
    set('radius', num(options.radius, .085, 0, .4) * unit + 'px')
    set('legend', num(options.keySize, 1, .55, 1.45) * .231 * unit + 'px')
    set('title', limit(unit * .324, Math.min(11, unit * .46), 23) + 'px')
    const y = (height - (rowsHigh + (count && !inline ? 1.68 : 0)) * unit) / 2
    Object.assign(bed.style, {top: y - unit * .24 + 'px', height: (rowsHigh + .48) * unit + 'px'})
    Object.assign(plate.style, {width: (span + .34) * unit + 'px', height: (rowsHigh + .34) * unit + 'px'})
    Object.assign(strip.style, {top: y + unit * (rowsHigh + .6) + 'px', height: unit * 1.34 + 'px'})
    for (const {cap,x,y,u} of keys) {
      Object.assign(cap.style, {
        left: (x - u / 2 + gap / 2 + .17) * unit + 'px',
        top: (y - .5 + gap / 2 + .17) * unit + 'px',
        width: (u - gap) * unit + 'px',
        height: (1 - gap) * unit + 'px'
      })
    }
    expose()
    perform()
  }
  // Project a tap onto an existing command, never onto the application.
  // A direct binding wins over a modified one. Shared modifiers are inert.
  const keyToCommand=new Map()
  if(interactive&&!inline&&options.keyPress!==false){
    for(const {cap,key} of keys){
      if(!key||/^(?:Cmd|Ctrl|Control|Alt|Option|Shift|Fn|Meta|Super|Icon)(?:L|R|Left|Right)?$/.test(key))continue
      const candidates=shortcuts.map((c,i)=>c.keys.includes(key)?i:-1).filter(i=>i>=0)
      const singles=candidates.filter(i=>shortcuts[i].keys.length===1)
      const picks=singles.length?singles:candidates
      if(picks.length!==1)continue
      keyToCommand.set(cap,picks[0])
      cap.classList.add('kl-linked')
    }
  }
  let held=null
  function releaseKeys(){
    if(!held)return
    for(const cap of held)cap.classList.remove('kl-held')
    held=null
  }
  function hold(index){
    releaseKeys()
    held=keys.filter(k=>shortcuts[index]?.keys.includes(k.key)).map(k=>k.cap)
    for(const cap of held)cap.classList.add('kl-held')
  }
  function capIndex(target){
    if(!target.closest)return
    const command=target.closest('.kl-command')
    if(command)return pads.get(command)
    return keyToCommand.get(target.closest('.kl-key'))
  }
  let drag = null, suppressUntil = 0
  if (interactive && count) {
    listen(plate, 'click', e=>{
      if(inline)return
      const index=capIndex(e.target)
      if(index==null||e.detail&&win.performance.now()<suppressUntil)return
      select(index,true)
    })
    listen(win,'blur',releaseKeys)
    listen(host,'focusout',e=>{if(!host.contains(e.relatedTarget))releaseKeys()})
    listen(host,'keyup',releaseKeys)
    listen(host,'lostpointercapture',releaseKeys)
    listen(host, 'keydown', event => {
      if (event.altKey || event.metaKey || event.ctrlKey || event.isComposing) return
      let i
      if(inline&&(event.key===' '||event.key==='Enter')){hold(current);return}
      if (event.key === 'ArrowLeft') i = current - 1
      else if (event.key === 'ArrowRight') i = current + 1
      else if (event.key === 'Home') i = 0
      else if (event.key === 'End') i = count - 1
      else if (/^[A-Za-z0-9]$/.test(event.key)) {
        const key = event.key.toUpperCase()
        i = shortcuts.findIndex(entry => entry.keys.length === 1 + Number(event.shiftKey) &&
          entry.keys.includes(key) && (!event.shiftKey || entry.keys.includes('Shift')))
        if (i === -1) return
      } else return
      event.preventDefault()
      if(!event.repeat&&event.key.length===1)hold(i)
      select(i, true)
    })
    listen(host, 'pointerdown', event => {
      if (!event.isPrimary || event.button) return
      const index=capIndex(event.target)
      if(index!=null)hold(index)
      suppressUntil=0
      drag = {id:event.pointerId, x:event.clientX, y:event.clientY}
    })
    listen(host, 'pointermove', event => {
      if (drag?.id !== event.pointerId) return
      const dx = event.clientX - drag.x, dy = Math.abs(event.clientY - drag.y)
      if (Math.abs(dx) <= Math.max(24, unit * .82) || dy > Math.abs(dx)) return
      if (!host.hasPointerCapture(event.pointerId)) host.setPointerCapture(event.pointerId)
      releaseKeys()
      suppressUntil = win.performance.now() + 420
      const focus = host.contains(doc.activeElement)
      select(current - Math.sign(dx), focus)
      drag.x = event.clientX
      drag.y = event.clientY
    })
    const release = event => {
      if (drag?.id !== event.pointerId) return
      drag = null
      releaseKeys()
      if (host.hasPointerCapture(event.pointerId)) host.releasePointerCapture(event.pointerId)
    }
    listen(host, 'pointerup', release)
    listen(host, 'pointercancel', release)
    listen(host, 'pointerleave', release)
  }
  prepare()
  const observer = new win.ResizeObserver(layout)
  observer.observe(host)
  // Late fonts and translated labels change chip widths without resizing the host.
  const captions=new win.ResizeObserver(()=>{
    if(!disposed&&strip.parentNode===host&&chips.some(({element,length})=>length!==element.offsetWidth))arrange()
  })
  if(!inline)for(const {element} of chips)captions.observe(element)
  layout()
  if (doc.fonts) doc.fonts.ready.then(() => { if (!disposed) arrange() })
  listen(motion, 'change', () => { if (!disposed) { finishPreview(); arrange() } })
  return () => {
    disposed = true
    finishPreview()
    if(stop)win.cancelAnimationFrame(stop)
    releaseKeys()
    if (drag && host.hasPointerCapture(drag.id)) host.releasePointerCapture(drag.id)
    observer.disconnect()
    captions.disconnect()
    events.abort()
    host.remove()
  }
}

// One complete gesture, from a resting key through contact and back.
// The first modifier goes down first and releases last. Sample the same
// stroke for a CSS key, a 3D model or a strip of product photographs.
export function pressDepth(progress,index=0,count=1){
  const rank=count>1?Math.max(0,Math.min(1,index/(count-1))):.5
  const t=Math.max(0,Math.min(1,(progress-.16*rank)/.14,(1-.18*rank-progress)/.15))
  return t*t*(3-2*t)
}
