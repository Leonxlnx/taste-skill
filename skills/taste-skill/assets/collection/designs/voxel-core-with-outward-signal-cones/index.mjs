// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/studies/ringed-planet-high-contrast.png",
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "paper": "#0d111d",
  "colors": [
    "#66f8ec",
    "#2a8dec",
    "#4638c4",
    "#d8fcff"
  ],
  "label": "Rotate the pixel telescope and its connected development tools",
  "speed": 0.42,
  "seed": 1124,
  "tiles": 38,
  "depth": 5,
  "scale": 1,
  "tilt": 13,
  "azimuth": -19,
  "ports": [
    {
      "name": "Python",
      "src": "media/devicon/python.png"
    },
    {
      "name": "Blender",
      "src": "media/devicon/blender.png"
    },
    {
      "name": "React",
      "src": "media/devicon/react.png"
    },
    {
      "name": "Docker",
      "src": "media/devicon/docker.png"
    }
  ],
  "branches": 9,
  "spread": 0.178,
  "beams": 0.9,
  "portSize": 0.132,
  "solid": 0.934,
  "threshold": 0.42,
  "mask": "Alpha",
  "faceLight": 0.53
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
// Orthographic basis in physical units. Depth increases toward the eye.
function axon(ctx,X,Y,k,azimuth,elevation,roll=0){
 const a=cos(azimuth),b=sin(azimuth),s=cos(elevation),d=sin(elevation),p=cos(roll),q=sin(roll)
 const project=(x,y,z=0)=>{
    const u=(x*a-y*b)*k,v=((x*b+y*a)*d-z*s)*k
    return [X+u*p-v*q,Y+v*p+u*q,(x*b+y*a)*s+z*d]
 }
 const basis=[project(1,0,0),project(0,1,0),project(0,0,1)].map(([x,y,z])=>[x-X,y-Y,z])
 const render=(nodes,style,radius=.088)=>{
    const plan=nodes.map(n=>[n,...project(n.x,n.y,n.z)])
    plan.sort((a,b)=>a[3]-b[3]||(a[0].priority||0)-(b[0].priority||0))
    for(const [n,x,y] of plan){
       const w=n.w??n.size??1,h=n.h??n.size??1,d=n.d??n.size??1
       const sides=[w,h,d].map((k,i)=>basis[i].map(v=>v*k*.5))
       ctx.save();ctx.translate(x,y)
       for(let i=0;i<3;i++){
          const side=sides[i]
          if(abs(side[2])<.000021)continue
          const sign=Math.sign(side[2])
          const face=style(n,i,sign)
          if(!face)continue
          const u=sides[(i+1)%3],v=sides[(i+2)%3],dx=side[0]*sign,dy=side[1]*sign
          const r=min(.61,2*(n.radius??radius))
          const at=(a,b)=>[dx+u[0]*a+v[0]*b,dy+u[1]*a+v[1]*b]
          ctx.beginPath();ctx.moveTo(...at(1-r,-1))
          ctx.quadraticCurveTo(...at(1,-1),...at(1,-1+r))
          ctx.lineTo(...at(1,1-r));ctx.quadraticCurveTo(...at(1,1),...at(1-r,1))
          ctx.lineTo(...at(r-1,1));ctx.quadraticCurveTo(...at(-1,1),...at(-1,1-r))
          ctx.lineTo(...at(-1,r-1));ctx.quadraticCurveTo(...at(-1,-1),...at(r-1,-1))
          ctx.closePath()
          const {fill=face,stroke,lw=1}=face
          ctx.fillStyle=fill;ctx.fill()
          if(stroke&&lw>0){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
          if(n.face)n.face(i,sign,at,u,v)
       }
       ctx.restore()
    }
 }
 return {project,render,basis}
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.55,2.6,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"tiles":[14,58,1],"depth":[1,15,1],"tilt":[-45,45,0.5],"azimuth":[-50,50,0.5],"branches":[1,26,1],"spread":[0.05,0.51,0.01],"beams":[0.1,1,0.005],"portSize":[0.032,0.23,0.002],"solid":[0.6,1,0.005],"threshold":[0.08,0.96,0.01],"faceLight":[0.1,1,0.01]}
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
  const host=element('div',root,'view-voxel-core-with-outward-signal-cones')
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
    const imageCache=new Map()
    function load(input){
     const src=typeof input==='string'?input:input?.src
     if(!src)return null
     if(imageCache.has(src))return imageCache.get(src)
     const picture=element('img')
     if(/^https?:\/\//i.test(src))picture.crossOrigin='anonymous'
     picture.decoding='async'
     on(picture,'load',request);on(picture,'error',request)
     imageCache.set(src,picture)
     picture.src=src
     return picture
    }
    function show(image,x,y,w,h,fit='cover',posX=.5,posY=.5,context=ctx){
     if(!(image?.naturalWidth&&image.naturalHeight&&w>0&&h>0))return false
     const iw=image.naturalWidth,ih=image.naturalHeight
     const k=(fit==='contain'?min:max)(w/iw,h/ih)
     const a=min(w/k,iw),b=min(h/k,ih)
     context.drawImage(image,(iw-a)*posX,(ih-b)*posY,a,b,x+(w-a*k)*posX,y+(h-b*k)*posY,a*k,b*k)
     return true
    }
    function corner(x,y,w,h,r=0,context=ctx){
     context.beginPath()
     if(r>0)context.roundRect(x,y,w,h,min(r,w*.5,h*.5))
     else context.rect(x,y,w,h)
    }
    function crop(image,x,y,w,h,r=0,fit='cover',posX=.5,posY=.5){
     if(!(w>0&&h>0))return
     ctx.save();corner(x,y,w,h,r);ctx.clip();show(image,x,y,w,h,fit,posX,posY);ctx.restore()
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
    const art=load(o.image)
    const ports=values('ports',12).map(p=>({...p,art:load(p.src)})),n=ports.length,side=o.tiles
    let blocks=[],edge=[]
    const shades=range(3,d=>range(45,k=>{
      const z=k/44
      const val=z<.5?mix(c(2),c(1),z*2):z<.83?mix(c(1),c(0),(z-.5)/.33):mix(c(0),c(3),(z-.83)/.17)
      return d===0?mix(val,paper,.54):d===1?mix(val,paper,.33):val
    }))
    function build(){
     const A=element('canvas');A.width=A.height=side
     const b=A.getContext('2d',{willReadFrequently:true})
     b.imageSmoothingQuality='high';show(art,0,0,side,side,'contain',.5,.5,b)
     const v=b.getImageData(0,0,side,side).data,rnd=random(o.seed)
     const sample=(x,y)=>{
        if(x<0||y<0||x>=side||y>=side)return false
        const k=(y*side+x)*4,l=(v[k]*.212+v[k+1]*.715+v[k+2]*.073)/255
        return (v[k+3]/255)*(o.mask==='Alpha'?1:o.mask==='Dark ink'?1-l:l)>=o.threshold
     }
     for(let y=0;y<side;y++)for(let x=0;x<side;x++){
       if(!sample(x,y))continue
       const u=(x+.5)/side-.5,v=(y+.5)/side-.5,d=Math.hypot(u,v)
       const top=!sample(x,y-1),left=!sample(x-1,y),right=!sample(x+1,y),down=!sample(x,y+1)
       const boundary=top||left||right||down
       const depth=o.depth*(.4+.88*sqrt(max(.02,.25-d*d))*1.36)
       
       const node={x:x+.5-side*.5,y:y+.5-side*.5,z:0,w:o.solid,h:o.solid,d:depth,glint:rnd(),phase:atan2(v,u),light:clamp(.39-v*.55-u*.112+(rnd()-.5)*.167+Number(top)*.265+Number(left)*.093)}
       blocks.push(node);if(boundary)edge.push(node)
     }
    }
    return (w,h,t,dt,ratio)=>{
     const [x,y,a]=follow(dt)
     rect(0,0,w,h,paper)
     if(!art?.naturalWidth||!art.complete)return
     if(!blocks.length)build()
     if(!blocks.length){show(art,w*.22,h*.22,w*.56,h*.56,'contain');return}
     const W=min(w,h),X=w/2,Y=h/2

     const diameter=min(w*.585,h*.76)*o.scale
     const tilt=o.tilt*.01745+(y-.5)*.864-cos(t*.863)*.073,swing=o.azimuth*.01745+(x-.5)*1.23+sin(t*.725)*.111
     const A=axon(ctx,X,Y,diameter/side,swing,PI*.5-tilt)
     const glow=ctx.createRadialGradient(X,Y,0,X,Y,diameter*.825)
     stops(glow,[rgba(c(2),.201),rgba(c(1),.072),rgba(c(1),0)])
     rect(0,0,w,h,glow)
     for(const node of blocks){
        const sweep=pow(max(0,cos(t*.856+node.phase)),9)
        node.key=round(44*clamp(node.light*(.66+.6*o.faceLight)+sweep*(.101+node.glint*.343)))
     }
     const spots=edge.map(node=>A.project(node.x,node.y,node.d*.5))
     const sideLength=min(o.portSize*W*(w<h?1.056:1),W*.83/ceil(n/4))
     let frames=[]
     for(let i=0;i<n;i++){
       const k=i*tau/n+PI*1.25,dx=cos(k),dy=sin(k),lx=w*.5-sideLength*.824,ly=h*.5-sideLength*.839
       const a=(w>=h?1.035:.989),m=max(abs(dx),abs(dy))**.81
       const px=X+dx*lx/m*a,py=Y+dy*ly/m*.891
       const sx=px-X,sy=py-Y,l=max(1,hypot(sx,sy)),ux=sx/l,uy=sy/l
       const dest=(q)=>{
          let best=-Infinity,choice=spots[0],u=ux*cos(q)-uy*sin(q),v=uy*cos(q)+ux*sin(q)
          for(const [x,y,z] of spots){
           const score=(x-X)*u+(y-Y)*v-abs((y-Y)*u-(x-X)*v)*.83
           if(score>best){best=score;choice=[x,y]}
          }return choice
       }
       const shift=sin(t*.9+i)*.047
       const [ex,ey]=dest(shift),b=sideLength*.34,ax=px-ux*b,ay=py-uy*b
       const tone=c(i%2)
       const g=ctx.createLinearGradient(ax,ay,ex,ey)
       stops(g,[rgba(tone,.15*o.beams),rgba(tone,.035*o.beams),rgba(tone,.254*o.beams)])
       poly([[ax-uy*b,ay+ux*b],dest(shift+o.spread),dest(shift),dest(shift-o.spread),[ax+uy*b,ay-ux*b]],g)
       for(let j=0;j<o.branches;j++){
         const v=o.branches===1?0:j/(o.branches-1)*2-1,[bx,by]=dest(o.spread*v+shift)
         const px=ax-uy*b*v,py=ay+ux*b*v
         line(px,py,bx,by,rgba(c(3),(.11+.35*abs(v)**4)*o.beams),clamp(W*.0012,.55,2))
         if(j%3===0){
            const p=fract(t*.51+i*.234+j*.147)
            line(lerp(px,bx,p),lerp(py,by,p),lerp(px,bx,p+.025),lerp(py,by,p+.025),rgba(tone,o.beams),1.26)
         }
       }
       frames.push({px,py,port:ports[i],tone})
     }
     A.render(blocks,(node,i)=>shades[i][node.key],.04)
     for(const {px,py,port,tone} of frames){
        const s=sideLength
        rect(px-s*.5,py-s*.5,s,s,rgba(paper,.95),s*.17,rgba(tone,.58),1)
        rect(px-s*.434,py-s*.434,s*.868,s*.868,rgba(c(3),.084),s*.112)
        show(port.art,px-s*.302,py-s*.302,s*.604,s*.604,'contain')
     }
    }
  }
}
