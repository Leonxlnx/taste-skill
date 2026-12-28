export const meta={
  id:'cedar-and-rain',title:'Cedar and rain',kind:'component',ratio:1.75,
  tags:['gallery','carousel','geometry','handscroll','woodcut','cylinder'],
  use:'Unwind a run of landscape woodcuts from one lacquered scroll roller onto the other.',
  interaction:'Pull sideways to transfer paper between rollers. Tap the wound paper or use the arrow keys to reach the next print.',
  defaults:{paper:'#133f3d',ink:'#251b18',accent:'#eadab7',duration:2640,
    images:[0,6,2,4,8].map(i=>'@woodcut/'+i)}
}

export function mount(root,p,api){
  const hits=[]
  function scroll(c,w,h,pos,speed,photo){
    hits.length=0
    const vertical=h>w*1.17
    const long=vertical?h:w,short=vertical?w:h
    const unit=Math.min(short,long/1.49)
    const stride=Math.min(long*.55,unit*.985)
    const H=unit*.715,r=stride*.162
    const xy=(x,y)=>vertical?[w*.5+y,h*.5+x]:[w*.5+x,h*.5+y]
    const path=(x,y,a,b)=>{
      const shape=new Path2D()
      shape.ellipse(...xy(x,y),vertical?b:a,vertical?a:b,0,0,Math.PI*2)
      return shape
    }
    const half=stride/2+r
    const light=c.createLinearGradient(...xy(-stride/2,0),...xy(stride/2,0))
    light.addColorStop(0,'rgba(34,12,4,.54)')
    light.addColorStop(.075,'rgba(31,15,12,.08)')
    light.addColorStop(.35,'rgba(255,230,164,.015)')
    light.addColorStop(.932,'rgba(35,21,17,.065)')
    light.addColorStop(1,'rgba(26,12,10,.48)')
    const blank=new Path2D()
    for(const [x,y] of [[-half,-H/2],[half,-H/2],[half,H/2],[-half,H/2]])blank.lineTo(...xy(x,y))
    blank.closePath()
    c.save()
    c.shadowBlur=unit*.066;c.shadowColor='rgba(0,8,7,.64)'
    c.shadowOffsetY=unit*.04
    c.fillStyle=p.accent;c.fill(blank);c.restore()
    function section(from,to,point,coating,columns){
      for(let i=Math.ceil(pos+from-.494);i<=pos+to+.494;i++){
        const d=i-pos,a=Math.max(from,d-.494),b=Math.min(to,d+.494)
        if(b-a<.0004)continue
        const begin=(a-d+.494)/.988,end=(b-d+.494)/.988
        const n=Math.max(2,Math.ceil(columns*(b-a)/(to-from)))
        function map(u,v){
          const q=vertical?v:u,cross=vertical?u:v
          return point(a+(b-a)*q,(cross-.5)*H*.968)
        }
        const path=mesh(c,photo(i),vertical?H/stride:stride/H,map,vertical?2:n,vertical?n:2,coating,p.accent,begin,end,vertical)
        fringe(c,path,speed,unit*.66,p.accent)
        hits.push([c,path,i])
      }
    }
    section(-.508,.508,(s,y)=>xy(s*stride,y),light,3)
    const roles=[-1,1]
    for(const sign of roles){
      const center=sign*half
      c.save()
      c.fillStyle=p.ink
      c.shadowColor='rgba(12,9,6,.41)'
      c.shadowBlur=r*.46;c.shadowOffsetY=r*.32
      for(const end of [-1,1]){
        const endAt=end*H*.5
        const handle=new Path2D()
        for(const [a,b] of [[-.27,0],[.27,0],[.27,.45],[-.27,.45]])handle.lineTo(...xy(center+r*a,endAt+end*b*r))
        handle.closePath()
        c.fill(handle)
        c.fill(path(center,endAt+end*.438*r,r*.299,r*.116))
      }
      c.restore()
      const open=path(center,-H*.5,r,r*.224)
      c.fillStyle=p.accent;c.fill(open)
      c.lineWidth=.85;c.strokeStyle='rgba(64,29,18,.54)'
      for(let j=0;j<9;j++){
        const a=1-j*.085
        c.stroke(path(center,-H*.5,r*a,r*.224*a))
      }
      c.fillStyle=p.ink;c.fill(path(center,-H*.5,r*.234,r*.062))
      const face=new Path2D()
      for(let j=0;j<=32;j++)face.lineTo(...xy(center+r*Math.cos(Math.PI*j/32),-H/2+r*.224*Math.sin(Math.PI*j/32)))
      for(let j=32;j>=0;j--)face.lineTo(...xy(center+r*Math.cos(Math.PI*j/32),H/2+r*.224*Math.sin(Math.PI*j/32)))
      face.closePath()
      c.fillStyle=p.accent;c.fill(face)
      const curved=c.createLinearGradient(...xy(center-r,0),...xy(center+r,0))
      curved.addColorStop(0,'rgba(24,12,9,.72)')
      curved.addColorStop(.23,'rgba(19,12,6,.21)')
      curved.addColorStop(.413,'rgba(254,229,182,.18)')
      curved.addColorStop(.7,'rgba(30,18,3,.08)')
      curved.addColorStop(1,'rgba(20,9,3,.68)')
      const limit=Math.PI*r/stride
      const centerQ=.5+limit*.5
      section(sign*centerQ-limit*.5,sign*centerQ+limit*.5,(q,y)=>{
        const angle=(q-sign*centerQ)*stride/r
        return xy(center-r*Math.sin(angle),y+r*.224*Math.cos(angle))
      },curved,18)
    }
  }
  return surface(root,p,api,scroll,selectPath(hits),2,.49)
}

// Texture a bent sheet with source-space triangles. The full outline trims the overlap.
function mesh(c,im,aspect,point,cols,rows,shade,base,left=0,right=1,vertical=false){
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
    const sh=sw/aspect,cw=sw*(vertical?1:right-left)/cols,ch=sh*(vertical?right-left:1)/rows
    const sx=(im.naturalWidth-sw)/2+(vertical?0:left*sw),sy=(im.naturalHeight-sh)/2+(vertical?left*sh:0)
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
