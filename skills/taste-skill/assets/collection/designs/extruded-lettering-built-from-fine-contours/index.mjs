// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.19,
  "follow": true,
  "returnHome": false,
  "label": "Change the projection of the letter contours",
  "text": "RESONANCE",
  "paper": "#f5f4fb",
  "ink": "#182954",
  "colors": [
    "#faeeef",
    "#e5f6ef"
  ],
  "weight": 480,
  "tracking": -0.034,
  "margin": 0.022,
  "capHeight": 0.322,
  "progress": 1,
  "depth": 1.04,
  "copies": 76,
  "stroke": 0.81,
  "convergence": 0.008,
  "falloff": 0.61,
  "crop": 0.082,
  "vanish": 0.47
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"weight":[290,820,10],"tracking":[-0.09,0.16,0.001],"margin":[0.008,0.19,0.001],"capHeight":[0.17,0.57,0.002],"progress":[0,1,0.005],"depth":[0.3,1.3,0.005],"copies":[6,175,1],"stroke":[0.34,2.4,0.01],"convergence":[-0.18,0.3,0.001],"falloff":[0,0.88,0.01],"crop":[0,0.29,0.001],"vanish":[-0.3,1.3,0.005]}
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
  const host=element('div',root,'view-extruded-lettering-built-from-fine-contours')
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
    const initial=[o.pointerX,o.pointerY],aim=initial.slice(),focus=aim.slice()
    const vertical=0===1
    let engaged=0,pressure=0
    function announce(){
     const index=Number(vertical)
     host.setAttribute('aria-valuenow',String(round(aim[index]*100)))
     host.setAttribute('aria-valuetext',round(aim[index]*100)+'%')
    }
    function follow(dt){
     const m=reduced||o.lag===0?1:1-exp(-max(.01,dt)/o.lag)
     focus[0]=lerp(focus[0],aim[0],m);focus[1]=lerp(focus[1],aim[1],m)
     pressure=lerp(pressure,Number(engaged),m)
     if(abs(engaged-pressure)+abs(focus[0]-aim[0])+abs(focus[1]-aim[1])>.00021)animate()
     return [focus[0],focus[1],pressure]
    }
    function destination(x,y,on){
     aim[0]=clamp(x);aim[1]=clamp(y)
     engaged=Number(on)
     announce();request()
    }
    if(o.follow){
     host.setAttribute('role','slider');host.tabIndex=0
     host.setAttribute('aria-label',o.label)
     host.setAttribute('aria-orientation',vertical?'vertical':'horizontal')
     host.setAttribute('aria-valuemin','0');host.setAttribute('aria-valuemax','100')
     host.style.touchAction=vertical?'pan-x pinch-zoom':'pan-y pinch-zoom'
     announce()
     const trace=e=>{const [x,y]=point(e);destination(x/w,y/h,true)}
     const leave=()=>{if(o.returnHome)destination(initial[0],initial[1],false);else destination(aim[0],aim[1],false)}
     on(host,'pointermove',trace)
     on(host,'pointerdown',trace)
     on(host,'pointerleave',leave)
     on(host,'pointercancel',leave)
     on(host,'blur',leave)
     on(host,'keydown',e=>{
       if(e.altKey||e.ctrlKey||e.metaKey)return
       const gap=e.shiftKey?.14:.03
       if(e.key==='Home'||e.key==='End'){const k=Number(e.key==='End');destination(vertical?aim[0]:k,vertical?k:aim[1],true)}
       else if(e.key==='Escape')destination(initial[0],initial[1],false)
       else if(e.key==='ArrowRight')destination(aim[0]+gap,aim[1],true)
       else if(e.key==='ArrowLeft')destination(aim[0]-gap,aim[1],true)
       else if(e.key==='ArrowUp')destination(aim[0],aim[1]-gap,true)
       else if(e.key==='ArrowDown')destination(aim[0],aim[1]+gap,true)
       else return
       e.preventDefault()
     })
    }else description(o.label)
    const text=String(o.text||defaults.text).trim()||defaults.text
       if(o.follow)host.setAttribute('aria-description',text)
       else description(text)
       host.style.color=o.ink
       const font=px=>o.weight+' '+px+'px '+face
       // Some variable fonts leave the join of an R or A as intersecting paths.
       // Trace the filled silhouette once so extrusion follows only visible edges.
       let previous='',outline=null
       function silhouette(m,bw,bh,fw,fh){
         const key=[m.width,bw,bh,fw,fh].join('/')
         if(previous===key&&outline)return outline
         const mag=min(4,3690/max(fw,fh),sqrt(3900000/max(fw*fh,1)))
         const sensor=element('canvas'),s=sensor.getContext('2d',{willReadFrequently:true})
         const W=sensor.width=ceil(mag*fw)+14,H=sensor.height=ceil(mag*fh)+14
         s.translate(7,7);s.scale(mag*fw/bw,mag*fh/bh)
         s.font=font(240);s.letterSpacing=(240*o.tracking)+'px'
         s.textRendering='geometricPrecision'
         s.fillText(text,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent)
         const a=s.getImageData(0,0,W,H).data
         const points=new Map()
         function edge(i,vertical){
           const id=i*2+vertical
           if(points.has(id))return points.get(id)
           const u=a[i*4+3],v=a[(i+(vertical?W:1))*4+3]
           const k=(127.5-u)/(v-u)
           const p={x:(i%W-6.5+(vertical?0:k))/mag,y:(floor(i/W)-6.5+(vertical?k:0))/mag,to:[],used:false}
           points.set(id,p);return p
         }
         function link(p,q){p.to.push(q);q.to.push(p)}
         for(let y=0;y<H-1;y++)for(let x=0;x<W-1;x++){
           const i=y*W+x,j=i*4+3
           const tl=a[j]>127,tr=a[j+4]>127,bl=a[j+W*4]>127,br=a[j+4+W*4]>127
           if(tl===tr&&tr===br&&bl===br)continue
           const edges=[]
           if(tl!==tr)edges.push(edge(i,0))
           if(tr!==br)edges.push(edge(i+1,1))
           if(br!==bl)edges.push(edge(i+W,0))
           if(bl!==tl)edges.push(edge(i,1))
           link(edges[0],edges[1])
           if(edges.length===4)link(edges[2],edges[3])
         }
         const path=new win.Path2D()
         for(const seed of points.values()){
           if(seed.used)continue
           const loop=[]
           let p=seed
           while(p&&!p.used){
             p.used=true;loop.push(p)
             p=p.to.find(q=>!q.used)
           }
           if(loop.length<3)continue
           const end=loop.length
           loop.push(seed)
           const use=new Uint8Array(end+1),stack=[[0,end]]
           while(stack.length){
             const [i,j]=stack.pop(),a=loop[i],b=loop[j],dx=b.x-a.x,dy=b.y-a.y
             let best=-1,dist=.0484/(mag*mag)
             for(let k=i+1;k<j;k++){
               const p=loop[k],rx=p.x-a.x,ry=p.y-a.y
               const f=clamp((rx*dx+ry*dy)/max(.000001,dx*dx+dy*dy))
               const d=(rx-dx*f)**2+(ry-dy*f)**2
               if(d>dist){best=k;dist=d}
             }
             if(best!==-1){
               use[best]=1
               stack.push([i,best],[best,j])
             }
           }
           path.moveTo(seed.x,seed.y)
           for(let i=1;i<end;i++)if(use[i])path.lineTo(loop[i].x,loop[i].y)
           path.closePath()
         }
         previous=key
         outline=path
         return path
       }
       return(w,h,t,dt,ratio)=>{
         const [fx,fy,pressed]=follow(dt)
         const wash=stops(ctx.createLinearGradient(w*.84,0,w*.18,h),[c(0),paper,c(1)])
         rect(0,0,w,h,wash)
         ctx.font=font(240)
         ctx.letterSpacing=(240*o.tracking)+'px'
         ctx.textAlign='left';ctx.textBaseline='alphabetic'
         ctx.textRendering='geometricPrecision'
         const m=ctx.measureText(text),bw=max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight),bh=max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
         const tw=w*(1-o.margin*2),th=clamp(h*o.capHeight,.82*tw*bh/bw,1.72*tw*bh/bw)
         const fh=min(th,h*.74),fw=min(tw,fh*bw/bh*1.36)
         const rise=h*o.margin*1.37
         const available=max(1,h-rise-fh)
         const distance=available*o.progress*o.depth*(1+o.crop+(fy-.5)*.51)
         const dx=(fx-.5)*min(.32*w,distance*.68)
         const vx=w*o.vanish,stepLimit=max(2.42,o.stroke*2.85*ratio)
         const count=distance<.28?0:min(o.copies,max(1,floor(distance*ratio*(1-o.falloff*.66)/stepLimit)))
         const path=silhouette(m,bw,bh,fw,fh)
         const x0=w/2-fw/2,y0=rise+max(0,(available-distance)*.5)
         ctx.lineJoin='round'
         ctx.strokeStyle=o.ink
         for(let j=count;j>=0;j--){
           const u=j/max(1,count),z=lerp(u,.34*u+.66*pow(u,1.82),o.falloff)
           const k=1-z*o.convergence
           const x=vx+(x0-vx)*k+dx*z
           const y=y0+distance*z+(1-k)*fh
           ctx.save()
           ctx.translate(x,y)
           ctx.scale(k,k)
           ctx.fillStyle=stops(ctx.createLinearGradient((w*.84-x)/k,-y/k,(w*.18-x)/k,(h-y)/k),[c(0),paper,c(1)])
           ctx.lineWidth=o.stroke/k
           ctx.fill(path,'evenodd')
           ctx.stroke(path)
           ctx.restore()
         }
       }
  }
}
