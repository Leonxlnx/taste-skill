export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const canvas = doc.createElement('canvas')
  canvas.className = 'prism-assemblies'
  canvas.setAttribute('aria-hidden', 'true')
  root.appendChild(canvas)
  const ctx = canvas.getContext('2d')
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const lifetime = new win.AbortController()
  const listen = (target, type, fn) => target.addEventListener(type, fn, {signal: lifetime.signal})
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
  const number = (x, initial, a, b) => Number.isFinite(x) ? clamp(x, a, b) : initial
  const color = (value, fallback) => typeof value === 'string' && win.CSS.supports('color', value) ? value : fallback
  const seed = Math.floor(number(options.seed, 263, 0, 4294967295))
  const speed = number(options.speed, 0, 0, 4)
  const scale = number(options.scale, 1, 0.45, 1.56)
  const grain = number(options.grain, 0.175, 0, 1)
  const tau = 2 * Math.PI
  function sequence(start) {
    let n = start >>> 0
    return () => {
      n = (Math.imul(n, 1664525) + 1013904223) >>> 0
      return n / 4294967296
    }
  }
  let w = 0, h = 0, dpr = 1, elapsed = 0, last = 0, frame = 0
  let alive = true, visible = true

  function makePalette(choices, fallback) {
    const swatch = doc.createElement('canvas')
    swatch.width = fallback.length
    swatch.height = 1
    const brush = swatch.getContext('2d')
    fallback.forEach((v, i) => {
      brush.fillStyle = color(choices?.[i], v)
      brush.fillRect(i, 0, 1, 1)
    })
    const values = brush.getImageData(0, 0, fallback.length, 1).data
    return fallback.map((_, i) => Array.from(values.subarray(4*i,4*i+3)))
  }

  const selection = ['crystal','bars','orb'].includes(options.piece) ? options.piece : 'series'
  const palette = makePalette(options.colors, ['#ff4d6f','#ffc449','#5ad949','#00cddb','#604dff','#ef3fcb'])
  const white = makePalette([options.material], ['#fafafa'])[0]
  const background = color(options.background, '#ffffff')
  const spacing = number(options.spacing, 1, .73, 1.24)
  const tilt = number(options.tilt, 0, -25, 25) * Math.PI / 180
  const dispersion = number(options.dispersion, 1, .32, 1.64)
  const clarity=number(options.gloss,.9,0,1.4)
  const hueShift=number(options.hueShift,0,-360,360)/360
  const spread=number(options.separation,1,.48,2.1)
  const relief=number(options.relief,1,0,2.2)
  const facets=Math.round(number(options.facets,4,3,10))
  const satellites=Math.round(number(options.satellites,3,0,6))
  const rings=Math.round(number(options.rings,2,0,8))
  const orbitAngle=number(options.orbitAngle,46,2,88)*Math.PI/180
  const elevationAngle=number(options.elevation,35.264,12,65)*Math.PI/180
  const pattern=String(options.pattern || '93/75').replace(/[^0-9.\/]/g,'').split('/').filter(Boolean).slice(0,7).map(r=>r.slice(0,7))
  const random = sequence(seed)
  const variation = (random()-.5)*.11
  const phase = random()*tau
  const spectral = Array.from({length:1024}, (_,i) => {
    const x = i * 6 / 1024, k = Math.floor(x), t = x-k
    const u = t*t*(3-2*t)
    return palette[k].map((c,j)=>c + (palette[(k+1)%6][j]-c)*u)
  })
  const rgb = (r,g,b) => (255<<24) | (clamp(b,0,255)<<16) | (clamp(g,0,255)<<8) | clamp(r,0,255)
  const pearl = (light,warmth=0) => rgb(white[0]*light+warmth,white[1]*light,white[2]*light-warmth)
  const prism = (hue,value,reflection=0) => {
    const c = spectral[(Math.floor((hue+hueShift+variation)*1024)&1023)]
    reflection*=clarity
    return rgb(c[0]*value+reflection,c[1]*value+reflection,c[2]*value+reflection)
  }
  const surface = doc.createElement('canvas')
  const g = surface.getContext('2d')
  let N, frameData, pixels, depth, unit, centers

  listen(reduced,'change',()=> { if (w && h) layout() })
  function layout() {
    const wide = w/h >= 1.36
    const tall = w/h < .74
    if (selection !== 'series') {
      unit = Math.min(w,h)*.989
      centers = [[selection,.5,.5]]
    } else if (wide) {
      const spread = .328*spacing
      unit = Math.min(w*.337, h*.94)
      centers = [['crystal',.5-spread,.5],['bars',.5,.5],['orb',.5+spread,.5]]
    } else if (tall) {
      const spread = .326*spacing
      unit = Math.min(w*.982, h*.338)
      centers = [['crystal',.49,.5-spread],['bars',.51,.5],['orb',.49,.5+spread]]
    } else {
      unit = Math.min(w*.51,h*.509)
      const spread = .215*spacing
      centers = [['crystal',.5-spread,.5-spread],['bars',.5+spread,.5-spread],['orb',.5,.5+spread]]
    }
    unit *= scale
    const moving = speed>0 && !reduced.matches
    N = moving ? clamp(Math.ceil(unit*dpr),96,525) : clamp(Math.ceil(unit*dpr*1.58),96,1472)
    surface.width = surface.height = N
    frameData = g.createImageData(N,N)
    pixels = new Uint32Array(frameData.data.buffer)
    depth = new Float32Array(N*N)
  }

  // Orthographic projection with camera-space depth retained for each sample.
  function camera(angle, elevation, cx=.5, cy=.5, size=1) {
    const a=Math.cos(angle), b=Math.sin(angle)
    const c=Math.cos(elevation), d=Math.sin(elevation)
    return (x,y,z) => {
      const away = b*x-a*y
      return [cx+size*(a*x+b*y),cy+size*(d*away-c*z),size*(c*away+d*z)]
    }
  }
  function blend(a,b,t) { return a.map((v,k)=>v+(b[k]-v)*t) }
  function plane(corners, shader, uv = [[0,0],[1,0],[1,1],[0,1]]) {
    // A convex projected facet only needs two edge intersections per scanline.
    const vs=corners.map(([x,y,z],i)=>[x*N-.5,y*N-.5,z,uv[i][0],uv[i][1]])
    const y0=Math.max(0,Math.ceil(Math.min(...vs.map(p=>p[1]))))
    const y1=Math.min(N,Math.ceil(Math.max(...vs.map(p=>p[1]))))
    for (let y=y0; y<y1; y++) {
      let l=null, r=null
      for (let i=0; i<vs.length; i++) {
        const a=vs[i], b=vs[(i+1)%vs.length]
        if ((a[1]>y)===(b[1]>y)) continue
        const p=blend(a,b,(y-a[1])/(b[1]-a[1]))
        if (l===null) l=p
        else if (p[0] < l[0]) { r=l; l=p }
        else r=p
      }
      if (!r || r[0]-l[0] < .00001) continue
      const inv = 1/(r[0]-l[0])
      const dx=Math.max(0,Math.ceil(l[0])), end=Math.min(N,Math.ceil(r[0]))
      const dz=(r[2]-l[2])*inv, du=(r[3]-l[3])*inv, dv=(r[4]-l[4])*inv
      let z=l[2]+(dx-l[0])*dz, u=l[3]+(dx-l[0])*du, v=l[4]+(dx-l[0])*dv
      for(let x=dx,k=y*N+dx;x<end;x++,k++,z+=dz,u+=du,v+=dv) {
        if (z<depth[k]) continue
        depth[k]=z
        pixels[k]=shader(u,v)
      }
    }
  }

  function shadow(x,y,rx,ry,strength,shade='#2a2248') {
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(rx,ry)
    const paint = ctx.createRadialGradient(0,0,0,0,0,1)
    paint.addColorStop(0,shade)
    paint.addColorStop(1,'transparent')
    ctx.globalAlpha=strength
    ctx.fillStyle=paint
    ctx.fillRect(-1,-1,2,2)
    ctx.restore()
  }

  function highlight(u,v,thickness=.009) {
    return Math.max(0,1-Math.min(u,v,1-u,1-v)/thickness)
  }
  function gleam(t) { return 1/(1+t*t) }

  function crystal(t) {
    const turn = tilt*.31 + .073*Math.sin(t*.38 + phase)
    const elevation = elevationAngle*.78 + .036*Math.cos(t*.32)
    function jewel(cx,cy,width,spin,accent) {
      const view = camera(.63+turn, elevation, cx, cy, width)
      const count = accent ? facets : 4
      const ring = (r,z) => Array.from({length:count},(_,i) => {
        const a=i*tau/count + spin
        return view(Math.cos(a)*r,Math.sin(a)*r,z)
      })
      const top=ring(.24,.336), waist=ring(.48,.024)
      const lower=ring(.468,-.001), tip=view(0,0,-.585)
      const underside=ring(.459,.01)
      plane(top,(u,v)=>pearl(.944+.031*(1-v)+.021*u,-1),top.map(([x,y])=>[.5+(x-cx)*2,.5+(y-cy)*2]))
      for (let i=0;i<count;i++) {
        const j=(i+1)%count
        const face=count===4?i:Math.floor(4*((i+.5)/count))
        plane([top[i],top[j],waist[j],waist[i]],(u,v)=>{
          if (!accent) return pearl(.841+.135*(i===3?.24:.74)+.05*v+.054*u,-.9)
          const edge = highlight(u,v)
          const bend = .035*Math.sin((u+v)*3+t*.36)
          if (face===2) {
            const hue=.081+(count===4?0:i*.094) + dispersion*(.204*u - .201*v + bend)
            const light=.62+.33*u+.04*v
            return prism(hue, light, 28 + 32*gleam(5*(v-.5*u-.08)) + edge*65)
          }
          if (face===3) {
            const hue=.545+(count===4?0:-i*.054) + dispersion*(.232*v-.214*u+.048*Math.sin(v*4+u*2+t*.3))
            const light=.29+.75*u+.08*v
            return prism(hue,light, 16+47*gleam(6*(u+v-.91)) + edge*46)
          }
          return pearl(.862+.075*u+.07*v,-.7)
        })
        plane([waist[i],waist[j],underside[j],underside[i]],(u,v)=>pearl(.91+.074*u-.11*v))
        plane([lower[i],lower[j],tip],(u,v)=>{
          if (!accent) return pearl(.862+.073*Number(i===2)+.07*v+.019*u,-.84)
          if (face===3) {
            const nx=(u-.5*v)/Math.max(.00001,1-v)
            const hue=.79 + dispersion*(-.288*nx+.09*Math.sin(v*4+.7)+.018*Math.cos(t))
            return prism(hue,(.97-.76*v)*(.81+.24*nx), 8+35*gleam(6*(nx-v-.11)))
          }
          const reflected = Math.max(0,1-v*8)
          return pearl(.805+.153*v+.093*u, 2.5*reflected)
        }, [[0,0],[1,0],[.5,1]])
      }
    }
    shadow(.506,.896,.349,.049,.153)
    const halo=[[.19,.727,.163],[.806,.156,.207],[.156,.188,.107],[.877,.683,.145],[.423,.089,.092],[.069,.482,.084]]
    for(let i=0;i<satellites;i++){
      const [x,y,size]=halo[i]
      jewel(.5+(x-.5)*Math.min(spread,1.08),.5+(y-.5)*Math.min(spread,1.08),size,.04+i*.33,false)
    }
    jewel(.489,.403+.012*Math.sin(.63*t),.783,.337,true)
  }

  function bars(t) {
    // Each occupied cell of a front elevation extrudes along the same depth axis.
    // 1–9 encode reach, dots are voids. Normalize after projecting all corners.
    const angle=Math.PI/4+tilt*.73+.035*Math.sin(.32*t)
    const elevation=elevationAngle+.017*Math.sin(.32*t+phase)
    const project=camera(angle, elevation,0,0,1)
    const radius=.5
    const pitch=1+.13*spread
    const rows=pattern.length,cols=Math.max(1,...pattern.map(s=>s.length))
    const pieces=[]
    const lengths=Math.max(2.42,Math.max(cols,rows)*.95)
    const hues=[.539,.967,.126,.711,.336,.851]
    for(let z=0;z<rows;z++)for(let x=0;x<cols;x++){
      const cell=Number(pattern[z][x])
      if(!cell)continue
      const px=(x-(cols-1)/2)*pitch,pz=((rows-1)/2-z)*pitch
      const y0=-(cell-1)/8*1.35*relief
      const y1=lengths+((x*13+z*7)%7)*.047
      const hue=hues[pieces.length%6]
      pieces.push([px,pz,y0,y1,hue,x,z])
    }
    if(!pieces.length)return
    let minX=1e6,maxX=-1e6,minY=1e6,maxY=-1e6
    for(const [x,z,start,end] of pieces)for(const y of [start-.15,end+.15])for(const a of [-radius,radius])for(const b of [-radius,radius]){
      const [u,v]=project(x+a,y,z+b)
      minX=Math.min(minX,u);maxX=Math.max(maxX,u);minY=Math.min(minY,v);maxY=Math.max(maxY,v)
    }
    const factor=Math.min(.91/(maxX-minX),.814/(maxY-minY))
    const view=camera(angle,elevation,.5-factor*(minX+maxX)/2,.48-factor*(minY+maxY)/2,factor)
    shadow(.467,.48+factor*(maxY-minY)/2-.022,.389,.072,.162)
    for(const [index, [x,z,start,end,hue,col,row]] of pieces.entries()) {
      const offset=.129*Math.sin(t*.52+index*.99)*relief
      const y0=start+offset, y1=end+offset
      function ring(y,r) {
        const b=r*.084
        return [[-r+b,r],[r-b,r],[r,r-b],[r,-r+b],[r-b,-r],[-r+b,-r],[-r,-r+b],[-r,r-b]]
          .map(([u,v])=>view(x+u,y,z+v))
      }
      const a=ring(y0,radius-.014), b=ring(y0+.017,radius)
      const c=ring(y0+.054,radius), d=ring(y1,radius)
      const coordinates = [[.042,0],[.958,0],[1,.042],[1,.958],[.958,1],[.042,1],[0,.958],[0,.042]]
      const cap=(u,v)=>{
        const ridge=highlight(u,v,.018)
        const wave=.104*Math.sin(2.6*u-1.6*v+index+t*.34)
        const chroma=hue + dispersion*(.16*(v-.5)+.193*(u-.5)+wave)
        const radiance = .84+.19*u-.16*v
        const gloss = 46*gleam(3.2*(u-.64*v-.18))+28*gleam(6*(v+.77*u-.67))
        return prism(chroma,radiance,gloss+ridge*66)
      }
      plane(a, cap, coordinates)
      for (let i=0;i<8;i++){
        const j=(i+1)%8
        plane([a[i],a[j],b[j],b[i]],(u,v)=>prism(hue+.069*u,.62,34+v*101))
        plane([b[i],b[j],c[j],c[i]],(u,v)=>prism(hue+.06*u,.449,151+v*12))
        plane([c[i],c[j],d[j],d[i]],(u,v)=>{
          const shadow=i===2&&Number(pattern[row]?.[col+1])>0||i===0&&Number(pattern[row-1]?.[col])>0
          const base=i===0 ? .973 : i===1 ? 1.027 : i===2 ? .806 : i===3 ? .732 : .93
          const occlusion=shadow ? .114*gleam(3.6*(v-.375))*(1-.33*u):0
          const bounce=.035*gleam(8*v)
          const edge=.036*highlight(u,v,.018)
          return pearl(base+(1-base)*.83*v + .023*u + edge - occlusion+bounce, -.72)
        })
      }
    }
  }
  function orb(t) {
    const cx=.5,cy=.46+.01*Math.sin(.63*t),radius=.239
    const p=(x,y)=>[x,y,-.92]
    const back=p(.5,.041), mid=p(.5,.532), a=p(.118,.235), b=p(.882,.235)
    const c=p(.118,.714), d=p(.882,.714), e=p(.5,.915)
    plane([a,back,mid,c],(u,v)=>pearl(1.015-.066*v-.027*u))
    plane([back,b,d,mid],(u,v)=>pearl(.952+.044*u-.086*v,-1))
    plane([mid,d,e,c],(u,v)=>{
      const x=(u-v)*3.2, y=(v+u-.932)*3.21
      const contact=.195*Math.exp(-.63*x*x-1.11*y*y)
      return pearl(.973+.032*(v+u)*.5-contact, .3)
    })
    const x0=Math.max(0,Math.floor((cx-radius)*N)),x1=Math.min(N,Math.ceil((cx+radius)*N))
    const y0=Math.max(0,Math.floor((cy-radius)*N)),y1=Math.min(N,Math.ceil((cy+radius)*N))
    const rotation=tilt*.52+.088*Math.sin(t*.43)
    const co=Math.cos(rotation),si=Math.sin(rotation)
    for(let y=y0; y<y1; y++) {
      for(let x=x0;x<x1;x++) {
        const px=((x+.5)/N-cx)/radius,py=((y+.5)/N-cy)/radius
        const len=px*px+py*py
        if (len>1) continue
        const z=Math.sqrt(1-len)
        const u=co*px-si*py, v=si*px+co*py
        const k=y*N+x
        const fresnel=(1-z)**3
        const hue=.055+dispersion*(.248*u-.262*v+.047*Math.sin(u*3.2-v*1.9+t*.3)-.162*Math.max(0,v)**1.55)
        const diffusion=clamp(.23+.677*z-.37*v+.085*u,.22,1)
        const key= Math.exp(-7*((u+.29)**2+(v+.52)**2))
        const reflection= 41*Math.exp(-8*(v-.15*u-.11)**2)+42*key+91*fresnel
        pixels[k]=prism(hue,diffusion,reflection)
        depth[k]=z*radius
      }
    }

    // Tilted wire hoops pass behind the glass on the far side.
    function wire(rad, pitch, roll, width) {
      const cs=Math.cos(roll),sn=Math.sin(roll)
      const steps=Math.ceil(N*rad*tau*1.92)
      const half=Math.max(.78,width*N)
      for (let i=0;i<steps;i++) {
        const angle=tau*i/steps, sin=Math.sin(angle)
        const u=rad*Math.cos(angle),v=rad*sin*Math.cos(pitch)
        const x=(cx+cs*u-sn*v)*N-.5,y=(cy+sn*u+cs*v)*N-.5
        const z=rad*sin*Math.sin(pitch)
        const light=.49+.32*Math.sin(angle*2+phase)
        const hue=.827+.183*Math.sin(angle+t*.22)
        for (let j=Math.ceil(y-half);j<=y+half;j++){
          for (let l=Math.ceil(x-half);l<=x+half;l++){
            if(l<0||j<0||l>=N||j>=N)continue
            const d=((l-x)**2+(j-y)**2)/(half*half)
            const k=j*N+l
            if(d>1||depth[k]>z)continue
            pixels[k]=prism(hue,.56, 58+84*light+26*d)
            depth[k]=z
          }
        }
      }
    }
    for(let i=0;i<rings;i++){
      const step=Math.min(.039*spread,.139/Math.max(1,rings-1))
      wire(.304+i*step,orbitAngle-.013*i,-.41-.05*i+tilt+.085*Math.cos(t*.3),i===0?.00218:.00148)
    }
  }
  function paint(t) {
    ctx.fillStyle=background
    ctx.fillRect(0,0,w,h)
    ctx.imageSmoothingQuality='high'
    const draw={bars,crystal,orb}
    for (const [part,x,y] of centers) {
      const left=x*w-unit*.5, top=y*h-unit*.5
      depth.fill(-Infinity)
      pixels.fill(0)
      ctx.save()
      ctx.translate(left,top)
      ctx.scale(unit,unit)
      draw[part](t)
      ctx.restore()
      if (grain>0) {
        let n=seed
        const bytes=frameData.data
        for (let i=0;i<pixels.length;i++) {
          if (pixels[i]===0) continue
          n=(Math.imul(n,1664525)+1013904223)>>>0
          const d=((n>>>24)-127.5)*.167*grain
          bytes[i*4]+=d
          bytes[i*4+1]+=d
          bytes[i*4+2]+=d
        }
      }
      g.putImageData(frameData,0,0)
      ctx.drawImage(surface,left,top,unit,unit)
    }
  }

  function render(now) {
    frame = 0
    if (!alive || !visible || doc.hidden || !w || !h) return
    const animate = speed > 0 && !reduced.matches
    if (animate && last && now - last < 55.00) { invalidate(); return }
    if (animate && last) elapsed += Math.min(.13, (now - last) / 1000) * speed
    last = animate ? now : 0
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    ctx.save()
    paint(elapsed)
    ctx.restore()
    if (animate) invalidate()
  }
  function invalidate() {
    if (alive && visible && w && h && !frame && !doc.hidden) frame = win.requestAnimationFrame(render)
  }
  function resize() {
    if (!alive) return
    const width = root.clientWidth
    const height = root.clientHeight
    if (!width || !height) { w = h = 0; return }
    const ratio = Math.min(win.devicePixelRatio || 1, 2.5, Math.sqrt(3400000 / (width * height)))
    if (width === w && height === h && dpr === ratio) return
    w = width
    h = height
    dpr = ratio
    canvas.width = Math.max(1, Math.round(w * dpr))
    canvas.height = Math.max(1, Math.round(h * dpr))
    layout()
    invalidate()
  }
  function resume() { last = 0; invalidate() }
  listen(reduced, 'change', resume)
  listen(doc, 'visibilitychange', resume)
  const dimensions = new win.ResizeObserver(resize)
  const intersection = new win.IntersectionObserver(entries => {
    const next = entries[entries.length - 1].isIntersecting
    if (visible === next) return
    visible = next
    resume()
  })
  dimensions.observe(root)
  intersection.observe(root)
  resize()

  return () => {
    if (!alive) return
    alive = false
    dimensions.disconnect()
    intersection.disconnect()
    lifetime.abort()
    win.cancelAnimationFrame(frame)
    canvas.remove()
  }
}
