export const meta={
  id:'silk-draft',title:'Silk draft',kind:'component',ratio:1.55,
  tags:['carousel','gallery','geometry','fabric','botanical','perspective'],
  use:'Show botanical studies on translucent silks carried along a rising air current.',
  interaction:'Flick sideways to draw a new silk through the centre. Tap a floating print or use the arrow keys to select it.',
  defaults:{paper:'#251931',ink:'#120d18',accent:'#ff8a9e',duration:2840,
    images:[0,1,7,5,4,8,2,6,9,3].map(i=>'@garden/'+i)}
}

export function mount(root,p,api){
  const hits=[]
  function breeze(c,w,h,pos,speed,photo){
    hits.length=0
    const unit=Math.min(w*1.013,h),tall=Math.min(1,Math.max(0,1.34-w/h))
    const track=Math.min(w*.415,h*.678),zoom=1-.069*Math.abs(speed)
    const leaves=[]
    for(let i=Math.ceil(pos-4.47);i<pos+4.47;i++){
      const d=i-pos,t=Math.abs(d)
      const yaw=.685*Math.sin(d*1.35)
      const twist=.346*Math.sin(d*1.66)-.124+.097*speed
      const scale=zoom/(1+.38*t+.132*t*t)
      const cx=w*.5+track*Math.sin(.796*d)*Math.exp(-.071*Math.max(0,t-2))
      const cy=h*.5-Math.min(h*.409,unit*(.337+.31*tall))*Math.tanh(.78*d)
      const W=unit*(.786-.119*tall)*scale,H=unit*.601*scale
      const co=Math.cos(twist),si=Math.sin(twist)
      const phase=.444+1.273*d-1.583*speed
      function sail(u,v){
        const s=u-.5,b=v-.5
        const wave=5.56*u+.866*v+phase
        const billow=.127*Math.sin(wave)+.038*Math.sin(2.24*wave-.5)
        const z=1/(1+s*.33*Math.sin(yaw)-billow*.32)
        const a=W*(s*Math.cos(yaw)-.069*Math.cos(v*3.71+phase)*Math.abs(s)*1.6-.115*speed*(b*b-.19))
        const f=H*(b+billow*(.535+s*.493)+.124*b*Math.cos(4.79*u+phase)+.084*speed*Math.sin(u*3.14))
        return [cx+z*(a*co-f*si),cy+z*(f*co+a*si)]
      }
      leaves.push({sail,i,t,W,H,phase})
    }
    leaves.sort((a,b)=>b.t-a.t)
    for(const {sail,i,t,W,H,phase} of leaves){
      const shape=new Path2D()
      for(let j=0;j<12;j++)shape.lineTo(...sail(j/12,0))
      for(let j=0;j<5;j++)shape.lineTo(...sail(1,j/5))
      for(let j=12;j>0;j--)shape.lineTo(...sail(j/12,1))
      for(let j=5;j>0;j--)shape.lineTo(...sail(0,j/5))
      shape.closePath()
      c.save()
      c.shadowColor='rgba(6,1,9,.54)'
      c.shadowBlur=W*.093;c.shadowOffsetX=W*.018;c.shadowOffsetY=H*.098
      c.fillStyle=p.ink;c.fill(shape)
      c.restore()
      const sheen=c.createLinearGradient(...sail(0,.29),...sail(1,.68))
      for(let j=0;j<=32;j++){
        const s=j/32,wave=5.56*s+phase+.433
        const normal=.137*Math.cos(wave)+.074*Math.cos(2.24*wave-.5)-.066*t
        sheen.addColorStop(s,normal>0?'rgba(255,244,249,'+normal+')':'rgba(9,1,15,'+-normal+')')
      }
      const cols=W>240?12:W>112?8:6,rows=W>240?5:3
      const path=mesh(c,photo(i),W/H,sail,cols,rows,sheen,p.ink)
      c.save()
      c.strokeStyle='rgba(255,235,240,.49)'
      c.lineWidth=Math.max(.4,unit*.0013)
      c.stroke(path)
      if(t>3.47){
        c.fillStyle=p.paper;c.globalAlpha=t-3.47;c.fill(path)
      }
      c.restore()
      if(t<1.7)fringe(c,path,speed,unit,p.accent)
      hits.push([c,path,i])
    }
  }
  return surface(root,p,api,breeze,selectPath(hits),3,.431)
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
