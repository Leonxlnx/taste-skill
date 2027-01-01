// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#14191c",
  "ink": "#f3f5ea",
  "colors": [
    "#fffaae",
    "#e2f4ff",
    "#84bdf2"
  ],
  "waves": [
    {
      "cycles": 1.75,
      "phase": 43,
      "amplitude": 0.77
    },
    {
      "cycles": 3.4,
      "phase": -60,
      "amplitude": 0.96
    },
    {
      "cycles": 0.725,
      "phase": 125,
      "amplitude": 0.78
    }
  ],
  "events": [
    0.133,
    0.37,
    0.548,
    0.838
  ],
  "primary": 2,
  "active": 3,
  "unit": "ms",
  "length": 1120,
  "grid": 21,
  "samples": 650,
  "stroke": 2,
  "fixedEvents": false,
  "axisLabel": ""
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
  const limits={"grid":[8,56,1],"samples":[12,2400,1],"active":[1,30,1],"primary":[1,10,1],"length":[1,6000,1],"stroke":[0.6,4,0.1]}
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
  const host=element('div',root,'view-waveform-with-measured-phase-intervals')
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
    let language
    try{language=Intl.getCanonicalLocales(o.locale||'en-US')[0]}catch{language='en-US'}
    const format=(v,d=0)=>v.toLocaleString(language||'en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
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
    const waves=values('waves',10),ticks=values('events',16,2).map(v=>clamp(num(v))).sort((a,b)=>a-b)
    const index=clamp(o.active-1,0,ticks.length-1)
    const fixed=o.fixedEvents===true
    const left=index?ticks[index-1]:0,right=ticks[index+1]??1
    const gap=min(.033,(right-left)*.29),low=fixed?0:left+gap,high=fixed?1:right-gap
    // Keep the slider endpoints at the two reachable positions.
    const steps=high>low?max(1,round((high-low)*(fixed?min(60000,max(20,o.length*10)):1000))):0
    const toStep=v=>steps?round(clamp((v-low)/(high-low))*steps):0
    const atStep=i=>steps?lerp(low,high,i/steps):low
    const active=cursor(steps+1,toStep(ticks[index]),x=>toStep((x/w-.054)/.892),i=>format(atStep(i)*o.length,1)+' '+o.unit,{name:o.axisLabel||(fixed?'Inspect time':'Move event '+(index+1)),click:fixed})
    if(fixed)on(root,'phase:seek',e=>{
      if(e.target===root&&Number.isFinite(e.detail))active.jump(toStep(e.detail/o.length))
    })
    return (w,h)=>{
     const probe=atStep(active())
     if(!fixed)ticks[index]=probe
     const X=v=>w*(.054+.892*v),cy=h*.505,R=h*.271,base=h*.85,top=h*.167
     const pitch=w/o.grid,focus=clamp(o.primary-1,0,waves.length-1)
     rect(0,0,w,h,paper)
     const fade=mix(paper,o.ink,.093),size=clamp(w*.026,12,16)
     for(let x=w*.5%pitch;x<w;x+=pitch)line(x,top,x,base,fade)
     for(let y=cy;y<base;y+=pitch){line(0,y,w,y,fade);if(y!==cy)line(0,cy*2-y,w,cy*2-y,fade)}
     line(0,base,w,base,rgba(o.ink,.7))
     for(let i=0;i<ticks.length;i++){
       const x=X(ticks[i]),next=X(ticks[i+1]),strong=!fixed&&i===index
       const color=strong?c(0):mix(paper,o.ink,.68)
       ctx.setLineDash(strong?[]:[4,5]);line(x,top-5,x,base,color,1);ctx.setLineDash([])
       circle(ctx,x,base,strong?6:3,color)
       if(strong){
         const label=format(ticks[i]*o.length,1)+' '+o.unit
         const limit=w*.88,pad=min(width(label,size,500,face),limit)*.5+w*.02
         txt(label,clamp(x,pad,w-pad),base+h*.082,size,c(0),500,'center',limit,face)
       }
       if(i===ticks.length-1)continue
       const span=next-x,y=h*.099,fg=(fixed?probe>=ticks[i]&&probe<=ticks[i+1]:i===index||i===index-1)?c(0):o.ink
       if(span>14){
         const n=min(5,span*.077)
         for(const [a,dir] of [[x,1],[next,-1]]){
           line(a,y-6,a,y+6,fg)
           poly([[a+dir*2,y],[a+dir*(2+n),y+n*.67],[a+dir*(2+n),y-n*.67]],fg)
         }
         line(x+3,y,next-3,y,fg)
         const str=format((ticks[i+1]-ticks[i])*o.length)+(span>size*5.7?' '+o.unit:'')
         const ww=min(width(str,size,500,smallFace,.012)+13,span-n*2-7)
         if(ww>size*1.98){
           rect((x+next-ww)*.5,y-size*.8,ww,size*1.6,paper)
           txt(str,(x+next)*.5,y,size,fg,500,'center',ww-6,smallFace,.012)
         }
       }
     }
     if(fixed){
       const label=format(probe*o.length,1)+' '+o.unit,x=X(probe),pad=min(width(label,size,500,face),w*.88)*.5+w*.02
       txt(label,clamp(x,pad,w-pad),base+h*.082,size,c(0),500,'center',w*.88,face)
     }
     for(let k=0;k<waves.length;k++){
       const i=(k+focus+1)%waves.length,curve=waves[i],Y=u=>cy-clamp(num(curve.amplitude),-1.17,1.17)*R*sin(num(curve.cycles)*tau*u+num(curve.phase)*rad)
       ctx.beginPath()
       for(let j=0;j<=o.samples;j++){const v=j/o.samples;ctx.lineTo(X(v),Y(v))}
       ink(rgba(c((i-focus+waves.length)%waves.length),i===focus?1:.72),i===focus?o.stroke:o.stroke*.56)
       if(i===focus)circle(ctx,X(probe),Y(probe),4.4,c(0))
     }
     rect(0,top,w,base-top-1,stops(ctx.createLinearGradient(0,0,w,0),[[0,paper],[.11,rgba(paper,0)],[.895,rgba(paper,0)],[1,paper]]))
     if(fixed){
       const x=X(probe)
       line(x,top,x,base,c(0),1.2)
       circle(ctx,x,base,5,c(0))
     }
    }
  }
}
