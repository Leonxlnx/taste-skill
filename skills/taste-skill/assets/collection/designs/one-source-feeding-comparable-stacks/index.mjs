// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "paper": "#dde6ec",
  "ink": "#193044",
  "card": "#fafbfc",
  "colors": [
    "#a5e0bb",
    "#cadeff",
    "#fdc9a5"
  ],
  "root": "Release",
  "source": "media/devicon/git.png",
  "groups": [
    {
      "label": "Web",
      "items": [
        {
          "name": "React",
          "src": "media/devicon/react.png"
        },
        {
          "name": "TypeScript",
          "src": "media/devicon/typescript.png"
        },
        {
          "name": "Vite",
          "src": "media/devicon/vitejs.png"
        },
        {
          "name": "Tailwind",
          "src": "media/devicon/tailwindcss.png"
        }
      ]
    },
    {
      "label": "Mobile",
      "items": [
        {
          "name": "Flutter",
          "src": "media/devicon/flutter.png"
        },
        {
          "name": "Kotlin",
          "src": "media/devicon/kotlin.png"
        },
        {
          "name": "Swift",
          "src": "media/devicon/swift.png"
        },
        {
          "name": "—",
          "src": ""
        }
      ]
    },
    {
      "label": "Service",
      "items": [
        {
          "name": "Node",
          "src": "media/devicon/nodejs.png"
        },
        {
          "name": "Python",
          "src": "media/devicon/python.png"
        },
        {
          "name": "Docker",
          "src": "media/devicon/docker.png"
        },
        {
          "name": "Go",
          "src": "media/devicon/go.png"
        }
      ]
    }
  ],
  "radius": 15,
  "edge": 1.75,
  "active": 1,
  "depth": 4,
  "showEmpty": true,
  "speed": 0.45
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
  const limits={"speed":[0,4,0.05],"radius":[0,34,0.5],"edge":[0.75,4,0.05],"active":[1,6,1],"depth":[1,10,1]}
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
  const host=element('div',root,'view-one-source-feeding-comparable-stacks')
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
    const groups=values('groups',6),n=groups.length,rootIcon=load(o.source)
    const stacks=groups.map(v=>v.items.slice(0,10).map(p=>({...p,photo:load(p.src)})))
    const depth=max(o.depth,...stacks.map(l=>l.length))
    let slots=[]
    const pick=cursor(n,o.active-1,(x,y)=>slots.findIndex(([a,b,W,H])=>x>=a&&x<=a+W&&y>=b&&y<b+H),i=>groups[i].label+' '+stacks[i].map(p=>p.name).join(', '),{name:o.root})
    return (w,h,t)=>{
     rect(0,0,w,h,paper);slots=[]
     const compact=w<610,span=w*(compact?.95:.896),dx=span/n,bar=min(dx*(compact?.926:.891),w*.523)
     const X=i=>w*.5+(i-(n-1)*.5)*dx
     const row=min((h*.593)/(depth+1),bar*.332),H=row*(depth+1.23),top=.646*h-H*.5
     const cy=h*.129,branchY=(top+cy)/2,r=min(o.radius,dx*.14,(top-cy)*.149),s=min(row*.53,max(9.7,min(row*.356,bar*.106)))
     const labelSize=clamp(s*1.065,13,25),rootH=labelSize*2.41,rootW=min(w*.62,max(width(o.root,labelSize,550)+rootH*1.92,rootH*2.6))
     const chosen=pick()
     for(let pass=0;pass<2;pass++)for(let i=0;i<n;i++){
       const sel=i===chosen
       if(Number(sel)!==pass)continue
       const x=X(i),path=sel?o.ink:rgba(o.ink,.34)
       ctx.beginPath();ctx.moveTo(w*.5,cy);ctx.lineTo(w*.5,branchY-r)
       if(x!==w*.5){
         const dir=Math.sign(x-w*.5)
         ctx.quadraticCurveTo(w*.5,branchY,w*.5+dir*r,branchY);ctx.lineTo(x-dir*r,branchY)
         ctx.quadraticCurveTo(x,branchY,x,branchY+r)
       }
       ctx.lineTo(x,top);ink(path,sel?o.edge*1.23:o.edge*.76)
       if(sel){
         const d=abs(x-w*.5),progress=fract(t+.69)*(d+top-cy)
         let X1=w*.5,Y1=cy+progress
         if(Y1>branchY){X1+=Math.sign(x-w*.5)*min(Y1-branchY,d);Y1=max(branchY,Y1-d)}
         circle(ctx,X1,Y1,clamp(s*.286,2.4,6.1),o.ink)
       }
       const a=x-bar*.5
       rect(a,top,bar,H,o.card,min(row*.228,o.radius),path,sel?o.edge:1)
       slots.push([a,top,bar,H,i])
       const tagWidth=bar-row*.246
       rect(x-tagWidth/2,top+row*.123,tagWidth,.844*row,c(i),min(o.radius*.57,row*.144))
       txt(groups[i].label,x,top+.543*row,s*1.136,o.ink,560,'center',tagWidth*.912)
       for(let j=0;j<depth;j++){
          const p=stacks[i][j],y=top+(1.574+j)*row,has=p?.name&&p.name!=='—'
          if(j>0)line(a+bar*.086,y-.5*row,a+bar*.91,y-.5*row,rgba(o.ink,.108))
          if(!has&&!o.showEmpty)continue
          const d=min(row*.45,bar*.155),xx=a+bar*.106
          if(p?.photo)show(p.photo,xx,y-d/2,d,d,'contain')
          txt(has?p.name:'—',xx+d*1.477,y,s,o.ink,480,'left',bar*.87-d*1.477)
       }
     }
     slots.sort((a,b)=>a[4]-b[4])
     rect(w*.5-rootW/2,cy-rootH/2,rootW,rootH,o.ink,rootH/2)
     const size=rootH*.43
     if(rootIcon){circle(ctx,w*.5-rootW/2+rootH*.545,cy,rootH*.361,o.card);show(rootIcon,w*.5-rootW/2+rootH*.545-size/2,cy-size/2,size,size,'contain')}
     txt(o.root,w*.5+(rootIcon?size*.69:0),cy,labelSize,o.card,550,'center',rootW-size*3)
    }
  }
}
