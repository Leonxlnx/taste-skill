// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#151d25",
  "ink": "#f6f7fa",
  "colors": [
    "#415b6a",
    "#5edfba",
    "#d0ff7b",
    "#819baf"
  ],
  "layers": [
    "Streets",
    "Coverage",
    "Sensors"
  ],
  "sensors": [
    {
      "x": 0.16,
      "y": 0.22,
      "count": 6
    },
    {
      "x": 0.336,
      "y": 0.227,
      "count": 26
    },
    {
      "x": 0.53,
      "y": 0.237,
      "count": 46
    },
    {
      "x": 0.63,
      "y": 0.405,
      "count": 12
    },
    {
      "x": 0.45,
      "y": 0.659,
      "count": 25
    },
    {
      "x": 0.286,
      "y": 0.762,
      "count": 40
    },
    {
      "x": 0.157,
      "y": 0.634,
      "count": 15
    },
    {
      "x": 0.715,
      "y": 0.725,
      "count": 31
    },
    {
      "x": 0.744,
      "y": 0.552,
      "count": 21
    }
  ],
  "focus": 2,
  "turn": 40,
  "angle": 29,
  "offset": 0.185,
  "softness": 0.143,
  "grid": 29,
  "grain": 0.159,
  "seed": 374,
  "geoJSON": ""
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
// Clipped street and water geometry from the U.S. Census Bureau, TIGERweb.
// https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Hydro/MapServer/1/query?where=1%3D1&geometry=-122.419%2C37.782%2C-122.386%2C37.803&geometryType=esriGeometryEnvelope&inSR=4326&outFields=OBJECTID&outSR=4326&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json
// https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Transportation/MapServer/8/query?where=1%3D1&geometry=-122.419%2C37.782%2C-122.386%2C37.803&geometryType=esriGeometryEnvelope&inSR=4326&outFields=*&outSR=4326&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json
// https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Transportation/MapServer/2/query?where=1%3D1&geometry=-122.419%2C37.782%2C-122.386%2C37.803&geometryType=esriGeometryEnvelope&inSR=4326&outFields=NAME%2CMTFCC&outSR=4326&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json
const district={"city":"San Francisco","bounds":[-122.419,37.782,-122.386,37.803],"resolution":16380,"roads":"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","express":"BgBQPEMr9DvMK847CSz/OjwtXTmAL+A3yzETAMor/D+ILOk+fy3CPUkunzy0L8w6dDGwOI8xkjiuMXE4ojJ9N8kyVjd4NPE17jSJNTE1TTWDNQU19DWHNF02CTT/NjczdDdrMuA3yzEVABwr/D8gK/c/LivkP40tvDxtL3Q6CDF9OIoxBDiIMho33DMlNiQ07DVbNME1njSCNa80cjXYNEw1ATUmNQ41GjVfNcY0bzW3NBE2BDStNkcz4DfLMQQA/D/bJT0/+CZfPbUpUDxDKxMAyiv8P4gs6T5/LcI9SS6fPLQvzDp0MbA4jzGSOK4xcTiiMn03yTJWN3g08TXuNIk1MTVNNYM1BTX0NYc0XTYJNP82NzN0N2sy4DfLMQkA/D/bJT0/+CZfPbUpUDxDK/Q7zCvOOwks/zo8LV05gC/gN8sxFQAcK/w/ICv3Py4r5D+NLbw8bS90OggxfTiKMQQ4iDIaN9wzJTYkNOw1WzTBNZ40gjWvNHI12DRMNQE1JjUONRo1XzXGNG81tzQRNgQ0rTZHM+A3yzE=","water":"BQDbMssZajMjGeQz6hlUM20a2zLLGZAA/D8AAPw//D+OPPw/hTwlP/I88T78P6M+/D9WPTs9lD0HPY491Dx4PWo8PD1zPCc8vDznO0g96DsfPSA6+zw9N9I8QTfrPII18zxzNSo9VjVlPUQ1/D8ENfw/zi8CPv8vQj0EME89ji6cPWou/D/NLfw/fCzzPQEtrj1YK/w/jir8P7koij5FKV89tSk8PVIp3jxCKNE7qSiKO1UoSTvIJ6I7lyd8OyYnjTseJ3A7zSZhO5UmUjtwJus6qCZOOu4kijqhJJY2aB/jNCkdJjXcHGM00Bv9NEcb5DQdG/80BRveNM4awjTnGnU0ZxqbNEQa/TM/GdUzYxmOM+wY6TUAFiU1tBRqMqoWTjJ2FmMyYRYHMr8V5zHYFXoxKBWkMQgVZTGbFEExuhTCMOATyS+xFDQvphMnL44TAC9ME+0uKxN4L6oScC+dEsAwYxE4MccQmjFCEF4ykA+KMm0PkDJhD5EyUw8QMnsOBDJ4DsYufxHXLpYRgS7nETIu6hEjLtERMS6QEYsuPhFHLsYQ8i0VEbctFRGULdkQpy2cEFQxTQ1XMT8N2DBhDMwwXQx+LVoPSy18Dxotkg/dLKEP1SvbDecrzA2xK3MNoSuBDYkrWQ1UKwMNNSvQDBIqsAr0KXsK6imECmkpnwl9KXEJmylFCawtqQWuLZsFHC2oBBEtpQS9KHEI+ScXB0ssSgNRLC8DiCoAAF0qAAB8JmMDZyZwAzEmiQP8JZUDYCWDApYlMAIMKAAARiYAAJwllgBIJQAA"}

// Public basemap or a replacement GeoJSON FeatureCollection using geographic degrees.
// Normalized points use x from the west and y down from the north.
function cityGeometry(input) {
 const readStock=raw=>{
   const b=atob(raw),u=i=>b.charCodeAt(i)+256*b.charCodeAt(i+1)
   const lines=[]
   for(let i=0;i<b.length;){
      const size=u(i);i+=2
      const line=range(size,()=>{const p=[u(i)/district.resolution,u(i+2)/district.resolution];i+=4;return p})
      lines.push(line)
   }
   return lines
 }
 let custom=null
 if(input)try{const candidate=typeof input==='string'?JSON.parse(input):input;if(candidate.features?.length&&candidate.bbox?.length===4)custom=candidate}catch{}
 const bbox=custom?.bbox||district.bounds
 const [west,south,east,north]=bbox
 const widthM=111320*(east-west)*cos((north+south)*.5*rad),heightM=111195*(north-south),aspect=max(.2,widthM/max(.01,heightM))
 const convert=([x,y])=>[(x-west)/(east-west),(north-y)/(north-south)]
 const lines={roads:[],express:[],water:[]}
 if(!custom)for(const k of Object.keys(lines))lines[k]=readStock(district[k])
 else{
   for(let {geometry:g,properties} of custom.features.slice(0,6000)){
     if(!g||!Array.isArray(g.coordinates))continue
     const pts=g.coordinates
     const paths=g.type==='LineString'?[pts]:g.type==='MultiLineString'?pts:g.type==='Polygon'?pts:g.type==='MultiPolygon'?pts.flat():[]
     const store=g.type.includes('Polygon')?lines.water:properties?.major?lines.express:lines.roads
     for(const path of paths){
       const points=path.filter(p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])).map(convert)
       if(points.length>=2)store.push(points)
     }
   }
 }
 const distance=(a,b)=>hypot((a[0]-b[0])*widthM,(a[1]-b[1])*heightM)
 function frame(W,H,{x=.5,y=.5,scale=1,angle=0}={}){
    const u=scale*max(W,H*aspect),v=u/aspect
    const a=cos(angle),b=sin(angle)
    const xy=([X,Y])=>[W*.5+(X-x)*u*a-(Y-y)*v*b,H*.5+(X-x)*u*b+(Y-y)*v*a]
    return {xy,u,v}
 }
 function draw(context,xy,style){
   const {water,street,main=street,bank,weight=1}=style
   for(const k of ['water','roads','express']){
     const paths=lines[k]
     if(!paths.length)continue
     context.beginPath()
     for(const line of paths){
       context.moveTo(...xy(line[0]))
       for(let i=1;i<line.length;i++)context.lineTo(...xy(line[i]))
       if(k==='water')context.closePath()
     }
     if(k==='water'&&water){context.fillStyle=water;context.fill('evenodd')}
     const tone=k==='water'?bank:k==='express'?main:street
     if(tone&&weight>0){
       context.strokeStyle=tone;context.lineWidth=weight*(k==='express'?1.91:1)
       context.lineCap=context.lineJoin='round';context.stroke()
     }
   }
 }
 return {lines,draw,bbox,distance,aspect,frame,convert,widthM,heightM}
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"seed":[0,4294967295,1],"angle":[16,46,0.5],"grain":[0,1,0.01],"focus":[1,3,1],"turn":[15,76,0.5],"offset":[0.09,0.236,0.001],"softness":[0.073,0.32,0.001],"grid":[16,78,1]}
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
  const host=element('div',root,'view-separated-map-data-layers')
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
    const geo=cityGeometry(o.geoJSON)
    const background=element('canvas')
    let cached=''
    function basemap(x,y,w,h,view,street,main,water,weight,bank='',land=o.paper){
     const {xy}=geo.frame(w,h,view)
     const key=JSON.stringify([w,h,view,street,main,water,weight,bank,land,ratio])
     if(cached!==key){
        const W=background.width=round(w*ratio),H=background.height=round(h*ratio)
        const p=background.getContext('2d')
        p.setTransform(W/w,0,0,H/h,0,0)
        p.fillStyle=land;p.fillRect(0,0,w,h)
        geo.draw(p,xy,{street,main,water,weight,bank})
        cached=key
     }
     ctx.drawImage(background,x,y,w,h)
     return p=>{const [a,b]=xy(p);return [x+a,y+b]}
    }
    const pointXY=p=>[num(p.x,.5),num(p.y,.5)]
    const pts=values('sensors',80).map(d=>({...d,p:pointXY(d),n:max(0,num(d.count))}))
    const names=values('layers',3,3),peak=max(.001,...pts.map(s=>s.n))
    const dir=o.turn*rad,L=sin(o.angle*rad),cs=cos(dir),sn=sin(dir)
    const project=([x,y])=>[(x-.5)*cs-(y-.5)*sn,(sn*(x-.5)+cs*(y-.5))*L]
    const cells=[]
    let highest=.001
    for(let j=0;j<o.grid;j++)for(let i=0;i<o.grid;i++){
      const x=(i+.5)/o.grid,y=(j+.5)/o.grid
      let value=0
      for(let d of pts)value+=d.n*exp(-((x-d.p[0])**2+(y-d.p[1])**2)/(o.softness**2*.771))
      highest=max(highest,value)
      cells.push({x,y,value})
    }
    let hits=[],spread=1
    const depth=()=>reduced?1:.16+.84*spread
    function mapSpread(e){
     const n=e.detail?.progress
     if(!Number.isFinite(n))return
     const target=clamp(n,0,1)
     if(spread!==target){spread=target;request()}
    }
    on(root,'map:spread',mapSpread)
    if(host!==root)on(host,'map:spread',e=>{if(!e.bubbles)mapSpread(e)})
    const select=cursor(3,o.focus-1,(x,y)=>{const a=hits.map(d=>hypot(d[0]-x,d[1]-y));if(min(...a)<w*.133)return a.indexOf(min(...a));return clamp(1+round((h*.5-y)/max(1,h*o.offset*depth())),0,2)},i=>names[i],{name:'Map layer',click:true})
    return (w,h)=>{
     const active=select(),s=min(w,h),mobile=w<545
     const gap=o.offset*h*depth(),size=min(w*(mobile?.531:.461),(h*.836-o.offset*h*2)/((cs+sn)*L)),ox=w*.5,oy=h*.5
     const fs=min(h*.032,w*.034),cube=[[0,0],[1,0],[1,1],[0,1]]
     rect(0,0,w,h,paper);hits=[]
     const haze=ctx.createRadialGradient(ox,oy,0,ox,oy,min(w,h)*.773)
     stops(haze,[rgba(c(0),.64),rgba(c(0),0)])
     rect(0,0,w,h,haze)
     for(let n=0;n<3;n++){
       const y=oy+(1-n)*gap,lit=n===active
       const xy=p=>{const [a,b]=project(p);return [ox+a*size,y+b*size]}
       const sides=cube.map(xy)
       ctx.save()
       ctx.shadowBlur=s*.082*ratio;ctx.shadowOffsetY=gap*.299*ratio;ctx.shadowColor='rgba(0,0,0,.29)'
       const fill=ctx.createLinearGradient(...sides[0],...sides[2])
       stops(fill,n?[rgba(c(n),.044),rgba(c(n),lit?.188:.059)]:[paper,mix(paper,c(0),.647)])
       poly(sides,fill)
       ctx.restore()
       const [q,r,z,a]=sides
       if(n===0){
          poly([a,z,r,...[r,z,a].map(([x,y])=>[x,y+s*.012])],mix(c(0),paper,.697),rgba(c(3),.392),.632)
          geo.draw(ctx,xy,{street:rgba(c(3),lit?.897:.575),weight:max(.489,size*.0022),main:c(3),water:rgba(c(0),.945),bank:rgba(c(3),.84)})
       }
       if(n===1){
         ctx.save();ctx.globalCompositeOperation='screen'
         for(let {x,y,value} of cells){
            const q=value/highest
            if(q<.012)continue
            const d=.477/o.grid
            poly([[x-d,y-d],[x+d,y-d],[x+d,y+d],[x-d,y+d]].map(xy),rgba(mix(c(1),c(2),q*.482),min(1,pow(q,.578)*(lit?1:.684))))
         }
         ctx.restore()
       }
       if(n===2)for(let p of pts){
          const [x,y]=xy(p.p),R=size*(.0054+sqrt(p.n/peak)*.012)
          const glint=ctx.createRadialGradient(x,y,0,x,y,R*5.45)
          stops(glint,[rgba(c(2),.434),rgba(c(2),0)])
          circle(ctx,x,y,R*5.45,glint)
          circle(ctx,x,y,R,c(2));circle(ctx,x,y,R*.352,paper)
       }
       poly(sides,'',rgba(lit?c(n):c(3),lit?.96:.472),1.095,true)
       ctx.save();ctx.globalAlpha*=n===1?1:clamp((depth()-.49)/.29,0,1)
       const left=n===1,margin=w*(mobile?.026:.069)
       const [x0,y0]=left?a:r,sgn=left?-1:1,tx=left?margin:w-margin
       const span=max(fs*2.319,abs(tx-x0)*.944)
       const avail=mobile?max(span,min(w*.27,width(names[n],10.75,lit?590:458))):span
       const lift=fs*1.14+(avail-span)*.31
       line(x0,y0,x0+sgn*fs,y0-lift,rgba(o.ink,.677),.826)
       line(x0+sgn*fs,y0-lift,tx,y0-lift,rgba(o.ink,.477),.826)
       circle(ctx,x0,y0,2.139,lit?o.ink:c(3))
       if(avail>span)rect((left?tx:tx-avail)-3,y0-lift-fs*1.465,avail+6,fs*1.23,rgba(paper,.87),3)
       txt(names[n],tx,y0-lift-fs*.853,fs,lit?o.ink:rgba(o.ink,.782),lit?590:458,left?'left':'right',avail)
       ctx.restore()
       hits.push([tx-sgn*avail*.5,y0-lift-fs*.853])
     }
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
