// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "paper": "#edeee9",
  "ink": "#232521",
  "colors": [
    "#585e56",
    "#aeb1a6",
    "#ec5d26",
    "#e1e3dc"
  ],
  "weight": 1.04,
  "edge": 0.32,
  "grain": 0.119,
  "seed": 3939,
  "focus": 1,
  "views": [
    {
      "name": "Rear",
      "width": 1,
      "src": "",
      "ports": [
        {
          "x": 0.099,
          "group": "DC",
          "shape": "slot"
        },
        {
          "x": 0.285,
          "group": "In 1–4",
          "shape": "jack"
        },
        {
          "x": 0.399,
          "group": "In 1–4",
          "shape": "jack"
        },
        {
          "x": 0.513,
          "group": "In 1–4",
          "shape": "jack"
        },
        {
          "x": 0.627,
          "group": "In 1–4",
          "shape": "jack"
        },
        {
          "x": 0.838,
          "group": "Record",
          "shape": "switch"
        }
      ]
    },
    {
      "name": "Front",
      "width": 1,
      "src": "",
      "ports": [
        {
          "x": 0.168,
          "group": "Power",
          "shape": "switch"
        },
        {
          "x": 0.376,
          "group": "Aux",
          "shape": "jack"
        },
        {
          "x": 0.487,
          "group": "Aux",
          "shape": "jack"
        },
        {
          "x": 0.674,
          "group": "Mix",
          "shape": "jack"
        },
        {
          "x": 0.868,
          "group": "Gain",
          "shape": "dial"
        }
      ]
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"seed":[0,4294967295,1],"grain":[0,1,0.01],"edge":[0.18,0.59,0.01],"weight":[0.5,2.4,0.01],"focus":[1,32,1]}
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
  const host=element('div',root,'view-grouped-port-labels-under-a-pair-of-views')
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
    if(o.font)try{doc.fonts?.load('523 16px '+o.font).then(request,()=>{})}catch{}
    if(o.font)try{doc.fonts?.load('636 16px '+o.font).then(request,()=>{})}catch{}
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
    const views=values('views',4).map(v=>({...v,image:load(v),width:clamp(num(v.width),.25,2)}))
    const groups=[]
    views.forEach(v=>{
     v.groups=[]
     v.ports=(v.ports?.length?v.ports:defaults.views[0].ports).slice(0,12).map(p=>({...p,x:clamp(num(p.x),.06,.94)})).sort((a,b)=>a.x-b.x)
     for(let p of v.ports){
       if(v.groups.at(-1)?.name===p.group)v.groups.at(-1).ports.push(p)
       else{
          const data={name:p.group,view:v.name,ports:[p],index:groups.length}
          v.groups.push(data);groups.push(data)
       }
     }
    })
    let hits=[]
    const current=cursor(groups.length,o.focus-1,(x,y)=>hits.find(o=>x>=o.x&&x<=o.x+o.w&&y>=o.y&&y<=o.y+o.h)?.k??-1,i=>groups[i].view+', '+groups[i].name,{name:'Port group'})
    return (w,h)=>{
     const compact=w<views.length*315,rows=compact?views.length:1,columns=ceil(views.length/rows)
     const pitch=w*.931/columns,dy=h*.944/rows,ink=o.ink
     const unit=min(dy*.261/o.edge,pitch*.826)/max(...views.map(v=>v.width))
     const active=current()
     rect(0,0,w,h,paper);hits=[]
     for(let i=0;i<views.length;i++){
        const v=views[i],mid=w*.5+(i%columns-(columns-1)*.5)*pitch,y=h*.028+(floor(i/columns)+.396)*dy
        const W=unit*v.width,H=W*o.edge,X=mid-W*.5,Y=y-H*.5
        const fs=min(max(10,dy*.061),dy*.083,pitch*.047)
        let top
        if(v.image?.naturalWidth)show(v.image,X,Y,W,H,'contain')
        else{
           ctx.save();ctx.shadowColor=rgba(ink,.195);ctx.shadowBlur=H*.204;ctx.shadowOffsetY=H*.143
           rect(X,Y+H*.66,W,H*.303,c(0),H*.093)
           ctx.restore()
           top=ctx.createLinearGradient(X,0,X+W,0)
           stops(top,[c(0),c(3),c(1),c(0)])
           for(let j=0;j<5;j++){
             const k=X+W*(.144+j*.178),U=min(.077*W,.282*H)
             let s=ctx.createLinearGradient(k-.5*U,0,k+.5*U,0)
             stops(s,[c(0),c(3),c(1),c(0)])
             rect(k-.5*U,Y-.261*H,U,.32*H,s,U*.083)
             for(let h=1;h<=12;h++)line(k-.5*U+U*h/13,Y-.249*H,k-.5*U+U*h/13,Y,rgba(ink,.284),.61)
           }
           rect(X,Y,W,H,top,min(.093*H,W*.044))
           const surface=ctx.createLinearGradient(0,Y,0,Y+H)
           stops(surface,[[0,c(3)],[.045,c(1)],[.094,mix(c(1),c(3),.82)],[.923,c(1)],[.955,c(0)],[1,ink]])
           rect(X+W*.008,Y,W*.984,H,surface,H*.077)
           line(X+W*.027,Y+.097*H,X+W*.972,Y+.097*H,rgba(paper,.684))
        }
        const ends=[]
        for(let g of v.groups){
           const live=g.index===active,color=live?c(2):ink
           const pts=g.ports.map(p=>X+p.x*W)
           const a=pts[0],b=pts.at(-1),center=(a+b)*.5
           const join=y+H*.481+dy*.07,L=min(max(width(g.name,fs,523),width(g.name,fs,636)),W*.36,2*(center-4),2*(w-center-4))
           let lane=0
           while(ends[lane]&&ends[lane]>center-L*.5&&lane<2)lane++
           ends[lane]=center+L*.5+fs*.56
           const yy=join+dy*(.137+.108*lane)
           for(let j=0;j<g.ports.length;j++){
             const p=g.ports[j],x=pts[j],R=min(W*.036,H*.166)
             if(!v.image?.naturalWidth){
               if(p.shape==='jack'){
                  circle(ctx,x,y,R*1.091,c(3));circle(ctx,x,y,R,ink)
                  arc(x,y,R*.638,0,tau,c(0),R*.131)
               }else if(p.shape==='slot'){
                  rect(x-R*1.75,y-R*.623,R*3.5,R*1.246,ink,R*.585)
                  rect(x-R*1.211,y-R*.098,R*2.42,R*.197,c(1))
               }else if(p.shape==='switch'){
                  rect(x-R*1.44,y-R*.728,R*2.88,R*1.456,ink,R*.265)
                  rect(x+R*.12,y-R*.543,R*1.176,R*1.086,c(2),R*.11)
               }else{
                  circle(ctx,x,y,R*2,c(0));circle(ctx,x,y,R*1.89,top);circle(ctx,x,y,R*1.61,c(1))
                  line(x+R*.454,y-R*.419,x+R*1.081,y-R*1.043,ink,R*.16)
               }
             }
             const dot=y+H*.33
             line(x,dot,x,join,color,o.weight)
             circle(ctx,x,dot,max(1.7,W*.0061),color)
             hits.push({x:x-R*1.485,y:y-H*.317,w:R*2.97,h:join-y+H*.317,k:g.index})
           }
           line(a,join,b,join,color,o.weight)
           line(center,join,center,yy-fs*.914,color,o.weight)
           txt(g.name,center,yy,fs,color,live?636:523,'center',L)
           hits.push({x:center-L*.5-fs*.228,y:yy-fs*.863,w:L+fs*.456,h:fs*1.726,k:g.index})
        }
     }
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
