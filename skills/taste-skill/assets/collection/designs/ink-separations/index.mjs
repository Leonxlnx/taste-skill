// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "paper": "#f7f5eb",
  "ink": "#1c201d",
  "colors": [
    "#242820",
    "#817e73",
    "#bc3c15"
  ],
  "proofLabel": "Print proof",
  "returnLabel": "Reproof",
  "inputs": [
    {
      "name": "Strawberry",
      "src": "media/blossoms/strawberry.png"
    },
    {
      "name": "Butterfly",
      "src": "media/blossoms/butterfly.png"
    },
    {
      "name": "Honeybee",
      "src": "media/blossoms/honeybee.png"
    }
  ],
  "outputs": [
    {
      "name": "Teal",
      "color": "#008999"
    },
    {
      "name": "Rose",
      "color": "#ef2965"
    },
    {
      "name": "Gold",
      "color": "#eea000"
    }
  ],
  "first": 2,
  "resolution": 42,
  "registration": 0.16,
  "curve": 0.56,
  "returnSpan": 0.6,
  "stroke": 1.55,
  "duration": 1.15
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
  const limits={"first":[1,7,1],"resolution":[20,104,1],"registration":[0,0.48,0.01],"curve":[0.16,0.85,0.01],"returnSpan":[0.32,0.96,0.01],"stroke":[0.8,3,0.05],"duration":[0,3,0.05]}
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
  const host=element('div',root,'view-ink-separations')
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
    const c=colors(o,defaults),{wire,weave,tip,cubic}=wiring(ctx)
    const values=(key,n,minSize)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const prop=(key,val)=>host.style.setProperty('--'+key,val)
    for(const [k,v] of Object.entries({paper:o.paper,ink:o.ink,accent:c(2),face:o.font}))prop(k,v)
    const put=(parent,tag,name,text)=>{
     const el=element(tag,parent,name)
     if(text!=null)el.textContent=text
     return el
    }
    const place=(el,x,y,w,h)=>Object.assign(el.style,{left:x+'px',top:y+'px',width:max(0,w)+'px',height:max(0,h)+'px'})
    const nameOf=(x,def)=>String(x??'').trim()||def
    const sources=put(host,'div','bank')
    sources.setAttribute('role','radiogroup')
    sources.setAttribute('aria-label','Artwork')
    const proof=put(host,'figure','proof')
    const image=put(proof,'canvas')
    image.setAttribute('role','img')
    const unavailable=put(proof,'div','missing','Image unavailable')
    unavailable.hidden=true
    const label=put(proof,'figcaption','caption',o.proofLabel)
    const feedback=put(host,'div','feedback',o.returnLabel)
    feedback.title=o.returnLabel
    const plates=put(host,'div','bank')
    plates.setAttribute('role','group')
    plates.setAttribute('aria-label','Include ink in proof')
    const inputs=values('inputs',7,1).map((d,i)=>({name:nameOf(d?.name,'Image '+(i+1)),src:d?.src||''}))
    const inks=values('outputs',7,1).map((d,i)=>{
     const color=/^#[0-9a-f]{6}$/i.test(d?.color)?d.color:defaults.outputs[i%defaults.outputs.length].color
     return {name:nameOf(d?.name,'Ink '+(i+1)),color,absorb:rgb(color).map(x=>1-x/255),on:true}
    })
    let selected=clamp(o.first-1,0,inputs.length-1)
    let layout=null,pulse=null,art=null,unreadable=false,changed=-1
    const N=o.resolution,scale=8,D=N*scale
    const sampler=element('canvas')
    sampler.width=sampler.height=N
    const sample=sampler.getContext('2d',{willReadFrequently:true})
    image.width=image.height=D
    const print=image.getContext('2d',{willReadFrequently:true})
    function announce(){
     const item=inputs[selected]
     const names=inks.filter(k=>k.on&&k.coverage>0).map(k=>k.name)
     const text=unreadable?'Image unavailable':names.length?names.join(', '):'No plates selected'
     image.setAttribute('aria-label',item.name+', '+o.proofLabel+'. '+text)
     const blank=!unreadable&&!inputs[selected].loading&&!names.length
     image.hidden=unreadable||blank;unavailable.hidden=!image.hidden
     unavailable.textContent=unreadable?'Image unavailable':inks.some(k=>k.coverage>0)?'No inks selected':'No ink coverage'
     label.textContent=o.proofLabel
    }
    function compose(){
     print.clearRect(0,0,D,D)
     print.globalCompositeOperation='multiply'
     for(const k of inks)if(k.on)print.drawImage(k.canvas,0,0)
     announce()
    }
    // Solve bounded ink coverage for each sampled color. Alternate the order to
    // reduce bias when several pigments absorb similar wavelengths.
    function separate(){
     const current=inputs[selected]
     if(art===current&&art?.ready)return
     art=current
     for(const k of inks){k.coverage=0;k.layer.clearRect(0,0,D,D);k.layer.fillStyle=k.color;k.layer.beginPath()}
     let data=null
     if(current.ready){
       try{
         sample.clearRect(0,0,N,N)
         sample.imageSmoothingQuality='high'
         const pic=current.pic,k=(N-1)/max(pic.naturalWidth,pic.naturalHeight)
         const w=pic.naturalWidth*k,h=pic.naturalHeight*k
         sample.drawImage(pic,(N-w)/2,(N-h)/2,w,h)
         data=sample.getImageData(0,0,N,N).data
       }catch{sampler.width=N}
     }
     unreadable=!data&&!current.loading
     for(const k of inks){
       k.button.disabled=!data;k.mark.hidden=false;k.empty.hidden=true
       k.button.setAttribute('aria-label',k.name+' plate for '+current.name)
     }
     if(!data){compose();return}
     const density=new Float32Array(inks.length)
     const shifts=inks.map((k,i)=>{
       const a=tau*i/inks.length
       return [cos(a)*o.registration,sin(a)*o.registration]
     })
     for(let z=0;z<N*N;z++){
       const j=z*4,alpha=data[j+3]/255
       if(alpha<.005)continue
       let r=(1-data[j]/255)*alpha,g=(1-data[j+1]/255)*alpha,b=(1-data[j+2]/255)*alpha
       density.fill(0)
       for(let pass=0;pass<6;pass++){
         for(let q=0;q<inks.length;q++){
           const i=pass%2?q:inks.length-1-q
           const [R,G,B]=inks[i].absorb
           const next=clamp(density[i]+(r*R+g*G+b*B-.008*density[i])/(R*R+G*G+B*B+.008))
           const delta=next-density[i]
           r-=R*delta;g-=G*delta;b-=B*delta
           density[i]=next
         }
       }
       for(let i=0;i<inks.length;i++){
         if(density[i]<.014)continue
         inks[i].coverage+=density[i]
         const [u,v]=shifts[i],layer=inks[i].layer
         const x=(z%N+.5+u)*scale,y=(floor(z/N)+.5+v)*scale
         const radius=scale*(sqrt(density[i]/PI)+.147*pow(density[i],8))
         layer.moveTo(x+radius,y);layer.arc(x,y,radius,0,tau)
       }
     }
     for(const k of inks){
       k.layer.fill()
       const pct=round(k.coverage*1000/(N*N))/10
       k.button.title=k.name+' · '+(k.coverage&&pct===0?'<0.1':pct)+'% coverage'
       k.empty.textContent=(k.coverage&&pct===0?'<0.1':pct)+'%'
       k.mark.hidden=pct<1;k.empty.hidden=pct>=1
       k.button.disabled=!k.coverage
       k.button.setAttribute('aria-pressed',String(k.on&&k.coverage>0))
       if(!k.coverage)k.button.setAttribute('aria-label',k.name+', no ink coverage')
     }
     compose()
    }
    function run(event,index){
     pulse=o.duration>0&&!reduced?{event,index,elapsed:0}:null
     request()
    }
    function reveal(item,bank){
     if(!layout)return
     const wide=layout.wide,key=wide?'scrollTop':'scrollLeft'
     const start=wide?item.button.offsetTop:item.button.offsetLeft
     const end=start+(wide?item.button.offsetHeight:item.button.offsetWidth)
     const room=wide?bank.clientHeight:bank.clientWidth
     if(start<bank[key])bank[key]=start
     else if(end>bank[key]+room)bank[key]=end-room
    }
    function pick(index,focus){
     selected=index
     for(const [i,d] of inputs.entries()){
       d.button.setAttribute('aria-checked',String(i===index))
       d.button.tabIndex=i===index?0:-1
     }
     reveal(inputs[index],sources)
     if(focus)inputs[index].button.focus({preventScroll:true})
     separate();run('select',index)
    }
    function button(parent,item,output){
     const b=item.button=put(parent,'button')
     b.type='button';b.title=item.name
     const mark=put(b,output?'canvas':'img')
     if(output){item.empty=put(b,'span','empty','0%');item.empty.hidden=true}
     const caption=put(b,'span','caption')
     if(output)put(caption,'span','check').setAttribute('aria-hidden','true')
     put(caption,'span','name',item.name)
     mark.setAttribute('aria-hidden','true')
     item.mark=mark
     return b
    }
    for(const [i,k] of inks.entries()){
     const b=button(plates,k,true)
     b.setAttribute('aria-pressed','true')
     k.canvas=k.mark
     k.canvas.width=k.canvas.height=D
     k.layer=k.canvas.getContext('2d',{willReadFrequently:true})
     on(b,'click',()=>{
       changed=i;k.on=!k.on;b.setAttribute('aria-pressed',String(k.on))
       reveal(k,plates);compose();run('ink',i)
     })
    }
    for(const [i,d] of inputs.entries()){
     const b=button(sources,d,false)
     b.setAttribute('role','radio')
     on(b,'click',()=>pick(i,false))
     on(b,'keydown',ev=>{
       const index=({ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:inputs.length-1})[ev.key]
       if(typeof index==='number'){ev.preventDefault();pick(mod(index,inputs.length),true)}
     })
     const pic=d.pic=d.mark
     pic.alt='';pic.draggable=false;pic.decoding='async'
     d.loading=!!d.src
     const finish=()=>{
       d.ready=pic.naturalWidth>0;d.loading=false
       pic.hidden=!d.ready
       if(i===selected){art=null;separate()}
       request()
     }
     on(pic,'load',finish);on(pic,'error',finish)
     if(d.src){
       if(/^https?:\/\//i.test(d.src))pic.crossOrigin='anonymous'
       pic.src=d.src
     }else pic.hidden=true
    }
    dispose(()=>{
     for(const item of inputs)item.pic.removeAttribute('src')
     for(const surface of [sampler,image,...inks.map(k=>k.canvas)])surface.width=surface.height=1
    })
    for(const b of [sources,plates])on(b,'scroll',request,{passive:true})
    try{doc.fonts?.load('500 16px '+o.font).then(()=>{layout=null;request()},()=>{})}catch{}
    pick(selected,false);pulse=null
    function measure(w,h){
     const wide=w>=545&&w/h>1.34
     const length=wide?w:h,cross=wide?h:w
     const margin=clamp(min(w,h)*.044,10,46)
     const font=clamp(min(w*.04,h*.032),14,23),gap=clamp(length*.009,2,10)
     prop('label',font+'px');prop('gap',gap+'px')
     const edge=wide?max(104,min(w*.2,226)):clamp(h*.201,56,208)
     const room=cross-2*margin
     const middle=length-2*edge-2*margin
     const axis=length*.5
     const crossCenter=cross*(wide?.44:.5)
     const proofSize=wide?max(60,min(cross*.60,middle*.64)):max(34,min(middle*.67-font*1.35-gap,cross*.49))
     const proofH=proofSize+font*1.38+gap
     const centerX=wide?axis:crossCenter,centerY=wide?crossCenter:axis
     const shape=[centerX-proofSize*.5,centerY-proofH*.5,proofSize,proofH]
     place(proof,shape[0]-font*2.7,shape[1],proofSize+font*5.4,proofH)
     Object.assign(image.style,{width:proofSize+'px',height:proofSize+'px'})
     const bank=(el,items,start)=>{
       el.toggleAttribute('data-wide',wide)
       const pad=wide?edge*.05:0
       if(wide)place(el,start+pad,margin,edge-pad*2,room)
       else place(el,margin,start,room,edge)
       ctx.font='565 '+font+'px '+o.font
       const widest=max(...items.map(d=>ctx.measureText(d.name).width))
       const minStep=wide?max(61,font*3.1):max(64,min(cross*.48,widest+font*2.15))
       const count=max(1,floor(room/minStep))
       const step=room/min(count,items.length)
       const size=max(16,min(wide?edge-pad*2:step*.84,(wide?step:edge)-font*1.22-gap-6))
       for(const d of items){
         d.button.style.width=wide?'100%':step+'px'
         d.button.style.height=wide?step+'px':'100%'
         for(const node of [d.mark,d.empty].filter(Boolean))Object.assign(node.style,{width:size+'px',height:size+'px'})
       }
       return {el,items,step,size}
     }
     const first=bank(sources,inputs,margin),last=bank(plates,inks,length-margin-edge)
     const start=wide?shape[0]:shape[1],end=wide?shape[0]+shape[2]:shape[1]+shape[3]
     const origin=axis+(wide?0:-font*.68),right=crossCenter+proofSize*.5+(wide?font*.82:0)
     ctx.font='500 '+max(13,font*.92)+'px '+o.font
     const titleHalf=min((cross-right-8)/2,ctx.measureText(o.returnLabel).width*.5+font*.42)
     const returnEdge=wide?lerp(right,cross-margin*.52,o.returnSpan):clamp(lerp(right,cross-margin*.52,o.returnSpan),right+titleHalf+2,cross-titleHalf-3)
     const slot=wide?[axis,returnEdge]:[returnEdge,axis+.052*length]
     feedback.style.left=slot[0]+'px';feedback.style.top=slot[1]+'px'
     feedback.style.maxWidth=(wide?w*.25:max(0,2*min(w-slot[0]-3,slot[0]-right-3)))+'px'
     feedback.hidden=!o.returnLabel||!wide&&2*min(w-slot[0]-3,slot[0]-right-3)<font*3
     layout={w,h,wide,length,cross,margin,font,edge,center:crossCenter,first,last,start,end,origin,right,returnEdge}
     reveal(inputs[selected],sources)
    }
    return(w,h,t,dt)=>{
     if(!layout||layout.w!==w||layout.h!==h)measure(w,h)
     const {wide,length,cross,margin,font,edge,center,first,last,start,end,origin,right,returnEdge}=layout
     const xy=(u,v)=>wide?[u,v]:[v,u]
     const visible=(d,bank)=>d>=margin+bank.step*.12&&d<=cross-margin-bank.step*.12
     if(pulse){
       pulse.elapsed+=dt
       if(reduced||pulse.elapsed>=o.duration)pulse=null
       else animate()
     }
     const p=pulse?pulse.elapsed/o.duration:0
     const stroke=clamp(o.stroke*(w<480?.85:1),.85,3.8)
     function path(curve,active,arrow,progress){
       const tone=active?c(0):c(1),weight=stroke*(active?1.32:.91)
       wire(curve,weight,tone,arrow?clamp(font*.4,4,10):0)
       if(progress>=0&&progress<=1)circle(ctx,...cubic(...curve,progress),clamp(font*.234,3.4,6),c(2))
     }
     const offset=bank=>wide?bank.el.scrollTop:bank.el.scrollLeft
     const pos=(i,bank)=>margin+bank.step*(i+.5)-offset(bank)
     const join=margin+edge
     const top=xy(start-4,center),bottom=xy(end+3,center)
     for(const i of [...inputs.keys()].sort((i,j)=>Number(i===selected)-Number(j===selected))){
       const x=pos(i,first)
       if(!visible(x,first))continue
       const active=i===selected
       const a=xy(join+2,x)
       path(weave(a,top,o.curve,!wide),active,active,active&&pulse?.event==='select'?p*2.75:-1)
     }
     let far=0
     for(const [i,k] of inks.entries()){
       const x=pos(i,last)
       if(!visible(x,last))continue
       const dest=xy(length-join-3,x)
       far=max(far,x)
       const f=pulse?.event==='select'?(p-.46)*2:-1
       path(weave(bottom,dest,o.curve,!wide),k.on,true,f)
     }
     const startX=changed>=0&&visible(pos(changed,last),last)?pos(changed,last):far
     const begin=xy(length-join+2,startX),turn=xy(length-join+2,far)
     const finish=xy(origin,right+5)
     const v=xy(origin,returnEdge)
     const a=[turn,xy(length-join+2,lerp(far,returnEdge,.7)),xy(length-join+2,returnEdge),xy(length-join-4-(length-join-origin)*.24,returnEdge)]
     const b=[a[3],xy(origin+(length-join-origin)*.23,returnEdge),v,finish]
     if(far&&right+6<returnEdge){
       if(startX<far)wire([begin,begin,turn,turn],stroke,c(2),0,[3,4],0)
       for(const curve of [a,b])wire(curve,stroke,c(2),curve===b?font*.42:0,[3,4],0)
       if(pulse?.event==='ink'){
         const lead=max(0,far-startX),bend=abs(returnEdge-far)+length-join-origin
         const pointAt=p*(lead+bend),q=clamp((pointAt-lead)/max(1,bend))
         const split=clamp(abs(returnEdge-far)/max(1,bend),.24,.62)
         const point=pointAt<lead?xy(length-join+2,startX+pointAt):cubic(...(q<split?a:b),q<split?q/split:(q-split)/(1-split))
         circle(ctx,...point,clamp(font*.23,3.4,6),c(2))
       }
     }
    }
  }
}
