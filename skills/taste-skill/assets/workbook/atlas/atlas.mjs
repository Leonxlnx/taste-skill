const mounted = new WeakMap()
const rad = Math.PI / 180
const { sin, cos, tan } = Math

// The circular field has radius 400 in a 936-unit square.
// Stereographic projection from the antipode, with east on the left.
function projection([ra, dec, radius]) {
  const s = sin(dec * rad), c = cos(dec * rad)
  const k = 400 / tan(radius * rad / 2)
  return (a, d) => {
    const x = (a - ra) * rad, z = d * rad
    const u = cos(z) * cos(x), v = sin(z)
    const m = k / (1 + s * v + c * u)
    return [-m * cos(z) * sin(x), m * (s * u - c * v)]
  }
}

function render(ctx, view, plates, sky, ink, east) {
  const { paper, gold, light, face } = ink
  const xy = projection(view)
  const wide = view[3]
  const circle = (x, y, r) => {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, 360 * rad)
  }
  ctx.clearRect(-468,-468,936,936)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.save()
  circle(0,0,400)
  ctx.fillStyle = paper
  ctx.fill()
  ctx.clip()

  // Equatorial graticule. Fine lines at 10 minutes RA and 2.5° Dec.
  ctx.strokeStyle = light
  ctx.lineWidth = 1.15
  const around = Math.round(view[0] / 5) * 5
  for (const fine of [0,1]) {
    ctx.globalAlpha = fine ? .095 * (1-wide) : .195
    if (!ctx.globalAlpha) continue
    ctx.beginPath()
    for (let n = -75 + fine * 2.5; n <= 75; n += 5) {
      ctx.moveTo(...xy(around+n,-80))
      for (let j=-77; j<=81; j+=3) ctx.lineTo(...xy(around+n,j))
      ctx.moveTo(...xy(around-80,n))
      for (let j=-77; j<=81; j+=3) ctx.lineTo(...xy(around+j,n))
    }
    ctx.stroke()
  }
  ctx.fillStyle = light
  ctx.globalAlpha = .86
  for (const [a,d,v] of sky) {
    const [x,y] = xy(a,d)
    if (x*x+y*y > 162000) continue
    circle(x,y,Math.max(1.25,4.7 - v * .6))
    ctx.fill()
  }

  // Each ray is centred on a measured star. V magnitude controls diameter.
  plates.forEach(({stars, lines}, i) => {
    const emphasis = view[i+4]
    const positions = stars.map(([a,d]) => xy(a,d))
    ctx.globalAlpha = .35 + .65 * emphasis
    ctx.strokeStyle = gold
    ctx.lineWidth = 1.7 + .85 * emphasis
    ctx.beginPath()
    for (const [first, ...rest] of lines) {
      ctx.moveTo(...positions[first])
      for (const j of rest) ctx.lineTo(...positions[j])
    }
    ctx.stroke()
    positions.forEach(([x,y], j) => {
      if (x*x+y*y > 195000) return
      const size = (24 - 4 * stars[j][2]) * (.52 + .48 * emphasis) * (1 - .49 * wide)
      ctx.fillStyle = gold
      ctx.beginPath()
      for (let n=0; n<32; n++) {
        const r = size * (n%2 ? .24 : n%4 ? .45 : n%8 ? .72 : 1.27)
        ctx.lineTo(x + r * cos(n*11.25*rad), y + r * sin(n*11.25*rad))
      }
      ctx.fill()
      circle(x,y,size*.22)
      ctx.fillStyle = light
      ctx.fill()
    })
  })

  ctx.strokeStyle = paper
  ctx.lineJoin = 'round'
  ctx.lineWidth = 7
  function label(name,x,y,align='center') {
    ctx.textAlign = align
    ctx.strokeText(name,x,y)
    ctx.fillText(name,x,y)
  }
  plates.forEach(({stars, title, caption}, i) => {
    ctx.globalAlpha = Math.max(0, 2 * view[i+4] * (1-wide) - 1)
    ctx.fillStyle = light
    ctx.font = 'italic 31px ' + face
    if (ctx.globalAlpha) for (const [a,d,,name,dx=0,dy=0] of stars) {
      if (!name) continue
      const [x,y] = xy(a,d)
      label(name,x+dx,y+dy,dx<0?'right':dx>0?'left':'center')
    }
    ctx.globalAlpha = Math.max(0, 2*wide - 1)
    ctx.font = 'italic 37px ' + face
    if (ctx.globalAlpha) label(title,...xy(...caption))
  })
  ctx.restore()

  // Position angle runs eastward from celestial north.
  ctx.strokeStyle = gold
  ctx.fillStyle = gold
  for (const r of [400,406,426,460]) {
    circle(0,0,r)
    ctx.lineWidth = r===400 ? 2 : 1
    ctx.stroke()
  }
  ctx.beginPath()
  for (let n=0; n<360; n++) {
    const x = -sin(n*rad), y = -cos(n*rad)
    const r = n%5 ? 412 : n%10 ? 418 : 426
    ctx.moveTo(x*406,y*406)
    ctx.lineTo(x*r,y*r)
    if (n%30===0) {
      ctx.font = (n%90 ? '21px ' : 'bold 26px ') + face
      ctx.fillText(n%90 ? n+'°' : ['N',east,'S','W'][n/90],443*x,443*y)
    }
  }
  ctx.stroke()
}

export function mount(root, options={}) {
  const { plates, sky=[], field, initial=0 } = options
  if (!plates?.[initial] || !field) throw new TypeError('Expected plates and a wide field')
  mounted.get(root)?.()
  const doc = root.ownerDocument, win = doc.defaultView
  const de = (options.lang || root.closest('[lang]')?.lang || '').startsWith('de')
  const create = (parent,tag,text='') => {
    const el = doc.createElement(tag)
    el.textContent = text
    if (tag==='button') el.type = 'button'
    parent.append(el)
    return el
  }
  const box = create(root,'section')
  box.dataset.wbAtlas = ''
  const info = create(box,'div')
  const live = create(info,'div')
  live.setAttribute('aria-live','polite')
  live.setAttribute('aria-atomic','true')
  const heading = create(live,'h2'), edition = create(live,'cite'), note = create(live,'p')
  const nav = create(info,'nav')
  nav.setAttribute('aria-label',de?'Tafeln':'Plates')
  const prev = create(nav,'button'), next = create(nav,'button')
  nav.hidden = plates.length<2
  if (options.source) create(info,'small',options.source)
  const chart = create(box,'button')
  box.prepend(chart)
  const canvas = create(chart,'canvas')
  canvas.setAttribute('aria-hidden','true')
  const action = create(chart,'span')
  const sign = create(action,'b')
  sign.setAttribute('aria-hidden','true')
  const label = create(action,'span')
  const ctx = canvas.getContext('2d')
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  let index = initial, wide = false, frame, ink, view
  const paint = () => render(ctx,view,plates,sky,ink,de?'O':'E')
  function resize() {
    const style = win.getComputedStyle(canvas)
    const size = Math.min(2304, Math.ceil(canvas.clientWidth * win.devicePixelRatio))
    canvas.width = canvas.height = size
    ctx.setTransform(size/936,0,0,size/936,size/2,size/2)
    const color = key => style.getPropertyValue('--atlas-'+key).trim() || (key==='paper'?'transparent':style.color)
    ink = {face:style.fontFamily, paper:color('paper'), gold:color('gold'), light:style.color}
    paint()
  }
  function show(step=0, overview=wide, instant=false) {
    win.cancelAnimationFrame(frame)
    index = (index+step+plates.length)%plates.length
    wide = overview
    const p = plates[index]
    const at = delta => plates[(index+delta+plates.length)%plates.length].title
    heading.dataset.long = p.title.length>7
    heading.textContent = p.title
    edition.textContent = p.edition
    note.textContent = p.note
    prev.textContent = '←  '+at(-1)
    next.textContent = at(1)+'  →'
    sign.textContent = wide ? '+' : '−'
    label.textContent = wide ? p.title+(de?' im Detail':' in detail') : de?'Himmelsübersicht':'Wider sky'
    chart.setAttribute('aria-description',wide?plates.map(p=>p.title).join(', '):p.description)
    const start = view
    const end = [...(wide?field:p.field), +wide, ...plates.map((_,i)=>+(index===i))]
    if (instant || motion.matches || !start) {
      view = end
      if (ink) paint()
      return
    }
    const now = win.performance.now()
    const arc = Math.hypot(start[0]-end[0],start[1]-end[1]) * .55 * (1-start[3]) * (1-end[3])
    function move(t) {
      const u = Math.max(0, Math.min(1,(t-now)/(arc>5 ? 840 : 630)))
      const f = u*u*(3-2*u)
      view = start.map((v,i)=>v+(end[i]-v)*f)
      view[2] += 4*f*(1-f)*arc
      paint()
      if (u<1) frame = win.requestAnimationFrame(move)
    }
    frame = win.requestAnimationFrame(move)
  }
  prev.onclick = () => show(-1)
  next.onclick = () => show(1)
  chart.onclick = () => show(0,!wide)
  box.onkeydown = e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key==='ArrowRight') show(1)
    else if (e.key==='ArrowLeft') show(-1)
    else if (e.key==='Escape' && wide) show(0,false)
    else return
    e.preventDefault()
  }
  show(0,false,true)
  resize()
  const settle = () => show(0,wide,true)
  const observer = new win.ResizeObserver(resize)
  observer.observe(canvas)
  motion.addEventListener('change',settle)
  win.addEventListener('resize',resize)
  doc.fonts?.addEventListener('loadingdone',resize)
  function cleanup() {
    if (mounted.get(root)!==cleanup) return
    mounted.delete(root)
    win.cancelAnimationFrame(frame)
    observer.disconnect()
    motion.removeEventListener('change',settle)
    win.removeEventListener('resize',resize)
    doc.fonts?.removeEventListener('loadingdone',resize)
    box.remove()
  }
  mounted.set(root,cleanup)
  return cleanup
}
