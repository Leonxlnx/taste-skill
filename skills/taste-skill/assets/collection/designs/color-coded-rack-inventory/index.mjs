// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#ffd149",
  "colors": [
    "#ff572b",
    "#197caf",
    "#93a3a8"
  ],
  "ink": "#313735",
  "enclosure": "#fffcf2",
  "states": [
    {
      "code": "a",
      "label": "Compute"
    },
    {
      "code": "b",
      "label": "Storage"
    },
    {
      "code": "c",
      "label": "Standby"
    }
  ],
  "racks": [
    {
      "name": "R1",
      "slots": "bbbbaabba"
    },
    {
      "name": "R2",
      "slots": "abbbaaabb"
    },
    {
      "name": "R3",
      "slots": "aaabbbbac"
    },
    {
      "name": "R4",
      "slots": "aabbaabcb"
    },
    {
      "name": "R5",
      "slots": "babbaaaaa"
    },
    {
      "name": "R6",
      "slots": "abccbabaa"
    },
    {
      "name": "R7",
      "slots": "bbbabaaba"
    },
    {
      "name": "R8",
      "slots": "aabaaabbb"
    }
  ],
  "first": 3,
  "gap": 0.26,
  "margin": 0.16,
  "grid": 0.9,
  "seed": 647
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
  const limits={"seed":[0,4294967295,1],"first":[1,8,1],"gap":[0.06,0.5,0.01],"margin":[0.05,0.26,0.01],"grid":[0,1.4,0.01]}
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
  const host=element('div',root,'view-color-coded-rack-inventory')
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
    const racks=values('racks',18),states=values('states',8)
    const rows=racks.map(r=>Array.from(String(r.slots||'').slice(0,30),v=>states.findIndex(s=>s.code===v)))
    const N=max(1,...rows.map(a=>a.length)),totals=states.map((s,i)=>rows.flat().filter(x=>x===i).length)
    let keys=[],slots=[],isolate=false
    const pick=cursor(states.length,o.first-1,(x,y)=>{
     const hit=[...keys,...slots].find(([X,Y,W,H])=>x>X&&x<=X+W&&y>=Y&&y<Y+H)
     isolate=!!hit;request()
     return hit?.[4]??-1
    },i=>states[i].label+' '+totals[i],{name:'Rack class'})
    on(host,'pointerleave',()=>{isolate=false;request()})
    on(host,'keydown',()=>{isolate=true;request()})
    on(host,'blur',()=>{isolate=false;request()})
    return(w,h)=>{
     const rng=random(o.seed),d=max(10,min(w/20,h/13)),C=o.enclosure
     rect(0,0,w,h,paper)
     for(let i=0;i<ceil(w/d);i++)for(let j=0;j<ceil(h/d);j++){
       const a=abs(i*d-w/2)/w,b=abs(j*d-h/2)/h,k=clamp(max(a,b)-.32,0,.2)
       const r=rng()
       if(r<.71)rect(i*d,j*d,d+.3,d+.3,rgba(r<.49?C:c(0),rng()*k*2*o.grid))
     }
     const sw=min(w*(1-o.margin*2),h*1.15),cell=min(sw/racks.length,(h*.64)/(.565*N)),cw=cell*(1-o.gap*.88),ch=cell*.565*(1-o.gap*.62)
     const W=racks.length*cell,H=N*cell*.565,X=(w-W)*.5,Y=(h-H)*.5+d*.47,pad=clamp(cell*.27,5,32),font=clamp(cell*.196,11.5,17)
     for(const sx of [-1,1])for(const sy of [-1,1]){
        const x=w*.5+sx*(W*.5+pad),y=Y+H*.5+sy*H*.26,q=x+(w*.5-W*.5-pad)*sx*.58,l=y+sy*d*1.5
        poly([[x,y],[q,y],[q,l],[q+sx*d*.48,l]],'',rgba(o.ink,o.grid*.37),.8)
        circle(ctx,q+sx*d*.48,l,d*.082,rgba(o.ink,o.grid*.65))
     }
     const itemWidth=max(...states.map((s,i)=>width(s.label+' '+totals[i],font,620)+font*2.32))
     const row=min(w*.92,max(d*3,states.length*max(font*8,itemWidth))),L=w/2-row/2,ly=max(d*.04,Y-pad-font*3.54)
     rect(L,ly,row,font*2.47,C,2)
     keys=states.map((s,i)=>{
        const bw=row/states.length,u=L+bw*i,xx=u+font*.64,v=ly+font*1.24
        rect(xx,v-font*.44,font*.88,font*.88,c(i))
        txt(s.label+' '+totals[i],xx+font*1.18,v,font,o.ink,isolate&&i===pick()?730:540,'left',bw-font*2.13)
        return [u,ly,bw,font*2.5,i]
     })
     rect(X-pad,Y-pad,W+pad*2,H+pad*2+font*1.21,C,pad*.31)
     slots=[]
     rows.forEach((levels,i)=>{
       const x=X+i*cell
       cap(racks[i].name,x+cell/2,Y+H+font*.61,max(9.8,font*.79),o.ink,'center',cell*.93)
       for(let j=0;j<N;j++){
         const y=Y+j*cell*.565,n=levels[j]??-1,u=x+(cell-cw)/2,v=y+(cell*.565-ch)/2
         ctx.globalAlpha=isolate&&n!==pick()?.22:1
         rect(u,v,cw,ch,n<0?rgba(o.ink,.07):c(n),ch*.066)
         if(n>=0){
           rect(u,v+ch*.89,cw,ch*.11,rgba(o.ink,.26))
           rect(u+cw*.116,v+ch*.377,cw*.48,ch*.112,rgba(o.ink,.66))
           circle(ctx,u+cw*.824,v+ch*.435,ch*.084,C)
           slots.push([x,y,cell,cell*.565,n])
         }
         ctx.globalAlpha=1
       }
     })
    }
  }
}
