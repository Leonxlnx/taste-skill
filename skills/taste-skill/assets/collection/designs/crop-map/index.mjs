// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#f7f5ee",
  "ink": "#241e13",
  "colors": [
    "#b0350d",
    "#897d69"
  ],
  "source": "media/scroll/flock.webp",
  "alt": "Birds over reeds in golden light",
  "title": "Evening flight",
  "outputs": [
    {
      "group": "Website",
      "name": "Cover",
      "width": 1600,
      "height": 800,
      "position": 63
    },
    {
      "group": "Website",
      "name": "Preview",
      "width": 800,
      "height": 800,
      "position": 38
    },
    {
      "group": "Social",
      "name": "Feed",
      "width": 800,
      "height": 1000,
      "position": 48
    },
    {
      "group": "Social",
      "name": "Story",
      "width": 540,
      "height": 960,
      "position": 64
    }
  ],
  "selected": 2,
  "stroke": 1.55,
  "reach": 0.46,
  "transition": 0.34,
  "layout": "automatic"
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
function wiring(ctx){
 const tip=(x,y,a,lw,len,tone,closed=false)=>{
   const p=[[x+cos(a+2.56)*len,y+sin(a+2.56)*len],[x,y],[x+cos(a-2.56)*len,y+sin(a-2.56)*len]]
   ctx.beginPath();for(const q of p)ctx.lineTo(...q)
   ctx.lineWidth=lw;ctx.lineJoin='round';ctx.lineCap='round'
   if(closed){ctx.fillStyle=tone;ctx.fill()}else{ctx.strokeStyle=tone;ctx.stroke()}
 }
 const trace=(pts,width,color,{elbow=0,arrow=0,dash=null,phase=0,closed=false}={})=>{
   const p=pts.filter((xy,k)=>!k||hypot(xy[0]-pts[k-1][0],xy[1]-pts[k-1][1])>.001)
   if(p.length<2)return
   ctx.save();ctx.beginPath()
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round'
   ctx.moveTo(...p[0])
   const last=p.at(-1),v=p.at(-2)
   for(let j=1;j<p.length-1;j++){
      const [x,y]=p[j],a=p[j-1],b=p[j+1]
      if(elbow>0)ctx.arcTo(x,y,b[0],b[1],min(elbow,hypot(a[0]-x,a[1]-y)/2,hypot(b[0]-x,b[1]-y)/2))
      else ctx.lineTo(x,y)
   }
   ctx.lineTo(...last)
   if(dash){ctx.setLineDash(dash);ctx.lineDashOffset=-phase}
   ctx.stroke();ctx.restore()
   if(arrow>0)tip(...last,atan2(last[1]-v[1],last[0]-v[0]),width,arrow,color,closed)
 }
 const elbowAt=(p,u)=>{
   const lens=p.slice(1).map(([x,y],i)=>hypot(x-p[i][0],y-p[i][1]))
   const d=lens.reduce((s,x)=>s+x,0)
   let r=d*u
   for(let i=0;i<lens.length;i++){
     if(lens[i]>.001&&r<=lens[i])return p[i].map((x,j)=>lerp(x,p[i+1][j],r/lens[i]))
     r-=lens[i]
   }
   return p.at(-1)
 }
 const cubic=(a,b,c,d,k)=>a.map((v,i)=>v*(1-k)**3+3*b[i]*(1-k)**2*k+3*c[i]*k*k*(1-k)+d[i]*k**3)
 const wire=(p,width,color,arrow=0,dash=null,phase=0)=>{
    ctx.beginPath();ctx.moveTo(...p[0]);ctx.bezierCurveTo(...p[1],...p[2],...p[3])
    ctx.lineWidth=width;ctx.strokeStyle=color
    if(dash){ctx.setLineDash(dash);ctx.lineDashOffset=-phase}
    ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0
    if(arrow)tip(...p[3],atan2(p[3][1]-p[2][1],p[3][0]-p[2][0]),width,arrow,color)
 }
 const weave=(a,b,bend=.53,vertical=false)=>{
    if(vertical)return [a,[a[0],lerp(a[1],b[1],bend)],[b[0],lerp(b[1],a[1],bend)],b]
    return [a,[lerp(a[0],b[0],bend),a[1]],[lerp(b[0],a[0],bend),b[1]],b]
 }
 return {trace,tip,wire,cubic,weave,elbowAt}
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"selected":[0,15,1],"stroke":[0.8,3,0.05],"reach":[0.2,0.8,0.01],"transition":[0,0.8,0.01]}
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
  const host=element('div',root,'view-crop-map')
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
    const c=colors(o,defaults),{rect,line}=lettering(ctx,o),{wire,weave}=wiring(ctx)
    const values=(key,n,minSize)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const css=(key,value)=>host.style.setProperty('--'+key,value)
    for(const [k,v] of Object.entries({face:o.font,mono:o.captionFont,paper:o.paper,ink:o.ink,active:c(0)}))css(k,v)
    const put=(parent,tag,name,text)=>{
     const el=element(tag,parent,name)
     if(text!=null)el.textContent=text
     return el
    }
    const place=(el,x,y,w,h)=>{
     Object.assign(el.style,{left:x+'px',top:y+'px',width:max(0,w)+'px',height:max(0,h)+'px'})
    }
    const header=put(host,'div','source')
    const title=put(header,'strong','',o.title)
    title.title=String(o.title||'')
    const dimensions=put(header,'span','pixels')
    const photo=put(host,'div','photo')
    photo.setAttribute('role','slider')
    photo.setAttribute('aria-valuemin','0')
    photo.setAttribute('aria-valuemax','100')
    const routes=put(host,'div','routes')
    routes.setAttribute('role','radiogroup')
    routes.setAttribute('aria-label','Output crops')
    const groups=new Map()
    const trim=(v,alt)=>String(v??'').trim()||alt
    for(const [i,d] of values('outputs',16,1).entries()){
     const name=trim(d?.group,'Outputs')
     if(!groups.has(name))groups.set(name,{name,items:[]})
     const group=groups.get(name)
     const dim=v=>Number.isFinite(v)&&v>0?clamp(round(v),1,99999):0
     const width=dim(d?.width),height=dim(d?.height)
     const p=Number.isFinite(d?.position)?clamp(d.position,0,100)/100:.5
     group.items.push({id:i,name:trim(d?.name,'Output '+(i+1)),group,width,height,p,ratio:width&&height?width/height:null})
    }
    const items=[...groups.values()].flatMap(g=>g.items)
    const image=element('img')
    let active=items.find(a=>a.id===o.selected)||items[0],layout=null
    let loading=Boolean(o.source),drag=null,motion=null,lastFrame=null,hover=null
    const ready=()=>image.naturalWidth>0&&image.naturalHeight>0
    const aspect=()=>ready()?image.naturalWidth/image.naturalHeight:1.5
    const pixels=(w,h)=>w&&h?w+'×'+h:'No size'
    function crop(item){
     const r=(item.ratio||aspect())/aspect()
     const w=min(1,r),h=min(1,1/r)
     return [(1-w)*item.p,(1-h)*item.p,w,h]
    }
    function updateLabels(){
     const vertical=active.ratio>aspect()
     const movable=ready()&&!!active.ratio&&abs(active.ratio-aspect())>1e-8
     const pos=String(round(active.p*100))
     photo.setAttribute('aria-orientation',vertical?'vertical':'horizontal')
     photo.setAttribute('aria-disabled',String(!movable))
     photo.tabIndex=movable?0:-1
     photo.setAttribute('aria-valuenow',pos)
     photo.setAttribute('aria-valuetext',movable?pos+'% from the '+(vertical?'top':'left'):ready()?'Full frame':'Image unavailable')
     photo.setAttribute('aria-label',trim(o.alt,'Source image')+'. '+active.group.name+', '+active.name+' crop position')
     photo.title=movable?'Drag or use the arrow keys to position this crop':trim(o.alt,'Source image')
     for(const g of groups.values())g.label.toggleAttribute('data-active',g===active.group)
     for(const item of items){
       const selected=item===active
       item.button.setAttribute('aria-checked',String(selected))
       item.button.tabIndex=selected?0:-1
     }
    }
    function reveal(){
     if(!layout)return
     const {wide,step,offset,extent}=layout
     const key=wide?'scrollTop':'scrollLeft'
     const group=active.group,whole=group.items.length*step<=extent
     const start=offset+items.indexOf(whole?group.items[0]:active)*step,end=start+step*(whole?group.items.length:1)
     if(routes[key]>start+.5)routes[key]=max(0,round(start))
     else if(routes[key]+extent<end-.5)routes[key]=round(end-extent)
    }
    function select(item,focus=false){
     if(item!==active){
       if(lastFrame&&!reduced&&o.transition>0)motion={from:lastFrame,elapsed:0}
       active=item;drag=null;updateLabels();reveal();request()
     }
     if(focus)item.button.focus({preventScroll:true})
    }
    for(const g of groups.values()){
     g.label=put(routes,'div','group')
     put(g.label,'span','',g.name)
     g.label.setAttribute('aria-hidden','true')
     g.label.title=g.name
     for(const item of g.items){
       const b=item.button=put(routes,'button','choice')
       b.type='button'
       b.setAttribute('role','radio')
       const dims=pixels(item.width,item.height)
       b.title=g.name+' · '+item.name+' · '+dims
       b.setAttribute('aria-label',g.name+', '+item.name+', '+(item.ratio?item.width+' by '+item.height+' pixels':'size unknown'))
       put(b,'span','name',item.name)
       put(b,'span','pixels',dims)
       on(b,'click',()=>select(item))
       on(b,'pointerenter',ev=>{if(ev.pointerType==='mouse'){hover=item;request()}})
       on(b,'pointerleave',()=>{hover=null;request()})
       on(b,'keydown',ev=>{
          const i=items.indexOf(item)
          const index=({ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:items.length-1})[ev.key]
          if(typeof index!=='number')return
          ev.preventDefault();select(items[mod(index,items.length)],true)
       })
     }
    }
    function adjust(p){
     active.p=clamp(p)
     motion=null;updateLabels();request()
    }
    on(photo,'keydown',ev=>{
     if(photo.tabIndex<0)return
     const d=ev.shiftKey ? .1 : .01
     const next=({ArrowLeft:active.p-d,ArrowUp:active.p-d,ArrowRight:active.p+d,ArrowDown:active.p+d,PageUp:active.p+.1,PageDown:active.p-.1,Home:0,End:1})[ev.key]
     if(typeof next==='number'){ev.preventDefault();adjust(next)}
    })
    on(photo,'pointerdown',ev=>{
     if(drag||!layout||photo.tabIndex<0||ev.button!==0||!ev.isPrimary)return
     const axis=active.ratio>aspect()?1:0
     const box=photo.getBoundingClientRect()
     const [xy,len,start]=axis?[ev.clientY,box.height,box.top]:[ev.clientX,box.width,box.left]
     const frame=crop(active)[axis+2],x=(xy-start)/max(1,len)
     if(x<active.p*(1-frame)||x>active.p*(1-frame)+frame)adjust((x-frame/2)/(1-frame))
     motion=null
     drag={id:ev.pointerId,xy,len:len*(1-frame),axis,p:active.p}
     photo.setPointerCapture(ev.pointerId)
    })
    on(photo,'pointermove',ev=>{
     if(!drag||ev.pointerId!==drag.id)return
     adjust(drag.p+((drag.axis?ev.clientY:ev.clientX)-drag.xy)/max(.01,drag.len))
    })
    for(const event of ['pointerup','pointercancel','lostpointercapture'])on(photo,event,ev=>{if(ev.pointerId===drag?.id)drag=null})
    on(routes,'scroll',request,{passive:true})
    function loaded(){
     loading=false;layout=null;dimensions.textContent=ready()?pixels(image.naturalWidth,image.naturalHeight)+' px':'Image unavailable'
     updateLabels();request()
    }
    on(image,'load',loaded);on(image,'error',loaded)
    if(loading){image.decoding='async';image.src=String(o.source);updateLabels()}else loaded()
    dispose(()=>{if(drag&&photo.hasPointerCapture(drag.id))photo.releasePointerCapture(drag.id);image.removeAttribute('src')})
    for(const family of new Set([o.font,o.captionFont])){
     try{doc.fonts?.load('500 16px '+family).then(()=>{layout=null;request()},()=>{})}catch{}
    }
    function contain(w,h,r){return [min(w,h*r),min(h,w/r)]}
    function measure(w,h){
     const wide=w>=610&&(o.layout==='horizontal'||(o.layout!=='stacked'&&w>=h*1.52))
     const margin=clamp(min(w,h)*.039,8,42)
     const font=clamp(min(w*.04,h*.046),14,22),caption=clamp(font*.735,13,16)
     css('label',font+'px');css('caption',caption+'px')
     const headH=max(27,font*1.95),textH=font*1.25+caption*1.35+clamp(h*.024,8,18)
     const available=wide?h:w,extent=available-2*margin
     ctx.font='550 '+font+'px '+o.font
     const labelW=max(...items.map(d=>ctx.measureText(d.name).width))
     ctx.font='400 '+caption+'px '+o.captionFont
     const dimW=max(...items.map(d=>ctx.measureText(pixels(d.width,d.height)).width))
     const minStep=wide?max(60,font*3.5):max(74,caption*5.65,dimW+3,min(labelW+11,166))
     const count=max(1,floor(extent/minStep))
     const step=clamp(extent/min(items.length,count),minStep,wide?210:300)
     const offset=max(0,(extent-items.length*step)/2)
     const thumbH=wide?step*.77:clamp(h*.158,38,172)
     const thumbW=wide?min(w*.153,max(70,step*1.21)):step*.84
     const graph=wide?clamp(w*.24,153,410):clamp(h*.188,58,185)
     const end=wide?w-margin-thumbW-max(96,font*6.2):h-margin-thumbH-textH
     const maxW=wide?end-margin-graph:w-2*margin
     const maxH=wide?h-2*margin-headH:end-margin-headH-graph
     const [iw,ih]=contain(max(20,maxW),max(20,maxH),aspect())
     const x=margin+(maxW-iw)*.5
     const y=wide?(h-ih+headH)*.5:margin+headH+max(0,(maxH-ih)*.28)
     const titleW=wide?maxW:min(maxW,max(iw,250,font*17))
     place(header,wide?margin:(w-titleW)*.5,y-headH,titleW,headH*.86)
     place(photo,x,y,iw,ih)
     const origin=wide?[x+iw,y+ih*.5]:[x+iw*.5,y+ih]
     const split=lerp(origin[wide?0:1],end,.49)
     routes.toggleAttribute('data-horizontal',wide)
     routes.style.overflow=wide?'hidden auto':'auto hidden'
     css('offset',(thumbW+font*.77)+'px')
     const anchor=wide?origin[0]:origin[1]
     place(routes,wide?anchor:margin,wide?margin:anchor,wide?w-anchor-margin:extent,wide?extent:h-anchor-margin)
     let index=0
     for(const g of groups.values()){
       const span=g.items.length*step,start=offset+index*step
       g.start=start;g.span=span
       if(wide)place(g.label,split-anchor-graph*.365,start,graph*.73,span)
       else place(g.label,start,split-anchor-font*.82,span,font*1.64)
       for(const item of g.items){
         const axis=offset+index++*step
         item.mid=axis+step*.5
         if(wide)place(item.button,end-anchor,axis,w-margin-end,step)
         else place(item.button,axis,end-anchor,step,thumbH+textH)
       }
     }
     layout={w,h,wide,margin,extent,step,offset,origin,split,end,thumbW,thumbH,x,y,iw,ih,font}
     reveal()
    }
    function drawCrop(src,x,y,width,height){
     if(!ready()||width<=0||height<=0)return
     const iw=image.naturalWidth,ih=image.naturalHeight
     ctx.drawImage(image,src[0]*iw,src[1]*ih,src[2]*iw,src[3]*ih,x,y,width,height)
    }
    function sourceFrame(box,frame){
     const {x,y,iw,ih}=box
     if(!ready()){rect(x,y,iw,ih,mix(o.paper,o.ink,.07));return}
     drawCrop([0,0,1,1],x,y,iw,ih)
     if(!active.ratio)return
     const X=x+iw*frame[0],Y=y+ih*frame[1],W=iw*frame[2],H=ih*frame[3]
     if(W>=iw-.01&&H>=ih-.01)return
     ctx.save()
     ctx.beginPath();ctx.rect(x,y,iw,ih);ctx.rect(X,Y,W,H)
     ctx.fillStyle='rgba(12,9,6,.58)';ctx.fill('evenodd')
     const size=clamp(min(iw,ih)*.06,5,20)
     rect(X,Y,W,H,null,0,'rgba(0,0,0,.4)',2)
     rect(X,Y,W,H,null,0,'#ffffff',1)
     for(const sx of [-1,1])for(const sy of [-1,1]){
       const x0=sx>0?X:X+W,y0=sy>0?Y:Y+H
       line(x0,y0,x0+sx*min(size,W*.36),y0,'#ffffff',3.3,'square')
       line(x0,y0,x0,y0+sy*min(size,H*.36),'#ffffff',3.3,'square')
     }
     if(drag||photo.matches(':focus-visible')){
       for(const q of [1/3,2/3]){
         line(X+W*q,Y,X+W*q,Y+H,'rgba(255,255,255,.62)',.9)
         line(X,Y+q*H,X+W,Y+q*H,'rgba(255,255,255,.62)',.9)
       }
     }
     ctx.restore()
    }
    on(photo,'focus',request);on(photo,'blur',request)
    for(const name of ['pointerdown','pointerup','pointercancel','lostpointercapture'])on(photo,name,request)
    return (w,h,t,dt)=>{
     if(!layout||layout.w!==w||layout.h!==h)measure(w,h)
     const {wide,extent,margin,origin,split,end,thumbW,thumbH,font}=layout
     const cropBox=crop(active)
     if(motion&&!reduced&&!drag&&o.transition>0){
       motion.elapsed+=dt
       const k=1-pow(1-clamp(motion.elapsed/o.transition),3)
       lastFrame=cropBox.map((v,i)=>lerp(motion.from[i],v,k))
       if(k<1)animate()
       else motion=null
     }else{motion=null;lastFrame=cropBox}
     sourceFrame(layout,lastFrame)
     const offset=margin-(wide?routes.scrollTop:routes.scrollLeft)
     ctx.save()
     const start=wide?origin[0]:origin[1]
     ctx.beginPath()
     if(wide)ctx.rect(start,margin,w-start,extent)
     else ctx.rect(margin,start,extent,h-start)
     ctx.clip()
     const xy=(main,cross)=>wide?[main,cross]:[cross,main]
     function link(a,b,active,highlight=false){
       const points=weave(a,b,o.reach,!wide)
       wire(points,o.stroke*(active?1.8:highlight?1.2:.81),active||highlight?c(0):c(1))
     }
     const order=[...groups.values()].sort((a,b)=>Number(a===active.group)-Number(b===active.group))
     for(const g of order){
       const a=max(margin,g.start+offset),b=min(margin+extent,g.start+g.span+offset)
       const length=b-a
       if(length<2){g.label.style.visibility='hidden';continue}
       const mid=(a+b)*.5
       g.label.style.visibility=length>=44?'visible':'hidden'
       if(wide){g.label.style.top=(a-offset)+'px';g.label.style.height=length+'px'}
       else{g.label.style.left=(a-offset)+'px';g.label.style.width=length+'px'}
       const joint=xy(split,mid)
       link(origin,joint,g===active.group)
       for(const item of g.items){
         const chosen=item===active
         const [a,b]=contain(thumbW,thumbH,item.ratio||1)
         const u=item.mid+offset
         if(u+(wide?b:a)/2<margin||u-(wide?b:a)/2>margin+extent)continue
         const x=wide?end+(thumbW-a)/2:u-a/2
         const y=wide?u-b/2:end+(thumbH-b)/2
         const target=wide?[x,y+b/2]:[x+a/2,y]
         link(joint,target,chosen,item===hover)
         if(chosen){
           const gap=clamp(font*.165,2,4)
           rect(x-gap,y-gap,a+2*gap,b+2*gap,o.paper,0,c(0),2.2)
         }
         if(ready()&&item.ratio)drawCrop(crop(item),x,y,a,b)
         else rect(x,y,a,b,mix(o.paper,o.ink,.07),0,c(1),1)
       }
     }
     ctx.restore()
    }
  }
}
