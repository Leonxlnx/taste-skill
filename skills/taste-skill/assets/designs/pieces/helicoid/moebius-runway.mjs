export const meta={
  id:'moebius-runway',title:'Möbius runway',kind:'component',ratio:1.75,
  tags:['gallery','carousel','Möbius strip','geometry','fashion','ribbon'],
  use:'Thread a fashion edit through both sides of a single twisting loop.',
  interaction:'Pull sideways to feed the loop. Tap a photograph to bring it to the crossing or use the arrow keys.',
  defaults:{paper:'#e6e5e3',ink:'#282726',accent:'#ff2639',duration:2650,
    images:[0,1,7,3,2,4,9,5,8,6].map(i=>'@fashion/'+i)}
}

export function mount(root,p,api){
  const hits=[]
  function run(c,width,height,x,v,photo){
    hits.length=0
    const vertical=height>width*1.17
    const w=vertical?height:width,h=Math.min(vertical?width:height,w*.91)
    const n=p.images.length, count=n>=8&&n<14?n:10, pitch=2*Math.PI/count
    const bank=v*.108
    function track(a,b){
      const depth=Math.cos(a)
      const scale=1/(1.201-.325*depth-.14*b*Math.sin(a*.5))
      const X=(.435*Math.sin(a)+.21*b*Math.sin(a*.5))*scale
      const Y=(.314*Math.sin(2*a)*(.87-.46*depth)+.431*b*Math.cos(a*.5))*scale+.042*(.3-depth)
      return vertical?[width/2-(Y+bank*X)*h,height/2+X*w]:[width/2+X*w,height/2+(Y+bank*X)*h]
    }
    const slide=[]
    const start=Math.ceil(x-count/2)
    for(let i=start;i<start+count;i++){
      const a=(i-x)*pitch
      slide.push({i,a,d:Math.cos(a)})
    }
    slide.sort((a,b)=>a.d-b.d)
    if(!vertical){
      c.save()
      c.translate(width/2,height/2+.418*h)
      c.scale(w*.38,h*.052)
      const penumbra=c.createRadialGradient(0,0,0,0,0,1)
      penumbra.addColorStop(0,'rgba(40,25,26,.17)')
      penumbra.addColorStop(1,'rgba(40,25,26,0)')
      c.fillStyle=penumbra
      c.fillRect(-1,-1,2,2)
      c.restore()
    }
    for(const {i,a,d} of slide){
      const point=(u,t)=>vertical?track(a+(t-.5)*pitch*.955,.5-u):track(a+(u-.5)*pitch*.955,t-.5)
      const top=point(.17,.03),bottom=point(.67,.97)
      const varnish=c.createLinearGradient(...top,...bottom)
      const dim=(1-d)*.27,light=.045+.105*Math.abs(Math.sin(a))
      varnish.addColorStop(0,'rgba(4,3,7,'+Math.max(0,dim-.05)+')')
      varnish.addColorStop(.33,'rgba(252,252,255,'+light+')')
      varnish.addColorStop(.65,'rgba(17,11,15,'+dim+')')
      varnish.addColorStop(1,'rgba(7,4,8,'+(dim+.09)+')')
      const ar=Math.min(1.43,Math.max(.66,w/h*pitch*.96))
      const compact=h<400||d<-.15
      const strips=compact?7:9,bands=compact?3:4
      const path=mesh(c,photo(i),vertical?1/ar:ar,point,vertical?bands:strips,vertical?strips:bands,varnish,p.ink)
      c.save()
      c.globalAlpha=.44
      c.strokeStyle='white'
      c.lineWidth=.68
      c.stroke(path)
      c.restore()
      if(d>.15)fringe(c,path,v,h,p.accent)
      hits.push([c,path,i])
    }
  }
  return surface(root,p,api,run,selectPath(hits),4,.277)
}

// Texture a bent sheet with source-space triangles. The full outline trims the overlap.
function mesh(c,im,aspect,point,cols,rows,shade,base){
  const grid=Array.from({length:rows+1},(_,j)=>Array.from({length:cols+1},(_,i)=>point(i/cols,j/rows)))
  const outline=new Path2D()
  const edge=(u,v)=>outline.lineTo(...grid[v][u])
  for(let i=0;i<cols;i++)edge(i,0)
  for(let j=0;j<rows;j++)edge(cols,j)
  for(let i=cols;i>0;i--)edge(i,rows)
  for(let j=rows;j>0;j--)edge(0,j)
  outline.closePath()
  c.save()
  c.clip(outline)
  if(im?.naturalWidth){
    const sw=Math.min(im.naturalWidth,im.naturalHeight*aspect)
    const sh=sw/aspect,cw=sw/cols,ch=sh/rows
    const sx=(im.naturalWidth-sw)/2,sy=(im.naturalHeight-sh)/2
    function triangle(a,b,d,x,y,sign){
      const ax=a[0],ay=a[1],bx=b[0]-ax,by=b[1]-ay,dx=d[0]-ax,dy=d[1]-ay
      const area=Math.abs(bx*dy-by*dx)
      if(area<.01)return
      const mx=ax+(bx+dx)/3,my=ay+(by+dy)/3
      const longest=Math.sqrt(Math.max(bx*bx+by*by,dx*dx+dy*dy,(bx-dx)**2+(by-dy)**2))
      const grow=Math.min(.42,2.52*longest/area)
      c.save()
      c.beginPath()
      for(const q of [a,b,d])c.lineTo(q[0]+(q[0]-mx)*grow,q[1]+(q[1]-my)*grow)
      c.closePath()
      c.clip()
      c.transform(bx*sign/cw,by*sign/cw,dx*sign/ch,dy*sign/ch,ax,ay)
      c.drawImage(im,-x,-y)
      c.restore()
    }
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const a=grid[j][i],b=grid[j][i+1],d=grid[j+1][i],e=grid[j+1][i+1]
      triangle(a,b,d,sx+cw*i,sy+ch*j,1)
      triangle(e,d,b,sx+cw*(i+1),sy+ch*(j+1),-1)
    }
  }else{
    c.fillStyle=base
    c.fill(outline)
  }
  if(shade){c.fillStyle=shade;c.fill(outline)}
  c.restore()
  return outline
}

function selectPath(hits){
  return (x,y)=>{
    for(let i=hits.length-1;i>=0;i--){
      const [c,path,key]=hits[i]
      const t=c.getTransform()
      if(c.isPointInPath(path,x*t.a,y*t.d))return key
    }
  }
}

function fringe(c,path,speed,scale,accent){
  const k=Math.max(0,Math.abs(speed)-.31)
  if(!k)return
  c.save()
  const shift=Math.sign(speed)*scale*k*.009
  c.translate(shift,0)
  c.lineWidth=Math.max(.6,scale*.008*k)
  c.globalAlpha*=k*.68
  c.strokeStyle=accent
  c.stroke(path)
  c.translate(-2*shift,0)
  c.strokeStyle='#52e6f4'
  c.stroke(path)
  c.restore()
}

function surface(root,p,api,render,pick,advance,travel){
  const stage=api.el('div',{},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},stage)
  canvas.style.cssText='width:100%;height:100%;display:block;pointer-events:none'
  const ctx=canvas.getContext('2d')
  let pending=false,drive
  function ready(){
    if(pending)return
    pending=true
    const clear=api.frame(()=>{clear();pending=false;drive.refresh()})
  }
  const photos=p.images.map(src=>{
    const im=api.el('img',{alt:'',decoding:'async'})
    api.on(im,'load',ready)
    im.src=src
    return im
  })
  const photo=i=>photos[(i%photos.length+photos.length)%photos.length]
  function paint(w,h,x,s){
    const dpr=Math.min(2,root.ownerDocument.defaultView.devicePixelRatio||1,1750/Math.max(w,h))
    const cw=Math.max(1,Math.round(w*dpr)),ch=Math.max(1,Math.round(h*dpr))
    if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
    ctx.setTransform(cw/w,0,0,ch/h,0,0)
    ctx.clearRect(0,0,w,h)
    ctx.save()
    render(ctx,w,h,x,s,photo)
    ctx.restore()
  }
  drive=controls(root,p,api,stage,paint,pick,advance,travel)
  return drive
}

// Inertial input shared by the standalone galleries. The drawing receives a continuous index.
function controls(root,p,api,stage,draw,pick,advance=2,travel=.38){
  const n=Math.max(1,p.images.length), wrap=x=>(x%n+n)%n
  let W=1,H=1,pos=0,goal=0,chosen=0,drag=null,spin=0
  stage.setAttribute('role','group')
  stage.setAttribute('aria-roledescription','carousel')
  stage.tabIndex=n>1?0:-1
  stage.style.cssText+=';position:absolute;inset:0;touch-action:pan-y pinch-zoom;user-select:none;cursor:'+(n>1?'grab':'auto')
  api.css('[aria-roledescription="carousel"]:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}')
  function label(){stage.setAttribute('aria-label',meta.title+', '+(chosen+1)+' of '+n+(n>1?'. Use left and right arrows.':''))}
  label()
  function paint(x=pos,speed=spin,commit=false){
    pos=x
    spin=api.reduced?0:Math.min(1,Math.max(-1,speed))
    if(W&&H) draw(W,H,pos,spin)
    const index=wrap(Math.round(pos))
    if(commit&&index!==chosen){
      chosen=index
      label()
      root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    }
  }
  api.resize((w,h)=>{W=w;H=h;paint()})
  function move(to,v=0,ms=null){
    if(n===1)return
    goal=to
    const from=pos,d=goal-from
    const time=ms??Math.min(920,340+170*Math.sqrt(Math.abs(d)))
    if(!(time>0)){api.stop();paint(goal,0,true);return}
    const slope=d*v>0?Math.min(2.85,time*v/d):0
    api.tween(Math.abs(d)<.0001?0:time,t=>{
      const r=1-t,e=t*t*(3-2*t)+slope*t*r*r
      paint(from+d*e,(6*t*r+slope*r*(1-3*t))*d*135/time,t===1)
    })
  }
  function down(e){
    if(n===1||drag||e.button!==0||e.isPrimary===false)return
    api.stop()
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.timeStamp,start:pos,v:0,active:false}
    stage.setPointerCapture(e.pointerId)
    stage.style.cursor='grabbing'
  }
  function up(e,cancel=false){
    if(!drag||drag.id!==e.pointerId)return
    const g=drag
    drag=null
    if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId)
    stage.style.cursor='grab'
    if(!g.active&&!cancel){
      const r=stage.getBoundingClientRect()
      const x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height
      const aim=pick(x,y,pos)
      move(aim==null||aim===Math.round(pos)?Math.round(pos)+1:aim)
    }else{
      const v=cancel||api.reduced?0:g.v*Math.max(0,1-(e.timeStamp-g.last)/105)
      const reach=Math.min(n-1,2.6)
      move(Math.round(pos+Math.min(reach,Math.max(-reach,v*137))),v)
    }
  }
  api.on(stage,'pointerdown',down)
  api.on(stage,'pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.active){
      if(Math.hypot(dx,dy)<5)return
      if(e.pointerType==='touch'&&Math.abs(dy)>Math.abs(dx))return up(e,true)
      drag.active=true
    }
    const next=drag.start-dx/Math.max(44,Math.min(W*travel,H*.84))
    const dt=Math.max(8,e.timeStamp-drag.last)
    drag.v=.35*drag.v+.65*(next-pos)/dt
    drag.last=e.timeStamp
    paint(next,drag.v*132)
  })
  api.on(stage,'pointerup',e=>up(e))
  for(const name of ['pointercancel','lostpointercapture'])api.on(stage,name,e=>up(e,true))
  api.on(stage,'keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||drag||n<2)return
    const step={ArrowLeft:-1,ArrowRight:1,' ':1,Enter:1}[e.key]
    if(!step&&e.key!=='Home'&&e.key!=='End')return
    e.preventDefault()
    const base=goal-wrap(goal)
    move(step?goal+step:base+(e.key==='Home'?0:n-1))
  })
  const steps=Math.min(advance,n-1)
  function seek(t){
    const x=steps*t*t*(3-2*t)
    goal=Math.round(x)
    paint(x,p.duration>0?steps*810*t*(1-t)/p.duration:0,true)
  }
  return {seek,play(){move(Math.round(pos)+steps,0,p.duration)},refresh:()=>paint()}
}
