// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/retail/sunshower.webp",
  "proofImage": "",
  "label": "Sunshower at Nihonbashi by Utagawa Hiroshige",
  "errorLabel": "Choose an image to inspect",
  "fit": "cover",
  "focusX": 0.55,
  "focusY": 0.62,
  "pointerX": 0.57,
  "pointerY": 0.651,
  "split": 0.47,
  "magnification": 2.5,
  "size": 0.615,
  "angle": 0,
  "frequency": 172,
  "gain": 1.04,
  "black": 0.9,
  "paper": "#f5efdf",
  "stock": "#fff7ed",
  "colors": [
    "#288d9b",
    "#d05754",
    "#ebbf40",
    "#302428"
  ],
  "frame": "#192024",
  "accent": "#fffbed",
  "outline": 0.018,
  "font": "\"IBM Plex Mono\", monospace",
  "badge": true,
  "follow": true,
  "lag": 0.105,
  "proofError": "Choose another proof image",
  "dots": 0.72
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
  const limits={"angle":[-90,90,0.5],"focusX":[0,1,0.005],"focusY":[0,1,0.005],"pointerX":[0,1,0.001],"pointerY":[0,1,0.001],"split":[0,1,0.001],"magnification":[1.25,8,0.05],"size":[0.26,0.9,0.005],"frequency":[35,260,1],"gain":[0.38,1.8,0.005],"black":[0,1,0.005],"outline":[0.003,0.06,0.001],"lag":[0,0.48,0.005],"dots":[0,1,0.005]}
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
  const host=element('div',root,'view-print-loupe')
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
    const photo=load(o.image),proof=load(o.proofImage)
    const c=colors(o,defaults),{rect,line,poly,txt,width}=lettering(ctx,o)
    const plate=element('canvas'),press=plate.getContext('2d')
    let lastPrint=null
    const button=o.follow?element('button',host):null
    const lens=button?element('span',button):null
    const title=String(o.label||defaults.label)
    const zoom=n=>clamp(n,1.25,8)
    const simple=o.dots===0&&!proof
    const init=()=>({x:o.pointerX,y:o.pointerY,split:simple?0:o.split,magnification:o.magnification})
    let aim=init(),view=init(),drag=null,ignore=false,field=null,layout=null,glass=null
    let easing=false
    if(doc.fonts&&o.badge)on(doc.fonts,'loadingdone',request)
    const ready=()=>photo?.naturalWidth&&photo.naturalHeight
    const actual=()=>proof?.naturalWidth&&proof.naturalHeight
    const state=()=>({...aim,sourceX:round(aim.x*max(0,(photo?.naturalWidth||1)-1)),
     sourceY:round(aim.y*max(0,(photo?.naturalHeight||1)-1)),simulated:!simple&&!actual()})
    function notify(send=true){
     if(button){
        const value=round(aim.x*100)+'% across, '+round(aim.y*100)+'% down'+(simple?'':', '+round(aim.split*100)+'% '+(actual()?'proof':'simulated dots'))
        button.setAttribute('aria-label',title+' · '+Number(aim.magnification.toFixed(2))+'× · '+value)
     }
     if(send)host.dispatchEvent(new win.CustomEvent('loupechange',{bubbles:true,detail:state()}))
    }
    function move(data,soft=false){
     if(!data)return
     for(const key of Object.keys(aim)){
       const n=data[key]
       if(key==='split'&&simple)continue
       if(Number.isFinite(n))aim[key]=key==='magnification'?zoom(n):clamp(n)
     }
     if(!drag&&layout){
       const x=layout.x+aim.x*layout.a,y=layout.y+aim.y*layout.b
       if(x<0||y<0||x>w||y>h)layout=null
     }
     easing=soft&&!reduced&&o.lag>0
     if(!easing)view={...aim}
     notify();request()
    }
    on(root,'loupeset',e=>move(e.detail,e.detail?.animate===true))
    const cycle=()=>simple?move({magnification:Math.abs(aim.magnification-o.magnification)<.001?(o.magnification>4?o.magnification*.5:o.magnification*1.72):o.magnification},true):move({split:aim.split>.999?0:aim.split<.001?(o.split>0&&o.split<1?o.split:.5):1},true)
    function dimensions(w,h){
     const W=photo.naturalWidth,H=photo.naturalHeight
     const k=(o.fit==='contain'?min:max)(w/W,h/H),a=k*W,b=k*H
     let x=(w-a)*o.focusX,y=(h-b)*o.focusY
     // Preserve the inspected source coordinate when a different aspect ratio
     // would crop it out. Keep the chosen framing stable during the gesture.
     const margin=min(w,h)*.15
     if(a>w)x=clamp(clamp(x,margin-aim.x*a,w-margin-aim.x*a),w-a,0)
     if(b>h)y=clamp(clamp(y,margin-aim.y*b,h-margin-aim.y*b),h-b,0)
     return {x,y,a,b,w,h}
    }
    function geometry(w,h){
     const {x,y,a,b}=layout
     const size=min(w,h)
     const r=max(1,size*.5*o.size),edge=max(1.35,r*o.outline)
     const pad=min(size*.5,r+edge*1.6+max(15,r*.09))
     const px=x+a*view.x,py=y+b*view.y
     const cx=clamp(px,pad,w-pad),cy=clamp(py,pad,h-pad)
     const m=view.magnification
     // When the rim reaches the container edge the sample can still pan to
     // the border of the artwork. Both sides use this exact same transform.
     const sample=(v,W)=>{const s=min(.5,r/(m*W));return clamp(v,s,1-s)}
     const u=sample(view.x,a),v=sample(view.y,b)
     const lineX=(view.split*2-1)*r
     const handle=clamp(r*.086,12,17)
     const grabX=clamp(lineX,-r+handle*.75,r-handle*.75)
     const grabY=sqrt(max(0,(r-handle*.66)**2-grabX*grabX))
     return {r,edge,cx,cy,m,x:-u*a*m,y:-v*b*m,W:a*m,H:b*m,lineX,handle,grabX,grabY}
    }
    const coords=(x,y)=>({x:(x-layout.x)/layout.a,y:(y-layout.y)/layout.b})
    function hit(x,y,touch){
     const {cx,cy,r,handle,lineX,grabX,grabY}=glass
     const dx=x-cx,dy=y-cy,d=hypot(dx,dy)
     if(!simple&&(hypot(dx-grabX,dy-grabY)<handle+(touch?9:5)||d<r&&abs(dx-lineX)<(touch?12:7)))return 'split'
     return d<=r?'glass':'field'
    }
    if(button){
     button.type='button';button.style.color=o.frame
     button.setAttribute('aria-keyshortcuts',simple?'ArrowLeft ArrowRight ArrowDown ArrowUp Space Enter Escape - =':'ArrowLeft ArrowRight ArrowDown ArrowUp Shift+ArrowLeft Shift+ArrowRight Space Enter Home End Escape - =')
     lens.setAttribute('aria-hidden','true')
     notify(false)
     on(button,'keydown',e=>{
       if(e.ctrlKey||e.altKey||e.metaKey||!layout)return
       const gap=max(1,glass?.r*.068||5)
       const dx=gap/layout.a,dy=gap/layout.b
       const keys={ArrowLeft:!simple&&e.shiftKey?{split:aim.split-.05}:{x:aim.x-dx},
         ArrowRight:!simple&&e.shiftKey?{split:aim.split+.05}:{x:aim.x+dx},
         ArrowUp:!simple&&e.shiftKey?{split:aim.split+.05}:{y:aim.y-dy},
         ArrowDown:!simple&&e.shiftKey?{split:aim.split-.05}:{y:aim.y+dy},
         '+':{magnification:aim.magnification+.25},'=':{magnification:aim.magnification+.25},
         '-':{magnification:aim.magnification-.25},Home:{split:0},End:{split:1},Escape:init()}
       if(!Object.hasOwn(keys,e.key)||simple&&(e.key==='Home'||e.key==='End'))return
       e.preventDefault();move(keys[e.key],e.key!=='Escape')
       if(e.key==='Escape'&&ready()&&w&&h){layout=dimensions(w,h);glass=geometry(w,h)}
     })
     on(button,'click',e=>{if(ignore&&e.detail){ignore=false;return}cycle()})
     on(button,'pointerdown',e=>{
       if(!layout||!glass||!e.isPrimary||e.button!==0)return
       const [x,y]=point(e),kind=hit(x,y,e.pointerType==='touch')
       if(easing){aim={...view,split:aim.split,magnification:aim.magnification};view={...aim};easing=false}
       ignore=false;drag={id:e.pointerId,x,y,kind,base:{...view},moved:false}
       button.setPointerCapture(e.pointerId)
       if(kind==='field')move(coords(x,y),true)
     })
     on(button,'pointermove',e=>{
       if(!layout||!glass)return
       const [x,y]=point(e)
       if(!drag){
         if(e.pointerType==='mouse')lens.style.cursor=hit(x,y,false)==='split'?'ew-resize':'grab'
         return
       }
       if(e.pointerId!==drag.id)return
       const dx=x-drag.x,dy=y-drag.y
       if(!drag.moved&&hypot(dx,dy)<4)return
       drag.moved=true
       if(drag.kind==='split')move({split:drag.base.split+dx/(2*glass.r)})
       else if(drag.kind==='glass')move({x:drag.base.x+dx/layout.a,y:drag.base.y+dy/layout.b})
       else move(coords(x,y))
     })
     on(button,'pointerup',e=>{
       if(drag?.id!==e.pointerId)return
       ignore=true
       if(drag.kind!=='field'&&!drag.moved)cycle()
       drag=null
     })
     on(button,'lostpointercapture',e=>{if(e.pointerId===drag?.id)drag=null})
    }else description(title)
    dispose(()=>{
     if(drag&&button?.hasPointerCapture(drag.id))button.releasePointerCapture(drag.id)
     for(const image of images.values())image.removeAttribute('src')
     images.clear();field=null;layout=null;glass=null;drag=null
     plate.width=plate.height=1;lastPrint=null
    })
    // Read only a small, prefiltered sample map for the simulated screen.
    // The actual proof and source views always sample the original image files.
    function samples(){
     const a=photo.naturalWidth,b=photo.naturalHeight
     const step=max(min(a,b)/o.frequency,max(a,b)/1152,sqrt(a*b/120000))
     const cols=a/step,rows=b/step,quality=2
     const tile=element('canvas')
     const W=tile.width=max(1,round(cols*quality)),H=tile.height=max(1,round(rows*quality))
     const g=tile.getContext('2d',{willReadFrequently:true})
     try{
        g.imageSmoothingQuality='high';g.fillStyle='#fff';g.fillRect(0,0,W,H)
        g.drawImage(photo,0,0,W,H)
        const v=g.getImageData(0,0,W,H).data
        for(let i=0;i<v.length;i+=4){
           const k=(255-max(v[i],v[i+1],v[i+2]))*o.black,range=max(1,255-k)
           for(let ch=0;ch<3;ch++)v[i+ch]=255*clamp((255-v[i+ch]-k)/range*o.gain)
           v[i+3]=k*o.gain
        }
        const radii=Array.from({length:256},(_,i)=>{
           const t=i/255,u=clamp((t-.725)/.275)
           return sqrt(t/PI)+.147*u*u*u
        })
        return {cols,rows,W,H,radii,v}
     }catch{return false}
     finally{tile.width=tile.height=1}
    }
    const angles=[15,75,0,45].map(a=>[cos((a+o.angle)*rad),sin((a+o.angle)*rad)])
    function screen(ctx,{x,y,W,H,r,lineX}){
     if(field==null)field=samples()
     if(!field){ctx.drawImage(photo,x,y,W,H);return}
     const {cols,rows,radii,v}=field
     const pitch=W/cols
     const X=(-r-x)/pitch,Y=(-r-y)/pitch,U=(lineX-x)/pitch,V=(r-y)/pitch
     // Work in source units. Moving the glass never changes a dot's phase.
     ctx.save();ctx.translate(x,y);ctx.scale(pitch,pitch)
     ctx.beginPath();ctx.rect(0,0,cols,rows);ctx.clip()
     ctx.fillStyle=o.stock;ctx.fillRect(0,0,cols,rows)
     ctx.globalCompositeOperation='multiply'
     for(let ch=0;ch<4;ch++){
        const [ca,sa]=angles[ch]
        const ox=.5*(X+U),oy=.5*(Y+V)
        const mx=ox*ca+oy*sa,my=oy*ca-ox*sa
        const a=abs(ca)*(U-X)*.5+abs(sa)*(V-Y)*.5+1
        const b=abs(ca)*(V-Y)*.5+abs(sa)*(U-X)*.5+1
        ctx.beginPath();ctx.fillStyle=c(ch)
        for(let j=floor(my-b);j<my+b;j++)for(let i=floor(mx-a);i<mx+a;i++){
           const u=i*ca-j*sa,q=j*ca+i*sa
           if(u<X-.75||u>U+.75||q<Y-.75||q>V+.75||u<-.75||u>cols+.75||q<-.75||q>rows+.75)continue
           const ix=clamp(floor(u*field.W/cols),0,field.W-1)
           const iy=clamp(floor(q*field.H/rows),0,field.H-1)
           const rad=radii[v[4*(iy*field.W+ix)+ch]]
           if(rad<.01)continue
           ctx.moveTo(u+rad,q);ctx.arc(u,q,rad,0,tau)
        }
        ctx.fill()
     }
     ctx.restore()
    }
    function impression(glass,ratio){
     const {x,y,W,H,r}=glass
     // Cache beyond the rim. Sliding the divider needs only a crop, and a
     // short drag reuses dots on the source plane until the next sample tile.
     const margin=r*.255+1,R=r+margin
     const n=max(1,round(min(1190,2*R*max(ratio,1.43))))
     const to=n/(2*R)
     if(!lastPrint||lastPrint.W!==W||lastPrint.H!==H||lastPrint.r!==r||
        n!==plate.width||abs(lastPrint.x-x)>=margin||abs(lastPrint.y-y)>=margin){
        if(plate.width!==n||plate.height!==n)plate.width=plate.height=n
        press.setTransform(to,0,0,to,n*.5,n*.5)
        press.clearRect(-R,-R,2*R,2*R)
        screen(press,{x,y,W,H,r:R,lineX:R})
        lastPrint={x,y,W,H,r}
     }
     ctx.globalAlpha=o.dots
     ctx.drawImage(plate,x-lastPrint.x-R,y-lastPrint.y-R,2*R,2*R)
    }
    function rim({r,edge,m,lineX,grabX,grabY,handle}){
     const dark=o.frame,light=o.accent
     const mark=r*.008
     ctx.save()
     ctx.beginPath();ctx.arc(0,0,r,0,tau)
     ctx.strokeStyle=dark;ctx.lineWidth=edge*2.7;ctx.stroke()
     ctx.strokeStyle=light;ctx.lineWidth=edge*1.35;ctx.stroke()
     if(abs(lineX)<r-1){
        const y=sqrt(max(0,r*r-lineX*lineX))
        line(lineX,-y,lineX,y,rgba(dark,.55),max(2,mark*2.3))
        line(lineX,-y,lineX,y,light,max(1.05,mark))
     }
     if(o.badge&&r>38){
       const label=Number(m.toFixed(2))+'×',size=clamp(r*.081,11,15)
       const W=width(label,size,500,o.font,0)+size*1.77,H=size*1.87
       rect(-W*.5,-r-H*.13,W,H,dark,H*.5)
       txt(label,0,-r+H*.365,size,light,500,'center',W-size,o.font,0)
     }
     if(!simple&&lens&&r>32){
       ctx.translate(grabX,grabY)
       circle(ctx,0,0,handle+1,light);circle(ctx,0,0,handle,dark)
       const unit=handle*.32
       for(const k of [-1,1]){
         poly([[k*unit*.54,-unit*.78],[k*unit*1.36,0],[k*unit*.54,unit*.78]],'',light,max(1.35,unit*.35),false)
       }
     }
     ctx.restore()
    }
    return(w,h,t,dt,ratio)=>{
     rect(0,0,w,h,o.paper)
     if(!ready()||proof&&!actual()){
       if(button)button.disabled=true
       if(!photo||photo.complete&&(!proof||proof.complete)){
          const message=ready()?o.proofError:o.errorLabel
          description(message);txt(message,w*.5,h*.5,16,o.frame,500,'center',w*.84)
       }
       return
     }
     if(button?.disabled)button.disabled=false
     if(!layout||layout.w!==w||layout.h!==h){layout=dimensions(w,h);notify(false)}
     if(easing){
        let delta=0
        const k=!o.lag||reduced?1:1-exp(-max(.012,dt)/o.lag)
        for(const key in aim){
           view[key]=lerp(view[key],aim[key],k)
           delta=max(delta,abs(view[key]-aim[key]))
        }
        if(delta>.00014)animate()
        else{view={...aim};easing=false}
     }
     const box=layout
     ctx.imageSmoothingQuality='high'
     ctx.drawImage(photo,box.x,box.y,box.a,box.b)
     glass=geometry(w,h)
     const {cx,cy,r,x,y,W,H,lineX,edge}=glass
     if(lens){
        lens.style.left=(cx-r)+'px';lens.style.top=(cy-r)+'px'
        lens.style.width=lens.style.height=(2*r)+'px'
     }
     ctx.save();ctx.translate(cx,cy)
     ctx.save()
     ctx.shadowColor='rgba(18,13,6,.42)';ctx.shadowBlur=r*.118*ratio
     ctx.shadowOffsetY=r*.053*ratio
     circle(ctx,0,0,r+edge,o.paper)
     ctx.restore()
     ctx.save();ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.clip()
     ctx.drawImage(photo,x,y,W,H)
     if(!simple&&lineX>-r+.01){
       ctx.save();ctx.beginPath();ctx.rect(-r,-r,lineX+r,2*r);ctx.clip()
       if(actual()){
          rect(-r,-r,2*r,2*r,o.paper)
          ctx.drawImage(proof,x,y,W,H)
       }else impression(glass,ratio)
       ctx.restore()
     }
     ctx.restore()
     rim(glass)
     ctx.restore()
    }
  }
}
