// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Turn a transparent technical drawing of a twin-lens camera",
  "paper": "#f6eddf",
  "ink": "#d24a2c",
  "scale": 0.923,
  "bearing": 32,
  "elevation": 15,
  "depth": 201,
  "stroke": 1.09,
  "interior": 0.59,
  "shell": 0.105,
  "blades": 8,
  "hatch": 76,
  "focus": 15,
  "hood": true,
  "windLever": true,
  "drawing": "",
  "turn": 140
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
  const limits={"scale":[0.61,0.96,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"bearing":[-180,180,1],"elevation":[-90,90,1],"depth":[166,253,1],"stroke":[0.72,1.44,0.01],"interior":[0,0.8,0.01],"shell":[0.07,0.62,0.01],"blades":[5,15,1],"hatch":[44,118,1],"focus":[0,34,1],"turn":[10,360,1]}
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
  const host=element('div',root,'view-a-transparent-product-drawing-in-one-ink')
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
     if(o.follow)announce()
     request()
    }
    // An OBJ can provide convex faces, deliberate drafting lines or both.
    // Read the topology once. A shared mesh edge only contributes one stroke.
    function objectDrawing(source){
     const points=[],faces=[],edges=new Map()
     let minX=Infinity,minY=Infinity,minZ=Infinity,maxX=-Infinity,maxY=-Infinity,maxZ=-Infinity
     function edge(a,b,f){
      if(a===b)return
      const key=a.id<b.id?a.id+':'+b.id:b.id+':'+a.id
      let e=edges.get(key)
      if(!e){e={a,b,left:null,right:null,line:false};edges.set(key,e)}
      if(!f)e.line=true
      else if(!e.left)e.left=f
      else e.right=f
     }
     function index(token){
      const n=Number(token.split('/')[0])
      return points[n<0?n+points.length:n-1]
     }
     for(const line of source.split(/\r?\n/)){
      const [type,...args]=line.split('#',1)[0].trim().split(/\s+/)
      if(type==='v'){
       const [x,y,z]=args.map(Number)
       const valid=[x,y,z].every(Number.isFinite)
       points.push(valid?{x,y,z,id:points.length,u:0,v:0,w:0,r:0}:null)
       if(!valid)continue
       minX=min(minX,x);maxX=max(maxX,x)
       minY=min(minY,y);maxY=max(maxY,y)
       minZ=min(minZ,z);maxZ=max(maxZ,z)
      }else if(type==='l'||type==='f'){
       const p=args.map(index)
       if(p.length<2||p.includes(undefined)||p.includes(null))continue
       if(type==='l'){
        for(let i=1;i<p.length;i++)edge(p[i-1],p[i],null)
        continue
       }
       if(p.length<3)continue
       let x=0,y=0,z=0,a=p.at(-1)
       for(const b of p){
        x+=(a.y-b.y)*(a.z+b.z)
        y+=(a.z-b.z)*(a.x+b.x)
        z+=(a.x-b.x)*(a.y+b.y)
        a=b
       }
       const len=hypot(x,y,z)
       if(!len)continue
       const f={p,x:x/len,y:y/len,z:z/len,side:0,stamp:0}
       faces.push(f)
       for(const b of p){edge(a,b,f);a=b}
      }
     }
     if(!edges.size)return ()=>{}
     const vertices=points.filter(Boolean),span=max(maxX-minX,maxY-minY,maxZ-minZ)||1
     const list=Array.from(edges.values())
     for(const e of list){
      const l=e.left,r=e.right
      e.sharp=r&&l.x*r.x+l.y*r.y+l.z*r.z<.8
     }
     let radius=0
     for(const p of vertices){
      p.x=(p.x-(minX+maxX)/2)/span
      p.y=(p.y-(minY+maxY)/2)/span
      p.z=(p.z-(minZ+maxZ)/2)/span
      p.r=hypot(p.x,p.z);radius=max(radius,p.r)
     }
     // Index the projected faces in a small grid. Only nearby surfaces need
     // to be clipped against each selected line, including partially hidden ones.
     const n=clamp(ceil(sqrt(faces.length/3)),4,64)
     const cells=range(n*n,()=>[]),cell=v=>clamp(floor((v+.5)*n),0,n-1)
     const covered=[]
     let stamp=0
     function occlude(a,b,f){
      const p=f.p
      let lo=0,hi=1
      // Positive depth points towards the observer. Leave coplanar ink alone.
      const da=a.w+f.du*a.u+f.dv*a.v-f.plane+.00001
      const db=b.w+f.du*b.u+f.dv*b.v-f.plane+.00001
      if(da>=0&&db>=0)return
      if(da>0)lo=da/(da-db)
      else if(db>0)hi=da/(da-db)
      let c=p[p.length-1]
      for(let i=0;i<p.length;i++){
       const d=p[i],u=(d.u-c.u)*f.side,v=(d.v-c.v)*f.side
       const s=u*(a.v-c.v)-v*(a.u-c.u),t=u*(b.v-c.v)-v*(b.u-c.u)
       if(s<0){
        if(t<0)return
        lo=max(lo,s/(s-t))
       }else if(t<0)hi=min(hi,s/(s-t))
       if(hi<=lo)return
       c=d
      }
      let i=0
      while(i<covered.length&&covered[i+1]<lo)i+=2
      let j=i
      while(j<covered.length&&covered[j]<=hi){
       lo=min(lo,covered[j]);hi=max(hi,covered[j+1]);j+=2
      }
      covered.splice(i,j-i,lo,hi)
     }
     return (x,y)=>{
      const yaw=mod(o.bearing+o.turn*(x-.5),360)*rad,pitch=clamp(o.elevation+50*(y-.5),-90,90)*rad
      const c=cos(yaw),s=sin(yaw),d=sin(pitch),horizon=cos(pitch)
      let low=Infinity,high=-Infinity
      for(const p of vertices){
       const z=s*p.x+c*p.z
       p.u=c*p.x-s*p.z;p.v=horizon*p.y-d*z;p.w=d*p.y+horizon*z
       const r=abs(d)*p.r
       low=min(low,horizon*p.y-r);high=max(high,horizon*p.y+r)
      }
      const scale=o.scale*min(w/max(.0001,2*radius),h/max(.0001,high-low))
      ctx.translate(w/2,h/2+scale*(high+low)/2);ctx.scale(scale,-scale)
      for(const bin of cells)bin.length=0
      for(const f of faces){
       const z=s*f.x+c*f.z,nz=d*f.y+horizon*z
       f.side=nz>=0?1:-1
       if(abs(nz)<1e-8)continue
       f.du=(c*f.x-s*f.z)/nz;f.dv=(horizon*f.y-d*z)/nz
       const p=f.p[0]
       f.plane=p.w+f.du*p.u+f.dv*p.v
       let u0=p.u,u1=p.u,v0=p.v,v1=p.v,near=p.w
       for(let i=1;i<f.p.length;i++){
        const q=f.p[i]
        u0=min(u0,q.u);u1=max(u1,q.u);v0=min(v0,q.v);v1=max(v1,q.v);near=max(near,q.w)
       }
       f.u0=u0;f.u1=u1;f.v0=v0;f.v1=v1;f.near=near
       for(let i=cell(v0);i<=cell(v1);i++)for(let j=cell(u0);j<=cell(u1);j++)cells[i*n+j].push(f)
      }
      const hidden=new win.Path2D(),detail=new win.Path2D(),outline=new win.Path2D()
      for(const e of list){
       const {a,b,left,right}=e
       const border=left&&(!right||left.side!==right.side)
       if(!border&&!e.line&&!e.sharp)continue
       const du=b.u-a.u,dv=b.v-a.v
       const length2=(du*du+dv*dv)*scale*scale
       if(length2<.01)continue
       const minU=min(a.u,b.u),maxU=max(a.u,b.u),minV=min(a.v,b.v),maxV=max(a.v,b.v),far=min(a.w,b.w)
       covered.length=0
       stamp++
       scan:for(let i=cell(minV);i<=cell(maxV);i++)for(let j=cell(minU);j<=cell(maxU);j++){
        for(const f of cells[i*n+j]){
         if(f.stamp===stamp||f===left||f===right)continue
         f.stamp=stamp
         if(f.near<=far||f.u1<minU||f.u0>maxU||f.v1<minV||f.v0>maxV)continue
         occlude(a,b,f)
         if(covered[0]===0&&covered[1]===1)break scan
        }
       }
       const visible=border?outline:detail
       let start=0
       for(let i=0;i<=covered.length;i++){
        const end=covered[i]??1,path=i%2?hidden:visible
        if((end-start)**2*length2>.01){
         path.moveTo(a.u+start*du,a.v+start*dv)
         path.lineTo(a.u+end*du,a.v+end*dv)
        }
        start=end
       }
      }
      ctx.strokeStyle=o.ink;ctx.lineCap='round';ctx.lineJoin='round'
      function render(path,weight,opacity){
       ctx.lineWidth=o.stroke*weight/scale;ctx.globalAlpha=opacity;ctx.stroke(path)
      }
      if(o.interior)render(hidden,.73,.68*o.interior)
      render(detail,.83,.72)
      render(outline,1.22,.96)
     }
    }
    const model=typeof o.drawing==='string'&&o.drawing.trim()?objectDrawing(o.drawing):null
    if(model&&!options.label)o.label=o.follow?'Rotate the technical drawing':'Technical drawing of a 3D model'
    on(root,'image:seek',event=>{
     if(event.target!==root)return
     const d=event.detail
     if(d===null)return destination(initial[0],initial[1],false)
     const x=typeof d==='number'?d:d?.x
     if(Number.isFinite(x))destination(x,Number.isFinite(d?.y)?d.y:initial[1],true)
    })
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
    function orthographic(yaw,pitch,xSpan,ySpan,zSpan){
     const a=cos(yaw*rad),b=sin(yaw*rad),d=sin(pitch*rad),e=cos(pitch*rad)
     const project=(x,y,z)=>[x*a+z*b,y*e+(x*b-z*a)*d]
     const bbox=[xSpan*a+zSpan*b,ySpan*e+(xSpan*b+zSpan*a)*d]
     const S=max(.0001,min(w*o.scale/bbox[0],h*o.scale/bbox[1]))
     ctx.translate(w*.5,h*.5);ctx.scale(S,S)
     const P=(u,v,z,axis='front')=>axis==='side'?project(z,v,u):axis==='top'?project(u,z,v):project(u,v,z)
     const face=(z,fn,axis='front')=>{
      ctx.save()
      const [x,y]=P(0,0,z,axis),[X,Y]=P(1,0,z,axis),[xx,yy]=P(0,1,z,axis)
      ctx.transform(X-x,Y-y,xx-x,yy-y,x,y);fn();ctx.restore()
     }
     // The projected hull hides far edges of the solid at any allowed bearing.
     function hull(vertices){
       const points=vertices.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1])
       const half=path=>{
        const H=[]
        for(const p of path){
         while(H.length>=2){
           const [x,y]=H.at(-2),[u,v]=H.at(-1)
           if((u-x)*(p[1]-y)-(v-y)*(p[0]-x)>1e-6)break
           H.pop()
         }
         H.push(p)
        }
        H.pop();return H
       }
       return half(points).concat(half(points.reverse()))
     }
     function contour(x,y,w,h,r=0,n=9){
       const inset=min(r,w/2,h/2)
       if(!inset)return [[x,y],[x+w,y],[x+w,y+h],[x,y+h]]
       const centers=[[x+w-inset,y+inset],[x+w-inset,y+h-inset],[x+inset,y+h-inset],[x+inset,y+inset]]
       return centers.flatMap(([u,v],k)=>range(n+1,i=>[u+inset*cos((k-1+i/n)*PI*.5),v+inset*sin((k-1+i/n)*PI*.5)]))
     }
     function stock(vertices,z,depth,edge,lw,fill=paper,axis='front',back=0,front=1){
      const A=vertices.map(([x,y])=>P(x,y,z,axis)),B=vertices.map(([x,y])=>P(x,y,z+depth,axis))
      if(back){
       ctx.save();ctx.globalAlpha*=back
       poly(B,'',edge,lw,true)
       ctx.restore()
      }
      if(depth)poly(hull([...A,...B]),fill,edge,lw,true)
      if(front)poly(A,fill,edge,lw,true)
     }
     return {S,face,P,stock,contour}
    }

    return(w,h,t,dt,ratio)=>{
     const [x,y]=follow(dt)
     rect(0,0,w,h,paper)
     if(model)return model(x,y)
     const D=o.depth,z=-D/2,view=clamp(o.bearing,19,42)+22*(x-.5),elev=clamp(o.elevation,10,24)+13*(y-.5)
     const {face,S,P,stock,contour}=orthographic(view,elev,325,o.hood?475:400,D+60)
     const L=clamp(o.stroke/S,.45,1.54),small=S<1.04
     const A=alpha=>rgba(o.ink,alpha),G=alpha=>rgba(paper,alpha)
     const outline=A(.92),joint=A(.58),wash=A(.12),fine=A(.33),fog=G(o.shell)
     const nHatch=max(26,round(o.hatch*min(1,S*.68)))
     const stroke=(points,alpha=.6,weight=.86,axis='front')=>poly(points.map(p=>P(...p,axis)),'',A(alpha),L*weight)
     function block(x,y,z,w,h,d,r,main=joint,lw=1,axis='front',fill=fog,back=.45){
       stock(contour(x,y,w,h,r,9),z,d,main,L*lw,fill,axis,back)
     }
     function tube(x,y,z,r,d,col,lw=1,axis='front',fill=fog,back=.38){
       stock(contour(x-r,y-r,2*r,2*r,r,23),z,d,col,L*lw,fill,axis,back)
     }
     function knurl(x,y,z,r,d,density,axis='front',amount=.59,play=0){
       const angle=axis==='front'?atan2(-cos(view*rad)*sin(elev*rad),sin(view*rad)):axis==='side'?atan2(-sin(view*rad)*sin(elev*rad),-cos(view*rad)):-PI*.5
       for(let j=0;j<density;j++){
         const a=angle+PI*((j+.5)/density-.5),b=a+play
         stroke([[x+cos(a)*r,y+sin(a)*r,z],[x+cos(b)*r,y+sin(b)*r,z+d]],amount*.95,.84,axis)
       }
     }
     function ring(x,y,r,ink=joint,w=1){arc(x,y,r,0,tau,ink,L*w)}
     function ticks(cx,cy,r,inner,n,offset=0,col=joint,weight=.75){
      for(let i=0;i<n;i++){
       const a=tau*(i/n+offset),len=inner*(i%5===0?1.7:1)
       line(cx+r*cos(a),cy+r*sin(a),cx+(r-len)*cos(a),cy+(r-len)*sin(a),col,weight*L)
      }
     }
     function screw(x,y,r=3.7,angle=0){
       circle(ctx,x,y,r,G(.82))
       ring(x,y,r,outline,1.06)
       line(x+cos(angle)*r*.58,y+sin(angle)*r*.58,x-cos(angle)*r*.58,y-sin(angle)*r*.58,joint,L)
     }
     function gear(x,y,r,n=28){
       const points=range(n*4,i=>{const a=tau*i/(n*4),k=r-(i%4<2?2.8:0);return [x+k*cos(a),y+k*sin(a)]})
       poly(points,G(.42),outline,L*.9)
       for(const v of [3,6,r*.57,r-5])ring(x,y,v,joint)
       for(let i=0;i<6;i++)ring(x+.73*r*cos(i*tau/6),y+.73*r*sin(i*tau/6),r*.087,outline)
     }
     ctx.translate(o.windLever?-3:5,o.hood?41:-1)
     // Rear shell, film rollers, gate, focusing mirror and transmission.
     ctx.save();ctx.globalAlpha=o.interior
     block(-126,-190,-z-15,252,366,17,18,joint)
     block(-112,-169,-z-1,224,317,5,11,outline)
     for(const y of [-131,119]){
       const depth=-z-38
       tube(depth,y,104,28,-205,joint,1,'side',G(.24),.83)
       for(let i=0;i<6;i++){
        const u=depth-i*3
        stroke([[-99,y+27-(i*i*.53),u],[99,y+27-(i*i*.53),u]])
       }
       for(const end of [-99,104]){
         tube(depth,y,end,32,-4,outline,1,'side',wash)
         face(end,()=>{for(const r of [6,12,24,28])ring(depth,y,r);ticks(depth,y,28,2.4,22)},'side')
       }
     }
     for(const u of [-1,1]){
        for(let i=0;i<25;i++){
          const v=-129+10*i
          block(u*83-3,v,-z-17,6,6,1,1,joint)
        }
        block(u*73-1,-121,-z-20,2,235,2,1,joint)
     }
     for(let i=0;i<6;i++)block(-87+i*7,-31,-z-35-i*12,174-i*14,154-i*12,10,6,joint)
     const reflector=[[ -77,1,z+66],[77,1,z+66],[77,-155,-z-62],[-77,-155,-z-62]]
     poly(reflector.map(p=>P(...p)),wash,joint,L)
     for(let i=0;i<12;i++){
       const dx=i*12
       stroke([[-74+dx,1,z+66],[-74+dx,-155,-z-62]],.36)
     }
     for(const v of [-82,69]){
       for(let i=0;i<5;i++)tube(0,v,z+7+i*14,48-i*2.7,10,joint,.84)
       for(let i=0;i<8;i++){
         const u=(-.5+i/7)*72
         stroke([[u,v-32,z],[u*.4,v,z+50],[u*.82,v+36,z+103]],.43)
       }
     }
     face(117,()=>{
      gear(-4,57,38,small?18:32);gear(35,22,18,16)
      gear(-12,-27,46,small?23:40);gear(32,-80,25,24);gear(4,-115,20,19)
     },'side')
     ctx.restore()
     // A light ink wash under the image area and transmission.
     poly([[-127,-190,z],[127,-190,z],[127,-190,-z],[-127,-190,-z]].map(p=>P(...p)),A(.05))
     poly([[127,-190,z],[127,179,z],[127,179,-z],[127,-190,-z]].map(p=>P(...p)),A(.105))
     block(-127,-190,z,254,369,D,17,outline,1.46)
     for(const i of [25,D-30])block(-126,-190,z+i,252,369,3,17,joint,.82,'front',G(.013),.25)
     for(const v of [-174,141]){
       for(let j=0;j<4;j++)stroke([[-122,v+j*3,z],[122,v+j*3,z],[124,v+j*3,z+11],[124,v+j*3,-z-4]],.28)
     }
     // Registered internal chassis, film-drive spring and shutter control.
     ctx.save();ctx.globalAlpha=o.interior*.89
     for(const x of [-85,85]){
       block(x-11,-149,z+29,22,279,55,7,outline,.87,'front',wash)
       for(let i=0;i<3;i++)block(x-15,-146+i*112,z+18,30,31,24,7,outline,1)
       for(let i=0;i<2;i++){
        const v=-111+i*112
        const n=small?9:15
        for(let j=0;j<n;j++){
          const y=v+j*69/n
          tube(x,z+34,y,10.4,1.3,outline,.76,'top',G(.14))
        }
       }
     }
     for(const v of [-82,69]){
       for(let i=0;i<4;i++)block(-70+i*5,v-64+i*4,z+47+i*12,140-10*i,124-8*i,5,11,joint,.81,'front','')
     }
     face(z+9,()=>{
       gear(85,110,24,small?12:20)
       gear(-72,-98,21,small?12:19)
       gear(-78,-62,15,small?9:14)
       for(const v of [-139,136]){
         for(let i=0;i<4;i++)rect(-78+i*2,v+i*2,154-i*4,13,'',5,joint,L*.67)
       }
     })
     ctx.restore()
     for(const i of [1,5,11]){
       block(-128,-191,z+i,256,371,2,16,i===1?outline:joint,1,'front',G(.025))
     }
     block(-130,-194,-z-11,260,377,9,16,outline)
     for(const y of [-175,152]){
      for(const u of [-93,92])screwAt(u,y,z-1)
     }
     function screwAt(u,v,p){face(p,()=>screw(u,v,3.8,.72))}
     const side=129
     block(z+17,-167,side,D-32,322,-3,14,joint,1.04,'side')
     face(side,()=>{
       rect(z+27,-157,D-52,302,'',12,outline,L)
       rect(z+31,-153,D-60,294,'',11,joint,L)
       for(let i=0;i<9;i++){
         const yy=-138+i*32
         for(const u of [z+23,-z-21])if(i%2===0)screw(u,yy,2.7,.76)
       }
       if(!small){
         for(let i=0;i<38;i++){
           const t=i/37,x=z+38+(D-76)*t
           line(x,111,x+2,130,fine,.6*L)
           line(x,-141,x-1,-128,fine,.6*L)
         }
       }
     },'side')
     for(const [u,v,r,high] of [[-25,54,32,28],[22,-79,19,17]]){
       tube(u,v,side+3,r+6,-4,outline,1.27,'side')
       tube(u,v,side+high,r,-high,outline,1.24,'side',G(.52))
       knurl(u,v,side+high,r,-high*.75,round(nHatch*.64),'side',.83)
       face(side+high,()=>{
         ring(u,v,r-4,outline);ring(u,v,r-7,joint);ring(u,v,r*.46,joint)
         ticks(u,v,r-8,3,small?16:36)
         screw(u,v,4)
       },'side')
     }
     if(o.windLever){
       const u=22,v=-79
       block(u-8,v-8,side+24,16,128,-7,8,outline,1.34,'side',G(.65))
       tube(u,v,side+27,7,-4,outline,1,'side')
       tube(u,v+108,side+58,12,-36,outline,1.26,'side',G(.61))
       knurl(u,v+108,side+54,12,-25,small?7:13,'side')
       face(side+58,()=>screw(u,v+108,5),'side')
     }
     // Ground glass and the folding chimney.
     block(-126,z-1,-189,252,D+3,8,16,outline,1.32,'top')
     for(let i=0;i<3;i++)block(-105+i*4,z+12+i*4,-194-i*1.6,210-i*8,D-22-i*8,2,8,joint,1,'top')
     face(-197,()=>{
       for(let i=1;i<=5;i++){
         line(-93+31*i,z+19,-93+31*i,-z-19,fine,L)
         line(-93,z+19+(D-38)*i/6,93,z+19+(D-38)*i/6,fine,L)
       }
       ring(0,0,36);ring(0,0,38)
     },'top')
     if(o.hood){
       block(-104,-274,-z-15,208,74,5,8,outline,1.04)
       for(const sign of [-1,1]){
         const Y=sign*101
         const panel=[[Y,-201,z+16],[Y,-262,z+16],[Y,-265,0],[Y,-271,-z-16],[Y,-201,-z-16]]
         poly(panel.map(p=>P(...p)),G(.41),outline,L*1.14)
         stroke([[Y,-201,z+16],[Y,-265,0],[Y,-201,-z-16]])
         for(let j=1;j<=6;j++)stroke([[Y,-201,z+16+j*4],[Y,-265+j*4,0],[Y,-201,-z-16-j*4]],.23,.67)
       }
       block(-107,-276,z+10,214,78,6,5,outline,1.4,'front',G(.52))
       face(z+10,()=>{
        rect(-99,-269,198,62,'',5,joint,L)
        rect(-87,-263,174,49,'',5,outline,L)
        for(let i=0;i<16;i++)line(-40+5*i,-206,-40+5*i,-200,joint,L*.95)
        for(const u of [-94,94])screw(u,-245,2.5)
       })
     }
     // Faceted front plate and focusing rails.
     const front=z-21-o.focus*.44
     block(-117,-171,front,234,329,z-front,16,outline,1.46)
     for(let i=0;i<3;i++)block(-110+i*3,-163+i*3,front-i,220-6*i,313-6*i,1,13,joint,.9,'front',G(.032))
     face(front-2,()=>{
       for(const u of [-99,99]){
          for(const v of [-151,137])screw(u,v,3.9,.46)
          for(let j=0;j<(small?6:11);j++)rect(u-3,-47+j*(small?17:9),6,4,'',1.8,joint,L*.92)
       }
       for(let j=0;j<5;j++)ring(-80,-5,9-1.6*j,joint)
       rect(-38,-13,76,15,'',4,outline,L)
       for(let j=0;j<20;j++)line(-31+3.24*j,-2,-31+3.24*j,-5-(j%5===0?4:0),joint,L*.91)
     })
     for(const [v,r] of [[-82,63],[69,69]]){
       const end=front-27-o.focus*.64
       tube(0,v,front-6,r+4,5,outline,1.24)
       tube(0,v,end+7,r,front-end-13,outline,1.2,'front',G(.36))
       knurl(0,v,end+7,r,front-end-13,nHatch,'front',.74)
       tube(0,v,end,r-1,7,outline,1.47,'front',G(.48))
       face(end,()=>{
         const rr=r-19
         for(const d of [4,8,14,18])ring(0,v,r-d,d===4?outline:joint)
         ticks(0,v,r-9,2.7,small?30:70)
         circle(ctx,0,v,rr,G(.58))
         circle(ctx,0,v,rr,stops(ctx.createRadialGradient(7,v-12,8,2,v,rr),[A(.02),A(.085),A(.22)]))
         ring(0,v,rr,outline,1.2)
         if(v<0){
           for(let i=0;i<(small?8:16);i++)arc(0,v,rr-2-i*.88,.87+i*.042,3.8-i*.05,A(.63-i*.029),L*.73)
           for(let i=0;i<4;i++)arc(1,v-1,rr-8-i*1.25,4.1,5.3,A(.36),L*.79)
           ring(0,v,rr-9,fine);ring(0,v,rr*.6,fine)
         }else{
           const hole=rr*.47
           for(let j=0;j<o.blades;j++){
             const a=j/o.blades*tau,b=a+tau/o.blades
             const ps=[[hole*cos(a),v+hole*sin(a)],[hole*cos(b),v+hole*sin(b)],[rr*cos(b+.56),v+rr*sin(b+.56)],[rr*cos(a+.56),v+rr*sin(a+.56)]]
             poly(ps,A(.047+.04*(j%3)),joint,L*.78)
           }
           ring(0,v,rr-2,joint)
           for(let j=1;j<4;j++)ring(0,v,rr-j*4,fine,.68)
         }
       })
       for(const u of [-79,79]){
         tube(u,v-27,front-10,9,8,joint)
         face(front-10,()=>screw(u,v-27,5,.44))
       }
     }
    }
  }
}
