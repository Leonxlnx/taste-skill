export const meta = {
  id:'vault-contact', title:'Vault contact', kind:'component',
  tags:['contact sheet','panorama','cylinder','portfolio'],
  use:'Explore a photographic archive from inside a continuous curved wall.',
  interaction:'Pan by dragging or using the arrows. Tap a frame to center it. Tap the center again or press Enter to change the field of view.',
  ratio:1.78,
  defaults:{
    paper:'#080807',ink:'#ecece8',accent:'#ffffff',font:'DM Sans, sans-serif',duration:4100,overview:false,
    alts: Array.from({length:31}, (_,i) => 'Photograph '+(i+1)+' of 31'),
    images:[
      '@fashion/4','@fashion/9','@city/9','@garden/0','@prints/10',
      '@motion/6','@fashion/3','@studio/6','@motion/2','@city/2',
      '@prints/2','@fashion/0','@motion/7','@studio/8','@fashion/8',
      '@art/0','@people/3','@motion/1','@studio/9','@prints/7',
      '@fashion/2','@studio/4','@people/7','@city/7','@prints/4',
      '@motion/9','@fashion/6','@art/2','@studio/2','@prints/1','@motion/3'
    ]
  }
}

export function mount(root,p,api) {
  api.css(`
    .vault{display:block;width:100%;height:100%;cursor:grab;background:var(--paper);
      user-select:none;touch-action:pan-y;outline:0}
    .vault:active{cursor:grabbing}
    .vault:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
    .reading{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  `)
  const wall=api.el('canvas',{class:'vault',tabindex:0,role:'region',
    'aria-roledescription':'image gallery','aria-label':'Curved contact sheet. Use arrows to move and Enter to change scale.'},root)
  const voice=api.el('span',{class:'reading','aria-live':'polite'},root)
  const ctx=wall.getContext('2d')
  const images=p.images||[], n=images.length
  if (!ctx || !n) return {seek(){},play(){}}

  const mod=(a,b)=>((a%b)+b)%b
  const stride=n>23?7:n>15?6:n>10?4:n>5?3:n===5?2:1
  const index=(x,y)=>mod(x+stride*y,n)
  const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
  const cache=new Map()
  const initial=p.overview?0.62:1
  let w=0,h=0,f=0,base=0,dpr=1,cx=0,cy=0,zoom=initial,step=0,rise=0,drag=null,goal=null,refresh=null
  const style=getComputedStyle(root)
  const ink=style.color
  const paper=style.backgroundColor
  function pixelSource(id) {
    if (cache.has(id)) return cache.get(id)
    const img=api.el('img',{decoding:'async',alt:''})
    cache.set(id,img)
    api.on(img,'load',()=>{
      if (!refresh) refresh=api.frame(()=>{
        refresh()
        refresh=null
        draw(cx,cy,zoom)
      })
    },{once:true})
    img.src=images[id]
    return img
  }
  // A point at longitude u lands at f*tan(u). The vertical scale
  // follows the same projection, so each horizontal seam is a curve.
  const sec=x=>Math.sqrt(1+x*x/(f*f))
  function tile(x,y,id) {
    const tw=step*0.989, th=rise-step*0.011
    const a=(x-tw/2)/f, b=(x+tw/2)/f
    const bound=Math.atan((w/2+2)/f)
    if (a>=bound || b<=-bound || Math.abs(y)-th/2>h/2+2) return
    const left=f*Math.tan(Math.max(-bound-0.03,a)), right=f*Math.tan(Math.min(bound+0.03,b))
    const top=y-th/2,bottom=y+th/2
    const r=Math.min(tw*0.03,(right-left)/3,th/4)
    const strips=clamp(Math.ceil((right-left)/10),6,48)
    const dx=(right-left)/strips
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(left,top*sec(left)+r)
    ctx.quadraticCurveTo(left,top*sec(left),left+r,top*sec(left+r))
    for(let i=1;i<strips;i++) {
      const u=left+r+(right-left-r*2)*i/strips
      ctx.lineTo(u,top*sec(u))
    }
    ctx.lineTo(right-r,top*sec(right-r))
    ctx.quadraticCurveTo(right,top*sec(right),right,top*sec(right)+r)
    ctx.lineTo(right,bottom*sec(right)-r)
    ctx.quadraticCurveTo(right,bottom*sec(right),right-r,bottom*sec(right-r))
    for(let i=strips-1;i>0;i--) {
      const u=left+r+(right-left-r*2)*i/strips
      ctx.lineTo(u,bottom*sec(u))
    }
    ctx.lineTo(left+r,bottom*sec(left+r))
    ctx.quadraticCurveTo(left,bottom*sec(left),left,bottom*sec(left)-r)
    ctx.closePath()
    ctx.clip()
    const img=pixelSource(id)
    if (img.complete && img.naturalWidth) {
      const iw=img.naturalWidth,ih=img.naturalHeight
      const cover=Math.max(tw/iw,th/ih)*1.028
      const sw=tw/cover, sh=th/cover
      const pad=Math.min(0.65/dpr,dx*0.12)
      for (let i=0;i<strips;i++) {
        const x0=left+dx*i, xm=x0+dx*0.5
        const scale=sec(xm), shear=y*xm/(f*f*scale)
        const u=f*Math.atan((x0-pad)/f), v=f*Math.atan((x0+dx+pad)/f)
        const sx=clamp((iw-sw)/2+(u-x+tw/2)/cover,0,iw-1)
        const sample=Math.min(iw-sx,(v-u)/cover)
        ctx.setTransform(dpr,dpr*shear,0,dpr,dpr*(w/2+xm),dpr*(h/2+y*scale))
        ctx.drawImage(img,sx,(ih-sh)/2,sample,sh,-dx/2-pad,-th*scale*0.513,dx+2*pad,th*scale*1.026)
      }
      ctx.setTransform(dpr,0,0,dpr,dpr*w/2,dpr*h/2)
      ctx.fillStyle=paper
      ctx.globalAlpha=Math.min(0.46,0.12*Math.abs(x/step)+0.19*Math.abs(y/rise))
    } else {
      ctx.fillStyle=ink
      ctx.globalAlpha=0.07
    }
    ctx.fillRect(-w/2,-h/2,w,h)
    ctx.restore()
  }
  function draw(x,y,z) {
    cx=x
    cy=y
    zoom=z
    if (!w || !h) return
    step=base*z
    rise=step*1.075
    ctx.setTransform(dpr,0,0,dpr,dpr*w/2,dpr*h/2)
    ctx.clearRect(-w/2-1,-h/2-1,w+2,h+2)
    const cols=Math.min(8,Math.ceil(f*Math.atan(w/2/f)/step+0.5))
    const rows=Math.min(9,Math.ceil(h/2/rise+0.5))
    for (let j=Math.round(y)-rows;j<=Math.round(y)+rows;j++) {
      for (let i=Math.round(x)-cols;i<=Math.round(x)+cols;i++) {
        tile((i-x)*step,(j-y)*rise,index(i,j))
      }
    }
  }
  api.resize((width,height)=>{
    w=Math.max(1,width)
    h=Math.max(1,height)
    dpr=Math.min(globalThis.devicePixelRatio || 1,2,Math.sqrt(2_900_000/(w*h)))
    wall.width=Math.ceil(w*dpr)
    wall.height=Math.ceil(h*dpr)
    base=Math.max(Math.min(w*0.345,h*0.63),Math.min(w*0.62,h*0.42),h*0.105,w*0.103)
    f=w*0.625
    draw(cx,cy,zoom)
  })
  function announce() {
    const id=index(Math.round(cx),Math.round(cy))
    const alt = String(p.alts?.[id] ?? '').trim()
    voice.textContent = alt && (n === meta.defaults.images.length || alt !== meta.defaults.alts[id])
      ? alt : `Photograph ${id+1} of ${n}`
    root.dispatchEvent(new CustomEvent('contactchange',{bubbles:true,composed:true,
      detail:{index:id,open:zoom>0.8}}))
  }
  queueMicrotask(()=>{if (!api.signal.aborted) announce()})
  function glide(x,y,z,vx=0,vy=0) {
    const x0=cx, y0=cy, z0=zoom
    const ms=clamp(390+Math.hypot(x-x0,y-y0)*115+Math.abs(z-z0)*500,380,970)
    goal={x,y,z}
    api.tween(ms,t=>{
      const a=t*t*(3-2*t), b=t*(1-t)*(1-t)*ms
      draw(x0+(x-x0)*a+vx*b,y0+(y-y0)*a+vy*b,z0+(z-z0)*a)
      if(t===1){goal=null;announce()}
    })
  }
  function cameraPoint(e) {
    const rect=wall.getBoundingClientRect()
    const x=(e.clientX-rect.left)*w/rect.width-w/2
    const y=(e.clientY-rect.top)*h/rect.height-h/2
    return [Math.atan(x/f)*f/step,y/(sec(x)*rise)]
  }
  api.on(root,'contactselect',e=>{
    const request=e.detail || {}
    drag=null
    let best=Infinity, x=Math.round(cx), y=Math.round(cy)
    if (Number.isInteger(request.index)) {
      // Pick the closest appearance of this photograph on the infinite wall.
      for (let j=Math.round(cy)-Math.ceil(n/stride);j<=Math.round(cy)+Math.ceil(n/stride);j++) {
        const col=request.index-j*stride
        const i=col+n*Math.round((cx-col)/n)
        const cost=(i-cx)**2+1.15*(j-cy)**2
        if (cost<best) {best=cost; x=i; y=j}
      }
    }
    glide(x,y,request.open===false?0.62:1)
  })
  api.on(wall,'pointerdown',e=>{
    if (!e.isPrimary || e.button!==0 || drag) return
    api.stop()
    goal=null
    const [u,v]=cameraPoint(e)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,u:cx+u,v:cy+v,vx:0,vy:0,time:e.timeStamp,moved:false}
    wall.setPointerCapture(e.pointerId)
  })
  api.on(wall,'pointermove',e=>{
    if (e.pointerId!==drag?.id) return
    if(!drag.moved && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4) return
    drag.moved=true
    const [u,v]=cameraPoint(e)
    const x=drag.u-u, y=drag.v-v
    const dt=Math.max(1,e.timeStamp-drag.time), k=1-Math.exp(-dt/45)
    drag.vx+=((x-cx)/dt-drag.vx)*k
    drag.vy+=((y-cy)/dt-drag.vy)*k
    drag.time=e.timeStamp
    draw(x,y,zoom)
  })
  function release(e) {
    if (e.pointerId!==drag?.id) return
    const d=drag
    drag=null
    const up=e.type==='pointerup'
    if (up && !d.moved) {
      const x=Math.round(d.u), y=Math.round(d.v)
      const centered=Math.hypot(x-cx,y-cy)<0.12
      return glide(x,y,centered&&zoom>0.8 ? 0.62:1)
    }
    const k=up&&!api.reduced?Math.exp(-(e.timeStamp-d.time)/75):0
    const vx=clamp(d.vx*k,-0.018,0.018), vy=clamp(d.vy*k,-0.013,0.013)
    glide(Math.round(cx+vx*183),Math.round(cy+vy*183),zoom<0.81?0.62:1,vx,vy)
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) api.on(wall,type,release)
  api.on(wall,'keydown',e=>{
    if (drag || e.ctrlKey || e.metaKey || e.altKey) return
    let {x,y,z}=goal||{x:Math.round(cx),y:Math.round(cy),z:zoom}
    switch(e.key) {
      case 'ArrowRight': x++; break
      case 'ArrowLeft': x--; break
      case 'ArrowDown': y++; break
      case 'ArrowUp': y--; break
      case 'Home': x=0; y=0; break
      case 'Enter': case ' ': z=z>0.8?0.62:1; break
      default: return
    }
    e.preventDefault()
    glide(x,y,z)
  })
  function seek(t) {
    drag=null
    goal=null
    const a=t*t*(3-2*t)
    draw(3*a,a*a*(3-2*a),initial+(1-initial)*a-(initial-0.62)*Math.sin(t*Math.PI)**2)
    if (t===0 || t===1) announce()
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
