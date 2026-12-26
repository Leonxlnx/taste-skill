// Chromatype · original 100-unit display outlines. Each | opens a counter.
// Explicit widths let the runs register at both ends.
const cuts = {
  A: '88;0 100 31 0 57 0 88 100 62 100 57 81 30 81 25 100|35 61 52 61 44 26',
  B: '78;0 0 42 0 Q74 0 74 26 Q74 40 61 46 Q78 51 78 71 Q78 100 45 100 0 100|24 20 24 39 39 39 Q50 39 50 29 Q50 20 39 20|24 58 24 80 41 80 Q53 80 53 69 Q53 58 41 58',
  C: '83;83 37 58 37 Q56 20 42 20 C19 20 19 80 42 80 Q56 80 58 62 83 62 Q80 101 42 101 C-14 101 -14 -1 42 -1 Q80 -1 83 37',
  D: '82;0 0 37 0 C97 0 97 100 37 100 0 100|25 22 25 78 36 78 C63 78 63 22 36 22',
  E: '69;0 0 69 0 69 21 25 21 25 38 64 38 64 59 25 59 25 79 69 79 69 100 0 100',
  F: '67;0 0 67 0 67 22 25 22 25 41 61 41 61 63 25 63 25 100 0 100',
  G: '85;84 34 58 34 Q55 20 43 20 C18 20 18 80 43 80 Q59 80 61 64 41 64 41 46 85 46 85 57 Q85 101 43 101 C-14 101 -14 -1 43 -1 Q79 -1 84 34',
  H: '80;0 0 25 0 25 38 55 38 55 0 80 0 80 100 55 100 55 60 25 60 25 100 0 100',
  I: '25;0 0 25 0 25 100 0 100',
  J: '69;0 64 23 64 Q23 80 34 80 Q44 80 44 66 44 0 69 0 69 66 Q69 101 34 101 Q0 101 0 64',
  K: '83;0 0 25 0 25 42 53 0 82 0 49 45 83 100 54 100 33 65 25 75 25 100 0 100',
  L: '65;0 0 25 0 25 78 65 78 65 100 0 100',
  M: '101;0 0 32 0 51 58 69 0 101 0 101 100 78 100 78 40 59 100 42 100 23 40 23 100 0 100',
  N: '82;0 0 25 0 58 57 58 0 82 0 82 100 58 100 24 43 24 100 0 100',
  O: '86;43 -1 C100 -1 100 101 43 101 C-14 101 -14 -1 43 -1|43 20 C19 20 19 80 43 80 C67 80 67 20 43 20',
  P: '77;0 0 40 0 Q77 0 77 35 Q77 70 40 70 25 70 25 100 0 100|25 21 25 49 38 49 Q52 49 52 35 Q52 21 38 21',
  Q: '89;43 -1 C81 -1 97 43 78 79 89 91 73 105 63 94 Q55 101 43 101 C-14 101 -14 -1 43 -1|43 20 C18 20 20 87 49 79 38 66 53 54 60 62 Q65 20 43 20',
  R: '81;0 0 41 0 Q77 0 77 33 Q77 55 59 62 81 100 53 100 35 67 25 67 25 100 0 100|25 21 25 46 38 46 Q52 46 52 33 Q52 21 38 21',
  S: '77;1 68 25 68 Q26 81 40 81 C55 81 59 67 39 62 27 59 C-10 50 -7 -1 39 -1 Q73 -1 76 31 52 31 Q51 19 38 19 C23 19 22 33 38 36 51 39 C91 48 84 101 40 101 Q3 101 1 68',
  T: '78;0 0 78 0 78 22 52 22 52 100 26 100 26 22 0 22',
  U: '81;0 0 25 0 25 62 Q25 79 41 79 Q56 79 56 62 56 0 81 0 81 62 Q81 101 41 101 Q0 101 0 62',
  V: '86;0 0 27 0 43 68 60 0 86 0 57 100 29 100',
  W: '117;0 0 25 0 36 64 47 0 70 0 81 64 92 0 117 0 95 100 69 100 58 44 48 100 22 100',
  X: '83;0 0 28 0 42 29 56 0 83 0 56 49 83 100 55 100 41 71 27 100 0 100 27 50',
  Y: '84;0 0 28 0 42 35 57 0 84 0 55 60 55 100 29 100 29 60',
  Z: '75;1 0 74 0 74 20 31 78 75 78 75 100 0 100 0 79 43 22 1 22',
  ' ': '26;'
}
const kern = { AT:-9, TA:-9, PA:-6, VA:-8, AV:-8, AY:-6, YA:-6, LT:-7, LV:-6, LA:0, RY:-3, AC:-2, TC:-1, RA:-1 }

// Flatten each curve once. Clockwise outlines and reversed counters make a
// single visibility test work on the outside and inside of every solid.
function contour(def, hole) {
  const values = def.match(/[CQ]|-?\d+/g)
  const points = []
  const num = () => +values.shift()
  while (values.length) {
    const cmd = values[0]
    if (cmd !== 'C' && cmd !== 'Q') {
      points.push([num(), num()])
      continue
    }
    values.shift()
    const [x,y] = points[points.length-1], a=num(), b=num(), c=num(), d=num()
    const cubic = cmd === 'C', u=cubic?num():c, v=cubic?num():d
    const n = Math.ceil((Math.hypot(a-x,b-y) + Math.hypot(c-a,d-b) + Math.hypot(u-c,v-d))/6)
    for (let i=1;i<=n;i++) {
      const t=i/n,s=1-t
      const axis = (p,q,r,m) => cubic
        ? s*s*s*p + 3*s*t*(s*q+t*r) + t*t*t*m
        : s*s*p + 2*s*t*q + t*t*r
      points.push([axis(x,a,c,u),axis(y,b,d,v)])
    }
  }
  if (points[0][0] === points.at(-1)[0] && points[0][1] === points.at(-1)[1]) points.pop()
  const area = points.reduce((sum,[x,y],i) => {
    const [u,v] = points[(i+1)%points.length]
    return sum+x*v-y*u
  },0)
  return (area<0) === hole ? points : points.reverse()
}

function rowOf(line) {
  let width = 0, prev = '', paths = []
  for (const char of line) {
    const [w, shapes] = cuts[char].split(';')
    if (prev) width += 8 + (kern[prev+char] || 0)
    if (shapes) shapes.split('|').forEach((shape,i) =>
      paths.push(contour(shape,i>0).map(([x,y])=>[x+width,y-50])))
    width += +w
    prev = char
  }
  return {paths,width}
}

const {sin, cos, abs, hypot, PI} = Math
const clamp = t=>Math.min(1,Math.max(0,t))

// The type turns around the shared baseline direction U. B follows the
// cap height, D points into the block. The floor rises between successive
// baselines so the entire cut, including its counters, stays visible.
function pose(t, width, gaps) {
  const turn = t*PI/2, orbit = t*.77, pitch=t*.636
  const ux=cos(orbit), uy=sin(orbit)*sin(pitch)
  const bx=-sin(orbit)*sin(turn)
  const by=cos(pitch)*cos(turn) + cos(orbit)*sin(pitch)*sin(turn)
  const dx=sin(orbit)*cos(turn) + .158*(1-t)
  const dy=cos(pitch)*sin(turn) - cos(orbit)*sin(pitch)*cos(turn) + .154*(1-t)
  const depth=41 + 20*t
  const sx=114*bx, sy=114*by+cos(pitch)*(80*t+16*sin(t*PI))
  return {
    ux,uy,bx,by,dx:dx*depth,dy:dy*depth,sx,sy,turn,
    w:width*ux+103*abs(bx)+depth*abs(dx)+gaps*abs(sx),
    h:width*abs(uy)+103*by+depth*dy+gaps*abs(sy)
  }
}

// Along each ray parallel to D, wall order is constant between contour
// vertices. Build only the overlapping pairs. A centre-depth sort would
// allow the far walls to show through a long diagonal or curved counter.
function orderWalls(edges) {
  edges.sort((a,b)=>a.start-b.start)
  for (let i=0;i<edges.length;i++) {
    const a=edges[i]
    for (let j=i+1;j<edges.length && edges[j].start < a.end-1e-6;j++) {
      const b=edges[j]
      const aIsFar = a.z + (b.start-a.start)*a.slope > b.z
      const far=aIsFar?a:b, near=aIsFar?b:a
      far.next.push(near)
      near.pending++
    }
  }
  const queue=edges.filter(edge=>!edge.pending)
  for (const edge of queue) {
    for (const child of edge.next) if (!--child.pending) queue.push(child)
  }
  return queue
}

function project(row, p) {
  const {ux,uy,bx,by,dx,dy}=p
  const cap=new Path2D(), edges=[]
  for (const loop of row.paths) {
    let [x,y]=loop.at(-1), a=ux*x+bx*y, b=uy*x+by*y
    cap.moveTo(a,b)
    for (const [u,v] of loop) {
      const c=ux*u+bx*v, d=uy*u+by*v
      cap.lineTo(c,d)
      const span=dx*(d-b)-dy*(c-a)
      if (span>1e-5) {
        const length=hypot(u-x,v-y)
        const start=dx*b-dy*a
        edges.push({
          a,b,c,d, nx:(v-y)/length, ny:(x-u)/length,
          start,end:start+span,z:a*dx+b*dy,
          slope:((c-a)*dx+(d-b)*dy)/span, next:[],pending:0
        })
      }
      a=c; b=d; x=u; y=v
    }
    cap.closePath()
  }
  return {cap,edges:orderWalls(edges)}
}

function mix(a,b,t) {
  return 'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+')'
}
const graphite = {
  ink:['#343b45','#222832','#181f28'], dark:[14,21,29], light:[186,198,207]
}
function pigment(hex) {
  if(typeof hex!=='string'||!/^#[0-9a-f]{6}$/i.test(hex)) return graphite
  const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
  const deep=rgb.map(v=>v*.33)
  const white=[255,255,255]
  return {
    ink:[mix(rgb,white,.115),hex,mix(rgb,deep,.17)],
    dark:deep,light:rgb.map(v=>v+(255-v)*.55)
  }
}

function printRow(ctx,row,p,material,t,unit) {
  const {cap,edges}=project(row,p)
  const {dx,dy,ux,uy,bx,by,turn}=p
  const {ink,dark,light}=material

  // Keep the layer seam at one material depth, even on a curved wall.
  const key=.5*sin(turn)-.76*cos(turn)
  ctx.lineWidth=.64*unit
  ctx.lineJoin='round'
  ctx.save()
  ctx.translate(dx,dy)
  ctx.fillStyle=mix(dark,light,.12)
  ctx.fill(cap)
  ctx.restore()
  for (const {a,b,c,d,nx,ny} of edges) {
    const intensity = -.52*nx + key*ny
    const l=clamp(.44+.46*intensity+.20*nx*nx)
    const vx=c-a, vy=d-b, k=(dx*vy-dy*vx)/(vx*vx+vy*vy)
    const side=ctx.createLinearGradient(a,b,a+k*vy,b-k*vx)
    const tint = n=>mix(dark,light,clamp(n*l))
    side.addColorStop(0,tint(1.34))
    side.addColorStop(.14,tint(1))
    side.addColorStop(.77,tint(.76))
    side.addColorStop(.81,tint(.45))
    side.addColorStop(.84,tint(1.12))
    side.addColorStop(1,tint(.56))
    ctx.beginPath()
    ctx.moveTo(a,b)
    ctx.lineTo(c,d)
    ctx.lineTo(c+dx,d+dy)
    ctx.lineTo(a+dx,b+dy)
    ctx.closePath()
    ctx.strokeStyle=ctx.fillStyle=side
    ctx.stroke()
    ctx.fill()
  }

  const gx=ux*75+bx*50, gy=uy*75+by*50
  const face=ctx.createLinearGradient(-gx*2,-gy*2,gx*2,gy*2)
  face.addColorStop(0,ink[0])
  face.addColorStop(.54,ink[1])
  face.addColorStop(1,ink[2])
  ctx.fillStyle=face
  ctx.fill(cap)
  ctx.save()
  ctx.clip(cap)
  ctx.globalAlpha=.065*t
  ctx.fillStyle='#fffbec'
  ctx.fill(cap)
  ctx.globalAlpha=1
  // Offset, clipped inner lips describe the bevel at the cut.
  for (const s of [1,-1]) {
    ctx.translate(.72*s,.84*s)
    ctx.lineWidth=1.5
    ctx.strokeStyle=s>0?'rgba(255,255,255,.21)':'rgba(30,10,2,.19)'
    ctx.stroke(cap)
    ctx.translate(-.72*s,-.84*s)
  }
  ctx.restore()
}

function ground(ctx,p,width,t,mid) {
  const {ux,uy,bx,by,dx,dy,sx,sy}=p
  ctx.save()
  ctx.translate(mid*sx+dx/2+bx*46*(1-t),mid*sy+dy/2+by*50*(1-t))
  ctx.transform(ux,uy,bx,.16+.49*t,0,0)
  for (const [x,y,w,h,opacity] of [[10,20,width*.64,100,.13],[0,2,width*.57,58,.23]]) {
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(w,h)
    const shadow=ctx.createRadialGradient(0,0,0,0,0,1)
    shadow.addColorStop(0,'rgba(48,33,23,'+opacity+')')
    shadow.addColorStop(1,'rgba(48,33,23,0)')
    ctx.fillStyle=shadow
    ctx.fillRect(-1,-1,2,2)
    ctx.restore()
  }
  ctx.restore()
}

function render(ctx,rows,width,t,colors) {
  const {width:w,height:h}=ctx.canvas
  const mid=(rows.length-1)/2, p=pose(t,width,rows.length-1)
  const scale=.9 / Math.hypot((p.w/w)**5,(p.h/h)**5)**.2
  ctx.setTransform(1,0,0,1,0,0)
  ctx.clearRect(0,0,w,h)
  ctx.setTransform(scale,0,0,scale,w/2,h*.492)
  ground(ctx,p,width,t,mid)
  for (let i=0;i<rows.length;i++) {
    ctx.save()
    ctx.translate((i-mid)*p.sx-p.dx/2,(i-mid)*p.sy-p.dy/2)
    printRow(ctx,rows[i],p,colors[i],t,1/scale)
    ctx.restore()
  }
}

// See chromatype.md. Supply a native button with 1–4 short [data-line] nodes. If a browser or
// character is unsupported, leave the original static typesetting intact.
export function chromatype(button, {folded=false,onChange,ink,accent,accentLine}={}) {
  if (!button?.querySelectorAll||button.hasAttribute('data-cut')) return null
  const lines=Array.from(button.querySelectorAll('[data-line]'),
    node=>node.textContent.trim().replace(/\s+/g,' '))
  if (!lines.length || lines.length>4 || lines.join('').length>32 ||
      lines.some(s=>!s || s.length>14 || /[^a-z ]/i.test(s))) return null
  const spot=accentLine??(lines.length-1)
  const colors=lines.map((_,i)=>pigment(i===spot&&accent?accent:ink))
  if (typeof window==='undefined'||!window.Path2D||!window.ResizeObserver) return null
  const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d')
  if (!ctx) return null
  const rows=lines.map(s=>rowOf(s.toUpperCase()))
  const width=Math.max(...rows.map(row=>row.width))
  for (const row of rows) {
    const fit=Math.min(1.14,width/row.width)
    for (const path of row.paths) for (const pt of path) pt[0]=(pt[0]-row.width/2)*fit
  }
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
  const originalDisabled=button.disabled, initialPressed=button.getAttribute('aria-pressed')
  const controls=new AbortController(), options={signal:controls.signal}
  let goal=folded?1:0, position=goal, speed=0, frame=0, time=0
  let pointer=null, skipClick=false, ready=false, reported
  const paint=()=>{
    if (ready) render(ctx,rows,width,Math.min(1.04,Math.max(-.02,position)),colors)
  }
  function resize() {
    const w=button.clientWidth, h=button.clientHeight
    if (controls.signal.aborted || !w || !h) return
    const ratio=Math.min(window.devicePixelRatio || 1, 2.5, 2000/Math.max(w,h))
    const pixelWidth=Math.max(1,Math.round(w*ratio))
    const pixelHeight=Math.max(1,Math.round(h*ratio))
    if (ready && canvas.width===pixelWidth && canvas.height===pixelHeight) return
    canvas.width=pixelWidth
    canvas.height=pixelHeight
    ready=true
    paint()
    button.setAttribute('data-cut','')
    button.disabled=false
  }
  function stop() {
    cancelAnimationFrame(frame)
    frame=0
  }

  // Closed-form damped spring, preserving velocity through a reversal.
  function tick(now) {
    if (controls.signal.aborted) return
    const dt=Math.max(0,(now-time)/1000), a=position-goal, b=(speed+10*a)/7.4
    time=now
    const c=cos(7.4*dt),s=sin(7.4*dt), decay=Math.exp(-10*dt)
    position=goal+(a*c+b*s)*decay
    speed=7.4*(b*c-a*s)*decay - 10*(position-goal)
    if (abs(position-goal)<.0004 && abs(speed)<.006) {
      position=goal
      speed=frame=0
    } else frame=requestAnimationFrame(tick)
    paint()
  }
  function setFolded(value,instant=false) {
    if (controls.signal.aborted) return
    if (pointer) {
      const id=pointer.id
      pointer=null
      if(button.hasPointerCapture?.(id)) button.releasePointerCapture(id)
    }
    stop()
    goal=value?1:0
    button.setAttribute('aria-pressed',String(!!goal))
    if (instant || motion.matches || (goal===position && !speed)) {
      speed=0
      position=goal
      paint()
    } else {
      time=performance.now()
      frame=requestAnimationFrame(tick)
    }
    if (goal!==reported && typeof onChange==='function') {
      reported=goal
      onChange(!!goal)
    }
  }
  const listen=(name,fn)=>button.addEventListener(name,fn,options)
  listen('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0 || pointer) return
    skipClick=false
    pointer={id:e.pointerId,x:e.clientX,from:position,at:e.timeStamp,moved:false}
    button.setPointerCapture(e.pointerId)
  })
  listen('pointermove',e=>{
    if (pointer?.id!==e.pointerId) return
    const drag=e.clientX-pointer.x
    if (!pointer.moved && abs(drag)<5) return
    if (!pointer.moved) {
      stop()
      speed=0
      pointer.moved=true
    }
    const next=clamp(pointer.from + drag/Math.max(100,button.clientWidth*.48))
    const dt=Math.max(8,e.timeStamp-pointer.at)
    speed=.6*speed+.4*(next-position)*1000/dt
    position=next
    pointer.at=e.timeStamp
    if (!motion.matches) paint()
  })
  function release(e) {
    if (pointer?.id!==e.pointerId) return
    const {at,moved}=pointer
    pointer=null
    if (!moved) return
    skipClick=true
    if (e.type!=='pointerup') {
      speed=0
      setFolded(goal)
      return
    }
    speed=e.timeStamp-at>70 ? 0 : Math.max(-2.2,Math.min(2.2,speed))
    const end=position+speed*.13>=.5
    if ((end && position>.92) || (!end && position<.08)) speed=0
    setFolded(end)
  }
  for (const name of ['pointerup','pointercancel','lostpointercapture']) listen(name,release)
  listen('click',e=>{
    if (!skipClick || e.detail===0) setFolded(!goal)
    skipClick=false
  })
  listen('keydown',e=>{
    if (e.altKey || e.ctrlKey || e.metaKey || pointer) return
    if (e.repeat && (e.key===' ' || e.key==='Enter')) e.preventDefault()
    if (!['ArrowLeft','ArrowRight','Home','End','Escape'].includes(e.key)) return
    e.preventDefault()
    setFolded(e.key==='End'||e.key==='ArrowRight')
  })
  motion.addEventListener('change',()=>setFolded(goal,true),options)
  window.addEventListener('resize',resize,options)
  const observer=new ResizeObserver(resize)
  observer.observe(button)
  canvas.setAttribute('aria-hidden','true')
  button.append(canvas)
  setFolded(goal,true)
  resize()

  return {
    setFolded,
    destroy() {
      if (controls.signal.aborted) return
      stop()
      controls.abort()
      if(pointer && button.hasPointerCapture?.(pointer.id)) button.releasePointerCapture(pointer.id)
      pointer=null
      observer.disconnect()
      button.disabled=originalDisabled
      if (initialPressed===null) button.removeAttribute('aria-pressed')
      else button.setAttribute('aria-pressed',initialPressed)
      button.removeAttribute('data-cut')
      canvas.remove()
    }
  }
}
