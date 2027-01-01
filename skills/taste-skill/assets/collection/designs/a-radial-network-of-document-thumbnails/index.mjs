// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#faf9f6",
  "ink": "#292828",
  "colors": [
    "#787571",
    "#dc4526"
  ],
  "cover": {
    "name": "Wheat Field with Cypresses (1889)",
    "src": "media/museum/m436535.webp"
  },
  "groups": [
    {
      "name": "Van Gogh",
      "works": [
        {
          "name": "Self-Portrait with a Straw Hat (obverse: The Potato Peeler) (1887)",
          "src": "media/museum/m436532.webp"
        },
        {
          "name": "Shoes (1888)",
          "src": "media/museum/m436533.webp"
        },
        {
          "name": "Madame Roulin and Her Baby (1888)",
          "src": "media/museum/m459123.webp"
        },
        {
          "name": "Sunflowers (1887)",
          "src": "media/museum/m436524.webp"
        },
        {
          "name": "Irises (1890)",
          "src": "media/museum/m436528.webp"
        }
      ]
    },
    {
      "name": "Portraits",
      "works": [
        {
          "name": "Self-Portrait with Two Pupils, Marie Gabrielle Capet (1761–1818) and Marie Marguerite Carraux de Rosemond (1765–1788) (1785)",
          "src": "media/museum/m436840.webp"
        },
        {
          "name": "Self-Portrait (1660)",
          "src": "media/museum/m437397.webp"
        },
        {
          "name": "The American School (1765)",
          "src": "media/museum/m11797.webp"
        },
        {
          "name": "Portrait of a Woman (ca. 1520)",
          "src": "media/museum/m436986.webp"
        },
        {
          "name": "Young Woman with a Lute (ca. 1662–63)",
          "src": "media/museum/m437880.webp"
        },
        {
          "name": "Joséphine-Éléonore-Marie-Pauline de Galard de Brassac de Béarn (1825–1860), Princesse de Broglie (1851–53)",
          "src": "media/museum/m459106.webp"
        },
        {
          "name": "Lady Lemon (1747–1823) (mid- to late 1780s)",
          "src": "media/museum/m459127.webp"
        }
      ]
    },
    {
      "name": "Landscape",
      "works": [
        {
          "name": "Boating (1874)",
          "src": "media/museum/m436947.webp"
        },
        {
          "name": "The Monet Family in Their Garden at Argenteuil (1874)",
          "src": "media/museum/m436965.webp"
        },
        {
          "name": "Venice, from the Porch of Madonna della Salute (ca. 1835)",
          "src": "media/museum/m437853.webp"
        },
        {
          "name": "View from Mount Holyoke, Northampton, Massachusetts, after a Thunderstorm—The Oxbow (1836)",
          "src": "media/museum/m10497.webp"
        },
        {
          "name": "The Harvesters (1565)",
          "src": "media/museum/m435809.webp"
        }
      ]
    },
    {
      "name": "Ornament",
      "works": [
        {
          "name": "Jewelry Elements (late 14th–16th century)",
          "src": "media/museum/m453312.webp"
        },
        {
          "name": "Tughra (Insignia) of Sultan Süleiman the Magnificent (r. 1520–66) (ca. 1555–60)",
          "src": "media/museum/m449533.webp"
        },
        {
          "name": "Textile with Animals, Birds, and Flowers (late 12th–14th century)",
          "src": "media/museum/m39737.webp"
        },
        {
          "name": "Quail and Millet (late 17th century)",
          "src": "media/museum/m45734.webp"
        },
        {
          "name": "Frolicking Kittens under a Banana Tree (15th century)",
          "src": "media/museum/m45667.webp"
        },
        {
          "name": "High-Ranking Samurai Girl with Four Attendants, from the series A Brocade of Eastern Manners (Fūzoku Azuma no nishiki) (ca. 1784)",
          "src": "media/museum/m45246.webp"
        }
      ]
    },
    {
      "name": "Objects",
      "works": [
        {
          "name": "Face of Senwosret III (ca. 1878–1840 B.C.)",
          "src": "media/museum/m544184.webp"
        },
        {
          "name": "Sabine Houdon (1787–1836) (1788)",
          "src": "media/museum/m200668.webp"
        },
        {
          "name": "\"Gould\" Violin (1693)",
          "src": "media/museum/m503045.webp"
        },
        {
          "name": "Side chair (1760–90)",
          "src": "media/museum/m1539.webp"
        }
      ]
    },
    {
      "name": "Interiors",
      "works": [
        {
          "name": "Still Life with Apples and a Pot of Primroses (ca. 1890)",
          "src": "media/museum/m435882.webp"
        },
        {
          "name": "The Annunciation (1480–89)",
          "src": "media/museum/m459055.webp"
        },
        {
          "name": "Virgin and Child with Saint Anne Presenting Anna van Nieuwenhove (1479–82)",
          "src": "media/museum/m459056.webp"
        },
        {
          "name": "Girl Building a House of Cards (mid-18th century)",
          "src": "media/museum/m436821.webp"
        }
      ]
    }
  ],
  "focus": 0,
  "ratio": 1.324,
  "hub": 0.442,
  "second": 0.546,
  "size": 0.283,
  "fan": 0.693,
  "alpha": 0.434,
  "angle": 0,
  "corner": 0.039,
  "showName": true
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
  const limits={"angle":[-180,180,1],"focus":[0,80,1],"ratio":[0.62,1.9,0.005],"hub":[0.23,0.59,0.001],"second":[0.369,0.678,0.001],"size":[0.148,0.357,0.001],"fan":[0.187,0.98,0.001],"alpha":[0.07,1,0.001],"corner":[0,0.5,0.005]}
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
  const host=element('div',root,'view-a-radial-network-of-document-thumbnails')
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
    const groups=values('groups',12).map(v=>({name:v.name,works:(Array.isArray(v.works)&&v.works.length?v.works:defaults.groups[0].works).slice(0,15)}))
    const items=[{...o.cover,group:-1,img:load(o.cover)}]
    for(let [n,g] of groups.entries()){
      g.codes=[]
      for(let work of g.works)g.codes.push(items.push({...work,group:n,img:load(work)})-1)
    }
    const span=groups.reduce((s,g)=>s+max(2,g.codes.length),0)
    let start=rad*o.angle-PI/2
    for(let g of groups){
       const f=tau*max(2,g.codes.length)/span
       g.a=start;g.b=start+f;g.mid=start+f*.5;start+=f
    }
    let hits=[]
    const select=cursor(items.length,o.focus-0,(x,y)=>hits.findLast(v=>abs(v.x-x)<v.w/2+3&&abs(v.y-y)<v.h/2+3)?.code??-1,i=>[groups[items[i].group]?.name,items[i].name].filter(Boolean).join(', '),{name:'Catalogue',click:true})
    return (w,h)=>{
     const active=select(),group=items[active].group,ox=w*.5,oy=h*(o.showName?.47:.5),R=min(w,h)*(o.showName?.373:.399)
     const rootSize=R*o.hub,level=R*o.second,leafSize=R*min(.239,4.464/span)
     const pos=(a,r)=>[ox+cos(a)*r,oy+sin(a)*r]
     const showWork=(code,p,D,focus=false,main=false)=>{
       const [x,y]=p,item=items[code],W=D*min(o.ratio,1),H=D/max(o.ratio,1),left=x-W/2,top=y-H/2,gap=D*.045
       if(main){ctx.shadowColor=rgba(o.ink,.203);ctx.shadowBlur=D*.13;ctx.shadowOffsetY=D*.049}
       rect(left-gap,top-gap,W+gap*2,H+gap*2,paper,D*o.corner,focus?c(1):rgba(c(0),.384),focus?1.825:.652)
       ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.shadowColor='transparent'
       crop(item.img,left,top,W,H,o.corner*D)
       hits.push({x,y,w:W,h:H,code:main?0:code})
     }
     rect(0,0,w,h,paper);hits=[]
     for(let i=0;i<groups.length;i++){
        const g=groups[i],center=pos(g.mid,level)
        const ink=i===group?c(1):rgba(c(0),o.alpha)
        line(ox,oy,...center,ink,1.047)
        const twigSize=R*min(o.size,sin(min(PI,g.b-g.a)*.5)*o.second*1.355)
        for(let j=1;j<g.codes.length;j++){
           const code=g.codes[j],a=lerp(g.a,g.b,j/g.codes.length)
           const end=pos(a,R)
           wire([center,pos(g.mid,lerp(level,R,o.fan)),pos(a,lerp(R,level,.219)),end],active===code?1.772:.86,ink)
           showWork(code,end,leafSize,active===code)
        }
        showWork(g.codes[0],center,twigSize,active===g.codes[0])
     }
     showWork(active,[ox,oy],rootSize,false,true)
     if(o.showName){
        const name=String(items[active].name),date=name.match(/\s+(\([^()]*\d[^()]*\))\s*$/)
        let title=date?name.slice(0,date.index):name
        const fs=min(w*.042,max(11,h*.032)),limit=w*.89,meta=max(10,fs*.82)
        const dw=date?min(limit*.49,width(date[1],meta,500,smallFace,.012)):0
        const gap=dw?fs*.38:0,space=limit-dw-gap
        if(width(title,fs,517)>space){
           const letters=Array.from(title)
           let lo=0,hi=letters.length
           while(lo+1<hi){
              const n=floor((lo+hi)/2)
              if(width(letters.slice(0,n).join('')+'…',fs,517)<=space)lo=n
              else hi=n
           }
           title=letters.slice(0,lo).join('').trimEnd()+'…'
        }
        const tw=min(space,width(title,fs,517)),left=ox-(tw+gap+dw)*.5
        txt(title,left,h*.949,fs,o.ink,517,'left',tw,face)
        if(dw)cap(date[1],left+tw+gap,h*.949,meta,o.ink,'left',dw)
     }
    }
  }
}
