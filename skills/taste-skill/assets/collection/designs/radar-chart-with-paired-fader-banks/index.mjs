// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#15191d",
  "colors": [
    "#80face",
    "#c3fff4",
    "#558bff"
  ],
  "ink": "#edf3f5",
  "axis": [
    {
      "name": "Bass",
      "level": 76
    },
    {
      "name": "Drive",
      "level": 46
    },
    {
      "name": "Focus",
      "level": 91
    },
    {
      "name": "Space",
      "level": 33
    },
    {
      "name": "Air",
      "level": 84
    },
    {
      "name": "Echo",
      "level": 42
    }
  ],
  "step": 1,
  "budget": 0,
  "layers": 5,
  "light": 0.48,
  "fill": 0.17,
  "unit": "%",
  "labels": true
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
  const limits={"step":[1,10,1],"budget":[0,1000,1],"layers":[1,10,1],"light":[0,1,0.01],"fill":[0,0.8,0.01]}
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
  const host=element('div',root,'view-radar-chart-with-paired-fader-banks')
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
    const axes=values('axis',10,3),n=axes.length,lo=ceil(n/2)
    const levels=axes.map(entry=>clamp(round(num(entry.level)/o.step)*o.step,0,100))
    const used=()=>levels.reduce((a,b)=>a+b,0)
    const can=i=>o.budget?clamp(floor((o.budget-used()+levels[i])/o.step)*o.step,0,100):100
    if(o.budget&&used()>o.budget){
     const k=o.budget/used()
     for(let i=0;i<n;i++)levels[i]=floor(levels[i]*k/o.step)*o.step
    }
    const sliders=axes.map((axis,i)=>{
     const input=element('input',host,'axis-fader')
     input.type='range';input.min=0;input.max=100;input.step=o.step;input.value=levels[i]
     input.setAttribute('aria-label',axis.name)
     input.setAttribute('aria-valuetext',levels[i]+o.unit)
     on(input,'input',()=>{
       input.value=levels[i]=min(can(i),Number(input.value))
       input.setAttribute('aria-valuetext',levels[i]+o.unit)
       host.dispatchEvent(new win.CustomEvent('levelschange',{bubbles:true,detail:[...levels]}))
       request()
     })
     on(input,'focus',request);on(input,'blur',request)
     return input
    })
    return (w,h)=>{
     rect(0,0,w,h,paper)
     const compact=w<h*1.3,band=compact?h*.627:h,cell=compact?w*.93/n:w*.245/lo
     const cx=w*.5,cy=band*.508,R=min(w*(compact?.336:.173),band*.358)
     const shade=mix(paper,o.ink,.22),soft=mix(paper,o.ink,.68)
     const xy=(i,r)=>[cx+r*sin(tau*i/n),cy-r*cos(tau*i/n)]
     const mark=clamp(R*.086,10,18)
     for(let row=1;row<=o.layers;row++)poly(range(n,i=>xy(i,row*R/o.layers)),'',mix(paper,o.ink,row===o.layers?.41:.16),.95,true)
     for(let i=0;i<n;i++){
       const [x,y]=xy(i,R),[lx,ly]=xy(i,R+mark*1.32)
       line(cx,cy,x,y,shade,.88)
       if(o.labels)cap(axes[i].name.toUpperCase(),lx,ly,mark,soft,'center',min(R*.79,w*.153))
     }
     const contour=levels.map((level,i)=>xy(i,R*level/100))
     const g=ctx.createLinearGradient(cx-R,cy-R,cx+R,cy+R)
     stops(g,[rgba(c(0),o.fill*2),rgba(c(2),o.fill*.22)])
     ctx.shadowBlur=o.light*31*ratio;ctx.shadowColor=c(0)
     poly(contour,g,c(0),1.85)
     ctx.shadowBlur=0
     for(let i=0;i<n;i++){
        const [x,y]=contour[i],d=clamp(R*.043,4,9)
        rect(x-d/2,y-d/2,d,d,c(1))
        const col=i<lo?i:i-lo
        const base=i<lo?w*.152:w*.848
        const X=compact?w*.5+(i-(n-1)/2)*cell:base+(col-((i<lo?lo:n-lo)-1)/2)*cell
        const top=compact?h*.72:h*.185,bottom=h*(compact?.91:.816),H=bottom-top,Y=bottom-H*levels[i]/100
        const k=min(cell*.41,H*.163),a=max(2,k*.12)
        const active=doc.activeElement===sliders[i]
        if(active)rect(X-cell*.4,top-12,cell*.8,H+24,'',3,c(0),1)
        for(let j=0;j<=20;j++){
          const ypos=top+H*j/20
          line(X-k*(j%5===0?.85:.58),ypos,X+k*(j%5===0?.85:.58),ypos,j%5===0?shade:mix(paper,o.ink,.137),.9)
        }
        rect(X-a*.85,top-a,a*1.7,H+a*2,mix(paper,'#000000',.68),a)
        rect(X-a*.44,Y,a*.88,bottom-Y,c(0),a)
        const gradient=ctx.createLinearGradient(X,Y-k*.32,X,Y+k*.32)
        stops(gradient,['#c8d6db','#445058','#313638','#65757e','#15181d'])
        rect(X-k*.515,Y-k*.326,k*1.03,k*.652,gradient,2,'#0e1114',1.25)
        line(X-k*.495,Y,X+k*.495,Y,c(1),max(k*.05,1.3))
        cap(levels[i]+o.unit,X,top-(compact?h*.052:h*.09),min(cell*.285,compact?16:21),c(0),'center',cell*.91)
        txt(axes[i].name,X,bottom+(compact?h*.052:h*.082),min(max(9.5,cell*.235),compact?14:18),o.ink,490,'center',cell*.94)
        Object.assign(sliders[i].style,{left:X-cell*.39+'px',width:cell*.78+'px',top:top-8+'px',height:H+16+'px'})
     }
    }
  }
}
