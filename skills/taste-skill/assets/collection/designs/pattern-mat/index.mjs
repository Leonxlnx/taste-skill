export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const canvas = doc.createElement('canvas')
  canvas.className = 'pattern-mat'
  canvas.setAttribute('aria-hidden', 'true')
  root.appendChild(canvas)
  const ctx = canvas.getContext('2d')
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const lifetime = new win.AbortController()
  const listen = (target, type, fn) => target.addEventListener(type, fn, {signal: lifetime.signal})
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
  const number = (x, initial, a, b) => Number.isFinite(x) ? clamp(x, a, b) : initial
  const color = (value, fallback) => typeof value === 'string' && win.CSS.supports('color', value) ? value : fallback
  const seed = Math.floor(number(options.seed, 2105, 0, 4294967295))
  const speed = number(options.speed, 0, 0, 4)
  const scale = number(options.scale, 1, 0.28, 3.8)
  const grain = number(options.grain, 0.48, 0, 1)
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

  function paperGrain() {
    const tile = doc.createElement('canvas')
    tile.width = tile.height = 383
    const g = tile.getContext('2d')
    const pixels = g.createImageData(383, 383)
    const random = sequence(seed ^ 0x2cabf95)
    for (let i=0; i<pixels.data.length; i+=4) {
      const n = (random()+random()+random()) * 84.9
      pixels.data[i] = pixels.data[i+1] = pixels.data[i+2] = n
      pixels.data[i+3] = 255
    }
    g.putImageData(pixels, 0, 0)
    return ctx.createPattern(tile, 'repeat')
  }
  const texture = grain ? paperGrain() : null
  function finish(strength) {
    if (!texture) return
    ctx.save()
    ctx.setTransform(1,0,0,1,0,0)
    ctx.globalAlpha = grain * strength
    ctx.fillStyle = texture
    ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.restore()
  }

  const paper = color(options.paper, '#e8e5df')
  const ink = color(options.ink, '#a0a9aa')
  const rotation = number(options.angle, -11, -360, 360) * tau / 360
  const strength = number(options.contrast, .7, 0, 1)
  const inset = number(options.inset, .092, 0, .45)
  const repeat = options.repeat !== false
  const tile = doc.createElement('canvas')
  const g = tile.getContext('2d',{willReadFrequently:true})
  let print, media, pattern, painted = false

  function picture(value) {
    if (!value || typeof value!=='string') return null
    let path
    if (/^data:image\/(?:png|jpeg|webp|avif);base64,[A-Za-z0-9+/]+=*$/.test(value)) path=value
    else {
      try {
        const url = new URL(value,doc.baseURI)
        if (url.username || url.password || url.origin!==win.location.origin) return null
        if (!['http:','https:','file:','blob:'].includes(url.protocol)) return null
        path=url.href
      } catch { return null }
    }
    const image=doc.createElement('img')
    listen(image,'load',()=>{
      if (!alive) return
      if (image===print) { painted=false; layout() }
      invalidate()
    })
    listen(image,'error',()=>{
      if (alive && image===print) { print=null; painted=false; layout(); invalidate() }
    })
    image.src=path
    return image
  }
  print=picture(options.image)
  media=picture(options.media)

  // The print is cut in one plate. Draw the branches first and remove
  // veins and folds from the silhouettes before adding paper texture.
  function makeBlock() {
    let randSource=sequence(seed)
    const rand=()=>randSource()
    const between=(a,b)=>a+(b-a)*rand()
    function blade(x,y,angle,length,broad,curve) {
      g.save()
      g.translate(x,y)
      g.rotate(angle)
      g.scale(length,broad)
      g.beginPath()
      g.moveTo(0,0)
      g.bezierCurveTo(.074,-.414,.335,-.591+curve,.544,curve-.377)
      g.bezierCurveTo(.731,curve-.183,.79,curve-.094,1,curve)
      g.bezierCurveTo(.865,curve+.113,.783,curve+.352,.59,curve+.405)
      g.bezierCurveTo(.276,curve+.514,.167,.43,0,0)
      g.fill()
      g.globalCompositeOperation='destination-out'
      g.beginPath()
      g.moveTo(.012,-.037)
      g.bezierCurveTo(.263,curve+.023,.46,curve-.029,.898,curve)
      g.bezierCurveTo(.546,curve-.001,.233,curve+.093,.014,.032)
      g.fill()
      const cuts=3+Math.floor(rand()*3)
      for (let i=0;i<cuts;i++) {
        const a=between(.17,.58)
        const dir=i%2?1:-1
        g.beginPath()
        g.moveTo(a,curve)
        g.quadraticCurveTo(a+.092,curve+dir*.023,a+.212,curve+dir*.258)
        g.quadraticCurveTo(a+.071,curve+dir*.044,a-.033,curve)
        g.fill()
      }
      g.restore()
    }

    function bloom(x,y,rad,angle,count) {
      g.save()
      g.translate(x,y)
      g.rotate(angle)
      g.scale(rad,rad*between(.78,1.02))
      for (let i=0;i<count;i++) {
        g.save()
        g.rotate(i*tau/count+between(-.14,.11))
        g.scale(between(.683,1.163),between(.614,1.04)*6/count)
        const curl=between(-.24,.27)
        const a=between(.79,.941)
        g.beginPath()
        g.moveTo(-.04,-.084)
        g.bezierCurveTo(.213,-.292,.395,-.532,.713,-.493)
        g.quadraticCurveTo(.904,-.455,.956,-.25)
        g.lineTo(a,-.117)
        g.quadraticCurveTo(1.05,-.288,1.026,.092)
        g.bezierCurveTo(.98,.523,.64,.423+curl,.498,.354+curl)
        g.quadraticCurveTo(.157,.17,.029,.127)
        g.fill()
        g.globalCompositeOperation='destination-out'
        const cuts=2+Math.floor(rand()*3)
        for (let j=0;j<cuts;j++) {
          const rise=between(-.38,.331)
          const length=between(.47,.86)
          g.beginPath()
          g.moveTo(.074,rise*.14)
          g.quadraticCurveTo(.334,rise*.29,length,rise)
          g.quadraticCurveTo(.327,rise*.296+.064,.068,rise*.12+.041)
          g.fill()
        }
        g.restore()
      }
      g.globalCompositeOperation='destination-out'
      g.beginPath()
      g.ellipse(0,0,.226,.237,0,0,tau)
      g.fill()
      g.globalCompositeOperation='source-over'
      for (let i=0;i<14;i++) {
        const a=i*tau/14
        const r=between(.088,.183)
        g.beginPath()
        g.ellipse(r*Math.cos(a),r*Math.sin(a),between(.016,.043),.02,a,0,tau)
        g.fill()
      }
      g.restore()
    }
    function cutting(x,y,r,turn,size) {
      g.save()
      g.translate(x,y)
      g.rotate(turn)
      g.scale(size,size)
      g.beginPath()
      g.moveTo(-164,342)
      g.bezierCurveTo(-61,289,83,242,-6,1)
      g.lineTo(7,-2)
      g.bezierCurveTo(99,228,-15,301,-148,361)
      g.fill()
      blade(8,208,2.966,212,105,.25)
      blade(-71,306,-2.62,175,88,-.042)
      blade(-82,306,.504,229,93,-.33)
      blade(16,190,.038,246,117,-.31)
      blade(16,189,-.512,195,77,-.32)
      blade(-128,342,1.523,179,73,.347)
      bloom(0,0,r,between(-.52,.62),6+Math.floor(rand()*3))
      g.restore()
    }
    const list=[
      [153,141,151,-.252,1.039],
      [731,156,185,.901,1.047],
      [144,646,161,-.473,.921],
      [617,661,177,-.947,1.059]
    ]
    g.fillStyle='#111'
    for(const item of list) {
      const start=seed ^ Math.imul(item[0],104729)
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
        const tx=1000*i,ty=1000*j
        if(item[0]+tx < -542 || item[0]+tx>1542 || item[1]+ty < -542 || item[1]+ty>1542)continue
        randSource=sequence(start)
        g.save()
        g.translate(tx,ty)
        cutting(...item)
        g.restore()
      }
    }
  }

  function layout() {
    if (painted || print && !print.complete && !print.naturalWidth) return
    const supplied = Boolean(print?.naturalWidth)
    const aspect = supplied ? clamp(print.naturalWidth/print.naturalHeight,.2,5) : 1
    const tw = tile.width = Math.round(1012*Math.min(1,aspect))
    const th = tile.height = Math.round(1012*Math.min(1,1/aspect))
    if (supplied) g.drawImage(print,0,0,tw,th)
    else {
      g.save()
      g.scale(tw/1000,th/1000)
      makeBlock()
      g.restore()
    }

    const source=g.getImageData(0,0,tw,th).data
    const plate=g.createImageData(tw,th)
    const random=sequence(seed ^ 29117)
    const fibers=new Float32Array(tw)
    for (let x=0;x<tw;x++) fibers[x]=(random()-.5)*.8
    let k=0
    for(let y=0;y<th;y++) {
      const row=(random()-.5)*.11
      for(let x=0;x<tw;x++,k+=4) {
        // Small variations in edge position and absorption give a soft,
        // uneven impression. The source image supplies luminance only.
        const offset=supplied ? 0 : (random()-.5)*2.09
        const u=(x+tw+Math.round(offset+row*2.7))%tw
        const v=(y+th+Math.round(offset+fibers[x]))%th
        const i=4*(u+v*tw)
        const luminosity=supplied ? 1-(.24*source[i]+.67*source[i+1]+.09*source[i+2])/255 : 1
        const pressure=.925 + grain*(row+random()*.23-.088)
        plate.data[k+3]=source[i+3]*luminosity*pressure
      }
    }
    g.putImageData(plate,0,0)
    g.globalCompositeOperation='source-in'
    g.fillStyle=ink
    g.fillRect(0,0,tw,th)
    g.globalCompositeOperation='source-over'
    pattern=ctx.createPattern(tile,'repeat')
    painted=true
  }

  function paint(t) {
    ctx.fillStyle=paper
    ctx.fillRect(0,0,w,h)
    if (!painted) return
    ctx.save()
    const a=rotation+.021*Math.sin(t*.26)
    const c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a))
    const width=w*c+h*s,height=h*c+w*s
    const fill=Math.max(width/tile.width,height/tile.height)
    const factor=repeat ? scale * Math.min(Math.max(w,h)*.965,Math.min(w,h)*1.353)/Math.max(tile.width,tile.height) : fill*scale
    ctx.translate(w*.5,h*.5)
    ctx.rotate(a)
    ctx.scale(factor,factor)
    ctx.globalAlpha=strength
    if (repeat) {
      ctx.translate(-tile.width*.5+Math.sin(.19*t)*.073*tile.width,-tile.height*.5+Math.sin(.15*t)*.07*tile.height)
      ctx.fillStyle=pattern
      const px=width/factor+tile.width, py=height/factor+tile.height
      ctx.fillRect(-px,-py,2*px,2*py)
    } else ctx.drawImage(tile,-tile.width*.5,-tile.height*.5)
    ctx.restore()
    finish(.21)
    if (media?.naturalWidth) {
      const ratio=Math.min(w*(1-inset*2)/media.naturalWidth,h*(1-inset*2)/media.naturalHeight)
      const mw=ratio*media.naturalWidth,mh=ratio*media.naturalHeight
      const x=(w-mw)*.5, y=(h-mh)*.5
      ctx.save()
      ctx.shadowColor='rgba(25,23,21,.21)'
      ctx.shadowBlur=Math.min(mw,mh)*dpr*.043
      ctx.shadowOffsetY=Math.min(mw,mh)*dpr*.019
      ctx.drawImage(media,x,y,mw,mh)
      ctx.restore()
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
