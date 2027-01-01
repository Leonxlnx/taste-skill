// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"IBM Plex Mono\", monospace",
  "paper": "#fff8eb",
  "colors": [
    "#344756",
    "#f7f1e7",
    "#bcbdaf",
    "#fe9b2b",
    "#91a3ad",
    "#51544e"
  ],
  "ink": "#242d34",
  "name": "Print workshop",
  "units": [
    {
      "name": "Cyan",
      "paint": "#419fae",
      "plates": 5
    },
    {
      "name": "Vermilion",
      "paint": "#de5636",
      "plates": 2
    },
    {
      "name": "Yellow",
      "paint": "#f3b945",
      "plates": 3
    },
    {
      "name": "Black",
      "paint": "#40484a",
      "plates": 4
    }
  ],
  "grid": true,
  "gantry": true,
  "rails": true,
  "lettering": true,
  "station": 2,
  "speed": 0.26,
  "angle": 34,
  "elevation": 31,
  "scale": 0.98,
  "stroke": 0.0165,
  "grain": 0.119,
  "seed": 691,
  "extraLift": 0.46,
  "space": 0.15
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
// A tile of stationary dither keeps fine tints smooth without temporal noise.
function dither(ctx,w,h,opacity,seed=1){
  if(!(opacity>0))return
  const doc=ctx.canvas.ownerDocument
  const cache=ctx.canvas.__paper
  let pattern=cache?.seed===seed?cache.pattern:null
  if(!pattern){
    const tile=doc.createElement('canvas'),s=173
    tile.width=tile.height=s
    const d=tile.getContext('2d'),pic=d.createImageData(s,s),r=random(seed)
    for(let i=0;i<pic.data.length;i+=4){
      const v=r()>.5?255:0
      pic.data[i]=pic.data[i+1]=pic.data[i+2]=v
      pic.data[i+3]=floor(255*r())
    }
    d.putImageData(pic,0,0);pattern=ctx.createPattern(tile,'repeat')
    ctx.canvas.__paper={seed,pattern}
  }
  ctx.save()
  ctx.setTransform(1,0,0,1,0,0)
  ctx.globalAlpha=clamp(opacity)*.155
  ctx.fillStyle=pattern
  ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height)
  ctx.restore()
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.55,2.6,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[19,51,0.1],"grain":[0,1,0.01],"station":[1,6,1],"elevation":[19,47,0.1],"stroke":[0.004,0.04,0.0005],"extraLift":[0,1.8,0.01],"space":[0,0.94,0.01]}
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
  const host=element('div',root,'view-a-miniature-facility-on-an-isometric-grid')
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
    function cursor(size,initial,hit,label,options={}){
      let active=clamp(round(initial),0,size-1)
      const announce=()=>{
        host.setAttribute('aria-valuenow',String(active+1))
        host.setAttribute('aria-valuetext',label(active))
        options.changed?.(active)
        request()
      }
      const jump=i=>{
        const v=clamp(round(i),0,size-1)
        if(Number.isFinite(v)&&v!==active){active=v;announce()}
      }
      host.tabIndex=0
      host.style.touchAction=options.touch||'pan-y'
      host.setAttribute('role','slider')
      host.setAttribute('aria-label',options.name||'Choose a value')
      host.setAttribute('aria-valuemin','1')
      host.setAttribute('aria-valuemax',String(size))
      const use=e=>{
        const i=hit(...point(e))
        host.style.cursor=i>=0?'pointer':''
        if(i>=0)jump(i)
      }
      on(host,'pointermove',ev=>{if(!options.click||ev.buttons===1)use(ev)})
      on(host,'pointerdown',ev=>{if(ev.button===0)use(ev)})
      on(host,'keydown',e=>{
        if(e.ctrlKey||e.altKey||e.metaKey)return
        const keys={Home:0,End:size-1,ArrowRight:active+1,ArrowLeft:active-1,ArrowDown:active-1,ArrowUp:active+1}
        if(Object.hasOwn(keys,e.key)){e.preventDefault();jump(keys[e.key])}
      })
      announce()
      return Object.assign(()=>active,{jump})
    }
    const units=values('units',6),N=units.length,pitch=2.18+o.space,L=(N-1)*pitch+6.68
    const locations=units.map((unit,i)=>(i-(N-1)*.5)*pitch)
    let hits=[]
    const pick=cursor(N,o.station-1,(x,y)=>{
     let best=Infinity,index=-1
     for(const [a,b,s,i] of hits){const d=hypot(a-x,(b-y)*.77);if(d<s&&d<best){index=i;best=d}}
     return index
    },i=>units[i].name,{name:o.name})
    const lifted=range(N,i=>i===pick()?1:0)
    const tones=new Map()
    function shade(base,side){
     if(!tones.has(base))tones.set(base,[mix(base,o.ink,.352),mix(base,o.ink,.129),mix(base,'#ffffff',.237)])
     return tones.get(base)[side]
    }
    return(w,h,t,dt,ratio)=>{
     rect(0,0,w,h,paper);hits=[]
     const A=rad*o.angle,E=rad*o.elevation,depth=7.1,ht=4.78
     const K=min(w*.889/(L*cos(A)+depth*sin(A)),h*.901/((L*sin(A)+depth*cos(A))*sin(E)+ht*cos(E)))*o.scale
     const sh=K*o.stroke,iso=axon(ctx,w/2,h/2+K*1.72*cos(E),K,A,E),P=iso.project
     const outline=rgba(o.ink,.874)
     const line3=(p,q,col=o.ink,n=.029)=>{const a=P(...p),b=P(...q);line(a[0],a[1],b[0],b[1],col,max(.34,K*n))}
     const shape=(list,fill,edge=outline,n=sh)=>poly(list.map(p=>P(...p)),fill,edge,n,true)
     function bar(x,y,z,W,H,D,col){
        const u=W*.5,v=H*.5,X=x-u,Y=y-v,a=x+u,b=y+v,d=z+D
        shape([[X,b,z],[a,b,z],[a,b,d],[X,b,d]],shade(col,1))
        shape([[a,Y,z],[a,b,z],[a,b,d],[a,Y,d]],shade(col,0))
        shape([[X,Y,d],[a,Y,d],[a,b,d],[X,b,d]],shade(col,2))
     }
     const loop=(x,y,z,r,color,from=0,to=tau,fill=true)=>{
       const p=range(45,k=>{const theta=lerp(from,to,k/44);return [x+r*cos(theta),y,z+r*sin(theta)]})
       if(fill)shape(p,color);else poly(p.map(q=>P(...q)),'',color,max(.5,sh))
     }
     function roll(x,y,z,len,r,col,spinner=false){
        const y0=y-len*.5,y1=y+len*.5
        const a=atan2(-cos(A)*sin(E),sin(A)*cos(E))
        const b=a+PI
        const s=(y,t)=>[x+r*cos(t),y,z+r*sin(t)]
        loop(x,y0,z,r,col)
        const rings=range(21,k=>lerp(a,b,k/20))
        for(let i=0;i<20;i++){
            const l=rings[i],m=rings[i+1],light=cos(l-1.969)
            const paint=light>.4?mix(col,'#ffffff',(light-.4)*.68):mix(col,o.ink,(.4-light)*.42)
            shape([s(y0,l),s(y0,m),s(y1,m),s(y1,l)],paint,paint,sh*.68)
        }
        for(const angle of [a,b])line3(s(y0,angle),s(y1,angle),outline,o.stroke)
        loop(x,y1,z,r,shade(col,1));loop(x,y1+.007,z,r*.3,c(0));loop(x,y1+.016,z,r*.15,c(1))
        if(spinner)line3([x+r*.41*cos(t*5),y1+.02,z+r*.41*sin(t*5)],[x+r*.856*cos(t*5),y1+.02,z+r*.856*sin(t*5)],o.ink,.041)
     }
     const deck=c(2),shell=c(4),safety=c(3),metal=c(0),white=c(1),end=L*.5
     if(o.grid)for(let i=-28;i<=28;i++){
        line3([-30,i,-.15],[30,i,-.15],rgba(metal,.103),.012)
        line3([i,-30,-.15],[i,30,-.15],rgba(metal,.103),.012)
     }
     shape([[-end+.26,-3.05,-.27],[end+.45,-3.05,-.27],[end+.45,3.55,-.27],[-end+.26,3.55,-.27]],rgba(o.ink,.155),'')
     bar(0,0,-.214,L,6.51,.233,deck)
     for(let i=-end+.424;i<end-.3;i+=.844)line3([i,-3.2,.026],[i,3.23,.026],rgba(o.ink,.23),.011)
     for(let i=-3;i<=3;i++)line3([-end,i,.026],[end,i,.026],rgba(o.ink,.25),.012)
     bar(0,-2.16,.037,L-.27,1.61,.26,shell)
     if(o.rails){
      for(let i=0;i<=N+2;i++){
       const x=lerp(-end+.246,end-.246,i/(N+2));bar(x,-2.876,.31,.05,.058,.89,metal)
      }
      for(const z of [.693,1.17])bar(0,-2.876,z,L-.374,.055,.05,safety)
     }
     if(o.gantry){
        for(const x of [-end+.49,end-.49]){
          bar(x,-2.39,.317,.55,.49,.28,metal);bar(x,-2.39,.59,.185,.21,3.56,shell)
          bar(x+.068,-2.26,.59,.053,.04,3.57,metal)
          for(let j=0;j<4;j++)bar(x,-2.387,.67+j*.17,.194,.23,.077,j%2?safety:metal)
        }
        bar(0,-2.39,4.102,L-.48,.45,.332,metal)
        bar(0,-2.39,4.465,L-.45,.216,.043,white)
        line3([-end+.246,-2.145,4.245],[end-.246,-2.145,4.245],white,.027)
        const u=.5+.46*sin(t*1.537-.765),x=lerp(-end+.87,end-.87,u),drop=.593+.859*(1-u)
        bar(x,-2.196,4.051,.845,.534,.369,safety)
        for(const s of [-1,1])line3([x+s*.2,-1.92,4.122],[x,-1.92,3.782-drop],metal,.031)
        bar(x,-1.92,3.663-drop,.51,.211,.152,safety)
     }
     bar(0,.01,.068,L-.468,2.38,.196,metal)
     bar(0,.01,.318,L-.48,1.95,.542,shell)
     for(const j of [-1,1])bar(0,j*1.033,.78,L-.48,.075,.119,metal)
     bar(0,0,.898,L-.495,1.89,.038,white)
     for(let j=0;j<11;j++){
       const x=(fract(j/11+t*.157)-.5)*(L-.627)
       if(x<locations[0])continue
       const layer=clamp(floor((x-locations[0])/pitch),0,N-1)
       bar(x,.01,.946,.391,1.228,.015,units[layer].paint||safety)
     }
     roll(-end+1.12,-.06,1.55,1.981,.723,white,true)
     for(const s of [-1,1])bar(-end+1.12,s*1.151,.259,.356,.169,1.28,metal)
     bar(-end+1.12,1.175,1.499,.439,.249,.127,safety)
     for(let i=0;i<N;i++){
        const x=locations[i],p=units[i],tint=p.paint||safety,active=i===pick(),level=Number(active)
        lifted[i]=lerp(lifted[i],level,reduced?1:1-exp(-max(.012,dt)*13))
        if(abs(lifted[i]-level)>.001)animate()
        const lift=o.extraLift*lifted[i],step=clamp(round(num(p.plates,3)),1,7)
        const [u,v]=P(x,.6,1.717+lift)
        hits.push([u,v,1.606*K,i])
        bar(x,-1.128,.221,1.66,.35,1.831,shell)
        roll(x,0,1.516,2.215,.525,tint,true)
        roll(x-.384,0,2.194+lift,2.216,.282,shell,true)
        roll(x+.284,0,2.165+lift,2.216,.316,metal,true)
        bar(x,0,2.47+lift,1.68,2.667,.305,tint)
        bar(x,.035,2.801+lift,1.051,2.185,.101,metal)
        for(let j=0;j<step;j++)bar(x+.031,lerp(-.871,.876,(j+.5)/step),2.924+lift,.868,1.507/step,.043,tint)
        for(const s of [-1,1]){
           bar(x+s*.751,1.141,.267,.18,.24,2.157+lift,metal)
           bar(x+s*.751,1.285,.359,.079,.047,2.051+lift,white)
        }
        bar(x,1.153,.214,1.633,.439,.648,tint)
        bar(x,1.399,.309,.884,.043,.376,metal)
        for(let j=0;j<5;j++)line3([x-.357,1.429,.349+j*.064],[x+.357,1.429,.349+j*.064],shell,.018)
        bar(x,1.277,2.321+lift,1.702,.24,.347,tint)
        const p0=P(x,1.419,2.483+lift)
        if(o.lettering){
         ctx.save();ctx.translate(p0[0],p0[1])
         ctx.transform(cos(A),sin(A)*sin(E),0,cos(E),0,0)
         txt(String(p.name).toUpperCase(),0,0,K*.213,white,650,'center',K*1.418,face,.027);ctx.restore()
        }
        bar(x+.623,-1.015,2.771+lift,.067,.067,.39,metal)
        bar(x+.623,-1.015,3.169+lift,.144,.151,.22,active?'#4ef89b':safety)
        line3([x,1.75,.046],[x,2.329,.046],white,.055)
     }
     const x=end-1.152
     bar(x,.045,.953,1.374,1.914,.162,metal)
     for(let j=0;j<9;j++)bar(x-j*.002,.002,1.13+j*.055,1.255,1.856,.046,j%2?white:c(2))
     for(let i=0;i<N;i++)bar(x-.529+(i+.5)*1.102/N,.071,1.651,1.045/N,1.371,.016,units[i].paint||safety)
     bar(x,.972,.331,.762,.385,1.531,shell)
     bar(x,1.189,1.152,.661,.195,.41,metal)
     bar(x,1.3,1.211,.503,.046,.289,'#86ddc5')
     for(let j=0;j<4;j++)bar(x-.209+j*.143,1.21,.762,.069,.101,.063,j===0?safety:metal)
     bar(0,2.444,.046,L-.333,.865,.089,c(5))
     for(const z of [.25,.294])bar(0,2.706,z,L-.317,.045,.045,safety)
     for(let i=0;i<39;i++){
        const v=lerp(-end+.314,end-.333,i/38)
        line3([v,2.082,.141],[v,2.819,.141],rgba(white,.51),.019)
     }
     if(o.rails){
        for(let i=0;i<=N+2;i++){
          const X=lerp(-end+.188,end-.188,i/(N+2))
          bar(X,2.922,.037,.091,.094,.938,metal)
          bar(X,2.922,.032,.236,.227,.091,metal)
        }
        for(const z of [.538,.922])bar(0,2.922,z,L-.226,.077,.064,safety)
     }
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
