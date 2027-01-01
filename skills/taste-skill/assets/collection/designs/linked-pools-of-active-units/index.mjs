// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#12151a",
  "ink": "#e9eef5",
  "colors": [
    "#ff8662",
    "#65d7ad",
    "#a390ff"
  ],
  "groups": [
    {
      "name": "Intake",
      "maximum": 15,
      "count": 11,
      "shape": "Diamond"
    },
    {
      "name": "Review",
      "maximum": 24,
      "count": 8,
      "shape": "Hexagon"
    },
    {
      "name": "Delivery",
      "maximum": 36,
      "count": 23,
      "shape": "Square"
    }
  ],
  "links": [
    {
      "from": 1,
      "to": 2
    },
    {
      "from": 2,
      "to": 3
    },
    {
      "from": 3,
      "to": 1
    }
  ],
  "columns": 8,
  "marker": 0.716,
  "padding": 0.091,
  "cornerRadius": 9,
  "stroke": 1.2,
  "speed": 0.36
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
  const limits={"speed":[0,4,0.05],"columns":[3,16,1],"marker":[0.42,0.84,0.005],"padding":[0.021,0.151,0.001],"cornerRadius":[0,28,1],"stroke":[0.5,4,0.1]}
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
  const host=element('div',root,'view-linked-pools-of-active-units')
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
    const groups=values('groups',6).map(row=>{
     const total=clamp(round(num(row.maximum,1)),1,150)
     return {...row,total,filled:clamp(round(num(row.count)),0,total)}
    }),n=groups.length,links=values('links',24)
    let tiles=[]
    const pick=cursor(n,0,(x,y)=>tiles.findIndex(p=>abs(x-p.x)<p.w*.5&&abs(y-p.y)<p.h*.5),i=>groups[i].name+' '+groups[i].filled+' of '+groups[i].total,{name:'Queue'})
    return (w,h,t)=>{
     rect(0,0,w,h,paper)
     const compact=w<h*1.29,cols=n===3?2:min(n,compact?2:3),rows=ceil(n/cols)
     const cellX=w*.89/cols,cellY=h*.891/rows
     const padding=min(cellX,cellY)*o.padding,font=clamp(min(cellX*.057,cellY*.077),10,20)
     tiles=groups.map((g,i)=>{
        const row=floor(i/cols),numRow=min(cols,n-row*cols)
        const x=w*.5+(i%cols+.5-numRow/2)*cellX,y=h*.5+(row-(rows-1)*.5)*cellY
        const columns=min(g.total,max(2,min(o.columns,ceil(sqrt(g.total*1.88))))),nRows=ceil(g.total/columns)
        const pitch=max(.2,min((cellX*.84-2*padding)/columns,(cellY*.807-font*1.94-padding*2)/nRows,clamp(w*.051,20,45)))
        const width=max(columns*pitch+2*padding,cellX*.59)
        return {x,y,w:width,h:nRows*pitch+1.94*font+2*padding,pitch,columns,nRows}
     })
     const focus=pick()
     for(let k=0;k<links.length;k++){
       const {from,to}=links[k],i=round(num(from)-1),j=round(num(to)-1),a=tiles[i],b=tiles[j]
       if(!a||!b||i===j)continue
       const vertical=abs(a.y-b.y)>cellY*.44
       let points=vertical?[[a.x,a.y],[a.x,(a.y+b.y)*.5],[b.x,(a.y+b.y)*.5],[b.x,b.y]]:[[a.x,a.y],[b.x,a.y]]
       const color=i===focus?c(i):rgba(o.ink,.26)
       poly(points,'',color,o.stroke)
       if(i===focus){
         const dx=b.x-a.x,dy=b.y-a.y,d=abs(dx)+abs(dy),a0=(vertical?a.h:a.w)*.5,b0=(vertical?b.h:b.w)*.5
         const f=a0+fract(.465+t+k*.19)*max(1,d-a0-b0),step=abs(dy)*.5
         const X=a.x+Math.sign(dx)*clamp(f-step,0,abs(dx)),Y=a.y+Math.sign(dy)*(min(f,step)+max(f-step-abs(dx),0))
         circle(ctx,X,Y,3.8,c(i))
       }
     }
     for(let i=0;i<n;i++){
       const {x,y,w:W,h:H,pitch:s,columns,nRows}=tiles[i],g=groups[i],lx=x-W*.5,top=y-H*.5
       const bg=mix(paper,o.ink,.043)
       rect(lx,top,W,H,bg,o.cornerRadius,rgba(c(i),i===focus?.6:.16))
       const cy=top+padding+font*.609
       txt(g.name,lx+padding,cy,font,o.ink,515,'left',W*.482)
       cap(g.filled+'/'+g.total,lx+W-padding,cy,font*.849,c(i),'right',W*.323)
       for(let j=0;j<g.total;j++){
          const u=x+(j%columns+.5-columns*.5)*s,v=top+padding+font*1.94+s*(floor(j/columns)+.5)
          const r=s*o.marker*.5,live=j<g.filled,fill=live?c(i):mix(bg,c(i),.076)
          const stroke=rgba(c(i),live?.77:.29)
          if(g.shape==='Square')rect(u-r*.79,v-r*.79,r*1.58,r*1.58,fill,r*.14,stroke,.86)
          else if(g.shape==='Circle'){circle(ctx,u,v,r*.9,fill);arc(u,v,r*.9,0,tau,stroke)}
          else{
            const sides=g.shape==='Hexagon'?6:4,rr=g.shape==='Hexagon'?r:r*1.04
            poly(range(sides,q=>[u+rr*sin(tau*q/sides),v+rr*cos(tau*q/sides)]),fill,stroke,.92)
          }
       }
     }
    }
  }
}
