export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
  const num = (x, fallback, a, b) => Number.isFinite(x) ? clamp(x, a, b) : fallback
  const hex = (s, fallback) => typeof s === 'string' && /^#[\da-f]{6}$/i.test(s) ? s : fallback
  const rgb = s => [1,3,5].map(i => parseInt(s.slice(i, i + 2), 16))
  const tau = Math.PI * 2, rad = Math.PI / 180
  const host = doc.createElement('div')
  host.className = 'signal-horizon'
  const interactive = options.interactive !== false
  const stage = doc.createElement('div')
  stage.className = 'field'
  stage.setAttribute('role', 'img')
  const canvas = doc.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext('2d')
  stage.append(canvas)
  host.append(stage)
  root.append(host)
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  const subscriptions = []
  function on(el, event, fn) {
    el.addEventListener(event, fn)
    subscriptions.push(() => el.removeEventListener(event, fn))
  }
  let w = 0, h = 0, ratio = 1
  let alive = true, visible = true
  let frame = 0, last = 0, elapsed = 0
  const speed = num(options.speed, 1, 0, 5)
  function animate(now) {
    frame = 0
    if (!alive || !visible || !w || !h || !speed || reduce.matches || doc.hidden) return
    if (!last || now - last >= 1000 / 40 - 1) {
      const dt = last ? Math.min(.075, (now - last) / 1000) * speed : 0
      elapsed += dt
      last = now
      paint()
    }
    frame = win.requestAnimationFrame(animate)
  }
  function refresh() {
    win.cancelAnimationFrame(frame)
    last = frame = 0
    if (!alive || !w || !h || !visible || doc.hidden) return
    paint()
    if (speed && !reduce.matches) frame = win.requestAnimationFrame(animate)
  }
  function resize() {
    if (!alive) return
    const width = host.clientWidth, height = host.clientHeight
    const dpr = Math.min(win.devicePixelRatio || 1, 2, 6500 / Math.max(width, height, 1),
      Math.sqrt(5600000 / Math.max(1, width * height)))
    if (w === width && h === height && dpr === ratio) return
    w = width
    h = height
    ratio = dpr
    if (w && h) {
      canvas.width = Math.round(w * ratio)
      canvas.height = Math.round(h * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      layout()
    }
    refresh()
  }

  function source(value) {
    if (typeof value !== 'string' || !value.trim()) return ''
    if (/^data:image\/(?:jpeg|png|webp|avif);base64,/i.test(value)) return value
    try {
      const url = new URL(value, doc.baseURI)
      if (/^(https?|blob):$/.test(url.protocol) || (url.protocol === 'file:' && doc.location.protocol === 'file:')) return url.href
    } catch {}
    return ''
  }

  stage.setAttribute('aria-label', options.label || 'Signals crossing a planetary horizon')
  const space = hex(options.space, '#080b1b')
  const deep = hex(options.deep, '#212456')
  const dawn = hex(options.dawn, '#39c7bc')
  const ice = hex(options.ice, '#657bd4')
  const rim = hex(options.rim, '#d7faff')
  const signal = hex(options.signal, '#ffb378')
  const pulse = hex(options.pulse, '#ffefc6')
  const wing = hex(options.wing, '#285ac2')
  const trim = hex(options.trim, '#e99b53')
  const grain = num(options.grain, .4, 0, 1)
  const relief = num(options.relief, .86, 0, 1.5)
  const seed = Math.round(num(options.seed, 73, 1, 0xffffffff))
  const stars = num(options.stars, 1, 0, 5)
  const links = num(options.lineWeight, 1, .2, 4)
  const brightness = num(options.brightness, 1, .12, 2.6)
  const craftScale = num(options.craftScale, 1, 0, 2.5)
  const span = num(options.span, .58, .24, 1.25)
  const height = num(options.height, .81, .25, 1.12)
  const curve = num(options.curve, .56, .06, 1.2)
  const trail = num(options.trail, .115, 0, .88)
  const scene = doc.createElement('canvas'), surface = scene.getContext('2d')
  host.style.backgroundColor = space
  host.style.setProperty('--pin', pulse)
  host.style.setProperty('--signal',signal)
  if (!interactive) host.style.pointerEvents = 'none'
  let texture, craft, end, rise, unit, compact, baseLine, paths = []
  function load(value, accept) {
    const url = source(value)
    if (!url) return
    const img = doc.createElement('img')
    img.hidden = true
    img.alt = ''
    host.append(img)
    on(img,'load',() => {
      if (!alive) return
      accept(img)
      if (w && h) refresh()
    })
    if (/^https?:/i.test(url)) img.crossOrigin = 'anonymous'
    img.src = url
  }
  load(options.texture, img => {
    const plate = doc.createElement('canvas')
    plate.width = 1024
    plate.height = 768
    const c = plate.getContext('2d',{willReadFrequently:true})
    c.drawImage(img,0,0,1024,768)
    try {
      const px = c.getImageData(0,0,1024,768).data
      texture = new Uint8Array(1024*768)
      for (let i=0;i<texture.length;i++) texture[i] = (px[i*4]+px[i*4+1]*2+px[i*4+2])/4
    } catch { texture = null }
    // Only the texture changes the terrain. The craft is painted separately.
    if (texture && w && h) backdrop()
  })
  load(options.src, img => { craft = img })

  function horizon(x) {
    const t = x/end
    return rise * (1 - (1-curve)*t - curve*t*t)
  }
  function slope(x) { return -rise/end * (1-curve + 2*curve*x/end) }
  function randomFrom(start) {
    let n = start >>> 0
    return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296
  }
  function backdrop() {
    // A foreshortened surface and a bloom that decays away from the same analytic edge.
    const density = Math.min(ratio, Math.sqrt(1700000/(w*h)))
    const sw = scene.width = Math.max(1,Math.round(w*density))
    const sh = scene.height = Math.max(1,Math.round(h*density))
    const plate = surface.createImageData(sw, sh), bytes = plate.data
    const shadow = rgb(space), air = rgb(deep), left = rgb(dawn), right = rgb(ice), white = rgb(rim)
    const random = randomFrom(seed)
    const band = Math.max(1,Math.min(end*.0125, rise*.026))
    const pool = new Float32Array(256*256)
    for (let i=0;i<pool.length;i++) pool[i] = random()-.5
    function noise(x,y) {
      const a = Math.floor(x), b = Math.floor(y)
      const u = x-a, v = y-b
      const ax = a&255, bx = (a+1)&255, ay = (b&255)*256, by = ((b+1)&255)*256
      return (pool[ay+ax]*(1-u) + pool[ay+bx]*u)*(1-v)
        + (pool[by+ax]*(1-u) + pool[by+bx]*u)*v
    }
    function heightAt(x,y) {
      if (!texture) return .67 + noise(x*.02,y*.032)*.27 + noise(x*.08,y*.09)*.15
      const u = clamp(x,0,1022), v = clamp(y,0,766)
      const idx = Math.floor(v)*1024 + Math.floor(u)
      const a = u%1, b = v%1
      return ((texture[idx]*(1-a)+texture[idx+1]*a)*(1-b)
        + (texture[idx+1024]*(1-a)+texture[idx+1025]*a)*b)/255
    }
    for (let i=0;i<sw;i++) {
      const x = (i+.5)*w/sw
      const edge = horizon(x), tangent = slope(x), normal = 1/Math.sqrt(1+tangent*tangent)
      const light = clamp(1.13 - Math.abs(x/end-.22)**1.62*1.52, .035, 1)
      const glare = (.12+.88*light) * brightness
      const body = left.map((v,k) => v + (right[k]-v)*clamp(x/end*1.22))
      const skyTint = Math.exp(-((x/w-.57)**2)*7.5)
      for (let j=0,k=i*4;j<sh;j++,k+=4*sw) {
        const y = (j+.5)*h/sh
        const d = (edge-y)*normal, altitude = Math.abs(d)/band
        const grainValue = (random()-.5) * grain
        const clouds = noise(x/97, y/72)*.32 + noise(x/32,y/19)*.10 + noise(x/7,y/5)*.064
        const mist = Math.max(0,.27 + clouds + skyTint*.45) * Math.exp(-altitude*.084)
        const halo = Math.exp(-altitude*.33)
        const sparkle = Math.exp(-(altitude**2)*2.7)
        const frost = d > 0
        let strength = 0, floe = 0, gloss = 0
        if (frost) {
          // Near the limb the same amount of texture occupies less screen space.
          const t = Math.sqrt(d / rise), u = x/end
          const a = 34 + 759*u + 68*t + clouds*28
          const b = 730 - 655*t + 69*u + 23*noise(4*u,3*t)
          const channel = heightAt(a,b)
          const reliefValue = clamp((channel-.63)*2.25 + .5)
          strength = Math.pow(clamp(1.06-t*.91),1.35) * (.53+.47*light)
          floe = clamp(strength * (1 + relief*(reliefValue-.5)*1.24 + clouds*.33))
          gloss = clamp((reliefValue-.45)*2) * strength * relief * .82
        }
        for (let c=0;c<3;c++) {
          const dark = shadow[c] + (air[c]-shadow[c]) * (.17 + skyTint*.25 - .15*y/h + clouds*.29)
          const crystal = air[c]*(.66+.34*floe) + (body[c]-air[c])*floe + (white[c]-body[c]) * gloss*.64
          const glow = glare * (body[c]*(halo*.34 + mist*.21) + white[c]*(sparkle*1.28 + halo*.19))
          bytes[k+c] = (frost ? crystal : dark) + glow + grainValue*(frost ? 17 : 6 + halo*54)
        }
        bytes[k+3] = 255
      }
    }
    surface.putImageData(plate,0,0)
    surface.setTransform(sw/w,0,0,sh/h,0,0)
    const n = Math.round(Math.min(w*h/1900,900) * stars)
    surface.fillStyle = rim
    for (let i=0;i<n;i++) {
      const x = random()*w, y = random()*h, a = random()
      if (y < horizon(x)+band) continue
      const radius = (.28 + Math.pow(a,5)*.82) * unit**.64
      surface.globalAlpha = .12 + .72 * a*a
      surface.beginPath()
      surface.arc(x,y,radius,0,tau)
      surface.fill()
      if (a>.965) {
        surface.globalAlpha = .10
        surface.beginPath()
        surface.arc(x,y,radius*2.7,0,tau)
        surface.fill()
      }
    }
    surface.globalAlpha = 1
  }

  let chosen = null, preview = null
  const stations = []
  function choose(node) {
    chosen = chosen === node ? null : node
    preview = null
    for (const p of stations) p.mark.setAttribute('aria-pressed',String(chosen === p))
    refresh()
    options.onSelect?.(chosen?.input || null)
  }
  for (const input of (options.stations || []).slice(0, 12)) {
    if (!input || !Number.isFinite(input.position)) continue
    const mark = doc.createElement(interactive ? 'button' : 'span')
    mark.className = 'beacon'
    const node = {input,mark,position:clamp(input.position,.03,.96),inset:num(input.inset,.1,.015,.6)}
    stations.push(node)
    host.append(mark)
    if (!interactive) continue
    mark.type = 'button'
    mark.setAttribute('aria-label',input.name || options.label || 'Signal')
    mark.setAttribute('aria-pressed','false')
    on(mark,'click',() => choose(node))
    on(mark,'pointerenter',e => { if (e.pointerType !== 'touch') { preview = node; refresh() } })
    on(mark,'pointerleave',() => { if (preview === node) { preview = null; refresh() } })
    on(mark,'focus',() => { if (mark.matches(':focus-visible')) { preview = node; refresh() } })
    on(mark,'blur',() => { if (preview === node) { preview = null; refresh() } })
  }
  on(host,'keydown', e => { if (e.key === 'Escape' && chosen) choose(null) })
  stations.sort((a,b) => a.position - b.position)

  // Each downstream turn is tangent to the shared vertical trunk.
  function branch(origin, trunkX, trackY, joinY) {
    const {x,y} = origin
    const points = [], cumulative = []
    function add(x,y) {
      const last = points[points.length-1]
      const d = last ? Math.hypot(x-last[0],y-last[1]) : 0
      if (last && d < .001) return
      points.push([x,y])
      cumulative.push((cumulative[cumulative.length-1] || 0)+d)
    }
    function bend(cx,cy,radius,start,turn) {
      for (let i=1;i<=26;i++) {
        const a = start + i/26*turn
        add(cx+radius*Math.cos(a),cy+radius*Math.sin(a))
      }
    }
    add(x,y)
    if (x > trunkX) {
      const width = x - trunkX
      const above = Math.max(0,Math.min(trackY-y,width*.61))
      const below = Math.max(0,Math.min(joinY-trackY,width*.36))
      add(x,trackY-above)
      bend(x-above,trackY-above,above,0,tau/4)
      add(trunkX+below,trackY)
      bend(trunkX+below,trackY+below,below,-tau/4,-tau/4)
      add(trunkX,joinY)
    }
    const junction = points.length
    add(trunkX,h+15)
    return {points,cumulative,junction,origin,total:cumulative[cumulative.length-1]}
  }
  function layout() {
    compact = clamp((2.3 - w/h)/1.62)
    unit = clamp(Math.min(w/1040,h/318),.64,1.9)
    end = w * Math.min(.98, span + compact*.37)
    rise = h * height * (1-compact*.42)
    backdrop()
    if (!stations.length) return
    const pad = Math.min(20, w/(stations.length*3))
    const maxX = Math.min(end*.945,w-pad)
    const gap = Math.min(40,(maxX-pad)/Math.max(1,stations.length-1))
    for (let i=0; i<stations.length; i++) {
      const station = stations[i]
      const minimum = i ? stations[i-1].x + gap : pad
      station.x = clamp(end*station.position,minimum,maxX-gap*(stations.length-i-1))
      const top = horizon(station.x)
      station.y = clamp(top - Math.min(station.inset*rise,top*.68),Math.min(17,h*.1),h*.70)
      Object.assign(station.mark.style,{left:station.x+'px', top:station.y+'px', width:clamp(gap,16,40)+'px'})
      station.mark.style.setProperty('--tilt',Math.atan(slope(station.x))+'rad')
      station.mark.style.setProperty('--size',(unit*11)+'px')
    }
    const trunk = stations[0]
    const first = Math.max(trunk.y, ...stations.map(s=>s.y))
    baseLine = Math.min(.86*h,first+.036*h)
    paths = stations.map((node,i) => {
      const t = i / Math.max(1,stations.length-1)
      const track = baseLine + (Math.max(baseLine,(.83 - .25*compact)*h) - baseLine) * t
      const join = track + Math.max(0,(.965 - .22*compact)*h - track) * .75
      return branch(node,trunk.x,track,join)
    })
  }
  function pointAt(route,distance) {
    const {points,cumulative} = route
    let idx = 1
    while (idx < points.length - 1 && cumulative[idx] < distance) idx++
    const a = points[idx-1], b = points[idx]
    const t = clamp((distance-cumulative[idx-1]) / Math.max(.001,cumulative[idx]-cumulative[idx-1]))
    return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
  }
  function transmit() {
    const current = preview || chosen
    ctx.lineJoin = ctx.lineCap = 'round'
    const stroke = 1.95 * links * unit
    for (const [i,route] of paths.entries()) {
      const {origin,points,junction,total,cumulative} = route
      const active = origin === current
      const emphasis = !current || active || !i ? 1 : .29
      origin.mark.classList.toggle('lit',active)
      origin.mark.style.opacity = String(active || !current ? 1 : .62)
      ctx.beginPath()
      for (let j=0;j<(i ? junction : points.length); j++) ctx.lineTo(points[j][0],points[j][1])
      ctx.globalAlpha = emphasis*.36
      ctx.strokeStyle = space
      ctx.lineWidth = stroke*1.8
      ctx.stroke()
      const light = ctx.createLinearGradient(0,origin.y,0,h)
      light.addColorStop(0,signal)
      light.addColorStop(.55,active ? pulse : signal)
      light.addColorStop(1,pulse)
      ctx.strokeStyle = light
      ctx.lineWidth = stroke * (active ? 1.4 : 1)
      ctx.globalAlpha = emphasis*(active ? 1 : .88)
      ctx.stroke()
      const dist = ((elapsed/(5 + i*.74) + .29 + i*.394) % 1) * total
      const tail = Math.max(0,dist - trail*total)
      const [x,y] = pointAt(route,dist)
      const [a,b] = pointAt(route,tail)
      const flash = ctx.createLinearGradient(a,b,x,y)
      flash.addColorStop(0,pulse+'00')
      flash.addColorStop(1,pulse)
      ctx.globalAlpha = emphasis
      ctx.strokeStyle = flash
      ctx.lineWidth = stroke*1.5
      ctx.beginPath()
      ctx.moveTo(a,b)
      for (let k=1; k<points.length; k++)
        if (cumulative[k] > tail && cumulative[k] < dist) ctx.lineTo(points[k][0],points[k][1])
      ctx.lineTo(x,y)
      ctx.stroke()
      const size = unit*10
      const halo = ctx.createRadialGradient(x,y,0,x,y,size)
      halo.addColorStop(0,pulse)
      halo.addColorStop(.38,signal+'65')
      halo.addColorStop(1,signal+'00')
      ctx.fillStyle = halo
      ctx.fillRect(x-size,y-size,size*2,size*2)
      ctx.fillStyle = pulse
      ctx.beginPath()
      ctx.arc(x,y,stroke*1.17,0,tau)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  // A small articulated orbiter. Every face, antenna and solar cell shares one camera.
  function orbiter() {
    const t = elapsed
    const yaw = .48 + .065*Math.sin(t*.31)
    const pitch = -.49 + .045*Math.cos(t*.43)
    const roll = num(options.bank,-7,-75,75)*rad + .032*Math.sin(t*.54)
    const cr = Math.cos(roll), sr = Math.sin(roll)
    const cp = Math.cos(pitch), sp = Math.sin(pitch)
    const ca = Math.cos(yaw), sa = Math.sin(yaw)
    const scale = craftScale * Math.min(w * (.29 + compact*.22),h*.94) / 364
    if (!scale) return
    const cx = w * (num(options.craftX,.806,0,1)-compact*.13)
    const cy = h * (num(options.craftY,.47,0,1)+compact*.325)
    ctx.save()
    ctx.translate(cx + Math.sin(.22*t)*2.6*unit, cy+Math.sin(.36*t)*4.3*unit)
    ctx.scale(scale,scale)
    if (craft) {
      const size = 358 / Math.max(craft.naturalWidth,craft.naturalHeight)
      ctx.rotate(roll)
      ctx.drawImage(craft,-craft.naturalWidth*size/2,-craft.naturalHeight*size/2,
        craft.naturalWidth*size,craft.naturalHeight*size)
      ctx.restore()
      return
    }
    const project = ([x,y,z]) => {
      const u = x*ca + z*sa, d = z*ca - x*sa, v = y*cp - d*sp
      return [u*cr-v*sr,u*sr+v*cr,y*sp+d*cp]
    }
    const mix = (a,b,t) => 'rgb(' + a.map((n,i) => Math.round(n+(b[i]-n)*clamp(t))).join(',') + ')'
    const night = rgb(space), blue = rgb(wing), glint = rgb(rim), gold = rgb(trim)
    const steel = mix(night,glint,.33)
    const shadow = mix(night,blue,.12)
    const seam = mix(night,glint,.13)
    const random = randomFrom(seed)
    function stroke(points,color,width=1) {
      ctx.strokeStyle = color
      ctx.lineWidth = width
      ctx.beginPath()
      for (const point of points) {
        const [x,y] = project(point)
        ctx.lineTo(x,y)
      }
      ctx.stroke()
    }
    function plane(points,fill,edge,width=.6) {
      ctx.beginPath()
      for (const point of points) {
        const [x,y] = project(point)
        ctx.lineTo(x,y)
      }
      ctx.closePath()
      ctx.fillStyle = fill
      ctx.fill()
      if (edge) {
        ctx.strokeStyle = edge
        ctx.lineWidth = width
        ctx.stroke()
      }
    }
    function finish(a,b,palette) {
      const [x1,y1] = project(a), [x2,y2] = project(b)
      const grad = ctx.createLinearGradient(x1,y1,x2,y2)
      palette.forEach((v,i) => grad.addColorStop(i / (palette.length-1),v))
      return grad
    }
    const lerp = (a,b,t) => a.map((x,i) => x + (b[i]-x)*t)
    const add = (a,b,k) => a.map((x,i) => x+b[i]*k)
    function joint(a,b,width=3) {
      stroke([a,b],seam,width+1.6)
      stroke([a,b],finish(a,b,[steel,rim,steel,space,steel]),width)
    }
    function array(sign) {
      const tilt = -.39 + .06*Math.sin(t*.4 + sign)
      const at = (u,v,z=0) => [sign*u, Math.cos(tilt)*v+2, Math.sin(tilt)*v+z-2]
      joint(at(22,0),at(58,0),5.5)
      stroke([at(24,-1.7),at(58,-1.7)],rim,1)
      joint(at(40,0),at(59,-27),1.65)
      joint(at(40,0),at(59,27),1.65)
      stroke([at(39,0),at(46,0)],trim,7)
      const panel = (u,v,w,h) => [at(u,v),at(u+w,v),at(u+w,v+h),at(u,v+h)]
      plane(panel(56,-29,126,58),shadow,seam,1)
      for (let section=0;section<3;section++) {
        const a = 56+section*42
        const base = panel(a,-29,40.5,58)
        plane(base,mix(blue,glint,sign>0 ? .24 : .13),steel,.72)
        const cols = 5, rows = 8, dw = 38.6/cols, dh = 56/rows
        for (let i=0;i<cols;i++) for (let j=0;j<rows;j++) {
          const x = a+1+i*dw, y = -28+j*dh
          const stripe = Math.abs((x-114)/77 + sign*y*.013 + .34*Math.sin(t*.27+sign))
          const specular = Math.pow(clamp(1-stripe*1.67),3)
          const light = (.27 + .16*(1-j/rows) + .09*random() + .22*(1-stripe)) * (sign>0 ? 1 : .83)
          const cell = blue.map((v,k) => night[k] + (v-night[k])*clamp(light))
          const paint = mix(cell,glint, specular*.54)
          plane(panel(x,y,dw-.44,dh-.34),paint,paint,.22)
        }
        stroke([at(a,-29),at(a+40.5,-29)],rim,.84)
        stroke([at(a,-29),at(a,29)],sign>0 ? trim : steel,.99)
        stroke([at(a,29),at(a+40.5,29)],space,1.42)
        for (const y of [-14,0,14]) stroke([at(a,y),at(a+40.5,y)],rim+'7d',.54)
        if (section<2) for (const y of [-20,20]) stroke([at(a+39,y),at(a+44,y)],trim,1.48)
      }
      stroke([at(181,-29),at(181,29)],rim,.9)
    }
    function foil(q, light) {
      const sample = (x,y) => lerp(lerp(q[0],q[1],x),lerp(q[3],q[2],x),y)
      const n = 7, m = 5, grid = []
      for (let j=0;j<=m;j++) for(let i=0;i<=n;i++) {
        const u = i===0 || i===n ? i : i + (random()-.5)*.8
        const v = j===0 || j===m ? j : j + (random()-.5)*.8
        grid.push(sample(u/n,v/m))
      }
      const facet = points => {
        const power = light * (.33 + random()**1.3*1.16)
        const face = power>1 ? mix(gold,glint,(power-1)*1.83) : mix(night,gold,power)
        plane(points,face,face,.66)
      }
      for (let j=0;j<m;j++) for(let i=0;i<n;i++) {
        const index = i + j*(n+1)
        const a = grid[index], b = grid[index+1], c = grid[index+n+2], d = grid[index+n+1]
        facet([a,b,c])
        facet([a,c,d])
      }
      stroke([...q,q[0]],light>.8 ? rim : trim,.84)
    }
    function box(x0,y0,z0,x1,y1,z1,lining) {
      const wall = [[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]]
      const roof = [[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]]
      const front = [[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]]
      if (lining) { foil(wall,.85); foil(roof,1.13); foil(front,.53) }
      else {
        plane(wall,finish(wall[0],wall[2],[steel,seam,shadow]),steel)
        plane(roof,finish(roof[0],roof[2],[steel,rim,steel]),rim)
        plane(front,finish(front[0],front[2],[seam,space,shadow]),steel)
      }
    }
    function dish() {
      const base = [-11,-38,3]
      const axis = [-.61,-.79,.075]
      const across = [-.792,.612,0], up = [-.046,-.06,-.997]
      const surface = (angle,radius) => add(add(add(base,axis,radius*radius*.007),
          across,Math.cos(angle)*radius),up,Math.sin(angle)*radius)
      const ring = Array.from({length:60},(_,j) => surface(tau*j/60,36))
      const inner = ring.map(p => add(p,axis,-3))
      plane(inner,finish(inner[0],inner[30],[steel,space,trim]),trim,.9)
      plane(ring,finish(ring[15],ring[45],[rim,steel,shadow,steel,pulse,rim]),rim,.96)
      for (let i=0;i<24;i++) {
        const a = i*tau/24, b = (i+1)*tau/24
        plane([base,surface(a,35),surface((a+b)/2,35),surface(b,35)],i%2 ? rim+'17' : space+'28')
        stroke([base,surface(a,35)],space+'50',.5)
      }
      const head = add(base,axis,36)
      const center = Array.from({length:24},(_,j) => surface(tau*j/24,9))
      plane(center,space,steel,1)
      for (let i=0;i<3;i++) {
        const a = i*tau/3 + .7
        joint(surface(a,27),head,.96)
      }
      stroke([head,add(head,axis,5)],space,8.4)
      stroke([add(head,axis,.8),add(head,axis,4)],trim,5.6)
      stroke([add(head,axis,4),add(head,axis,11)],rim,1)
    }
    ctx.lineJoin = 'round'
    ctx.lineCap = 'butt'
    array(1)
    for (const side of [-1,1]) {
      const a = [side*18,16,-14], b = [side*55,47,-14]
      joint(a,b,1)
      stroke([b,add(b,[side,.7,.04],12)],trim,.96)
      stroke([b,add(b,[side,.7,.04],6)],steel,2.4)
    }
    box(-18,10,-16,19,29,14,false)
    box(-30,-24,-23,30,21,23,true)
    box(-28,-28,-23,27,-24,24,false)
    box(-23,19,-20,26,23,22,false)
    box(-12,-19,23,18,11,30,false)
    const lens = radius => Array.from({length:36},(_,j) =>
      [3+Math.cos(j*tau/36)*radius,-4+Math.sin(j*tau/36)*radius,31])
    plane(lens(12),finish([-9,-4,31],[15,-4,31],[steel,rim,steel,space]),steel)
    plane(lens(9.2),finish([0,-11,31],[0,2,31],[wing,shadow,space]),trim,.66)
    for (let i=0;i<5;i++) stroke([[-25,-15+5*i,23],[-16,-15+5*i,23]],seam,1.6)
    joint([-9,-18,2],[-11,-38,3],8)
    array(-1)
    dish()
    ctx.restore()
  }
  function paint() {
    ctx.drawImage(scene,0,0,w,h)
    transmit()
    orbiter()
  }
  on(reduce,'change',refresh)

  const resizeObserver = new win.ResizeObserver(resize)
  const visibility = new win.IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting
    refresh()
  })
  on(doc, 'visibilitychange', refresh)
  on(win, 'resize', resize)
  visibility.observe(host)
  resizeObserver.observe(host)
  resize()
  return () => {
    if (!alive) return
    alive = false
    win.cancelAnimationFrame(frame)
    resizeObserver.disconnect()
    visibility.disconnect()
    for (const unsubscribe of subscriptions.splice(0)) unsubscribe()
    canvas.width = canvas.height = scene.width = scene.height = 1
    host.remove()
  }
}
