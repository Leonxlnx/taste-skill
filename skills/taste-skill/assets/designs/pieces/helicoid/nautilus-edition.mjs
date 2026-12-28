export const meta={
  id:'nautilus-edition',title:'Nautilus edition',kind:'component',ratio:1.55,
  tags:['carousel','gallery','geometry','logarithmic spiral','print','perspective'],
  use:'Review a sequence of graphic prints unfurling from the centre of a spiral.',
  interaction:'Flick sideways to draw prints out of the coil. Tap a leaf or use the arrow keys to advance.',
  defaults:{paper:'#162289',ink:'#040524',accent:'#f5372c',duration:2800,
    images:[2,8,7,10,5,4,0,9,3,11,1,6].map(i=>'@prints/'+i)}
}

export function mount(root,p,api){
  const hits=[]
  function unfold(c,w,h,pos,speed,photo){
    hits.length=0
    const tall=h>w*1.14,k=Math.min(tall?w*.931:w*.663,tall?h*.692:h*.902)
    const cx=w*(tall?.416:.595),cy=h*(tall?.571:.539)
    const count=Math.max(11,Math.min(p.images.length+4,18))
    for(let i=Math.floor(pos)+count;i>=Math.floor(pos)-1;--i){
      const t=i-pos
      if(t< -1.05)continue
      const retreat=Math.max(-t,0)
      const phase=t*.628+(tall?Math.PI/2:0)
      const distance=k*.447*Math.exp(-.103*t)
      const perspective=Math.exp(-.135*t)
      const H=k*.729*perspective,W=H*.8
      const angle=.56*t-.076+speed*.062/(1+Math.abs(t))
      const x=cx-Math.cos(phase)*distance*(tall?.686:1.04)-k*1.35*retreat*retreat
      const y=cy-Math.sin(phase)*distance*(tall?1.13:.649)+k*.19*retreat
      const co=Math.cos(angle),si=Math.sin(angle)
      const turn=.24*Math.sin(t*.342),curl=.115*Math.min(1,Math.abs(t)*.73)
      function map(a,b){
        const u=(a-.5),v=b-.5,z=1/(1-u*turn+.05*v)
        const X=W*u*z,Y=H*(v*z+curl*(.43-1.6*u*u))
        return [x+co*X-si*Y,y+co*Y+si*X]
      }
      const contour=new Path2D()
      for(let j=0;j<=8;j++)contour.lineTo(...map(j/8,0))
      for(let j=8;j>=0;j--)contour.lineTo(...map(j/8,1))
      contour.closePath()
      c.save()
      c.globalAlpha=Math.min(1,count-t)
      c.save()
      c.fillStyle=p.ink
      c.shadowColor='rgba(0,0,16,.47)'
      c.shadowBlur=W*.093
      c.shadowOffsetX=W*.048
      c.shadowOffsetY=W*.058
      c.fill(contour)
      c.restore()
      const light=c.createLinearGradient(...map(0,.5),...map(1,.5))
      const shade=Math.min(.59,Math.max(0,t)*.045)
      light.addColorStop(0,'rgba(0,0,23,'+(shade+.065)+')')
      light.addColorStop(.31,'rgba(253,254,255,.043)')
      light.addColorStop(.87,'rgba(0,0,13,'+shade+')')
      light.addColorStop(1,'rgba(0,0,8,'+(shade+.12)+')')
      const detail=t<4?7:t<9?4:2
      const path=mesh(c,photo(i),.8,map,detail,t<5?3:2,light,p.ink)
      c.strokeStyle='rgba(255,255,255,.57)'
      c.lineWidth=Math.max(.4,W*.0028)
      c.stroke(path)
      if(t<3)fringe(c,path,speed,k,p.accent)
      hits.push([c,path,i])
      c.restore()
    }
  }
  return surface(root,p,api,unfold,selectPath(hits),3,.43)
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
      c.drawImage(im.source||im,-x,-y)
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
  // Rasterise each vector poster once, instead of asking the browser to paint its SVG for every triangle.
  const photos=p.images.map(src=>{
    const im=api.el('img',{alt:'',decoding:'async'})
    const poster={naturalWidth:0,naturalHeight:0,source:null}
    api.on(im,'load',()=>{
      const page=api.el('canvas')
      const scale=Math.min(1,1000/Math.max(im.naturalWidth,im.naturalHeight))
      page.width=poster.naturalWidth=Math.max(1,Math.round(im.naturalWidth*scale))
      page.height=poster.naturalHeight=Math.max(1,Math.round(im.naturalHeight*scale))
      page.getContext('2d').drawImage(im,0,0,page.width,page.height)
      poster.source=page
      ready()
    })
    im.src=src
    return poster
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
