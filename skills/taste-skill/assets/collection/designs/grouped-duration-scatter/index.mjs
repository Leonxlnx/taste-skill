// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#17161b",
  "ink": "#f3f2ef",
  "colors": [
    "#938aff",
    "#9ae3d5",
    "#ff855b"
  ],
  "periods": [
    {
      "name": "May",
      "readings": "0.3,1.1,0.2,0.6,9,2.1,2.5,1.4,2,0.6,0.3,0.2,4.2,1,1.5,2.3,0.6,4,0.2,0.6,0.4,0.2,5.1,3.9,1.5,1,0.2,0.2,1.8,1,0.2,4.6,0.4,1.7,3.6,1.8,5.1,3.5",
      "records": "Noise floor,Soft proof,New scan,Color match,Retouch,Framing",
      "classes": "1,1,3,2,3,2,1,3,1,3,2"
    },
    {
      "name": "Jun",
      "readings": "0.3,1.5,1,0.2,5.3,2.2,0.3,1.2,3.5,1.6,3.5,0.5,5.3,4.4,1.5,0.5,0.2,0.2,5.4,0.3,3.9,0.2,1.7,0.2,0.3,0.7,0.2,4.5,0.8",
      "records": "Noise floor,Soft proof,New scan,Color match,Retouch,Framing",
      "classes": "1,1,3,2,3,2,1,3,1,3,2"
    },
    {
      "name": "Jul",
      "readings": "0.3,1.7,6.1,5.7,8.4,2,3.3,0.8,5,3.2,0.5,1.8,5.9,0.3,1.3,6.1,2.9,0.5,4.4,0.2,0.6,0.7,0.3,0.9,4.9,0.4,0.5,2,0.3,2.8,0.2,0.3,5.1,0.8,3.6,0.5,4.1,0.2,1.7,4.3,3.8,2.6,0.2,4.3",
      "records": "Noise floor,Soft proof,New scan,Color match,Retouch,Framing",
      "classes": "1,1,3,2,3,2,1,3,1,3,2"
    },
    {
      "name": "Aug",
      "readings": "0.2,1.8,0.9,2.5,6.1,1.6,0.4,0.5,0.2,4.8,4,3.7,0.2,1.6,1,1.6,0.7,1.3,3.2,4.5,4,1.5,3.6,2.5,1.3,0.3,1,0.6,0.2,3.6,0.2,3.9",
      "records": "Noise floor,Soft proof,New scan,Color match,Retouch,Framing",
      "classes": "1,1,3,2,3,2,1,3,1,3,2"
    },
    {
      "name": "Sep",
      "readings": "0.2,1.7,4.4,0.9,7.6,1.2,2.6,0.3,0.2,0.2,0.6,0.2,0.2,4.4,0.8,0.3,0.2,2.4,2.1,2.3,0.6,2.6,0.7,0.2,0.2,0.2,1.7,0.2",
      "records": "Noise floor,Soft proof,New scan,Color match,Retouch,Framing",
      "classes": "1,1,3,2,3,2,1,3,1,3,2"
    },
    {
      "name": "Oct",
      "readings": "0.2,1.9,0.7,0.3,6.8,1,0.4,0.2,0.3,0.4,3.9,0.4,0.2,0.4,0.7,3.1,2.1,0.2,1.6,1.3,3.6,0.2,0.2,0.3,3.1,0.2,2.8,3.2,1.3,0.2,3.6,0.2,2.9,0.2,2,0.4,1.5,0.2,2.4,3.1",
      "records": "Noise floor,Soft proof,New scan,Color match,Retouch,Framing",
      "classes": "1,1,3,2,3,2,1,3,1,3,2"
    }
  ],
  "categories": [
    "Studio",
    "Printing",
    "Finishing"
  ],
  "unit": "h",
  "focus": 116,
  "radius": 4.7,
  "divisions": 4,
  "ceiling": 10,
  "spacing": 1.13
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
function readSamples(data,signed=false,otherwise='0,1,0'){
  const parse=v=>Array.isArray(v)?v.slice(0,100000):String(v??'').trim().slice(0,2000000).split(/[\s,;]+/)
  const samples=parse(data).map(Number).filter(x=>Number.isFinite(x)).map(x=>signed?x:abs(x))
  if(samples.length<2)return parse(otherwise).map(Number)
  return samples
}
function sampleAt(arr,u,wrap=false){
  const n=arr.length,a=wrap?mod(u,n):clamp(u,0,n-1),i=floor(a)
  return lerp(arr[i],arr[(i+1)%n],a-i)
}
function reduceSamples(arr,n,mode='peak'){
  return range(n,i=>{
    if(n>=arr.length)return sampleAt(arr,i*(arr.length-1)/max(1,n-1))
    const a=floor(i*arr.length/n),b=floor((i+1)*arr.length/n)
    let sum=0,peak=0
    for(let j=a;j<b;j++){
      sum+=arr[j]*arr[j]
      if(abs(arr[j])>abs(peak))peak=arr[j]
    }
    return mode==='rms'?sqrt(sum/(b-a)):peak
  })
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"focus":[1,1000,1],"radius":[1.5,13,0.1],"divisions":[2,8,1],"ceiling":[1,80,1],"spacing":[1,1.6,0.01]}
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
  const host=element('div',root,'view-grouped-duration-scatter')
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
    const periods=values('periods',18),groups=values('categories',16),n=periods.length
    const points=periods.flatMap((p,col)=>{
     const tags=readSamples(p.classes,false,'1,1'),jobs=p.records.split(',')
     return readSamples(p.readings).slice(0,200).map((value,k)=>({col,value,job:jobs[k%jobs.length],tag:mod(round(tags[k%tags.length])-1,groups.length)}))
    })
    const top=points.reduce((s,p)=>max(s,p.value),o.ceiling),rows=range(n,i=>points.filter(p=>p.col===i).sort((a,b)=>a.value-b.value))
    const desc=i=>{const p=points[i];return [periods[p.col].name,p.job,groups[p.tag],p.value+' '+o.unit].join(', ')}
    const pick=cursor(points.length,o.focus-1,(x,y)=>{
     let best=36,winner=-1
     points.forEach((p,i)=>{const d=hypot(x-p.x,y-p.y);if(d<best){best=d;winner=i}})
     return winner
    },desc,{name:'Inspect a duration'})
    let box
    function pack(width,height,dx,left,base,span){
     let radius=min(o.radius,dx*.154)
     for(let row of rows)for(let p of row)p.y=base-p.value/top*span
     for(let iteration=0;iteration<18;iteration++){
       const minDist=2*radius*o.spacing
       let free=true
       for(let j=0;j<n;j++){
         const x=left+(j+.5)*dx,row=rows[j]
         for(let i=0;i<row.length;i++){
           const p=row[i],neighbors=[]
           for(let k=i-1;k>=0&&row[k].y-p.y<minDist;k--)neighbors.push(row[k])
           const occupied=neighbors.map(q=>{
             const d=sqrt(max(0,minDist**2-(p.y-q.y)**2))+.01
             return [q.x-d,q.x+d]
           }).sort((a,b)=>a[0]-b[0])
           let start=0,end=-Infinity
           p.x=x
           for(const [a,b] of occupied){
             if(a>end){start=a;end=b}else end=max(end,b)
             if(start<x&&end>x){
               p.x=x-start<=end-x?start:end
             }
           }
           if(abs(p.x-x)+radius>.441*dx)free=false
         }
       }
       if(free)break
       radius*=.865
     }
     return {width,height,radius}
    }
    return (w,h)=>{
     const left=w*.042,base=h*.861,span=h*.761,dx=w*.835/n
     if(!box||box.width!==w||box.height!==h)box=pack(w,h,dx,left,base,span)
     const s=clamp(min(dx*.221,h*.036),10,18),r=box.radius
     rect(0,0,w,h,paper)
     for(let i=0;i<=o.divisions;i++)cap(format(top*i/o.divisions,top%o.divisions?1:0)+o.unit,w*.981,base-span*i/o.divisions,max(9.5,s*.782),mix(o.ink,paper,.33),'right',w*.095)
     for(let i=0;i<n;i++){
       const x=left+dx*(i+.5)
       ctx.setLineDash([2,5]);line(x+dx*.5,h*.085,x+dx*.5,base,rgba(o.ink,.213),1)
       ctx.setLineDash([])
       txt(periods[i].name,x,base+h*.065,s,mix(paper,o.ink,.76),450,'center',dx*.88)
     }
     const active=points[pick()]
     for(const p of points)circle(ctx,p.x,p.y,r,rgba(c(p.tag),p===active?1:.73))
     const {x,y,value,tag,job}=active
     circle(ctx,x,y,r*1.94,paper);circle(ctx,x,y,r*1.06,c(tag));arc(x,y,r*1.812,0,tau,c(tag),1.25)
     const title=job+'   '+format(value,1)+' '+o.unit
     const W=min(w*.64,max(width(title,s,550,face),width(groups[tag],s*.8,500,face))+s*2.35),H=s*3.79
     const X=clamp(x-W*.5,5,w-5-W),Y=y>H+4*r+9?y-r*3.1-H:y+r*3.1
     rect(X,Y,W,H,mix(paper,o.ink,.10),6,rgba(o.ink,.24))
     txt(title,X+s*.796,Y+H*.326,s,o.ink,550,'left',W-s*1.55)
     circle(ctx,X+s*1.017,Y+H*.714,s*.218,c(tag))
     txt(groups[tag],X+s*1.58,Y+H*.714,s*.845,o.ink,465,'left',W-s*2)
    }
  }
}
