// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "label": "Explore connections below the waterfront",
  "paper": "#fffefa",
  "ink": "#28283f",
  "wash": "#8a8ad1",
  "colors": [
    "#ff9479",
    "#72dcc5",
    "#ffce65",
    "#d597e1",
    "#7eaef7"
  ],
  "first": 3,
  "perspective": 0.275,
  "stroke": 1.04,
  "cable": 0.126,
  "slack": 1.05,
  "roughness": 0.72,
  "scale": 1,
  "shading": 0.83,
  "grain": 0.205,
  "seed": 437,
  "speed": 0.23,
  "sites": [
    {
      "name": "Boathouse",
      "roof": "shed",
      "width": 1.05,
      "height": 1.34,
      "bays": 3,
      "levels": 1,
      "turn": -1,
      "src": ""
    },
    {
      "name": "Exchange",
      "roof": "flat",
      "width": 1.16,
      "height": 1.95,
      "bays": 3,
      "levels": 4,
      "turn": 1,
      "src": ""
    },
    {
      "name": "Print works",
      "roof": "saw",
      "width": 1.48,
      "height": 1.15,
      "bays": 4,
      "levels": 2,
      "turn": -1,
      "src": ""
    },
    {
      "name": "Clock house",
      "roof": "clock",
      "width": 0.85,
      "height": 2.33,
      "bays": 2,
      "levels": 1,
      "turn": 1,
      "src": ""
    },
    {
      "name": "Merchant lofts",
      "roof": "steps",
      "width": 1.22,
      "height": 1.86,
      "bays": 3,
      "levels": 3,
      "turn": -1,
      "src": ""
    },
    {
      "name": "Carpentry shop",
      "roof": "shed",
      "width": 0.95,
      "height": 1.38,
      "bays": 2,
      "levels": 2,
      "turn": 1,
      "src": ""
    },
    {
      "name": "Signal store",
      "roof": "flat",
      "width": 1.12,
      "height": 1.9,
      "bays": 4,
      "levels": 3,
      "turn": -1,
      "src": ""
    }
  ],
  "links": [
    {
      "from": "Boathouse",
      "to": "Print works",
      "tone": 0
    },
    {
      "from": "Print works",
      "to": "Signal store",
      "tone": 1
    },
    {
      "from": "Exchange",
      "to": "Merchant lofts",
      "tone": 2
    },
    {
      "from": "Clock house",
      "to": "Carpentry shop",
      "tone": 3
    },
    {
      "from": "Merchant lofts",
      "to": "Signal store",
      "tone": 0
    },
    {
      "from": "Print works",
      "to": "Clock house",
      "tone": 4
    },
    {
      "from": "Boathouse",
      "to": "Carpentry shop",
      "tone": 3
    },
    {
      "from": "Exchange",
      "to": "Print works",
      "tone": 1
    }
  ]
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
// A tile of stationary dither keeps fine tints smooth without temporal noise.
function dither(ctx,w,h,opacity,seed=1){
  if(!(opacity>0))return
  const doc=ctx.canvas.ownerDocument
  const cache=ctx.canvas.__paper
  let pattern=cache?.seed===seed?cache.pattern:null
  if(!pattern){
    const tile=doc.createElement('canvas'),s=173
    tile.width=tile.height=s
    const d=tile.getContext('2d'),pic=d.createImageData(s,s),r=random(seed)
    for(let i=0;i<pic.data.length;i+=4){
      const v=r()>.5?255:0
      pic.data[i]=pic.data[i+1]=pic.data[i+2]=v
      pic.data[i+3]=floor(255*r())
    }
    d.putImageData(pic,0,0);pattern=ctx.createPattern(tile,'repeat')
    ctx.canvas.__paper={seed,pattern}
  }
  ctx.save()
  ctx.setTransform(1,0,0,1,0,0)
  ctx.globalAlpha=clamp(opacity)*.155
  ctx.fillStyle=pattern
  ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height)
  ctx.restore()
}
function noise(seed){
  const samples=new Float32Array(65536),pick=random(seed)
  for(let i=0;i<samples.length;i++)samples[i]=pick()
  const at=(x,y)=>samples[((y&255)<<8)+(x&255)]
  return (x,y)=>{
    const i=floor(x),j=floor(y),u=x-i,v=y-j
    const a=u*u*(3-2*u),b=v*v*(3-2*v)
    return lerp(lerp(at(i,j),at(i+1,j),a),lerp(at(i,j+1),at(i+1,j+1),a),b)
  }
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.61,1.28,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"first":[1,16,1],"perspective":[0.08,0.56,0.005],"stroke":[0.42,2.4,0.01],"cable":[0.04,0.26,0.002],"slack":[0.41,1.55,0.01],"roughness":[0,1.7,0.01],"shading":[0,1.4,0.005]}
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
  const host=element('div',root,'view-a-skyline-with-connections-under-the-ground')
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
    // Map a normalized texture to a lattice of projected screen coordinates.
    // Each pair of triangles shares an edge. Extend the clip by a fraction of a
    // device pixel so fractional transforms don't reveal seams on the interior.
    function mesh(ctx,image,surface,M=1,N=1,fade=1){
     const iw=image?.naturalWidth||image?.width,ih=image?.naturalHeight||image?.height
     if(!(iw&&ih&&fade>.001))return
     const ax=iw/M,ay=ih/N
     const points=range(N+1,j=>range(M+1,i=>surface(i/M,j/N)))
     const draw=(a,b,c,x,y,X,Y)=>{
       if(!a||!b||!c)return
       const x0=a[0],y0=a[1],xx=b[0]-x0,yx=b[1]-y0,xy=c[0]-x0,yy=c[1]-y0
       if(abs(xx*yy-xy*yx)<.13||min(x0,b[0],c[0])>w||max(x0,b[0],c[0])<0||min(y0,b[1],c[1])>h||max(y0,b[1],c[1])<0)return
       const centerX=x0+(xx+xy)/3,centerY=y0+(yx+yy)/3
       ctx.save();ctx.beginPath()
       for(const p of [a,b,c]){
         const dx=p[0]-centerX,dy=p[1]-centerY,L=.89/(ratio*max(.1,hypot(dx,dy)))
         ctx.lineTo(p[0]+dx*L,p[1]+dy*L)
       }
       ctx.closePath();ctx.clip()
       ctx.transform(xx/X,yx/X,xy/Y,yy/Y,x0,y0)
       ctx.drawImage(image,-x,-y)
       ctx.restore()
     }
     ctx.save();ctx.globalAlpha*=fade
     for(let j=0;j<N;j++)for(let i=0;i<M;i++){
        const a=points[j][i],b=points[j][i+1],c=points[j+1][i],d=points[j+1][i+1]
        draw(a,b,c,ax*i,ay*j,ax,ay);draw(d,c,b,ax*(i+1),ay*(j+1),-ax,-ay)
     }
     ctx.restore()
    }
    const negatives=new Map()
    function plate(image,aspect,maxWidth=576,dx=.5,dy=.5){
     if(!image?.naturalWidth)return null
     const key=[aspect,maxWidth,dx,dy].join('|')
     if(!negatives.has(image))negatives.set(image,new Map())
     const group=negatives.get(image)
     if(group.has(key))return group.get(key)
     const p=element('canvas');p.width=min(maxWidth,round(image.naturalWidth*1.1));p.height=round(p.width/max(.22,aspect))
     show(image,0,0,p.width,p.height,'cover',dx,dy,p.getContext('2d'));group.set(key,p)
     return p
    }

    const fleck=noise(o.seed),sites=values('sites',16).map((s,i)=>({
     ...s,index:i,width:clamp(num(s.width,1),.42,2.4),height:clamp(num(s.height,1.4),.6,3.8),
     bays:clamp(round(num(s.bays,3)),1,9),levels:clamp(round(num(s.levels,2)),1,8),
     logo:load(s.src),ports:[]
    }))
    const addresses=new Map(sites.map(s=>[s.name,s]))
    const links=[]
    for(const link of values('links',42)){
     const a=addresses.get(link.from),b=addresses.get(link.to)
     if(!a||!b)continue
     const id=links.length
     const A={site:a,target:b.index,id},B={site:b,target:a.index,id}
     a.ports.push(A);b.ports.push(B)
     links.push({A,B,id,tone:round(num(link.tone,id))})
    }
    for(const s of sites){
     s.ports.sort((a,b)=>a.target-b.target||a.id-b.id)
     s.ports.forEach((v,i)=>{v.u=(i+.5)/s.ports.length})
    }
    let D=1,street=0,pen=1,gap=.106
    const chosen=cursor(sites.length,o.first-1,(x,y)=>{
     for(const s of sites)if(abs(x-s.x)<s.w*.54&&y>=street-s.h&&y<=street)return s.index
     let best=-1,score=Infinity
     for(const l of links)if(l.points)for(const p of l.points){
        const d=hypot(p[0]-x,p[1]-y)
        if(d<score&&d<max(11,D*o.cable)){score=d;best=l.A.site.index}
     }
     return best
    },i=>sites[i].name,{name:o.label})
    const facade=doc.createElement('canvas'),walls=facade.getContext('2d')
    let geometry='',skyline=''
    dispose(()=>{facade.width=facade.height=1})
    function drawSkyline(ctx,w,current){
     const {line,poly,ink,arc}=lettering(ctx,o)
     function sketch(raw,color=o.ink,weight=1,closed=false){
      const points=closed?raw.concat([raw[0]]):raw
      const shake=o.roughness*min(2.4,D*.018)
      for(let pass=0;pass<2;pass++){
        ctx.beginPath()
        for(let j=1;j<points.length;j++){
         const [x,y]=points[j-1],[u,v]=points[j]
         const len=max(.01,hypot(x-u,y-v)),n=ceil(len/max(2.2,D*.04))
         for(let i=0;i<=n;i++){
           const a=i/n,X=lerp(x,u,a),Y=lerp(y,v,a)
           const k=(fleck(X*.115+pass*17,Y*.156)-.5)*shake*(pass?1.32:1)
           ctx.lineTo(X+(y-v)*k/len,Y+(u-x)*k/len)
         }
        }
        ink(rgba(color,pass?.37:.89),weight*pen*(pass?.58:1))
      }
     }
     function building(s,selected){
      const side=s.turn<0?-1:1,shade=selected?mix(o.wash,c(1),.18):o.wash
      const corner=s.x+side*s.w*.147
      const top=street-s.h
      const slope=o.perspective
      const outer=(c,h)=>[c,top+s.h*h+abs(c-corner)*slope*(.9-h*.94)]
      const cornerAt=(y)=>[corner,top+s.h*y]
      const broad=s.x-s.w*.5*side,short=s.x+s.w*.5*side
      const wall=(edge,u,v)=>outer(lerp(corner,edge,u),v)
      const color=selected?o.ink:mix(o.ink,o.wash,.085)
      const trim=(pts,lw=1)=>sketch(pts,color,lw)
      const surface=(polygon,dark)=>{
        const tint=stops(ctx.createLinearGradient(0,top,0,street),[
         [0,mix(paper,shade,.016+.036*dark)],[.48,mix(paper,shade,.016+.112*dark)],
         [.82,mix(paper,shade,.25*o.shading+.106*dark)],[1,mix(paper,shade,.61*o.shading+.23*dark)]
        ])
        poly(polygon,tint)
        ctx.save();ctx.clip()
        const rand=random(o.seed+s.index)
        const area=clamp(round(s.w*s.h*.075),120,3800)
        for(let j=0;j<area;j++){
           const x=s.x+(rand()-.5)*s.w,y=street-s.h*pow(rand(),1.7)
           ctx.fillStyle=rgba(rand()>.36?shade:color,rand()*.16*o.shading)
           ctx.fillRect(x,y,rand()*1.5,rand()*1.4)
        }
        ctx.restore()
        sketch(polygon,color,1.02,true)
      }
      const t=s.roof==='clock'?.173:s.roof==='steps'?.19:s.roof==='shed'?.17:s.roof==='saw'?.21:0
      for(const [edge,dark] of [[short,1],[broad,0]]){
        const at=(u,v)=>wall(edge,u,v)
        const outline=[at(0,1),at(0,t)]
        if(!dark&&s.roof==='shed')outline.push(at(.52,.01))
        if(!dark&&s.roof==='saw')for(let j=0;j<3;j++)outline.push(at((j+.98)/3,.024),at((j+1)/3,t))
        outline.push(at(1,t),at(1,1))
        surface(outline,dark)
        if(s.roof==='shed'&&dark){
          const u=wall(broad,.52,.01)
          const roof=[at(0,t),at(1,t),[u[0]+short-corner,u[1]+abs(short-corner)*slope],u]
          poly(roof,mix(paper,shade,.24));sketch(roof,color,.9,true)
          for(let k=1;k<7;k++)trim([at(k/7,t),[u[0]+(short-corner)*k/7,u[1]+abs(short-corner)*slope*k/7]],.26)
        }
        const inside=(u,y)=>at(u,lerp(t+.073,.89,y))
        if(!dark&&s.logo?.naturalWidth){
           mesh(ctx,s.logo,(x,y)=>inside(.5+(x-.5)*.8*side,.36+.42*(y-.5)),3,3)
           continue
        }
        if(!dark&&s.roof==='clock'){
          const [x,y]=inside(.5,.175),r=s.w*.201
          ctx.save();ctx.translate(x,y);ctx.transform(.84,-side*.17,0,1,0,0)
          circle(ctx,0,0,r,paper);arc(0,0,r,0,tau,color,pen*.91)
          arc(0,0,r*.86,0,tau,rgba(color,.63),pen*.41)
          for(let k=0;k<12;k++)line(cos(k*tau/12)*r*.68,sin(k*tau/12)*r*.68,cos(k*tau/12)*r*.82,sin(k*tau/12)*r*.82,color,pen*.41)
          line(0,0,-r*.48,-r*.23,color,pen*.87);line(0,0,r*.18,-r*.65,color,pen*.87)
          ctx.restore()
          for(let k=0;k<3;k++)trim([inside(.27+k*.23,.43),inside(.27+k*.23,.89)],.57)
          continue
        }
        if(dark&&s.index%3!==0){
          if(s.index%2){
            for(let j=0;j<4;j++)trim([inside(.16+.177*j,.03),inside(.16+.177*j,.92)],.57)
          }else{
            for(let j=0;j<3;j++)trim([inside(.15,.16+j*.07),inside(.72,.16+j*.07)],.73)
          }
          continue
        }
        if(!dark&&s.roof==='shed'){
          const panel=[inside(.22,.32),inside(.82,.32),inside(.82,1.115),inside(.22,1.115)]
          poly(panel,rgba(shade,.17));trim(panel.concat([panel[0]]),.77)
          for(let j=1;j<=4;j++)trim([inside(.24,.32+j*.145),inside(.81,.32+j*.145)],.36)
          const mid=at(.5,.19)
          circle(ctx,...mid,D*.035,color)
          continue
        }
        const nx=dark?max(1,s.bays-1):s.bays,ny=s.levels
        for(let j=0;j<ny;j++){
          const y=.046+.687*j/ny
          if(!dark&&s.index%3===0){
            const box=[inside(.154,y),inside(.854,y),inside(.854,y+.072),inside(.154,y+.072)]
            poly(box,rgba(shade,.17));trim(box.concat([box[0]]),.64)
            trim([inside(.154,y+.096),inside(.854,y+.096)],.34)
            continue
          }
          for(let k=0;k<nx;k++){
            const u=(k+.5)/nx*.78+.11
            const dw=(dark?.084:.124)/nx
            const runs=[inside(u-dw,y),inside(u+dw,y),inside(u+dw,y+.247/ny),inside(u-dw,y+.247/ny)]
            poly(runs,rgba(color,.33));trim(runs.concat([runs[0]]),.53)
          }
        }
      }
      if(s.roof==='clock'||s.roof==='steps'){
        const k=s.roof==='steps'?.76:.85
        const apex=[corner,top]
        for(const p of [short,broad]){
          const left=lerp(corner,p,k),roof=[apex,[left,top+abs(left-corner)*slope],[left,top+s.h*t+abs(left-corner)*slope*.74],cornerAt(t)]
          poly(roof,mix(paper,o.wash,p===short?.18:.04));sketch(roof,color,.9,true)
          for(let j=1;j<=3;j++)trim([[lerp(corner,left,j/4),top+s.h*t*.31+abs(left-corner)*slope*j/4],[lerp(corner,left,j/4),top+s.h*t*.59+abs(left-corner)*slope*j/4]],.5)
        }
      }
     }
     for(const s of sites)building(s,s===current)
     const edge=sites[0].x-sites[0].w*.5
     sketch([[edge-.29*D,street],[w-edge+.29*D,street]],o.ink,2.14)
    }
    function position(w,h){
     const width=sites.reduce((sum,s)=>sum+s.width,0)+gap*(sites.length-1)
     const height=max(...sites.map(s=>s.height)),sag=.742*o.slack
     D=min(w*.881/width,h*.854/(height+sag))*o.scale
     pen=clamp(D*.022,.86,3.2)*o.stroke
     street=(h+(height-sag)*D)*.5
     let cursor=(w-width*D)*.5
     for(const s of sites){
       s.w=s.width*D;s.h=s.height*D;s.x=cursor+s.w*.5
       for(const plug of s.ports)plug.x=s.x+s.w*(plug.u-.5)*.85
       cursor+=s.w+D*gap
     }
     for(const l of links){
       const u=l.A.x,v=l.B.x,span=abs(v-u)/(width*D)
       l.thick=max(2.4,D*min(o.cable,.686*min(l.A.site.width/l.A.site.ports.length,l.B.site.width/l.B.site.ports.length)))
       const depth=D*sag*clamp(.268+span*.85+.085*sin(l.id*1.611),.23,1.03)
       l.depth=depth
       l.points=range(83,i=>{
         const u0=i/82,theta=PI*u0,turn=sin(theta)
         return [lerp(u,v,.5-.5*cos(theta)) + D*.076*sin(2*theta+l.id)*turn,
          street+depth*pow(max(0,turn),.68)*(1+.058*sin(3*theta+l.id))-.72]
       })
     }
    }
    return (w,h,t,dt,ratio)=>{
     const size=w+':'+h+':'+ratio
     if(size!==geometry){position(w,h);geometry=size}
     const current=sites[chosen()]
     // Cable highlights move continuously. Rebuild the street only when a visible detail changes.
     const key=size+':'+current.index+':'+sites.map(s=>s.logo?.naturalWidth||0).join(',')
     if(key!==skyline){
       facade.width=canvas.width;facade.height=canvas.height
       walls.setTransform(ratio,0,0,ratio,0,0)
       drawSkyline(walls,w,current);skyline=key
     }
     rect(0,0,w,h,paper)
     const list=links.slice().sort((a,b)=>b.depth-a.depth)
     for(const l of list){
       const on=l.A.site===current||l.B.site===current
       const cable=on?c(l.tone):mix(c(l.tone),paper,.15)
       const thick=l.thick
       poly(l.points,'',paper,thick+pen*1.83,false)
       poly(l.points,'',o.ink,thick+pen*1.52,false)
       poly(l.points,'',cable,thick,false)
       poly(l.points.map(([x,y])=>[x,y+thick*.19]),'',rgba(o.ink,.14),thick*.25,false)
       if(on){
          const offset=fract(t*.61+l.id*.281)
          const path=l.points.slice(floor(68*offset),floor(68*offset)+15)
          poly(path,'',rgba('#ffffff',.72),thick*.38,false)
       }
       for(const p of [l.A,l.B])line(p.x,street-pen,p.x,street+pen*1.35,o.ink,thick*1.09,'butt')
     }
     ctx.save();ctx.resetTransform();ctx.drawImage(facade,0,0);ctx.restore()
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
