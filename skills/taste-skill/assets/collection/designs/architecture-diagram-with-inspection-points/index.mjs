// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\",sans-serif",
  "captionFont": "\"IBM Plex Mono\",monospace",
  "paper": "#e6edf2",
  "ink": "#182d45",
  "colors": [
    "#fc5725",
    "#28517e",
    "#348573"
  ],
  "title": "Camera system",
  "clusters": [
    {
      "name": "On site",
      "nodes": [
        {
          "name": "Capture",
          "detail": "RAW + JPEG",
          "note": "24 fps",
          "src": "media/pixelart/camera.png",
          "port": 0.68
        },
        {
          "name": "Timecode",
          "detail": "Sync reference",
          "note": "Global clock",
          "src": "media/pixelart/gps.png",
          "port": 0.28
        }
      ]
    },
    {
      "name": "Processing",
      "nodes": [
        {
          "name": "Match",
          "detail": "Camera profiles",
          "note": "3 channels",
          "src": "media/pixelart/search.png",
          "port": 0.42
        },
        {
          "name": "Render",
          "detail": "Proxies",
          "note": "4 workers",
          "src": "media/pixelart/image.png",
          "port": 0.7
        }
      ]
    },
    {
      "name": "Delivery",
      "nodes": [
        {
          "name": "Backup",
          "detail": "RAID archive",
          "note": "Dual copy",
          "src": "media/pixelart/shield.png",
          "port": 0.29
        },
        {
          "name": "Preview",
          "detail": "Private links",
          "note": "48 hours",
          "src": "media/pixelart/cloud.png",
          "port": 0.6
        }
      ]
    }
  ],
  "active": 3,
  "hatch": 6,
  "edge": 1.04,
  "showGrid": true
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
  const limits={"active":[1,35,1],"hatch":[3,17,0.1],"edge":[0.6,3,0.1]}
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
  const host=element('div',root,'view-architecture-diagram-with-inspection-points')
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
    const groups=values('clusters',5),nodes=[]
    const panels=groups.map((g,i)=>g.nodes.slice(0,5).map((row,j)=>{
     const b={...row,i,j,image:load(row.src),index:nodes.length}
     nodes.push(b);return b
    }))
    const focus=cursor(nodes.length,o.active-1,(x,y)=>nodes.findIndex(p=>x>=p.x-3&&x<=p.x+p.W+4&&y>=p.y-p.s&&y<=p.y+p.H+p.s),i=>{
     const z=nodes[i];return groups[z.i].name+', '+[z.name,z.detail,z.note].join(', ')
    },{name:o.title})
    description(nodes.map(p=>groups[p.i].name+' '+p.name+' '+p.detail+' '+p.note).join('. '))
    return (w,h)=>{
     rect(0,0,w,h,paper)
     const compact=w<1.294*h,n=groups.length,domain=compact?w*.612:w*.9
     const fs=clamp(min(w*.024,h*.037),11,19)
     const count=max(...panels.map(p=>p.length))
     const dx=compact?0:domain/n,dy=compact?h*.784/n:0
     const outline=rgba(o.ink,.285)
     if(o.showGrid)for(let y=7;y<h;y+=12)for(let x=6;x<w;x+=12)circle(ctx,x,y,.75,rgba(o.ink,.145))
     const X=compact?w*.055:w*.046,Y=compact?h*.126:h*.291
     const W=compact?domain:w*.906,H=compact?h*.816:h*.562
     rect(X,Y,W,H,mix(paper,'#ffffff',.42),3,outline)
     txt(o.title,X+fs*.25,Y-fs*1.04,fs,o.ink,510,'left',domain)
     const gap=compact?w*.031:min(w*.034,dx*.166)
     for(let i=0;i<n;i++){
       const x=X+gap*.5+i*dx,y=Y+gap*.5+i*dy,blockW=(compact?W:dx)-gap,blockH=(compact?dy:H)-gap
       rect(x,y,blockW,blockH,mix(paper,c(i%2+1),.072),2,outline,o.edge)
       const head=min(fs*2.7,blockH*.264)
       const port=panels[i][0]?.port??.5,labelRight=!compact&&port<.5
       cap(groups[i].name,x+blockW*(labelRight?.932:.068),y+head*.5,min(fs*.942,head*.528),o.ink,labelRight?'right':'left',blockW*(compact?.85:.398))
       const pitch=(blockH-head)/count,portSize=min(fs*.746,pitch*.217)
       panels[i].forEach((p,j)=>{
          const left=x+blockW*.083,top=y+head+pitch*j,hold=blockW*.834,tall=pitch*.827
          Object.assign(p,{x:left,y:top,W:hold,H:tall,s:portSize})
          const active=focus()===p.index
          rect(left,top,hold,tall,active?'#ffffff':mix(paper,'#ffffff',.612),2,active?o.ink:outline,o.edge)
          if(!active&&j>0){
            ctx.save();ctx.beginPath();ctx.rect(left,top,hold,tall);ctx.clip()
            for(let l=-tall;l<hold;l+=o.hatch)line(left+l,top+tall,left+l+tall,top,rgba(o.ink,.09),.75)
            ctx.restore()
          }
          txt(p.name,left+hold*.5,top+tall*.5,clamp(min(fs,tall*.466),8,22),o.ink,525,'center',hold*.856)
          p.X=compact?left+hold:left+clamp(num(p.port),.1,.9)*hold
          p.Y=compact?top+tall*clamp(num(p.port),.12,.88):j===0?top:top+tall
          rect(p.X-portSize*.5,p.Y-portSize*.5,portSize,portSize,c(0),0,paper,.82)
          if(active)rect(p.X-portSize*.261,p.Y-portSize*.261,portSize*.522,portSize*.522,o.ink)
       })
       if(i<n-1){
         const x0=compact?x+blockW*.309:x+blockW,y0=compact?y+blockH:y+blockH*.59
         trace([[x0,y0],[x0+(compact?0:gap*.921),y0+(compact?gap*.921:0)]],o.edge,o.ink,{arrow:min(7,gap*.378)})
       }
     }
     const current=nodes[focus()],{X:ax,Y:ay}=current
     const bw=compact?w*.279:min(w*.229,h*.423),bh=compact?min(h*.204,bw*1.19):h*.195
     const bx=compact?w*.697:clamp(ax-bw*.5,w*.016,w*.984-bw)
     const by=compact?clamp(ay-bh*.5,h*.05,h*.95-bh):current.j===0?h*.023:h*.784
     const p=compact?[bx,by+bh*.5]:[clamp(ax,bx+5,bx+bw-5),current.j===0?by+bh:by]
     const patch=current.j>0&&!compact
     if(patch&&by<current.y+current.H){const d=max(3,by+bh-h*.984);p[1]=max(current.y+current.H,by-d)}
     trace([[ax,ay],p],o.edge,o.ink)
     const top=patch?max(by,current.y+current.H+fs*.6):by,height=min(bh,h*.986-top)
     rect(bx,top,bw,height,o.ink,3)
     const sz=min(.38*height,.314*bw),iy=top+height*(compact?.254:.5),ix=bx+bw*(compact?.5:.203)
     rect(ix-sz*.649,iy-sz*.649,sz*1.298,sz*1.298,paper,3)
     ctx.imageSmoothingEnabled=false;show(current.image,ix-sz*.5,iy-sz*.5,sz,sz,'contain')
     const center=bx+bw*(compact?.5:.642),v=compact?bw*.905:bw*.557
     txt(current.detail,center,top+height*(compact?.649:.392),min(fs*.922,height*.172),paper,520,'center',v)
     cap(current.note,center,top+height*(compact?.821:.652),min(max(9.5,fs*.71),height*.141),rgba(paper,.78),'center',v)
    }
  }
}
