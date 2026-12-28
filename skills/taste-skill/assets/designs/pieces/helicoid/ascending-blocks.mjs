export const meta={
  id:'ascending-blocks',title:'Ascending blocks',kind:'component',ratio:1.88,
  tags:['gallery','carousel','geometry','axonometric','architecture','staircase'],
  use:'Sequence concrete facades along a staircase of cantilevered photographic blocks.',
  interaction:'Pull from side to side to raise a facade into view. Tap any step or use the arrow keys to reach it.',
  defaults:{paper:'#ced84a',ink:'#171818',accent:'#fafaf3',duration:2300,
    images:[2,4,0,9,7,3,6,5,8,1].map(i=>'@city/'+i)}
}

export function mount(root,p,api){
  const hits=[]
  function climb(c,w,h,pos,speed,photo){
    hits.length=0
    const unit=Math.min(w*.86,h),tall=Math.min(1,Math.max(0,1.43-w/h))
    const depth=unit*.109
    const sx=t=>w*(.462+.642*Math.tanh((.552+.213*tall)*t))
    const pathFor=list=>{
      const path=new Path2D()
      for(const point of list)path.lineTo(...point)
      path.closePath()
      return path
    }
    const pieces=[]
    for(let i=Math.ceil(pos+3.3);i>=pos-3.3;i--){
      const t=i-pos,f=Math.exp(-1.78*t*t),z=.67+.33*f
      const x1=sx(t-.47),x2=sx(t+.47),width=x2-x1
      const H=unit*(.338+.237*f)
      const cy=h*(.559-(.183+.205*tall)*Math.tanh(t*.756))-unit*.039*f
      const y1=cy-.51*H,y2=cy+.49*H
      const lift=width*(.145+.063*speed)
      const dx=depth*z,dy=-depth*z*1.031
      const A=[x1,y1-lift/2],B=[x2,y1+lift/2],D=[x1,y2-lift/2],E=[x2,y2+lift/2]
      const extrude=([x,y])=>[x+dx,y+dy]
      const front=pathFor([A,B,E,D]),side=pathFor([B,extrude(B),extrude(E),E])
      const roof=pathFor([A,extrude(A),extrude(B),B])
      pieces.push({front,side,roof,i,t,A,B,E,D,dx,dy,f,width,H,lift,extrude})
    }
    // Project every shadow first, so that no cast shadow crosses a nearer front.
    c.save()
    c.globalAlpha=.148;c.fillStyle=p.ink
    for(const {D,E,extrude} of pieces){
      const offset=point=>[point[0]+unit*.101,point[1]+unit*.079]
      c.fill(pathFor([D,E,extrude(E),offset(extrude(E)),offset(E),offset(D)]))
    }
    c.restore()
    for(const {front,side,roof,i,t,A,B,E,D,dx,dy,f,width,H,lift,extrude} of pieces){
      c.save()
      c.clip(roof)
      c.transform(1,lift/width,-dx/(-dy),1,...extrude(A))
      cover(c,photo(i),0,0,width,-dy,p.accent)
      c.restore()
      c.save()
      c.fillStyle=p.accent;c.globalAlpha=.732;c.fill(roof)
      c.restore()
      const wall=c.createLinearGradient(...B,...extrude(B))
      wall.addColorStop(0,'#36373a');wall.addColorStop(1,p.ink)
      c.fillStyle=wall;c.fill(side)
      c.save()
      c.clip(front)
      c.transform(1,lift/width,0,1,...A)
      cover(c,photo(i),0,0,width,H,p.ink)
      const shade=c.createLinearGradient(0,0,width,0)
      shade.addColorStop(0,'rgba(9,12,11,'+.36*(1-f)+')')
      shade.addColorStop(.24,'rgba(8,10,9,'+.09*(1-f)+')')
      shade.addColorStop(1,'rgba(8,10,9,.017)')
      c.fillStyle=shade;c.fillRect(0,0,width,H)
      c.restore()
      c.strokeStyle='rgba(250,250,247,.47)'
      c.lineWidth=.68;c.beginPath();c.moveTo(...D);c.lineTo(...A);c.lineTo(...B);c.stroke()
      fringe(c,front,speed,unit,p.accent)
      for(const path of [roof,side,front])hits.push([c,path,i])
    }
  }
  return surface(root,p,api,climb,selectPath(hits),3,.357)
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
