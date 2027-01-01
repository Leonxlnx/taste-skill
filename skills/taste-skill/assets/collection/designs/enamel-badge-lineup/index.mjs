// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "items": [
    {
      "name": "Loom",
      "detail": "Textile design",
      "src": "",
      "portrait": false,
      "x": 0.5,
      "y": 0.5,
      "initials": "",
      "path": "",
      "motif": "weave",
      "color": "#ff5529",
      "ink": "#291610",
      "angle": 0,
      "size": 0.68
    },
    {
      "name": "Tandem",
      "detail": "Motion design",
      "src": "",
      "portrait": false,
      "x": 0.5,
      "y": 0.5,
      "initials": "",
      "path": "",
      "motif": "coil",
      "color": "#1646e5",
      "ink": "#fcf7e9",
      "angle": 0,
      "size": 0.67
    },
    {
      "name": "Seed Press",
      "detail": "Print and publishing",
      "src": "",
      "portrait": false,
      "x": 0.5,
      "y": 0.5,
      "initials": "",
      "path": "",
      "motif": "bloom",
      "color": "#ffdd32",
      "ink": "#281810",
      "angle": 0,
      "size": 0.72
    },
    {
      "name": "Forma",
      "detail": "Art direction",
      "src": "",
      "portrait": false,
      "x": 0.5,
      "y": 0.5,
      "initials": "",
      "path": "",
      "motif": "loop",
      "color": "#f9edda",
      "ink": "#d92e23",
      "angle": 0,
      "size": 0.7
    }
  ],
  "selected": 2,
  "label": "Choose a collaborator",
  "paper": "#ece9df",
  "colors": [
    "#191917",
    "#55524b",
    "#2d1f15"
  ],
  "font": "Inter Tight, sans-serif",
  "captionFont": "Inter Tight, sans-serif",
  "showCaption": true,
  "scale": 0.98,
  "overlap": 0.25,
  "light": -37,
  "shine": 0.84,
  "shadow": 0.86,
  "grain": 0.11,
  "seed": 411,
  "focusLift": 0.23,
  "response": 0.145,
  "follow": true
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
  const limits={"scale":[0.6,1,0.005],"seed":[0,65535,1],"grain":[0,0.48,0.005],"selected":[0,7,1],"overlap":[0.05,0.36,0.01],"light":[-180,180,1],"shine":[0,1.3,0.01],"shadow":[0,1.25,0.01],"focusLift":[0,0.36,0.01],"response":[0,0.4,0.005]}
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
  const host=element('div',root,'view-enamel-badge-lineup')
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
    const images=new Map()
    function load(input){
     const src=typeof input==='string'?input:input?.src
     if(typeof src!=='string'||!src.trim())return null
     if(images.has(src))return images.get(src)
     const picture=element('img')
     if(/^https?:\/\//i.test(src))picture.crossOrigin='anonymous'
     picture.decoding='async'
     on(picture,'load',request);on(picture,'error',request)
     images.set(src,picture)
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
    const c=colors(o,defaults),paper=o.paper
    const {txt,width,rect,arc}=lettering(ctx,o)
    const num=(v,d=0)=>Number.isFinite(Number(v))?Number(v):d
    const values=(key,n=20,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const color=(s,b)=>/^#[0-9a-f]{6}$/i.test(s)?s:b
    const text=(s,b='')=>String(s??'').trim()||b
    for(const f of new Set([o.font,o.captionFont])){
     try{doc.fonts?.load('600 18px '+f).then(request,()=>{})}catch{}
    }
    const items=values('items',8,1).map((v,i)=>{
     const name=text(v?.name,'Badge '+(i+1))
     const src=text(v?.src)
     let path=null
     const art=text(v?.path)
     if(/^m/i.test(art)&&art.length<80000&&/^[MLHVCSQTAZ0-9e.,+\s-]+$/i.test(art)){
      try{path=new win.Path2D(art)}catch{}
     }
     return {name,detail:text(v?.detail),photo:load(src),portrait:Boolean(v?.portrait),
     x:clamp(num(v?.x,.5)),y:clamp(num(v?.y,.5)),initials:text(v?.initials),path,motif:v?.motif,
     base:color(v?.color,'#faf4e5'),ink:color(v?.ink,c(0)),angle:clamp(num(v?.angle),-180,180)*rad,
     size:clamp(num(v?.size,.66),.22,.96),i}
    })
    const count=items.length
    let active=min(o.selected,count-1),hot=-1
    const raised=items.map((_,i)=>Number(i===active)),hover=items.map(()=>0)
    let beam=0,aim=0
    host.style.setProperty('--focus',c(0))
    host.style.setProperty('--mat',paper)
    const group=element('div',host)
    group.setAttribute('role','radiogroup')
    group.setAttribute('aria-label',o.label)
    const buttons=items.map(({name,detail},i)=>{
     const b=element('button',group)
     b.type='button'
     b.setAttribute('role','radio')
     b.setAttribute('aria-label',[name,detail].filter(Boolean).join(' · '))
     on(b,'click',()=>select(i))
     on(b,'keydown',e=>{
      if(e.ctrlKey||e.altKey||e.metaKey)return
      const dest={Home:0,End:count-1,ArrowRight:i+1,ArrowDown:i+1,ArrowUp:i-1,ArrowLeft:i-1}
      if(!Object.hasOwn(dest,e.key))return
      e.preventDefault();select(mod(dest[e.key],count))
     })
     on(b,'pointerenter',e=>{if(e.pointerType==='mouse'){hot=i;request()}})
     on(b,'pointerleave',()=>{if(hot===i){hot=-1;request()}})
     return b
    })
    function announce(){
     buttons.forEach((b,i)=>{
      b.tabIndex=i===active?0:-1
      b.setAttribute('aria-checked',String(i===active))
     })
    }
    function select(index){
     if(index===active)return
     active=index
     announce()
     buttons[active].focus({preventScroll:true})
     request()
     const {name,detail}=items[index]
     host.dispatchEvent(new win.CustomEvent('badgechange',{bubbles:true,detail:{index,name,detail}}))
    }
    announce()
    if(o.follow){
     on(host,'pointermove',ev=>{
      if(reduced||ev.pointerType==='touch')return
      const [x,y]=point(ev)
      aim=clamp(x/w-.5,-.5,.5)*.51+clamp(y/h-.5,-.5,.5)*.12
      request()
     })
     on(host,'pointerleave',()=>{aim=0;request()})
    }
    // Paint the same convex coating over a mark or a full-bleed photograph.
    // The normals turn sharply at the rolled edge. The key light and a narrow
    // return reflection occupy different angles, leaving the center readable.
    const coat=element('canvas')
    let diameter=0
    dispose(()=>{coat.width=coat.height=1;for(const img of images.values())img.removeAttribute('src');images.clear();delete canvas.__paper})
    function enamel(size){
     const n=clamp(ceil(size/64)*64,192,832)
     if(diameter===n)return
     diameter=n;coat.width=n;coat.height=n
     const pen=coat.getContext('2d')
     const field=pen.createImageData(n,n),d=field.data
     const randomize=random(o.seed)
     for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const u=(x+.5)*2/n-1,v=(y+.5)*2/n-1,r=hypot(u,v)
      if(r>1)continue
      const offset=4*(y*n+x)
      const roll=smooth(.832,1,r),edge=smooth(.989,1,r)
      const tilt=.195*r+.777*roll*roll
      const ny=v*tilt/(r||1),nz=sqrt(max(0,1-tilt*tilt))
      const light=clamp(nz*.74-ny*.67)
      const reflected=2*nz*ny
      const rim=exp(-pow((r-.975)/.012,2))
      const softbox=smooth(-.86,-.38,reflected)*(1-smooth(-.38,-.273,reflected))
      const flare=exp(-pow((reflected+.42)/.26,2))*.118
      const strip=exp(-pow((reflected+.573)/.095,2))*.53*smooth(.58,.93,-v)
      const bounce=exp(-pow((reflected-.866)/.104,2))*.29
      const shine=clamp(o.shine*(flare+softbox*.186+strip+bounce+rim*(.17+.54*max(0,-v))))
      const grain=(randomize()-.5)*o.grain*.11
      const multiplier=clamp(.646+light*.46-roll*.09-edge*.32+grain)
      const a=1-multiplier*(1-shine)
      const value=255*shine/max(.001,a)
      d[offset]=value;d[offset+1]=value;d[offset+2]=value;d[offset+3]=255*a
     }
     pen.putImageData(field,0,0)
    }
    // Four original sample emblems. All marks use the same local coordinates.
    function emblem(v){
     const glyph=text(v.initials,Array.from(v.name)[0]||'•')
     if(v.photo){
      if(v.photo.naturalWidth){
       const k=100/max(1,hypot(v.photo.naturalWidth,v.photo.naturalHeight)/max(v.photo.naturalWidth,v.photo.naturalHeight)*v.size)
       show(v.photo,-k,-k,2*k,2*k,'contain')
      }else txt(glyph,0,0,119,v.ink,730,'center',174)
      return
     }
     ctx.fillStyle=ctx.strokeStyle=v.ink
     if(v.initials){txt(v.initials,0,0,121,v.ink,720,'center',172);return}
     if(v.path){ctx.fill(v.path,'evenodd');return}
     if(v.motif==='weave'){
      ctx.rotate(-11*rad)
      const pos=(x,y)=>[27*x+6*sin(1.34*y),27*y+11*sin(x*1.43)]
      for(let y=-2.5;y<2.5;y++)for(let x=-2.5;x<2.5;x++)if(abs(x+y)%2===1){
       ctx.beginPath()
       for(let j=0;j<=12;j++)ctx.lineTo(...pos(x+j/12,y))
       for(let j=1;j<=12;j++)ctx.lineTo(...pos(x+1,y+j/12))
       for(let j=1;j<=12;j++)ctx.lineTo(...pos(x+1-j/12,y+1))
       for(let j=1;j<=12;j++)ctx.lineTo(...pos(x,y+1-j/12))
       ctx.closePath();ctx.fill()
      }
     }else if(v.motif==='coil'){
      ctx.rotate(.17)
      ctx.lineWidth=17;ctx.lineJoin='round'
      ctx.beginPath()
      for(let i=0;i<300;i++){
       const a=tau*i/300
       ctx.lineTo(31*(sin(a)+2*sin(2*a)),31*(cos(a)-2*cos(2*a)))
      }
      ctx.closePath();ctx.stroke()
     }else if(v.motif==='bloom'){
      ctx.rotate(-.083)
      for(let i=0;i<9;i++){
       ctx.beginPath();ctx.moveTo(-2,-18)
       ctx.bezierCurveTo(-22,-29,-32,-86,-8,-96)
       ctx.bezierCurveTo(23,-107,27,-62,-2,-18)
       ctx.fill()
       ctx.rotate(tau/9)
      }
      circle(ctx,0,0,10,v.ink)
     }else if(v.motif==='loop'){
      ctx.rotate(.21)
      ctx.lineWidth=15;ctx.lineCap='butt'
      for(let i=0;i<4;i++){
       const r=14+i*23
       ctx.beginPath();ctx.moveTo(-r,69);ctx.lineTo(-r,-2)
       ctx.arc(0,-2,r,PI,tau);ctx.lineTo(r,69);ctx.stroke()
      }
     }else txt(glyph,0,0,121,v.ink,720,'center',172)
    }
    function caption(value,y,font,weight,size,color,limit){
     const m=width(value,size,weight,font)
     let str=value,px=size
     if(m>limit)px=max(size*.74,size*limit/m)
     if(width(str,px,weight,font)>limit){
      const letters=Array.from(value)
      let a=0,b=letters.length
      while(a<b){
       const n=ceil((a+b)*.5)
       if(width(letters.slice(0,n).join('')+'…',px,weight,font)>limit)b=n-1
       else a=n
      }
      str=letters.slice(0,a).join('')+'…'
     }
     txt(str,w*.5,y,px,color,weight,'center',limit,font)
    }
    function body({v,r,x,y,focus,over},angle,ratio,z){
     const dx=-sin(angle),dy=cos(angle)
     const shadow=(distance,blur,k)=>{
      ctx.save()
      ctx.shadowColor=rgba(c(2),k*o.shadow)
      ctx.shadowOffsetX=dx*r*distance*ratio
      ctx.shadowOffsetY=dy*r*distance*ratio
      ctx.shadowBlur=blur*ratio*r
      circle(ctx,x,y,r*.995,v.base)
      ctx.restore()
     }
     shadow(.16+.074*focus,.21+.16*focus,.34)
     shadow(.048+.04*focus,.065+.046*focus,.58)
     shadow(.024,.022,.52)
     circle(ctx,x,y,r,v.base)
     ctx.save();ctx.translate(x,y)
     ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.clip()
     ctx.save();ctx.rotate(v.angle)
     if(v.portrait&&v.photo?.naturalWidth){
      show(v.photo,-r,-r,r*2,r*2,'cover',v.x,v.y)
     }else{
      ctx.scale(v.size*r/100,v.size*r/100);emblem(v)
     }
     ctx.restore()
     ctx.rotate(angle+over*.054)
     ctx.drawImage(coat,-r,-r,2*r,2*r)
     ctx.restore()
     arc(x,y,r-.5,0,tau,rgba(c(2),.36),max(.77,r*.0035))
     const b=buttons[v.i]
     const box=[x-r,y-r,r*2,z].map(n=>round(n*10)/10)
     if(b.dataset.box!==box.join(' ')){
      b.dataset.box=box.join(' ')
      Object.assign(b.style,{left:box[0]+'px',top:box[1]+'px',width:box[2]+'px',height:box[2]+'px',zIndex:String(z)})
     }
    }
    return(w,h,t,dt,ratio)=>{
     rect(0,0,w,h,paper)
     const cap=o.showCaption&&h>=104
     const size=clamp(min(w*.051,h*.076),17,51)
     const sub=clamp(size*.55,12,25)
     const hasDetail=items.some(v=>v.detail)
     const capH=cap?size*1.35+(hasDetail?sub*1.36:0):0
     const height=max(1,h-capH)
     // Pick the row count that gives the emblems the largest shared radius.
     let best=-1,geometry
     for(let rows=1;rows<=min(count,4);rows++){
      const columns=ceil(count/rows)
      if(ceil(count/columns)!==rows)continue
      // Leave the center of the rear badge exposed as its neighbor rises.
      const stacked=rows>1
      const lift=o.focusLift*(stacked?.44:1)
      const stride=2*(1-o.overlap*(stacked?.75:1))
      const rowStep=2*(1-o.overlap*.65)
      let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
      const slots=items.map((v,i)=>{
       const row=floor(i/columns),n=min(columns,count-row*columns)
       const f=i-row*columns-(n-1)*.5
       const x=f*stride+(stacked&&n===columns?(.5-row%2)*.35:0)
       const y=row*rowStep+sin(i*2.83+.2)*(stacked?.035:.085)-f*(stacked?.045:.23)
       left=min(left,x);top=min(top,y);right=max(right,x);bottom=max(bottom,y)
       return {x,y}
      })
      const width=right-left+2.55,span=bottom-top+2.52+lift
      const R=min((w-10)/width,(height-8)/(span+(cap?.26:0)))
      if(!geometry||R>best){best=R;geometry={slots,left,right,top,bottom,lift}}
     }
     const {slots,left,right,top,bottom,lift}=geometry
     const R=max(.01,best*o.scale)
     const centerX=w*.5-R*(left+right)*.5
     const centerY=h*.5-(capH+(cap?R*.22:0))*.5-R*(top+bottom-lift+.06)*.5
     const response=reduced||!o.response?1:1-exp(-max(dt,.012)/o.response)
     const approach=(current,target)=>{
      const v=lerp(current,target,response)
      if(abs(target-v)>.0005){animate();return v}
      return target
     }
     beam=approach(beam,reduced?0:aim)
     const angle=o.light*rad+beam
     enamel(R*2.36*ratio)
     const layers=items.map((v,i)=>{
      const focus=raised[i]=approach(raised[i],Number(active===i))
      const over=hover[i]=approach(hover[i],Number(hot===i&&!reduced))
      const x=centerX+R*slots[i].x
      const y=centerY+R*(slots[i].y-focus*lift-over*.034)
      const r=R*(1+.132*focus+.025*over)
      return {x,y,r,v,focus,over,depth:focus+.06*over-.02*abs(i-active)}
     }).sort((a,b)=>a.depth-b.depth||a.v.i-b.v.i)
     layers.forEach((p,z)=>body(p,angle,ratio,z+1))
     if(cap){
      const v=items[active],base=centerY+R*(bottom+1.33)
      caption(v.name,base+size*.5,o.font,650,size,c(0),w*.9)
      if(v.detail)caption(v.detail,base+size*1.16+sub*.5,o.captionFont,480,sub,c(1),w*.9)
     }
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
