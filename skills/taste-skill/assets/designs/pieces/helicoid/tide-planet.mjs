export const meta={
  id:'tide-planet',title:'Tide planet',kind:'component',ratio:1.24,
  tags:['carousel','gallery','geometry','sphere','coast','panorama'],
  use:'Browse a coastal archive mapped across three rotating latitudes of a glass globe.',
  interaction:'Swipe sideways to turn the globe or choose a patch to send its photograph to the equator. Arrow keys move one view.',
  defaults:{paper:'#d2e7ed',ink:'#041f29',accent:'#fa8153',duration:2890,
    images:[4,0,8,2,3,7,5,9,6,1].map(i=>'@coast/'+i)}
}

export function mount(root,p,api){
  const hits=[]
  function turn(c,w,h,pos,speed,photo){
    hits.length=0
    const radius=Math.min(.459*w,.445*h)
    const cx=w*.5,cy=h*.5-radius*.028
    const spin=-.147+.135*speed
    const cs=Math.cos(spin),sn=Math.sin(spin)
    c.save()
    c.translate(cx,cy+radius*1.022)
    c.scale(radius*.891,radius*.058)
    const shadow=c.createRadialGradient(0,0,0,0,0,1)
    shadow.addColorStop(0,'rgba(9,43,51,.34)')
    shadow.addColorStop(1,'rgba(17,52,63,0)')
    c.fillStyle=shadow;c.fillRect(-1,-1,2,2)
    c.restore()
    const globe=new Path2D()
    globe.arc(cx,cy,radius,0,2*Math.PI)
    c.fillStyle=p.ink;c.fill(globe)
    c.save()
    c.clip(globe)
    for(const row of [-1,0,1]){
      const bottom=row===-1?-.561:row===1?1.569:.545
      const top=row===-1?-1.569:row===1?.561:-.545
      const shift=pos+row*(.424+.21*speed+.08*Math.sin(pos*2*Math.PI/Math.max(1,p.images.length)))
      const step=row?1.11:1.285
      for(let j=Math.floor(shift)-2;j<=Math.ceil(shift)+2;j++){
        const start=(j-shift-.491)*step,end=(j-shift+.491)*step
        const l=Math.max(-Math.PI/2,start),r=Math.min(Math.PI/2,end)
        if(r-l<.012)continue
        const point=(u,v)=>{
          const lat=top+(bottom-top)*v,lon=l+(r-l)*u
          const a=Math.sin(lon)*Math.cos(lat)*radius,b=Math.sin(lat)*radius
          return [cx+a*cs-b*sn,cy+a*sn+b*cs]
        }
        const index=j+row*3
        const compact=radius<202
        const detail=Math.max(2,Math.ceil((r-l)*(row?4:6)*(compact?.83:1)))
        const bands=(row?6:8)-(compact?2:0)
        const path=mesh(c,photo(index),row?.82:1.17,point,detail,bands,null,p.ink,
          (l-start)/(end-start),(r-start)/(end-start))
        hits.push([c,path,index])
        if(Math.abs(speed)>.38)fringe(c,path,speed,radius*1.25,p.accent)
      }
    }
    const rim=c.createRadialGradient(cx,cy,radius*.16,cx,cy,radius)
    rim.addColorStop(0,'rgba(6,19,23,0)')
    rim.addColorStop(.64,'rgba(11,28,34,.083)')
    rim.addColorStop(.9,'rgba(7,22,32,.31)')
    rim.addColorStop(.985,'rgba(8,28,34,.53)')
    rim.addColorStop(1,'rgba(202,239,250,.22)')
    c.fillStyle=rim;c.fill(globe)
    const light=c.createRadialGradient(cx-radius*.37,cy-radius*.56,0,cx-radius*.37,cy-radius*.56,radius*.8)
    light.addColorStop(0,'rgba(225,252,255,.25)')
    light.addColorStop(.42,'rgba(225,250,255,.078)')
    light.addColorStop(1,'rgba(225,249,255,0)')
    c.fillStyle=light;c.fill(globe)
    c.restore()
  }
  return surface(root,p,api,turn,selectPath(hits),3,.494)
}

// Texture a bent sheet with source-space triangles. The full outline trims the overlap.
function mesh(c,im,aspect,point,cols,rows,shade,base,left=0,right=1){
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
    const sh=sw/aspect,cw=sw*(right-left)/cols,ch=sh/rows
    const sx=(im.naturalWidth-sw)/2+left*sw,sy=(im.naturalHeight-sh)/2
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
