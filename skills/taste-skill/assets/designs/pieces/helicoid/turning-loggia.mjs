export const meta={
  id:'turning-loggia',title:'Turning loggia',kind:'component',ratio:1.82,
  tags:['carousel','gallery','geometry','interior','perspective','reflection'],
  use:'Compare interiors at architectural scale around the walls of a pentagonal room.',
  interaction:'Pull to turn inside the room. Tap a wall to face it directly or use the arrow keys to visit each interior.',
  defaults:{paper:'#181612',ink:'#080808',accent:'#edd5ad',duration:3070,
    images:[8,3,1,7,9,0,6,5,4,2].map(i=>'@rooms/'+i)}
}

export function mount(root,p,api){
  const hits=[]
  function look(c,w,h,pos,speed,photo){
    hits.length=0
    const a=Math.PI/5,tan=Math.tan(a)
    const portrait=Math.min(1,Math.max(0,1.53-w/h))
    const focal=w*(.359+.184*portrait)*(1-.095*Math.abs(speed))
    const aperture=Math.atan(.501*w/focal)
    const horizon=h*(.491+.024*speed)
    const top=-.352*h,base=.233*h
    const sheet=base-top
    c.fillStyle=p.ink;c.fillRect(0,0,w,h)
    const ceiling=c.createLinearGradient(0,0,0,h*.27)
    ceiling.addColorStop(0,p.paper);ceiling.addColorStop(1,p.ink)
    c.fillStyle=ceiling;c.fillRect(0,0,w,h*.4)
    for(let i=Math.ceil(pos-1.6);i<=pos+1.6;i++){
      const angle=(i-pos)*2*a
      if(angle-a>=aperture||angle+a<=-aperture)continue
      const left=Math.max(-a,-aperture-angle),right=Math.min(a,aperture-angle)
      const u1=.5+.5*Math.tan(left)/tan,u2=.5+.5*Math.tan(right)/tan
      if(u2-u1<.0005)continue
      const ca=Math.cos(angle),sa=Math.sin(angle)
      function project(u,v){
        const x=(2*(u1+u*(u2-u1))-1)*tan
        const scale=1/(ca-x*sa)
        return [w/2+focal*(sa+x*ca)*scale,horizon+v*scale]
      }
      const A=project(0,top),B=project(1,top),D=project(0,base),E=project(1,base)
      const face=(u,v)=>project(u,top+sheet*v)
      const mirror=(u,v)=>project(u,base+sheet*(1-v))
      const columns=Math.max(2,Math.ceil((B[0]-A[0])/w*18))
      const ar=2*focal*tan/sheet
      c.save()
      const reflected=mesh(c,photo(i),ar,mirror,columns,2,null,p.paper,u1,u2)
      c.globalAlpha=.628
      c.fillStyle=p.ink;c.fill(reflected)
      c.restore()
      const shadow=c.createLinearGradient(A[0],0,B[0],0)
      const side=Math.abs(Math.sin(angle))
      const dim=.036+.346*side
      shadow.addColorStop(0,'rgba(9,7,4,'+(dim+.197)+')')
      shadow.addColorStop(.056,'rgba(9,7,5,'+dim+')')
      shadow.addColorStop(.8,'rgba(12,9,6,'+dim*.73+')')
      shadow.addColorStop(1,'rgba(15,9,5,'+(dim+.198)+')')
      const wall=mesh(c,photo(i),ar,face,columns,3,shadow,p.paper,u1,u2)
      hits.push([c,wall,i])
      c.strokeStyle=p.ink
      c.lineWidth=Math.max(1.7,h*.0084)
      c.stroke(wall)
      c.save()
      c.globalAlpha=.53
      c.lineWidth=Math.max(.54,h*.0012);c.strokeStyle=p.accent
      for(const [x,y] of [[A,B],[D,E]]){
        c.beginPath();c.moveTo(...x);c.lineTo(...y);c.stroke()
      }
      c.restore()
      fringe(c,wall,speed,h*.78,p.accent)
    }
    const fade=c.createLinearGradient(0,h*.773,0,h)
    fade.addColorStop(0,'rgba(10,9,7,0)')
    fade.addColorStop(1,'rgba(10,9,7,.71)')
    c.fillStyle=fade;c.fillRect(0,h*.773,w,h*.227)
  }
  return surface(root,p,api,look,selectPath(hits),3,.524)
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
