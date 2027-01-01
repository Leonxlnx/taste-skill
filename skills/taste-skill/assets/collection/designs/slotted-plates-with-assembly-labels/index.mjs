// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"IBM Plex Mono\", monospace",
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "paper": "#faf9f7",
  "ink": "#282526",
  "colors": [
    "#2838bb",
    "#ed7542",
    "#9bd7d1",
    "#556eff",
    "#983b12"
  ],
  "label": "Slide the slotted color filters apart",
  "scale": 1,
  "expansion": 0.58,
  "heading": -17,
  "turn": 27,
  "thickness": 0.088,
  "opacity": 0.558,
  "speed": 0.19,
  "leaderLength": 0.78,
  "labels": true,
  "parts": [
    {
      "label": "Emitter",
      "size": 0.857,
      "shape": "Disk",
      "ink": 0,
      "cross": true
    },
    {
      "label": "Diffuser",
      "size": 1.04,
      "shape": "Disk",
      "ink": 2,
      "cross": false
    },
    {
      "label": "Receiver",
      "size": 0.901,
      "shape": "Plate",
      "ink": 1,
      "cross": true
    }
  ]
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
  const limits={"scale":[0.55,2.6,0.01],"speed":[0,4,0.05],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"expansion":[0,1,0.005],"heading":[-42,42,1],"turn":[-40,47,1],"thickness":[0.025,0.213,0.002],"opacity":[0.201,0.94,0.001],"leaderLength":[0.12,1,0.005]}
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
  const host=element('div',root,'view-slotted-plates-with-assembly-labels')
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
    const parts=values('parts',6)
    function outline(shape,k,sign){
      const inner=k*.55,points=[]
      if(shape==='Plate'){
       for(let i=0;i<4;i++){
         const a=PI*.5*i,dx=i===0||i===3?.857:-.857,dy=i===0||i===1?.7:-.7
         for(let j=0;j<=7;j++){const v=a+PI*.5*j/7;points.push([dx+.143*cos(v),dy+.143*sin(v)])}
       }
       points.push([1,-inner],[0,-inner],[0,inner],[1,inner])
      }else if(shape==='Diamond'){
       points.push([1-inner,inner],[0,1],[-1,0],[0,-1],[1-inner,-inner],[0,-inner],[0,inner])
      }else{
       const theta=asin(min(.951,inner))
       for(let i=0;i<=80;i++){const a=lerp(theta,tau-theta,i/80);points.push([cos(a),sin(a)])}
       points.push([0,-inner],[0,inner])
      }
      return points.map(([a,b])=>[a*sign,b])
    }
    function acrylic(pos,A,B,Z,s,shade,pts,unit){
      const border=mix(shade,o.ink,.571)
      const on=(p,z)=>[pos[0]+A[0]*p[0]*s+B[0]*p[1]*s+Z[0]*z,pos[1]+A[1]*p[0]*s+B[1]*p[1]*s+Z[1]*z]
      const half=o.thickness*unit*.5*(Z[2]>0?1:-1)
      const near=pts.map(p=>on(p,half)),far=pts.map(p=>on(p,-half))
      poly(far,rgba(shade,.17),rgba(border,.351),.78)
      const low=mix(shade,o.ink,.311),hi=mix(shade,'#ffffff',.54)
      for(let i=0;i<pts.length;i++){
        const j=(i+1)%pts.length,v=near[i],d=near[j]
        const l=atan2(d[1]-v[1],d[0]-v[0]),p=(.5+.499*cos(l*.997+.6))
        const color=p>.78?mix(shade,hi,(p-.78)/.22):mix(low,shade,.15+.87*p)
        poly([far[i],far[j],d,v],rgba(color,.79),rgba(color,.6),.54)
      }
      const face=stops(ctx.createLinearGradient(pos[0]-.67*s,pos[1]-.65*s,pos[0]+s,pos[1]+s),[[0,rgba(hi,o.opacity*.85)],[.34,rgba(shade,o.opacity)],[.66,rgba(low,o.opacity)],[1,rgba(hi,o.opacity)]])
      poly(near,face,rgba(border,.77),max(.55,s*.0057))
      ctx.save();ctx.clip()
      ctx.globalCompositeOperation='screen'
      poly(near,'',rgba('#ffffff',.42),max(1,s*.026))
      ctx.restore()
      return near
    }
    return (w,h,t,dt,ratio)=>{
     const [x,y,a]=follow(dt),N=parts.length
     rect(0,0,w,h,paper)
     const compact=w<h*1.25,expansion=clamp(lerp(o.expansion+.07*sin(t*4.7),x,a))
     const turn=rad*o.turn+(y-.5)*a*1.13+.09*sin(t*3.1)
     const heading=o.heading*rad*(compact?1.69:1),u=cos(heading),v=sin(heading)
     const depth=.526,front=sqrt(1-depth*depth)
     const A=[u*front,v*front,depth]
     const cross=q=>[-v*cos(q)-u*depth*sin(q),u*cos(q)-v*depth*sin(q),front*sin(q)]
     const B=cross(turn),Z=cross(turn+PI/2)
     const size=min(w/(2.22+max(0,N-1)*(1.441+expansion*.515)*abs(u)),h/((o.labels?3.09:2.27)+(N-1)*(1.37+expansion*.6)*abs(v)))*o.scale
     const step=size*(1.281+expansion*.664)
     const leaders=[]
     for(let i=0;i<N;i++){
       const part=parts[i],pos=i-(N-1)/2,d=pos*step,cx=w*.5+d*u,cy=h*.5+d*v
       const s=size*clamp(num(part.size,1),.312,1.43),ink=clamp(round(num(part.ink,i)),0,127),split=part.cross?expansion*size*.187:0
       const faces=[]
       if(part.cross)faces.push(...acrylic([cx-split*u,cy-split*v],A,Z,B,s*.927,c(ink+1),outline(part.shape==='Plate'?'Diamond':'Disk',o.thickness*size/(s*.927),1),size))
       faces.push(...acrylic([cx+split*u,cy+split*v],A,B,Z,s,c(ink),outline(part.shape,o.thickness*size/s,-1),size))
       let low=i%2===1
       if(N===3)low=i===1
       const direction=low?1:-1
       const anchor=faces.reduce((best,p)=>p[1]*direction>best[1]*direction?p:best,faces[0])
       leaders.push({part,i,anchor,low,cx,cy})
     }
     if(!o.labels)return
     const sizeText=clamp(min(w*.0135,h*.036),10,21)
     for(const {part,i,anchor:[X,Y],low,cx,cy} of leaders){
        const W=min(w*.82,w/N*(compact?1.46:1.11))
        const sign=low?1:-1,offset=(low?h*.924:h*.076)
        const ax=clamp(cx,W*.5+3,w-W*.5-3)
        const ay=clamp(lerp(Y+sizeText*1.548*sign,offset,o.leaderLength),sizeText*1.23,h-sizeText*1.23)
        const d=ay-sign*sizeText*.879
        poly([[X,Y],[X,d-.43*(d-Y)],[ax,d]],'',rgba(o.ink,.632),.791)
        circle(ctx,X,Y,max(1.7,sizeText*.149),o.ink)
        txt(part.label,ax,ay,sizeText,o.ink,500,'center',W*.881,face,.002)
     }
    }
  }
}
