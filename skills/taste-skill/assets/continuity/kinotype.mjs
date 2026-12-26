// Kinotype · woven capitals. Coordinates are in 132-unit caps.
// Each stroke has a phase, a centerline and optional end cuts ('t' for
// horizontal trim, '.' for a square cut). Later strokes cross over earlier ones.
// 'aa' follows A’s sloping legs. The optional fourth value sets the
// distance between full turns. A null phase keeps a joint on the front.
const oval = '57 13 C84 13 99 30 99 66 C99 102 84 119 57 119 C30 119 15 102 15 66 C15 30 30 13 57 13 Z'
const alphabet = {
  A: [
    [157, '26.57 87 L94.43 87', 'aa'],
    [-5, '15 132 L42 27 C46.6 9 74.4 9 79 27 L106 132', 'tt', 264]
  ],
  B: [
    [128, '15 64 L55 64 C97 64 97 15 57 15 L15 15'],
    [128, '15 64 L55 64 C100 64 100 117 57 117 L15 117'],
    [315, '15 0 L15 132']
  ],
  C: [[61, '93 35 C87 21 75 13 56 13 C30 13 15 31 15 66 C15 101 30 119 56 119 C75 119 88 110 95 95']],
  D: [
    [38, '15 15 L47 15 C81 15 96 32 96 66 C96 100 81 117 47 117 L15 117', '', 317],
    [315, '15 0 L15 132']
  ],
  E: [
    [158, '15 65 L79 65'],
    [29, '91 15 L48 15 C26 15 15 26 15 48 L15 84 C15 106 26 117 48 117 L92 117', '', 306]
  ],
  F: [
    [158, '15 67 L78 67'],
    [28, '91 15 L48 15 C26 15 15 26 15 48 L15 132']
  ],
  G: [
    [64, '94 34 C87 20 74 13 56 13 C29 13 15 32 15 66 C15 102 31 119 57 119 C83 119 98 105 98 81 L98 73'],
    [317, '113 73 L56 73']
  ],
  H: [
    [148, '15 65 L94 65'],
    [317, '15 0 L15 132'],
    [33, '94 0 L94 132']
  ],
  I: [[41, '15 0 L15 132']],
  J: [[43, '78 0 L78 82 C78 107 67 119 46 119 C25 119 15 106 15 81 L15 77']],
  K: [
    [139, '45 59 L102 132', '.t'],
    [313, '99 0 L50 54 C39 66 27 72 15 72', 't.'],
    [76, '15 0 L15 132']
  ],
  L: [[33, '15 0 L15 84 C15 106 26 117 48 117 L88 117']],
  M: [
    [50, '151 132 L151 50 C151 26 138 13 117 13 C96 13 83 26 83 50'],
    [50, '15 132 L15 50 C15 26 28 13 49 13 C70 13 83 26 83 50 L83 132']
  ],
  N: [
    [44, '18 0 L96 132', 'tt'],
    [null, '15 0 L15 132'],
    [null, '99 0 L99 132']
  ],
  O: [[15, oval]],
  P: [
    [36, '15 15 L54 15 C99 15 99 78 54 78 L15 78'],
    [313, '15 0 L15 132']
  ],
  Q: [[15, oval],[315, '57 82 L103 137', '.t']],
  R: [
    [147, '52 74 L94 132', 'tt'],
    [35, '15 15 L56 15 C99 15 99 74 56 74 L15 74'],
    [315, '15 0 L15 132']
  ],
  S: [[40, '91 35 C85 20 72 13 53 13 C30 13 17 22 17 38 C17 74 90 54 90 92 C90 109 76 119 53 119 C33 119 20 111 13 95']],
  T: [[50, '53 15 L53 132'],[323, '0 15 L106 15']],
  U: [[42, '15 0 L15 77 C15 105 29 119 54 119 C79 119 93 105 93 77 L93 0']],
  V: [[59, '15 0 L42 105 C46.6 123 74.4 123 79 105 L106 0', 'tt']],
  W: [
    [50, '151 0 L151 82 C151 106 138 119 117 119 C96 119 83 106 83 82'],
    [50, '15 0 L15 82 C15 106 28 119 49 119 C70 119 83 106 83 82 L83 0']
  ],
  X: [[24, '13 132 L99 0', 'tt', 224],[307, '13 0 L99 132', 'tt']],
  Y: [
    [313, '56 66 L56 132'],
    [26, '14 0 L35 50 C44 71 68 71 77 50 L98 0', 'tt', 232]
  ],
  Z: [[47, '84 15 L18 117', 'tt'],[310, '1 15 L102 15'],[310, '0 117 L101 117']]
}

const {abs, cos, sin, hypot, PI} = Math
const clamp = t => Math.max(0, Math.min(1, t))
function smooth(a,b,t) {
  const u = clamp((t-a)/(b-a))
  return u*u*(3-2*u)
}

// Tabulate the centerline once. Use the derivative at each sample so
// cubic endpoints, including the seam of a closed bowl, register exactly.
function stroke([phase, path, cuts='', cycle=396]) {
  const tokens = path.match(/[LCZ]|-?\d+(?:\.\d+)?/g)
  let i=0
  const n = () => +tokens[i++]
  let x=n(), y=n(), length=0
  const points=[]
  while (i<tokens.length && tokens[i]!=='Z') {
    const curve=tokens[i++]==='C'
    const a=n(), b=n(), c=curve?n():a, d=curve?n():b
    const u=curve?n():a, v=curve?n():b
    const steps=Math.ceil((hypot(a-x,b-y)+hypot(c-a,d-b)+hypot(u-c,v-d))/1.55)
    for (let j=points.length?1:0;j<=steps;j++) {
      const t=j/steps, s=1-t
      const px=curve?s*s*s*x+3*t*s*(s*a+t*c)+t*t*t*u:s*x+t*u
      const py=curve?s*s*s*y+3*t*s*(s*b+t*d)+t*t*t*v:s*y+t*v
      const dx=curve?s*s*(a-x)+2*s*t*(c-a)+t*t*(u-c):u-x
      const dy=curve?s*s*(b-y)+2*s*t*(d-b)+t*t*(v-d):v-y
      const r=hypot(dx,dy), prev=points.at(-1)
      if (prev) length+=hypot(px-prev.x,py-prev.y)
      points.push({x:px,y:py,nx:-dy/r,ny:dx/r,s:length})
    }
    x=u
    y=v
  }
  const closed=tokens[i]==='Z'
  for (const p of points) {
    // Shear the first and last few units of a diagonal to end on the
    // cap line and baseline. Preserve the normal thickness of the stem.
    const inset=Math.min(cuts[0]==='t'?p.s:Infinity,cuts[1]==='t'?length-p.s:Infinity)
    if (inset<30) {
      const trim=1-smooth(0,30,inset)
      p.nx+=(1/p.nx-p.nx)*trim
      p.ny*=1-trim
    }
    if (cuts==='aa') p.nx=(27/105)*(2*p.s/length-1)
    p.u=phase===null?null:phase/cycle+(closed && p.s===length?0:p.s/(closed?length:cycle))
  }
  return points
}

// Measure the fully open ribbon at six-unit intervals. A sloping edge
// can tuck under the next letter, but the pair must clear on every row.
// Use the same silhouette for every pose, band count and viewport.
const margin=3, height=144
function compose(text) {
  let width=0, previous
  const paths=[]
  for (const char of text) {
    const strokes=alphabet[char].map(stroke)
    const l=Array(24).fill(Infinity), r=Array(24).fill(-Infinity)
    for (const points of strokes) for (const p of points) {
      for (let k=-15;k<=15;k+=5) {
        const row=Math.floor((p.y+p.ny*k+4)/6)
        const x=p.x+p.nx*k
        l[row]=Math.min(l[row],x)
        r[row]=Math.max(r[row],x)
      }
    }
    const left=Math.min(...l), right=Math.max(...r)
    if (previous) {
      let recess=36
      for (let i=0;i<24;i++) for (let j=0;j<24;j++) {
        recess=Math.min(recess,previous[i]+l[j]-left+4*abs(i-j))
      }
      width+=10-.74*recess
    }
    for (const [index,points] of strokes.entries()) {
      for (const p of points) p.x+=width-left+margin
      paths.push({points,over:index>0})
    }
    width+=right-left
    previous=r.map(x=>right-x)
  }
  return {paths,width:width+2*margin}
}

// Tension gathers the strips, then releases them as a turn travels down
// the stroke. A full cycle lands on the same ink and the same silhouette.
function score(t) {
  if (t===1) t=0
  const gather=smooth(0,.14,t), unwind=smooth(.105,.43,t)
  const pull=smooth(.42,.88,t), settle=smooth(.83,1,t)
  return {
    travel:-.036*gather+.425*unwind+.648*pull-.037*settle,
    density:.745+.19*gather-.37*unwind+.18*pull,
    expose:.073*(unwind-pull)
  }
}

function project(points,{travel,density,expose},bands) {
  for (const p of points) {
    const q=p.u-travel, u=q-Math.floor(q)
    const turn=smooth(.168-expose,.392-expose,u)-smooth(.568+expose,.792+expose,u)
    const angle=p.u===null?0:PI*turn
    const axis=cos(angle)
    p.back=axis<0
    // Strips are bound at the fold. A small radius and a visible cut
    // edge keep the closed bundle legible when it turns edge-on.
    p.lip=.69*sin(angle)
    const pitch=(30-2*p.lip)/(bands-1+density)
    p.step=pitch*Math.sqrt(.0256+.9744*axis*axis)
    p.half=Math.max(0,abs(axis)-.08)*density*pitch/1.84
    p.outer=(bands-1)*p.step/2+p.half+p.lip
  }
}

function polygon(ctx,points,start,stop,rail,pass) {
  for (let side=1;side>=-1;side-=2) {
    const from=side>0?start:stop, to=side>0?stop:start
    for (let i=from;;i+=side) {
      const p=points[i]
      const d=pass===0?side*p.outer:rail*p.step+side*p.half+(pass===1?side:1)*p.lip
      const x=p.x+p.nx*d, y=p.y+p.ny*d
      if (side===1 && i===from) ctx.moveTo(x,y)
      else ctx.lineTo(x,y)
      if (i===to) break
    }
  }
  ctx.closePath()
}

function paint(ctx,layout,t,bands,inks) {
  const {width:w,height:h}=ctx.canvas
  const scale=Math.min(w/layout.width,h/height)
  ctx.setTransform(1,0,0,1,0,0)
  ctx.clearRect(0,0,w,h)
  ctx.setTransform(scale,0,0,scale,(w-layout.width*scale)/2,(h-134*scale)/2)
  const timing=score(t)
  for (const {points,over} of layout.paths) {
    const last=points.length-1
    project(points,timing,bands)
    if (over) {
      // Remove the underpass across the entire strap, gaps included.
      ctx.globalCompositeOperation='destination-out'
      ctx.beginPath()
      polygon(ctx,points,0,last,0,0)
      ctx.fill()
      ctx.globalCompositeOperation='source-over'
    }
    const fill=(a,b,color,pass)=>{
      ctx.fillStyle=color
      ctx.beginPath()
      for (let i=0;i<bands;i++) polygon(ctx,points,a,b,i-(bands-1)/2,pass)
      ctx.fill()
    }
    fill(0,last,inks.edge,1)
    let start=0, back=points[0].back
    for (let i=1;i<=last;i++) {
      if (points[i].back===back && i<last) continue
      fill(start,i,back?inks.back:inks.ink,2)
      start=i
      back=points[i].back
    }
  }
}

const defaults={ink:'#291432',back:'#d53c20',edge:'#641637'}
function tint(inks,values) {
  for (const key of Object.keys(defaults)) {
    const value=values?.[key]
    if (typeof value==='string' && /^#[a-f0-9]{6}$/i.test(value)) inks[key]=value
  }
}

// See kinotype.md. A plain heading is driven entirely by its host. A
// native type="button" also supplies keyboard, click and drag controls.
export function kinotype(host,options={}) {
  const doc=host?.ownerDocument, win=doc?.defaultView
  const text=host?.textContent?.trim()
  const button=host?.localName==='button'
  if (!win?.ResizeObserver || !win.matchMedia || !win.requestAnimationFrame ||
      host.hasAttribute('data-kinotype') || host.childElementCount ||
      (button && host.type!=='button') || !text || !/^[a-zA-Z]{1,8}$/.test(text)) return null
  const canvas=doc.createElement('canvas'), ctx=canvas.getContext('2d')
  if (!ctx) return null
  const layout=compose(text.toUpperCase())
  const source=Array.from(host.childNodes), native=doc.createElement('span')
  const reduced=win.matchMedia('(prefers-reduced-motion: reduce)')
  const forced=win.matchMedia('(forced-colors: active)')
  const disabled=host.disabled
  const inks={...defaults}
  tint(inks,options)
  const bands=Number.isFinite(options.bands)?Math.max(3,Math.min(8,Math.round(options.bands))):5
  const duration=Number.isFinite(options.duration)?Math.max(1,options.duration):3800
  const update=typeof options.onUpdate==='function'?options.onUpdate:()=>{}
  const fixed=options.fit==='box'
  let progress=Number.isFinite(options.progress)?clamp(options.progress):0
  let playing=false, direction=1, ready=false, closed=false
  let frame=null, last=null, pointer=null, dragged=false
  const state=()=>({progress,playing,direction,reducedMotion:reduced.matches,active:!closed&&!forced.matches})
  function draw() {
    if (ready && !closed) paint(ctx,layout,progress,bands,inks)
  }
  function resize() {
    if (closed || forced.matches) return
    const w=canvas.clientWidth, h=canvas.clientHeight
    if (!w || !h) { ready=false; return }
    const ratio=Math.min(win.devicePixelRatio||1,2.5,4096/Math.max(w,h),Math.sqrt(4e6/(w*h)))
    const width=Math.max(1,Math.round(w*ratio)), height=Math.max(1,Math.round(h*ratio))
    if (ready && canvas.width===width && canvas.height===height) return
    canvas.width=width
    canvas.height=height
    ready=true
    draw()
  }
  function cancel() {
    if (frame!==null) win.cancelAnimationFrame(frame)
    frame=last=null
  }
  function queue() {
    if (playing && !doc.hidden && frame===null) frame=win.requestAnimationFrame(tick)
  }
  function tick(now) {
    frame=null
    if (!playing || doc.hidden) return
    if (last!==null) progress=clamp(progress+direction*Math.max(0,now-last)/duration)
    last=now
    if (progress===(direction===1?1:0)) playing=false
    draw()
    queue()
    update(state())
  }
  function play(sign=1) {
    if (closed || reduced.matches || forced.matches) return
    const next=sign<0?-1:1
    if (playing && direction===next) return
    direction=next
    if (progress===(direction===1?1:0)) progress=direction===1?0:1
    last=null
    playing=true
    draw()
    queue()
    update(state())
  }
  function pause() {
    if (!playing) return
    playing=false
    cancel()
    update(state())
  }
  function seek(t) {
    if (closed || !Number.isFinite(t)) return
    playing=false
    cancel()
    progress=clamp(t)
    draw()
    update(state())
  }

  const observer=new win.ResizeObserver(resize)
  const cleanups=[]
  function listen(node,type,fn) {
    node.addEventListener(type,fn)
    cleanups.push(()=>node.removeEventListener(type,fn))
  }
  function release() {
    const id=pointer?.id
    pointer=null
    if (id!=null && host.hasPointerCapture?.(id)) host.releasePointerCapture(id)
  }
  function mount() {
    release()
    observer.disconnect()
    ready=playing=false
    cancel()
    if (forced.matches) {
      host.replaceChildren(...source)
    } else {
      native.replaceChildren(...source)
      host.replaceChildren(native,canvas)
      observer.observe(canvas)
      resize()
    }
    if (button) host.disabled=forced.matches?disabled:false
    update(state())
  }

  canvas.setAttribute('aria-hidden','true')
  canvas.style.cssText='display:block;width:100%;min-width:0;min-height:0;height:'+
    (fixed?'100%':'auto')+';aspect-ratio:'+layout.width+'/'+height
  native.style.cssText='position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0'
  host.setAttribute('data-kinotype','')
  listen(win,'resize',resize)
  listen(doc,'visibilitychange',()=>doc.hidden?cancel():queue())
  listen(forced,'change',mount)
  listen(reduced,'change',()=>{
    if (reduced.matches && playing) pause()
    else update(state())
  })
  if (button) {
    listen(host,'keydown',e=>{
      if (e.altKey || e.ctrlKey || e.metaKey || forced.matches) return
      if (e.repeat && (e.key===' ' || e.key==='Enter')) e.preventDefault()
      const keys={ArrowLeft:progress-.05,ArrowRight:progress+.05,Home:0,End:1}
      if (Object.hasOwn(keys,e.key)) {
        e.preventDefault()
        seek(keys[e.key])
      } else if (e.key==='Escape') pause()
    })
    listen(host,'click',e=>{
      if (forced.matches || (dragged && e.detail)) return
      if (reduced.matches) seek(progress===.5?0:.5)
      else if (playing) pause()
      else play(direction)
    })
    listen(host,'pointerdown',e=>{
      if (forced.matches || !e.isPrimary || e.button!==0 || pointer) return
      dragged=false
      pointer={id:e.pointerId,x:e.clientX}
      host.setPointerCapture?.(pointer.id)
    })
    listen(host,'pointermove',e=>{
      if (e.pointerId!==pointer?.id || (!dragged && abs(e.clientX-pointer.x)<5)) return
      const {left,width}=canvas.getBoundingClientRect()
      if (width>0) {
        dragged=true
        seek((e.clientX-left)/width)
      }
    })
    for (const type of ['pointerup','pointercancel','lostpointercapture']) {
      listen(host,type,e=>{if (e.pointerId===pointer?.id) release()})
    }
  }
  mount()
  return {
    get state() { return state() },
    seek,play,pause,
    reverse() { play(-1) },
    setInks(values) { if (!closed) { tint(inks,values); draw() } },
    destroy() {
      if (closed) return
      closed=true
      playing=ready=false
      cancel()
      for (const remove of cleanups) remove()
      release()
      observer.disconnect()
      if (button) host.disabled=disabled
      host.removeAttribute('data-kinotype')
      host.replaceChildren(...source)
      canvas.width=canvas.height=0
    }
  }
}
