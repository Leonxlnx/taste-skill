// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\",sans-serif",
  "captionFont": "\"IBM Plex Mono\",monospace",
  "paper": "#fff4da",
  "ink": "#322017",
  "colors": [
    "#72260d",
    "#e3590a",
    "#236950"
  ],
  "readings": [
    {
      "name": "Shoreline restored",
      "value": "3,612",
      "unit": "m"
    },
    {
      "name": "Native trees",
      "value": "817",
      "unit": "planted"
    },
    {
      "name": "New wetland",
      "value": "74.2",
      "unit": "ha"
    }
  ],
  "particles": 9400,
  "spread": 0.087,
  "weight": 1.12,
  "radius": 0.327,
  "undulation": 0.13,
  "cycle": 4.5,
  "seed": 312,
  "speed": 0.71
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
function lettering(ctx,o){
 const family=o.font||'Inter Tight, sans-serif',face=o.captionFont||family
 function set(size,weight=500,font=family,spacing=-.018){
   ctx.font=weight+' '+max(size,.1)+'px '+font
   ctx.letterSpacing=(size*spacing)+'px'
 }
 function width(str,size,weight,font,spacing){
   set(size,weight,font,spacing)
   return ctx.measureText(String(str)).width
 }
 function txt(str,x,y,size,color,weight=500,align='center',limit=Infinity,font=family,spacing=-.018){
   if(!(size>0&&limit>0)||str==null)return
   const value=String(str)
   set(size,weight,font,spacing)
   if(limit<1e6){
     const n=ctx.measureText(value).width
     if(n>limit)set(size*limit/n,weight,font,spacing)
   }
   ctx.textAlign=align
   ctx.textBaseline='middle'
   ctx.fillStyle=color
   ctx.fillText(value,x,y+size*.012)
   ctx.letterSpacing='0px'
 }
 const cap=(str,x,y,size,color,align='center',limit=Infinity)=>txt(str,x,y,size,color,500,align,limit,face,.012)
 function rect(x,y,w,h,fill,r=0,stroke='',lw=1){
    if(!(w>0&&h>0))return
    ctx.beginPath()
    if(r>0)ctx.roundRect(x,y,w,h,min(r,w*.5,h*.5))
    else ctx.rect(x,y,w,h)
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke&&lw>0){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
 }
 const ink=(color,lw=1,end='round')=>{
   if(color&&lw>0){ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.lineCap=end;ctx.lineJoin='round';ctx.stroke()}
 }
 const line=(x,y,X,Y,color,lw=1,end='round')=>{
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ink(color,lw,end)
 }
 const poly=(points,fill='',color='',lw=1,close=!!fill)=>{
   ctx.beginPath()
   for(const [x,y] of points)ctx.lineTo(x,y)
   if(close)ctx.closePath()
   if(fill){ctx.fillStyle=fill;ctx.fill()}
   if(color)ink(color,lw)
 }
 const arc=(x,y,r,start,finish,color,lw=1,end='butt')=>{
   if(!(r>0&&abs(finish-start)>.00001))return
   ctx.beginPath();ctx.arc(x,y,r,start,finish,finish<start);ink(color,lw,end)
 }
 return {txt,cap,width,rect,line,poly,ink,arc}
}
function particles(doc,ctx,paper,cap=1200000){
 const tile=doc.createElement('canvas'),g=tile.getContext('2d')
 const bg=rgb(paper)
 let pixels,d,nx,ny,z,packed
 return {
  begin(w,h,ratio){
   z=min(ratio,sqrt(cap/(w*h)))
   const sw=max(1,round(w*z)),sh=max(1,round(h*z))
   if(sw!==nx||sh!==ny){
     nx=tile.width=sw;ny=tile.height=sh
     pixels=g.createImageData(nx,ny);d=pixels.data
     packed=new Uint32Array(d.buffer,d.byteOffset,d.length/4)
   }
   d[0]=bg[0];d[1]=bg[1];d[2]=bg[2];d[3]=255
   packed.fill(packed[0])
  },
  dot(x,y,r,ink,alpha){
   if(alpha<.001||r<.028)return
   x*=z;y*=z;r*=z
   let size=max(.55,r)
   if(x<-size||x>=nx+size||y<-size||y>=ny+size)return
   if(r<.55)alpha*=r/.55
   const x0=max(0,floor(x-size)),x1=min(nx-1,floor(x+size))
   const y0=max(0,floor(y-size)),y1=min(ny-1,floor(y+size))
   const dr=ink[0]-bg[0],dg=ink[1]-bg[1],db=ink[2]-bg[2]
   for(let i=y0;i<=y1;i++)for(let j=x0;j<=x1;j++){
     const dx=x-j-.5,dy=y-i-.5
     const w=alpha*clamp(size+.45-sqrt(dx*dx+dy*dy))
     if(!w)continue
     const k=(i*nx+j)*4
     d[k]+=w*dr;d[k+1]+=w*dg;d[k+2]+=w*db
   }
  },
  end(w,h){g.putImageData(pixels,0,0);ctx.drawImage(tile,0,0,w,h)}
 }
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"speed":[0,4,0.05],"seed":[0,4294967295,1],"particles":[400,24000,50],"spread":[0.007,0.22,0.001],"weight":[0.28,3,0.01],"radius":[0.18,0.401,0.001],"undulation":[0,0.47,0.005],"cycle":[1.6,20,0.1]}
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
  const host=element('div',root,'view-a-numeric-reading-surrounded-by-a-particle-ring')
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
    const c=colors(o,defaults),paper=o.paper
    const {txt,cap,width,rect,line,poly,ink,arc}=lettering(ctx,o)
    const num=(n,otherwise=0)=>Number.isFinite(Number(n))?Number(n):otherwise
    const values=(key,n=20,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const format=(v,d=0)=>v.toLocaleString(o.locale||'en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
    const face=o.font,smallFace=o.captionFont||face
    for(const f of new Set([face,smallFace].filter(Boolean))){
      try{doc.fonts?.load('500 16px '+f).then(request,()=>{})}catch{}
    }
    const list=values('readings'),rand=random(o.seed),plot=particles(doc,ctx,paper,2400000)
    let selected=0,prev=-1,epoch=0
    const pool=range(o.particles,()=>{
     const u=rand(),v=rand()
     return [u*tau,clamp(sqrt(-2*log(rand()+.00001))*sin(v*tau),-3.1,3.2),rand(),rand(),rand()-.5]
    })
    host.tabIndex=0;host.setAttribute('role','button');host.style.cursor='pointer'
    const move=step=>{selected=mod(selected+step,list.length);epoch=t;request()}
    on(host,'click',()=>move(1))
    on(host,'keydown',e=>{if(['Enter',' ','ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}})
    return (w,h,t,dt,scale)=>{
     const phase=(t-epoch)/o.cycle
     if(phase>=1&&list.length>1){selected=(selected+1)%list.length;epoch=t}
     const row=list[selected],unit=min(w,h),R=unit*o.radius,cx=w/2,cy=h/2
     if(prev!==selected){host.setAttribute('aria-label',row.name+', '+row.value+' '+row.unit+'. Next reading');prev=selected}
     const ease=list.length>1?smooth(.878,1,phase):0,tone=mix(c(selected),c((selected+1)%list.length),ease)
     const inks=range(16,i=>rgb(mix(tone,o.ink,i/18)))
     plot.begin(w,h,scale)
     for(const [a,d,v,z,s] of pool){
       const A=a+t*(.07+.017*s)+.06*sin(4*a+t*.59)+.022*cos(a*7-t*.85)
       const pulse=sin(A*3+t*.97)*.51+sin(A*5-t*.88)*.32+sin(A*8+t*.705)*.17
       const spread=o.spread*(.66+.48*cos(A*2+t*1.06)+v*.56+ease*.16)
       const r=R*clamp(1+d*spread+pulse*o.undulation,.61,.486/o.radius)
       const k=R*.0049*o.weight*(.43+.83*z)
       plot.dot(cx+r*cos(A),cy+r*sin(A),k,inks[floor(16*v)],clamp(.24+z*.644-.1*abs(d)))
     }
     plot.end(w,h)
     const size=R*.33
     txt(row.value,cx,cy-.005*R,size,o.ink,450,'center',R*.99,face,-.05)
     const name=row.name.toUpperCase(),base=cy-size*.768
     if(w<360){
       const f=min(.11*R,10.5),words=name.split(/\s+/)
       const lines=words.length>1&&width(name,f,500,smallFace,.012)>R*1.13
           ?[words.slice(0,ceil(words.length/2)).join(' '),words.slice(ceil(words.length/2)).join(' ')]:[name]
       lines.forEach((s,i)=>cap(s,cx,base-(lines.length-i-1)*f*1.16,f,o.ink,'center',R*1.14))
     }else cap(name,cx,base,R*.074,o.ink,'center',R*1.015)
     txt(row.unit,cx,cy+size*.695,R*.111,o.ink,470,'center',R*.66)
    }
  }
}
