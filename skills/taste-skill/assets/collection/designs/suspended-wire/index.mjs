// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "copySpace": "Auto",
  "reserve": 0.305,
  "copySpan": 0.68,
  "paper": "#081618",
  "wire": "#e6ab74",
  "gleam": "#fff5da",
  "dust": "#49847f",
  "tips": "#e0d1a0",
  "weight": 6.1,
  "depth": 1,
  "scale": 1.04,
  "angle": 0,
  "view": 0,
  "clouds": 6,
  "density": 1.06,
  "grainSize": 1,
  "seed": 270,
  "speed": 0.25,
  "reverse": false,
  "interactive": true,
  "label": "A copper filament among pale green seed-like tufts",
  "points": [
    {
      "x": 0.25,
      "y": 1.3,
      "z": 1
    },
    {
      "x": 0.22,
      "y": 0.55,
      "z": 0.72
    },
    {
      "x": 0.41,
      "y": 0.295,
      "z": 0.12
    },
    {
      "x": 0.72,
      "y": 0.145,
      "z": -0.49
    },
    {
      "x": 0.81,
      "y": 0.285,
      "z": -0.84
    },
    {
      "x": 0.58,
      "y": 0.485,
      "z": -0.41
    },
    {
      "x": 0.36,
      "y": 0.46,
      "z": 0.03
    },
    {
      "x": 0.34,
      "y": 0.235,
      "z": 0.65
    },
    {
      "x": 0.57,
      "y": 0.32,
      "z": 0.78
    },
    {
      "x": 0.68,
      "y": 0.7,
      "z": 0.74
    },
    {
      "x": 0.53,
      "y": 0.825,
      "z": 0.16
    },
    {
      "x": 0.41,
      "y": 0.67,
      "z": -0.31
    },
    {
      "x": 0.68,
      "y": 0.48,
      "z": -0.51
    },
    {
      "x": 1.28,
      "y": 0.36,
      "z": -0.3
    }
  ],
  "pose": 0
}
const { PI, sin, cos, tan, asin, atan2, pow, exp, floor, ceil, round, abs, min, max, sqrt, hypot, log } = Math
const tau=2*PI, rad=PI/180
const clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x))
const lerp=(a,b,t)=>a+(b-a)*t
const fract=x=>x-floor(x)
const mod=(n,d)=>(n%d+d)%d
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
function random(seed){
  let s=seed|0
  return ()=>{s=(Math.imul(s,1664525)+1013904223)|0;return (s>>>0)/4294967296}
}
const rgb=hex=>[1,3,5].map(i=>parseInt(String(hex).slice(i,i+2),16)||0)
const hex=v=>'#'+v.map(x=>round(clamp(x,0,255)).toString(16).padStart(2,'0')).join('')
const mix=(from,to,n)=>{
  const a=rgb(from),b=rgb(to)
  return hex(a.map((x,i)=>lerp(x,b[i],clamp(n))))
}
const rgba=(color,alpha)=>'rgba('+rgb(color).join(',')+','+clamp(alpha)+')'
function colors(o,defaults){
  const valid=s=>typeof s==='string'&&/^#[a-f0-9]{6}$/i.test(s)
  const pal=Array.isArray(o.colors)?o.colors.filter(valid):[]
  const seq=pal.length?pal:defaults.colors
  return i=>seq[mod(i,seq.length)]
}
function stops(paint,list){
  for(let i=0;i<list.length;i++){
    const a=list[i]
    if(typeof a==='string')paint.addColorStop(i/max(list.length-1,1),a)
    else paint.addColorStop(clamp(a[0]),a[1])
  }
  return paint
}
function circle(ctx,x,y,r,fill){
  if(!(r>0))return
  ctx.beginPath();ctx.arc(x,y,r,0,tau)
  ctx.fillStyle=fill;ctx.fill()
}
function noise(seed){
  const samples=new Float32Array(65536),pick=random(seed)
  for(let i=0;i<samples.length;i++)samples[i]=pick()
  const at=(x,y)=>samples[((y&255)<<8)+(x&255)]
  return (x,y)=>{
    const i=floor(x),j=floor(y),u=x-i,v=y-j
    const a=u*u*(3-2*u),b=v*v*(3-2*v)
    return lerp(lerp(at(i,j),at(i+1,j),a),lerp(at(i,j+1),at(i+1,j+1),a),b)
  }
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.48,1.8,0.01],"speed":[0,1.5,0.05],"seed":[0,4294967295,1],"angle":[-180,180,1],"reserve":[0.12,0.6,0.005],"copySpan":[0.32,1,0.005],"weight":[1.5,11,0.1],"depth":[0,1.65,0.01],"view":[-1,1,0.005],"clouds":[0,10,1],"density":[0,2,0.01],"grainSize":[0.45,2.4,0.01],"pose":[0,628.3185307179587,0.001]}
  for(const [key,[lo,hi,step]] of Object.entries(limits)){
    let n=Number(o[key])
    if(!Number.isFinite(n))n=defaults[key]
    o[key]=clamp(step===1?round(n):n,lo,hi)
  }
  const element=(tag,parent,name)=>{
    const node=doc.createElement(tag)
    if(name)node.className=name
    if(parent)parent.append(node)
    return node
  }
  const host=element('div',root,'view-suspended-wire')
  const canvas=element('canvas',host),ctx=canvas.getContext('2d')
  canvas.setAttribute('aria-hidden','true')
  const off=[],dispose=fn=>off.push(fn)
  const on=(node,type,fn,opts)=>{node.addEventListener(type,fn,opts);dispose(()=>node.removeEventListener(type,fn,opts))}
  const query=win.matchMedia('(prefers-reduced-motion: reduce)')
  const description=s=>{if(s){canvas.setAttribute('role','img');canvas.setAttribute('aria-label',s);canvas.removeAttribute('aria-hidden')}}
  const point=ev=>{
    const box=host.getBoundingClientRect()
    return [(ev.clientX-box.left)*w/max(box.width,.01),(ev.clientY-box.top)*h/max(box.height,.01)]
  }
  let w=1,h=1,ratio=1,reduced=query.matches,alive=true,visible=true,frame=0,last=0,wall=0,t=0
  let dirty=true,again=false,drawing=false
  const speed=()=>reduced?0:clamp(Number(o.speed)||0,0,6)
  // A decoded image or font can arrive after the host leaves the viewport.
  // Allow one static repaint. Never drive animation from an offscreen draw.
  const schedule=()=>{if(alive&&(visible||dirty&&!drawing)&&!doc.hidden&&!frame)frame=win.requestAnimationFrame(update)}
  const request=()=>{dirty=true;schedule()}
  const animate=()=>{if(!reduced){again=true;schedule()}else request()}
  function update(now){
    frame=0
    if(!alive||doc.hidden)return
    if(!visible){if(dirty)paint(0);return}
    if(!dirty&&!again&&!speed())return
    const dt=last?clamp((now-last)/1000,0,.06):0
    if(last&&!dirty&&!again&&dt<1/54){schedule();return}
    t+=dt*speed();wall+=dt;last=now
    paint(dt)
    if(speed()||again||dirty)schedule()
  }
  function paint(dt){
    again=false;dirty=false
    ctx.setTransform(ratio,0,0,ratio,0,0)
    ctx.clearRect(0,0,w,h)
    ctx.save()
    drawing=true
    try{draw(w,h,t,dt,ratio)}finally{drawing=false;ctx.restore()}
  }
  const draw=initialize()
  const resize=()=>{
    if(!alive)return
    const x=max(1,host.clientWidth),y=max(1,host.clientHeight)
    const r=min(2,win.devicePixelRatio||1,sqrt(4800000/(x*y)))
    if(x===w&&y===h&&r===ratio&&canvas.width===round(w*r))return
    w=x;h=y;ratio=r
    canvas.width=max(1,round(w*r));canvas.height=max(1,round(h*r))
    paint(0)
    if(speed()||again)schedule()
  }
  const observer=new win.ResizeObserver(resize)
  observer.observe(host)
  if(win.IntersectionObserver){
    const io=new win.IntersectionObserver(entries=>{
      visible=entries.at(-1)?.isIntersecting??true
      last=0
      if(visible&&(dirty||again||speed()))schedule()
    })
    io.observe(host)
    dispose(()=>io.disconnect())
  }
  on(query,'change',()=>{reduced=query.matches;last=0;request()})
  on(doc,'visibilitychange',()=>{last=0;if(!doc.hidden&&(dirty||again||speed()))schedule()})
  resize()
  return ()=>{
    if(!alive)return
    alive=false
    if(frame)win.cancelAnimationFrame(frame)
    observer.disconnect()
    for(const fn of off.reverse())fn()
    host.remove()
    canvas.width=canvas.height=1
  }
  function initialize(){
    const material=rgb(o.wire),glint=rgb(o.gleam),sky=rgb(o.paper)
    const fog=rgb(o.dust),tip=rgb(o.tips)
    const values=(key,n,minSize)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const sequence=values('points',64,2).filter(p=>p&&[p.x,p.y,p.z].every(Number.isFinite))
    const points=(sequence.length>=2?sequence:defaults.points).map(p=>[clamp(p.x,-1,2),clamp(p.y,-1,2),clamp(p.z,-1,1)])
    const control=o.interactive?element('div',host,'camera'):null
    host.style.backgroundColor=o.paper
    description(String(o.label||''))
    const rate=o.speed
    const start=win.matchMedia('(pointer:coarse)').matches?0:rate
    o.speed=start
    let view=null,drag=null,eye=o.view,target=o.view,origin=0
    function sync(){
     if(!control)return
     const playing=Boolean(o.speed&&!query.matches)
     control.setAttribute('aria-description','Drag horizontally or use the arrow keys to turn the view. Escape restores the original position.'+(rate&&!query.matches?' Space pauses or continues travel.':''))
     control.setAttribute('aria-valuenow',String(round(target*100)))
     control.setAttribute('aria-valuetext',(abs(target)<.005?'Center':round(100*abs(target))+'% '+(target<0?'left':'right'))+(playing?', moving':', still'))
    }
    function notify(){
      const pose=(o.pose+(t-origin))%(200*PI)
      host.dispatchEvent(new win.CustomEvent('wirechange',{bubbles:true,detail:{view:target,speed:o.speed,pose}}))
    }
    function turn(n){
     target=clamp(n,-1,1)
     o.speed=0
     sync();notify();request()
    }
    function pause(){
     if(!rate||reduced)return
     o.speed=o.speed?0:rate
     sync();notify();request()
    }
    function release(){
     if(!drag)return
     const id=drag.id
     drag=null
     if(control.hasPointerCapture(id))control.releasePointerCapture(id)
    }
    if(control){
     control.tabIndex=0
     control.setAttribute('role','slider')
     control.setAttribute('aria-label','View of the wire')
     control.setAttribute('aria-valuemin','-100')
     control.setAttribute('aria-valuemax','100')
     sync()
     on(control,'pointerdown',e=>{
       if(!e.isPrimary||e.button!==0||drag||!view)return
       drag={id:e.pointerId,x:point(e)[0],value:eye,moved:false}
       control.setPointerCapture(e.pointerId)
     })
     on(control,'pointermove',e=>{
       if(drag?.id!==e.pointerId)return
       const x=point(e)[0]
       if(!drag.moved&&abs(x-drag.x)<3)return
       drag.moved=true
       drag.value=clamp(drag.value+2*(x-drag.x)/max(1,control.clientWidth),-1,1)
       drag.x=x;turn(drag.value)
     })
     on(control,'pointerup',e=>{
       if(e.pointerId!==drag?.id)return
       if(!drag.moved)pause()
       release()
     })
     for(const name of ['pointercancel','lostpointercapture'])on(control,name,e=>{if(e.pointerId===drag?.id)release()})
     on(control,'blur',release)
     on(control,'keydown',e=>{
       if(e.altKey||e.ctrlKey||e.metaKey)return
       const step=e.shiftKey?.25:.05
       if(e.key==='ArrowLeft'||e.key==='ArrowDown')turn(target-step)
       else if(e.key==='ArrowRight'||e.key==='ArrowUp')turn(target+step)
       else if(e.key==='Home')turn(-1)
       else if(e.key==='End')turn(1)
       else if(e.key==='Escape'){release();origin=t;target=o.view;o.speed=start;sync();notify();request()}
       else if(e.key===' '&&rate&&!reduced){if(!e.repeat)pause()}
       else return
       e.preventDefault()
     })
     on(query,'change',sync)
    }
    function clear(){
     if(view)for(const layer of [view.front,view.back,view.wire,view.cover])if(layer)layer.width=layer.height=1
     view=null
    }
    dispose(()=>{clear();release()})
    function layer(w,h){
     const c=element('canvas');c.width=max(1,w);c.height=max(1,h)
     return c
    }

    // Each pocket is a deformed shell of fibers with a diffuse interior.
    // Separate mass and tip exposure so density changes the actual population.
    function cloudLayer(v,near){
     const {W,H,A,B,X,Y,S,side}=v
     const c=layer(W,H)
     if(!o.clouds||!o.density)return c
     const g=c.getContext('2d')
     const field=new Float32Array(W*H),heads=new Float32Array(W*H)
     const noiseAt=noise(o.seed+617)
     const clusters=[
      [1.04,.008,.42,1,1.26,1.05],[.21,1.16,.49,0,1.18,1.13],
      [.05,-.13,.42,0,1.27,1.05],[1.025,1.18,.44,1,1.19,1.32],
      [1.12,.60,.237,0,.93,.87],[.52,-.16,.284,0,1.31,.91],
      [.07,.155,.20,1,.76,1.08],[.57,1.07,.23,0,1.03,1.28],
      [1.08,.32,.34,1,1.07,.73],[.66,.08,.23,0,1.11,.96]
     ]
     const size=o.grainSize*clamp((S/516)**.73,.75,3.8)
     const taper=range(73,n=>range(n,i=>(1-i/n)**.61))
     function dot(x,y,r,amount){
       const x0=max(0,floor(x-r-.55)),x1=min(W-1,floor(x+r+.55))
       const y0=max(0,floor(y-r-.55)),y1=min(H-1,floor(y+r+.55))
       for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
         const a=clamp(1.05-sqrt((i+.5-x)**2+(j+.5-y)**2)/(r+.48))
         heads[i+j*W]+=amount*a
       }
     }
     for(let k=0;k<o.clouds;k++){
       const [u,v,r,front,sx,sy]=clusters[k]
       if(Boolean(front)!==near)continue
       const rand=random((o.seed+113*k)^532413)
       const R=S*r*(.88+.24*rand())
       const mx=R*sx,my=R*sy
       let cx=X+A*(side==='Right'?1-u:u)+R*(rand()-.5)*.24
       let cy=Y+B*(side==='Bottom'?1-v:v)+R*(rand()-.5)*.24
       if(k===0&&(side==='Top'||side==='Bottom')){
         cy+=(side==='Top'?1:-1)*.065*B
         cx+=.06*A
       }
       if(k===2&&side!=='Full'){
         cx=side==='Right'?.938*W:.062*W
         cy=side==='Bottom'?H+R*.28:-R*.28
       }
       const phase=rand()*6.28,turn=k*7.36+rand()*1.7
       const strength=o.density*(near?1.19:.76)*(.77+.49*rand())
       const x0=max(0,floor(cx-1.42*mx)),x1=min(W,ceil(cx+1.42*mx))
       const y0=max(0,floor(cy-1.42*my)),y1=min(H,ceil(cy+1.42*my))
       // Sample only the smooth interior on a coarser grid. Fibers and tip
       // exposure stay at the full backing resolution, including in an export.
       const pitch=clamp(round(R/90),2,8)
       const cols=ceil((x1-x0)/pitch)+1,rows=ceil((y1-y0)/pitch)+1
       if(cols<=1||rows<=1)continue
       const volume=new Float32Array(cols*rows)
       for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
         const dx=(x0+x*pitch-cx)/mx,dy=(y0+y*pitch-cy)/my
         const radius=sqrt(dx*dx+dy*dy)
         const cloud=noiseAt(2.4*dx+turn,2.4*dy+phase)-.5
         const lint=noiseAt(dx*9+phase,dy*9+turn)-.5
         const flake=noiseAt(dx*28+turn,dy*28+turn)-.5
         const shape=radius+.65*cloud+.31*lint+.16*flake
         const inner=smooth(1.23,.14,shape)
         const body=inner*(.7+.66*lint+.48*flake+.28*cloud)
         const light=clamp(.65-.47*dx-.2*dy,.19,1)
         volume[x+cols*y]=max(0,(body+.42*inner*inner)*light*strength)
       }
       for(let y=y0;y<y1;y++){
         const offset=(y-y0)/pitch,row=floor(offset),b=offset-row
         const dy=(y-cy)/my
         for(let x=x0;x<x1;x++){
           const dx=(x-cx)/mx
           if(dx*dx+dy*dy>1.92)continue
           const col=(x-x0)/pitch,i=floor(col),j=i+row*cols,a=col-i
           const top=lerp(volume[j],volume[j+1],a)
           const bottom=lerp(volume[j+cols],volume[j+cols+1],a)
           field[x+y*W]+=lerp(top,bottom,b)*(1+(rand()-.5)*(near?1.18:.57))
         }
       }
       const count=round(min(94000,R*R*.46/max(.55,size*size))*o.density)
       for(let i=0;i<count;i++){
         const a=rand()*tau,dx=cos(a),dy=sin(a),z=2*rand()-1
         const base=sqrt(1-z*z)
         const radius=base*(1+.12*sin(3*a+phase)+.08*sin(7*a-phase)+.063*sin(12*a+turn))
         const cloud=noiseAt(1.9*dx+turn,1.9*dy+phase)
         const loose=rand()<.085
         const length=radius*(.54+.35*cloud+.38*rand()+(loose?-.38*log(.007+.993*rand()):0))
         const wind=.21*sin(5*dy+phase)+.074*sin(11*dx+turn)+.24*(rand()-.5)
         const tx=cx+mx*(dx*length-dy*wind*length*length)
         const ty=cy+my*(dy*length+dx*wind*length*length)
         const light=clamp(.57-.34*dx-.17*dy+.26*z,.09,1)
         const bright=(.44+.56*rand())*light*(near?1:.7)
         const steps=min(72,round(R*(.038+.20*rand())*length))
         if(tx<-steps||ty<-steps||tx>W+steps||ty>H+steps)continue
         if(!loose&&steps>1){
           for(let s=0;s<steps;s++){
             const bend=wind*s*(2.5-s/steps)
             const x=floor(tx-s*dx+dy*bend),y=floor(ty-s*dy-dx*bend)
             if(x>=0&&y>=0&&x<W&&y<H)field[x+y*W]+=bright*.14*taper[steps][s]*size
           }
         }
         const speck=rand()
         const r=size*(.35+speck**4*1.25)*(near?1:.78)
         dot(tx,ty,r,bright*(loose?.91:.73)*(.45+1.65*speck**3))
       }
     }
     const image=g.createImageData(W,H),d=image.data
     for(let i=0;i<field.length;i++){
       if(!field[i]&&!heads[i])continue
       const mass=1-exp(-field[i]),spark=1-exp(-heads[i])
       const opacity=mass+spark*(1-mass)
       if(opacity<.002)continue
       const mix=clamp(spark/opacity+.18*mass*mass)
       const j=i*4
       for(let k=0;k<3;k++)d[j+k]=lerp(fog[k],tip[k],mix)
       d[j+3]=255*opacity
     }
     g.putImageData(image,0,0)
     return c
    }
    // Interpolate the route in space first. Projection then gives the same
    // crossing a different handedness as the viewpoint changes.
    function spline(a,b,c,d,u){
     const through=b+.5*u*((c-a)+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
     const rounded=(a+4*b+c+u*(3*(c-a)+u*(3*(a-2*b+c)+u*(3*(b-c)+d-a))))/6
     return lerp(through,rounded,.69)
    }
    function route(v,motion){
     const {A,B,S,X,Y,dpi}=v
     const xScale=v.side==='Right'?-A:A,yScale=v.side==='Bottom'?-B:B
     const yaw=.45*eye+.235*sin(motion),pitch=.19*cos(.83*motion)
     const a=o.angle*rad+.026*sin(motion*1.31)
     const c=cos(a),s=sin(a),cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch)
     const size=clamp((S/(550*dpi))**.61,.62,2.4)*dpi
     const result=[]
     const steps=max(8,round(504/(points.length-1)))
     for(let i=0;i<points.length-1;i++){
       const p=points[max(0,i-1)],q=points[i],r=points[i+1],m=points[min(points.length-1,i+2)]
       for(let j=0;j<steps+(i===points.length-2?1:0);j++){
         const u=j/steps
         const x=(spline(p[0],q[0],r[0],m[0],u)-.5)*xScale
         const y=(spline(p[1],q[1],r[1],m[1],u)-.5)*yScale
         const z=spline(p[2],q[2],r[2],m[2],u)*S*.235*o.depth
         const x0=cy*x+sy*z,z0=cy*z-sy*x,y0=cp*y-sp*z0,z1=cp*z0+sp*y
         const depth=clamp(z1/max(1,S),-.49,.49)
         const zoom=o.scale/(1-.49*depth-.084*sin(.68*motion))
         const dx=X+.5*A+(x0*c-y0*s)*zoom
         const dy=Y+.5*B+(x0*s+y0*c)*zoom
         const radius=max(.72*dpi,.5*size*o.weight*clamp(1+depth*1.65,.46,1.64))
         result.push([dx,dy,depth,radius,(i+u)/(points.length-1)])
       }
     }
     return result
    }
    // Rasterize the projected tube into a depth buffer. The narrow reflection
    // moves across its curved section, not across the whole background.
    function illuminate(v,motion){
     const {wire,frame,depth,W,H}=v,d=frame.data
     depth.fill(-3);d.fill(0)
     const path=route(v,motion)
     for(let i=0;i<path.length-1;i++){
       const [x,y,z,r,u]=path[i],[tx,ty,tz,tr]=path[i+1]
       const dx=tx-x,dy=ty-y,length=hypot(dx,dy)
       if(length<.0001)continue
       const nx=-dy/length,ny=dx/length
       const left=max(0,floor(min(x,tx)-max(r,tr)-1)),right=min(W-1,ceil(max(x,tx)+max(r,tr)))
       const top=max(0,floor(min(y,ty)-max(r,tr)-1)),bottom=min(H-1,ceil(max(y,ty)+max(r,tr)))
       const side=.44*nx-.675*ny
       const sweep=.5+.5*cos(u*tau*2.35-motion*2.04+side*2.3)
       const light=.67+.29*sweep
       const brightness=clamp(.89+.64*z,.56,1)
       for(let py=top;py<=bottom;py++)for(let px=left;px<=right;px++){
         const a=px+.5-x,b=py+.5-y
         const t=clamp((a*dx+b*dy)/(length*length))
         const distance=sqrt((a-dx*t)**2+(b-dy*t)**2)
         const radius=lerp(r,tr,t)
         const alpha=clamp(radius+.5-distance)
         if(!alpha)continue
         const key=py*W+px,k=4*key
         // Reject the rounded ends of neighboring segments before shading a join.
         const radial=distance/radius
         const dz=lerp(z,tz,t)-.084*radial*radial-.12*(1-alpha)
         if(dz<depth[key])continue
         const q=(a*nx+b*ny<0?-1:1)*min(1,radial)
         const normal=sqrt(1-q*q)
         const blur=radius*radius/(radius*radius+3.16)
         const highlight=(.66+.34*blur)*exp(-19*blur*(q-.48*side)**2)
         const edge=blur*exp(-130*blur*blur*(q+.79*side)**2)
         const flare=sweep**5*.42
         const reflection=clamp((highlight*(.58+.35*sweep)+.23*edge+flare)*brightness)
         const body=clamp(brightness*light*(.66+.36*normal+.18*side*q))
         for(let c=0;c<3;c++)d[k+c]=lerp(lerp(sky[c],material[c],body),glint[c],reflection)
         d[k+3]=255*alpha
         depth[key]=dz
       }
     }
     wire.getContext('2d').putImageData(frame,0,0)
    }
    function build(W,H,dpi){
     const side=o.copySpace==='Auto'?(W>H*1.28?'Left':'Top'):o.copySpace
     const X=side==='Left'?round(W*o.reserve):0
     const Y=side==='Top'?round(H*o.reserve):0
     const A=(side==='Right'?round(W*(1-o.reserve)):W)-X
     const B=(side==='Bottom'?round(H*(1-o.reserve)):H)-Y
     const S=max(1,min(A,B))
     const v={W,H,A,B,X,Y,S,dpi,side,wire:layer(W,H),frame:ctx.createImageData(W,H),depth:new Float32Array(W*H)}
     v.back=cloudLayer(v,false);v.front=cloudLayer(v,true)
     const w=side==='Right'?X+A:X,h=side==='Bottom'?Y+B:Y
     const dx=side==='Left'?1:side==='Right'?-1:0
     const dy=side==='Top'?1:side==='Bottom'?-1:0
     if(dx||dy){
       v.cover=layer(W,H)
       const g=v.cover.getContext('2d'),mask=g.createImageData(W,H),d=mask.data
       for(let y=0;y<H;y++)for(let x=0;x<W;x++){
         const edge=(x+.5-w)*dx+(y+.5-h)*dy
         if(edge>S*.34)continue
         const offset=abs(2*(dx?(y+.5)/H:(x+.5)/W)-1)
         const across=(offset-o.copySpan)*(dx?H:W)*.5
         // Round the falloff outside the copy rectangle without ever intruding.
         const bend=S*(dx?.115:.162)
         const gap=sqrt(max(0,edge+bend)**2+max(0,across+bend)**2)-1.414214*bend
         const feather=S*((dx?.201:.15)+.035*cos(5*offset+1.1))
         const opacity=1-smooth(0,feather,gap)
         const j=(x+W*y)*4
         d[j]=sky[0];d[j+1]=sky[1];d[j+2]=sky[2];d[j+3]=255*opacity
       }
       g.putImageData(mask,0,0)
     }
     if(control)Object.assign(control.style,{left:100*X/W+'%',right:100*(1-(X+A)/W)+'%',top:100*Y/H+'%',bottom:100*(1-(Y+B)/H)+'%'})
     return v
    }
    return(w,h,time,dt,dpi)=>{
     const W=canvas.width,H=canvas.height
     if(!view||view.W!==W||view.H!==H||view.dpi!==dpi){
       clear();view=build(W,H,dpi)
     }
     if(eye!==target){
       eye=lerp(eye,target,reduced||drag?1:1-exp(-max(.011,dt)/.089))
       if(abs(eye-target)<.00025)eye=target
       else animate()
     }
     const motion=(o.pose+time-origin)*(o.reverse?-1:1)
     const {back,front,wire,cover,S}=view
     ctx.setTransform(1,0,0,1,0,0)
     ctx.fillStyle=o.paper;ctx.fillRect(0,0,W,H)
     const shift=(eye*.027+.013*sin(motion))*S,tilt=S*.012*sin(.77*motion)
     const pad=S*.048
     ctx.drawImage(back,-pad-shift*.52,-pad-tilt*.53,W+pad*2,H+pad*2)
     illuminate(view,motion)
     ctx.drawImage(wire,0,0)
     ctx.drawImage(front,-pad+shift,-pad+tilt,W+pad*2,H+pad*2)
     if(cover)ctx.drawImage(cover,0,0)
    }
  }
}
