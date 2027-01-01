// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"IBM Plex Mono\",monospace",
  "paper": "#191b1d",
  "colors": [
    "#f5eddb",
    "#ffbc47",
    "#b2aea4"
  ],
  "rows": [
    {
      "name": "GATE",
      "sequence": "A 17, A 17, A 19, A 19"
    },
    {
      "name": "DISTANCE",
      "sequence": "628 KM, 607 KM, 586 KM, 565 KM"
    },
    {
      "name": "ARRIVAL",
      "sequence": "19:40,19:40,19:45,19:43"
    },
    {
      "name": "ALT (FT)",
      "sequence": "24,580 | 23,960 | 23,240 | 22,830"
    }
  ],
  "columns": 18,
  "seam": 0.029,
  "rounding": 0.077,
  "interval": 3,
  "speed": 1,
  "stagger": 0.046,
  "foldTime": 0.39,
  "depth": 0.094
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
  const limits={"speed":[0,4,0.05],"columns":[8,32,1],"seam":[0.004,0.095,0.001],"rounding":[0,0.29,0.01],"interval":[1.2,12,0.1],"stagger":[0,0.16,0.002],"foldTime":[0.16,0.85,0.01],"depth":[0,0.26,0.01]}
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
  const host=element('div',root,'view-a-split-flap-board-for-live-totals')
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
    const list=values('rows',9).map(r=>({name:r.name.toUpperCase(),items:r.sequence.split(r.sequence.includes('|')?'|':',').map(t=>t.trim())}))
    const n=list.length,count=max(...list.map(r=>Array.from(r.name).length+1+max(...r.items.map(t=>Array.from(t).length))),o.columns)
    const state=(row,i)=>Array.from(row.name.padEnd(max(0,count-row.items[i%row.items.length].length),' ')+row.items[i%row.items.length])
    const duration=max(o.interval,o.stagger*(count+n)+o.foldTime+.25)
    let step=0,elapsed=0,force=false,before=-1
    function advance(){if(elapsed<duration-((n+count)*o.stagger+o.foldTime)){elapsed=duration-((n+count)*o.stagger+o.foldTime);force=true;request()}}
    host.tabIndex=0;host.setAttribute('role','button');host.style.cursor='pointer'
    on(host,'click',advance);on(host,'keydown',e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();advance()}})
    return (w,h,t,dt)=>{
     if(force&&reduced)elapsed=duration
     else elapsed+=dt*(force?max(1,speed()):speed())
     if(elapsed>=duration){elapsed=0;step++;force=false}
     if(force)animate()
     if(before!==step){
       host.setAttribute('aria-label',list.map(row=>row.name+' '+row.items[step%row.items.length]).join('. ')+'. Next readings')
       before=step
     }
     const W=min(w*.928/count,h*.82/(n*1.36)),H=1.36*W,ww=W*.94,hh=H*.93
     const left=(w-W*count)/2,top=(h-H*n)/2
     const lit=mix(paper,c(0),o.depth),shadow=mix(paper,'#000000',.49)
     rect(0,0,w,h,shadow)
     const panel=stops(ctx.createLinearGradient(0,top,0,h-top),[mix(paper,c(0),.021),shadow])
     rect(left-W*.3,top-H*.24,W*(count+.6),H*(n+.48),panel,W*.25,lit)
     const faceFill=stops(ctx.createLinearGradient(0,-hh/2,0,hh/2),[[0,lit],[.49,paper],[.5,mix(paper,lit,.57)],[1,mix(paper,shadow,.49)]])
     function half(symbol,upper,level,light,color){
       ctx.save();ctx.scale(1,max(.001,level))
       ctx.beginPath();ctx.rect(-ww*.5,upper?-hh*.5:0,ww,hh*.5);ctx.clip()
       rect(-ww*.5,-hh*.5,ww,hh,faceFill,o.rounding*ww)
       txt(symbol,0,0,H*.737,color,500,'center',ww*.91,face,0)
       if(light!==0)rect(-ww*.5,-hh*.5,ww,hh,rgba(light<0?'#000000':'#ffffff',abs(light)))
       ctx.restore()
     }
     for(let i=0;i<n;i++){
       const row=list[i],a=state(row,step),b=state(row,step+1)
       for(let j=0;j<count;j++){
         const x=left+(j+.5)*W,y=top+(i+.5)*H
         const p=clamp((elapsed-duration+o.foldTime+(count+n-i-j)*o.stagger)/o.foldTime)
         const col=j<row.name.length?c(2):i===0?c(1):c(0)
         ctx.save();ctx.translate(x,y)
         rect(-ww*.5,-hh*.5,ww,hh,shadow,o.rounding*ww)
         if(a[j]===b[j]||p===0||p===1){
           rect(-ww*.5,-hh*.5,ww,hh,faceFill,o.rounding*ww)
           txt(p===1?b[j]:a[j],0,0,H*.737,col,500,'center',ww*.91,face,0)
         }else{
           half(b[j],true,1,-.28*(1-p),col);half(a[j],false,1,-.17*p,col)
           if(p<.5)half(a[j],true,cos(PI*p),-.94*p,col)
           else half(b[j],false,-cos(PI*p),.42*(1-p),col)
         }
         rect(-ww*.5,-hh*o.seam/2,ww,max(.5,hh*o.seam),shadow)
         for(const side of [-1,1])rect(ww*(side*.5-.035),-hh*.063,ww*.07,hh*.126,shadow,1)
         ctx.restore()
       }
     }
    }
  }
}
