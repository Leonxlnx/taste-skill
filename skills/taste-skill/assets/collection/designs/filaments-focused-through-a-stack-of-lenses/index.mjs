// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Bend the light passing through the glass sections",
  "paper": "#04080d",
  "ink": "#d9e8ef",
  "colors": [
    "#89adc8",
    "#c0cfe4",
    "#73baa9"
  ],
  "beam": "#f9fcd8",
  "lenses": [
    {
      "radius": 1,
      "coating": 0.77,
      "channel": 0
    },
    {
      "radius": 0.83,
      "coating": 0.04,
      "channel": 1
    },
    {
      "radius": 0.581,
      "coating": 0.53,
      "channel": 2
    },
    {
      "radius": 0.62,
      "coating": 0,
      "channel": 2
    },
    {
      "radius": 0.806,
      "coating": 0.21,
      "channel": 1
    },
    {
      "radius": 1.04,
      "coating": 0.97,
      "channel": 0
    }
  ],
  "aperture": 0.278,
  "height": 0.492,
  "waist": 0.494,
  "tilt": 0.16,
  "perspective": 0.091,
  "fan": 0.91,
  "spread": 0.936,
  "pairs": 3,
  "filament": 0.98,
  "opacity": 0.57,
  "glass": 0.62,
  "rim": 1.088,
  "light": 0.82,
  "lights": 3,
  "seed": 519,
  "speed": 0.323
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
// Resample Catmull–Rom knots at equal distances in the destination rectangle.
function spline(points,w,h,step=3,tension=1){
 const xy=points.filter(v=>Number.isFinite(v?.x)&&Number.isFinite(v?.y)).map(({x,y})=>[clamp(x,-3,4)*w,clamp(y,-3,4)*h])
 if(xy.length<2)return []
 const curve=[],smooth=(p,q,r,s,t)=>{
   const m=.5*tension*(r-p),n=.5*tension*(s-q)
   return q+t*(m+t*(3*(r-q)-2*m-n+t*(m+n-2*(r-q))))
 }
 let x=0,y=0,d=0
 for(let i=0;i<xy.length-1;i++){
   const a=xy[max(0,i-1)],b=xy[i],c=xy[i+1],e=xy[min(i+2,xy.length-1)]
   for(let j=0;j<=96;j++){
     if(i&&j===0)continue
     const u=smooth(a[0],b[0],c[0],e[0],j/96),v=smooth(a[1],b[1],c[1],e[1],j/96)
     if(curve.length)d+=hypot(x-u,y-v)
     curve.push({x:u,y:v,d});x=u;y=v
   }
 }
 const count=clamp(ceil(d/step),2,2000)
 let cursor=0
 const samples=range(count+1,i=>{
   const dist=i*d/count
   while(cursor<curve.length-2&&curve[cursor+1].d<dist)cursor++
   const a=curve[cursor],b=curve[cursor+1],t=(dist-a.d)/max(.0001,b.d-a.d)
   return {x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),d:dist,t:i/count}
 })
 for(let i=0;i<samples.length;i++){
   const a=samples[max(0,i-1)],b=samples[min(count,i+1)]
   const dx=b.x-a.x,dy=b.y-a.y,len=max(.001,hypot(dx,dy))
   Object.assign(samples[i],{nx:-dy/len,ny:dx/len,heading:atan2(dy,dx)})
 }
 return samples
}
function lineAt(samples,k){
 const t=clamp(k)*(samples.length-1),a=samples[floor(t)],b=samples[ceil(t)],f=fract(t)
 const nx=lerp(a.nx,b.nx,f),ny=lerp(a.ny,b.ny,f)
 return {x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,f),nx,ny,heading:atan2(-nx,ny)}
}
function strokeBand(g,points,amount=1){
 g.beginPath()
 for(let k=0;k<points.length;k++){
   const p=points[k],f=p.radius*amount
   g.lineTo(p.x+p.nx*f,p.y+p.ny*f)
 }
 for(let k=points.length-1;k>=0;k--){
   const p=points[k],f=points[k].radius*amount
   g.lineTo(p.x-p.nx*f,p.y-p.ny*f)
 }
 g.closePath()
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"speed":[0,4,0.05],"seed":[0,4294967295,1],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"aperture":[0.155,0.37,0.001],"height":[0.25,0.573,0.005],"waist":[0.28,0.72,0.001],"tilt":[0.055,0.33,0.001],"perspective":[0,0.16,0.001],"fan":[0.52,1.32,0.005],"spread":[0.28,1.21,0.005],"pairs":[1,9,1],"filament":[0.35,2.25,0.01],"opacity":[0.17,1,0.005],"glass":[0,1.2,0.005],"rim":[0.5,2.9,0.005],"light":[0.12,1.55,0.01],"lights":[0,7,1]}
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
  const host=element('div',root,'view-filaments-focused-through-a-stack-of-lenses')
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

      const sections=values('lenses',11)
      const rand=random(o.seed)
      const sparks=range(o.lights,i=>({path:(i*5+1)%(o.pairs*2),phase:fract(.289+i*.453+rand()*.076),rate:.17+.103*rand()}))
      function ellipse(p,half=false,front=false){
        ctx.beginPath()
        ctx.ellipse(p.x,p.y,p.rx,p.ry,0,front?0:PI,front?PI:half?tau:PI*3)
      }
      return(w,h,t,dt)=>{
        const [px,py]=follow(dt)
        rect(0,0,w,h,paper)
        const D=min(h,w*1.062),X=w*.5,Y=h*.5
        const unit=clamp(D/670,.55,1.72)
        const edge=max(.54,o.rim*unit),hair=max(.46,o.filament*unit)
        const stack=D*o.height
        const neck=clamp(o.waist+(py-.5)*.31,.255,.745)
        const first=Y-stack*.5,last=Y+stack*.5
        const bend=(px-.5)*.17
        const place=v=>v<0?lerp(first,first+stack*neck,v+1):lerp(first+stack*neck,last,v)
        const axis=u=>X+D*bend*(1-u*u)
        const disks=sections.map((s,i)=>{
          const v=sections.length<2?0:2*i/(sections.length-1)-1
          const rx=D*o.aperture*clamp(num(s.radius,1),.23,1.22)
          const ry=rx*clamp(o.tilt+v*o.perspective,.045,.367)
          return {x:axis(v),y:place(v),rx,ry,v,coat:clamp(num(s.coating,.4),0,1.25)*o.glass,tone:c(round(num(s.channel)))}
        })
        const paths=[]
        for(let i=0;i<o.pairs;i++)for(const side of [-1,1]){
          const u=(i+.48)/o.pairs
          const depth=cos(PI*u)*.74+side*.12
          const lateral=(.043+u*.802)*o.spread
          const controls=disks.map(p=>{
            const slope=lateral*(.434+.367*abs(p.v)**1.55)
            const x=p.x+side*p.rx*slope
            const y=p.y+p.ry*depth*.374
            return [x,y]
          })
          const outer=(above)=>{
            const sign=above?-1:1
            const R=D*(.163+u*.26)*o.fan
            const far=R+D*(.246+u*.1)*o.fan
            const toY=v=>Y+sign*D*v
            const foot=above?controls[0]:controls.at(-1)
            const apex=max(R,abs(foot[0]-X)+D*.093)
            const at=(a,b)=>[X+side*a,toY(b)]
            return [
              at(max(far,apex+.11*D),-.033),at(max(far*.958,apex+.089*D),.194),
              at(max(lerp(far,apex,.51),apex+.052*D),.344),at(apex,.392),
              at(lerp(apex,side*(foot[0]-X),.645),.349)
            ]
          }
          let raw=[...outer(true),...controls,...outer(false).reverse()]
          // Relax closely spaced knots before arc-length sampling.
          for(let j=0;j<2;j++){
            const out=[raw[0]]
            for(let k=1;k<raw.length;k++){
              const [a,b]=raw[k-1],[x,y]=raw[k]
              for(const s of [.19,.81])out.push([lerp(a,x,s),lerp(b,y,s)])
            }
            raw=[...out,raw.at(-1)]
          }
          const samples=spline(raw.map(([x,y])=>({x:x/w,y:y/h})),w,h,max(1.7,D/256),.92)
          paths.push({samples,side,depth,u})
        }
        const backdrop=stops(ctx.createRadialGradient(axis(0),place(0),0,X,Y,D*.533),[rgba(c(0),.044*o.glass),rgba(c(0),0)])
        rect(0,0,w,h,backdrop)
        function coat(p){
          if(p.coat<.005)return
          const {x,y,rx,ry,tone,coat}=p
          ctx.save()
          ellipse(p)
          ctx.clip()
          // A soft backlight and a narrower return on the near lip share one light direction.
          const sweep=stops(ctx.createLinearGradient(x-rx,y,x+rx,y),[
            [0,rgba(tone,.175*coat)],[.18,rgba(tone,.062*coat)],[.55,rgba(tone,.295*coat)],
            [.843,rgba(tone,.521*coat)],[1,rgba(tone,.159*coat)]
          ])
          rect(x-rx,y-ry,rx*2,ry*2,sweep)
          const reflection=stops(ctx.createLinearGradient(x,y-ry,x,y+ry),[
            [0,rgba(o.ink,.205*coat)],[.17,rgba(paper,.143*coat)],[.56,rgba(o.ink,.013*coat)],
            [.84,rgba(tone,.188*coat)],[1,rgba(o.ink,.355*coat)]
          ])
          rect(x-rx,y-ry,rx*2,ry*2,reflection)
          ctx.restore()
        }
        function lip(p,front){
          const {x,y,rx,ry,tone}=p
          const alpha=front?.82:.492
          const g=stops(ctx.createLinearGradient(x-rx,y,x+rx,y),[
            [0,rgba(tone,alpha*.5)],[.19,rgba(o.ink,alpha*.21)],
            [.67,rgba(tone,alpha*.832)],[.86,rgba(o.ink,alpha)],[1,rgba(tone,alpha*.535)]
          ])
          ellipse(p,true,front)
          ink(g,front?edge:edge*.81)
          if(front&&p.coat>.15){
            ctx.beginPath()
            ctx.ellipse(x,y+edge*1.31,rx*.998,ry,0,.151,PI-.12)
            ink(rgba(tone,p.coat*.28),edge*.89)
          }
        }
        function strand(path,index){
          const {samples,side,depth,u}=path
          const fall=max(D*.19,min(w*.48,D*(.463+.3*u)*o.fan))
          const weight=o.opacity*(.789+depth*.21)
          const g=stops(ctx.createLinearGradient(X,0,X+side*fall,0),[
            [0,rgba(o.ink,weight)],[.28,rgba(o.ink,weight*.91)],[.63,rgba(c(0),weight*.67)],
            [.85,rgba(c(0),weight*.21)],[1,rgba(c(0),0)]
          ])
          ctx.beginPath()
          for(const p of samples)ctx.lineTo(p.x,p.y)
          ink(g,hair)
          for(const spark of sparks)if(spark.path===index){
            const u=fract(spark.phase+t*spark.rate)
            const loc=lineAt(samples,u)
            const envelope=smooth(0,.14,u)*smooth(1,.86,u)*smooth(fall,fall*.55,abs(loc.x-X))
            if(envelope<.01)continue
            const radius=max(1.2,D*.00365)
            const halo=stops(ctx.createRadialGradient(loc.x,loc.y,0,loc.x,loc.y,radius*6),[
              [0,rgba(o.beam,.37*envelope*o.light)],[.39,rgba(o.beam,.119*envelope*o.light)],[1,rgba(o.beam,0)]
            ])
            circle(ctx,loc.x,loc.y,radius*6,halo)
            circle(ctx,loc.x,loc.y,radius,rgba(o.beam,envelope*o.light))
          }
        }
        for(const p of disks)lip(p,false)
        paths.forEach((v,i)=>{if(v.depth<=0)strand(v,i)})
        for(const p of disks)coat(p)
        paths.forEach((v,i)=>{if(v.depth>0)strand(v,i)})
        for(const p of disks)lip(p,true)
      }
  }
}
