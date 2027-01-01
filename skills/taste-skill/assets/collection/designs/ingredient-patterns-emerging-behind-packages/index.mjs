// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#fff4df",
  "ink": "#251b12",
  "image": "media/preserves/jar.webp",
  "profile": "M143 141 L857 141 L860 205 C877 245 931 250 931 361 L931 877 Q931 907 886 912 Q500 934 116 912 Q69 907 69 877 L69 359 C69 251 123 241 140 205Z",
  "brand": "Sundays",
  "amount": "210 g",
  "title": "Choose a preserve",
  "items": [
    {
      "name": "Blood orange",
      "src": "media/cuts/blood.webp",
      "x": 0.404,
      "y": 0.492,
      "radius": 0.3,
      "color": "#b62412",
      "jam": "#6d0f0b",
      "label": "#f5c5b9",
      "productImage": ""
    },
    {
      "name": "Orange",
      "src": "media/cuts/half.webp",
      "x": 0.695,
      "y": 0.51,
      "radius": 0.437,
      "color": "#e67106",
      "jam": "#b13d01",
      "label": "#ffdd98",
      "productImage": ""
    },
    {
      "name": "Lemon",
      "src": "media/cuts/lemons.webp",
      "x": 0.599,
      "y": 0.51,
      "radius": 0.193,
      "color": "#e2b108",
      "jam": "#cc8107",
      "label": "#ffe9a7",
      "productImage": ""
    }
  ],
  "selected": 1,
  "tilt": 9,
  "spread": 0.975,
  "tiles": 12,
  "gap": 0.014,
  "lag": 0.24,
  "seed": 311,
  "grain": 0.159,
  "size": 0.746,
  "shine": 0.836,
  "weight": 752,
  "followHover": true,
  "floating": false,
  "fill": 0.358,
  "controls": true,
  "equalSlots": false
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
  const limits={"seed":[0,4294967295,1],"grain":[0,1,0.01],"tilt":[-16,16,0.5],"spread":[0.59,1.53,0.005],"tiles":[4,32,1],"gap":[0,0.067,0.001],"lag":[0.08,0.94,0.01],"size":[0.54,0.974,0.01],"shine":[0.01,1,0.005],"weight":[210,920,10],"selected":[0,7,1],"fill":[0,1,0.01]}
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
  const host=element('div',root,'view-ingredient-patterns-emerging-behind-packages')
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
        if(o.controls)host.setAttribute('aria-valuenow',String(active+1))
        if(o.controls)host.setAttribute('aria-valuetext',label(active))
        options.changed?.(active)
        request()
      }
      const jump=i=>{
        const v=clamp(round(i),0,size-1)
        if(Number.isFinite(v)&&v!==active){active=v;announce()}
      }
      if(!o.controls){
        description(options.name||'Collection')
        const pick=Object.assign(()=>active,{jump})
        options.changed?.(active)
        return pick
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
    function cavity(profile,x,y,W,H){
     const p=new win.Path2D(profile)
     const transform=new win.DOMMatrix([W/1000,0,0,H/1000,x,y])
     const shape=new win.Path2D();shape.addPath(p,transform)
     return shape
    }
    function glassPaint(shape,X,Y,W,H,light){
     ctx.save();ctx.clip(shape)
     const g=ctx.createLinearGradient(X-W*.5,Y,X+W*.5,Y)
     rect(X-W*.5,Y,W,H,stops(g,[[0,rgba('#080609',.58*light)],[.083,rgba('#110806',.34*light)],[.136,rgba('#fffdf3',.225*light)],[.221,rgba('#ffedcb',.045*light)],[.57,rgba('#f4d0b1',0)],[.91,rgba('#100702',.45*light)],[1,rgba('#100603',.65*light)]]))
     const a=ctx.createLinearGradient(X-W*.5,Y,X+W*.5,Y)
     ctx.globalCompositeOperation='screen'
     rect(X-W*.5,Y,W,H,stops(a,[[0,rgba('#ffffff',0)],[.096,rgba('#ffffff',0)],[.113,rgba('#ffffff',.46*light)],[.164,rgba('#ffffff',.13*light)],[.224,rgba('#ffffff',0)],[.7,rgba('#ffffff',0)],[.874,rgba('#e7e9ef',.23*light)],[.912,rgba('#fff7e2',0)],[1,rgba('#fff8e4',.1*light)]]))
     ctx.restore()
    }
    function shadowAt(x,y,w,h,tint){
     if(!(w>0&&h>0))return
     ctx.save();ctx.translate(x,y);ctx.scale(w,h)
     circle(ctx,0,0,1,stops(ctx.createRadialGradient(0,0,0,0,0,1),[tint,rgba('#342515',0)]));ctx.restore()
    }
    const cuts=new Map()
    function slice(s){
     if(!s.art?.naturalWidth)return null
     if(cuts.has(s))return cuts.get(s)
     const tile=element('canvas');tile.width=tile.height=312
     const p=tile.getContext('2d')
     const W=s.art.naturalWidth,H=s.art.naturalHeight
     const x=clamp(num(s.x,.5))*W,y=clamp(num(s.y,.5))*H
     const radius=min(W,H)*clamp(num(s.radius,.5),.015,.5)
     p.beginPath();p.arc(156,156,155,0,tau);p.clip()
     p.drawImage(s.art,x-radius,y-radius,radius*2,radius*2,0,0,312,312)
     cuts.set(s,tile)
     return tile
    }


    const jar=(o.items||[]).every(v=>v.productImage)?null:load(o.image)
    const items=values('items',8).map((s,i)=>({...s,i,p:o.selected===i?1:0,art:load(s),ready:load(s.productImage)}))
    const points=[]
    let scroll=clamp(o.selected,0,items.length-1)
    const pick=cursor(items.length,o.selected,(x,y)=>points.findIndex(([a,b])=>x>=a&&x<=b),i=>items[i].name,{name:o.title,click:o.followHover===false,changed:index=>{
      root.dispatchEvent(new win.CustomEvent('shelf:change',{detail:{index,name:items[index].name}}))
    }})
    on(root,'shelf:select',event=>{
      const id=event.detail?.index
      if(Number.isInteger(id)&&id>=0&&id<items.length)pick.jump(id)
    })
    const spots=range(o.tiles,i=>{
     const rnd=random(o.seed+i*245)
     return {t:tau*(i*.382+.039*rnd()),z:.76+.5*rnd(),r:.78+.47*rnd(),d:rnd()/4}
    })
    function product(s,x,y,H,angle){
     const W=.76*H,top=-.95*H
     if(s.productImage&&!s.ready?.naturalWidth)return
     if(!o.floating){shadowAt(x+W*.064,y,W*.543,.051*H,'#52190454');shadowAt(x,y,W*.391,.024*H,'#421e005b')}
     ctx.save();ctx.translate(x,y);ctx.rotate(angle)
     if(s.ready?.naturalWidth){
       show(s.ready,-W*.5,-H,W,H,'contain',.5,1);ctx.restore();return
     }
     const body=cavity(o.profile,-W*.5,top,W,H),fruit=slice(s)
     ctx.save();ctx.clip(body)
     rect(-W*.5,top,W,H,stops(ctx.createLinearGradient(-W*.5,top,W*.5,top),[s.jam,s.color,s.jam]))
     if(fruit){
       ctx.save();ctx.globalAlpha=.291;ctx.globalCompositeOperation='overlay'
       for(let j=0;j<14;j++){
        const D=H*(.18+.061*sin(j))
        ctx.drawImage(fruit,-W*.55+W*fract(.382*j),top+H*.23+j*.044*H,D,D)
       }
       ctx.restore()
     }
     ctx.restore()
     show(jar,-W*.5,top,W,H,'contain')
     ctx.save();ctx.clip(body)
     const X=-W*.45,Y=top+.333*H
     rect(X,Y,W*.9,H*.443,s.label)
     txt(o.brand,0,Y+H*.096,W*.193,o.ink,o.weight,'center',W*.787,face,-.068)
     cap(s.name.toUpperCase(),0,Y+H*.179,W*.064,o.ink,'center',W*.676)
     if(fruit)ctx.drawImage(fruit,-H*.094,Y+.215*H,.188*H,.188*H)
     cap(o.amount,W*.323,Y+.366*H,W*.044,o.ink,'right',W*.16)
     ctx.restore()
     glassPaint(body,0,top,W*.885,H,o.shine)
     ctx.restore()
    }
    return(w,h,t,dt,ratio)=>{
     const n=items.length,d=min(h,w),g=d*o.gap
     const slot=n===1?w:o.equalSlots?w/n:max(w/n,min(w*.663,h*.603)),H=min(h,slot*(o.floating?1.87:1.314))*o.size
     const ease=reduced?1:1-exp(-max(.012,dt)/o.lag)
     scroll=lerp(scroll,pick(),ease)
     const left=clamp(w*.5-slot*(scroll+.5),w-n*slot,0)
     rect(0,0,w,h,paper);points.length=0
     for(const s of items){
       const u=Number(pick()===s.i)
       s.p=lerp(s.p,u,ease)
       const ack=abs(u-s.p)
       if(ack>.001&&!reduced)animate()
       const x=left+(s.i+.5)*slot,y=(h+H*(o.floating?1:.884))*.5
       points.push([x-slot*.5,x+slot*.5])
       if(x<-.501*slot||x>w+.501*slot)continue
       ctx.save();corner(x-slot*.5+g*.5,g,slot-g,h-2*g);ctx.clip()
       rect(x-slot*.5,0,slot,h,mix(paper,s.label,clamp(num(o.fill,.358),0,1)))
       const fruit=slice(s),v=smooth(.02,.94,s.p)
       if(fruit&&v>.001){
         for(const pt of spots){
           const k=smooth(pt.d,1,s.p),R=min(slot,h)*.198*pt.r*(.43+.56*k)
           const a=pt.t+s.i*.44+.116*(1-v)
           const dx=slot*.508*o.spread*pt.z*k*cos(a),dy=h*.492*o.spread*pt.z*k*sin(a)
           ctx.save();ctx.translate(x+dx,h*.5+dy);ctx.rotate(a+.64*k)
           ctx.globalAlpha=k
           ctx.drawImage(fruit,-R,-R,R*2,R*2)
           ctx.restore()
         }
       }
       product(s,x,y,H,(s.i%2?1:-1)*o.tilt*v*rad)
       ctx.restore()
     }
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
