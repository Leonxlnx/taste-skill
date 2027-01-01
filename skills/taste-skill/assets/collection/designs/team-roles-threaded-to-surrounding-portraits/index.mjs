// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#f8f6ef",
  "ink": "#2b2926",
  "colors": [
    "#b5a895",
    "#d13921"
  ],
  "members": [
    {
      "name": "Van Gogh",
      "src": "media/museum/m436532.webp",
      "x": 0.497,
      "y": 0.435,
      "zoom": 1.35,
      "label": 6
    },
    {
      "name": "Rembrandt",
      "src": "media/museum/m437397.webp",
      "x": 0.456,
      "y": 0.381,
      "zoom": 1.64,
      "label": 1
    },
    {
      "name": "Frye",
      "src": "media/museum/m436821.webp",
      "x": 0.519,
      "y": 0.254,
      "zoom": 1.903,
      "label": 5
    },
    {
      "name": "Massys",
      "src": "media/museum/m436986.webp",
      "x": 0.548,
      "y": 0.412,
      "zoom": 1.213,
      "label": 3
    },
    {
      "name": "Vermeer",
      "src": "media/museum/m437880.webp",
      "x": 0.328,
      "y": 0.442,
      "zoom": 2.38,
      "label": 8
    },
    {
      "name": "Ingres",
      "src": "media/museum/m459106.webp",
      "x": 0.515,
      "y": 0.206,
      "zoom": 2.041,
      "label": 4
    },
    {
      "name": "Romney",
      "src": "media/museum/m459127.webp",
      "x": 0.526,
      "y": 0.255,
      "zoom": 1.746,
      "label": 7
    },
    {
      "name": "Houdon",
      "src": "media/museum/m200668.webp",
      "x": 0.503,
      "y": 0.401,
      "zoom": 1.775,
      "label": 9
    },
    {
      "name": "Labille-Guiard",
      "src": "media/museum/m436840.webp",
      "x": 0.532,
      "y": 0.453,
      "zoom": 1.638,
      "label": 2
    }
  ],
  "size": 0.174,
  "spread": 0.88,
  "weight": 0.957,
  "focus": 2,
  "seed": 312,
  "angle": -101,
  "bend": 0.64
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
  const limits={"seed":[0,4294967295,1],"angle":[-180,180,1],"size":[0.11,0.229,0.001],"spread":[0.63,1,0.001],"weight":[0.31,2,0.01],"focus":[1,15,1],"bend":[0.15,1.11,0.01]}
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
  const host=element('div',root,'view-team-roles-threaded-to-surrounding-portraits')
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
    const imageCache=new Map()
    function load(input){
     const src=typeof input==='string'?input:input?.src
     if(!src)return null
     if(imageCache.has(src))return imageCache.get(src)
     const picture=element('img')
     if(/^https?:\/\//i.test(src))picture.crossOrigin='anonymous'
     picture.decoding='async'
     on(picture,'load',request);on(picture,'error',request)
     imageCache.set(src,picture)
     picture.src=src
     return picture
    }
    function show(image,x,y,w,h,fit='cover',posX=.5,posY=.5,context=ctx){
     if(!(image?.naturalWidth&&image.naturalHeight&&w>0&&h>0))return false
     const iw=image.naturalWidth,ih=image.naturalHeight
     const k=(fit==='contain'?min:max)(w/iw,h/ih)
     const a=min(w/k,iw),b=min(h/k,ih)
     context.drawImage(image,(iw-a)*posX,(ih-b)*posY,a,b,x+(w-a*k)*posX,y+(h-b*k)*posY,a*k,b*k)
     return true
    }
    function corner(x,y,w,h,r=0,context=ctx){
     context.beginPath()
     if(r>0)context.roundRect(x,y,w,h,min(r,w*.5,h*.5))
     else context.rect(x,y,w,h)
    }
    function crop(image,x,y,w,h,r=0,fit='cover',posX=.5,posY=.5){
     if(!(w>0&&h>0))return
     ctx.save();corner(x,y,w,h,r);ctx.clip();show(image,x,y,w,h,fit,posX,posY);ctx.restore()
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
    const {trace,tip,wire,cubic,weave,elbowAt}=wiring(ctx)
    const rows=values('members',15).map((d,i)=>({...d,img:load(d.src),i}))
    const byLabel=rows.slice().sort((a,b)=>a.label-b.label)
    let hits=[]
    const select=cursor(rows.length,o.focus-1,(x,y)=>hits.findLast(v=>abs(x-v.x)<v.width/2&&abs(y-v.y)<v.height/2)?.i??-1,i=>rows[i].name,{name:'Portrait'})
    return (w,h)=>{
     const compact=w<629||w/h<1.104,u=min(w,h),active=select(),n=rows.length
     const rng=random(o.seed),R=u*o.size*min(1.11,9/n)
     const center=[w*.5,h*.5],X=w*.397*o.spread,Y=h*.417*o.spread
     const angles=rows.map((d,i)=>{
       const a=o.angle*rad+tau*(i/n+(rng()-.5)*.212/n),s=R*(.853+rng()*.284)
       return {d,x:center[0]+cos(a)*X*(.94+rng()*.138),y:center[1]+sin(a)*Y*(.917+rng()*.096),w:s*(.836+rng()*.26),h:s*(.99+rng()*.169)}
     })
     const cols=compact?min(2,n):min(3,n),lines=ceil(n/cols),fs=min(w*(compact?.0284:.018),h*.235/lines)
     function linesFor(name,fs,weight,room){
     if(w>=360||width(name,fs,weight)<=room)return [name]
     const words=String(name).trim().split(/\s+/)
     let rows=[name],cost=Infinity
     for(let split=1;split<words.length;split++){
       const pair=[words.slice(0,split).join(' '),words.slice(split).join(' ')]
       const used=max(...pair.map(s=>width(s,fs,weight)))
       if(used<cost){rows=pair;cost=used}
     }
     return rows
    }
     const parts=byLabel.map(v=>linesFor(v.name,fs,629,w*.191-fs*.536))
     const gap=fs*(parts.some(rows=>rows.length>1)?2.84:1.93)
     for(let j=0;j<20;j++)for(let d of angles){
       for(let other of angles)if(other!==d){
         const x=d.x-other.x,y=d.y-other.y,U=(d.w+other.w)*.556-abs(x),V=(d.h+other.h)*.556-abs(y)
         if(U>0&&V>0){if(U<V)d.x+=Math.sign(x||1)*U*.55;else d.y+=Math.sign(y||1)*V*.55}
       }
       d.x=clamp(d.x,d.w*.61,w-d.w*.61)
       d.y=clamp(d.y,d.h*.61,h-d.h*.61)
     }
     const anchors=byLabel.map((v,i)=>{
       const col=(i%cols)-(min(n-floor(i/cols)*cols,cols)-1)*.5
       const x=w*.5+col*w*(compact?.201:.135)+(rng()-.5)*fs*.802
       const y=h*.5+(floor(i/cols)-(lines-1)*.5)*gap+(rng()-.5)*fs*.402
       const copy=parts[i],widthLabel=min(max(...copy.map(s=>width(s,fs,530)))+fs*.847,w*(compact?.191:.123))
       return {x,y,i:v.i,copy,width:widthLabel,height:fs*(1.389+(copy.length-1)*1.14)}
     })
     hits=[];rect(0,0,w,h,paper)
     for(let lit of [false,true])for(const a of angles){
       const {i}=a.d
       if((i===active)!==lit)continue
       const near=anchors.find(v=>v.i===i),dx=near.x-a.x,dy=near.y-a.y
       const k=.5/max(.01,abs(dx)/a.w,abs(dy)/a.h)
       const [x,y]=[a.x+dx*k,a.y+dy*k]
       const alt=abs(dy)>abs(dx)
       const p=weave([x,y],[near.x,near.y],o.bend,alt)
       p[1][alt?0:1]+=u*(.043*sin(1.731*i+.7))
       wire(p,lit?o.weight*1.631:o.weight,lit?c(1):rgba(c(0),.789))
     }
     for(let a of angles){
       const {d}=a,img=d.img,x=a.x-a.w*.5,y=a.y-a.h*.5,k=clamp(num(d.zoom,1),1,5)
       ctx.save();corner(x,y,a.w,a.h);ctx.clip()
       if(img?.naturalWidth){
          const U=img.naturalWidth,V=img.naturalHeight,s=max(a.w/U,a.h/V)*k
          const rx=clamp(U*num(d.x,.5)*s,a.w*.5,U*s-a.w*.5)
          const ry=clamp(V*num(d.y,.5)*s,a.h*.5,V*s-a.h*.5)
          ctx.drawImage(img,a.x-rx,a.y-ry,U*s,V*s)
       }
       ctx.restore()
       if(active===d.i)rect(x-2,y-2,a.w+4,a.h+4,'',0,c(1),o.weight*1.693)
       hits.push({x:a.x,y:a.y,i:d.i,width:a.w,height:a.h})
     }
     for(let b of anchors){
       rect(b.x-b.width*.5,b.y-b.height*.5,b.width,b.height,paper)
       b.copy.forEach((s,j)=>txt(s,b.x,b.y+(j-(b.copy.length-1)*.5)*fs*1.14,fs,b.i===active?c(1):o.ink,b.i===active?629:472,'center',b.width-fs*.536))
       hits.push(b)
     }
    }
  }
}
