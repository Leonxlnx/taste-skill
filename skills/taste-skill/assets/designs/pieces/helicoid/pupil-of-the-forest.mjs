export const meta={
  id:'pupil-of-the-forest',title:'Pupil of the forest',kind:'component',ratio:1.55,
  tags:['gallery','carousel','geometry','wildlife','spiral','iris diaphragm'],
  use:'Frame each wildlife portrait inside a diaphragm cut from details of the other photographs.',
  interaction:'Pull sideways to close and reopen the blades around a new image. Tap a blade or use the arrow keys to select a portrait.',
  defaults:{paper:'#0d100e',ink:'#101608',accent:'#f2b340',duration:1890,
    images:[1,8,2,7,5,0,4,9,3,6].map(i=>'@wild/'+i)}
}

export function mount(root,p,api){
  const hits=[]
  function open(c,w,h,pos,speed,photo){
    hits.length=0
    const unit=Math.min(w,h),cx=w*.5,cy=h*.5
    const n=Math.max(1,p.images.length),blades=Math.max(6,Math.min(n,12))
    const turn=Math.PI*2/blades,index=Math.round(pos)
    const close=Math.sin(Math.PI*(pos-index))**4
    const r=unit*.383*(1-close),edge=Math.hypot(w,h)*.54
    const rotation=-pos*turn+.355*close+.23
    if(r>.1){
      c.save()
      c.beginPath();c.arc(cx,cy,r+1.6,0,Math.PI*2);c.clip()
      const side=unit*(.773+.173*close)
      cover(c,photo(index),cx-side/2,cy-side/2,side,side,p.ink)
      const occlusion=c.createRadialGradient(cx,cy,r*.59,cx,cy,r)
      occlusion.addColorStop(0,'rgba(9,14,12,0)')
      occlusion.addColorStop(.8,'rgba(8,13,9,.122)')
      occlusion.addColorStop(1,'rgba(8,10,7,.53)')
      c.fillStyle=occlusion;c.fillRect(0,0,w,h)
      c.restore()
    }
    const spiral=t=>.86*Math.sin(1.47*t)+.18*t
    for(let i=0;i<blades;i++){
      const a=i*turn+rotation
      const blade=new Path2D()
      function boundary(j,delta){
        const t=j/24
        const u=a+delta+spiral(t),distance=r+(edge-r)*t
        blade.lineTo(cx+distance*Math.cos(u),cy+distance*Math.sin(u))
      }
      for(let j=0;j<=24;j++)boundary(j,0)
      blade.arc(cx,cy,edge,a+spiral(1),a+turn+spiral(1))
      for(let j=24;j>=0;j--)boundary(j,turn)
      blade.arc(cx,cy,r,a+turn,a,true)
      blade.closePath()
      c.save()
      c.clip(blade)
      const angle=a+.5*turn+.48
      c.translate(cx,cy);c.rotate(angle)
      const sw=edge-.21*r,sh=1.85*edge
      cover(c,photo(i),r*.21,-sh*.5,sw,sh,p.ink)
      const tint=c.createLinearGradient(0,-edge*.58,.48*edge,.57*edge)
      tint.addColorStop(0,'rgba(8,11,8,.95)')
      tint.addColorStop(.45,'rgba(7,11,8,.38)')
      tint.addColorStop(.75,'rgba(18,21,11,.22)')
      tint.addColorStop(1,'rgba(10,12,8,.7)')
      c.fillStyle=tint;c.fillRect(-edge,-edge,edge*2,edge*2)
      c.restore()
      c.strokeStyle='rgba(10,8,5,.88)'
      c.lineWidth=Math.max(.65,unit*.0026);c.stroke(blade)
      if(Math.abs(speed)>.38)fringe(c,blade,speed,unit*.65,p.accent)
      const key=i+Math.round((pos-i)/n)*n
      hits.push([c,blade,key])
    }
    if(r>0){
      const collar=new Path2D()
      collar.arc(cx,cy,r,0,Math.PI*2)
      c.strokeStyle='rgba(255,244,211,.34)'
      c.lineWidth=Math.max(.7,unit*.0025);c.stroke(collar)
      fringe(c,collar,speed,unit,p.accent)
    }
  }
  return surface(root,p,api,open,selectPath(hits),2,.505)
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
