// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#f8f8f6",
  "ink": "#292828",
  "colors": [
    "#d8dbd5",
    "#4a746c",
    "#ed7339",
    "#408fbc",
    "#9578bc"
  ],
  "timeUnit": "ms",
  "items": [
    {
      "name": "Request",
      "parent": 0,
      "start": 0,
      "end": 500,
      "ticks": "110 221 389"
    },
    {
      "name": "Network",
      "parent": 1,
      "start": 5,
      "end": 131,
      "ticks": "37 65"
    },
    {
      "name": "Server",
      "parent": 1,
      "start": 124,
      "end": 453,
      "ticks": "228 387"
    },
    {
      "name": "Headers",
      "parent": 3,
      "start": 126,
      "end": 180,
      "ticks": "143"
    },
    {
      "name": "Lookup",
      "parent": 3,
      "start": 142,
      "end": 286,
      "ticks": "181 226 240"
    },
    {
      "name": "Read",
      "parent": 5,
      "start": 164,
      "end": 241,
      "ticks": "183 216"
    },
    {
      "name": "Decode",
      "parent": 5,
      "start": 241,
      "end": 281,
      "ticks": "259"
    },
    {
      "name": "Render",
      "parent": 3,
      "start": 236,
      "end": 423,
      "ticks": "279 395"
    },
    {
      "name": "Fonts",
      "parent": 8,
      "start": 290,
      "end": 359,
      "ticks": "329"
    },
    {
      "name": "Images",
      "parent": 8,
      "start": 333,
      "end": 416,
      "ticks": "363 403"
    },
    {
      "name": "Write",
      "parent": 1,
      "start": 459,
      "end": 496,
      "ticks": "472"
    }
  ],
  "focus": 5,
  "thickness": 0.527,
  "pack": true,
  "showLinks": true,
  "grid": 6,
  "roundness": 0.126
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
  const limits={"focus":[1,60,1],"thickness":[0.191,0.85,0.001],"grid":[2,12,1],"roundness":[0,0.5,0.005]}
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
  const host=element('div',root,'view-a-timing-waterfall-with-nested-event-ticks')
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
    const spans=values('items',60).map((s,i)=>{
     const start=num(s.start),end=max(start,num(s.end))
     return {...s,start,end,parent:clamp(round(num(s.parent)),0,i)-1,ticks:String(s.ticks||'').trim().split(/[,\s]+/).filter(Boolean).map(Number).filter(x=>x>=start&&x<=end).slice(0,50)}
    })
    let boxes=[]
    const selected=cursor(spans.length,o.focus-1,(x,y)=>boxes.findIndex(b=>x>=b.x-3&&x<=b.x+b.w+3&&abs(y-b.y)<b.h*.546),i=>textual(spans[i]),{name:'Timing detail'})
    function textual(s){return [spans[s.parent]?.name,s.name,(s.end-s.start)+' '+o.timeUnit].filter(Boolean).join(', ')}
    const lo=min(...spans.map(s=>s.start)),hi=max(lo+1,...spans.map(s=>s.end))
    const rows=[]
    for(let s of spans){
     const relation=s.parent>=0?spans[s.parent]:null
     let lane=-1
     if(o.pack)lane=rows.findIndex((v,i)=>i>(relation?.lane??-1)&&v.every(r=>s.parent===r.parent&&(r.end<s.start||r.start>s.end)))
     if(lane===-1){lane=rows.length;rows.push([])}
     rows[lane].push(s);s.lane=lane
    }
    return (w,h)=>{
     const active=selected(),item=spans[active],owner=spans[item.parent]
     const x=w*.072,W=w*.856,y=h*.302,step=h*.631/rows.length,H=min(step*o.thickness,h*.143),fs=min(w*.032,h*.044)
     rect(0,0,w,h,paper)
     const X=v=>x+W*(v-lo)/(hi-lo),Y=s=>y+(s.lane+.5)*step
     const d=item.end-item.start
     txt([owner?.name,item.name].filter(Boolean).join(' → '),x,h*.124,fs*1.192,o.ink,554,'left',W*.57)
     cap('+'+Number((item.start-(owner?.start??lo)).toFixed(2)),x+W*.698,h*.124,fs*.844,rgba(o.ink,.759),'right',W*.16)
     cap(Number(d.toFixed(2))+' '+o.timeUnit,x+W,h*.124,fs,c(1),'right',W*.263)
     const grid=min(o.grid,max(2,floor(w/100)))
     for(let i=0;i<=grid;i++){
       const a=lerp(lo,hi,i/grid),b=X(a)
       line(b,y,b,h*.912,rgba(o.ink,.089),.869)
       cap(Number(a.toFixed(1)),b,h*.244,w<360?max(9.5,fs*.735):fs*.735,rgba(o.ink,.74),'center',W/(grid+1))
     }
     boxes=spans.map(s=>({x:X(s.start),w:max(1.3,X(s.end)-X(s.start)),y:Y(s),h:step}))
     if(o.showLinks&&owner){
       const b=X(item.start)
       ctx.save();ctx.setLineDash([2,4]);line(b,Y(owner),b,Y(item),c(1),1.2);ctx.restore()
     }
     spans.forEach((s,i)=>{
       const {x,w:span,y}=boxes[i],lit=i===active
       rect(x,y-H*.5,span,H,lit?c(1):s===owner?mix(c(0),c(1),.316):c(0),H*o.roundness)
       for(let j=0;j<s.ticks.length;j++){
         const v=X(s.ticks[j])
         line(v,y-H*.48,v,y+H*.48,c(2+j%3),min(span,max(1.062,H*.125)),'butt')
       }
     })
    }
  }
}
