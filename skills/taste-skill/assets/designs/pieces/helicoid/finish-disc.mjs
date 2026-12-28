export const meta={
  id:'finish-disc',title:'Finish disc',kind:'component',ratio:1.75,
  tags:['carousel','gallery','geometry','rotor','ellipse','sport'],
  use:'Rotate a set of sports photographs on identical circular aluminium vanes.',
  interaction:'Scrub across the vanes to rotate them face on. Tap a disc or press the arrow keys to select it.',
  defaults:{paper:'#ed4939',ink:'#21161b',accent:'#ffd771',duration:2450,
    images:[0,7,9,5,3,6,8,2,4,1].map(i=>'@motion/'+i)}
}

export function mount(root,p,api){
  const hits=[]
  function turn(c,w,h,pos,speed,photo){
    hits.length=0
    const vertical=h>w*.985
    const k=vertical?Math.min(w,h*.69):Math.min(h,w*.68)
    const length=vertical?h:w
    const edge=Math.min(.545*length,k*1.04)
    const queue=[]
    for(let i=Math.ceil(pos-5.45);i<pos+5.45;i++){
      const d=i-pos,t=Math.abs(d)
      const yaw=1.415*Math.tanh(d*1.25)
      const flat=Math.cos(yaw),r=k*.407/(1+.049*t*t)
      const u=(.359*k*Math.tanh(1.47*d)+(edge-.36*k)*Math.tanh(d*.245))
      const q=.069*k*Math.sin(d*.79)+speed*.038*k*Math.cos(d*.59)
      const x=vertical?w/2-q:w/2+u,y=vertical?h/2+u:h/2+q
      const skew=.114*Math.sin(d*.74)+speed*.115*flat
      queue.push({x,y,r,flat,skew,i,t,d})
    }
    queue.sort((a,b)=>b.t-a.t)
    for(const {x,y,r,flat,skew,i,t,d} of queue){
      c.save()
      c.globalAlpha=Math.min(1,5.45-t)
      const rx=r*(vertical?1:flat),ry=r*(vertical?flat:1)
      const slab=r*.023*Math.sign(d)*(1-flat)
      const path=new Path2D()
      path.ellipse(x,y,rx,ry,skew,0,Math.PI*2)
      c.save()
      c.translate(vertical?0:slab,vertical?slab:0)
      const metal=c.createLinearGradient(x-r*.43,y-r,x+r*.43,y+r)
      for(const [a,b] of [[0,'#fefbf4'],[.11,'#76726e'],[.28,'#332f30'],[.352,'#faeee5'],[.54,'#665d5c'],[.72,'#e1d3c7'],[1,p.ink]])metal.addColorStop(a,b)
      c.fillStyle=metal
      c.shadowColor='rgba(37,3,5,.32)'
      c.shadowBlur=r*.1;c.shadowOffsetX=-slab;c.shadowOffsetY=r*.038
      c.fill(path)
      c.restore()
      c.save()
      c.clip(path)
      c.translate(x,y)
      c.rotate(skew)
      c.scale(rx/r,ry/r)
      cover(c,photo(i),-r,-r,r*2,r*2,p.ink)
      if(t>.02){
        const foil=c.createLinearGradient(-r,0,r,.63*r)
        const f=1-flat
        foil.addColorStop(0,'rgba(9,8,13,'+.69*f+')')
        foil.addColorStop(.33,'rgba(40,25,29,'+.41*f+')')
        foil.addColorStop(.61,'rgba(255,244,235,'+.345*f+')')
        foil.addColorStop(.84,'rgba(13,10,14,'+.48*f+')')
        foil.addColorStop(1,'rgba(0,0,0,'+.61*f+')')
        c.fillStyle=foil;c.fillRect(-r,-r,2*r,2*r)
      }
      c.restore()
      c.strokeStyle=metal;c.lineWidth=Math.max(.56,k*.0031)
      c.stroke(path)
      fringe(c,path,speed,k,p.accent)
      hits.push([c,path,i])
      c.restore()
    }
  }
  return surface(root,p,api,turn,selectPath(hits),4,.28)
}

function cover(c,img,x,y,w,h,base){
  if(!img?.naturalWidth){c.fillStyle=base;c.fillRect(x,y,w,h);return}
  const sw=Math.min(img.naturalWidth,img.naturalHeight*w/h),sh=sw*h/w
  c.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,x,y,w,h)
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
